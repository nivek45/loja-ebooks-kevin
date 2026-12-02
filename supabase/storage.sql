-- Run in the Supabase SQL Editor as project owner.
-- Never add a public read policy to this bucket.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('ebooks-private', 'ebooks-private', false, 4194304,
  ARRAY['application/pdf','image/png','image/jpeg'])
ON CONFLICT (id) DO UPDATE SET public=false, file_size_limit=4194304,
  allowed_mime_types=EXCLUDED.allowed_mime_types;
