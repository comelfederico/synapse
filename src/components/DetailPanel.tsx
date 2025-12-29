import { Person } from '@/types';
import { X, Building2, Calendar } from 'lucide-react';
import { Button } from './ui/button';

interface DetailPanelProps {
  person: Person | null;
  onClose: () => void;
}

export function DetailPanel({ person, onClose }: DetailPanelProps) {
  if (!person) return null;

  return (
    <div className="absolute top-4 right-4 w-80 bg-card border border-border rounded-lg shadow-lg p-4 z-10">
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-semibold">{person.name}</h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="h-6 w-6 -mt-1 -mr-1"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-3">
        {person.company && (
          <div className="flex items-start gap-2">
            <Building2 className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div className="flex-1">
              <div className="text-xs text-muted-foreground">Company</div>
              <div className="text-sm">{person.company}</div>
            </div>
          </div>
        )}

        {person.occasion && (
          <div className="flex items-start gap-2">
            <Calendar className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div className="flex-1">
              <div className="text-xs text-muted-foreground">Occasion</div>
              <div className="text-sm">{person.occasion}</div>
            </div>
          </div>
        )}

        {person.isMe && (
          <div className="text-xs text-muted-foreground bg-primary/10 px-2 py-1 rounded">
            This is your profile node
          </div>
        )}
      </div>
    </div>
  );
}
