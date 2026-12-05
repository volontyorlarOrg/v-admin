import { describe, expect, it } from "vitest";

import { batchState, detailOf, recipientOf } from "@/lib/certificates/review";
import type {
  AdminCertificate,
  BatchCounts,
  CertificateBatchResponse,
} from "@/lib/certificates/schemas";

function counts(partial: Partial<BatchCounts>): BatchCounts {
  return {
    total: 0,
    praised: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    revoked: 0,
    ...partial,
  };
}

function certificate(partial: Partial<AdminCertificate>): AdminCertificate {
  return {
    id: "certificate-1",
    batchId: "batch-1",
    participationId: "participation-1",
    status: "pending",
    volunteer: {
      id: "volunteer-1",
      displayName: "Dilnoza",
      username: "dilnoza_k",
      avatarUrl: null,
    },
    volunteerName: "Dilnoza Karimova",
    hours: 4,
    praise: null,
    praiseBy: null,
    reviewNote: null,
    code: null,
    createdAt: "2026-12-01T09:00:00.000Z",
    reviewedAt: null,
    revokedAt: null,
    revokeNote: null,
    reissueOf: null,
    ...partial,
  };
}

describe("the state a request is in", () => {
  it("waits while anyone in it waits", () => {
    expect(batchState(counts({ pending: 1, approved: 3 }))).toBe("waiting");
  });

  it("is partly approved when some were issued and some returned", () => {
    expect(batchState(counts({ approved: 2, rejected: 1 }))).toBe("partlyApproved");
  });

  it("stays approved after a revocation, since the request itself was approved", () => {
    expect(batchState(counts({ revoked: 1 }))).toBe("approved");
  });

  it("is withdrawn when the organisation took everyone back", () => {
    expect(batchState(counts({ cancelled: 2 }))).toBe("withdrawn");
  });
});

describe("a recipient from the API", () => {
  it("shows the name printed on the certificate, not the current display name", () => {
    expect(recipientOf(certificate({})).volunteer.displayName).toBe("Dilnoza Karimova");
  });

  it("reads a revoked certificate's reason and date from the revocation", () => {
    const row = recipientOf(
      certificate({
        status: "revoked",
        reviewNote: null,
        reviewedAt: "2026-11-20T10:00:00.000Z",
        revokedAt: "2026-11-28T11:00:00.000Z",
        revokeNote: "Wrong hours",
      }),
    );
    expect(row.reviewNote).toBe("Wrong hours");
    expect(row.reviewedAt).toBe("2026-11-28T11:00:00.000Z");
  });

  it("marks a re-issue with the earlier revocation's date and reason", () => {
    expect(
      recipientOf(
        certificate({
          reissueOf: { revokedAt: "2026-11-28T11:00:00.000Z", note: "Wrong hours" },
        }),
      ).reissue,
    ).toEqual({ revokedAt: "2026-11-28T11:00:00.000Z", reason: "Wrong hours" });
  });
});

describe("recipients on a request", () => {
  it("puts waiting people with praise first, since praise is what a reviewer must read", () => {
    const batch: CertificateBatchResponse = {
      id: "batch-1",
      title: "Park clean-up",
      eventDate: "2026-11-14",
      source: "vacancy",
      eventId: "event-1",
      organization: { id: "organization-1", name: "Yoshlar kutubxonasi" },
      counts: counts({ total: 4, praised: 1, pending: 2, approved: 1, rejected: 1 }),
      createdAt: "2026-12-01T09:00:00.000Z",
      certificates: [
        certificate({ id: "rejected", status: "rejected", volunteerName: "Aziz" }),
        certificate({ id: "approved", status: "approved", volunteerName: "Bobur" }),
        certificate({ id: "plain", volunteerName: "Akmal" }),
        certificate({
          id: "praised",
          volunteerName: "Zarina",
          praise: "Stayed late",
          praiseBy: "organization",
        }),
      ],
    };
    const detail = detailOf(batch);
    expect(detail.state).toBe("waiting");
    expect(detail.certificates.map((row) => row.id)).toEqual([
      "praised",
      "plain",
      "approved",
      "rejected",
    ]);
  });
});
