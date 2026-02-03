import { useDevLogOnce } from "../../../shared/logging/useDevLogOnce";
import type { FunnelNodeType } from "../model/types";

const ITEMS: Array<{ type: FunnelNodeType; label: string; description: string }> = [
  { type: "sales", label: "Sales Page", description: "Entry page of the funnel" },
  { type: "order", label: "Order Page", description: "Checkout step" },
  { type: "upsell", label: "Upsell", description: "Offer after purchase intent" },
  { type: "downsell", label: "Downsell", description: "Alternative offer" },
  { type: "thankyou", label: "Thank You", description: "Final page (no outgoing)" },
];

export default function Palette() {
  useDevLogOnce("[Palette::render]");

  return (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-4">
        <h1 className="text-base font-semibold">Palette</h1>
        <p className="mt-1 text-xs text-slate-600">Drag a node onto the canvas to add it.</p>
      </div>

      <div className="flex-1 space-y-3 overflow-auto p-4">
        {ITEMS.map((item) => (
          <div
            key={item.type}
            className="cursor-grab rounded-lg border border-slate-200 p-3 active:cursor-grabbing"
            draggable
            onDragStart={(e) => {
              console.debug("[Palette::onDragStart]");
              e.dataTransfer.setData("application/cartpanda-node-type", item.type);
              e.dataTransfer.effectAllowed = "move";
            }}
            role="button"
            tabIndex={0}
            aria-label={`Drag ${item.label} node`}
          >
            <div className="text-sm font-medium">{item.label}</div>
            <div className="mt-1 text-xs text-slate-600">{item.description}</div>
          </div>
        ))}
      </div>
    </aside>
  );
}
