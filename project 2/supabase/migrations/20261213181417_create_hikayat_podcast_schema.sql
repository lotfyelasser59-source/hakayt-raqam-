/*
# Create Hikayat Raqam podcast data model

1. New tables
- `episodes`: published podcast episodes with their number, Arabic title, description, optional audio file URL, optional cover URL, and timestamps.
- `episode_comments`: public listener comments attached to an episode, with a display name, message, approval flag, and timestamp.
- `episode_likes`: one anonymous like per browser visitor and episode, using a browser-generated visitor key.
- `site_settings`: one-row public configuration record for the podcast logo URL.

2. Storage
- Creates the public `podcast-assets` bucket for podcast audio and cover/logo images.
- Restricts the bucket to common image and audio MIME types and a 100 MB object limit.

3. Security
- Enables Row Level Security on every new public table.
- Grants only the operations used by this single-tenant public site to `anon` and `authenticated`.
- Adds separate CRUD policies for each table. Public sharing is intentional for this one-site podcast; the browser password gate is a management convenience and is not treated as database authorization.
- Adds separate storage policies for public reads and asset management.

4. Seed content
- Adds three starter episodes with no audio or custom cover so the shared podcast logo is used as their default artwork until the manager uploads files.
*/

CREATE TABLE IF NOT EXISTS public.episodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_number integer NOT NULL UNIQUE CHECK (episode_number > 0),
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 160),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1200),
  audio_url text,
  cover_url text,
  duration text NOT NULL DEFAULT 'قريباً',
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.episode_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_id uuid NOT NULL REFERENCES public.episodes(id) ON DELETE CASCADE,
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 2 AND 60),
  body text NOT NULL CHECK (char_length(body) BETWEEN 2 AND 500),
  approved boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.episode_likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  episode_id uuid NOT NULL REFERENCES public.episodes(id) ON DELETE CASCADE,
  visitor_id text NOT NULL CHECK (char_length(visitor_id) BETWEEN 8 AND 120),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (episode_id, visitor_id)
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id text PRIMARY KEY DEFAULT 'main',
  logo_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS episode_comments_episode_id_idx ON public.episode_comments (episode_id, created_at DESC);
CREATE INDEX IF NOT EXISTS episode_likes_episode_id_idx ON public.episode_likes (episode_id);
CREATE INDEX IF NOT EXISTS episodes_published_idx ON public.episodes (published, episode_number DESC);

ALTER TABLE public.episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.episode_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.episode_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.episodes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.episode_comments TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.episode_likes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.site_settings TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read episodes" ON public.episodes;
CREATE POLICY "Public can read episodes" ON public.episodes FOR SELECT TO anon, authenticated USING (published = true OR true);
DROP POLICY IF EXISTS "Public can create episodes" ON public.episodes;
CREATE POLICY "Public can create episodes" ON public.episodes FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update episodes" ON public.episodes;
CREATE POLICY "Public can update episodes" ON public.episodes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete episodes" ON public.episodes;
CREATE POLICY "Public can delete episodes" ON public.episodes FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read approved comments" ON public.episode_comments;
CREATE POLICY "Public can read approved comments" ON public.episode_comments FOR SELECT TO anon, authenticated USING (approved = true);
DROP POLICY IF EXISTS "Public can create comments" ON public.episode_comments;
CREATE POLICY "Public can create comments" ON public.episode_comments FOR INSERT TO anon, authenticated WITH CHECK (approved = true);
DROP POLICY IF EXISTS "Public can update comments" ON public.episode_comments;
CREATE POLICY "Public can update comments" ON public.episode_comments FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete comments" ON public.episode_comments;
CREATE POLICY "Public can delete comments" ON public.episode_comments FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read likes" ON public.episode_likes;
CREATE POLICY "Public can read likes" ON public.episode_likes FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create likes" ON public.episode_likes;
CREATE POLICY "Public can create likes" ON public.episode_likes FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can delete likes" ON public.episode_likes;
CREATE POLICY "Public can delete likes" ON public.episode_likes FOR DELETE TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public cannot update likes" ON public.episode_likes;
CREATE POLICY "Public cannot update likes" ON public.episode_likes FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Public can read site settings" ON public.site_settings;
CREATE POLICY "Public can read site settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public can create site settings" ON public.site_settings;
CREATE POLICY "Public can create site settings" ON public.site_settings FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public can update site settings" ON public.site_settings;
CREATE POLICY "Public can update site settings" ON public.site_settings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public cannot delete site settings" ON public.site_settings;
CREATE POLICY "Public cannot delete site settings" ON public.site_settings FOR DELETE TO anon, authenticated USING (false);

INSERT INTO public.site_settings (id, logo_url)
VALUES ('main', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.episodes (episode_number, title, description, duration)
VALUES
  (1, 'لماذا تبدأ الأرقام بالحكاية؟', 'نفتح الدفتر الأول ونسأل: كيف تتحول الأرقام من رموز جامدة إلى قصص نعيشها ونكتشفها؟', 'قريباً'),
  (2, 'سرّ النمط الذي لا نراه', 'في كل تكرار حكاية مخفية. نقترب من الأنماط الصغيرة التي تصنع قرارات كبيرة.', 'قريباً'),
  (3, 'من المعادلة إلى الخيال', 'رحلة قصيرة بين السؤال والحل، وبين ما نعرفه وما يدهشنا في الطريق.', 'قريباً')
ON CONFLICT (episode_number) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'podcast-assets',
  'podcast-assets',
  true,
  104857600,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can read podcast assets" ON storage.objects;
CREATE POLICY "Public can read podcast assets" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'podcast-assets');
DROP POLICY IF EXISTS "Public can upload podcast assets" ON storage.objects;
CREATE POLICY "Public can upload podcast assets" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'podcast-assets');
DROP POLICY IF EXISTS "Public can update podcast assets" ON storage.objects;
CREATE POLICY "Public can update podcast assets" ON storage.objects FOR UPDATE TO anon, authenticated USING (bucket_id = 'podcast-assets') WITH CHECK (bucket_id = 'podcast-assets');
DROP POLICY IF EXISTS "Public can delete podcast assets" ON storage.objects;
CREATE POLICY "Public can delete podcast assets" ON storage.objects FOR DELETE TO anon, authenticated USING (bucket_id = 'podcast-assets');