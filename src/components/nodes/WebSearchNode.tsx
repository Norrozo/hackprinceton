import { memo } from "react";
import { Search } from "lucide-react";
import { BaseNode, InputHandle, OutputHandle } from "./BaseNode";

function WebSearchNodeComponent({ data, selected }: { data: { label: string }; selected?: boolean }) {
  return (
    <BaseNode
      category="tool"
      label={data.label || "Web Search"}
      icon={<Search className="h-3.5 w-3.5" />}
      selected={selected}
      subtitle="Search the web"
      handles={
        <>
          <InputHandle />
          <OutputHandle />
        </>
      }
    />
  );
}

export const WebSearchNode = memo(WebSearchNodeComponent);
