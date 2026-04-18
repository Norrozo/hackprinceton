import { useSimulatorStore } from "@/store/simulatorStore";
import { Button } from "@/components/ui/button";
import { Undo2, Redo2, Play, RotateCcw, Info } from "lucide-react";
import { useEffect, useCallback } from "react";

export function HUD() {
  const scenario = useSimulatorStore((s) => s.currentScenario);
  const undo = useSimulatorStore((s) => s.undo);
  const redo = useSimulatorStore((s) => s.redo);
  const historyIndex = useSimulatorStore((s) => s.historyIndex);
  const historyLength = useSimulatorStore((s) => s.history.length);
  const isEvaluating = useSimulatorStore((s) => s.isEvaluating);
  const resetBoard = useSimulatorStore((s) => s.resetBoard);

  const canUndo = historyIndex > 0 && !isEvaluating;
  const canRedo = historyIndex < historyLength - 1 && !isEvaluating;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "z" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
    },
    [undo, redo]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="absolute top-2 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 bg-hud-bg/95 backdrop-blur border border-border rounded-lg shadow-lg px-3 py-1.5">
      {/* Scenario title */}
      <span className="text-xs font-semibold text-foreground mr-2 max-w-[140px] truncate">
        {scenario?.title ?? "Simulator"}
      </span>

      <div className="w-px h-5 bg-border" />

      {/* Metrics */}
      <div className="flex items-center gap-3 mx-2">
        <Metric label="Cost" value="$0.00" />
        <Metric label="Latency" value="0.0s" />
        <Metric label="Reliability" value="0%" />
      </div>

      <div className="w-px h-5 bg-border" />

      {/* Actions */}
      <div className="flex items-center gap-0.5 ml-1">
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">
          <Undo2 className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">
          <Redo2 className="h-3.5 w-3.5" />
        </Button>

        <div className="w-px h-5 bg-border mx-0.5" />

        <Button variant="ghost" size="icon" className="h-7 w-7" disabled title="Scenario Info">
          <Info className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={resetBoard} disabled={isEvaluating} title="Reset Board">
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>

        <Button
          size="sm"
          className="h-7 text-xs px-3 ml-1"
          disabled={isEvaluating}
          title="Run Evaluation"
        >
          <Play className="h-3 w-3 mr-1" />
          Run
        </Button>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <div className="text-[9px] text-muted-foreground uppercase tracking-wider">{label}</div>
      <div className="text-xs font-mono font-semibold text-foreground">{value}</div>
    </div>
  );
}
