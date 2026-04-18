import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ReactFlowProvider } from "@xyflow/react";
import { useSimulatorStore } from "@/store/simulatorStore";
import { scenarioMap } from "@/data/scenarios";
import { Canvas } from "@/components/simulator/Canvas";
import { NodePalette } from "@/components/simulator/NodePalette";
import { InspectorPanel } from "@/components/simulator/InspectorPanel";
import { HUD } from "@/components/simulator/HUD";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Simulator() {
  const { scenarioId } = useParams<{ scenarioId: string }>();
  const navigate = useNavigate();
  const setScenario = useSimulatorStore((s) => s.setScenario);
  const activeRightTab = useSimulatorStore((s) => s.activeRightTab);
  const setActiveRightTab = useSimulatorStore((s) => s.setActiveRightTab);

  useEffect(() => {
    const scenario = scenarioMap[scenarioId ?? ""];
    if (!scenario) {
      navigate("/");
      return;
    }
    setScenario(scenario);
  }, [scenarioId, setScenario, navigate]);

  return (
    <ReactFlowProvider>
      <div className="h-screen w-screen flex bg-background overflow-hidden">
        {/* Left — Node Palette */}
        <NodePalette />

        {/* Center — Canvas + HUD */}
        <div className="flex-1 relative">
          <HUD />
          <Canvas />
        </div>

        {/* Right — Inspector / Results */}
        <div className="w-72 border-l border-border bg-panel-bg flex flex-col">
          <Tabs value={activeRightTab} onValueChange={(v) => setActiveRightTab(v as "inspector" | "results")}>
            <TabsList className="w-full grid grid-cols-2 rounded-none border-b border-border bg-transparent h-9">
              <TabsTrigger value="inspector" className="text-xs rounded-none data-[state=active]:bg-accent">
                Inspector
              </TabsTrigger>
              <TabsTrigger value="results" className="text-xs rounded-none data-[state=active]:bg-accent">
                Results
              </TabsTrigger>
            </TabsList>
            <TabsContent value="inspector" className="flex-1 mt-0 overflow-hidden" style={{ height: "calc(100vh - 36px)" }}>
              <InspectorPanel />
            </TabsContent>
            <TabsContent value="results" className="flex-1 mt-0 p-3 overflow-auto" style={{ height: "calc(100vh - 36px)" }}>
              <div className="flex items-center justify-center h-full text-muted-foreground text-sm text-center">
                Run an evaluation to see results here
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ReactFlowProvider>
  );
}
