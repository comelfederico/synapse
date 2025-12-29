import { useState, useEffect } from 'react';
import { Person } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { PeopleMultiSelect } from './PeopleMultiSelect';

interface NewConnectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  people: Person[];
  onSave: (person: Omit<Person, 'id' | 'isMe'>, connectedToIds: string[]) => Promise<void>;
}

export function NewConnectionDialog({
  open,
  onOpenChange,
  people,
  onSave,
}: NewConnectionDialogProps) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [occasion, setOccasion] = useState('');
  const [selectedPeopleIds, setSelectedPeopleIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Reset form when dialog opens and default to "Me" if it exists
  useEffect(() => {
    if (open) {
      setName('');
      setCompany('');
      setOccasion('');
      const meNode = people.find(p => p.isMe);
      setSelectedPeopleIds(meNode ? [meNode.id] : []);
    }
  }, [open, people]);

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Please enter a name');
      return;
    }

    // If no connections selected, default to "Me"
    let connections = selectedPeopleIds;
    if (connections.length === 0) {
      const meNode = people.find(p => p.isMe);
      if (meNode) {
        connections = [meNode.id];
      }
    }

    setIsSaving(true);
    try {
      await onSave(
        {
          name: name.trim(),
          company: company.trim(),
          occasion: occasion.trim(),
        },
        connections
      );

      onOpenChange(false);
    } catch (error) {
      // Error already handled by parent component
      console.error('Save failed:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>New Connection</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              placeholder="Enter name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <Input
              id="company"
              placeholder="Enter company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="occasion">Occasion</Label>
            <Input
              id="occasion"
              placeholder="e.g., Met at Polimi"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
            />
          </div>

          <PeopleMultiSelect
            people={people}
            selectedIds={selectedPeopleIds}
            onChange={setSelectedPeopleIds}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save & Continue'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
