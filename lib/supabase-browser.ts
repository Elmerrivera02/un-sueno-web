import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;

export function getSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !publishableKey) return null;
  if (!client) client = createClient(url, publishableKey);
  return client;
}

export type TransmediaVideo = {
  id: string;
  title: string;
  description: string | null;
  video_path: string;
  thumbnail_url: string | null;
  unlock_at: string;
  published: boolean;
  sort_order: number;
  created_at: string;
};
