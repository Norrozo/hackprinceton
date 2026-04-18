import type { SimNode, SimEdge, Scenario, SimNodeType } from "@/types/simulator";
import { modelMap } from "@/data/models";
import { getAdjacencyList, findInputNode } from "./graphUtils";

export interface TraceStep {
  stepNumber: number;
  nodeId: string;
  nodeType: SimNodeType;
  nodeLabel: string;
  action: string;
  inputSummary: string;
  outputSummary: string;
  cost: number;
  latency: number;
  // --- new fields ---
  edgeId?: string;          // edge traversed to arrive here (undefined for first step)
  durationMs: number;       // simulated wall-clock duration in milliseconds
  outputPreview?: string;   // canned thought-bubble text shown in the trace UI
  status: "ok" | "blocked" | "error";
  blockedReason?: string;   // populated when status === "blocked"
  // --- existing optional fields ---
  isLoopIteration?: boolean;
  loopIteration?: number;
  isParallel?: boolean;
  branchIndex?: number;
  isFailure?: boolean;
  failureMessage?: string;
}

// ---------------------------------------------------------------------------
// Canned output previews keyed by node type
// ---------------------------------------------------------------------------

const OUTPUT_PREVIEWS: Record<SimNodeType, string> = {
  input:           "User query received — forwarding to pipeline",
  output:          "Final response compiled and returned",
  executor:        "Classifying intent and generating structured output",
  evaluator:       "Validating output against pass/fail criteria",
  router:          "Analysing conditions and selecting downstream branch",
  fallback_router: "Checking upstream result for success or failure",
  context_gate:    "Compressing context window before handoff",
  web_search:      "Retrieved top results from live web search",
  file_rw:         "File operation completed successfully",
  tool_rag:        "Fetched relevant document chunks from vector store",
};

// For executors we vary the preview based on a rough hint from the system prompt
function executorPreview(label: string, systemPrompt?: string): string {
  const hint = (systemPrompt ?? label).toLowerCase();
  if (hint.includes("classif") || hint.includes("route") || hint.includes("triage"))
    return "Classifying intent and selecting output category";
  if (hint.includes("summar"))
    return "Summarising input into structured output";
  if (hint.includes("extract"))
    return "Extracting key entities from input";
  if (hint.includes("generat") || hint.includes("writ"))
    return "Generating response from context";
  return OUTPUT_PREVIEWS.executor;
}

// ---------------------------------------------------------------------------
// Determine status for a node before we know about failures
// ---------------------------------------------------------------------------

function nodeStatus(
  node: SimNode,
  isFailure: boolean
): { status: TraceStep["status"]; blockedReason?: string } {
  if (isFailure) return { status: "error" };
  if (
    ["executor", "evaluator", "router"].includes(node.type) &&
    !node.data.model
  ) {
    return {
      status: "blocked",
      blockedReason: "No model assigned — node cannot execute",
    };
  }
  return { status: "ok" };
}

// ---------------------------------------------------------------------------
// Main generator
// ---------------------------------------------------------------------------

