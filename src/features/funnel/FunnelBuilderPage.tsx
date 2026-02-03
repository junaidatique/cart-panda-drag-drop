import { useEffect, useMemo, useRef, useState } from "react";
import { MarkerType, useEdgesState, useNodesState } from "reactflow";
import Button from "../../shared/ui/Button";
import { useDevLogOnce } from "../../shared/logging/useDevLogOnce";
import { getFunnelWarnings } from "./model/rules";
import type { FunnelGraph } from "./model/types";
import { exportFunnelJson, importFunnelJson, loadFunnel, saveFunnel } from "./persistence/storage";
import Canvas from "./ui/Canvas";
import Palette from "./ui/Palette";

function buildDefaultGraph(): FunnelGraph {
  console.info("[FunnelBuilderPage::buildDefaultGraph]");

  const salesId = "sales-1";
  const orderId = "order-1";
  return {
    nodes: [
      {
        id: salesId,
        type: "sales",
        position: { x: 0, y: 0 },
        data: { nodeType: "sales", title: "Sales Page", primaryCtaLabel: "Go to Checkout" },
      },
      {
        id: orderId,
        type: "order",
        position: { x: 320, y: 0 },
        data: { nodeType: "order", title: "Order Page", primaryCtaLabel: "Place Order" },
      },
    ],
    edges: [{ id: "e-sales-order", source: salesId, target: orderId, markerEnd: { type: MarkerType.ArrowClosed } }],
  };
}

export default function FunnelBuilderPage() {
  useDevLogOnce("[FunnelBuilderPage::render]");

  const initialGraph = useMemo(() => loadFunnel() ?? buildDefaultGraph(), []);
  const [nodes, setNodes] = useNodesState(initialGraph.nodes);
  const [edges, setEdges] = useEdgesState(initialGraph.edges);

  const graph: FunnelGraph = useMemo(() => ({ nodes, edges }), [nodes, edges]);
  const warnings = useMemo(() => getFunnelWarnings(graph), [graph]);

  const salesInvalid = warnings.some((w) => w.kind === "sales_outgoing_invalid");
  const orphanNodeIds = useMemo(() => {
    const orphan = warnings.find((w) => w.kind === "orphan_nodes");
    return new Set(orphan?.kind === "orphan_nodes" ? orphan.nodeIds : []);
  }, [warnings]);

  const saveTimerRef = useRef<number | null>(null);
  useEffect(() => {
    console.debug("[FunnelBuilderPage::useEffect(persist)]");

    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      saveFunnel(graph);
    }, 250);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [graph]);

  const [exportOpen, setExportOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);

  const exportJson = useMemo(() => exportFunnelJson(graph), [graph]);

  return (
    <div className="flex h-full">
      <Palette />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold">Upsell Funnel Builder</div>
            <div className="text-xs text-slate-600">Drag nodes, connect them, export/import JSON. Saved to localStorage.</div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={() => {
                console.info("[FunnelBuilderPage::onClickExport]");
                setExportOpen(true);
              }}
            >
              Export JSON
            </Button>
            <Button
              type="button"
              onClick={() => {
                console.info("[FunnelBuilderPage::onClickImport]");
                setImportError(null);
                setImportText("");
                setImportOpen(true);
              }}
            >
              Import JSON
            </Button>
          </div>
        </header>

        {warnings.length > 0 ? (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900" role="status">
            <div className="font-medium">Warnings</div>
            <ul className="mt-1 list-disc pl-5 text-xs">
              {warnings.map((w) => (
                <li key={w.kind}>{w.message}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="min-h-0 flex-1">
          <Canvas graph={graph} setNodes={setNodes} setEdges={setEdges} salesInvalid={salesInvalid} orphanNodeIds={orphanNodeIds} />
        </div>
      </main>

      {exportOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-2xl rounded-xl bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Export JSON</div>
              <Button type="button" onClick={() => setExportOpen(false)}>
                Close
              </Button>
            </div>
            <textarea className="mt-3 h-80 w-full rounded-md border border-slate-200 p-3 font-mono text-xs" readOnly value={exportJson} />
            <div className="mt-3 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="primary"
                onClick={async () => {
                  console.info("[FunnelBuilderPage::onCopyExport]");
                  await navigator.clipboard.writeText(exportJson);
                }}
              >
                Copy
              </Button>
              <Button
                type="button"
                onClick={() => {
                  console.info("[FunnelBuilderPage::onDownloadExport]");
                  const blob = new Blob([exportJson], { type: "application/json" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "funnel.json";
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Download
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {importOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-2xl rounded-xl bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Import JSON</div>
              <Button type="button" onClick={() => setImportOpen(false)}>
                Close
              </Button>
            </div>
            <textarea
              className="mt-3 h-80 w-full rounded-md border border-slate-200 p-3 font-mono text-xs"
              value={importText}
              onChange={(e) => {
                console.debug("[FunnelBuilderPage::onChangeImportText]");
                setImportText(e.target.value);
              }}
              placeholder="Paste exported funnel JSON here..."
            />
            {importError ? <div className="mt-2 text-xs text-rose-600">{importError}</div> : null}
            <div className="mt-3 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  console.info("[FunnelBuilderPage::onApplyImport]");
                  try {
                    const imported = importFunnelJson(importText);
                    setNodes(imported.nodes);
                    setEdges(imported.edges);
                    setImportOpen(false);
                  } catch (e) {
                    setImportError(e instanceof Error ? e.message : "Failed to import JSON.");
                  }
                }}
              >
                Apply
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
