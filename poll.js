/* Общая логика голосования и подсчёта результатов. */
(function () {
  const config = window.POLL_CONFIG;
  const localKey = "sova-poll-counts-" + config.id;
  const colors = ["#ff7a1a", "#2f7bee", "#1fa6a0", "#7c5cfc", "#e8487f", "#ffc93c"];
  const remoteEnabled = Boolean(config.supabaseUrl && config.supabaseAnonKey);
  function localCounts() {
    try { return JSON.parse(localStorage.getItem(localKey) || "{}"); } catch (_) { return {}; }
  }
  async function request(path, options = {}) {
    const key = config.supabaseAnonKey;
    const headers = {
      apikey: key,
      "Content-Type": "application/json",
      Prefer: options.method === "POST" ? "return=minimal" : "count=exact",
      ...(options.headers || {})
    };
    // Legacy anon keys are JWTs; new sb_publishable keys are not.
    if (key && !key.startsWith("sb_publishable_")) {
      headers.Authorization = "Bearer " + key;
    }
    const response = await fetch(config.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" + path, {
      ...options,
      headers
    });
    if (!response.ok) {
      const body = await response.text();
      let detail = body;
      try {
        const parsed = JSON.parse(body);
        detail = parsed.message || parsed.hint || parsed.error_description || parsed.error || body;
        if (parsed.code) detail += " [" + parsed.code + "]";
      } catch (_) {}
      throw new Error("Supabase (" + response.status + "): " + (detail || "Неизвестная ошибка API."));
    }
    return response;
  }
  async function submit(pollId, selected) {
    if (!remoteEnabled) {
      const counts = localCounts();
      selected.forEach(id => counts[id] = (counts[id] || 0) + 1);
      localStorage.setItem(localKey, JSON.stringify(counts));
      return;
    }
    await request("votes", { method: "POST", body: JSON.stringify(selected.map(option => ({ poll_id: pollId, option_id: option }))) });
  }
  async function counts() {
    if (!remoteEnabled) return localCounts();
    const response = await request("votes?select=option_id&poll_id=eq." + encodeURIComponent(config.id));
    const rows = await response.json();
    return rows.reduce((acc, row) => { acc[row.option_id] = (acc[row.option_id] || 0) + 1; return acc; }, {});
  }
  window.SovaPoll = { submit, counts, remoteEnabled, colors };
})();