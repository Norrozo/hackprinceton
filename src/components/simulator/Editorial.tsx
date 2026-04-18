import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, Eye, AlertTriangle, Code, Lightbulb, BookOpen } from "lucide-react";
import type { Scenario } from "@/types/simulator";

interface EditorialProps {
  open: boolean;
  onClose: () => void;
  scenario: Scenario;
}

export function Editorial({ open, onClose, scenario }: EditorialProps) {
  const [showOptimalCanvas, setShowOptimalCanvas] = useState(false);
  const editorial = scenario.editorial;

  if (showOptimalCanvas) {
    return (
      <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Optimal Architecture (Read-Only)</h2>
            <Badge variant="secondary">Your work is preserved</Badge>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setShowOptimalCanvas(false)}>
            <X className="w-4 h-4 mr-1" /> Back to Editorial
          </Button>
        </div>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="bg-card border border-border rounded-xl p-8 max-w-3xl w-full">
            <h3 className="text-lg font-semibold mb-4 text-foreground">Optimal Node Graph</h3>
            <div className="space-y-2 mb-6">
              {scenario.optimalNodes.length > 0 ? (
                scenario.optimalNodes.map((node) => (
                  <div key={node.id} className="flex items-center gap-2 p-2 bg-muted rounded text-sm">
                    <Badge variant="outline" className="text-xs">{node.type}</Badge>
                    <span className="text-foreground">{node.data.label}</span>
                    {node.data.model && (
                      <span className="text-muted-foreground ml-auto text-xs">{node.data.model}</span>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">Optimal architecture not yet defined for this scenario.</p>
              )}
            </div>
            {scenario.optimalEdges.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 text-foreground">Connections</h4>
                <div className="space-y-1">
                  {scenario.optimalEdges.map((edge) => (
                    <div key={edge.id} className="text-xs text-muted-foreground">
                      {edge.source} → {edge.target}
                      {edge.sourceHandle && <span className="text-primary ml-1">({edge.sourceHandle})</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] p-0 gap-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Editorial: {scenario.title}
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[75vh]">
          <div className="p-6 space-y-6">
            {/* Explanation */}
            <section>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-primary mb-2 flex items-center gap-2">
                <Lightbulb className="w-4 h-4" /> Explanation
              </h3>
              <p className="text-sm text-foreground leading-relaxed">{editorial.explanation}</p>
            </section>

            {/* Common Mistakes */}
            <section>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-destructive mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Common Mistakes
              </h3>
              <div className="space-y-3">
                {editorial.commonMistakes.map((m, i) => (
                  <div key={i} className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                    <p className="text-sm font-medium text-foreground">{m.mistake}</p>
                    <p className="text-xs text-muted-foreground mt-1">Why it fails: {m.whyItFails}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Optimal Architecture */}
            <section>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-primary mb-2 flex items-center gap-2">
                <Eye className="w-4 h-4" /> Optimal Architecture
              </h3>
              <Button variant="outline" size="sm" onClick={() => setShowOptimalCanvas(true)}>
                <Eye className="w-4 h-4 mr-2" /> Show on Canvas
              </Button>
            </section>

            {/* Optimal Code */}
            <section>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-primary mb-2 flex items-center gap-2">
                <Code className="w-4 h-4" /> Optimal Code (LangGraph Python)
              </h3>
              <pre className="bg-muted rounded-lg p-4 text-xs font-mono overflow-x-auto text-foreground">
                <code>{editorial.optimalCode}</code>
              </pre>
            </section>

            {/* Key Concepts */}
            <section>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-primary mb-2">Key Concepts</h3>
              <ul className="space-y-1">
                {editorial.keyConcepts.map((concept, i) => (
                  <li key={i} className="text-sm text-foreground flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                    {concept}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
