module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const { CF_TURN_KEY_ID, CF_TURN_API_TOKEN, METERED_APP, METERED_API_KEY } = process.env;
    if (CF_TURN_KEY_ID && CF_TURN_API_TOKEN) {
      const r = await fetch(
        `https://rtc.live.cloudflare.com/v1/turn/keys/${CF_TURN_KEY_ID}/credentials/generate-ice-servers`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${CF_TURN_API_TOKEN}`, "Content-Type": "application/json" },
          body: JSON.stringify({ ttl: 86400 }),
        }
      );
      if (!r.ok) throw new Error("cloudflare " + r.status);
      const j = await r.json();
      return res.status(200).json({ iceServers: j.iceServers });
    }
    if (METERED_APP && METERED_API_KEY) {
      const r = await fetch(`https://${METERED_APP}.metered.live/api/v1/turn/credentials?apiKey=${METERED_API_KEY}`);
      if (!r.ok) throw new Error("metered " + r.status);
      return res.status(200).json({ iceServers: await r.json() });
    }
    return res.status(200).json({ iceServers: [] });
  } catch (e) {
    return res.status(200).json({ iceServers: [], error: String(e.message || e) });
  }
};
