import { useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

export type MetricGaugeProps = {
  label: string;
  value: number;
  max: number;
  threshold?: number;
  format?: (v: number) => string;
  inverse?: boolean;
};

const SIZE = 120;
const RADIUS = 44;
const CENTER = SIZE / 2; // 60
const STROKE_WIDTH = 8;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
// 270° sweep — gap sits at the bottom; rotate(-135 60 60) aligns the start
const FULL_ARC = CIRCUMFERENCE * 0.75;

export default function MetricGauge({
  label,
  value,
  max,
  threshold,
  format,
  inverse = false,
}: MetricGaugeProps) {
  const motionValue = useMotionValue(0);

  useEffect(() => {
    const controls = animate(motionValue, value, { duration: 0.8, ease: "easeOut" });
    return () => controls.stop();
  }, [value, motionValue]);

  // Counting display text
  const displayText = useTransform(motionValue, (v) =>
    format ? format(v) : String(Math.round(v))
  );

  // Arc fill (0 = empty, FULL_ARC = full)
  const dashOffset = useTransform(
    motionValue,
    (v) => FULL_ARC * (1 - Math.min(1, Math.max(0, v / max)))
  );

  // Color interpolation — always 4 stops so the hook signature is stable
  const t = threshold != null && threshold > 0 ? threshold : max;
  const inputRange: [number, number, number, number] = inverse
    ? [0, t * 0.7, t, max]
    : [0, t * 0.3, t, max];
  const colorRange: [string, string, string, string] =
    threshold != null && threshold > 0
      ? inverse
        ? ["#00D47E", "#00D47E", "#FFB800", "#FF4D6D"]
        : ["#FF4D6D", "#FF4D6D", "#FFB800", "#00D47E"]
      : ["#00D47E", "#00D47E", "#00D47E", "#00D47E"];
  const arcColor = useTransform(motionValue, inputRange, colorRange);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={label}
      >
        {/* Track ring */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={`${FULL_ARC} ${CIRCUMFERENCE}`}
          strokeDashoffset={0}
          transform={`rotate(-135 ${CENTER} ${CENTER})`}
        />

        {/* Animated value arc */}
        <motion.circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={`${FULL_ARC} ${CIRCUMFERENCE}`}
          transform={`rotate(-135 ${CENTER} ${CENTER})`}
          style={{
            stroke: arcColor,
            strokeDashoffset: dashOffset,
          }}
        />

        {/* Animated centre number via foreignObject so JetBrains Mono applies cleanly */}
        <foreignObject
          x={CENTER - 44}
          y={CENTER - 14}
          width={88}
          height={28}
        >
          <div className="flex items-center justify-center w-full h-full">
            <motion.span
              className="font-mono text-sm font-semibold leading-none select-none"
              style={{ color: "var(--text-primary)", display: "block", textAlign: "center" }}
            >
              {displayText}
            </motion.span>
          </div>
        </foreignObject>
      </svg>

      <span
        className="text-[10px] font-medium uppercase tracking-wider font-sans"
        style={{ color: "var(--text-secondary)" }}
      >
        {label}
      </span>
    </div>
  );
}
