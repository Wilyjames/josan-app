// 09.11.2026 · FIX-TEAM (A 00:31Z ③) — sonde « + » de bout en bout, monde réel local (?dev=ma&mid=dorian-hellmann, KV) :
// FAB « Neue Nachricht » → la FEUILLE des destinataires (pas le fil Dispo direct) → Einsatzleitung → saisir → envoyer →
// la bulle est dans le fil, le magasin chat:konv:<fil> porte le message, la ligne Einsatzleitung apparaît dans la liste.
// node neu-nachricht-senden.cjs [port=5173] — sortie 0 si tout passe, 1 sinon.
const { chromium } = require("playwright");
const port = process.argv[2] || "5173";
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 412, height: 915 }, timezoneId: "Europe/Berlin" });
  await p.goto(`http://localhost:${port}/?dev=ma&mid=dorian-hellmann`); await p.waitForSelector(".maapp", { timeout: 90000 }); await p.waitForTimeout(2500);
  await p.locator(".maapp nav button").filter({ hasText: "Team" }).first().click(); await p.waitForTimeout(1500);
  const vorher = await p.locator('.mx-trow[data-v="abt:einsatzleitung"]').count();
  await p.locator(".mx-team-fab").click(); await p.waitForTimeout(800);
  const blatt = await p.locator('[data-anker="ma-team-b1.neu-blatt"]').count();
  await p.locator('[data-a=w-neu][data-v="abt:einsatzleitung"]').click(); await p.waitForTimeout(1500);
  const txt = "Neue Nachricht Probe " + Date.now();
  await p.locator(".mx-team-fil .mx-comp input:not([type=file]), .mx-team-fil textarea").first().fill(txt);
  await p.locator(".mx-team-fil .mx-sendb").first().click(); await p.waitForTimeout(1500);
  const blase = (await p.locator(".mx-team-fil").innerText()).includes(txt);
  const konv = await p.locator(".mx-team-fil").getAttribute("data-konv");
  const store = await p.evaluate(async (k) => { const s = await import("/src/lib/storage.js"); const v = await s.sGet("chat:konv:" + k, null); return !!(v && v.messages && v.messages.some((m) => m.text && m.text.startsWith("Neue Nachricht Probe"))); }, konv);
  await p.getByRole("button", { name: /zurück/i }).first().click(); await p.waitForTimeout(1500);
  const nachher = await p.locator('.mx-trow[data-v="abt:einsatzleitung"]').count();
  const ok = vorher === 0 && blatt === 1 && blase && store && nachher === 1;
  console.log(JSON.stringify({ vorher, blatt, konv, blase, store, nachher }), ok ? "OK" : "ROUGE");
  await b.close(); process.exit(ok ? 0 : 1);
})().catch((e) => { console.error(e.message); process.exit(2); });
