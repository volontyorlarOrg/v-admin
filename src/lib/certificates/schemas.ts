import { z } from "zod";

export const PRAISE_MAX = 500;

export const NOTE_MAX = 500;

const statusSchema = z.enum([
  "pending",
  "approved",
  "rejected",
  "cancelled",
  "revoked",
]);

const sourceSchema = z.enum(["vacancy", "pastEvent"]);

const praiseCreditSchema = z.enum(["organization", "administrator"]);

const countsSchema = z.object({
  total: z.number().int().nonnegative(),
  praised: z.number().int().nonnegative(),
  pending: z.number().int().nonnegative(),
  approved: z.number().int().nonnegative(),
  rejected: z.number().int().nonnegative(),
  cancelled: z.number().int().nonnegative(),
  revoked: z.number().int().nonnegative(),
});

const batchSummarySchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  eventDate: z.string().min(1),
  source: sourceSchema,
  eventId: z.string().min(1),
  organization: z.object({ id: z.string().min(1), name: z.string() }),
  counts: countsSchema,
  createdAt: z.string().min(1),
});

export const adminCertificateSchema = z.object({
  id: z.string().min(1),
  batchId: z.string().min(1),
  participationId: z.string().min(1),
  status: statusSchema,
  volunteer: z.object({
    id: z.string().min(1),
    displayName: z.string().nullable(),
    username: z.string(),
    avatarUrl: z.string().nullable(),
  }),
  volunteerName: z.string(),
  hours: z.number().nullable(),
  praise: z.string().nullable(),
  praiseBy: praiseCreditSchema.nullable(),
  reviewNote: z.string().nullable(),
  code: z.string().nullable(),
  createdAt: z.string().min(1),
  reviewedAt: z.string().nullable(),
  revokedAt: z.string().nullable(),
  revokeNote: z.string().nullable(),
  reissueOf: z
    .object({ revokedAt: z.string().min(1), note: z.string().nullable() })
    .nullable(),
});

export const certificateBatchPageSchema = z.object({
  items: z.array(batchSummarySchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  total: z.number().int().nonnegative(),
  waiting: z.number().int().nonnegative(),
});

export const batchDecisionSchema = z.object({
  approved: z.number().int().nonnegative(),
  rejected: z.number().int().nonnegative(),
  skipped: z.number().int().nonnegative(),
});

export const certificateBatchSchema = batchSummarySchema.extend({
  certificates: z.array(adminCertificateSchema),
});

export type CertificateStatus = z.infer<typeof statusSchema>;
export type CertificateSource = z.infer<typeof sourceSchema>;
export type BatchCounts = z.infer<typeof countsSchema>;
export type BatchSummaryResponse = z.infer<typeof batchSummarySchema>;
export type AdminCertificate = z.infer<typeof adminCertificateSchema>;
export type CertificateBatchResponse = z.infer<typeof certificateBatchSchema>;
