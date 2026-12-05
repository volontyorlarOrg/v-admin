import type {
  AdminCertificate,
  BatchCounts,
  BatchSummaryResponse,
  CertificateBatchResponse,
  CertificateSource,
  CertificateStatus,
} from "@/lib/certificates/schemas";

export const CERTIFICATE_VIEWS = ["waiting", "reviewed"] as const;

export type CertificateView = (typeof CERTIFICATE_VIEWS)[number];

export const PRAISE_CREDITS = ["organization", "administrator"] as const;

export type PraiseCredit = (typeof PRAISE_CREDITS)[number];

export type BatchState =
  "waiting" | "approved" | "partlyApproved" | "rejected" | "withdrawn";

export type { BatchCounts, CertificateStatus };

export type BatchSummary = {
  id: string;
  source: CertificateSource;
  eventId: string;
  title: string;
  eventDate: string;
  organization: { id: string; name: string };
  createdAt: string;
  counts: BatchCounts;
  state: BatchState;
};

export type Reissue = { revokedAt: string; reason: string };

export type RecipientRow = {
  id: string;
  batchId: string;
  participationId: string;
  volunteer: { id: string; displayName: string; username: string };
  hours: number | null;
  status: CertificateStatus;
  praise: string | null;
  praiseBy: PraiseCredit | null;
  reviewNote: string | null;
  code: string | null;
  createdAt: string;
  reviewedAt: string | null;
  reissue: Reissue | null;
};

export type BatchDetail = BatchSummary & { certificates: RecipientRow[] };

const ORDER: Record<CertificateStatus, number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
  revoked: 3,
  cancelled: 4,
};

export function batchState(counts: BatchCounts): BatchState {
  if (counts.pending > 0) return "waiting";
  const kept = counts.approved + counts.revoked;
  if (kept > 0 && counts.rejected > 0) return "partlyApproved";
  if (kept > 0) return "approved";
  if (counts.rejected > 0) return "rejected";
  return "withdrawn";
}

export function summaryOf(batch: BatchSummaryResponse): BatchSummary {
  return {
    id: batch.id,
    source: batch.source,
    eventId: batch.eventId,
    title: batch.title,
    eventDate: batch.eventDate,
    organization: batch.organization,
    createdAt: batch.createdAt,
    counts: batch.counts,
    state: batchState(batch.counts),
  };
}

export function recipientOf(certificate: AdminCertificate): RecipientRow {
  const revoked = certificate.status === "revoked";
  return {
    id: certificate.id,
    batchId: certificate.batchId,
    participationId: certificate.participationId,
    volunteer: {
      id: certificate.volunteer.id,
      displayName: certificate.volunteerName,
      username: certificate.volunteer.username,
    },
    hours: certificate.hours,
    status: certificate.status,
    praise: certificate.praise,
    praiseBy: certificate.praiseBy,
    reviewNote: revoked ? certificate.revokeNote : certificate.reviewNote,
    code: certificate.code,
    createdAt: certificate.createdAt,
    reviewedAt: revoked ? certificate.revokedAt : certificate.reviewedAt,
    reissue: certificate.reissueOf
      ? {
          revokedAt: certificate.reissueOf.revokedAt,
          reason: certificate.reissueOf.note ?? "",
        }
      : null,
  };
}

function praiseFirst(a: RecipientRow, b: RecipientRow): number {
  if (a.status !== "pending") return 0;
  return Number(Boolean(b.praise)) - Number(Boolean(a.praise));
}

export function detailOf(batch: CertificateBatchResponse): BatchDetail {
  return {
    ...summaryOf(batch),
    certificates: batch.certificates
      .map(recipientOf)
      .sort(
        (a, b) =>
          ORDER[a.status] - ORDER[b.status] ||
          praiseFirst(a, b) ||
          a.volunteer.displayName.localeCompare(b.volunteer.displayName),
      ),
  };
}
