/* Tiryaq Supabase browser client.
 * Only the public publishable/anon key belongs here. RLS remains mandatory.
 */
(function () {
  const cfg = window.TIRYAQ_SUPABASE_CONFIG || {};
  const valid =
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg.url || "") &&
    typeof cfg.anonKey === "string" &&
    cfg.anonKey.length > 20 &&
    !/YOUR_|REPLACE_ME/i.test(cfg.anonKey);
  if (!valid || !window.supabase?.createClient) {
    window.tiryaqSupabase = null;
    window.tiryaqBackendStatus = "not-configured";
    console.info(
      "[Tiryaq] Add Supabase URL and publishable key to js/supabase-config.js. Demo mode remains active.",
    );
    return;
  }
  const client = window.supabase.createClient(cfg.url, cfg.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  window.tiryaqSupabase = client;
  window.tiryaqBackendStatus = "connected";
  window.tiryaqAuth = {
    signUp: (email, password, fullName) =>
      client.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      }),
    signIn: (email, password) =>
      client.auth.signInWithPassword({ email, password }),
    signOut: () => client.auth.signOut(),
    getSession: () => client.auth.getSession(),
    getProfile: async (userId) => {
      if (!userId) return { data: null, error: null };
      const columns = "id, full_name, role, phone, address, has_chronic_condition";
      const result = await client
        .from("profiles")
        .select(columns)
        .eq("id", userId)
        .maybeSingle();
      // Older projects may not have every column yet: fall back to the core set
      // so a missing column can never stop a sign-in.
      if (result.error && /42703|does not exist/i.test(result.error.message || "")) {
        return client
          .from("profiles")
          .select("id, full_name, role")
          .eq("id", userId)
          .maybeSingle();
      }
      return result;
    },
    updateCustomerProfile: (userId, values) =>
      client.from("profiles").update(values).eq("id", userId).select().single(),
    onChange: (callback) => client.auth.onAuthStateChange(callback),
  };
  console.info("[Tiryaq] Supabase client initialized.");
})();
