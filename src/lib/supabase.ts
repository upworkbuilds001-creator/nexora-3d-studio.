import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Supabase clients for server code only. Never import this file from a client component.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function isDatabaseConfigured(): boolean {
  return Boolean(url && anonKey);
}

export function isEnquiryStoreConfigured(): boolean {
  return Boolean(url && serviceKey);
}

// Cache reads for five minutes so public pages stay fast without showing stale work for long.
const cachedFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, next: { revalidate: 300 } } as RequestInit);

let publicClient: SupabaseClient | null = null;

// Anonymous client. Row Level Security limits it to published content.
export function getPublicClient(): SupabaseClient | null {
  if (!isDatabaseConfigured()) return null;
  if (!publicClient) {
    publicClient = createClient(url!, anonKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: cachedFetch },
    });
  }
  return publicClient;
}

// Service role client. Bypasses Row Level Security, so use it only for trusted server writes.
let serviceClient: SupabaseClient | null = null;

export function getServiceClient(): SupabaseClient | null {
  if (!isEnquiryStoreConfigured()) return null;
  if (!serviceClient) {
    serviceClient = createClient(url!, serviceKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return serviceClient;
}

// Public URL for a file in a public bucket. Accepts a storage path or an existing absolute URL.
export function publicMediaUrl(path: string | null | undefined, bucket = "project-media"): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) return path;
  if (!url) return null;
  return `${url}/storage/v1/object/public/${bucket}/${path}`;
}
