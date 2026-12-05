"use client";

import { PencilLine } from "lucide-react";

import { FormDialog, type FormDialogLabels } from "@/components/forms/form-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/api/action-result";
import { PRAISE_CREDITS, type PraiseCredit } from "@/lib/certificates/review";
import { PRAISE_MAX } from "@/lib/certificates/schemas";

export type PraiseDialogLabels = FormDialogLabels & {
  add: string;
  edit: string;
  field: string;
  help: string;
  credit: string;
  team: string;
};

function typedValues(result: ActionResult): Record<string, string> {
  return result.status === "error" ? (result.values ?? {}) : {};
}

function attemptKey(result: ActionResult): string {
  return result.status === "error" ? (result.submissionId ?? "error") : "idle";
}

export function PraiseDialog({
  certificateId,
  subject,
  organization,
  praise,
  praiseBy,
  action,
  labels,
}: {
  certificateId: string;
  subject: string;
  organization: string;
  praise: string | null;
  praiseBy: PraiseCredit | null;
  action: (previous: ActionResult, formData: FormData) => Promise<ActionResult>;
  labels: PraiseDialogLabels;
}) {
  const fieldId = `praise-${certificateId}`;
  const creditId = (credit: PraiseCredit) => `${fieldId}-by-${credit}`;
  const trigger = praise ? labels.edit : labels.add;
  const current: PraiseCredit = praise ? (praiseBy ?? "organization") : "administrator";

  return (
    <FormDialog
      action={action}
      fields={{ certificateId }}
      fieldLabels={{ praise: labels.field, praiseBy: labels.credit }}
      idFor={(name) => (name === "praiseBy" ? creditId(current) : fieldId)}
      labels={{ ...labels, title: `${trigger} — ${subject}` }}
      trigger={
        <Button type="button" variant="ghost" size="row">
          <PencilLine aria-hidden="true" />
          {trigger}
          <span className="sr-only"> — {subject}</span>
        </Button>
      }
    >
      {({ error, result }) => {
        const typed = typedValues(result);
        const chosen = typed.praiseBy ?? current;
        const creditError = error("praiseBy");
        return (
          <div key={attemptKey(result)} className="flex flex-col gap-5">
            <Field invalid={Boolean(error("praise"))}>
              <FieldLabel htmlFor={fieldId}>{labels.field}</FieldLabel>
              <Textarea
                id={fieldId}
                name="praise"
                rows={4}
                maxLength={PRAISE_MAX}
                defaultValue={typed.praise ?? praise ?? ""}
                aria-describedby={`${fieldId}-help`}
                aria-invalid={Boolean(error("praise")) || undefined}
              />
              <FieldDescription id={`${fieldId}-help`}>{labels.help}</FieldDescription>
              <FieldError id={`${fieldId}-error`}>{error("praise")}</FieldError>
            </Field>
            <fieldset
              aria-describedby={creditError ? `${fieldId}-by-error` : undefined}
            >
              <legend className="mb-2 text-sm font-semibold text-ink">
                {labels.credit}
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {PRAISE_CREDITS.map((credit) => (
                  <label
                    key={credit}
                    className="flex min-h-10 cursor-pointer items-center justify-center rounded-md border border-border bg-surface px-3 py-2 text-center text-sm font-semibold [overflow-wrap:anywhere] text-ink-muted transition-colors hover:border-primary-ink has-checked:border-primary-ink has-checked:bg-surface-soft has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary-ink"
                  >
                    <input
                      id={creditId(credit)}
                      type="radio"
                      name="praiseBy"
                      value={credit}
                      defaultChecked={chosen === credit}
                      className="sr-only"
                    />
                    {credit === "organization" ? organization : labels.team}
                  </label>
                ))}
              </div>
              <FieldError id={`${fieldId}-by-error`} className="mt-2">
                {creditError}
              </FieldError>
            </fieldset>
          </div>
        );
      }}
    </FormDialog>
  );
}
