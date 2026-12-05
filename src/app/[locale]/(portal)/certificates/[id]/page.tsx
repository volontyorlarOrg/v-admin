import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { PraiseDialog } from "@/components/certificates/praise-dialog";
import { StatusBadge, type StatusTone } from "@/components/portal/status-badge";
import { InlineDecision } from "@/components/register/inline-decision";
import { Register } from "@/components/register/register";
import { LoadFailure } from "@/components/states/load-failure";
import { PageHeader } from "@/components/states/page-header";
import { failureOf, isReady } from "@/lib/api/load";
import {
  decideCertificateAction,
  decideCertificateBatchAction,
  revokeCertificateAction,
  savePraiseAction,
} from "@/lib/certificates/actions";
import { loadCertificateBatch } from "@/lib/certificates/data.server";
import {
  certificateDecisionLabels,
  praiseDialogLabels,
} from "@/lib/certificates/labels.server";
import type { BatchState, CertificateStatus } from "@/lib/certificates/review";
import { navHref } from "@/lib/routing/routes";

export const dynamic = "force-dynamic";

const BATCH_TONES: Record<BatchState, StatusTone> = {
  waiting: "waiting",
  approved: "person",
  partlyApproved: "person",
  rejected: "danger",
  withdrawn: "neutral",
};

const PERSON_TONES: Record<CertificateStatus, StatusTone> = {
  pending: "waiting",
  approved: "person",
  rejected: "danger",
  cancelled: "neutral",
  revoked: "danger",
};

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/certificates/[id]">): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "certificates" });
  const loaded = await loadCertificateBatch(id);
  return { title: isReady(loaded) ? loaded.data.title : t("title") };
}

