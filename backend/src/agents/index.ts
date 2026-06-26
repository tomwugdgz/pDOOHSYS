import { PdoohAgent } from './PdoohAgent';
import { TomAgent } from './TomAgent';
import { RoiAgent } from './RoiAgent';
import { CompeteAgent } from './CompeteAgent';
import { BaseAgent, HealthSnapshot } from './BaseAgent';

export const Pdooh = new PdoohAgent();
export const Tom = new TomAgent();
export const Roi = new RoiAgent();
export const Compete = new CompeteAgent();

export const AllAgents: BaseAgent[] = [Pdooh, Tom, Roi, Compete];

export type { HealthSnapshot };
export { BaseAgent, PdoohAgent, TomAgent, RoiAgent, CompeteAgent };
