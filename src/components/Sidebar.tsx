import { useState } from 'react';
import { Person } from '@/types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ChevronLeft, ChevronRight, UserPlus, Trash2, Eye, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  people: Person[];
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onNewConnection: () => void;
  onPersonClick: (personId: string) => void;
  onPersonView: (personId: string) => void;
  onPersonDelete: (personId: string) => void;
}

export function Sidebar({
  people,
  isCollapsed,
  onToggleCollapse,
  onNewConnection,
  onPersonClick,
  onPersonView,
  onPersonDelete,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Sort people: "Me" first, then alphabetically
  const sortedPeople = [...people].sort((a, b) => {
    if (a.isMe) return -1;
    if (b.isMe) return 1;
    return a.name.localeCompare(b.name);
  });

  // Filter people based on search query
  const filteredPeople = sortedPeople.filter(person =>
    person.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    person.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    person.occasion.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      className={cn(
        'h-full bg-card border-r border-border transition-all duration-300 flex flex-col',
        isCollapsed ? 'w-12' : 'w-80'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-border">
        {!isCollapsed && (
          <h2 className="font-semibold text-sm">Connections</h2>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          className="h-8 w-8"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {!isCollapsed && (
        <>
          {/* New Connection Button */}
          <div className="p-3 border-b border-border">
            <Button
              onClick={onNewConnection}
              className="w-full"
              size="sm"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              New Connection
            </Button>
          </div>

          {/* Search Input */}
          <div className="p-3 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search connections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {/* People List */}
          <div className="flex-1 overflow-y-auto">
            {filteredPeople.length === 0 ? (
              <div className="p-4 text-sm text-muted-foreground text-center">
                {searchQuery ? 'No matching connections' : 'No connections yet'}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredPeople.map((person) => (
                  <div
                    key={person.id}
                    className="group p-3 hover:bg-accent transition-colors flex items-start justify-between gap-2"
                  >
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => onPersonClick(person.id)}
                    >
                      <div className="font-medium text-sm flex items-center gap-2">
                        {person.name}
                        {person.isMe && (
                          <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded">
                            You
                          </span>
                        )}
                      </div>
                      {person.company && (
                        <div className="text-xs text-muted-foreground truncate mt-0.5">
                          {person.company}
                        </div>
                      )}
                      {person.occasion && (
                        <div className="text-xs text-muted-foreground truncate mt-0.5">
                          {person.occasion}
                        </div>
                      )}
                    </div>
                    {!person.isMe && (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPersonView(person.id);
                          }}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPersonDelete(person.id);
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
