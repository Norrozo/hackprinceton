import { useCallback, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type Connection,
} from "@xyflow/react";
import { customNodeTypes } from "@/components/nodes";
import { customEdgeTypes } from "@/components/edges";
import { ThoughtBubble } from "@/components/simulator/ThoughtBubble";
import { useSimulatorStore } from "@/store/simulatorStore";
import { nodeTypeMeta, isConnectionValid } from "@/data/nodeTypes";
import type { SimNodeType, SimNode } from "@/types/simulator";
import { toast } from "sonner";

export function Canvas() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const nodes = useSimulatorStore((s) => s.nodes);
  const edges = useSimulatorStore((s) => s.edges);
  const onNodesChange = useSimulatorStore((s) => s.onNodesChange);
  const onEdgesChange = useSimulatorStore((s) => s.onEdgesChange);
  const onConnect = useSimulatorStore((s) => s.onConnect);
  const addNode = useSimulatorStore((s) => s.addNode);
  const selectNode = useSimulatorStore((s) => s.selectNode);
  const isEvaluating = useSimulatorStore((s) => s.isEvaluating);

  const handleIsValidConnection = useCallback(
    (connection: Connection) => {
      const sourceNode = nodes.find((n) => n.id === connection.source);
      const targetNode = nodes.find((n) => n.id === connection.target);
      if (!sourceNode || !targetNode) return false;

      const result = isConnectionValid(sourceNode.type, targetNode.type);
      if (!result.valid && result.reason) {
        toast.error(result.reason);
      }
      return result.valid;
    },
    [nodes]
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData("application/reactflow") as SimNodeType;
      if (!type) return;

      const meta = nodeTypeMeta[type];
      if (!meta) return;

      const wrapper = reactFlowWrapper.current;
      if (!wrapper) return;

      const bounds = wrapper.getBoundingClientRect();
      const position = {
        x: event.clientX - bounds.left - 80,
        y: event.clientY - bounds.top - 20,
      };

      const newNode: SimNode = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: { ...meta.defaultConfig, label: meta.defaultConfig.label ?? meta.displayName },
      };

      addNode(newNode);
      selectNode(newNode.id);
    },
    [addNode, selectNode]
  );

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string }) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const handlePaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const handleNodesDelete = useCallback(
    (deletedNodes: { id: string; data?: { locked?: boolean } }[]) => {
      for (const node of deletedNodes) {
        if (node.data?.locked) {
          toast.error("Cannot delete locked nodes");
          return;
        }
      }
    },
    []
  );

  return (
    <div ref={reactFlowWrapper} className="w-full h-full relative">
      {/* Vignette: dark edges, slightly brighter centre */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 30%, var(--bg-base) 100%)',
          opacity: 0.55,
        }}
      />
      {isEvaluating && (
        <div className="absolute inset-0 bg-background/40 z-50 flex items-center justify-center pointer-events-auto">
          <div className="text-sm text-muted-foreground animate-pulse">Evaluating...</div>
        </div>
      )}
      <ReactFlow
        nodes={nodes as never[]}
        edges={edges as never[]}
        onNodesChange={onNodesChange as never}
        onEdgesChange={onEdgesChange as never}
        onConnect={onConnect as never}
        onNodeClick={handleNodeClick as never}
        onPaneClick={handlePaneClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onNodesDelete={handleNodesDelete as never}
        nodeTypes={customNodeTypes}
        edgeTypes={customEdgeTypes}
        isValidConnection={handleIsValidConnection as never}
        nodesDraggable={!isEvaluating}
        nodesConnectable={!isEvaluating}
        elementsSelectable={!isEvaluating}
        deleteKeyCode={isEvaluating ? null : "Delete"}
        fitView
        className="bg-canvas-bg"
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="var(--border-subtle)" />
        <Controls className="!bg-panel-bg !border-border !shadow-md" />
        <MiniMap
          className="!bg-panel-bg !border-border"
          maskColor="hsl(var(--background) / 0.7)"
          nodeColor="hsl(var(--primary) / 0.4)"
        />
        <ThoughtBubble />
      </ReactFlow>
    </div>
  );
}
