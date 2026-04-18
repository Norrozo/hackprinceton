import { memo } from "react";
import { Brain } from "lucide-react";
import { BaseNode, InputHandle, OutputHandle } from "./BaseNode";
import { modelMap } from "@/data/models";
import { Badge } from "@/components/ui/badge";

interface ExecutorData {
  label: string;
  model?: string;
  systemPrompt?: string;
}

function ExecutorNodeComponent({ id, data, selected }: { id: string; data: ExecutorData; selected?: boolean }) {
  const model = data.model ? modelMap[data.model] : null;

  return (
    <BaseNode
      nodeId={id}
      category="brain"
      label={data.label || "Executor"}
      icon={<Brain className="h-3.5 w-3.5" />}
      selected={selected}
      handles={
        <>
          <InputHandle />
          <OutputHandle />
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
      {data.systemPrompt && (
        <div className="text-[10px] truncate opacity-70 mt-0.5">
          {data.systemPrompt.slice(0, 40)}...
        </div>
      )}
    </BaseNode>
  );
}

export const ExecutorNode = memo(ExecutorNodeComponent);
