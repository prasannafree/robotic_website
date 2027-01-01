-- Hosts such as Supabase publish tables in the public schema through a web API.
-- With row level security on and no policies, only the table owner (our API) can read them.
ALTER TABLE project_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
