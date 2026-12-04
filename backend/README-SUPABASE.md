# Supabase backend setup (required before production)

The supplied site remains a static prototype unless you configure a Supabase project. The SQL schema is a secure starting point, not a claim that a live backend is already connected.

1. Create a Supabase project.
2. Run `supabase-schema.sql` in the SQL Editor.
3. Enable Supabase Auth (email/password plus phone OTP via an SMS provider).
4. Create a **private** Storage bucket named `pharmacy-verification-docs`. Configure owner/admin-only object policies; never make license documents public.
5. Configure an Edge Function for OTP issuance/verification and another for independent license verification. Do not accept uploaded images/PDFs as proof by themselves.
6. Configure admin identities by setting `profiles.role='admin'` from a trusted SQL/admin process. Never let a browser signup choose its own role.
7. Create `js/supabase-config.js` from `supabase-config.example.js`, then load the Supabase JS SDK and this config before the app script. Use only the publishable/anon key in the browser; keep service-role keys in Edge Function secrets.
8. Migrate existing localStorage users, pharmacies, inventory and orders only after validating ownership and verification status.
9. Add server-side Edge Functions for pharmacy order notifications, prescription upload (private bucket, strict file checks), and scheduled refill reminders.

The SQL enforces verified-pharmacy visibility and inventory/order write constraints with RLS. Storage object policies and server-side workflows must be completed in the Supabase dashboard/Edge Functions before handling real documents or customer data.

## Important

The current UI still has localStorage demo auth and sample data. It must not be used to process real prescriptions, patient information, payments or pharmacy orders. The localStorage demo OTP is not SMS verification. Replace the demo auth and file handling with Supabase Auth, private Storage and Edge Functions before launch.
