import { memo } from "react";
import { LogOut } from "lucide-react";
import { BaseNode, InputHandle } from "./BaseNode";

function OutputNodeComponent({ data, selected }: { data: { label: string; locked?: boolean }; selected?: boolean }) {
  return (
    <BaseNode
      category="io"
      label={data.label || "Output"}
      icon={<LogOut className="h-3.5 w-3.5" />}
      locked={data.locked}
      selected={selected}
      subtitle="Final output"
      handles={<InputHandle />}
    />
  );
}

export const OutputNode = memo(OutputNodeComponent);
