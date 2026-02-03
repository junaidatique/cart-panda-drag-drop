import { useDevLogOnce } from "../../../../shared/logging/useDevLogOnce";
import { canHaveOutgoing } from "../../model/rules";
import type { FunnelNodeData } from "../../model/types";
import BaseNode from "./BaseNode";

export default function ThankYouNode({ data }: { data: FunnelNodeData }) {
  useDevLogOnce("[ThankYouNode::render]");
  return <BaseNode data={data} showWarning={data.warning ?? false} canHaveOutgoing={canHaveOutgoing(data.nodeType)} />;
}
