import { useRef, useEffect } from "react";
import type { TraceStep } from "@/engine/TraceGenerator";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Brain, CheckCircle, GitBranch, ShieldAlert, Filter,
  Search, FileText, Database, LogIn, LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SimNodeType } from "@/types/simulator";

const nodeIcons: Record<SimNodeType, React.ComponentType<{ className?: string }>> = {
  input: LogIn, output: LogOut, executor: Brain, evaluator: CheckCircle,
  router: GitBranch, fallback_router: ShieldAlert, context_gate: Filter,
  web_search: Search, file_rw: FileText, tool_rag: Database,
};

const statusConfig = {
  ok:      { label: "ok",      className: "border-ds-accent/50 text-ds-accent bg-ds-accent/10" },
  blocked: { label: "blocked", className: "border-amber-500/50 text-amber-400 bg-amber-500/10" },
  error:   { label: "error",   className: "border-red-500/50 text-red-400 bg-red-500/10" },
} satisfies Record<TraceStep["status"], { label: string; className: string }>;

function formatDuration(ms: number): string {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`;
}

interface TraceViewerProps {
  trace: TraceStep[];
  activeStepIndex?: number;
  onStepClick?: (index: number) => void;
}

export function TraceViewer({ trace, activeStepIndex, onStepClick }: TraceViewerProps) {
  const activeRef = useRef<HTMLDivElement>(null);

  // Scroll active row into view whenever it changes
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [activeStepIndex]);

  if (trace.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-xs" style={{ color: "var(--text-muted)" }}>
        No trace yet — run the pipeline first
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-2 space-y-0.5">
        {trace.map((step, idx) => {
          const Icon = nodeIcons[step.nodeType] ?? Brain;
          const isActive = activeStepIndex === idx;
          const sc = statusConfig[step.status] ?? statusConfig.ok;

          return (
            <div
              key={step.stepNumber}
              ref={isActive ? activeRef : undefined}
              className={cn(
                "flex items-center gap-2 px-2 py-2 rounded-md cursor-pointer transition-colors text-[11px]",
                "hover:bg-white/5",
                isActive
                  ? "bg-ds-accent/10 border border-ds-accent/30"
                  : step.isLoopIteration
                  ? "ml-4"
                  : ""
              )}
              onClick={() => onStepClick?.(idx)}
            >
              {/* Step number */}
              <span
                className="font-mono w-4 text-right flex-shrink-0 text-[10px]"
                style={{ color: "var(--text-muted)" }}
              >
                {step.stepNumber}
              </span>

              {/* Icon */}
              <Icon
                className={cn(
                  "h-3.5 w-3.5 flex-shrink-0",
                  isActive ? "text-ds-accent" : "text-text-secondary"
                )}
              />

              {/* Label */}
              <span
                className={cn(
                  "flex-1 truncate font-medium",
                  isActive ? "text-text-primary" : "text-text-secondary"
                )}
              >
                {step.nodeLabel}
              </span>

              {/* Duration */}
              <span
                className="font-mono text-[10px] flex-shrink-0"
                style={{ color: "var(--text-muted)" }}
              >
                {formatDuration(step.durationMs)}
              </span>

              {/* Status badge */}
              <Badge
                variant="outline"
                className={cn("text-[9px] px-1.5 py-0 h-4 font-mono flex-shrink-0", sc.className)}
              >
                {sc.label}
              </Badge>
            </div>
          );
        })}

        {/* Footer totals */}
        <div
          className="border-t pt-2 pb-1 px-2 flex justify-between text-[10px] font-medium mt-1"
          style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
        >
          <span>{trace.length} steps</span>
          <span>${trace.reduce((s, t) => s + t.cost, 0).toFixed(4)}</span>
        </div>
      </div>
    </ScrollArea>
  );
}
