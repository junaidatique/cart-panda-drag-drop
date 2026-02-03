import type { Edge, Node } from "reactflow";

export type FunnelNodeType = "sales" | "order" | "upsell" | "downsell" | "thankyou";

export type FunnelNodeData = {
  title: string;
  primaryCtaLabel: string;
  nodeType: FunnelNodeType;
  warning?: boolean;
};

export type FunnelNode = Node<FunnelNodeData>;
export type FunnelEdge = Edge;

export type FunnelGraph = {
  nodes: FunnelNode[];
  edges: FunnelEdge[];
};
