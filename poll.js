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
    const response = await fetch(config.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" + path, {
      ...options,
      headers: {
        apikey: config.supabaseAnonKey,
        Authorization: "Bearer " + config.supabaseAnonKey,
        "Content-Type": "application/json",
        Prefer: options.method === "POST" ? "return=minimal" : "count=exact",
        ...(options.headers || {})
      }
    });
    if (!response.ok) throw new Error("Сервис голосования ответил ошибкой (" + response.status + ").");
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