export default async function CertificateBatchPage({
  params,
}: PageProps<"/[locale]/certificates/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const [t, format, decisionLabels, rowLabels, praiseLabels] = await Promise.all([
    getTranslations("certificates"),
    getFormatter(),
    certificateDecisionLabels("batch"),
    certificateDecisionLabels("row"),
    praiseDialogLabels(),
  ]);

  const loaded = await loadCertificateBatch(id);
  if (loaded.state === "missing") notFound();

  const back = { href: navHref("certificates"), label: t("title") };
  const failure = failureOf(loaded);
  if (failure)
    return (
      <>
        <PageHeader back={back} title={t("title")} />
        <LoadFailure failure={failure} />
      </>
    );
  if (!isReady(loaded)) notFound();

  const batch = loaded.data;
  const waiting = batch.counts.pending;
  const waitingPraised = batch.certificates.filter(
    (certificate) => certificate.status === "pending" && certificate.praise,
  ).length;
  const everyone = waiting === batch.counts.total;
  const approveLabel = t(everyone ? "batch.approveAll" : "batch.approveRemaining", {
    count: waiting,
  });
  const rejectLabel = t(everyone ? "batch.rejectAll" : "batch.rejectRemaining", {
    count: waiting,
  });
  const decideAll =
    waiting > 0 ? (
      <InlineDecision
        action={decideCertificateBatchAction}
        hidden={{ batchId: batch.id }}
        subject={batch.title}
        labels={decisionLabels}
        expandClassName="basis-full"
        options={[
          {
            key: "approve",
            label: approveLabel,
            variant: "primary",
            fields: { decision: "approve" },
            success: t("batch.approveAllSuccess", { count: waiting }),
            confirm: {
              prompt: t("batch.approveAllPrompt", {
                count: waiting,
                praised: waitingPraised,
              }),
              submit: approveLabel,
            },
          },
          {
            key: "reject",
            label: rejectLabel,
            variant: "danger-outline",
            fields: { decision: "reject" },
            success: t("batch.rejectAllSuccess"),
            note: {
              name: "note",
              label: t("row.rejectNote"),
              help: t("batch.rejectAllHelp"),
              required: true,
              submit: rejectLabel,
              danger: true,
            },
          },
        ]}
      />
    ) : null;

  return (
    <>
      <PageHeader
        back={back}
        title={batch.title}
        {...(waiting > 0 ? { description: t("batch.description") } : {})}
        meta={
          <>
            <span className="tabular">
              {batch.organization.name} ·{" "}
              {format.dateTime(new Date(`${batch.eventDate}T00:00:00Z`), "date")} ·{" "}
              {t("people", { count: batch.counts.total })} ·{" "}
              <time dateTime={batch.createdAt}>
                {t("sent", {
                  when: format.dateTime(new Date(batch.createdAt), "stamp"),
                })}
              </time>
            </span>
            <StatusBadge label={t(`source.${batch.source}`)} tone="neutral" />
            <StatusBadge
              label={t(`state.${batch.state}`, { count: waiting })}
              tone={BATCH_TONES[batch.state]}
            />
          </>
        }
      />

      <Register
        id="certificate-recipients"
        title={t("batch.recipients")}
        count={batch.counts.total}
        countLabel={t("batch.countLabel")}
        {...(decideAll
          ? { description: t("batch.decideHelp"), toolbar: decideAll }
          : {})}
      >
        <ul className="divide-y divide-border">
          {batch.certificates.map((certificate) => {
            const name = certificate.volunteer.displayName;
            const editable =
              certificate.status === "pending" || certificate.status === "approved";
            return (
              <li
                key={certificate.id}
                className="flex flex-wrap items-start gap-x-6 gap-y-3 px-5 py-4"
              >
                <div className="min-w-0 flex-1 basis-64">
                  <p className="[overflow-wrap:anywhere]">
                    <span className="font-semibold text-ink">{name}</span>
                    <span className="text-sm text-ink-muted">
                      {" "}
                      @{certificate.volunteer.username}
                    </span>
                  </p>
                  {certificate.reissue ? (
                    <p className="mt-1 text-sm leading-relaxed [overflow-wrap:anywhere] text-ink-muted">
                      {certificate.reissue.reason
                        ? t("batch.reissue", {
                            date: format.dateTime(
                              new Date(certificate.reissue.revokedAt),
                              "date",
                            ),
                            reason: certificate.reissue.reason,
                          })
                        : t("batch.reissueAutomatic", {
                            date: format.dateTime(
                              new Date(certificate.reissue.revokedAt),
                              "date",
                            ),
                          })}
                    </p>
                  ) : null}
                  {certificate.hours !== null || certificate.code ? (
                    <p className="tabular mt-1 text-sm text-ink">
                      {certificate.hours !== null
                        ? t("batch.hours", { count: certificate.hours })
                        : null}
                      {certificate.code ? (
                        <span className="text-ink-muted">
                          {certificate.hours !== null ? " · " : null}
                          {t("batch.code", { code: certificate.code })}
                        </span>
                      ) : null}
                    </p>
                  ) : null}
                  {certificate.praise ? (
                    <figure className="mt-2 border-l-2 border-accent pl-3">
                      <blockquote className="text-sm leading-relaxed [overflow-wrap:anywhere] text-ink">
                        {certificate.praise}
                      </blockquote>
                      <figcaption className="mt-1 text-xs font-medium text-accent-ink">
                        {certificate.praiseBy === "administrator"
                          ? t("praise.by.administrator")
                          : t("praise.by.organization", {
                              organization: batch.organization.name,
                            })}
                      </figcaption>
                    </figure>
                  ) : null}
                  {certificate.reviewNote ? (
                    <p className="mt-1 text-sm leading-relaxed [overflow-wrap:anywhere] text-ink-muted">
                      {t("batch.reviewNote", { note: certificate.reviewNote })}
                    </p>
                  ) : certificate.status === "revoked" ? (
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {t("batch.revokedAutomatically")}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {certificate.status === "pending" ? null : (
                    <StatusBadge
                      label={t(`status.${certificate.status}`)}
                      tone={PERSON_TONES[certificate.status]}
                    />
                  )}
                  {editable ? (
                    <PraiseDialog
                      certificateId={certificate.id}
                      subject={name}
                      organization={batch.organization.name}
                      praise={certificate.praise}
                      praiseBy={certificate.praiseBy}
                      action={savePraiseAction}
                      labels={praiseLabels}
                    />
                  ) : null}
                </div>
                {certificate.status === "pending" ? (
                  <InlineDecision
                    action={decideCertificateAction}
                    hidden={{ certificateId: certificate.id }}
                    subject={name}
                    labels={rowLabels}
                    expandClassName="basis-full"
                    options={[
                      {
                        key: "approve",
                        label: t("row.approve"),
                        variant: "primary",
                        fields: { decision: "approve" },
                        success: t("row.approveSuccess", { name }),
                        confirm: {
                          prompt: t("row.approvePrompt", { name }),
                          submit: t("row.approve"),
                        },
                      },
                      {
                        key: "reject",
                        label: t("row.reject"),
                        variant: "danger-outline",
                        fields: { decision: "reject" },
                        success: t("row.rejectSuccess", { name }),
                        note: {
                          name: "note",
                          label: t("row.rejectNote"),
                          help: t("row.rejectHelp"),
                          required: true,
                          submit: t("row.reject"),
                          danger: true,
                        },
                      },
                    ]}
                  />
                ) : null}
                {certificate.status === "approved" ? (
                  <InlineDecision
                    action={revokeCertificateAction}
                    hidden={{ certificateId: certificate.id }}
                    subject={name}
                    labels={rowLabels}
                    expandClassName="basis-full"
                    options={[
                      {
                        key: "revoke",
                        label: t("row.revoke"),
                        variant: "danger-outline",
                        fields: {},
                        success: t("row.revokeSuccess", { name }),
                        note: {
                          name: "note",
                          label: t("row.revokeNote"),
                          help: t("row.revokeHelp"),
                          required: true,
                          submit: t("row.revokeConfirm"),
                          danger: true,
                        },
                      },
                    ]}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      </Register>
    </>
  );
}
