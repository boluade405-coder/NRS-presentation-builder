export type FlowVisibility = 'Private' | 'Shared';

export interface PresentationFlow {
  id: string;
  name: string;
  description: string;
  steps: string[];
  visibility: FlowVisibility;
  createdAt: string;
}

const STORAGE_KEY = 'nrs-presentation-flows';

function isPresentationFlow(value: unknown): value is PresentationFlow {
  if (typeof value !== 'object' || value === null) return false;
  const flow = value as Record<string, unknown>;
  return (
    typeof flow.id === 'string' &&
    typeof flow.name === 'string' &&
    typeof flow.description === 'string' &&
    Array.isArray(flow.steps) &&
    flow.steps.every(step => typeof step === 'string') &&
    (flow.visibility === 'Private' || flow.visibility === 'Shared') &&
    typeof flow.createdAt === 'string'
  );
}

export function readPresentationFlows(): PresentationFlow[] {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === null) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error('Saved flows could not be read because the stored data is invalid.');
  }

  if (!Array.isArray(parsed) || !parsed.every(isPresentationFlow)) {
    throw new Error('Saved flows contain invalid data and could not be loaded.');
  }

  return parsed;
}

export function savePresentationFlow(flow: PresentationFlow): PresentationFlow[] {
  const flows = [...readPresentationFlows(), flow];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(flows));
  return flows;
}

export function deletePresentationFlow(id: string): PresentationFlow[] {
  const flows = readPresentationFlows().filter(flow => flow.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(flows));
  return flows;
}
