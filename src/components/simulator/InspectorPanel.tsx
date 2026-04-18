import { useSimulatorStore } from "@/store/simulatorStore";
import { nodeTypeMeta } from "@/data/nodeTypes";
import { models } from "@/data/models";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Plus, Trash2, AlertTriangle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const STARTER_SCHEMA = `{
  "type": "object",
  "properties": {
    "result": { "type": "string" },
    "confidence": { "type": "number" }
  },
  "required": ["result"]
}`;

export function InspectorPanel() {
  const selectedNodeId = useSimulatorStore((s) => s.selectedNodeId);
  const nodes = useSimulatorStore((s) => s.nodes);
  const updateNodeConfig = useSimulatorStore((s) => s.updateNodeConfig);
  const isEvaluating = useSimulatorStore((s) => s.isEvaluating);

  const node = nodes.find((n) => n.id === selectedNodeId);

  if (!node) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground text-sm p-4 text-center">
        Select a node on the canvas to inspect its configuration
      </div>
    );
  }

  const meta = nodeTypeMeta[node.type];
  const data = node.data;
  const disabled = isEvaluating || data.locked;

  const update = (config: Record<string, unknown>) => {
    if (!disabled) updateNodeConfig(node.id, config);
  };

  return (
    <ScrollArea className="h-full">
      <div className="p-3 space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <div className="text-sm font-semibold text-foreground">{meta.displayName}</div>
          {data.locked && (
            <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">Locked</span>
          )}
        </div>

        {/* Label */}
        <div className="space-y-1.5">
          <Label className="text-xs">Label</Label>
          <Input
            value={data.label}
            onChange={(e) => update({ label: e.target.value })}
            disabled={disabled}
            className="h-8 text-xs"
          />
        </div>

        {/* Executor fields */}
        {node.type === "executor" && (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Model</Label>
              <Select value={data.model || ""} onValueChange={(v) => update({ model: v })} disabled={disabled}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Select model..." />
                </SelectTrigger>
                <SelectContent>
                  {models.map((m) => (
                    <SelectItem key={m.id} value={m.id} className="text-xs">
                      {m.name} <span className="text-muted-foreground ml-1">({m.tier})</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">System Prompt</Label>
              <Textarea
                value={data.systemPrompt || ""}
                onChange={(e) => update({ systemPrompt: e.target.value })}
                disabled={disabled}
                placeholder="Describe this node's role, expected behavior, and output format..."
                className="text-xs min-h-[80px]"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Output Schema (JSON)</Label>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-[10px] px-2"
                  onClick={() => update({ outputSchema: STARTER_SCHEMA })}
                  disabled={disabled}
                >
                  Load Template
                </Button>
              </div>
              <Textarea
                value={data.outputSchema || ""}
                onChange={(e) => update({ outputSchema: e.target.value })}
                disabled={disabled}
                placeholder="Optional JSON schema..."
                className="text-xs min-h-[60px] font-mono"
              />
            </div>
          </>
        )}

        {/* Evaluator fields */}
        {node.type === "evaluator" && (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Model</Label>
              <Select value={data.model || ""} onValueChange={(v) => update({ model: v })} disabled={disabled}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Select model..." />
                </SelectTrigger>
                <SelectContent>
                  {models.map((m) => (
                    <SelectItem key={m.id} value={m.id} className="text-xs">
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Evaluation Prompt</Label>
              <Textarea
                value={data.evaluationPrompt || ""}
                onChange={(e) => update({ evaluationPrompt: e.target.value })}
                disabled={disabled}
                placeholder="Define how to evaluate the output quality..."
                className="text-xs min-h-[80px]"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Pass/Fail Criteria</Label>
              <Textarea
                value={data.passFailCriteria || ""}
                onChange={(e) => update({ passFailCriteria: e.target.value })}
                disabled={disabled}
                placeholder="Define concrete, measurable pass/fail conditions..."
                className="text-xs min-h-[60px]"
              />
            </div>
          </>
        )}

        {/* Router fields */}
        {node.type === "router" && (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Model</Label>
              <Select value={data.model || ""} onValueChange={(v) => update({ model: v })} disabled={disabled}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Select model..." />
                </SelectTrigger>
                <SelectContent>
                  {models.map((m) => (
                    <SelectItem key={m.id} value={m.id} className="text-xs">
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Routing Prompt</Label>
              <Textarea
                value={data.routingPrompt || ""}
                onChange={(e) => update({ routingPrompt: e.target.value })}
                disabled={disabled}
                placeholder="Describe how to route input to different paths..."
                className="text-xs min-h-[60px]"
              />
            </div>
            <RouteManager
              routes={data.routes ?? ["Route A", "Route B"]}
              onChange={(routes) => update({ routes })}
              disabled={disabled}
            />
          </>
        )}

        {/* Context Gate fields */}
        {node.type === "context_gate" && (
          <>
            {!data.contextGateMode && (
              <div className="flex items-center gap-2 p-2 rounded-md bg-status-warning/10 border border-status-warning/30">
                <AlertTriangle className="h-3.5 w-3.5 text-status-warning flex-shrink-0" />
                <span className="text-[10px] text-status-warning">Configuration required</span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-xs">Mode</Label>
              <RadioGroup
                value={data.contextGateMode ?? ""}
                onValueChange={(v) => update({ contextGateMode: v as "full_reset" | "structured_sendoff" })}
                disabled={disabled}
              >
                <div className="flex items-start gap-2 p-2 rounded-md border border-border">
                  <RadioGroupItem value="full_reset" id="full_reset" className="mt-0.5" />
                  <div>
                    <Label htmlFor="full_reset" className="text-xs font-medium">Full Reset</Label>
                    <p className="text-[10px] text-muted-foreground">Clears all context. Downstream nodes start fresh.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-2 rounded-md border border-border">
                  <RadioGroupItem value="structured_sendoff" id="structured_sendoff" className="mt-0.5" />
                  <div>
                    <Label htmlFor="structured_sendoff" className="text-xs font-medium">Structured Sendoff</Label>
                    <p className="text-[10px] text-muted-foreground">Pass a curated summary to downstream nodes.</p>
                  </div>
                </div>
              </RadioGroup>
            </div>
            {data.contextGateMode === "structured_sendoff" && (
              <div className="space-y-1.5">
                <Label className="text-xs">Handoff Brief</Label>
                <Textarea
                  value={data.handoffBrief || ""}
                  onChange={(e) => update({ handoffBrief: e.target.value })}
                  disabled={disabled}
                  placeholder="Describe what to pass and what to exclude..."
                  className="text-xs min-h-[60px]"
                />
              </div>
            )}
          </>
        )}

        {/* ToolRAG fields */}
        {node.type === "tool_rag" && (
          <div className="space-y-1.5">
            <Label className="text-xs">Top-K Value</Label>
            <Input
              type="number"
              min={1}
              max={20}
              value={data.kValue ?? 5}
              onChange={(e) => update({ kValue: parseInt(e.target.value) || 5 })}
              disabled={disabled}
              className="h-8 text-xs"
            />
          </div>
        )}

        {/* I/O nodes */}
        {(node.type === "input" || node.type === "output") && (
          <div className="text-xs text-muted-foreground p-2 bg-muted rounded-md">
            This is a locked {node.type} node. It cannot be modified or deleted.
          </div>
        )}
      </div>
    </ScrollArea>
  );
}

function RouteManager({
  routes,
  onChange,
  disabled,
}: {
  routes: string[];
  onChange: (routes: string[]) => void;
  disabled: boolean;
}) {
  const addRoute = () => {
    onChange([...routes, `Route ${String.fromCharCode(65 + routes.length)}`]);
  };

  const removeRoute = (index: number) => {
    if (routes.length <= 2) return;
    onChange(routes.filter((_, i) => i !== index));
  };

  const renameRoute = (index: number, name: string) => {
    const updated = [...routes];
    updated[index] = name;
    onChange(updated);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label className="text-xs">Routes</Label>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 text-[10px] px-2"
          onClick={addRoute}
          disabled={disabled || routes.length >= 10}
        >
          <Plus className="h-3 w-3 mr-0.5" /> Add
        </Button>
      </div>
      <div className="space-y-1">
        {routes.map((route, i) => (
          <div key={i} className="flex items-center gap-1">
            <Input
              value={route}
              onChange={(e) => renameRoute(i, e.target.value)}
              disabled={disabled}
              className="h-7 text-xs flex-1"
            />
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => removeRoute(i)}
              disabled={disabled || routes.length <= 2}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
