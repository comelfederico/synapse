import { useRef, useEffect, useMemo, useCallback, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { GraphNode, GraphLink } from '@/types';

interface GraphCanvasProps {
  nodes: GraphNode[];
  links: GraphLink[];
  selectedNodeId: string | null;
  focusedNodeId: string | null;
  onNodeClick: (node: GraphNode) => void;
}

export function GraphCanvas({
  nodes,
  links,
  selectedNodeId,
  focusedNodeId,
  onNodeClick,
}: GraphCanvasProps) {
  const graphRef = useRef<any>();
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Animation state for smooth transitions
  const [nodeOpacities, setNodeOpacities] = useState<Record<string, number>>({});
  const [linkOpacities, setLinkOpacities] = useState<Record<string, number>>({});
  const [linkColors, setLinkColors] = useState<Record<string, number>>({});
  const [labelOffsets, setLabelOffsets] = useState<Record<string, number>>({});
  const animationFrameRef = useRef<number>();
  const lastUpdateTimeRef = useRef<number>(Date.now());

  // Calculate connection count for each node
  const nodeConnectionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    nodes.forEach(node => {
      counts[node.id] = 0;
    });
    links.forEach(link => {
      const sourceId = typeof link.source === 'string' ? link.source : link.source.id;
      const targetId = typeof link.target === 'string' ? link.target : link.target.id;
      counts[sourceId] = (counts[sourceId] || 0) + 1;
      counts[targetId] = (counts[targetId] || 0) + 1;
    });
    return counts;
  }, [nodes, links]);

  // Set initial zoom level to make dots appear smaller
  useEffect(() => {
    if (graphRef.current) {
      // Set default zoom to 0.6 (zoomed out) to make dots appear smaller
      graphRef.current.zoom(0.9, 0);
    }
  }, []); // Run only once on mount

  // Focus on a specific node when focusedNodeId changes
  useEffect(() => {
    if (focusedNodeId && graphRef.current) {
      const node = nodes.find(n => n.id === focusedNodeId);
      if (node) {
        graphRef.current.centerAt(node.x, node.y, 1000);
        graphRef.current.zoom(2, 1000);
      }
    }
  }, [focusedNodeId, nodes]);

  // Get connected node IDs for highlighting (based on hover)
  const highlightNodes = useMemo(() => {
    if (!hoveredNodeId) return new Set<string>();

    const connectedNodes = new Set<string>([hoveredNodeId]);
    links.forEach(link => {
      const sourceId = typeof link.source === 'string' ? link.source : link.source.id;
      const targetId = typeof link.target === 'string' ? link.target : link.target.id;

      if (sourceId === hoveredNodeId) connectedNodes.add(targetId);
      if (targetId === hoveredNodeId) connectedNodes.add(sourceId);
    });

    return connectedNodes;
  }, [hoveredNodeId, links]);

  const highlightLinks = useMemo(() => {
    if (!hoveredNodeId) return new Set<string>();

    const connectedLinks = new Set<string>();
    links.forEach((link) => {
      const sourceId = typeof link.source === 'string' ? link.source : link.source.id;
      const targetId = typeof link.target === 'string' ? link.target : link.target.id;

      if (sourceId === hoveredNodeId || targetId === hoveredNodeId) {
        connectedLinks.add(`${sourceId}-${targetId}`);
      }
    });

    return connectedLinks;
  }, [hoveredNodeId, links]);

  // Animation loop for smooth transitions
  useEffect(() => {
    const TRANSITION_SPEED = 0.12; // Higher = faster transition (~250ms feel)

    const animate = () => {
      const now = Date.now();
      const deltaTime = (now - lastUpdateTimeRef.current) / 16.67; // Normalize to 60fps
      lastUpdateTimeRef.current = now;

      const speed = TRANSITION_SPEED * deltaTime;

      // Calculate target values based on hoveredNodeId
      const nodeTargets: Record<string, number> = {};
      const linkOpacityTargets: Record<string, number> = {};
      const linkColorTargets: Record<string, number> = {};
      const labelOffsetTargets: Record<string, number> = {};

      if (hoveredNodeId) {
        // Set targets for nodes
        nodes.forEach(node => {
          const isConnected = highlightNodes.has(node.id);
          nodeTargets[node.id] = isConnected ? 1.0 : 0.2;

          // Label offset: hovered node gets extra offset (4px down)
          labelOffsetTargets[node.id] = node.id === hoveredNodeId ? 4 : 0;
        });

        // Set targets for links
        links.forEach(link => {
          const sourceId = typeof link.source === 'string' ? link.source : link.source.id;
          const targetId = typeof link.target === 'string' ? link.target : link.target.id;
          const linkKey = `${sourceId}-${targetId}`;
          const isConnected = highlightLinks.has(linkKey);

          linkOpacityTargets[linkKey] = isConnected ? 1.0 : 0.2;
          linkColorTargets[linkKey] = isConnected ? 1.0 : 0.0; // 1.0 = orange, 0.0 = grey
        });
      } else {
        // No hover: all back to 1.0 opacity, 0.0 color (grey)
        nodes.forEach(node => {
          nodeTargets[node.id] = 1.0;
          labelOffsetTargets[node.id] = 0;
        });
        links.forEach(link => {
          const sourceId = typeof link.source === 'string' ? link.source : link.source.id;
          const targetId = typeof link.target === 'string' ? link.target : link.target.id;
          const linkKey = `${sourceId}-${targetId}`;
          linkOpacityTargets[linkKey] = 1.0;
          linkColorTargets[linkKey] = 0.0;
        });
      }

      // Smoothly interpolate current values toward targets
      setNodeOpacities(prev => {
        const next = { ...prev };
        Object.keys(nodeTargets).forEach(id => {
          const current = prev[id] ?? 1.0;
          const target = nodeTargets[id];
          next[id] = current + (target - current) * speed;
        });
        return next;
      });

      setLinkOpacities(prev => {
        const next = { ...prev };
        Object.keys(linkOpacityTargets).forEach(key => {
          const current = prev[key] ?? 1.0;
          const target = linkOpacityTargets[key];
          next[key] = current + (target - current) * speed;
        });
        return next;
      });

      setLinkColors(prev => {
        const next = { ...prev };
        Object.keys(linkColorTargets).forEach(key => {
          const current = prev[key] ?? 0.0;
          const target = linkColorTargets[key];
          next[key] = current + (target - current) * speed;
        });
        return next;
      });

      setLabelOffsets(prev => {
        const next = { ...prev };
        Object.keys(labelOffsetTargets).forEach(id => {
          const current = prev[id] ?? 0;
          const target = labelOffsetTargets[id];
          next[id] = current + (target - current) * speed;
        });
        return next;
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [hoveredNodeId, nodes, links, highlightNodes, highlightLinks]);

  // Node painting with connection-based sizing
  const paintNode = useCallback((node: any, ctx: CanvasRenderingContext2D) => {
    const connectionCount = nodeConnectionCounts[node.id] || 0;
    const baseSize = 2;
    const sizeIncrement = 0.8;

    // All nodes use the same sizing formula (slower growth progression)
    const size = baseSize + (connectionCount * sizeIncrement);

    const isHovered = node.id === hoveredNodeId;

    // All nodes are dark grey, turn orange when hovered
    const color = isHovered ? '#FF8C00' : '#4b5563';

    // Apply animated opacity for smooth transitions
    const animatedOpacity = nodeOpacities[node.id] ?? 1.0;
    ctx.globalAlpha = animatedOpacity;

    // Draw dot with opacity
    ctx.beginPath();
    ctx.arc(node.x, node.y, size, 0, 2 * Math.PI, false);
    ctx.fillStyle = color;
    ctx.fill();

    // Draw label for all nodes (always visible, inherits globalAlpha)
    const label = node.name;
    const fontSize = 8;  // Even smaller font size
    ctx.font = `300 ${fontSize}px Sans-Serif`;  // 300 = light weight
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Text (no background) with animated offset for hovered node
    ctx.fillStyle = '#000000';
    const animatedLabelOffset = labelOffsets[node.id] ?? 0;
    ctx.fillText(label, node.x, node.y + size + 8 + animatedLabelOffset);

    // Reset alpha for next rendering
    ctx.globalAlpha = 1.0;
  }, [nodeConnectionCounts, highlightNodes, hoveredNodeId, nodeOpacities, labelOffsets]);

  // Link painting - draw from edge to edge of nodes
  const paintLink = useCallback((link: any, ctx: CanvasRenderingContext2D) => {
    // Get source and target IDs for highlighting check
    const sourceId = typeof link.source === 'string' ? link.source : link.source.id;
    const targetId = typeof link.target === 'string' ? link.target : link.target.id;
    const linkKey = `${sourceId}-${targetId}`;

    // Apply animated opacity for smooth transitions
    const animatedOpacity = linkOpacities[linkKey] ?? 1.0;
    ctx.globalAlpha = animatedOpacity;

    // Get source and target nodes
    const source = typeof link.source === 'object' ? link.source : nodes.find(n => n.id === link.source);
    const target = typeof link.target === 'object' ? link.target : nodes.find(n => n.id === link.target);

    // Check if nodes exist and have valid positions
    if (!source || !target ||
        source.x === undefined || source.y === undefined ||
        target.x === undefined || target.y === undefined) {
      ctx.globalAlpha = 1.0;
      return;
    }

    // Calculate node sizes (same logic as paintNode)
    const baseSize = 2;
    const sizeIncrement = 0.8;
    const sourceCount = nodeConnectionCounts[source.id] || 0;
    const targetCount = nodeConnectionCounts[target.id] || 0;
    const sourceSize = baseSize + (sourceCount * sizeIncrement);
    const targetSize = baseSize + (targetCount * sizeIncrement);

    // Calculate vector between nodes
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Avoid division by zero
    if (distance === 0) {
      ctx.globalAlpha = 1.0;
      return;
    }

    // Calculate unit vector
    const ux = dx / distance;
    const uy = dy / distance;

    // Calculate edge points (start from edge of source, end at edge of target)
    const sourceEdgeX = source.x + sourceSize * ux;
    const sourceEdgeY = source.y + sourceSize * uy;
    const targetEdgeX = target.x - targetSize * ux;
    const targetEdgeY = target.y - targetSize * uy;

    // Draw line from edge to edge
    ctx.beginPath();
    ctx.moveTo(sourceEdgeX, sourceEdgeY);
    ctx.lineTo(targetEdgeX, targetEdgeY);

    // Interpolate between grey and orange based on linkColors value
    const colorProgress = linkColors[linkKey] ?? 0.0;
    const greyColor = { r: 156, g: 163, b: 175 };  // #9ca3af (lighter grey)
    const orangeColor = { r: 255, g: 140, b: 0 };   // #FF8C00

    const r = Math.round(greyColor.r + (orangeColor.r - greyColor.r) * colorProgress);
    const g = Math.round(greyColor.g + (orangeColor.g - greyColor.g) * colorProgress);
    const b = Math.round(greyColor.b + (orangeColor.b - greyColor.b) * colorProgress);

    ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.lineWidth = 0.6;
    ctx.stroke();

    // Reset alpha for next rendering
    ctx.globalAlpha = 1.0;
  }, [highlightLinks, hoveredNodeId, nodes, nodeConnectionCounts, linkOpacities, linkColors]);

  const backgroundColor = '#f9fafb';

  // Generate a key based on nodes and links to force re-render on data changes
  const graphKey = useMemo(() => {
    return `${nodes.length}-${links.length}-${nodes.map(n => n.id).join(',')}`;
  }, [nodes, links]);

  return (
    <div className="w-full h-full relative overflow-hidden">
      <ForceGraph2D
        key={graphKey}
        ref={graphRef}
        graphData={{ nodes, links }}
        nodeCanvasObject={paintNode}
        linkCanvasObject={paintLink}
        nodeLabel=""
        onNodeHover={(node) => setHoveredNodeId(node?.id || null)}
        onNodeClick={onNodeClick}
        onBackgroundClick={() => onNodeClick(null as any)}
        backgroundColor={backgroundColor}
        nodeRelSize={6}
        linkDirectionalParticles={0}
        linkWidth={1}
        d3AlphaDecay={0.01}
        d3VelocityDecay={0.15}
        warmupTicks={100}
        cooldownTicks={2000}
        enableNodeDrag={true}
        onNodeDrag={(node) => {
          // During drag, pan the camera to follow the node
          if (graphRef.current && node) {
            graphRef.current.centerAt(node.x, node.y, 0);
          }
        }}
        onNodeDragEnd={(node) => {
          if (graphRef.current) {
            // "Reheat" the simulation to create recoil effect
            graphRef.current.d3ReheatSimulation();
          }
        }}
        enableZoomInteraction={true}
        enablePanInteraction={true}
        minZoom={0.8}
        maxZoom={2.5}
        d3ForceConfig={{
          charge: { strength: -500 },
          link: { distance: 150 },
          center: { strength: 0.05 }
        }}
      />
    </div>
  );
}
