(() => {
  const projectUrl = "YOUR_SUPABASE_PROJECT_URL";
  const publishableKey = "YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY";
  const configured = projectUrl.startsWith("https://") &&
    !projectUrl.startsWith("YOUR_") &&
    publishableKey.trim() !== "" &&
    !publishableKey.startsWith("YOUR_");
  const client = configured && window.supabase?.createClient
    ? window.supabase.createClient(projectUrl, publishableKey)
    : null;

  window.YB_SUPABASE = {
    client,
    configured,
    sdkUnavailable: configured && !client
  };
})();
