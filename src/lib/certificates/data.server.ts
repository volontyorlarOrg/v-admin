import "server-only";

import { read } from "@/lib/api/gateway.server";
import { mapLoaded, type Loaded } from "@/lib/api/load";
import {
  detailOf,
  summaryOf,
  type BatchDetail,
  type BatchSummary,
  type CertificateView,
} from "@/lib/certificates/review";
import {
  certificateBatchPageSchema,
  certificateBatchSchema,
} from "@/lib/certificates/schemas";

const BATCH_PAGE_SIZE = 100;

export type BatchList = { items: BatchSummary[]; total: number; waiting: number };

export async function loadCertificateBatches({
  view,
  q,
}: {
  view: CertificateView;
  q: string | undefined;
}): Promise<Loaded<BatchList>> {
  const page = await read("certificateBatches", {
    schema: certificateBatchPageSchema,
    query: { view, q: q?.trim() || undefined, page: 1, pageSize: BATCH_PAGE_SIZE },
  });
  return mapLoaded(page, (data) => ({
    items: data.items.map(summaryOf),
    total: data.total,
    waiting: data.waiting,
  }));
}

export async function loadCertificateBatch(id: string): Promise<Loaded<BatchDetail>> {
  const batch = await read("certificateBatch", {
    schema: certificateBatchSchema,
    params: { id },
  });
  return mapLoaded(batch, detailOf);
}
