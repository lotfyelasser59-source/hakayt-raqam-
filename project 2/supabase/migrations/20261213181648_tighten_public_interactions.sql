/*
# Tighten public interaction permissions

1. Public interaction changes
- Keep anonymous listeners able to add valid comments and likes.
- Remove public update/delete access from comments and likes because the app does not need those actions.

2. Site settings
- Keep the single public settings row readable and editable only by its fixed `main` record.
- Remove public insert access because the initial row is created during setup and the app only updates it.

3. Episode management
- Keep the single-site management flow working while requiring valid episode fields in every public write policy.

4. Security notes
- All changes continue to use RLS and explicit grants.
- The management screen remains protected by the requested password gate in the interface; the public single-site policies allow the browser app to function without account sign-in.
*/

REVOKE UPDATE, DELETE ON public.episode_comments FROM anon, authenticated;
DROP POLICY IF EXISTS "Public can update comments" ON public.episode_comments;
DROP POLICY IF EXISTS "Public can delete comments" ON public.episode_comments;

DROP POLICY IF EXISTS "Public can create comments" ON public.episode_comments;
CREATE POLICY "Public can create comments" ON public.episode_comments
FOR INSERT TO anon, authenticated
WITH CHECK (
  approved = true
  AND char_length(display_name) BETWEEN 2 AND 60
  AND char_length(body) BETWEEN 2 AND 500
  AND EXISTS (SELECT 1 FROM public.episodes WHERE public.episodes.id = episode_comments.episode_id)
);

REVOKE UPDATE, DELETE ON public.episode_likes FROM anon, authenticated;
DROP POLICY IF EXISTS "Public can delete likes" ON public.episode_likes;
DROP POLICY IF EXISTS "Public cannot update likes" ON public.episode_likes;
CREATE POLICY "Public cannot update likes" ON public.episode_likes FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Public can create likes" ON public.episode_likes;
CREATE POLICY "Public can create likes" ON public.episode_likes
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(visitor_id) BETWEEN 8 AND 120
  AND EXISTS (SELECT 1 FROM public.episodes WHERE public.episodes.id = episode_likes.episode_id)
);

REVOKE INSERT, DELETE ON public.site_settings FROM anon, authenticated;
DROP POLICY IF EXISTS "Public can create site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Public cannot delete site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Public can update site settings" ON public.site_settings;
CREATE POLICY "Public can update main site settings" ON public.site_settings
FOR UPDATE TO anon, authenticated
USING (id = 'main')
WITH CHECK (id = 'main');

DROP POLICY IF EXISTS "Public can create episodes" ON public.episodes;
CREATE POLICY "Public can create episodes" ON public.episodes
FOR INSERT TO anon, authenticated
WITH CHECK (
  episode_number > 0
  AND char_length(title) BETWEEN 2 AND 160
  AND char_length(description) <= 1200
);
DROP POLICY IF EXISTS "Public can update episodes" ON public.episodes;
CREATE POLICY "Public can update episodes" ON public.episodes
FOR UPDATE TO anon, authenticated
USING (episode_number > 0)
WITH CHECK (
  episode_number > 0
  AND char_length(title) BETWEEN 2 AND 160
  AND char_length(description) <= 1200
);
DROP POLICY IF EXISTS "Public can delete episodes" ON public.episodes;
CREATE POLICY "Public can delete episodes" ON public.episodes
FOR DELETE TO anon, authenticated
USING (episode_number > 0);