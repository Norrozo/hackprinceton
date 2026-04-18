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
  isLoopIteration?: boolean;
  loopIteration?: number;
  isParallel?: boolean;
  branchIndex?: number;
  isFailure?: boolean;
  failureMessage?: string;
}

export function generateTrace(nodes: SimNode[], edges: SimEdge[], scenario: Scenario): TraceStep[] {
  const steps: TraceStep[] = [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const { forward } = getAdjacencyList(nodes, edges);
  const inputNode = findInputNode(nodes);
  if (!inputNode) return steps;

  let stepNum = 1;
  const failureCallCount: Record<string, number> = {};

  function visit(nodeId: string, depth: number) {
    const node = nodeMap.get(nodeId);
    if (!node) return;
    if (depth > 50) return; // safety

    const model = node.data.model ? modelMap[node.data.model] : null;
    const step: TraceStep = {
      stepNumber: stepNum++,
      nodeId: node.id,
      nodeType: node.type,
      nodeLabel: node.data.label,
      action: "",
      inputSummary: "Receiving data",
      outputSummary: "Producing output",
      cost: 0,
      latency: 0,
    };

    switch (node.type) {
      case "input":
        step.action = "Receiving user input";
        step.outputSummary = "User query forwarded";
        break;
      case "output":
        step.action = "Producing final output";
        step.inputSummary = "Aggregated results";
        break;
      case "executor":
        step.action = `Processing with ${model?.name ?? "no model"}`;
        step.cost = model ? (model.costPer1kTokens * 2) / 1 : 0;
        step.latency = model?.latencyPerCall ?? 2;
        break;
      case "evaluator":
        step.action = "Evaluating output quality";
        step.cost = model ? (model.costPer1kTokens * 1.5) / 1 : 0;
        step.latency = model?.latencyPerCall ?? 2;
        break;
      case "router":
        step.action = "Routing based on input analysis";
        step.cost = model ? (model.costPer1kTokens * 0.5) / 1 : 0;
        step.latency = model?.latencyPerCall ?? 1;
        break;
      case "context_gate":
        step.action = `Context boundary — ${node.data.contextGateMode === "full_reset" ? "Full Reset" : node.data.contextGateMode === "structured_sendoff" ? "Structured Sendoff" : "Unconfigured"}`;
        step.latency = 0.1;
        break;
      case "web_search":
        step.action = "Searching the web";
        step.cost = 0.005;
        step.latency = 1.5;
        break;
      case "file_rw": {
        const failSeq = scenario.failureSequence;
        if (failSeq && failSeq.nodeType === "file_rw") {
          const callIdx = failureCallCount["file_rw"] ?? 0;
          failureCallCount["file_rw"] = callIdx + 1;
          const pattern = failSeq.pattern;
          const success = pattern[callIdx % pattern.length];
          if (!success) {
            step.isFailure = true;
            step.failureMessage = failSeq.failureMessage;
            step.action = `File R/W FAILED — ${failSeq.failureMessage}`;
          } else {
            step.action = "Reading/writing files";
          }
        } else {
          step.action = "Reading/writing files";
        }
        step.cost = 0.001;
        step.latency = 0.5;
        break;
      }
      case "tool_rag":
        step.action = `RAG retrieval (k=${node.data.kValue ?? 5})`;
        step.cost = 0.003 * (node.data.kValue ?? 5);
        step.latency = 1.0;
        break;
      case "fallback_router":
        step.action = "Checking upstream result";
        step.latency = 0.05;
        break;
    }

    steps.push(step);

    // Navigate children
    const children = forward[nodeId] ?? [];
    if (node.type === "evaluator") {
      // Find pass/fail edges
      const passEdge = edges.find((e) => e.source === nodeId && e.sourceHandle === "pass");
      const failEdge = edges.find((e) => e.source === nodeId && e.sourceHandle === "fail");
      step.action += " — PASS";
      step.outputSummary = "Quality check passed";
      if (passEdge) visit(passEdge.target, depth + 1);
      else if (failEdge) visit(failEdge.target, depth + 1);
      else if (children.length > 0) visit(children[0], depth + 1);
    } else if (node.type === "fallback_router") {
      // Check if previous step was a failure
      const prevStep = steps[steps.length - 2];
      const isUpstreamFail = prevStep?.isFailure;
      const successEdge = edges.find((e) => e.source === nodeId && e.sourceHandle === "success");
      const failureEdge = edges.find((e) => e.source === nodeId && e.sourceHandle === "failure");
      if (isUpstreamFail && failureEdge) {
        step.action = "Routing to failure path";
        visit(failureEdge.target, depth + 1);
      } else if (successEdge) {
        step.action = "Routing to success path";
        visit(successEdge.target, depth + 1);
      } else if (children.length > 0) {
        visit(children[0], depth + 1);
      }
    } else if (node.type === "router") {
      // Visit all branches (parallel)
      for (let i = 0; i < children.length; i++) {
        const branchStep = stepNum;
        visit(children[i], depth + 1);
        if (i < children.length - 1) {
          // Mark parallel
          for (let s = branchStep - 1; s < steps.length; s++) {
            if (steps[s]) steps[s].isParallel = true;
          }
        }
      }
    } else {
      for (const child of children) {
        visit(child, depth + 1);
      }
    }
  }

  visit(inputNode.id, 0);
  return steps;
}
