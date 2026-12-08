import { PrismaClient } from "@prisma/client";
import { MOCK_INCIDENT_CLUSTERS, MOCK_GRAPH_RELATIONSHIPS } from "../src/lib/mockData";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting CivicShield Database Seeding...");

  // Clear existing records cleanly
  await prisma.escalationLog.deleteMany({});
  await prisma.incidentRelationship.deleteMany({});
  await prisma.mediaAttachment.deleteMany({});
  await prisma.citizenReport.deleteMany({});
  await prisma.incidentCluster.deleteMany({});
  await prisma.user.deleteMany({});

  // 1. Seed Default Demo Users
  const citizen = await prisma.user.create({
    data: {
      id: "user-citizen-01",
      email: "citizen@civicshield.in",
      fullName: "Aarav Sharma",
      role: "citizen",
      phone: "+91 98765 43210",
    },
  });

  await prisma.user.create({
    data: {
      id: "user-admin-01",
      email: "admin@bbmp.gov.in",
      fullName: "Superintending Engineer S. Rao",
      role: "municipal_admin",
      phone: "+91 80 2222 1111",
    },
  });

  await prisma.user.create({
    data: {
      id: "user-emergency-01",
      email: "dispatch@ksp.gov.in",
      fullName: "Control Room Lead Inspector Kumar",
      role: "emergency",
      phone: "+91 108 000 0000",
    },
  });

  // 2. Seed Incident Clusters
  for (const cluster of MOCK_INCIDENT_CLUSTERS) {
    const createdCluster = await prisma.incidentCluster.create({
      data: {
        id: cluster.id,
        clusterCode: cluster.clusterCode,
        title: cluster.title,
        category: cluster.category,
        severity: cluster.severity,
        status: cluster.status,
        latitude: cluster.latitude,
        longitude: cluster.longitude,
        addressText: cluster.addressText,
        citizenCount: cluster.citizenCount,
        assignedDepartment: cluster.assignedDepartment,
        firstReportedAt: new Date(cluster.firstReportedAt),
        latestReportedAt: new Date(cluster.latestReportedAt),
      },
    });

    // Seed individual citizen reports if present
    if (cluster.reports && cluster.reports.length > 0) {
      for (const rep of cluster.reports) {
        await prisma.citizenReport.create({
          data: {
            id: rep.id,
            referenceNumber: rep.referenceNumber || `CS-REP-${rep.id}`,
            clusterId: createdCluster.id,
            userId: citizen.id,
            category: rep.category,
            description: rep.description,
            latitude: rep.latitude,
            longitude: rep.longitude,
            addressText: rep.addressText,
            confidenceScore: rep.confidenceScore,
            status: rep.status,
            submittedAt: new Date(rep.submittedAt),
          },
        });
      }
    }

    // Seed escalations if present
    if (cluster.escalations && cluster.escalations.length > 0) {
      for (const esc of cluster.escalations) {
        await prisma.escalationLog.create({
          data: {
            id: esc.id,
            clusterId: createdCluster.id,
            previousSeverity: esc.previousSeverity,
            newSeverity: esc.newSeverity,
            triggerReason: esc.triggerReason,
            escalatedAt: new Date(esc.escalatedAt),
          },
        });
      }
    }
  }

  // 3. Seed Incident Graph Relationships
  for (const rel of MOCK_GRAPH_RELATIONSHIPS) {
    await prisma.incidentRelationship.create({
      data: {
        id: rel.id,
        sourceClusterId: rel.sourceId,
        targetClusterId: rel.targetId,
        relationType: rel.relationType,
        confidenceScore: rel.confidence,
        rationale: rel.rationale,
      },
    });
  }

  console.log(`✅ Seeded ${MOCK_INCIDENT_CLUSTERS.length} incident clusters and relationships successfully!`);
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
