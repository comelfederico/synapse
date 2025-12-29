import { useState, useMemo } from 'react';
import { Person } from '@/types';
import { X } from 'lucide-react';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface PeopleMultiSelectProps {
  people: Person[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
}

export function PeopleMultiSelect({ people, selectedIds, onChange }: PeopleMultiSelectProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter people based on search query
  const filteredPeople = useMemo(() => {
    return people.filter(person =>
      person.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.company.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [people, searchQuery]);

  const selectedPeople = people.filter(p => selectedIds.includes(p.id));

  const togglePerson = (personId: string) => {
    if (selectedIds.includes(personId)) {
      onChange(selectedIds.filter(id => id !== personId));
    } else {
      onChange([...selectedIds, personId]);
    }
  };

  return (
    <div className="space-y-3">
      <Label>Direct Connections</Label>

      {/* Selected people badges */}
      {selectedPeople.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedPeople.map(person => (
            <div
              key={person.id}
              className="inline-flex items-center gap-1 bg-primary text-primary-foreground px-2 py-1 rounded-md text-sm"
            >
              <span>{person.name}</span>
              <button
                type="button"
                onClick={() => togglePerson(person.id)}
                className="hover:bg-primary/80 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Search input */}
      <Input
        type="text"
        placeholder="Search people..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      {/* People list */}
      <div className="border rounded-md max-h-48 overflow-y-auto">
        {filteredPeople.length === 0 ? (
          <div className="p-3 text-sm text-muted-foreground text-center">
            No people found
          </div>
        ) : (
          <div className="divide-y">
            {filteredPeople.map(person => (
              <label
                key={person.id}
                className="flex items-center gap-3 p-3 hover:bg-accent cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(person.id)}
                  onChange={() => togglePerson(person.id)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{person.name}</div>
                  {person.company && (
                    <div className="text-xs text-muted-foreground truncate">
                      {person.company}
                    </div>
                  )}
                </div>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
