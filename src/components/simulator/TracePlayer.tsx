import { useState, useEffect } from "react";
import { SkipBack, Play, Pause, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TraceViewer } from "./TraceViewer";
import { useSimulatorStore } from "@/store/simulatorStore";
import type { TraceStep } from "@/engine/TraceGenerator";
import { cn } from "@/lib/utils";

type PlaybackSpeed = 0.5 | 1 | 2;

const SPEED_OPTIONS: { value: PlaybackSpeed; label: string }[] = [
  { value: 0.5, label: "0.5×" },
  { value: 1,   label: "1×"   },
  { value: 2,   label: "2×"   },
];

const MIN_DELAY_MS = 350;

interface TracePlayerProps {
  steps: TraceStep[];
}

export function TracePlayer({ steps }: TracePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1);
  const setActive = useSimulatorStore((s) => s.setActive);

  const total = steps.length;
  const atEnd = currentStepIndex >= total - 1;

  // ── Reset when a new trace arrives ──────────────────────────────────────
  useEffect(() => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    if (steps.length > 0) {
      const first = steps[0];
      setActive(first.nodeId, first.edgeId ?? null, first);
    } else {
      setActive(null, null, null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps]);

  // ── Sync store whenever the index moves ────────────────────────────────
  useEffect(() => {
    const step = steps[currentStepIndex];
    if (step) setActive(step.nodeId, step.edgeId ?? null, step);
  }, [currentStepIndex, steps, setActive]);

  // ── Playback timer ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!isPlaying) return;
    if (atEnd) { setIsPlaying(false); return; }
    const step = steps[currentStepIndex];
    const delay = Math.max(MIN_DELAY_MS, step.durationMs / playbackSpeed);
    const id = setTimeout(() => setCurrentStepIndex((i) => i + 1), delay);
    return () => clearTimeout(id);
  }, [isPlaying, currentStepIndex, steps, playbackSpeed, atEnd]);

  // ── Handlers ────────────────────────────────────────────────────────────
  const handleRestart = () => { setIsPlaying(false); setCurrentStepIndex(0); };

  const handlePlayPause = () => {
    if (atEnd) { setCurrentStepIndex(0); setIsPlaying(true); }
    else setIsPlaying((p) => !p);
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setCurrentStepIndex((i) => Math.min(i + 1, total - 1));
  };

  const handleSlider = ([value]: number[]) => {
    setIsPlaying(false);
    setCurrentStepIndex(value);
  };

  const handleStepClick = (idx: number) => {
    setIsPlaying(false);
    setCurrentStepIndex(idx);
  };

  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-full text-xs" style={{ color: "var(--text-muted)" }}>
        Run the pipeline to see a trace
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--bg-surface)" }}>
      {/* ── Controls bar ────────────────────────────────────────────────── */}
      <div
        className="flex items-center gap-2 px-3 py-2 flex-shrink-0"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}
      >
        {/* Transport */}
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost" size="icon"
            className="h-7 w-7 text-text-secondary hover:text-text-primary"
            onClick={handleRestart}
            disabled={currentStepIndex === 0 && !isPlaying}
            title="Restart"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </Button>

          <Button
            variant="ghost" size="icon"
            className={cn(
              "h-7 w-7",
              isPlaying ? "text-ds-accent hover:text-ds-accent" : "text-text-secondary hover:text-text-primary"
            )}
            onClick={handlePlayPause}
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </Button>

          <Button
            variant="ghost" size="icon"
            className="h-7 w-7 text-text-secondary hover:text-text-primary"
            onClick={handleStepForward}
            disabled={atEnd}
            title="Step forward"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Scrubber */}
        <Slider
          className="flex-1 mx-1"
          min={0}
          max={Math.max(0, total - 1)}
          step={1}
          value={[currentStepIndex]}
          onValueChange={handleSlider}
        />

        {/* Speed */}
        <Select
          value={String(playbackSpeed)}
          onValueChange={(v) => setPlaybackSpeed(Number(v) as PlaybackSpeed)}
        >
          <SelectTrigger className="h-7 w-16 text-[11px] border-border-subtle bg-bg-elevated px-2 focus:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="min-w-[4rem]">
            {SPEED_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={String(opt.value)} className="text-[11px]">
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Counter */}
        <span className="font-mono text-[10px] w-14 text-right flex-shrink-0" style={{ color: "var(--text-muted)" }}>
          {currentStepIndex + 1} / {total}
        </span>
      </div>

      {/* ── Step list ───────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-hidden">
        <TraceViewer
          trace={steps}
          activeStepIndex={currentStepIndex}
          onStepClick={handleStepClick}
        />
      </div>
    </div>
  );
}
