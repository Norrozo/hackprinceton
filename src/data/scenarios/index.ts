import { bloatedSwarm } from "./bloated-swarm";
import { goldPlater } from "./gold-plater";
import { triageNurse } from "./triage-nurse";
import { tradingFloor } from "./trading-floor";
import { contentMachine } from "./content-machine";
import { safetyNet } from "./safety-net";
import { fullStackAgent } from "./full-stack-agent";
import type { Scenario } from "@/types/simulator";

export const scenarios: Scenario[] = [
  bloatedSwarm,
  goldPlater,
  triageNurse,
  tradingFloor,
  contentMachine,
  safetyNet,
  fullStackAgent,
];

export function getScenarioById(id: string): Scenario | undefined {
  return scenarios.find((s) => s.id === id);
}
