import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL =
  "https://qcczeluesgniqwomkjyz.supabase.co";

const SUPABASE_ANON_KEY =
  "sb_publishable_pbhFomKbKxGDkjjr-h1tTg_TGFj80Jj";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);