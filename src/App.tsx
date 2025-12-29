import { useState, useEffect, useCallback } from 'react';
import { Person, Link, GraphNode } from './types';
import { initializeData, createPersonWithConnections, deletePerson as dbDeletePerson } from './lib/database';
import { Sidebar } from './components/Sidebar';
import { GraphCanvas } from './components/GraphCanvas';
import { NewConnectionDialog } from './components/NewConnectionDialog';
import { DetailPanel } from './components/DetailPanel';
import './lib/migrate'; // Import migration utilities (exposes window.migrateToSupabase)

function App() {
  const [people, setPeople] = useState<Person[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<Person | null>(null);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize data from Supabase
  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        setError(null);
        const { people: loadedPeople, links: loadedLinks } = await initializeData();
        setPeople(loadedPeople);
        setLinks(loadedLinks);

        // Ensure light mode is always active
        document.documentElement.classList.remove('dark');
      } catch (err) {
        console.error('Failed to load data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data from database');
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  // Handle new connection
  const handleNewConnection = useCallback(async (
    newPerson: Omit<Person, 'id' | 'isMe'>,
    connectedToIds: string[]
  ) => {
    try {
      const { person, links: newLinks } = await createPersonWithConnections(
        { ...newPerson, isMe: false },
        connectedToIds
      );

      setPeople(prev => [...prev, person]);
      setLinks(prev => [...prev, ...newLinks]);
    } catch (err) {
      console.error('Failed to create connection:', err);
      alert('Failed to create connection. Please check your internet connection and try again.');
    }
  }, []);

  // Handle person deletion
  const handlePersonDelete = useCallback(async (personId: string) => {
    if (window.confirm('Are you sure you want to delete this connection?')) {
      try {
        await dbDeletePerson(personId);

        // Update local state (CASCADE deletion handled by database)
        setPeople(prev => prev.filter(p => p.id !== personId));
        setLinks(prev => prev.filter(
          link => link.source !== personId && link.target !== personId
        ));

        if (selectedNode?.id === personId) {
          setSelectedNode(null);
        }
      } catch (err) {
        console.error('Failed to delete person:', err);
        alert('Failed to delete connection. Please check your internet connection and try again.');
      }
    }
  }, [selectedNode]);

  // Handle node click in graph
  const handleNodeClick = useCallback((node: GraphNode) => {
    setSelectedNode(node);
    setFocusedNodeId(null); // Clear focus when clicking
  }, []);

  // Handle person click in sidebar (focus in graph - zoom only, no selection)
  const handlePersonFocus = useCallback((personId: string) => {
    setFocusedNodeId(personId);
    // Don't set selectedNode - we only want to zoom/center, not show colors or detail panel
  }, []);

  // Handle person view from sidebar (show detail panel)
  const handlePersonView = useCallback((personId: string) => {
    const person = people.find(p => p.id === personId);
    if (person) {
      setSelectedNode(person);
    }
  }, [people]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background text-foreground">
        <div className="text-center">
          <div className="text-lg font-medium mb-2">Loading Synapse...</div>
          <div className="text-sm text-gray-500">Connecting to database</div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background text-foreground">
        <div className="text-center max-w-md p-6">
          <div className="text-lg font-medium mb-2 text-red-600">Connection Error</div>
          <div className="text-sm text-gray-700 mb-4">{error}</div>
          <div className="text-xs text-gray-500 mb-4">
            Make sure you've set up your Supabase credentials in .env.local
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-gray-900 text-white rounded hover:bg-gray-800"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-background text-foreground">
      {/* Sidebar */}
      <Sidebar
        people={people}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        onNewConnection={() => setIsDialogOpen(true)}
        onPersonClick={handlePersonFocus}
        onPersonView={handlePersonView}
        onPersonDelete={handlePersonDelete}
      />

      {/* Main Graph Area */}
      <div className="flex-1 relative">
        {/* Graph */}
        <GraphCanvas
          nodes={people}
          links={links}
          selectedNodeId={selectedNode?.id || null}
          focusedNodeId={focusedNodeId}
          onNodeClick={handleNodeClick}
        />
      </div>

      {/* New Connection Dialog */}
      <NewConnectionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        people={people}
        onSave={handleNewConnection}
      />
    </div>
  );
}

export default App;
