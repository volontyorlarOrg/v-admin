import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";

import { StatusBadge, type StatusTone } from "@/components/portal/status-badge";
import {
  Register,
  RegisterNote,
  RegisterSearch,
  RegisterTabs,
} from "@/components/register/register";
import { LoadFailure } from "@/components/states/load-failure";
import { PageHeader } from "@/components/states/page-header";
import { Link } from "@/i18n/navigation";
import { failureOf, isReady } from "@/lib/api/load";
import { loadCertificateBatches } from "@/lib/certificates/data.server";
import { CERTIFICATE_VIEWS, type BatchState } from "@/lib/certificates/review";
import { certificateBatchHref, navHref } from "@/lib/routing/routes";
import { hrefWith, readOption, readParam } from "@/lib/routing/search-params";

export const dynamic = "force-dynamic";

const TONES: Record<BatchState, StatusTone> = {
  waiting: "waiting",
  approved: "person",
  partlyApproved: "person",
  rejected: "danger",
  withdrawn: "neutral",
};

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/certificates">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "certificates" });
  return { title: t("title") };
}

export default async function CertificatesPage({
  params,
  searchParams,
}: PageProps<"/[locale]/certificates">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const query = await searchParams;
  const view = readOption(query, "view", CERTIFICATE_VIEWS) ?? "waiting";
  const q = readParam(query, "q");

  const [t, common, format] = await Promise.all([
    getTranslations("certificates"),
    getTranslations("common"),
    getFormatter(),
  ]);

  const loaded = await loadCertificateBatches({ view, q });
  const failure = failureOf(loaded);
  const listPath = navHref("certificates");
  const keep = view === "waiting" ? {} : { view };
  const day = (date: string) =>
    format.dateTime(new Date(`${date.slice(0, 10)}T00:00:00Z`), "date");

  const tabs = CERTIFICATE_VIEWS.map((option) => ({
    key: option,
    label: t(`views.${option}`),
    href: hrefWith(listPath, option === "waiting" ? {} : { view: option }),
    active: option === view,
    ...(option === "waiting" && isReady(loaded) ? { count: loaded.data.waiting } : {}),
  }));

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />

      {failure ? <LoadFailure failure={failure} /> : null}

      {isReady(loaded) ? (
        <Register
          id="certificate-requests"
          title={t(`list.title.${view}`)}
          count={loaded.data.total}
          countLabel={t("list.countLabel")}
          countTone={
            view === "waiting" && loaded.data.total > 0 ? "waiting" : "neutral"
          }
          toolbar={
            <div className="flex w-full flex-col gap-3">
              <RegisterTabs label={t("views.label")} items={tabs} />
              <RegisterSearch
                action={`/${locale}${listPath}`}
                label={t("list.search")}
                submitLabel={common("search")}
                value={q}
                keep={keep}
              />
            </div>
          }
        >
          {loaded.data.items.length === 0 ? (
            <RegisterNote
              title={q ? t("list.empty.noMatches") : t(`list.empty.${view}`)}
              {...(view === "waiting" && !q
                ? { description: t("list.empty.waitingDescription") }
                : {})}
            />
          ) : (
            <ul className="divide-y divide-border">
              {loaded.data.items.map((batch) => (
                <li
                  key={batch.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                      <Link
                        href={certificateBatchHref(batch.id)}
                        className="font-semibold [overflow-wrap:anywhere] text-primary-ink underline-offset-4 hover:underline"
                      >
                        {batch.title}
                      </Link>
                      <StatusBadge label={t(`source.${batch.source}`)} tone="neutral" />
                    </p>
                    <p className="tabular mt-1 text-sm text-ink-muted">
                      {batch.organization.name} · {day(batch.eventDate)} ·{" "}
                      {t("people", { count: batch.counts.total })}
                      {batch.counts.praised > 0 ? (
                        <>
                          {" · "}
                          <span className="text-accent-ink">
                            {t("praised", { count: batch.counts.praised })}
                          </span>
                        </>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex flex-col items-start gap-1.5 sm:items-end">
                    <StatusBadge
                      label={t(`state.${batch.state}`, { count: batch.counts.pending })}
                      tone={TONES[batch.state]}
                    />
                    <time
                      dateTime={batch.createdAt}
                      className="tabular text-xs text-ink-muted"
                    >
                      {t("sent", {
                        when: format.dateTime(new Date(batch.createdAt), "stamp"),
                      })}
                    </time>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Register>
      ) : null}
    </>
  );
}
