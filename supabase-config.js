(() => {
  const projectUrl = "https://bfleslltpymotupiagdz.supabase.co";
  const publishableKey = "sb_publishable_2Q32GrZtmE8bziYynrMSDg_n28DEPRn";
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
