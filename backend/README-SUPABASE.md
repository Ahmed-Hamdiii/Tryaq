# Tiryaq — Supabase connection and implementation status

## Current status
- The Supabase browser client is included.
- Customer signup/login can use Supabase Auth once credentials are added.
- Customer profiles are read from `public.profiles`.
- The existing medicine, pharmacy, cart and order screens still contain demo/localStorage workflows.
- Pharmacy registration is intentionally blocked in connected mode until trusted verification and private document upload are configured. The on-screen demo OTP must not be treated as real phone verification.
- Do not accept real medicine orders or private pharmacy documents yet.

## 1. Configure the browser connection
1. In Supabase, open your project and click **Connect** or go to **Project Settings → API Keys**.
2. Copy the **Project URL** and **publishable key** (legacy anon key is also supported).
3. Open `js/supabase-config.js`.
4. Replace the placeholder URL and key. Do not paste a secret/service_role key.
5. Keep `js/supabase-config.js` private and do not commit it to a public GitHub repository.

## 2. Database
If you have already run the corrected schema supplied for this project and can see all 8 public tables, do not run the old `backend/supabase-schema.sql` again.
The corrected schema includes `profiles.has_chronic_condition`, `medicines.medicine_type`, `medicines.expiry_date`, and order pickup/delivery fields.

The migration `supabase/migrations/202612040001_tiryaq_profiles_and_expiry.sql` is a historical follow-up script. Because the corrected schema already includes its columns and signup trigger, do not run it unless you have checked its statements against the current database. In particular, do not overwrite a newer trigger or grants blindly.

## 3. Authentication settings
1. In Supabase, open **Authentication → URL Configuration**.
2. Set the Site URL to your local development URL while testing (for example, your Live Server URL), then change it to your deployed HTTPS domain before launch.
3. Add the local and deployed URLs to Redirect URLs.
4. In **Authentication → Providers → Email**, decide whether email confirmation should be enabled. If enabled, users must confirm their email before the app can establish a signed-in session.
5. Test customer signup and login. A successful setup prints `[Tiryaq] Supabase client initialized.` in the browser console.

## 4. Run locally
Do not double-click `index.html`. Open the project folder in VS Code and use Live Server, or run `npx serve .` from the project folder. Open the browser console and check `window.tiryaqBackendStatus` is `connected`.

## 5. Remaining work before production
- Migrate medicine search and pharmacy inventory to Supabase queries using UUIDs and verified pharmacy joins.
- Implement pharmacy application creation through a trusted Edge Function/RPC; do not let users set their own role or verification status.
- Create the private `pharmacy-verification-docs` bucket and strict Storage policies.
- Add real phone OTP using an SMS provider and independent license verification.
- Implement secure admin provisioning and review actions.
- Implement atomic checkout in a Postgres function/RPC with stock locks, expiry checks, verified-pharmacy checks and server-calculated totals.
- Move order status changes and notifications to trusted server-side functions.
- Add automated RLS and authorization tests.

Until these are complete, this is a development integration, not a live pharmacy ordering service.
