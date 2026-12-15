import { createHmac, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getServices } from "@/lib/content";
import { getServiceClient } from "@/lib/supabase";
import { enquirySchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Simple in-memory rate limit: 5 submissions per IP per 10 minutes.
// Each server instance keeps its own count. For multiple instances, move this to
// a shared store such as Upstash Redis.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

// Store a keyed hash of the IP, never the address itself.
function hashIp(ip: string): string | null {
  const secret = process.env.ENQUIRY_HASH_SECRET;
  if (!secret) return null;
  return createHmac("sha256", secret).update(ip).digest("hex");
}

// NX- followed by 8 uppercase hex characters. Matches the database check constraint.
function newReference(): string {
  return `NX-${randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

function jsonError(message: string, status: number, errors?: Record<string, string>) {
  return NextResponse.json({ ok: false, message, ...(errors ? { errors } : {}) }, { status });
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (isRateLimited(ip)) {
    return jsonError("Too many submissions. Please try again in a few minutes.", 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request.", 400);
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const errors = Object.fromEntries(
      parsed.error.issues.map((issue) => [String(issue.path[0] ?? "form"), issue.message]),
    );
    return jsonError("Please check the highlighted fields.", 422, errors);
  }

  // Honeypot filled: pretend success so bots do not learn they were caught.
  if (parsed.data.website) {
    return NextResponse.json({ ok: true, reference: "NX-0000" });
  }

  const data = parsed.data;

  // The service must be one we actually offer, from the live list.
  const services = await getServices();
  const service = services.find((s) => s.title === data.service);
  if (!service) {
    return jsonError("Please check the highlighted fields.", 422, {
      service: "Please choose a service from the list.",
    });
  }

  const reference = newReference();
  const client = getServiceClient();

  if (!client) {
    // No database configured (for example, local preview). Validate and acknowledge only.
    console.warn("[enquiries] Supabase service key not set. Enquiry validated but not stored.");
    return NextResponse.json({
      ok: true,
      reference,
      stored: false,
      message: "Thanks. Your enquiry has been received. We will reply within two working days.",
    });
  }

  const { data: serviceRow, error: serviceError } = await client
    .from("services")
    .select("id")
    .eq("slug", service.slug)
    .maybeSingle();
  if (serviceError) {
    console.error("[enquiries] service lookup failed:", serviceError.message);
    return jsonError("We could not save your enquiry. Please try again shortly.", 500);
  }

  const { error } = await client.from("enquiries").insert({
    reference,
    service_id: serviceRow?.id ?? null,
    service_title: service.title,
    name: data.name,
    email: data.email,
    budget: data.budget,
    deadline: data.deadline ?? "",
    description: data.description,
    ip_hash: hashIp(ip),
    user_agent: (request.headers.get("user-agent") ?? "").slice(0, 300) || null,
  });

  if (error) {
    console.error("[enquiries] insert failed:", error.message);
    return jsonError("We could not save your enquiry. Please try again shortly.", 500);
  }

  return NextResponse.json({
    ok: true,
    reference,
    stored: true,
    message: "Thanks. Your enquiry has been received. We will reply within two working days.",
  });
}
