"use client";

import { useEffect, useRef, useState } from "react";

import type { FormField, FormSchema } from "@/lib/types";

type Errors = Record<string, string[]>;

function getCookie(name: string) {
  return document.cookie.split("; ").find((c) => c.startsWith(name + "="))?.split("=")[1] ?? "";
}

/**
 * Renders a Django form described by GET /api/forms/<key> and posts it back.
 * Runs in the browser (through the same-origin /api proxy) so the session-bound
 * captcha and the CSRF cookie belong to the visitor.
 */
export default function DynamicForm({ formKey, initial = {} }: { formKey: string; initial?: Record<string, string> }) {
  const [schema, setSchema] = useState<FormSchema | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [captcha, setCaptcha] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [message, setMessage] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const qs = new URLSearchParams(initial).toString();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await fetch("/api/csrf", { credentials: "same-origin" });
        const res = await fetch(`/api/forms/${formKey}${qs ? `?${qs}` : ""}`, { credentials: "same-origin", cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const data: FormSchema = await res.json();
        if (!cancelled) {
          setSchema(data);
          setCaptcha(data.captcha);
        }
      } catch {
        if (!cancelled) setLoadError(true);
      }
    })();
    return () => { cancelled = true; };
  }, [formKey, qs]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setErrors({});
    setMessage("");
    try {
      const res = await fetch(`/api/forms/${formKey}`, {
        method: "POST",
        body: new FormData(e.currentTarget),
        credentials: "same-origin",
        headers: { "X-CSRFToken": decodeURIComponent(getCookie("csrftoken")) },
      });
      const data = await res.json().catch(() => ({}));
      if (data.captcha) setCaptcha(data.captcha);
      if (res.ok && data.ok) {
        formRef.current?.reset();
        setStatus("done");
        setMessage(data.message);
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        setStatus("idle");
        setErrors(data.errors || { __all__: [res.status === 403 ? "Your session expired. Please reload the page and try again." : "Something went wrong. Please try again."] });
        const first = Object.keys(data.errors || {})[0];
        formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      }
    } catch {
      setStatus("idle");
      setErrors({ __all__: ["Could not reach the server. Please check your connection and try again."] });
    }
  }

  if (loadError) return <p className="card border-red-200 bg-red-50 p-6 text-red-700">The form could not be loaded. Please try again later.</p>;
  if (!schema) return <div className="card h-72 animate-pulse bg-ink-50" aria-label="Loading form" />;

  const byName = Object.fromEntries(schema.fields.map((f) => [f.name, f]));
  const field = (name: string, opts?: { compact?: boolean }) =>
    byName[name] ? <Field key={name} f={byName[name]} errors={errors[name]} compact={opts?.compact} /> : null;

  let body: React.ReactNode;
  if (schema.survey) {
    const sv = schema.survey;
    const used = new Set([...sv.contact, ...sv.weights, ...sv.sections.flatMap((s) => [s.comment, ...s.rows.flatMap((r) => r.fields)])]);
    const extras = schema.fields.filter((f) => !used.has(f.name) && f.type !== "hidden");
    body = (
      <>
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-3 font-display text-lg font-semibold text-ink-900">Your details</legend>
          {sv.contact.map((n) => field(n))}
        </fieldset>
        {extras.filter((f) => f.name === "other_suppliers").map((f) => field(f.name))}
        <fieldset className="rounded-2xl border border-gold-100 bg-gold-50/60 p-5">
          <legend className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-gold-700 ring-1 ring-gold-100">Importance of each factor (weights must total 100)</legend>
          <div className="grid gap-3 sm:grid-cols-4">{sv.weights.map((n) => field(n))}</div>
        </fieldset>
        <p className="text-sm text-ink-500">Rate each producer from <b>1 (poor)</b> to <b>5 (excellent)</b>. Leave blank if not applicable.</p>
        {sv.sections.map((sec) => (
          <fieldset key={sec.heading} className="overflow-x-auto">
            <legend className="mb-3 font-display font-semibold text-ink-900">{sec.heading}</legend>
            <table className="w-full min-w-[640px] overflow-hidden rounded-xl text-sm ring-1 ring-ink-100">
              <thead>
                <tr className="bg-ink-900 text-white">
                  <th className="p-2 text-left font-medium">Attribute</th>
                  {sv.producers.map((p) => <th key={p} className="p-2 text-center text-xs font-medium">{p}</th>)}
                </tr>
              </thead>
              <tbody>
                {sec.rows.map((row) => (
                  <tr key={row.label} className="odd:bg-white even:bg-ink-50">
                    <td className="p-2">{row.label}</td>
                    {row.fields.map((n, i) => (
                      <td key={n} className="p-1 text-center">
                        <select name={n} aria-label={`${row.label} – ${sv.producers[i]}`} defaultValue=""
                                className={`form-input w-16 px-1 py-1 ${errors[n] ? "border-red-500" : ""}`}>
                          <option value="">–</option>
                          {[1, 2, 3, 4, 5].map((v) => <option key={v} value={v}>{v}</option>)}
                        </select>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-2">{field(sec.comment)}</div>
          </fieldset>
        ))}
        {extras.filter((f) => f.name !== "other_suppliers").map((f) => field(f.name))}
      </>
    );
  } else {
    const left = schema.fields.filter((f) => f.column !== "right");
    const right = schema.fields.filter((f) => f.column === "right");
    body = right.length ? (
      <div className="grid gap-x-8 gap-y-4 md:grid-cols-2">
        <div className="space-y-4">{left.map((f) => field(f.name))}</div>
        <div className="space-y-4">{right.map((f) => field(f.name))}</div>
      </div>
    ) : (
      <div className="grid gap-4 md:grid-cols-2">{left.map((f) => field(f.name))}</div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate={false} encType={schema.multipart ? "multipart/form-data" : undefined}
          className="card relative space-y-6 p-6 sm:p-10">
      {status === "done" && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-medium text-emerald-800">{message}</div>
      )}
      {errors.__all__ && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{errors.__all__.join(" ")}</div>
      )}
      {Object.keys(errors).some((k) => k !== "__all__") && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">Please correct the highlighted fields.</div>
      )}

      {body}

      {/* honeypot: hidden from people, filled in by bots */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Leave empty <input type="text" name="website_url" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="flex flex-wrap items-end gap-4 border-t border-ink-100 pt-6">
        <div>
          <label htmlFor={`${formKey}-captcha`} className="mb-1 block text-sm font-medium">
            Security check: <span className="font-semibold text-gold-700">{captcha}</span> <span className="text-red-500">*</span>
          </label>
          <input id={`${formKey}-captcha`} name="captcha" required inputMode="numeric" maxLength={4} autoComplete="off"
                 className={`form-input w-28 ${errors.captcha ? "border-red-500" : ""}`} aria-invalid={!!errors.captcha} />
          {errors.captcha && <p className="mt-1 text-xs text-red-600">{errors.captcha.join(" ")}</p>}
        </div>
        <button type="submit" disabled={status === "sending"}
                className="btn-gold px-8 py-3">
          {status === "sending" ? "Sending…" : "Submit"}
        </button>
      </div>
    </form>
  );
}

function Field({ f, errors, compact }: { f: FormField; errors?: string[]; compact?: boolean }) {
  const id = `f-${f.name}`;
  const invalid = !!errors?.length;
  const common = {
    id, name: f.name, required: f.required, defaultValue: f.initial ?? "",
    "aria-invalid": invalid, "aria-describedby": invalid ? `${id}-err` : undefined,
    className: `form-input ${invalid ? "border-red-500" : ""}`,
  };
  if (f.type === "hidden") return <input type="hidden" name={f.name} defaultValue={f.initial ?? ""} />;

  let control: React.ReactNode;
  if (f.type === "textarea") control = <textarea rows={compact ? 2 : 4} {...common} />;
  else if (f.type === "select")
    control = (
      <select {...common}>
        {(f.choices ?? []).map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
      </select>
    );
  else if (f.type === "file")
    control = (
      <input type="file" id={id} name={f.name} required={f.required} accept=".pdf,.doc,.docx,.rtf,.txt"
             className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-gold-50 file:px-4 file:py-2 file:font-semibold file:text-gold-700 rounded-xl border border-dashed border-ink-200 bg-ink-50/50 p-2" />
    );
  else control = <input type={f.type} min={f.min} max={f.max} {...common} />;

  return (
    <div className={f.type === "textarea" && !compact ? "md:col-span-2" : ""}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-700">
        {f.label} {f.required && <span className="text-red-500">*</span>}
      </label>
      {control}
      {f.type === "file" && <p className="mt-1 text-xs text-ink-400">PDF or Word, up to 5 MB.</p>}
      {invalid && <p id={`${id}-err`} className="mt-1 text-xs text-red-600">{errors!.join(" ")}</p>}
    </div>
  );
}
