import { memo } from "react";
import { LogIn } from "lucide-react";
import { BaseNode, OutputHandle } from "./BaseNode";

function InputNodeComponent({ data, selected }: { data: { label: string; locked?: boolean }; selected?: boolean }) {
  return (
    <BaseNode
      category="io"
      label={data.label || "Input"}
      icon={<LogIn className="h-3.5 w-3.5" />}
      locked={data.locked}
      selected={selected}
      subtitle="Entry point"
      handles={<OutputHandle />}
    />
  );
}

export const InputNode = memo(InputNodeComponent);
