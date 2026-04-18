import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useReactFlow } from "@xyflow/react";
import { useSimulatorStore } from "@/store/simulatorStore";

// ---------------------------------------------------------------------------
// Inner bubble — rendered when an active node with preview text exists.
// Must be a child of <ReactFlow> to have access to useReactFlow().
// Portals its DOM output to document.body to escape overflow clipping.
// ---------------------------------------------------------------------------

function BubbleInner() {
  const { getNode, flowToScreenPosition } = useReactFlow();
  const activeNodeId = useSimulatorStore((s) => s.activeNodeId);
  const currentStep  = useSimulatorStore((s) => s.currentStep);

  const isBlocked = currentStep?.status === "blocked";
  const text = isBlocked
    ? (currentStep?.blockedReason ?? currentStep?.outputPreview)
    : currentStep?.outputPreview;

  // Typewriter state
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    setDisplayed("");
    if (!text) return;
    const msPerChar = Math.max(15, 400 / text.length);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, msPerChar);
    return () => clearInterval(id);
  }, [text]);

  if (!activeNodeId || !text) return null;

  const node = getNode(activeNodeId);
  if (!node) return null;

  // Centre of the node's top edge in screen coords
  const measuredWidth: number  = (node as { measured?: { width?: number } }).measured?.width  ?? 190;
  const measuredHeight: number = (node as { measured?: { height?: number } }).measured?.height ?? 60;

  const topCentre = flowToScreenPosition({
    x: node.position.x + measuredWidth  / 2,
    y: node.position.y,
  });

  // Suppress until measured (avoids flash at 0,0)
  if (topCentre.x === 0 && topCentre.y === 0) return null;

  const tailColor = isBlocked
    ? "rgba(255,77,109,0.4)"
    : "rgba(0,229,255,0.3)";

  const content = (
    <motion.div
      key={activeNodeId}
      initial={{ opacity: 0, y: 8, scale: 0.95 }}
      animate={{ opacity: 1, y: 0,  scale: 1    }}
      exit={{    opacity: 0, y: 8,  scale: 0.95 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      style={{
        position: "fixed",
        left:     topCentre.x,
        top:      topCentre.y - 12, // 12px gap above the node
        transform: "translate(-50%, -100%)",
        zIndex: 9999,
        pointerEvents: "none",
        maxWidth: 240,
      }}
    >
      {/* Bubble body */}
      <div
        className="relative rounded-lg px-3 py-2 shadow-lg bg-bg-elevated"
        style={{
          border: `1px solid ${tailColor}`,
          minWidth: 120,
        }}
      >
        <p
          className="font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words"
          style={{ color: isBlocked ? "#FF4D6D" : "var(--text-primary)" }}
        >
          {displayed}
          {/* Blinking cursor while typing */}
          {displayed.length < text.length && (
            <span
              className="inline-block w-[2px] h-[11px] ml-[1px] align-middle animate-pulse"
              style={{ background: isBlocked ? "#FF4D6D" : "var(--accent)" }}
            />
          )}
        </p>

        {/* Tail — rotated square whose bottom-right borders peek below the bubble */}
        <div
          className="absolute left-1/2 -bottom-[7px] w-3 h-3 bg-bg-elevated"
          style={{
            transform: "translateX(-50%) rotate(45deg)",
            borderRight: `1px solid ${tailColor}`,
            borderBottom: `1px solid ${tailColor}`,
          }}
        />
      </div>
    </motion.div>
  );

  return createPortal(content, document.body);
}

// ---------------------------------------------------------------------------
// Public component — thin shell with AnimatePresence so exit animations run.
// Render this as a child of <ReactFlow> inside Canvas.tsx.
// ---------------------------------------------------------------------------

export function ThoughtBubble() {
  const activeNodeId = useSimulatorStore((s) => s.activeNodeId);
  const currentStep  = useSimulatorStore((s) => s.currentStep);

  const hasContent = Boolean(
    activeNodeId &&
    (currentStep?.outputPreview || currentStep?.blockedReason)
  );

  return (
    <AnimatePresence>
      {hasContent && <BubbleInner key={activeNodeId} />}
    </AnimatePresence>
  );
}
