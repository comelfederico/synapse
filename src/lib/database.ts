import { supabase, DbPerson, DbConnection } from './supabase';
import { Person, Link } from '@/types';

/**
 * Database service for Synapse
 * Handles all interactions with Supabase backend
 */

// =====================================================
// Type Converters
// =====================================================

/** Convert database person to app person type */
function dbPersonToPerson(dbPerson: DbPerson): Person {
  return {
    id: dbPerson.id,
    name: dbPerson.name,
    company: dbPerson.company,
    occasion: dbPerson.occasion,
    isMe: dbPerson.is_me,
  };
}

/** Convert app person to database person type */
function personToDbPerson(person: Omit<Person, 'id'>): Omit<DbPerson, 'id' | 'created_at' | 'user_id'> {
  return {
    name: person.name,
    company: person.company,
    occasion: person.occasion,
    is_me: person.isMe,
  };
}

/** Convert database connection to app link type */
function dbConnectionToLink(dbConnection: DbConnection): Link {
  return {
    source: dbConnection.source_id,
    target: dbConnection.target_id,
  };
}

// =====================================================
// People Operations
// =====================================================

/**
 * Fetch all people from the database
 */
export async function getPeople(): Promise<Person[]> {
  const { data, error } = await supabase
    .from('people')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching people:', error);
    throw new Error(`Failed to fetch people: ${error.message}`);
  }

  return (data || []).map(dbPersonToPerson);
}

/**
 * Create a new person in the database
 */
export async function createPerson(person: Omit<Person, 'id'>): Promise<Person> {
  const dbPerson = personToDbPerson(person);

  const { data, error } = await supabase
    .from('people')
    .insert(dbPerson)
    .select()
    .single();

  if (error) {
    console.error('Error creating person:', error);
    throw new Error(`Failed to create person: ${error.message}`);
  }

  return dbPersonToPerson(data);
}

/**
 * Delete a person and all their connections
 * (CASCADE handled by database foreign key constraints)
 */
export async function deletePerson(personId: string): Promise<void> {
  const { error } = await supabase
    .from('people')
    .delete()
    .eq('id', personId);

  if (error) {
    console.error('Error deleting person:', error);
    throw new Error(`Failed to delete person: ${error.message}`);
  }
}

/**
 * Initialize default data - ensure "Me" node exists
 */
export async function initializeDefaultPerson(): Promise<Person> {
  // Check if "Me" node exists
  const { data, error } = await supabase
    .from('people')
    .select('*')
    .eq('is_me', true)
    .maybeSingle();

  if (error) {
    console.error('Error checking for Me node:', error);
    throw new Error(`Failed to check for Me node: ${error.message}`);
  }

  // If exists, return it
  if (data) {
    return dbPersonToPerson(data);
  }

  // Otherwise, create it
  return await createPerson({
    name: 'Me',
    company: '',
    occasion: '',
    isMe: true,
  });
}

// =====================================================
// Connection Operations
// =====================================================

/**
 * Fetch all connections from the database
 */
export async function getConnections(): Promise<Link[]> {
  const { data, error } = await supabase
    .from('connections')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching connections:', error);
    throw new Error(`Failed to fetch connections: ${error.message}`);
  }

  return (data || []).map(dbConnectionToLink);
}

/**
 * Create multiple connections in a batch
 */
export async function createConnections(links: Link[]): Promise<Link[]> {
  if (links.length === 0) return [];

  const dbConnections = links.map(link => ({
    source_id: link.source,
    target_id: link.target,
  }));

  const { data, error } = await supabase
    .from('connections')
    .insert(dbConnections)
    .select();

  if (error) {
    console.error('Error creating connections:', error);
    throw new Error(`Failed to create connections: ${error.message}`);
  }

  return (data || []).map(dbConnectionToLink);
}

/**
 * Delete specific connections by source and target
 */
export async function deleteConnections(sourceId: string, targetId: string): Promise<void> {
  const { error } = await supabase
    .from('connections')
    .delete()
    .or(`and(source_id.eq.${sourceId},target_id.eq.${targetId}),and(source_id.eq.${targetId},target_id.eq.${sourceId})`);

  if (error) {
    console.error('Error deleting connections:', error);
    throw new Error(`Failed to delete connections: ${error.message}`);
  }
}

/**
 * Get all connections for a specific person
 */
export async function getPersonConnections(personId: string): Promise<Link[]> {
  const { data, error } = await supabase
    .from('connections')
    .select('*')
    .or(`source_id.eq.${personId},target_id.eq.${personId}`);

  if (error) {
    console.error('Error fetching person connections:', error);
    throw new Error(`Failed to fetch person connections: ${error.message}`);
  }

  return (data || []).map(dbConnectionToLink);
}

// =====================================================
// Combined Operations
// =====================================================

/**
 * Initialize the application data
 * Ensures "Me" node exists and returns all people and connections
 */
export async function initializeData(): Promise<{ people: Person[], links: Link[] }> {
  try {
    // Ensure "Me" node exists
    await initializeDefaultPerson();

    // Fetch all people and connections
    const [people, links] = await Promise.all([
      getPeople(),
      getConnections(),
    ]);

    return { people, links };
  } catch (error) {
    console.error('Error initializing data:', error);
    throw error;
  }
}

/**
 * Create a new person with connections
 */
export async function createPersonWithConnections(
  person: Omit<Person, 'id'>,
  connectedToIds: string[]
): Promise<{ person: Person, links: Link[] }> {
  try {
    // Create the person first
    const newPerson = await createPerson(person);

    // Create connections
    const links = connectedToIds.map(targetId => ({
      source: newPerson.id,
      target: targetId,
    }));

    const createdLinks = await createConnections(links);

    return {
      person: newPerson,
      links: createdLinks,
    };
  } catch (error) {
    console.error('Error creating person with connections:', error);
    throw error;
  }
}
