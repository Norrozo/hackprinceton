import type { NodeTypes } from "@xyflow/react";
import { InputNode } from "./InputNode";
import { OutputNode } from "./OutputNode";
import { ExecutorNode } from "./ExecutorNode";
import { EvaluatorNode } from "./EvaluatorNode";
import { RouterNode } from "./RouterNode";
import { FallbackRouterNode } from "./FallbackRouterNode";
import { ContextGateNode } from "./ContextGateNode";
import { WebSearchNode } from "./WebSearchNode";
import { FileRWNode } from "./FileRWNode";
import { ToolRAGNode } from "./ToolRAGNode";

export const customNodeTypes = {
  input: InputNode,
  output: OutputNode,
  executor: ExecutorNode,
  evaluator: EvaluatorNode,
  router: RouterNode,
  fallback_router: FallbackRouterNode,
  context_gate: ContextGateNode,
  web_search: WebSearchNode,
  file_rw: FileRWNode,
  tool_rag: ToolRAGNode,
} as NodeTypes;
