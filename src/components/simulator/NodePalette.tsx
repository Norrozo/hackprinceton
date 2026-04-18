import { useSimulatorStore } from "@/store/simulatorStore";
import { nodeTypeMeta, paletteNodeTypes } from "@/data/nodeTypes";
import type { SimNodeType, NodeCategory } from "@/types/simulator";
import { Brain, CheckCircle, GitBranch, ShieldAlert, Filter, Search, FileText, Database } from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain, CheckCircle, GitBranch, ShieldAlert, Filter, Search, FileText, Database,
};

const categoryLabels: Record<NodeCategory, string> = {
  brain: "Brain Nodes",
  tool: "Tool Nodes",
  control: "Control Nodes",
  io: "I/O Nodes",
};

const categoryOrder: NodeCategory[] = ["brain", "control", "tool"];

export function NodePalette() {
  const scenario = useSimulatorStore((s) => s.currentScenario);
  const isEvaluating = useSimulatorStore((s) => s.isEvaluating);

  const available = scenario?.availableNodeTypes ?? paletteNodeTypes;
  const filteredTypes = paletteNodeTypes.filter((t) => available.includes(t));

  const grouped = categoryOrder.reduce<Record<string, SimNodeType[]>>((acc, cat) => {
    const types = filteredTypes.filter((t) => nodeTypeMeta[t].category === cat);
    if (types.length > 0) acc[cat] = types;
    return acc;
  }, {});

  const handleDragStart = (event: React.DragEvent, nodeType: SimNodeType) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <div className="w-52 bg-panel-bg border-r border-border flex flex-col overflow-hidden">
      <div className="px-3 py-2.5 border-b border-border">
        <h3 className="text-xs font-semibold text-foreground">Node Palette</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-3">
        {Object.entries(grouped).map(([category, types]) => (
          <div key={category}>
            <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-1 mb-1.5">
              {categoryLabels[category as NodeCategory]}
            </div>
            <div className="space-y-1">
              {types.map((type) => {
                const meta = nodeTypeMeta[type];
                const Icon = iconMap[meta.icon];
                const categoryColor = meta.category === "brain"
                  ? "border-node-brain/30 hover:border-node-brain/60"
                  : meta.category === "tool"
                  ? "border-node-tool/30 hover:border-node-tool/60"
                  : "border-node-control/30 hover:border-node-control/60";

                return (
                  <div
                    key={type}
                    draggable={!isEvaluating}
                    onDragStart={(e) => handleDragStart(e, type)}
                    className={cn(
                      "flex items-center gap-2 px-2 py-1.5 rounded-md border cursor-grab text-xs transition-colors",
                      "bg-card hover:bg-accent",
                      categoryColor,
                      isEvaluating && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5 text-muted-foreground" />}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-foreground truncate">{meta.displayName}</div>
                      <div className="text-[10px] text-muted-foreground truncate">{meta.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