export function generateTrace(
  nodes: SimNode[],
  edges: SimEdge[],
  scenario: Scenario
): TraceStep[] {
  const steps: TraceStep[] = [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const { forward } = getAdjacencyList(nodes, edges);
  const inputNode = findInputNode(nodes);
  if (!inputNode) return steps;

  let stepNum = 1;
  const failureCallCount: Record<string, number> = {};

  // Look up the edge id for a specific source→target pair (and optional handle)
  function edgeBetween(
    sourceId: string,
    targetId: string,
    sourceHandle?: string
  ): string | undefined {
    return edges.find(
      (e) =>
        e.source === sourceId &&
        e.target === targetId &&
        (sourceHandle == null || e.sourceHandle === sourceHandle)
    )?.id;
  }

  function visit(nodeId: string, depth: number, fromEdgeId?: string): void {
    const node = nodeMap.get(nodeId);
    if (!node) return;
    if (depth > 50) return; // cycle guard

    const model = node.data.model ? modelMap[node.data.model] : null;

    // Build base step; we'll set isFailure before computing status
    let isFailure = false;
    let failureMessage: string | undefined;

    // Determine cost + latency + action first (mirrors original logic)
    let action = "";
    let inputSummary = "Receiving data";
    let outputSummary = "Producing output";
    let cost = 0;
    let latency = 0;
    let outputPreview: string | undefined;

    switch (node.type) {
      case "input":
        action = "Receiving user input";
        outputSummary = "User query forwarded";
        latency = 0;
        outputPreview = OUTPUT_PREVIEWS.input;
        break;

      case "output":
        action = "Producing final output";
        inputSummary = "Aggregated results";
        latency = 0;
        outputPreview = OUTPUT_PREVIEWS.output;
        break;

      case "executor":
        action = `Processing with ${model?.name ?? "no model"}`;
        cost = model ? model.costPer1kTokens * 2 : 0;
        latency = model?.latencyPerCall ?? 2;
        outputPreview = executorPreview(node.data.label, node.data.systemPrompt);
        break;

      case "evaluator":
        action = "Evaluating output quality";
        cost = model ? model.costPer1kTokens * 1.5 : 0;
        latency = model?.latencyPerCall ?? 2;
        outputPreview = OUTPUT_PREVIEWS.evaluator;
        break;

      case "router":
        action = "Routing based on input analysis";
        cost = model ? model.costPer1kTokens * 0.5 : 0;
        latency = model?.latencyPerCall ?? 1;
        outputPreview = OUTPUT_PREVIEWS.router;
        break;

      case "context_gate":
        action = `Context boundary — ${
          node.data.contextGateMode === "full_reset"
            ? "Full Reset"
            : node.data.contextGateMode === "structured_sendoff"
            ? "Structured Sendoff"
            : "Unconfigured"
        }`;
        latency = 0.1;
        outputPreview = OUTPUT_PREVIEWS.context_gate;
        break;

      case "web_search":
        action = "Searching the web";
        cost = 0.005;
        latency = 1.5;
        outputPreview = OUTPUT_PREVIEWS.web_search;
        break;

      case "file_rw": {
        const failSeq = scenario.failureSequence;
        if (failSeq && failSeq.nodeType === "file_rw") {
          const callIdx = failureCallCount["file_rw"] ?? 0;
          failureCallCount["file_rw"] = callIdx + 1;
          const success = failSeq.pattern[callIdx % failSeq.pattern.length];
          if (!success) {
            isFailure = true;
            failureMessage = failSeq.failureMessage;
            action = `File R/W FAILED — ${failSeq.failureMessage}`;
            outputPreview = `Error: ${failSeq.failureMessage}`;
          } else {
            action = "Reading/writing files";
            outputPreview = OUTPUT_PREVIEWS.file_rw;
          }
        } else {
          action = "Reading/writing files";
          outputPreview = OUTPUT_PREVIEWS.file_rw;
        }
        cost = 0.001;
        latency = 0.5;
        break;
      }

      case "tool_rag":
        action = `RAG retrieval (k=${node.data.kValue ?? 5})`;
        cost = 0.003 * (node.data.kValue ?? 5);
        latency = 1.0;
        outputPreview = `Fetched ${node.data.kValue ?? 5} document chunks from vector store`;
        break;

      case "fallback_router":
        action = "Checking upstream result";
        latency = 0.05;
        outputPreview = OUTPUT_PREVIEWS.fallback_router;
        break;
    }

    const { status, blockedReason } = nodeStatus(node, isFailure);

    const step: TraceStep = {
      stepNumber: stepNum++,
      nodeId: node.id,
      nodeType: node.type,
      nodeLabel: node.data.label,
      action,
      inputSummary,
      outputSummary,
      cost,
      latency,
      edgeId: fromEdgeId,
      durationMs: Math.round(latency * 1000),
      outputPreview,
      status,
      ...(blockedReason && { blockedReason }),
      ...(isFailure && { isFailure, failureMessage }),
    };

    steps.push(step);

    // -----------------------------------------------------------------------
    // Navigate children
    // -----------------------------------------------------------------------

    const children = forward[nodeId] ?? [];

    if (node.type === "evaluator") {
      const passEdge = edges.find(
        (e) => e.source === nodeId && e.sourceHandle === "pass"
      );
      const failEdge = edges.find(
        (e) => e.source === nodeId && e.sourceHandle === "fail"
      );
      step.action += " — PASS";
      step.outputSummary = "Quality check passed";
      if (passEdge) visit(passEdge.target, depth + 1, passEdge.id);
      else if (failEdge) visit(failEdge.target, depth + 1, failEdge.id);
      else if (children.length > 0)
        visit(children[0], depth + 1, edgeBetween(nodeId, children[0]));
    } else if (node.type === "fallback_router") {
      const prevStep = steps[steps.length - 2];
      const isUpstreamFail = prevStep?.isFailure;
      const successEdge = edges.find(
        (e) => e.source === nodeId && e.sourceHandle === "success"
      );
      const failureEdge = edges.find(
        (e) => e.source === nodeId && e.sourceHandle === "failure"
      );
      if (isUpstreamFail && failureEdge) {
        step.action = "Routing to failure path";
        visit(failureEdge.target, depth + 1, failureEdge.id);
      } else if (successEdge) {
        step.action = "Routing to success path";
        visit(successEdge.target, depth + 1, successEdge.id);
      } else if (children.length > 0) {
        visit(children[0], depth + 1, edgeBetween(nodeId, children[0]));
      }
    } else if (node.type === "router") {
      for (let i = 0; i < children.length; i++) {
        const branchStart = stepNum;
        visit(
          children[i],
          depth + 1,
          edgeBetween(nodeId, children[i])
        );
        if (i < children.length - 1) {
          for (let s = branchStart - 1; s < steps.length; s++) {
            if (steps[s]) steps[s].isParallel = true;
          }
        }
      }
    } else {
      for (const child of children) {
        visit(child, depth + 1, edgeBetween(nodeId, child));
      }
    }
  }

  visit(inputNode.id, 0);
  return steps;
}
