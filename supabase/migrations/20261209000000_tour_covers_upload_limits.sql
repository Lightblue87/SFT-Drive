-- Serverseitige Grenzen für den Bucket tour-covers (CLAUDE.md §13.11).
--
-- Bisher prüfte nur der Browser Dateityp (image/*) und Größe (5 MB). Der Bucket
-- selbst nahm jede Datei an — ein Admin-Konto (oder ein gekapertes) konnte so
-- z. B. "profilbild.jpg.php" oder eine HTML-/SVG-Datei in den öffentlich
-- lesbaren Bucket legen. Supabase Storage setzt allowed_mime_types und
-- file_size_limit beim Upload serverseitig durch.
--
-- SVG ist bewusst nicht erlaubt: SVG kann Skripte enthalten.
-- Die Liste muss mit COVER_IMAGE_TYPES in AdminTourFormPage.tsx und
-- TourRepository.uploadCover (Mac-App, Teilmenge) übereinstimmen.
-- Bereits hochgeladene Dateien bleiben unverändert.

update storage.buckets
set
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
where id = 'tour-covers';
