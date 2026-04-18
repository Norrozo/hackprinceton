import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { ShieldAlert } from "lucide-react";
import { BaseNode, InputHandle, handleStyle } from "./BaseNode";

function FallbackRouterNodeComponent({ id, data, selected }: { id: string; data: { label: string }; selected?: boolean }) {
  return (
    <BaseNode
      nodeId={id}
      category="control"
      label={data.label || "Fallback Router"}
      icon={<ShieldAlert className="h-3.5 w-3.5" />}
      selected={selected}
      handles={
        <>
          <InputHandle />
          <Handle
            type="source"
            position={Position.Right}
            id="success"
            style={{ ...handleStyle, top: "35%", background: "hsl(var(--status-success))", borderColor: "hsl(var(--status-success))" }}
          />
          <Handle
            type="source"
            position={Position.Right}
            id="failure"
            style={{ ...handleStyle, top: "65%", background: "hsl(var(--status-error))", borderColor: "hsl(var(--status-error))" }}
          />
        </>
      }
    >
      <div className="flex gap-3 text-[9px] font-medium">
        <span className="text-status-success">Success</span>
        <span className="text-status-error">Failure</span>
      </div>
    </BaseNode>
  );
}

export const FallbackRouterNode = memo(FallbackRouterNodeComponent);
