import type { FunnelGraph, FunnelNodeType } from "./types";

const TITLE_PREFIX_BY_TYPE: Record<Extract<FunnelNodeType, "upsell" | "downsell">, string> = {
  upsell: "Upsell",
  downsell: "Downsell",
};

export function getNextAutoTitle(graph: FunnelGraph, nodeType: FunnelNodeType): string {
  console.debug("[Labels::getNextAutoTitle]");

  if (nodeType !== "upsell" && nodeType !== "downsell") {
    return nodeType === "sales"
      ? "Sales Page"
      : nodeType === "order"
        ? "Order Page"
        : "Thank You";
  }

  const prefix = TITLE_PREFIX_BY_TYPE[nodeType];
  const regex = new RegExp(`^${prefix}\\s+(\\d+)$`, "i");

  let max = 0;
  for (const node of graph.nodes) {
    if (node.data?.nodeType !== nodeType) continue;
    const match = regex.exec(node.data?.title ?? "");
    if (!match) continue;
    const n = Number(match[1]);
    if (Number.isFinite(n)) max = Math.max(max, n);
  }

  return `${prefix} ${max + 1}`;
}
