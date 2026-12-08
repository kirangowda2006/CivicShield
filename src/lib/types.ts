export type UserRole = "citizen" | "municipal_admin" | "emergency";

export type IncidentSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type IncidentStatus = "REPORTED" | "VERIFIED" | "ASSIGNED" | "RESOLVED";

export type IncidentCategory =
  | "pothole"
  | "waterlogging"
  | "accident"
  | "streetlight"
  | "transport"
  | "tree"
  | "blockage"
  | "other";

export interface IncidentClusterDTO {
  id: string;
  clusterCode: string;
  title: string;
  category: IncidentCategory | string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  latitude: number;
  longitude: number;
  addressText?: string | null;
  citizenCount: number;
  assignedDepartment?: string | null;
  firstReportedAt: string | Date;
  latestReportedAt: string | Date;
  resolvedAt?: string | Date | null;
  reports?: CitizenReportDTO[];
  sourceRelationships?: IncidentRelationshipDTO[];
  targetRelationships?: IncidentRelationshipDTO[];
  escalations?: EscalationLogDTO[];
}

export interface CitizenReportDTO {
  id: string;
  referenceNumber: string;
  clusterId?: string | null;
  userId?: string | null;
  category: string;
  description: string;
  latitude: number;
  longitude: number;
  addressText?: string | null;
  confidenceScore: number;
  status: string;
  submittedAt: string | Date;
  media?: MediaAttachmentDTO[];
  cluster?: IncidentClusterDTO | null;
}

export interface MediaAttachmentDTO {
  id: string;
  reportId: string;
  mediaType: "IMAGE" | "VIDEO";
  url: string;
  fileName?: string | null;
  fileSize?: number | null;
  mimeType?: string | null;
  aiTags?: string | null;
  uploadedAt: string | Date;
}

export interface IncidentRelationshipDTO {
  id: string;
  sourceClusterId: string;
  sourceCluster?: IncidentClusterDTO;
  targetClusterId: string;
  targetCluster?: IncidentClusterDTO;
  relationType: "CAUSED_BY" | "EXACERBATED_BY" | "PROXIMATE_TO";
  confidenceScore: number;
  rationale?: string | null;
  detectedAt: string | Date;
}

export interface EscalationLogDTO {
  id: string;
  clusterId: string;
  previousSeverity: string;
  newSeverity: string;
  triggerReason: string;
  escalatedAt: string | Date;
}
