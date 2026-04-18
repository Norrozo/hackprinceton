import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, AlertTriangle, CheckCircle, XCircle, TrendingUp, TrendingDown, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSimulatorStore } from "@/store/simulatorStore";
import type { Scenario, DeterministicResults } from "@/types/simulator";

interface ResultsPanelProps {
  results: DeterministicResults | null;
  scenario: Scenario;
  onShowEditorial: () => void;
  attemptCount: number;
}

export function ResultsPanel({ results, scenario, onShowEditorial, attemptCount }: ResultsPanelProps) {
  const resultsStale = useSimulatorStore((s) => s.resultsStale);

  if (!results) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground text-sm text-center p-4">
        Run an evaluation to see results here
      </div>
    );
  }

  const costPass = results.cost <= scenario.thresholds.maxCost;
  const latencyPass = results.latency <= scenario.thresholds.maxLatency;
  const reliabilityPass = results.reliability >= scenario.thresholds.minReliability;
  const overallPass = costPass && latencyPass && reliabilityPass;
  const editorialUnlocked = attemptCount >= 3;

  return (
    <ScrollArea className="h-full">
      <div className={cn("p-3 space-y-3", resultsStale && "opacity-50")}>
        {resultsStale && (
          <div className="text-[10px] text-status-warning bg-status-warning/10 border border-status-warning/30 rounded px-2 py-1 text-center">
            Results from previous run
          </div>
        )}

        {/* Overall */}
        <div className="flex items-center justify-center py-2">
          <Badge className={cn(
            "text-sm px-4 py-1 font-bold",
            overallPass ? "bg-status-success/20 text-status-success border-status-success/40" : "bg-status-error/20 text-status-error border-status-error/40"
          )}>
            {overallPass ? "PASS" : "FAIL"}
          </Badge>
        </div>

        {/* Score cards */}
        <div className="grid grid-cols-3 gap-1.5">
          <ScoreCard label="Cost" value={`$${results.cost.toFixed(3)}`} pass={costPass} threshold={`<$${scenario.thresholds.maxCost}`} />
          <ScoreCard label="Latency" value={`${results.latency}s`} pass={latencyPass} threshold={`<${scenario.thresholds.maxLatency}s`} />
          <ScoreCard label="Reliability" value={`${results.reliability}%`} pass={reliabilityPass} threshold={`>${scenario.thresholds.minReliability}%`} />
        </div>

        {/* Score Breakdown */}
        <Collapsible>
          <CollapsibleTrigger className="flex items-center gap-1 text-xs font-medium text-foreground w-full py-1">
            <ChevronDown className="h-3 w-3" /> Score Breakdown
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-1 mt-1">
            <div className="text-[10px] text-muted-foreground px-2">Base reliability: 60%</div>
            {results.bonuses.map((b, i) => (
              <div key={i} className="flex items-center gap-1.5 px-2 text-[10px]">
                <TrendingUp className="h-3 w-3 text-status-success flex-shrink-0" />
                <span className="flex-1 text-foreground">{b.label}</span>
                <span className="text-status-success font-mono">+{b.value}%</span>
              </div>
            ))}
            {results.penalties.map((p, i) => (
              <div key={i} className="flex items-center gap-1.5 px-2 text-[10px]">
                <TrendingDown className="h-3 w-3 text-status-error flex-shrink-0" />
                <span className="flex-1 text-foreground">{p.label}</span>
                <span className="text-status-error font-mono">{p.value}%</span>
              </div>
            ))}
            <div className="border-t border-border pt-1 px-2 text-[10px] font-semibold text-foreground">
              Final: {results.reliability}%
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Warnings */}
        {results.warnings.length > 0 && (
          <Collapsible defaultOpen>
            <CollapsibleTrigger className="flex items-center gap-1 text-xs font-medium text-foreground w-full py-1">
              <ChevronDown className="h-3 w-3" /> Warnings ({results.warnings.length})
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-1 mt-1">
              {results.warnings.map((w, i) => (
                <div key={i} className="flex items-start gap-1.5 px-2 text-[10px]">
                  <AlertTriangle className="h-3 w-3 text-status-warning flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{w}</span>
                </div>
              ))}
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Editorial */}
        <div className="border-t border-border pt-3">
          {editorialUnlocked ? (
            <Button variant="outline" size="sm" className="w-full text-xs" onClick={onShowEditorial}>
              <BookOpen className="h-3.5 w-3.5 mr-1" /> View Editorial
            </Button>
          ) : (
            <p className="text-[10px] text-muted-foreground text-center">
              Editorial unlocks after 3 attempts ({attemptCount}/3)
            </p>
          )}
        </div>
      </div>
    </ScrollArea>
  );
}

function ScoreCard({ label, value, pass, threshold }: { label: string; value: string; pass: boolean; threshold: string }) {
  return (
    <div className={cn(
      "rounded-md border p-2 text-center",
      pass ? "border-status-success/30 bg-status-success/5" : "border-status-error/30 bg-status-error/5"
    )}>
      <div className="flex items-center justify-center gap-1 mb-0.5">
        {pass ? <CheckCircle className="h-2.5 w-2.5 text-status-success" /> : <XCircle className="h-2.5 w-2.5 text-status-error" />}
        <span className="text-[9px] text-muted-foreground uppercase">{label}</span>
      </div>
      <div className="text-xs font-mono font-bold text-foreground">{value}</div>
      <div className="text-[8px] text-muted-foreground mt-0.5">{threshold}</div>
    </div>
  );
}
