import { haversineDistance } from "./geo";

export interface ExistingClusterCandidate {
  id: string;
  clusterCode: string;
  title: string;
  category: string;
  latitude: number;
  longitude: number;
  status: string;
  citizenCount: number;
  latestReportedAt: Date;
  reports?: { description: string }[];
}

export interface DuplicateDetectionResult {
  isDuplicate: boolean;
  matchedClusterId: string | null;
  matchedClusterCode: string | null;
  confidenceScore: number;
  distanceMetres: number | null;
  reason: string;
}

const STOP_WORDS = new Set([
  "a", "an", "the", "in", "on", "at", "of", "and", "or", "to", "is", "are",
  "was", "were", "this", "that", "there", "it", "for", "with", "near", "road",
  "street", "very", "has", "have", "please", "fix", "facing", "huge", "big"
]);

function tokenize(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  return new Set(words);
}

function calculateJaccardSimilarity(textA: string, textB: string): number {
  const setA = tokenize(textA);
  const setB = tokenize(textB);

  if (setA.size === 0 || setB.size === 0) return 0.2; // default neutral if text too short

  const intersection = new Set(Array.from(setA).filter((x) => setB.has(x)));
  const union = new Set(Array.from(setA).concat(Array.from(setB)));

  return intersection.size / union.size;
}

export function detectDuplicateIncident(
  newReport: {
    category: string;
    description: string;
    latitude: number;
    longitude: number;
  },
  existingClusters: ExistingClusterCandidate[],
  maxRadiusMetres: number = 50
): DuplicateDetectionResult {
  let bestMatch: ExistingClusterCandidate | null = null;
  let minDistance = Infinity;
  let highestConfidence = 0;
  let matchReason = "";

  for (const cluster of existingClusters) {
    // 1. Category must match (do not merge a waterlogging report into a broken streetlight even if nearby)
    const categoryMatches =
      cluster.category.toLowerCase().trim() === newReport.category.toLowerCase().trim();
    if (!categoryMatches) continue;

    // 2. Incident must not be resolved
    if (cluster.status === "RESOLVED") continue;

    // 3. Calculate Haversine distance
    const dist = haversineDistance(
      newReport.latitude,
      newReport.longitude,
      cluster.latitude,
      cluster.longitude
    );

    // Skip if beyond spatial clustering radius
    if (dist > maxRadiusMetres) continue;

    // 4. Calculate semantic text similarity with cluster title and existing report descriptions
    const combinedClusterText = [
      cluster.title,
      ...(cluster.reports?.map((r) => r.description) || []),
    ].join(" ");

    const textSim = calculateJaccardSimilarity(newReport.description, combinedClusterText);

    // 5. Compute weighted confidence score
    // Spatial closeness: 0m = 1.0, 50m = 0.5
    const spatialScore = Math.max(0, 1 - dist / (maxRadiusMetres * 1.5));
    const combinedScore = Math.min(1.0, spatialScore * 0.7 + textSim * 0.3);

    if (dist < minDistance) {
      minDistance = dist;
      bestMatch = cluster;
      highestConfidence = combinedScore;
      matchReason = `Matched cluster #${cluster.clusterCode} (${Math.round(dist)}m away, ${(combinedScore * 100).toFixed(0)}% confidence)`;
    }
  }

  if (bestMatch && minDistance <= maxRadiusMetres) {
    return {
      isDuplicate: true,
      matchedClusterId: bestMatch.id,
      matchedClusterCode: bestMatch.clusterCode,
      confidenceScore: highestConfidence,
      distanceMetres: Math.round(minDistance),
      reason: matchReason,
    };
  }

  return {
    isDuplicate: false,
    matchedClusterId: null,
    matchedClusterCode: null,
    confidenceScore: 0,
    distanceMetres: null,
    reason: "No active incident of the same category detected within 50 metres.",
  };
}
