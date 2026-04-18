import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { GitBranch } from "lucide-react";
import { BaseNode, InputHandle, handleStyle } from "./BaseNode";
import { modelMap } from "@/data/models";
import { Badge } from "@/components/ui/badge";

interface RouterData {
  label: string;
  model?: string;
  routes?: string[];
}

function RouterNodeComponent({ id, data, selected }: { id: string; data: RouterData; selected?: boolean }) {
  const model = data.model ? modelMap[data.model] : null;
  const routes = data.routes ?? ["Route A", "Route B"];

  return (
    <BaseNode
      nodeId={id}
      category="control"
      label={data.label || "Router"}
      icon={<GitBranch className="h-3.5 w-3.5" />}
      selected={selected}
      handles={
        <>
          <InputHandle />
          {routes.map((route, i) => {
            const total = routes.length;
            const pct = total === 1 ? 50 : 25 + (i * 50) / (total - 1);
            return (
              <Handle
                key={route}
                type="source"
                position={Position.Right}
                id={`route-${i}`}
                style={{ ...handleStyle, top: `${pct}%` }}
              />
            );
          })}
        </>
      }
    >
      {model && (
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
          {model.name}
        </Badge>
      )}
      <div className="space-y-0.5 mt-1">
        {routes.map((route, i) => (
          <div key={i} className="text-[9px] flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-node-control" />
            <span className="truncate">{route}</span>
          </div>
        ))}
      </div>
    </BaseNode>
  );
}

export const RouterNode = memo(RouterNodeComponent);
