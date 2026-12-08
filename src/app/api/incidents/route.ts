import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MOCK_INCIDENT_CLUSTERS } from "@/lib/mockData";

export async function GET() {
  try {
    // Attempt database query first
    const dbClusters = await prisma.incidentCluster.findMany({
      include: {
        reports: true,
        escalations: true,
      },
      orderBy: {
        citizenCount: "desc",
      },
    });

    if (dbClusters && dbClusters.length > 0) {
      return NextResponse.json({
        source: "database",
        count: dbClusters.length,
        data: dbClusters,
      });
    }

    // Fallback to rich mock data
    return NextResponse.json({
      source: "seed_fallback",
      count: MOCK_INCIDENT_CLUSTERS.length,
      data: MOCK_INCIDENT_CLUSTERS,
    });
  } catch (error) {
    console.warn("Database offline or hydrating, serving seeded mock dataset:", error);
    return NextResponse.json({
      source: "seed_fallback",
      count: MOCK_INCIDENT_CLUSTERS.length,
      data: MOCK_INCIDENT_CLUSTERS,
    });
  }
}
