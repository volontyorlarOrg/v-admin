"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

import { failedResult, type ActionResult } from "@/lib/api/action-result";
import type { FieldErrors } from "@/lib/api/errors";
import { write, writeReturning } from "@/lib/api/gateway.server";
import { PRAISE_CREDITS, type PraiseCredit } from "@/lib/certificates/review";
import { batchDecisionSchema, NOTE_MAX, PRAISE_MAX } from "@/lib/certificates/schemas";

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function noteProblem(note: string): ActionResult | null {
  if (!note) return failedResult("validationFailed", { note: ["required"] });
  if (note.length > NOTE_MAX)
    return failedResult("validationFailed", { note: ["tooLong"] });
  return null;
}

function revalidated(result: ActionResult): ActionResult {
  if (result.status === "ok") revalidatePath("/", "layout");
  return result;
}

export async function decideCertificateBatchAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const batchId = text(formData, "batchId");
  const decision = text(formData, "decision") === "reject" ? "reject" : "approve";
  const note = text(formData, "note");
  if (decision === "reject") {
    const problem = noteProblem(note);
    if (problem) return problem;
  }
  const { result, data } = await writeReturning("decideCertificateBatch", {
    schema: batchDecisionSchema,
    params: { id: batchId },
    body: decision === "reject" ? { decision, note } : { decision },
  });
  revalidated(result);
  if (result.status === "ok" && data && data.skipped > 0) {
    return failedResult("certificateBatchPartlyApproved");
  }
  return result;
}

export async function approveCertificateAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  return revalidated(
    await write("approveCertificate", {
      params: { id: text(formData, "certificateId") },
      body: {},
    }),
  );
}

export async function rejectCertificateAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const note = text(formData, "note");
  const problem = noteProblem(note);
  if (problem) return problem;
  return revalidated(
    await write("rejectCertificate", {
      params: { id: text(formData, "certificateId") },
      body: { note },
    }),
  );
}

export async function revokeCertificateAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const note = text(formData, "note");
  const problem = noteProblem(note);
  if (problem) return problem;
  return revalidated(
    await write("revokeCertificate", {
      params: { id: text(formData, "certificateId") },
      body: { note },
    }),
  );
}

function settled(result: ActionResult, values: Record<string, string>): ActionResult {
  return result.status === "error"
    ? { ...result, values, submissionId: randomUUID() }
    : result;
}

function creditOf(value: string): PraiseCredit | null {
  return PRAISE_CREDITS.find((credit) => credit === value) ?? null;
}

export async function savePraiseAction(
  _previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const id = text(formData, "certificateId");
  const values = {
    praise: text(formData, "praise"),
    praiseBy: text(formData, "praiseBy"),
  };
  const { praise } = values;
  const credit = creditOf(values.praiseBy);
  const problems: FieldErrors = {};
  if (praise.length > PRAISE_MAX) problems.praise = ["tooLong"];
  if (praise && !credit) problems.praiseBy = ["required"];
  if (Object.keys(problems).length > 0) {
    return settled(failedResult("validationFailed", problems), values);
  }
  return settled(
    revalidated(
      await write("certificatePraise", {
        params: { id },
        body: praise && credit ? { praise, praiseBy: credit } : { praise: null },
      }),
    ),
    values,
  );
}

export async function decideCertificateAction(
  previous: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  return text(formData, "decision") === "reject"
    ? rejectCertificateAction(previous, formData)
    : approveCertificateAction(previous, formData);
}
