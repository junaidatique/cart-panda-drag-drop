import { useCallback, useMemo, useRef } from "react";
import ReactFlow, {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  type Connection,
  type NodeTypes,
  type ReactFlowInstance,
} from "reactflow";
import { useDevLogOnce } from "../../../shared/logging/useDevLogOnce";
import { canHaveOutgoing } from "../model/rules";
import { getNextAutoTitle } from "../model/labels";
import type { FunnelEdge, FunnelGraph, FunnelNode, FunnelNodeType } from "../model/types";
import DownsellNode from "./nodes/DownsellNode";
import OrderNode from "./nodes/OrderNode";
import SalesNode from "./nodes/SalesNode";
import ThankYouNode from "./nodes/ThankYouNode";
import UpsellNode from "./nodes/UpsellNode";

type Props = {
  graph: FunnelGraph;
  setNodes: (next: FunnelNode[] | ((prev: FunnelNode[]) => FunnelNode[])) => void;
  setEdges: (next: FunnelEdge[] | ((prev: FunnelEdge[]) => FunnelEdge[])) => void;
  salesInvalid: boolean;
  orphanNodeIds: Set<string>;
};

const NODE_TYPES: NodeTypes = {
  sales: SalesNode,
  order: OrderNode,
  upsell: UpsellNode,
  downsell: DownsellNode,
  thankyou: ThankYouNode,
};

export default function Canvas({ graph, setNodes, setEdges, salesInvalid, orphanNodeIds }: Props) {
  useDevLogOnce("[Canvas::render]");

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const rfRef = useRef<ReactFlowInstance | null>(null);

  const nodesWithWarnings = useMemo(() => {
    return graph.nodes.map((n) => {
      const isSales = n.data?.nodeType === "sales";
      const hasWarning = (isSales && salesInvalid) || orphanNodeIds.has(n.id);
      return {
        ...n,
        className: hasWarning ? "ring-2 ring-amber-200" : undefined,
      };
    });
  }, [graph.nodes, orphanNodeIds, salesInvalid]);

  const onConnect = useCallback(
    (connection: Connection) => {
      console.debug("[Canvas::onConnect]");
      setEdges((eds) => addEdge({ ...connection, markerEnd: { type: MarkerType.ArrowClosed } }, eds));
    },
    [setEdges],
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      console.debug("[Canvas::onDrop]");
      event.preventDefault();

      const nodeType = event.dataTransfer.getData("application/cartpanda-node-type") as FunnelNodeType | "";
      if (!nodeType) return;

      const bounds = wrapperRef.current?.getBoundingClientRect();
      const rf = rfRef.current;
      if (!bounds || !rf) return;

      const position = rf.screenToFlowPosition({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      });

      setNodes((prev) => {
        const isUnique = nodeType === "sales" || nodeType === "order";
        if (isUnique && prev.some((n) => n.data?.nodeType === nodeType)) {
          return prev;
        }

        const graphForTitle: FunnelGraph = { nodes: prev, edges: graph.edges };
        const title = getNextAutoTitle(graphForTitle, nodeType);

        const primaryCtaLabel =
          nodeType === "sales"
            ? "Go to Checkout"
            : nodeType === "order"
              ? "Place Order"
              : nodeType === "thankyou"
                ? "Done"
                : "Continue";

        const nextNode: FunnelNode = {
          id: `${nodeType}-${crypto.randomUUID()}`,
          type: nodeType,
          position,
          data: { nodeType, title, primaryCtaLabel },
        };

        return [...prev, nextNode];
      });
    },
    [graph.edges, setNodes],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    console.debug("[Canvas::onDragOver]");
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const isValidConnection = useCallback(
    (connection: Connection) => {
      console.debug("[Canvas::isValidConnection]");
      const sourceNode = graph.nodes.find((n) => n.id === connection.source);
      const sourceType = sourceNode?.data?.nodeType;
      if (!sourceType) return true;
      return canHaveOutgoing(sourceType);
    },
    [graph.nodes],
  );

  return (
    <div ref={wrapperRef} className="h-full w-full">
      <ReactFlow
        nodes={nodesWithWarnings}
        edges={graph.edges.map((e) => ({ ...e, markerEnd: { type: MarkerType.ArrowClosed } }))}
        nodeTypes={NODE_TYPES}
        onInit={(rf) => {
          console.debug("[Canvas::onInit]");
          rfRef.current = rf;
        }}
        onNodesChange={(changes) => {
          console.debug("[Canvas::onNodesChange]");
          setNodes((nds) => applyNodeChanges(changes, nds));
        }}
        onEdgesChange={(changes) => {
          console.debug("[Canvas::onEdgesChange]");
          setEdges((eds) => applyEdgeChanges(changes, eds));
        }}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        isValidConnection={isValidConnection}
        fitView
      >
        <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="#e2e8f0" />
        <Controls />
      </ReactFlow>
    </div>
  );
}
