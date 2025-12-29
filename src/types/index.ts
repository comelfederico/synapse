export interface Person {
  id: string;
  name: string;
  company: string;
  occasion: string;
  isMe: boolean;
}

export interface Link {
  source: string;
  target: string;
}

export interface GraphNode extends Person {
  // Additional properties for force-graph
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
}

export interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}
