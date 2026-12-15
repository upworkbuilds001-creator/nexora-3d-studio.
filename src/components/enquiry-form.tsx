"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { budgetOptions, enquirySchema, type EnquiryInput } from "@/lib/validation";
interface Props {
  serviceTitles: string[];
  defaultService?: string;
  defaultDescription?: string;
}

type Status =
  | { kind: "idle" }
  | { kind: "success"; reference: string; message: string }
  | { kind: "error"; message: string };

const fieldClass =
  "mt-2 w-full rounded-lg border border-line bg-charcoal px-4 py-3 text-white placeholder:text-mist/60 focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/30 aria-[invalid=true]:border-red-400";

export function EnquiryForm({ serviceTitles, defaultService, defaultDescription }: Props) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      email: "",
      service: defaultService ?? "",
      budget: "" as EnquiryInput["budget"],
      deadline: "",
      description: defaultDescription ?? "",
      website: "",
    },
  });

  async function onSubmit(values: EnquiryInput) {
    setStatus({ kind: "idle" });
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data?.errors) {
          for (const [field, message] of Object.entries(data.errors as Record<string, string>)) {
            setError(field as keyof EnquiryInput, { type: "server", message });
          }
        }
        setStatus({ kind: "error", message: data?.message ?? "Something went wrong. Please try again." });
        return;
      }

      setStatus({ kind: "success", reference: data.reference, message: data.message });
      reset();
    } catch {
      setStatus({ kind: "error", message: "Network error. Please check your connection and try again." });
    }
  }

  if (status.kind === "success") {
    return (
      <div role="status" className="glow-border rounded-2xl bg-charcoal p-8 text-center">
        <CheckCircle2 className="mx-auto text-violet" size={48} aria-hidden="true" />
        <h2 className="mt-4 font-display text-2xl font-bold">Enquiry received</h2>
        <p className="mt-3 text-mist">{status.message}</p>
        <p className="mt-4 text-sm text-mist">
          Reference: <span className="font-mono text-white">{status.reference}</span>
        </p>
        <button
          type="button"
          onClick={() => setStatus({ kind: "idle" })}
          className="mt-6 rounded-full border border-line px-5 py-2 text-sm hover:border-violet"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="relative space-y-6" aria-label="Project enquiry form">
      {status.kind === "error" && (
        <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {status.message}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-medium">Full name</label>
          <input id="name" autoComplete="name" className={fieldClass} aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined} {...register("name")} />
          {errors.name && <p id="name-error" className="mt-2 text-sm text-red-300">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="email" className="text-sm font-medium">Email address</label>
          <input id="email" type="email" autoComplete="email" className={fieldClass} aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} />
          {errors.email && <p id="email-error" className="mt-2 text-sm text-red-300">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="service" className="text-sm font-medium">Service required</label>
          <select id="service" className={fieldClass} aria-invalid={!!errors.service}
            aria-describedby={errors.service ? "service-error" : undefined} {...register("service")}>
            <option value="">Choose a service</option>
            {serviceTitles.map((title) => (
              <option key={title} value={title}>{title}</option>
            ))}
          </select>
          {errors.service && <p id="service-error" className="mt-2 text-sm text-red-300">{errors.service.message}</p>}
        </div>

        <div>
          <label htmlFor="budget" className="text-sm font-medium">Project budget</label>
          <select id="budget" className={fieldClass} aria-invalid={!!errors.budget}
            aria-describedby={errors.budget ? "budget-error" : undefined} {...register("budget")}>
            <option value="">Choose a range</option>
            {budgetOptions.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          {errors.budget && <p id="budget-error" className="mt-2 text-sm text-red-300">{errors.budget.message}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="deadline" className="text-sm font-medium">Preferred deadline <span className="text-mist">(optional)</span></label>
          <input id="deadline" type="text" placeholder="For example: end of April 2027" className={fieldClass} {...register("deadline")} />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="text-sm font-medium">Project description</label>
          <textarea id="description" rows={6} className={fieldClass} aria-invalid={!!errors.description}
            aria-describedby={errors.description ? "description-error" : undefined}
            placeholder="Tell us about the goal, audience, style and what success looks like." {...register("description")} />
          {errors.description && <p id="description-error" className="mt-2 text-sm text-red-300">{errors.description.message}</p>}
        </div>
      </div>

      {/* Honeypot: hidden from people and assistive tech, filled only by bots. */}
      <div className="absolute left-[-9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-deep to-violet px-8 py-3.5 font-semibold shadow-lg shadow-violet/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {isSubmitting && <Loader2 className="animate-spin" size={18} aria-hidden="true" />}
        {isSubmitting ? "Sending..." : "Submit enquiry"}
      </button>
    </form>
  );
}
