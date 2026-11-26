import { createClient, SupabaseClient } from '@supabase/supabase-js';

const BUCKET = 'gift-images';


export function supabaseEnabled() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function client(): SupabaseClient {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function uploadPublicImage(filename: string, body: Buffer, contentType: string) {
  const supabase = client();
  const { error } = await supabase.storage.from(BUCKET).upload(filename, body, {
    upsert: true,
    contentType,
  });
  if (error) {
    throw new Error(error.message);
  }
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(filename);
  return data.publicUrl;
}

export async function removePublicImage(publicUrl: string | null) {
  if (!publicUrl || !supabaseEnabled()) return;
  const marker = `/${BUCKET}/`;
  const index = publicUrl.indexOf(marker);
  if (index === -1) return;
  const filename = decodeURIComponent(publicUrl.slice(index + marker.length));
  const { error } = await client().storage.from(BUCKET).remove([filename]);
  if (error) {
    console.error('Remove gift image error:', error.message);
  }
}
