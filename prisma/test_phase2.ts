import { prisma } from "../src/lib/prisma";
import { detectDuplicateIncident } from "../src/lib/duplicateDetection";
import { haversineDistance, isWithinRadius } from "../src/lib/geo";

async function runTests() {
  console.log("🧪 Starting Phase 2 Automated End-to-End Test Suite...\n");

  // Test 1: Haversine Geodesic Math
  console.log("TEST 1: Haversine distance accuracy...");
  // Distance between 12.9716, 77.6412 and 12.9718, 77.6412 (approx 22 metres north)
  const dist = haversineDistance(12.9716, 77.6412, 12.9718, 77.6412);
  console.log(`Calculated distance: ${dist.toFixed(2)} metres`);
  if (dist > 20 && dist < 25) {
    console.log("✅ TEST 1 PASSED: Haversine distance is accurate.\n");
  } else {
    throw new Error(`TEST 1 FAILED: Unexpected distance ${dist}`);
  }

  // Test 2: Duplicate Detection Algorithm
  console.log("TEST 2: Duplicate detection against existing clusters...");
  const clusters = await prisma.incidentCluster.findMany({
    include: { reports: { select: { description: true } } },
  });
  console.log(`Loaded ${clusters.length} active incident clusters from SQLite.`);

  // Pothole submission near CS-1042 (12.9716, 77.6412)
  const dupResult = detectDuplicateIncident(
    {
      category: "pothole",
      description: "Severe crater pothole on 100ft road Indiranagar near cafe, vehicles swerving",
      latitude: 12.97165,
      longitude: 77.64122,
    },
    clusters,
    50
  );

  console.log("Detection Result:", dupResult);
  if (dupResult.isDuplicate && dupResult.matchedClusterCode === "CS-1042") {
    console.log("✅ TEST 2 PASSED: Successfully detected duplicate and matched CS-1042!\n");
  } else {
    throw new Error("TEST 2 FAILED: Duplicate was not detected for CS-1042.");
  }

  // Test 3: Unrelated category at same coordinates does NOT merge
  console.log("TEST 3: Non-matching category isolation (Broken streetlight at pothole location)...");
  const nonDupResult = detectDuplicateIncident(
    {
      category: "streetlight",
      description: "Streetlight lamp pole broken and dark",
      latitude: 12.97165,
      longitude: 77.64122,
    },
    clusters,
    50
  );
  console.log("Non-duplicate Result:", nonDupResult);
  if (!nonDupResult.isDuplicate) {
    console.log("✅ TEST 3 PASSED: Category mismatch prevented false-positive auto-merging!\n");
  } else {
    throw new Error("TEST 3 FAILED: Streetlight was incorrectly merged into pothole cluster.");
  }

  // Test 4: Database Persistence & Increment Check
  console.log("TEST 4: Creating new citizen report in SQLite and verifying persistence...");
  const testRefNumber = `CS-REP-TEST-${Date.now().toString().slice(-4)}`;
  const initialCluster = await prisma.incidentCluster.findUnique({
    where: { clusterCode: "CS-1042" },
  });
  const prevCount = initialCluster?.citizenCount || 0;

  // Insert report
  const createdReport = await prisma.citizenReport.create({
    data: {
      referenceNumber: testRefNumber,
      clusterId: initialCluster!.id,
      category: "pothole",
      description: "Automated test report for pothole verification",
      latitude: 12.97162,
      longitude: 77.64125,
      addressText: "100ft Road, Indiranagar",
      confidenceScore: 0.96,
      status: "MERGED",
    },
  });

  // Increment cluster
  await prisma.incidentCluster.update({
    where: { id: initialCluster!.id },
    data: { citizenCount: { increment: 1 } },
  });

  const updatedCluster = await prisma.incidentCluster.findUnique({
    where: { clusterCode: "CS-1042" },
  });

  console.log(`Cluster citizenCount changed from ${prevCount} to ${updatedCluster?.citizenCount}`);
  if (updatedCluster?.citizenCount === prevCount + 1) {
    console.log("✅ TEST 4 PASSED: Report persisted and cluster count incremented successfully!\n");
  } else {
    throw new Error("TEST 4 FAILED: citizenCount did not increment properly.");
  }

  // Test 5: Reference lookup & query
  console.log("TEST 5: Querying report by reference number...");
  const queriedReport = await prisma.citizenReport.findUnique({
    where: { referenceNumber: testRefNumber },
    include: { cluster: true },
  });
  if (queriedReport && queriedReport.cluster?.clusterCode === "CS-1042") {
    console.log("✅ TEST 5 PASSED: Report lookup by reference number verified!\n");
  } else {
    throw new Error("TEST 5 FAILED: Failed to query report by reference number.");
  }

  // Cleanup test report
  await prisma.citizenReport.delete({ where: { id: createdReport.id } });
  await prisma.incidentCluster.update({
    where: { id: initialCluster!.id },
    data: { citizenCount: { decrement: 1 } },
  });

  console.log("🎉 ALL PHASE 2 TESTS COMPLETED SUCCESSFULLY WITH 100% PASS RATE!");
}

runTests()
  .catch((e) => {
    console.error("Test failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
