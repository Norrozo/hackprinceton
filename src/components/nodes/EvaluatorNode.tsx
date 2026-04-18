import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { CheckCircle } from "lucide-react";
import { BaseNode, InputHandle, handleStyle } from "./BaseNode";
import { modelMap } from "@/data/models";
import { Badge } from "@/components/ui/badge";

interface EvaluatorData {
  label: string;
  model?: string;
  passFailCriteria?: string;
}

function EvaluatorNodeComponent({ id, data, selected }: { id: string; data: EvaluatorData; selected?: boolean }) {
  const model = data.model ? modelMap[data.model] : null;

  return (
    <BaseNode
      nodeId={id}
      category="brain"
      label={data.label || "Evaluator"}
      icon={<CheckCircle className="h-3.5 w-3.5" />}
      selected={selected}
      badges={
        <span className="text-[9px] font-bold opacity-80">EVAL</span>
      }
      handles={
        <>
          <InputHandle />
          <Handle
            type="source"
            position={Position.Right}
            id="pass"
            style={{ ...handleStyle, top: "40%", background: "hsl(var(--status-success))", borderColor: "hsl(var(--status-success))" }}
          />
          <Handle
            type="source"
            position={Position.Right}
            id="fail"
            style={{ ...handleStyle, top: "70%", background: "hsl(var(--status-error))", borderColor: "hsl(var(--status-error))" }}
          />
        </>
      }
    >
      {model ? (
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
          {model.name}
        </Badge>
      ) : (
        <span className="text-status-warning text-[10px]">No model</span>
      )}
      <div className="flex gap-2 text-[9px] mt-1">
        <span className="text-status-success font-medium">Pass</span>
        <span className="text-status-error font-medium">Fail</span>
      </div>
    </BaseNode>
  );
}

export const EvaluatorNode = memo(EvaluatorNodeComponent);
