import type { FunnelGraph, FunnelNodeType } from "./types";

export type FunnelWarning =
  | { kind: "sales_outgoing_invalid"; message: string }
  | { kind: "orphan_nodes"; message: string; nodeIds: string[] };

export function getOutgoingCount(graph: FunnelGraph, nodeId: string): number {
  console.debug("[Rules::getOutgoingCount]");

  let count = 0;
  for (const edge of graph.edges) {
    if (edge.source === nodeId) count += 1;
  }
  return count;
}

export function canHaveOutgoing(nodeType: FunnelNodeType): boolean {
  console.debug("[Rules::canHaveOutgoing]");

  return nodeType !== "thankyou";
}

export function getFunnelWarnings(graph: FunnelGraph): FunnelWarning[] {
  console.debug("[Rules::getFunnelWarnings]");

  const warnings: FunnelWarning[] = [];

  const salesNode = graph.nodes.find((n) => n.data?.nodeType === "sales");
  if (salesNode) {
    const outgoing = getOutgoingCount(graph, salesNode.id);
    if (outgoing !== 1) {
      warnings.push({
        kind: "sales_outgoing_invalid",
        message: `Sales Page should have exactly 1 outgoing connection (currently ${outgoing}).`,
      });
    }
  }

  const connectedNodeIds = new Set<string>();
  for (const edge of graph.edges) {
    connectedNodeIds.add(edge.source);
    connectedNodeIds.add(edge.target);
  }

  const orphanIds = graph.nodes.filter((n) => !connectedNodeIds.has(n.id)).map((n) => n.id);
  if (orphanIds.length > 0) {
    warnings.push({
      kind: "orphan_nodes",
      message: `This funnel has ${orphanIds.length} orphan node(s).`,
      nodeIds: orphanIds,
    });
  }

  return warnings;
}
