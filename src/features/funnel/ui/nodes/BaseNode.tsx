import clsx from "clsx";
import { Handle, Position } from "reactflow";
import { useDevLogOnce } from "../../../../shared/logging/useDevLogOnce";
import type { FunnelNodeData } from "../../model/types";

type Props = {
  data: FunnelNodeData;
  showWarning?: boolean;
  canHaveOutgoing: boolean;
};

export default function BaseNode({ data, showWarning, canHaveOutgoing }: Props) {
  useDevLogOnce("[BaseNode::render]");

  return (
    <div
      className={clsx(
        "min-w-48 rounded-xl border bg-white px-3 py-2 shadow-sm",
        showWarning ? "border-amber-400 ring-2 ring-amber-200" : "border-slate-200",
      )}
    >
      <Handle type="target" position={Position.Left} className="!h-3 !w-3 !bg-slate-500" />

      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{data.nodeType}</div>
          <div className="mt-0.5 text-sm font-semibold">{data.title}</div>
          <div className="mt-2 inline-flex rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white">
            {data.primaryCtaLabel}
          </div>
        </div>
        <div className="mt-1 h-10 w-10 rounded-lg bg-slate-100" aria-hidden />
      </div>

      {canHaveOutgoing ? (
        <Handle type="source" position={Position.Right} className="!h-3 !w-3 !bg-slate-900" />
      ) : (
        <div className="mt-2 text-xs text-slate-500">No outgoing connections</div>
      )}
    </div>
  );
}

