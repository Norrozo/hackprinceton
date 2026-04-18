import { memo } from "react";
import { Filter } from "lucide-react";
import { BaseNode, InputHandle, OutputHandle } from "./BaseNode";
import { Badge } from "@/components/ui/badge";

interface ContextGateData {
  label: string;
  contextGateMode?: "full_reset" | "structured_sendoff" | null;
}

function ContextGateNodeComponent({ id, data, selected }: { id: string; data: ContextGateData; selected?: boolean }) {
  const mode = data.contextGateMode;

  return (
    <BaseNode
      nodeId={id}
      category="control"
      label={data.label || "Context Gate"}
      icon={<Filter className="h-3.5 w-3.5" />}
      selected={selected}
      badges={
        !mode ? (
          <span className="flex h-2 w-2 rounded-full bg-status-warning" />
        ) : null
      }
      handles={
        <>
          <InputHandle />
          <OutputHandle />
        </>
      }
    >
      {mode === "full_reset" && (
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
          Full Reset
        </Badge>
      )}
      {mode === "structured_sendoff" && (
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
          Structured Sendoff
        </Badge>
      )}
      {!mode && (
        <span className="text-status-warning text-[10px] font-medium">
          Unconfigured
        </span>
      )}
    </BaseNode>
  );
}

export const ContextGateNode = memo(ContextGateNodeComponent);
