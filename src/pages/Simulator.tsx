import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getScenarioById } from "@/data/scenarios";
import { useSimulatorStore } from "@/store/simulatorStore";
import { Canvas } from "@/components/simulator/Canvas";
import { NodePalette } from "@/components/simulator/NodePalette";
import { InspectorPanel } from "@/components/simulator/InspectorPanel";
import { HUD } from "@/components/simulator/HUD";
import { ResultsPanel } from "@/components/simulator/ResultsPanel";
import { TracePlayer } from "@/components/simulator/TracePlayer";
import { Editorial } from "@/components/simulator/Editorial";
import { ScenarioDetailsModal } from "@/components/simulator/ScenarioDetailsModal";
import { ResetConfirmDialog } from "@/components/simulator/ResetConfirmDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGrading } from "@/hooks/useGrading";
import MetricsPanel from "@/components/simulator/MetricsPanel";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Simulator() {
  const { scenarioId } = useParams<{ scenarioId: string }>();
  const navigate = useNavigate();
  const loadScenario = useSimulatorStore((s) => s.loadScenario);
  const scenario = useSimulatorStore((s) => s.currentScenario);
  const [showDetails, setShowDetails] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [showEditorial, setShowEditorial] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);

  const rightTab = useSimulatorStore((s) => s.activeRightTab);
  const setRightTab = useSimulatorStore((s) => s.setActiveRightTab);

  const { runGrading, isRunning, results, traceSteps, clearResults } = useGrading();

  useEffect(() => {
    if (scenarioId) {
      const s = getScenarioById(scenarioId);
      if (s) {
        loadScenario(s);
        const stored = localStorage.getItem(`sim-attempts-${scenarioId}`);
        if (stored) setAttemptCount(parseInt(stored) || 0);
      } else {
        navigate("/");
      }
    }
  }, [scenarioId, loadScenario, navigate]);

  const handleRun = useCallback(() => {
    const newCount = attemptCount + 1;
    setAttemptCount(newCount);
    if (scenarioId) localStorage.setItem(`sim-attempts-${scenarioId}`, String(newCount));
    runGrading();
    setRightTab("trace");
  }, [runGrading, attemptCount, scenarioId]);

  const handleReset = useCallback(() => {
    if (scenario) {
      loadScenario(scenario);
      clearResults();
    }
  }, [scenario, loadScenario, clearResults]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          useSimulatorStore.getState().redo();
        } else {
          useSimulatorStore.getState().undo();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  if (!scenario) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <p className="text-muted-foreground">Loading scenario...</p>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center border-b border-border px-2">
        <Button variant="ghost" size="icon" className="h-8 w-8 mr-1" onClick={() => navigate("/")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <HUD
          onRun={handleRun}
          onReset={() => setShowReset(true)}
          onShowDetails={() => setShowDetails(true)}
          isRunning={isRunning}
          attemptCount={attemptCount}
        />
      </div>

      {/* Main area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left - Node Palette */}
        <NodePalette />

        {/* Center - Canvas */}
        <div className="flex-1 relative">
          <Canvas />
          <MetricsPanel />
        </div>

        {/* Right - Inspector / Results / Trace */}
        <div className="w-72 border-l border-border bg-panel-bg flex flex-col">
          <Tabs value={rightTab} onValueChange={setRightTab} className="flex-1 flex flex-col">
            <TabsList className="w-full rounded-none border-b border-border bg-transparent h-9 p-0">
              <TabsTrigger value="inspector" className="flex-1 rounded-none h-9 text-xs data-[state=active]:border-b-2 data-[state=active]:border-primary">
                Inspector
              </TabsTrigger>
              <TabsTrigger value="results" className="flex-1 rounded-none h-9 text-xs data-[state=active]:border-b-2 data-[state=active]:border-primary">
                Results
              </TabsTrigger>
              <TabsTrigger value="trace" className="flex-1 rounded-none h-9 text-xs data-[state=active]:border-b-2 data-[state=active]:border-primary">
                Trace
              </TabsTrigger>
            </TabsList>
            <TabsContent value="inspector" className="flex-1 mt-0 overflow-hidden">
              <InspectorPanel />
            </TabsContent>
            <TabsContent value="results" className="flex-1 mt-0 overflow-hidden">
              <ResultsPanel
                results={results}
                scenario={scenario}
                onShowEditorial={() => setShowEditorial(true)}
                attemptCount={attemptCount}
              />
            </TabsContent>
            <TabsContent value="trace" className="flex-1 mt-0 overflow-hidden">
              <TracePlayer steps={traceSteps} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Modals */}
      <ScenarioDetailsModal open={showDetails} onClose={() => setShowDetails(false)} scenario={scenario} />
      <ResetConfirmDialog
        open={showReset}
        onClose={() => setShowReset(false)}
        onConfirm={handleReset}
        isFixer={scenario.type === "fixer"}
      />
      <Editorial open={showEditorial} onClose={() => setShowEditorial(false)} scenario={scenario} />
    </div>
  );
}
