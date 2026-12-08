import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { detectDuplicateIncident } from "@/lib/duplicateDetection";
import { saveUploadedFile } from "@/lib/upload";

function mapCategoryToSeverity(category: string, description: string): "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" {
  const lower = (category + " " + description).toLowerCase();
  if (lower.includes("injured") || lower.includes("casualty") || lower.includes("submerged") || lower.includes("live wire") || lower.includes("highway blockage")) {
    return "CRITICAL";
  }
  if (category === "accident" || category === "waterlogging" || category === "tree" || lower.includes("massive") || lower.includes("danger") || lower.includes("skid")) {
    return "HIGH";
  }
  if (category === "pothole" || category === "streetlight" || category === "blockage") {
    return "MEDIUM";
  }
  return "LOW";
}

function mapCategoryToDepartment(category: string): string {
  switch (category) {
    case "pothole":
    case "blockage":
      return "BBMP Road Infrastructure Division";
    case "waterlogging":
      return "BBMP Stormwater Drain Department";
    case "accident":
      return "Traffic Emergency & Police Command Unit";
    case "streetlight":
      return "BESCOM Electrical Operations Division";
    case "tree":
      return "BBMP Forest & Emergency Clearing Cell";
    case "transport":
      return "BMTC Public Transit Vigilance Wing";
    default:
      return "Municipal Ward Operations Control";
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const category = (formData.get("category") as string) || "pothole";
    const description = (formData.get("description") as string) || "";
    const latitude = parseFloat((formData.get("latitude") as string) || "12.9716");
    const longitude = parseFloat((formData.get("longitude") as string) || "77.6412");
    const addressText = (formData.get("addressText") as string) || "Bengaluru Metro Area";

    if (!description.trim()) {
      return NextResponse.json({ error: "Description is required." }, { status: 400 });
    }

    // 1. Fetch active incident clusters to perform duplicate detection
    const existingClusters = await prisma.incidentCluster.findMany({
      where: { status: { not: "RESOLVED" } },
      include: { reports: { select: { description: true } } },
    });

    // 2. Run duplicate detection algorithm
    const dupCheck = detectDuplicateIncident(
      { category, description, latitude, longitude },
      existingClusters,
      50 // 50m radius
    );

    let targetClusterId: string;
    let targetClusterCode: string;
    let isNewCluster = false;

    if (dupCheck.isDuplicate && dupCheck.matchedClusterId) {
      // Duplicate match: associate with existing cluster
      targetClusterId = dupCheck.matchedClusterId;
      targetClusterCode = dupCheck.matchedClusterCode!;

      await prisma.incidentCluster.update({
        where: { id: targetClusterId },
        data: {
          citizenCount: { increment: 1 },
          latestReportedAt: new Date(),
        },
      });
    } else {
      // New incident: generate a unique cluster code
      isNewCluster = true;
      targetClusterCode = `CS-${Math.floor(1050 + Math.random() * 8940)}`;
      const severity = mapCategoryToSeverity(category, description);
      const department = mapCategoryToDepartment(category);

      const newCluster = await prisma.incidentCluster.create({
        data: {
          clusterCode: targetClusterCode,
          title: `${category.charAt(0).toUpperCase() + category.slice(1)}: ${description.slice(0, 48)}...`,
          category,
          severity,
          status: "REPORTED",
          latitude,
          longitude,
          addressText,
          citizenCount: 1,
          assignedDepartment: department,
        },
      });
      targetClusterId = newCluster.id;
    }

    // 3. Create the CitizenReport record
    const referenceNumber = `CS-REP-${Math.floor(1000 + Math.random() * 9000)}`;

    const newReport = await prisma.citizenReport.create({
      data: {
        referenceNumber,
        clusterId: targetClusterId,
        category,
        description,
        latitude,
        longitude,
        addressText,
        confidenceScore: dupCheck.isDuplicate ? dupCheck.confidenceScore : 1.0,
        status: dupCheck.isDuplicate ? "MERGED" : "PENDING",
      },
    });

    // 4. Process and save uploaded media files
    const mediaFiles = formData.getAll("files") as File[];
    const savedMediaList = [];

    for (const file of mediaFiles) {
      if (file && file.size > 0 && typeof file.name === "string") {
        try {
          const savedFile = await saveUploadedFile(file);
          const mediaRecord = await prisma.mediaAttachment.create({
            data: {
              reportId: newReport.id,
              mediaType: savedFile.mediaType,
              url: savedFile.url,
              fileName: savedFile.fileName,
              fileSize: savedFile.fileSize,
              mimeType: savedFile.mimeType,
            },
          });
          savedMediaList.push(mediaRecord);
        } catch (uploadErr) {
          console.warn("Media attachment skipped:", uploadErr);
        }
      }
    }

    return NextResponse.json({
      success: true,
      referenceNumber,
      clusterCode: targetClusterCode,
      isDuplicate: dupCheck.isDuplicate,
      isNewCluster,
      matchReason: dupCheck.reason,
      report: newReport,
      mediaCount: savedMediaList.length,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to process report";
    console.error("Report submission failed:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const ref = searchParams.get("ref");

    if (!ref) {
      return NextResponse.json({ error: "Missing 'ref' parameter" }, { status: 400 });
    }

    // Look up report by reference number or cluster code
    const report = await prisma.citizenReport.findFirst({
      where: {
        OR: [
          { referenceNumber: { equals: ref } },
          { cluster: { clusterCode: { equals: ref } } },
        ],
      },
      include: {
        cluster: true,
        media: true,
      },
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    // Privacy safeguard: Strip sensitive user identifiers
    return NextResponse.json({
      referenceNumber: report.referenceNumber,
      category: report.category,
      description: report.description,
      latitude: report.latitude,
      longitude: report.longitude,
      addressText: report.addressText,
      submittedAt: report.submittedAt,
      status: report.status,
      cluster: report.cluster
        ? {
            clusterCode: report.cluster.clusterCode,
            title: report.cluster.title,
            severity: report.cluster.severity,
            status: report.cluster.status,
            citizenCount: report.cluster.citizenCount,
            assignedDepartment: report.cluster.assignedDepartment,
            latestReportedAt: report.cluster.latestReportedAt,
          }
        : null,
      media: report.media.map((m) => ({
        id: m.id,
        mediaType: m.mediaType,
        url: m.url,
        fileName: m.fileName,
      })),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to retrieve report";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
