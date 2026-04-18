import { memo, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Handle, Position, useConnection } from "@xyflow/react";
import type { NodeCategory } from "@/types/simulator";
import { Lock, AlertTriangle, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSimulatorStore } from "@/store/simulatorStore";

// ---------------------------------------------------------------------------
// Category icon colours
// ---------------------------------------------------------------------------

const categoryIconColor: Record<NodeCategory, string> = {
  brain:   "text-ds-accent",
  tool:    "text-amber-400",
  control: "text-purple-400",
  io:      "text-text-secondary",
};

const EDITABLE_CATEGORIES: NodeCategory[] = ["brain", "control"];

// ---------------------------------------------------------------------------
// Shadow constants (literal values so framer-motion can interpolate)
// ---------------------------------------------------------------------------

const SHADOW_NONE     = "0px 0px 0px 0px rgba(0,0,0,0)";
const SHADOW_SELECTED = "0 0 0 2px #00E5FF, 0 0 24px rgba(0,229,255,0.3)";
const SHADOW_PULSE_LO = "0 0 0 2px #00E5FF, 0 0 12px rgba(0,229,255,0.3)";
const SHADOW_PULSE_HI = "0 0 0 2px #00E5FF, 0 0 36px rgba(0,229,255,0.6)";
const SHADOW_BLOCKED  = "0 0 0 2px #FF4D6D, 0 0 20px rgba(255,77,109,0.55)";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface BaseNodeProps {
  nodeId?: string;
  category: NodeCategory;
  label: string;
  icon: ReactNode;
  locked?: boolean;
  selected?: boolean;
  badges?: ReactNode;
  children?: ReactNode;
  handles?: ReactNode;
  subtitle?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

function BaseNodeComponent({
  nodeId,
  category,
  label,
  icon,
  locked,
  selected,
  badges,
  children,
  handles,
  subtitle,
}: BaseNodeProps) {
  const iconColor    = categoryIconColor[category];
  const connection   = useConnection();
  const selectNode   = useSimulatorStore((s) => s.selectNode);
  const setTab       = useSimulatorStore((s) => s.setActiveRightTab);
  const activeNodeId = useSimulatorStore((s) => s.activeNodeId);
  const currentStep  = useSimulatorStore((s) => s.currentStep);

  const isActive  = activeNodeId === nodeId && nodeId != null;
  const isBlocked = isActive && currentStep?.status === "blocked";

  // Flash state — fires once each time this node becomes the blocked-active node
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    if (!isBlocked) return;
    setIsFlashing(true);
    const t = setTimeout(() => setIsFlashing(false), 600);
    return () => clearTimeout(t);
  }, [isBlocked]);

  // Derive animate target
  const shadowAnimate = isFlashing
    ? SHADOW_BLOCKED
    : isActive
    ? [SHADOW_PULSE_LO, SHADOW_PULSE_HI, SHADOW_PULSE_LO]
    : selected
    ? SHADOW_SELECTED
    : SHADOW_NONE;

  const scaleAnimate = isActive && !isFlashing
    ? [1, 1.05, 1]
    : 1;

  const transitionConfig = isFlashing
    ? { duration: 0.15, ease: "easeOut" as const }
    : isActive
    ? { duration: 1, repeat: Infinity, ease: "easeInOut" as const }
    : { duration: 0.3, ease: "easeOut" as const };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!nodeId) return;
    selectNode(nodeId);
    setTab("inspector");
  };

  return (
    <motion.div
      className={cn(
        "rounded-lg border bg-bg-elevated shadow-md min-w-[160px] max-w-[220px] transition-colors duration-150",
        isFlashing
          ? "border-ds-danger"
          : isActive || selected
          ? "border-border-strong"
          : "border-border-subtle",
        connection.inProgress && "opacity-80"
      )}
      whileHover={!isActive ? { y: -2 } : undefined}
      animate={{
        boxShadow: shadowAnimate,
        scale: scaleAnimate,
      }}
      transition={transitionConfig}
    >
      {/* Header */}
      <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-t-md border-b border-border-subtle">
        <span className={cn("flex-shrink-0", iconColor)}>{icon}</span>
        <span className="truncate flex-1 font-mono text-xs font-semibold text-text-primary">
          {label}
        </span>
        {badges}
        {locked && (
          <Lock className="h-3 w-3 text-text-muted-ds flex-shrink-0" />
        )}
        {EDITABLE_CATEGORIES.includes(category) && nodeId && (
          <button
            onClick={handleEditClick}
            className="flex-shrink-0 rounded p-0.5 transition-colors text-text-muted-ds hover:text-ds-accent hover:bg-white/5"
            title="Open inspector"
          >
            <Pencil className="h-2.5 w-2.5" />
          </button>
        )}
      </div>

      {/* Body */}
      {(children || subtitle) && (
        <div className="px-2.5 py-2 text-xs text-text-secondary space-y-1">
          {subtitle && <div className="truncate">{subtitle}</div>}
          {children}
        </div>
      )}

      {/* Handles */}
      {handles}
    </motion.div>
  );
}

export const BaseNode = memo(BaseNodeComponent);

// ---------------------------------------------------------------------------
// Shared handle style
// ---------------------------------------------------------------------------

export const handleStyle = {
  width: 10,
  height: 10,
  borderRadius: "50%",
  border: "2px solid var(--border-subtle)",
  background: "var(--bg-elevated)",
};

export function InputHandle({
  id,
  style,
}: {
  id?: string;
  style?: React.CSSProperties;
}) {
  return (
    <Handle
      type="target"
      position={Position.Left}
      id={id ?? "in"}
      style={{ ...handleStyle, ...style }}
    />
  );
}

export function OutputHandle({
  id,
  style,
}: {
  id?: string;
  style?: React.CSSProperties;
}) {
  return (
    <Handle
      type="source"
      position={Position.Right}
      id={id ?? "out"}
      style={{ ...handleStyle, ...style }}
    />
  );
}

export function WarningBadge() {
  return (
    <div className="absolute -top-1.5 -right-1.5">
      <AlertTriangle className="h-4 w-4 text-status-warning" />
    </div>
  );
}
