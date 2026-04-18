import { memo } from "react";
import type { ReactNode } from "react";
import { Handle, Position, useConnection } from "@xyflow/react";
import type { NodeCategory } from "@/types/simulator";
import { Lock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

const categoryStyles: Record<NodeCategory, { border: string; header: string; bg: string }> = {
  brain: {
    border: "border-node-brain/50",
    header: "bg-node-brain text-primary-foreground",
    bg: "bg-node-brain-bg",
  },
  tool: {
    border: "border-node-tool/50",
    header: "bg-node-tool text-primary-foreground",
    bg: "bg-node-tool-bg",
  },
  control: {
    border: "border-node-control/50",
    header: "bg-node-control text-primary-foreground",
    bg: "bg-node-control-bg",
  },
  io: {
    border: "border-node-io/50",
    header: "bg-node-io text-primary-foreground",
    bg: "bg-node-io-bg",
  },
};

interface BaseNodeProps {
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

function BaseNodeComponent({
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
  const styles = categoryStyles[category];
  const connection = useConnection();

  return (
    <div
      className={cn(
        "rounded-lg border-2 shadow-md min-w-[160px] max-w-[220px] transition-shadow",
        styles.border,
        styles.bg,
        selected && "ring-2 ring-primary shadow-lg",
        connection.inProgress && "opacity-80"
      )}
    >
      {/* Header */}
      <div className={cn("flex items-center gap-1.5 px-2.5 py-1.5 rounded-t-md text-xs font-semibold", styles.header)}>
        {icon}
        <span className="truncate flex-1">{label}</span>
        {locked && <Lock className="h-3 w-3 opacity-70" />}
        {badges}
      </div>

      {/* Body */}
      {(children || subtitle) && (
        <div className="px-2.5 py-2 text-xs text-muted-foreground space-y-1">
          {subtitle && <div className="truncate">{subtitle}</div>}
          {children}
        </div>
      )}

      {/* Custom handles or default handles */}
      {handles}
    </div>
  );
}

export const BaseNode = memo(BaseNodeComponent);

/* Reusable handle styles */
export const handleStyle = {
  width: 10,
  height: 10,
  borderRadius: "50%",
  border: "2px solid hsl(var(--border))",
  background: "hsl(var(--background))",
};

export function InputHandle({ id, style }: { id?: string; style?: React.CSSProperties }) {
  return (
    <Handle
      type="target"
      position={Position.Left}
      id={id ?? "in"}
      style={{ ...handleStyle, ...style }}
    />
  );
}

export function OutputHandle({ id, style }: { id?: string; style?: React.CSSProperties }) {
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
