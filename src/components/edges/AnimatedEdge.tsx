import { useRef, useEffect } from "react";
import { BaseEdge, getBezierPath } from "@xyflow/react";
import type { EdgeProps } from "@xyflow/react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useSimulatorStore } from "@/store/simulatorStore";

export function AnimatedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  style,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  const activeEdgeId = useSimulatorStore((s) => s.activeEdgeId);
  const isActive = activeEdgeId === id;

  // Reference path for getPointAtLength — always rendered, invisible
  const pathRef = useRef<SVGPathElement>(null);

  // 0 → 1 progress drives token position
  const progress = useMotionValue(0);

  const cx = useTransform(progress, (v) => {
    if (!pathRef.current) return 0;
    const len = pathRef.current.getTotalLength();
    return pathRef.current.getPointAtLength(v * len).x;
  });

  const cy = useTransform(progress, (v) => {
    if (!pathRef.current) return 0;
    const len = pathRef.current.getTotalLength();
    return pathRef.current.getPointAtLength(v * len).y;
  });

  useEffect(() => {
    if (!isActive) {
      progress.set(0);
      return;
    }
    const controls = animate(progress, 1, { duration: 0.8, ease: "easeInOut" });
    return () => controls.stop();
  }, [isActive, progress]);

  return (
    <>
      {/* Invisible measurement path — must come before BaseEdge so it doesn't occlude clicks */}
      <path
        ref={pathRef}
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={1}
        style={{ pointerEvents: "none" }}
      />

      <BaseEdge id={id} path={edgePath} markerEnd={markerEnd} style={style} />

      {isActive && (
        <motion.circle
          r={8}
          cx={0}
          cy={0}
          fill="#00E5FF"
          style={{
            x: cx,
            y: cy,
            filter: "drop-shadow(0 0 8px #00E5FF) drop-shadow(0 0 3px rgba(0,229,255,0.9))",
          }}
        />
      )}
    </>
  );
}
