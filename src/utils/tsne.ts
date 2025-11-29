import { TSNE, type TSNEOpts } from '@thi.ng/tsne';

export type FeatureVector = number[];
export type Point2D = [number, number];

export interface TSNEState {
  tsne: TSNE;
  iteration: number;
}

let state: TSNEState | null = null;

export function initTSNE(
  featureVectors: FeatureVector[],
  opts: Partial<TSNEOpts> = {}
): TSNEState {
  const tsne = new TSNE(featureVectors, {
    perplexity: 30,
    rate: 10,
    ...opts,
  });

  state = {
    tsne,
    iteration: 0,
  };

  return state;
}

export function update(): number {
  if (!state) {
    throw new Error('TSNE not initialized. Call initTSNE() first.');
  }

  const cost = state.tsne.update();
  state.iteration++;

  return cost;
}

export function getPoints(): Point2D[] {
  if (!state) {
    throw new Error('TSNE not initialized. Call initTSNE() first.');
  }

  return state.tsne.points as Point2D[];
}

export function getIteration(): number {
  if (!state) {
    return 0;
  }

  return state.iteration;
}

export function isInitialized(): boolean {
  return state !== null;
}

export function reset(): void {
  state = null;
}
