/**
 * Migration utility to move data from localStorage to Supabase
 *
 * Usage:
 * 1. Open browser console (F12)
 * 2. Run: await window.migrateToSupabase()
 * 3. Check console for success/error messages
 */

import { storage } from './storage';
import { createPerson, createConnections } from './database';
import { Person, Link } from '@/types';

export async function migrateLocalStorageToSupabase(): Promise<{
  success: boolean;
  message: string;
  details?: {
    peopleMigrated: number;
    connectionsMigrated: number;
  };
}> {
  try {
    console.log('Starting migration from localStorage to Supabase...');

    // Get data from localStorage
    const localPeople = storage.getPeople();
    const localLinks = storage.getLinks();

    console.log(`Found ${localPeople.length} people and ${localLinks.length} connections in localStorage`);

    if (localPeople.length === 0 && localLinks.length === 0) {
      return {
        success: true,
        message: 'No data to migrate. localStorage is empty.',
      };
    }

    // Create a map to store old ID -> new ID
    const idMap = new Map<string, string>();

    // Migrate people (skip "Me" node as it's created by default)
    let peopleMigrated = 0;
    for (const person of localPeople) {
      // Skip "Me" node - it should already exist in Supabase
      if (person.isMe) {
        // For "Me" node, we'll use a fixed UUID that matches the schema
        idMap.set(person.id, '00000000-0000-0000-0000-000000000000');
        continue;
      }

      try {
        const newPerson = await createPerson({
          name: person.name,
          company: person.company,
          occasion: person.occasion,
          isMe: person.isMe,
        });

        idMap.set(person.id, newPerson.id);
        peopleMigrated++;
        console.log(`Migrated person: ${person.name} (${person.id} -> ${newPerson.id})`);
      } catch (error) {
        console.error(`Failed to migrate person ${person.name}:`, error);
        throw error;
      }
    }

    // Migrate connections with updated IDs
    const migratedLinks: Link[] = localLinks.map(link => ({
      source: idMap.get(link.source) || link.source,
      target: idMap.get(link.target) || link.target,
    }));

    let connectionsMigrated = 0;
    if (migratedLinks.length > 0) {
      try {
        await createConnections(migratedLinks);
        connectionsMigrated = migratedLinks.length;
        console.log(`Migrated ${connectionsMigrated} connections`);
      } catch (error) {
        console.error('Failed to migrate connections:', error);
        throw error;
      }
    }

    // Success!
    const result = {
      success: true,
      message: `Migration completed successfully! Migrated ${peopleMigrated} people and ${connectionsMigrated} connections.`,
      details: {
        peopleMigrated,
        connectionsMigrated,
      },
    };

    console.log(result.message);
    return result;

  } catch (error) {
    console.error('Migration failed:', error);
    return {
      success: false,
      message: `Migration failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

/**
 * Clear localStorage data after successful migration
 * CAUTION: This will permanently delete all localStorage data!
 */
export function clearLocalStorage(): void {
  if (window.confirm(
    'Are you sure you want to clear all localStorage data?\n\n' +
    'This action cannot be undone. Make sure your data has been successfully migrated to Supabase first!'
  )) {
    storage.clearAll();
    console.log('localStorage cleared successfully');
    alert('localStorage has been cleared. Please refresh the page.');
  }
}

// Expose to window for easy access from console
declare global {
  interface Window {
    migrateToSupabase: typeof migrateLocalStorageToSupabase;
    clearLocalStorage: typeof clearLocalStorage;
  }
}

if (typeof window !== 'undefined') {
  window.migrateToSupabase = migrateLocalStorageToSupabase;
  window.clearLocalStorage = clearLocalStorage;
}
