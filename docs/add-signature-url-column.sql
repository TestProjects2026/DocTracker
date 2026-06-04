-- Add support for document-level signatures.
-- Run this against your Supabase/Postgres database if the `documents` table does not yet include `signature_url`.

alter table public."Documents"
  add column if not exists signature_url text;
