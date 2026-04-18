import type { SimNode, SimEdge } from "@/types/simulator";

export function getAdjacencyList(nodes: SimNode[], edges: SimEdge[]) {
  const forward: Record<string, string[]> = {};
  const reverse: Record<string, string[]> = {};
  for (const n of nodes) {
    forward[n.id] = [];
    reverse[n.id] = [];
  }
  for (const e of edges) {
    forward[e.source]?.push(e.target);
    reverse[e.target]?.push(e.source);
  }
  return { forward, reverse };
}

export function topologicalSort(nodes: SimNode[], edges: SimEdge[]): string[] | null {
  const { forward, reverse } = getAdjacencyList(nodes, edges);
  const inDegree: Record<string, number> = {};
  for (const n of nodes) inDegree[n.id] = (reverse[n.id] ?? []).length;
  const queue: string[] = [];
  for (const id in inDegree) if (inDegree[id] === 0) queue.push(id);
  const sorted: string[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    sorted.push(id);
    for (const neighbor of forward[id] ?? []) {
      inDegree[neighbor]--;
      if (inDegree[neighbor] === 0) queue.push(neighbor);
    }
  }
  return sorted.length === nodes.length ? sorted : null;
}

export function detectCycles(nodes: SimNode[], edges: SimEdge[]): string[][] {
  const { forward } = getAdjacencyList(nodes, edges);
  const cycles: string[][] = [];
  const visited = new Set<string>();
  const recStack = new Set<string>();
  const path: string[] = [];

  function dfs(nodeId: string) {
    visited.add(nodeId);
    recStack.add(nodeId);
    path.push(nodeId);

    for (const neighbor of forward[nodeId] ?? []) {
      if (!visited.has(neighbor)) {
        dfs(neighbor);
      } else if (recStack.has(neighbor)) {
        const cycleStart = path.indexOf(neighbor);
        if (cycleStart >= 0) {
          cycles.push(path.slice(cycleStart));
        }
      }
    }

    path.pop();
    recStack.delete(nodeId);
  }

  for (const n of nodes) {
    if (!visited.has(n.id)) dfs(n.id);
  }
  return cycles;
}

export function isReachable(nodes: SimNode[], edges: SimEdge[], fromId: string, toId: string): boolean {
  const { forward } = getAdjacencyList(nodes, edges);
  const visited = new Set<string>();
  const queue = [fromId];
  while (queue.length) {
    const id = queue.shift()!;
    if (id === toId) return true;
    visited.add(id);
    for (const n of forward[id] ?? []) {
      if (!visited.has(n)) queue.push(n);
    }
  }
  return false;
}

export function getDisconnectedNodes(nodes: SimNode[], edges: SimEdge[]): string[] {
  const { forward, reverse } = getAdjacencyList(nodes, edges);
  return nodes
    .filter((n) => {
      if (n.type === "input" || n.type === "output") return false;
      const hasIn = (reverse[n.id] ?? []).length > 0;
      const hasOut = (forward[n.id] ?? []).length > 0;
      return !hasIn || !hasOut;
    })
    .map((n) => n.id);
}

export function getParallelBranches(nodes: SimNode[], edges: SimEdge[]): number {
  const routerNodes = nodes.filter((n) => n.type === "router");
  let count = 0;
  const { forward } = getAdjacencyList(nodes, edges);
  for (const router of routerNodes) {
    const outgoing = forward[router.id] ?? [];
    if (outgoing.length >= 2) count++;
  }
  return count;
}

export function getChainedExecutorsWithoutGate(nodes: SimNode[], edges: SimEdge[]): number {
  const { forward } = getAdjacencyList(nodes, edges);
  let maxChain = 0;

  function countChain(nodeId: string, current: number): number {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return current;
    if (node.type === "context_gate") return 0;
    const chainVal = node.type === "executor" ? current + 1 : current;
    let max = chainVal;
    for (const next of forward[nodeId] ?? []) {
      max = Math.max(max, countChain(next, node.type === "executor" ? chainVal : 0));
    }
    return max;
  }

  for (const n of nodes) {
    if (n.type === "executor") {
      maxChain = Math.max(maxChain, countChain(n.id, 0));
    }
  }
  return maxChain;
}

export function getMaxToolsOnExecutor(nodes: SimNode[], edges: SimEdge[]): number {
  const { forward, reverse } = getAdjacencyList(nodes, edges);
  const toolTypes = new Set(["web_search", "file_rw", "tool_rag"]);
  let maxTools = 0;

  for (const n of nodes) {
    if (n.type === "executor") {
      let toolCount = 0;
      const neighbors = [...(forward[n.id] ?? []), ...(reverse[n.id] ?? [])];
      for (const neighborId of neighbors) {
        const neighbor = nodes.find((nn) => nn.id === neighborId);
        if (neighbor && toolTypes.has(neighbor.type)) toolCount++;
      }
      maxTools = Math.max(maxTools, toolCount);
    }
  }
  return maxTools;
}

export function findInputNode(nodes: SimNode[]): SimNode | undefined {
  return nodes.find((n) => n.type === "input");
}

export function findOutputNode(nodes: SimNode[]): SimNode | undefined {
  return nodes.find((n) => n.type === "output");
}
