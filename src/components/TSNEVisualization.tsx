import { useEffect, useState, useCallback } from 'react';
import { getFeatures, type Feature } from '../api/client';
import { initTSNE, update, getPoints, reset, type Point2D } from '../utils/tsne';

const SIZE = 600;
const RADIUS = 5;
const ITERATIONS = 50000;

export function TSNEVisualization() {
  const [points, setPoints] = useState<Point2D[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [iteration, setIteration] = useState(0);

  const runTSNE = useCallback(async () => {
    setLoading(true);
    setError(null);
    reset();

    try {
      const response = await getFeatures();
      if (!response.success || response.features.length === 0) {
        throw new Error('No features returned from server');
      }

      const featureVectors = response.features.map((f: Feature) => f.fv);
      initTSNE(featureVectors);

      for (let i = 0; i < ITERATIONS; i++) {
        update();
        setIteration(i + 1);

        if (i % 10 == 0 || i === ITERATIONS - 1) {
          setPoints([...getPoints()]);
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      setPoints([...getPoints()]);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run t-SNE');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runTSNE();
  }, [runTSNE]);

  const normalizedPoints = normalizePoints(points, SIZE, RADIUS);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <h2>t-SNE Visualization</h2>
      {loading && <div>Running t-SNE... Iteration {iteration}/{ITERATIONS}</div>}
      {error && <div style={{ color: '#ff6b6b' }}>{error}</div>}
      <svg
        width={SIZE}
        height={SIZE}
        style={{ backgroundColor: '#1a1a2e', borderRadius: 8, border: '1px solid #333' }}
      >
        {normalizedPoints.map((point, i) => (
          <circle
            key={i}
            cx={point[0]}
            cy={point[1]}
            r={RADIUS}
            fill="#4a90d9"
            opacity={0.8}
          />
        ))}
      </svg>
      <button onClick={runTSNE} disabled={loading} style={{ padding: '8px 16px' }}>
        Re-run t-SNE
      </button>
    </div>
  );
}

function normalizePoints(points: Point2D[], size: number, padding: number): Point2D[] {
  if (points.length === 0) return [];

  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;

  for (const [x, y] of points) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;
  const usableSize = size - padding * 2;

  return points.map(([x, y]) => [
    padding + ((x - minX) / rangeX) * usableSize,
    padding + ((y - minY) / rangeY) * usableSize,
  ]);
}
