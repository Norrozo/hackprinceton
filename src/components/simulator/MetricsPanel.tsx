import { useMemo } from "react";
import { useSimulatorStore } from "@/store/simulatorStore";
import { GradingEngine } from "@/engine/GradingEngine";
import MetricGauge from "./MetricGauge";

export default function MetricsPanel() {
  const nodes = useSimulatorStore((s) => s.nodes);
  const edges = useSimulatorStore((s) => s.edges);
  const scenario = useSimulatorStore((s) => s.currentScenario);

  const metrics = useMemo(
    () => (scenario ? GradingEngine.computeLiveMetrics(nodes, edges, scenario) : null),
    [nodes, edges, scenario]
  );

  if (!scenario || !metrics) return null;

  const { maxCost, maxLatency, minReliability } = scenario.thresholds;

  return (
    <div
      className="absolute top-4 right-4 z-20 flex items-center gap-3 rounded-xl border border-border-subtle p-4 pointer-events-none"
      style={{
        background: "rgba(28, 28, 31, 0.80)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      <MetricGauge
        label="Cost"
        value={metrics.cost}
        max={Math.max(maxCost * 2, 0.001)}
        threshold={maxCost}
        format={(v) => `$${v.toFixed(3)}`}
        inverse
      />
      <div className="w-px self-stretch bg-border-subtle" />
      <MetricGauge
        label="Latency"
        value={metrics.latency}
        max={Math.max(maxLatency * 2, 0.1)}
        threshold={maxLatency}
        format={(v) => `${v.toFixed(1)}s`}
        inverse
      />
      <div className="w-px self-stretch bg-border-subtle" />
      <MetricGauge
        label="Reliability"
        value={metrics.reliability}
        max={100}
        threshold={minReliability}
        format={(v) => `${Math.round(v)}%`}
      />
    </div>
  );
}
