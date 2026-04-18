import type { TraceStep } from "@/engine/TraceGenerator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Brain, CheckCircle, GitBranch, ShieldAlert, Filter, Search, FileText, Database, LogIn, LogOut, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SimNodeType } from "@/types/simulator";

const nodeIcons: Record<SimNodeType, React.ComponentType<{ className?: string }>> = {
  input: LogIn, output: LogOut, executor: Brain, evaluator: CheckCircle,
  router: GitBranch, fallback_router: ShieldAlert, context_gate: Filter,
  web_search: Search, file_rw: FileText, tool_rag: Database,
};

interface TraceViewerProps {
  trace: TraceStep[];
  onStepClick?: (nodeId: string) => void;
}

export function TraceViewer({ trace, onStepClick }: TraceViewerProps) {
  if (trace.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground text-xs">
        No trace generated
      </div>
    );
  }

  const totalCost = trace.reduce((s, t) => s + t.cost, 0);
  const totalLatency = trace.reduce((s, t) => s + t.latency, 0);

  return (
    <ScrollArea className="h-full">
      <div className="p-2 space-y-0.5">
        {trace.map((step) => {
          const Icon = nodeIcons[step.nodeType] ?? Brain;
          return (
            <div
              key={step.stepNumber}
              className={cn(
                "flex items-start gap-2 px-2 py-1.5 rounded-md cursor-pointer hover:bg-accent/50 transition-colors text-[10px]",
                step.isFailure && "bg-status-error/10 border border-status-error/20",
                step.isLoopIteration && "ml-4"
              )}
              onClick={() => onStepClick?.(step.nodeId)}
            >
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-muted-foreground font-mono w-4 text-right flex-shrink-0">{step.stepNumber}</span>
                <Icon className={cn("h-3 w-3 flex-shrink-0", step.isFailure ? "text-status-error" : "text-muted-foreground")} />
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-foreground truncate">{step.nodeLabel}</div>
                  <div className="text-muted-foreground truncate">{step.action}</div>
                  {step.isFailure && step.failureMessage && (
                    <div className="flex items-center gap-1 text-status-error mt-0.5">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      {step.failureMessage}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-shrink-0 text-right space-y-0.5">
                {step.cost > 0 && <div className="text-muted-foreground">${step.cost.toFixed(4)}</div>}
                {step.latency > 0 && <div className="text-muted-foreground">{step.latency}s</div>}
              </div>
              {step.isParallel && (
                <Badge variant="outline" className="text-[8px] px-1 py-0 h-3.5">parallel</Badge>
              )}
            </div>
          );
        })}
        <div className="border-t border-border mt-2 pt-2 px-2 flex justify-between text-[10px] font-medium text-foreground">
          <span>Total: {trace.length} steps</span>
          <span>${totalCost.toFixed(4)} / {totalLatency.toFixed(1)}s</span>
        </div>
      </div>
    </ScrollArea>
  );
}
