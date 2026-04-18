import { useCallback, useState } from "react";
import { useSimulatorStore } from "@/store/simulatorStore";
import { gradeDeterministic } from "@/engine/GradingEngine";
import { generateTrace } from "@/engine/TraceGenerator";
import type { TraceStep } from "@/engine/TraceGenerator";
import type { DeterministicResults } from "@/types/simulator";

export function useGrading() {
  const nodes = useSimulatorStore((s) => s.nodes);
  const edges = useSimulatorStore((s) => s.edges);
  const scenario = useSimulatorStore((s) => s.currentScenario);
  const setEvaluating = useSimulatorStore((s) => s.setEvaluating);
  const setDeterministicResults = useSimulatorStore((s) => s.setDeterministicResults);
  const isEvaluating = useSimulatorStore((s) => s.isEvaluating);

  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<DeterministicResults | null>(null);
  const [traceSteps, setTraceSteps] = useState<TraceStep[]>([]);

  const runGrading = useCallback(() => {
    if (!scenario || isEvaluating) return;

    setIsRunning(true);
    setEvaluating(true);

    // Generate trace
    const trace = generateTrace(nodes, edges, scenario);
    setTraceSteps(trace);

    // Compute deterministic results
    const deterministicResults = gradeDeterministic(nodes, edges, scenario);
    setDeterministicResults(deterministicResults);
    setResults(deterministicResults);

    // Simulate async LLM evaluation delay then unlock
    setTimeout(() => {
      setEvaluating(false);
      setIsRunning(false);
    }, 1500);
  }, [nodes, edges, scenario, isEvaluating, setEvaluating, setDeterministicResults]);

  const clearResults = useCallback(() => {
    setResults(null);
    setTraceSteps([]);
  }, []);

  return { runGrading, isRunning, results, traceSteps, clearResults };
}
