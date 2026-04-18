import { memo } from "react";
import { FileText } from "lucide-react";
import { BaseNode, InputHandle, OutputHandle } from "./BaseNode";

function FileRWNodeComponent({ data, selected }: { data: { label: string }; selected?: boolean }) {
  return (
    <BaseNode
      category="tool"
      label={data.label || "File R/W"}
      icon={<FileText className="h-3.5 w-3.5" />}
      selected={selected}
      subtitle="Read/write files"
      handles={
        <>
          <InputHandle />
          <OutputHandle />
        </>
      }
    />
  );
}

export const FileRWNode = memo(FileRWNodeComponent);
