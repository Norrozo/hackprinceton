import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Info, Target, ArrowRight, AlertCircle, Boxes } from "lucide-react";
import { nodeTypeMeta as NODE_TYPE_META } from "@/data/nodeTypes";
import type { Scenario } from "@/types/simulator";

interface Props {
  open: boolean;
  onClose: () => void;
  scenario: Scenario;
}

export function ScenarioDetailsModal({ open, onClose, scenario }: Props) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] p-0 gap-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center gap-2">
            <Info className="w-5 h-5 text-primary" />
            {scenario.title}: {scenario.subtitle}
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh]">
          <div className="p-6 space-y-5">
            <div>
              <Badge variant={scenario.type === "fixer" ? "destructive" : "default"}>
                {scenario.type === "fixer" ? "Fixer" : "Architect"}
              </Badge>
              <Badge variant="outline" className="ml-2">{scenario.difficulty}</Badge>
            </div>
            <p className="text-sm text-foreground leading-relaxed">{scenario.description}</p>

            <section>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-2 text-foreground">
                <ArrowRight className="w-4 h-4 text-primary" /> Expected I/O
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Inputs</p>
                  <p className="text-sm text-foreground">{scenario.expectedInputs}</p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Outputs</p>
                  <p className="text-sm text-foreground">{scenario.expectedOutputs}</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-2 text-foreground">
                <AlertCircle className="w-4 h-4 text-primary" /> Constraints
              </h3>
              <ul className="space-y-1">
                {scenario.constraints.map((c, i) => (
                  <li key={i} className="text-sm text-foreground flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                    {c}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-2 text-foreground">
                <Boxes className="w-4 h-4 text-primary" /> Available Nodes
              </h3>
              <div className="flex flex-wrap gap-2">
                {scenario.availableNodeTypes.map((t) => {
                  const meta = NODE_TYPE_META[t];
                  return meta ? (
                    <Badge key={t} variant="outline" className="text-xs">
                      {meta.label}
                    </Badge>
                  ) : null;
                })}
                <Badge variant="outline" className="text-xs">Input (locked)</Badge>
                <Badge variant="outline" className="text-xs">Output (locked)</Badge>
              </div>
            </section>

            <section>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-2 text-foreground">
                <Target className="w-4 h-4 text-primary" /> Thresholds
              </h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-muted rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Max Cost</p>
                  <p className="text-lg font-bold text-foreground">${scenario.thresholds.maxCost.toFixed(2)}</p>
                </div>
                <div className="bg-muted rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Max Latency</p>
                  <p className="text-lg font-bold text-foreground">{scenario.thresholds.maxLatency}s</p>
                </div>
                <div className="bg-muted rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">Min Reliability</p>
                  <p className="text-lg font-bold text-foreground">{scenario.thresholds.minReliability}%</p>
                </div>
              </div>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
