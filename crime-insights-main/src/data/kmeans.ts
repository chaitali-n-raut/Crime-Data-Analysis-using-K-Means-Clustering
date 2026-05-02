import { CrimeRecord } from "./crimeData";

interface Point {
  features: number[];
  record: CrimeRecord;
}

function normalize(data: number[][]): { normalized: number[][]; mins: number[]; maxs: number[] } {
  const dims = data[0].length;
  const mins = Array(dims).fill(Infinity);
  const maxs = Array(dims).fill(-Infinity);

  for (const row of data) {
    for (let d = 0; d < dims; d++) {
      if (row[d] < mins[d]) mins[d] = row[d];
      if (row[d] > maxs[d]) maxs[d] = row[d];
    }
  }

  const normalized = data.map(row =>
    row.map((v, d) => (maxs[d] - mins[d] === 0 ? 0 : (v - mins[d]) / (maxs[d] - mins[d])))
  );

  return { normalized, mins, maxs };
}

function distance(a: number[], b: number[]): number {
  return Math.sqrt(a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0));
}

export interface ClusterResult {
  records: (CrimeRecord & { cluster: number })[];
  centroids: number[][];
  clusterSummaries: ClusterSummary[];
  k: number;
}

export interface ClusterSummary {
  cluster: number;
  size: number;
  avgViolentCrime: number;
  avgBurglary: number;
  avgTheft: number;
  avgPopulation: number;
  riskLevel: string;
  cities: string[];
}

export function runKMeans(records: CrimeRecord[], k: number = 4): ClusterResult {
  const features = records.map(r => [
    r.violentCrime / (r.population / 100000),
    r.burglary / (r.population / 100000),
    r.theft / (r.population / 100000),
    r.murder / (r.population / 100000),
    r.robbery / (r.population / 100000),
  ]);

  const { normalized } = normalize(features);

  // Initialize centroids using k-means++
  const centroids: number[][] = [];
  const firstIdx = Math.floor(Math.random() * normalized.length);
  centroids.push(normalized[firstIdx].slice());

  for (let c = 1; c < k; c++) {
    const dists = normalized.map(p => {
      const minDist = Math.min(...centroids.map(cent => distance(p, cent)));
      return minDist * minDist;
    });
    const total = dists.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < dists.length; i++) {
      r -= dists[i];
      if (r <= 0) {
        centroids.push([...normalized[i]]);
        break;
      }
    }
  }

  // Iterate
  let assignments = new Array(normalized.length).fill(0);
  for (let iter = 0; iter < 50; iter++) {
    // Assign
    const newAssignments = normalized.map(p => {
      let minDist = Infinity;
      let closest = 0;
      for (let c = 0; c < k; c++) {
        const d = distance(p, centroids[c]);
        if (d < minDist) { minDist = d; closest = c; }
      }
      return closest;
    });

    // Check convergence
    if (newAssignments.every((a, i) => a === assignments[i])) break;
    assignments = newAssignments;

    // Update centroids
    for (let c = 0; c < k; c++) {
      const members = normalized.filter((_, i) => assignments[i] === c);
      if (members.length === 0) continue;
      const dims = members[0].length;
      for (let d = 0; d < dims; d++) {
        centroids[c][d] = members.reduce((s, m) => s + m[d], 0) / members.length;
      }
    }
  }

  // Sort clusters by avg violent crime rate (ascending) so cluster 0 = lowest risk
  const clusterAvgs = Array.from({ length: k }, (_, c) => {
    const members = records.filter((_, i) => assignments[i] === c);
    const avg = members.length > 0
      ? members.reduce((s, r) => s + r.violentCrime / (r.population / 100000), 0) / members.length
      : 0;
    return { originalCluster: c, avg };
  }).sort((a, b) => a.avg - b.avg);

  const clusterMap = new Map<number, number>();
  clusterAvgs.forEach((item, newIdx) => clusterMap.set(item.originalCluster, newIdx));

  const clusteredRecords = records.map((r, i) => ({
    ...r,
    cluster: clusterMap.get(assignments[i])!,
  }));

  const riskLabels = ["Low Risk", "Moderate Risk", "High Risk", "Critical Risk"];
  const clusterSummaries: ClusterSummary[] = Array.from({ length: k }, (_, c) => {
    const members = clusteredRecords.filter(r => r.cluster === c);
    const uniqueCities = [...new Set(members.map(m => m.city))];
    return {
      cluster: c,
      size: members.length,
      avgViolentCrime: members.reduce((s, r) => s + r.violentCrime, 0) / members.length,
      avgBurglary: members.reduce((s, r) => s + r.burglary, 0) / members.length,
      avgTheft: members.reduce((s, r) => s + r.theft, 0) / members.length,
      avgPopulation: members.reduce((s, r) => s + r.population, 0) / members.length,
      riskLevel: riskLabels[Math.min(c, riskLabels.length - 1)],
      cities: uniqueCities.slice(0, 8),
    };
  });

  return { records: clusteredRecords, centroids, clusterSummaries, k };
}

export const CLUSTER_COLORS = [
  "hsl(150, 60%, 45%)",  // green - low
  "hsl(40, 90%, 55%)",   // yellow - moderate
  "hsl(20, 80%, 50%)",   // orange - high
  "hsl(0, 70%, 50%)",    // red - critical
];
