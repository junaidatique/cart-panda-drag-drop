import { useDevLogOnce } from "../../../../shared/logging/useDevLogOnce";
import { canHaveOutgoing } from "../../model/rules";
import type { FunnelNodeData } from "../../model/types";
import BaseNode from "./BaseNode";

export default function UpsellNode({ data, selected }: { data: FunnelNodeData; selected?: boolean }) {
  useDevLogOnce("[UpsellNode::render]");
  return <BaseNode data={data} showWarning={selected} canHaveOutgoing={canHaveOutgoing(data.nodeType)} />;
}

