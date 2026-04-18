import { create } from "zustand";
import type {
  SimNode,
  SimEdge,
  Scenario,
  NodeConfig,
  DeterministicResults,
  LLMResults,
  HistoryEntry,
} from "@/types/simulator";
import type { TraceStep } from "@/engine/TraceGenerator";
import { type NodeChange, type EdgeChange, type Connection, applyNodeChanges, applyEdgeChanges } from "@xyflow/react";

const MAX_HISTORY = 50;

interface SimulatorState {
  // Scenario
  currentScenario: Scenario | null;
  setScenario: (scenario: Scenario) => void;
  loadScenario: (scenario: Scenario) => void;

  // Graph
  nodes: SimNode[];
  edges: SimEdge[];
  setNodes: (nodes: SimNode[]) => void;
  setEdges: (edges: SimEdge[]) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (node: SimNode) => void;
  removeNode: (nodeId: string) => void;
  updateNodeConfig: (nodeId: string, config: Partial<NodeConfig>) => void;

  // Selection
  selectedNodeId: string | null;
  selectNode: (id: string | null) => void;

  // Undo/Redo
  history: HistoryEntry[];
  historyIndex: number;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  // Evaluation
  isEvaluating: boolean;
  deterministicResults: DeterministicResults | null;
  llmResults: LLMResults | null;
  resultsStale: boolean;
  setEvaluating: (v: boolean) => void;
  setDeterministicResults: (r: DeterministicResults) => void;
  setLLMResults: (r: LLMResults) => void;
  markResultsStale: () => void;

  // UI
  activeRightTab: "inspector" | "results";
  setActiveRightTab: (tab: "inspector" | "results") => void;

  // Attempt tracking
  attemptCount: number;
  incrementAttempt: () => void;

  // Reset
  resetBoard: () => void;

  // Trace playback
  activeNodeId: string | null;
  activeEdgeId: string | null;
  currentStep: TraceStep | null;
  setActive: (nodeId: string | null, edgeId: string | null, step: TraceStep | null) => void;
}

