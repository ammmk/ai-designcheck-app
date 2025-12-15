-- Add delete policy for corrections table
-- Allow anonymous users to delete records

create policy "Enable delete access for all users"
on public.corrections for delete
to anon
using (true);
