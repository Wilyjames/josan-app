// K11 · 23.12.2026 — quand la « Kette der Stunde » et ses tuiles sont-elles là à l'ouverture de la Lage, et quelles demandes passent avant ? Base inventée, app montée, rien n'est écrit hors d'elle.
//  Un appareil déjà utilisé : première session entière, puis N rechargements sur /lage, processeur ralenti.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [AN=clé,clé] [CPU=4] [NETZ=ms par demande] [N=3] [DIST=<build>] [PROFIL=<fichier.cpuprofile>] [TRACE=<fichier.json> : style, mise en page, calcul] [TEXT=<fichier.txt>] [SPUR=1 : les demandes du premier rechargement] node scripts/smart-lage-1223/kette.mjs [profil] [largeur]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [drole = "chefin", breite = "360"] = process.argv.slice(2), CPU = +(process.env.CPU || 4), N = +(process.env.N || 3), NETZ = +(process.env.NETZ || 0), mitte = (l) => { const s = l.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : null; };
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST || undefined, an: (process.env.AN || "").split(",").filter(Boolean) }), s = await bank.sitzung({ drole, breite: +breite, hoehe: +breite < 700 ? 780 : 900, planspiel: false }), p = s.page;
await s.geh("/lage"); await p.waitForTimeout(3000); await s.ruhig(60000, 4000);
const spur = []; await p.context().route("https://bank.supabase.co/**", async (r) => { const q = r.request(), u = new URL(q.url()), z = { n: u.pathname.replace("/rest/v1/", "") + (u.searchParams.get("key") ? " " + u.searchParams.get("key").slice(0, 700) : ""), was: /_lesen/.test(u.pathname) ? String(q.postData() || "").slice(0, 900) : "", von: Date.now() }; spur.push(z); if (NETZ) await new Promise((ok) => setTimeout(ok, NETZ)); await r.fallback(); });
p.on("requestfinished", (q) => { const u = new URL(q.url()), z = spur.find((x) => !x.bis && u.pathname.endsWith("/" + x.n.split(" ")[0])); if (z) z.bis = Date.now(); });
await p.addInitScript(() => {
  const M = (window.__K = {}), t = () => Math.round(performance.now()), setze = (k, w) => { if (w && M[k] == null) M[k] = t(); };
  // alle 50 ms ein billiger Blick (textContent, kein Layout) : die Messung darf den gebremsten Prozessor nicht selbst belegen
  const sieh = () => {
    const kette = document.querySelector('[data-anker="zwilling.leitstand.kette"]'), text = kette ? kette.textContent : "";
    setze("liste", document.querySelector('[data-anker="lage.liegt"] [data-eintrag]') || /Bei dir:\s*\d/.test((document.querySelector('[data-anker="lage.beidir"]') || {}).textContent || "")); setze("geruest", document.querySelector('[data-anker="lage.schirm"]')); setze("kette", kette); setze("ganz", kette && !kette.hasAttribute("data-zuerst"));
    setze("zahl", /\d/.test(text)); if (kette && M.text !== text) { M.text = text; M.zuletzt = t(); M.staende = (M.staende || 0) + 1; } const k = document.querySelector('[data-anker="lage.schirm"]'); if (k && kette && M.oben !== k.textContent) { M.oben = k.textContent; M.obenZuletzt = t(); (M.stufen = M.stufen || []).push([t(), k.textContent.replace(/\s+/g, " ")]); }
  };
  const los = () => { setInterval(sieh, 50); }; if (document.documentElement) los(); else addEventListener("DOMContentLoaded", los);
});
const cdp = await p.context().newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU }); const l = [];
for (let i = 0; i < N; i++) {
  if (process.env.PROFIL && !i) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 500 }); await cdp.send("Profiler.start"); }
  if (process.env.TRACE && !i) await p.context().browser().startTracing(p, { path: process.env.TRACE, categories: ["devtools.timeline", "blink.user_timing", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.invalidationTracking"] });
  spur.length = 0; const t0 = Date.now(); await p.goto(bank.APP + "/lage", { waitUntil: "domcontentloaded" }); await p.waitForFunction(() => window.__K && window.__K.ganz != null, null, { timeout: 90000 }).catch(() => {}); const bis = Date.now() - t0; if (process.env.PROFIL && !i) (await import("node:fs")).writeFileSync(process.env.PROFIL, JSON.stringify((await cdp.send("Profiler.stop")).profile)); await p.waitForTimeout(6000); await s.ruhig(40000, 3000);
  if (process.env.TRACE && !i) await p.context().browser().stopTracing();
  const m = await p.evaluate(() => window.__K); l.push(m); console.log(`#${i + 1}`, JSON.stringify({ geruest: m.geruest, liste: m.liste, kette: m.kette, zahl: m.zahl, ganz: m.ganz, zuletzt: m.zuletzt, staende: m.staende, obenZuletzt: m.obenZuletzt }), "Demandes avant la Kette", spur.filter((z) => z.von - t0 < bis).length);
  for (const [t, x] of (m.stufen || []).slice(0, 6)) if (x !== (m.stufen[0] || [])[1]) console.log("   GEÄNDERT nach", t, "ms:", x.slice(0, 500));
  if (!i) console.log("   Text:", String(m.oben).replace(/\s+/g, " ").slice(0, 700)); if (!i && process.env.SPUR) for (const z of spur) console.log(`   ${String(z.von - t0).padStart(6)} → ${String(z.bis ? z.bis - t0 : "?").padStart(6)}  ${z.von - t0 < bis ? "" : "(danach) "}${z.n} ${z.was}`);
}
if (process.env.TEXT) { await s.ruhig(60000, 4000); const { writeFileSync } = await import("node:fs"); writeFileSync(process.env.TEXT, await p.evaluate(() => document.querySelector("main").innerText)); }   // ce que la personne lit, écran posé
if (process.env.BILD) await p.screenshot({ path: process.env.BILD });
console.log(`== ${drole} ${breite} CPU×${CPU} NETZ ${NETZ} · Liste ${mitte(l.map((m) => m.liste))} · erste Zahlen ${mitte(l.map((m) => m.zahl))} · Kette ganz ${mitte(l.map((m) => m.ganz))} ms · nach dem Gerüst ${mitte(l.map((m) => m.zahl - m.geruest))} / ${mitte(l.map((m) => m.ganz - m.geruest))}`); await bank.zu(); process.exit(0);