export const useSimulatorStore = create<SimulatorState>((set, get) => ({
  // Scenario
  currentScenario: null,
  setScenario: (scenario) => {
    set({
      currentScenario: scenario,
      nodes: structuredClone(scenario.initialNodes),
      edges: structuredClone(scenario.initialEdges),
      selectedNodeId: null,
      history: [{ nodes: structuredClone(scenario.initialNodes), edges: structuredClone(scenario.initialEdges), timestamp: Date.now() }],
      historyIndex: 0,
      deterministicResults: null,
      llmResults: null,
      resultsStale: false,
      attemptCount: 0,
      activeRightTab: "inspector",
    });
  },
  loadScenario: (scenario) => {
    get().setScenario(scenario);
  },

  // Graph
  nodes: [],
  edges: [],
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  onNodesChange: (changes) => {
    const state = get();
    if (state.isEvaluating) return;
    const updated = applyNodeChanges(changes, state.nodes as never) as unknown as SimNode[];
    set({ nodes: updated });
    // Track position changes to push history
    const hasPosition = changes.some((c) => c.type === "position" && (c as { dragging?: boolean }).dragging === false);
    const hasRemove = changes.some((c) => c.type === "remove");
    if (hasPosition || hasRemove) {
      get().pushHistory();
      get().markResultsStale();
    }
  },

  onEdgesChange: (changes) => {
    const state = get();
    if (state.isEvaluating) return;
    const updated = applyEdgeChanges(changes, state.edges as never) as unknown as SimEdge[];
    set({ edges: updated });
    if (changes.some((c) => c.type === "remove")) {
      get().pushHistory();
      get().markResultsStale();
    }
  },

  onConnect: (connection) => {
    const state = get();
    if (state.isEvaluating) return;
    const id = `e-${connection.source}-${connection.sourceHandle ?? "out"}-${connection.target}-${connection.targetHandle ?? "in"}`;
    const newEdge: SimEdge = {
      id,
      source: connection.source!,
      target: connection.target!,
      sourceHandle: connection.sourceHandle ?? undefined,
      targetHandle: connection.targetHandle ?? undefined,
    };
    set({ edges: [...state.edges, newEdge] });
    get().pushHistory();
    get().markResultsStale();
  },

  addNode: (node) => {
    const state = get();
    if (state.isEvaluating) return;
    set({ nodes: [...state.nodes, node] });
    get().pushHistory();
    get().markResultsStale();
  },

  removeNode: (nodeId) => {
    const state = get();
    if (state.isEvaluating) return;
    const node = state.nodes.find((n) => n.id === nodeId);
    if (node?.data.locked) return;
    set({
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      edges: state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    });
    get().pushHistory();
    get().markResultsStale();
  },

  updateNodeConfig: (nodeId, config) => {
    const state = get();
    if (state.isEvaluating) return;
    set({
      nodes: state.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...config } } : n
      ),
    });
    get().pushHistory();
    get().markResultsStale();
  },

  // Selection
  selectedNodeId: null,
  selectNode: (id) => set({ selectedNodeId: id, activeRightTab: id ? "inspector" : get().activeRightTab }),

  // Undo/Redo
  history: [],
  historyIndex: -1,

  pushHistory: () => {
    const state = get();
    const entry: HistoryEntry = {
      nodes: structuredClone(state.nodes),
      edges: structuredClone(state.edges),
      timestamp: Date.now(),
    };
    const newHistory = state.history.slice(0, state.historyIndex + 1);
    newHistory.push(entry);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  undo: () => {
    const state = get();
    if (state.isEvaluating || state.historyIndex <= 0) return;
    const newIndex = state.historyIndex - 1;
    const entry = state.history[newIndex];
    set({
      nodes: structuredClone(entry.nodes),
      edges: structuredClone(entry.edges),
      historyIndex: newIndex,
    });
    get().markResultsStale();
  },

  redo: () => {
    const state = get();
    if (state.isEvaluating || state.historyIndex >= state.history.length - 1) return;
    const newIndex = state.historyIndex + 1;
    const entry = state.history[newIndex];
    set({
      nodes: structuredClone(entry.nodes),
      edges: structuredClone(entry.edges),
      historyIndex: newIndex,
    });
    get().markResultsStale();
  },

  // Evaluation
  isEvaluating: false,
  deterministicResults: null,
  llmResults: null,
  resultsStale: false,
  setEvaluating: (v) => set({ isEvaluating: v }),
  setDeterministicResults: (r) => set({ deterministicResults: r, resultsStale: false }),
  setLLMResults: (r) => set({ llmResults: r }),
  markResultsStale: () => {
    const state = get();
    if (state.deterministicResults) {
      set({ resultsStale: true });
    }
  },

  // UI
  activeRightTab: "inspector",
  setActiveRightTab: (tab) => set({ activeRightTab: tab }),

  // Attempt tracking
  attemptCount: 0,
  incrementAttempt: () => set((s) => ({ attemptCount: s.attemptCount + 1 })),

  // Trace playback
  activeNodeId: null,
  activeEdgeId: null,
  currentStep: null,
  setActive: (nodeId, edgeId, step) => set({ activeNodeId: nodeId, activeEdgeId: edgeId, currentStep: step }),

  // Reset
  resetBoard: () => {
    const state = get();
    if (!state.currentScenario) return;
    const scenario = state.currentScenario;
    set({
      nodes: structuredClone(scenario.initialNodes),
      edges: structuredClone(scenario.initialEdges),
      selectedNodeId: null,
      deterministicResults: null,
      llmResults: null,
      resultsStale: false,
      history: [{ nodes: structuredClone(scenario.initialNodes), edges: structuredClone(scenario.initialEdges), timestamp: Date.now() }],
      historyIndex: 0,
    });
  },
}));
