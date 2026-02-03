import type { FunnelGraph } from "../model/types";

const STORAGE_KEY = "cartpanda:funnel:v1";

export function saveFunnel(graph: FunnelGraph) {
  console.info("[Storage::saveFunnel]");

  localStorage.setItem(STORAGE_KEY, JSON.stringify(graph));
}

export function loadFunnel(): FunnelGraph | null {
  console.info("[Storage::loadFunnel]");

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as FunnelGraph;
  } catch {
    return null;
  }
}

export function exportFunnelJson(graph: FunnelGraph): string {
  console.info("[Storage::exportFunnelJson]");

  return JSON.stringify(graph, null, 2);
}

export function importFunnelJson(raw: string): FunnelGraph {
  console.info("[Storage::importFunnelJson]");

  const parsed = JSON.parse(raw) as FunnelGraph;
  if (!parsed || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
    throw new Error("Invalid funnel JSON shape.");
  }
  return parsed;
}
