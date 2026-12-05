import "server-only";

import { getTranslations } from "next-intl/server";

import type { PraiseDialogLabels } from "@/components/certificates/praise-dialog";
import type { DecisionLabels } from "@/components/register/inline-decision";
import { errorCatalog } from "@/lib/vacancies/labels.server";

const SHARED_ERRORS = [
  "server",
  "network",
  "timeout",
  "rateLimited",
  "unavailable",
  "forbidden",
  "validationFailed",
  "sessionExpired",
  "awaitingContract",
  "required",
  "tooLong",
] as const;

const CERTIFICATE_ERRORS = [
  "certificateNotFound",
  "certificateNotPending",
  "certificateNotApproved",
  "certificateNotEditable",
  "certificateBatchDecided",
  "certificateNoLongerEligible",
  "certificateBatchPartlyApproved",
] as const;

async function errors() {
  const t = await getTranslations("certificates");
  return {
    ...(await errorCatalog(SHARED_ERRORS)),
    ...Object.fromEntries(CERTIFICATE_ERRORS.map((key) => [key, t(`errors.${key}`)])),
  };
}

export async function certificateDecisionLabels(
  scope: "batch" | "row",
): Promise<DecisionLabels> {
  const [t, decisions, catalog, fallback] = await Promise.all([
    getTranslations("certificates"),
    getTranslations("decisions"),
    errors(),
    getTranslations("errors"),
  ]);
  return {
    group: t(scope === "batch" ? "batch.decision" : "row.decision"),
    cancel: decisions("cancel"),
    pending: decisions("pending"),
    fallbackError: fallback("server"),
    errors: catalog,
  };
}

export async function praiseDialogLabels(): Promise<PraiseDialogLabels> {
  const [t, common, catalog, fallback] = await Promise.all([
    getTranslations("certificates"),
    getTranslations("common"),
    errors(),
    getTranslations("errors"),
  ]);
  return {
    title: t("praise.edit"),
    description: t("praise.description"),
    submit: t("praise.save"),
    pending: common("saving"),
    cancel: common("cancel"),
    close: common("close"),
    success: t("praise.saved"),
    summary: common("fixFields"),
    fallbackError: fallback("server"),
    errors: catalog,
    add: t("praise.add"),
    edit: t("praise.edit"),
    field: t("praise.field"),
    help: t("praise.help"),
    credit: t("praise.credit"),
    team: t("praise.team"),
  };
}
