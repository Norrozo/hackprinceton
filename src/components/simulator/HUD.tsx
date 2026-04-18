import { useMemo, useState } from "react";
import { useSimulatorStore } from "@/store/simulatorStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Undo2, Redo2, Play, RotateCcw, Info, ChevronDown, Lightbulb, Thermometer, DollarSign, Clock, Shield } from "lucide-react";
import { GradingEngine } from "@/engine/GradingEngine";
import { cn } from "@/lib/utils";

interface HUDProps {
  onRun: () => void;
  onReset: () => void;
  onShowDetails: () => void;
  isRunning: boolean;
  attemptCount: number;
}

export function HUD({ onRun, onReset, onShowDetails, isRunning, attemptCount }: HUDProps) {
  const nodes = useSimulatorStore((s) => s.nodes);
  const edges = useSimulatorStore((s) => s.edges);
  const scenario = useSimulatorStore((s) => s.currentScenario);
  const undo = useSimulatorStore((s) => s.undo);
  const redo = useSimulatorStore((s) => s.redo);
  const canUndo = useSimulatorStore((s) => s.historyIndex > 0);
  const canRedo = useSimulatorStore((s) => s.historyIndex < s.history.length - 1);
  const isEvaluating = useSimulatorStore((s) => s.isEvaluating);
  const [hintsOpen, setHintsOpen] = useState(false);

  const liveMetrics = useMemo(() => {
    if (!scenario) return null;
    return GradingEngine.computeLiveMetrics(nodes, edges, scenario);
  }, [nodes, edges, scenario]);

  const contextLevel = useMemo(() => {
    let maxTools = 0;
    for (const n of nodes) {
      if (n.type === "executor") {
        const tools = edges.filter((e) => {
          const src = nodes.find((nd) => nd.id === e.source);
          return e.target === n.id && src && ["web_search", "file_rw", "tool_rag"].includes(src.type);
        });
        maxTools = Math.max(maxTools, tools.length);
      }
    }
    if (maxTools >= 8) return "danger";
    if (maxTools >= 5) return "warning";
    return "safe";
  }, [nodes, edges]);

  if (!scenario) return null;

  const costOk = liveMetrics && liveMetrics.cost <= scenario.thresholds.maxCost;
  const latencyOk = liveMetrics && liveMetrics.latency <= scenario.thresholds.maxLatency;
  const reliabilityOk = liveMetrics && liveMetrics.reliability >= scenario.thresholds.minReliability;

  return (
    <div className="bg-panel-bg border-b border-border px-3 py-2 flex items-center gap-2 flex-wrap">
      {/* Scenario Title */}
      <div className="flex items-center gap-2 mr-2">
        <h2 className="text-sm font-semibold text-foreground">{scenario.title}</h2>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onShowDetails}>
          <Info className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Live Metrics */}
      {liveMetrics && (
        <div className="flex items-center gap-3 mx-2">
          <Popover>
            <PopoverTrigger asChild>
              <button className={cn("flex items-center gap-1 text-xs", costOk ? "text-status-success" : "text-status-error")}>
                <DollarSign className="h-3.5 w-3.5" />
                ${liveMetrics.cost.toFixed(3)}
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-60 text-xs p-3">
              <h4 className="font-semibold mb-2">Cost Breakdown</h4>
              <p className="text-muted-foreground">Threshold: ${scenario.thresholds.maxCost.toFixed(2)}</p>
              <p>Current: ${liveMetrics.cost.toFixed(4)}</p>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <button className={cn("flex items-center gap-1 text-xs", latencyOk ? "text-status-success" : "text-status-error")}>
                <Clock className="h-3.5 w-3.5" />
                {liveMetrics.latency.toFixed(1)}s
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-60 text-xs p-3">
              <h4 className="font-semibold mb-2">Latency Breakdown</h4>
              <p className="text-muted-foreground">Threshold: {scenario.thresholds.maxLatency}s</p>
              <p>Current: {liveMetrics.latency.toFixed(2)}s</p>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <button className={cn("flex items-center gap-1 text-xs", reliabilityOk ? "text-status-success" : "text-status-error")}>
                <Shield className="h-3.5 w-3.5" />
                {liveMetrics.reliability.toFixed(0)}%
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-64 text-xs p-3 space-y-1">
              <h4 className="font-semibold mb-2">Reliability Breakdown</h4>
              <p className="text-muted-foreground">Threshold: {scenario.thresholds.minReliability}%</p>
              <p>Current: {liveMetrics.reliability.toFixed(1)}%</p>
              {liveMetrics.breakdown.map((item, i) => (
                <div key={i} className={cn("flex justify-between", item.value > 0 ? "text-status-success" : "text-status-error")}>
                  <span>{item.label}</span>
                  <span>{item.value > 0 ? "+" : ""}{item.value.toFixed(1)}%</span>
                </div>
              ))}
            </PopoverContent>
          </Popover>

          {/* Context Thermometer */}
          <div className={cn(
            "flex items-center gap-1 text-xs px-2 py-0.5 rounded",
            contextLevel === "danger" && "text-status-error bg-status-error/10 animate-shake",
            contextLevel === "warning" && "text-status-warning bg-status-warning/10",
            contextLevel === "safe" && "text-muted-foreground"
          )}>
            <Thermometer className="h-3.5 w-3.5" />
            <span className="capitalize">{contextLevel}</span>
          </div>
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Hints */}
      {scenario.hints.length > 0 && (
        <Collapsible open={hintsOpen} onOpenChange={setHintsOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
              <Lightbulb className="h-3.5 w-3.5" />
              Hints
              <ChevronDown className={cn("h-3 w-3 transition-transform", hintsOpen && "rotate-180")} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="absolute top-full left-0 right-0 z-20 bg-card border-b border-border p-3">
            <ul className="space-y-1.5 max-w-xl">
              {scenario.hints.map((hint, i) => (
                <li key={i} className="text-xs text-foreground flex items-start gap-2">
                  <Badge variant="outline" className="text-[9px] px-1 mt-0.5 flex-shrink-0">{i + 1}</Badge>
                  {hint}
                </li>
              ))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      )}

      {/* Attempt counter */}
      {attemptCount > 0 && (
        <Badge variant="outline" className="text-[10px] text-muted-foreground">
          Attempts: {attemptCount}
        </Badge>
      )}

      {/* Undo/Redo */}
      <div className="flex items-center gap-0.5">
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={undo} disabled={!canUndo || isEvaluating}>
          <Undo2 className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={redo} disabled={!canRedo || isEvaluating}>
          <Redo2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Reset */}
      <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onReset} disabled={isEvaluating}>
        <RotateCcw className="h-3.5 w-3.5 mr-1" />
        Reset
      </Button>

      {/* Run */}
      <Button size="sm" className="h-7 text-xs" onClick={onRun} disabled={isEvaluating || isRunning}>
        <Play className="h-3.5 w-3.5 mr-1" />
        {isRunning ? "Running..." : "Run"}
      </Button>
    </div>
  );
}
