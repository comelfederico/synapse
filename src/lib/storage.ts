import { Person, Link } from '@/types';

const STORAGE_KEYS = {
  PEOPLE: 'synapse_people',
  LINKS: 'synapse_links',
} as const;

export const storage = {
  // People operations
  getPeople(): Person[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PEOPLE);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading people from localStorage:', error);
      return [];
    }
  },

  savePeople(people: Person[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PEOPLE, JSON.stringify(people));
    } catch (error) {
      console.error('Error saving people to localStorage:', error);
    }
  },

  // Links operations
  getLinks(): Link[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LINKS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error loading links from localStorage:', error);
      return [];
    }
  },

  saveLinks(links: Link[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.LINKS, JSON.stringify(links));
    } catch (error) {
      console.error('Error saving links to localStorage:', error);
    }
  },

  // Clear all data
  clearAll(): void {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }
};

// Initialize with default "Me" node if storage is empty
export const initializeDefaultData = (): { people: Person[], links: Link[] } => {
  const existingPeople = storage.getPeople();
  const existingLinks = storage.getLinks();

  if (existingPeople.length === 0) {
    const meNode: Person = {
      id: 'me',
      name: 'Me',
      company: '',
      occasion: '',
      isMe: true,
    };

    storage.savePeople([meNode]);
    storage.saveLinks([]);

    return { people: [meNode], links: [] };
  }

  return { people: existingPeople, links: existingLinks };
};
