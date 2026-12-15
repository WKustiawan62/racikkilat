// Perantara aman: API key Gemini disimpan sebagai Secret di Cloudflare, tidak pernah masuk ke GitHub.
const ALLOW = ["https://USERNAME.github.io"]; // ganti USERNAME dengan username GitHub kamu (tanpa path repo)
const MODEL = "gemini-2.5-flash";             // cek nama model terbaru di ai.google.dev

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const ok = ALLOW.includes(origin);
    const cors = {"Access-Control-Allow-Origin": ok ? origin : ALLOW[0], "Access-Control-Allow-Methods": "POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin"};
    if (req.method === "OPTIONS") return new Response(null, {headers: cors});
    if (req.method !== "POST" || !ok) return new Response("Forbidden", {status: 403, headers: cors});
    let body; try { body = await req.json(); } catch { return new Response("Bad request", {status: 400, headers: cors}); }
    const items = (Array.isArray(body.bahan) ? body.bahan : []).slice(0, 4)
      .map(s => String(s).slice(0, 30).replace(/[^\p{L}\p{N} ]/gu, "").trim()).filter(Boolean);
    if (items.length < 2) return new Response("Bad request", {status: 400, headers: cors});
    const prompt = `Kamu chef rumahan Indonesia. Bahan yang tersedia: ${items.join(", ")}. Buat 3 ide resep praktis dan realistis (boleh menambah bumbu dapur dasar seperti garam, minyak, bawang, gula, merica). Balas HANYA JSON array berisi 3 objek dengan format {"n":"nama resep","b":["bahan"],"t":menit memasak berupa angka,"k":kalori per porsi berupa angka,"s":["langkah singkat"]}. Gunakan bahasa Indonesia.`;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: {"Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY},
      body: JSON.stringify({contents: [{parts: [{text: prompt}]}], generationConfig: {responseMimeType: "application/json", temperature: 0.9}})
    });
    if (!r.ok) return new Response("Upstream error", {status: 502, headers: cors});
    const d = await r.json();
    const txt = d?.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
    return new Response(txt, {headers: {...cors, "Content-Type": "application/json"}});
  }
};
