# Synapse - Personal Network Graph

A beautiful, Obsidian-style personal networking tool built with React. Visualize your professional connections as an interactive graph with physics-based layout.

## Features

### Core Functionality
- **Interactive Graph Visualization**: Obsidian-style force-directed graph with smooth physics
- **Connection Management**: Add, view, and delete personal connections
- **Multi-Select Linking**: Connect people to multiple existing contacts
- **Smart Node Sizing**: Nodes grow larger based on connection count
- **Click Interactions**: Click nodes to highlight connections and view details
- **Detail Panel**: View person info (name, company, occasion) on node click
- **Focus Mode**: Click sidebar entries to focus and zoom on specific nodes

### User Interface
- **Retractable Sidebar**: Collapsible sidebar for connection list
- **Dark/Light Theme**: Toggle between dark and light modes (persisted)
- **Minimalist Design**: Clean, Obsidian-inspired aesthetic
- **Fine Lines & Small Dots**: Subtle graph rendering for clarity
- **Responsive Layout**: Full-screen canvas with floating controls

### Data Persistence
- **LocalStorage**: All data persisted in browser localStorage
- **Default "Me" Node**: Automatically creates your profile node (blue color)
- **Auto-save**: Changes saved automatically

## Tech Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4 + Shadcn/ui components
- **Graph Engine**: react-force-graph-2d (D3-based physics)
- **Icons**: Lucide React
- **State**: React hooks (useState, useEffect)

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Development
The app runs on `http://localhost:5173/` by default.

## Usage Guide

### Adding Connections

1. Click **"New Connection"** in the sidebar
2. Fill in the connection details:
   - **Name** (required)
   - **Company** (optional)
   - **Occasion** (optional, e.g., "Met at Polimi")
3. Select people to link to (defaults to "Me")
4. Click **"Save & Continue"**

### Viewing Connections

- **Click a node** in the graph to:
  - Highlight immediate connections
  - Show detail panel with person info
  - See connected relationships

- **Click a person** in the sidebar to:
  - Focus camera on that node
  - Zoom in for better visibility
  - View their details

### Managing Connections

- **Delete**: Hover over sidebar entries and click trash icon
- **Theme Toggle**: Click sun/moon icon in top-left
- **Collapse Sidebar**: Click chevron to maximize graph space

## Graph Behavior

### Node Colors
- **Blue**: Your "Me" node
- **Red**: Currently selected node
- **Purple**: Nodes connected to selected node
- **Gray**: Normal unselected nodes

### Node Sizing
Nodes start at a base size and grow with each connection:
- Base size: 5px
- Growth: +1.5px per connection
- Encourages visual hierarchy

### Physics Settings
- **Attraction**: Nodes connected by links pull together
- **Repulsion**: All nodes push apart to avoid overlap
- **Damping**: Smooth settling after interactions
- **Warmup**: 100 ticks for initial layout
- **Cooldown**: 1000 ticks for stabilization

## Project Structure

```
synapse/
├── src/
│   ├── components/
│   │   ├── ui/              # Shadcn/ui primitives
│   │   │   ├── button.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   └── label.tsx
│   │   ├── DetailPanel.tsx      # Person detail view
│   │   ├── GraphCanvas.tsx      # Main graph visualization
│   │   ├── NewConnectionDialog.tsx
│   │   ├── PeopleMultiSelect.tsx
│   │   ├── Sidebar.tsx
│   │   └── ThemeToggle.tsx
│   ├── lib/
│   │   ├── storage.ts       # localStorage utilities
│   │   └── utils.ts         # Helper functions
│   ├── types/
│   │   └── index.ts         # TypeScript interfaces
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
├── public/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Customization

### Changing Colors
Edit CSS variables in [src/index.css](src/index.css):
```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  /* ... more colors */
}
```

### Adjusting Physics
Modify graph settings in [src/components/GraphCanvas.tsx](src/components/GraphCanvas.tsx):
```tsx
d3AlphaDecay={0.02}
d3VelocityDecay={0.3}
warmupTicks={100}
cooldownTicks={1000}
```

### Node Size Formula
Change in [src/components/GraphCanvas.tsx](src/components/GraphCanvas.tsx):
```tsx
const baseSize = 5;
const sizeIncrement = 1.5;
const size = baseSize + (connectionCount * sizeIncrement);
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## Data Privacy

All data stored locally in your browser's localStorage. Nothing sent to external servers. Data persists until you clear browser data or manually delete connections.

## Known Limitations

- No backend/database (localStorage only)
- No export/import functionality (can be added)
- No user authentication (single-user app)
- No connection notes/tags (can be extended)

## Future Enhancements

Potential features to add:
- [ ] Export/import JSON
- [ ] Search/filter connections
- [ ] Connection strength/relationship types
- [ ] Tags and categories
- [ ] Graph clustering algorithms
- [ ] Timeline view
- [ ] Notes per connection
- [ ] Profile pictures

## Contributing

This is a personal project, but feel free to fork and customize for your needs!

## License

MIT License - feel free to use and modify as you wish.

---

Built with ❤️ using React, Vite, and Tailwind CSS
