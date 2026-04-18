import { memo } from "react";
import { Database } from "lucide-react";
import { BaseNode, InputHandle, OutputHandle } from "./BaseNode";
import { Badge } from "@/components/ui/badge";

interface ToolRAGData {
  label: string;
  kValue?: number;
}

function ToolRAGNodeComponent({ data, selected }: { data: ToolRAGData; selected?: boolean }) {
  return (
    <BaseNode
      category="tool"
      label={data.label || "Tool RAG"}
      icon={<Database className="h-3.5 w-3.5" />}
      selected={selected}
      handles={
        <>
          <InputHandle />
          <OutputHandle />
        </>
      }
    >
      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
        k={data.kValue ?? 5}
      </Badge>
    </BaseNode>
  );
}

export const ToolRAGNode = memo(ToolRAGNodeComponent);
