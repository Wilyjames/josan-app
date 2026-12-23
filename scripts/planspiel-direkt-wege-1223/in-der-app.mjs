// C4-ABNAHME-3 · 23.12.2026 — ouvrir le Planspiel direct dans l'app montée (banc inventé, aucun hôte réel), partagé par wege.mjs et handgriff.mjs.
// À lancer depuis un dépôt qui a l'hôte ; <dist> vient de scripts/planspiel-fassung/host-bank.mjs --bauen.
import fs from "node:fs";
import path from "node:path";
export const appStarten = async (dist, karte) => (await import(process.cwd() + "/scripts/planspiel-abnahme-1222/bank.mjs")).bankStarten({ karte, an: ["planspiel:fassung_1223", "planspiel:fassung_direkt_1223", "planspiel:innen_modell_1222"], dist: path.resolve(dist) });
// les en-têtes de Cloudflare (public/_headers), comme host-bank.mjs : « ! » retire, le bloc du chemin pose
export const kopf = (pfad) => { const h = {}; let da = false; for (const z of fs.readFileSync("public/_headers", "utf8").split("\n")) { if (!z.trim() || z.startsWith("#")) continue; if (!/^\s/.test(z)) { const m = z.trim(); da = m.endsWith("*") ? pfad.startsWith(m.slice(0, -1)) : pfad === m; continue; } if (!da) continue; const t = z.trim(); if (t.startsWith("!")) { delete h[t.slice(1).trim().toLowerCase()]; continue; } const i = t.indexOf(":"), k = t.slice(0, i).toLowerCase(), v = t.slice(i + 1).trim(); h[k] = h[k] ? h[k] + ", " + v : v; } return h; };
/** Dans l'app : connexion, Mein Zwilling, onglet Planspiel. Rend la session ; la ville visible change de cadre à chaque lecture. */
/** « 820x1180 » → { w, h, finger } ; une largeur seule garde la hauteur du banc. Jusqu'à 1200 px avec une hauteur : tactile (téléphone, tablette). */
export const groesse = (x) => { const [w, h] = String(x).split("x").map(Number); return { w, h: h || 0, finger: h ? w <= 1200 : w < 700 }; };
export async function inDerApp(bank, w, PROFIL, g = null) {
  const s = await bank.sitzung({ drole: PROFIL, breite: g && g.h && g.finger ? 390 : w, planspiel: false }), p = s.page; if (g && g.h) await p.setViewportSize({ width: w, height: g.h });
  await s.ctx.route((u) => u.href.startsWith(bank.APP), async (r) => { if (r.request().resourceType() !== "document") return r.continue(); const a = await r.fetch({ url: r.request().url().replace("bank.staging.localhost", "127.0.0.1") }), h = kopf(new URL(r.request().url()).pathname), c = "content-security-policy"; if (h[c]) h[c] = h[c].replace(/;?\s*upgrade-insecure-requests/, "").replace("connect-src 'self'", "connect-src 'self' https://bank.supabase.co wss://bank.supabase.co"); return r.fulfill({ response: a, headers: { ...a.headers(), ...h } }); });
  await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(15000); await s.geh("/mein_zwilling");
  const K = '[data-geste="planspiel-reiter-planspiel"]';
  if (!(await p.waitForSelector(K, { timeout: 60000 }).then(() => true, () => false))) return { s, nein: "kein Reiter „Planspiel“" };
  await s.ruhig(6000); await p.mouse.click(2, 2); await p.waitForTimeout(9000);   // les rappels de l'app passent d'abord
  const vorher = s.schreiben.length, t = Date.now(); await p.click(K);
  if (!(await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: 150000 }).then(() => true, () => false))) return { s, nein: "Rahmen bleibt zu: " + (await p.evaluate(() => (document.querySelector(".pfh") || document.body).innerText.slice(0, 300))) };
  const ms = Date.now() - t; return { s, vorher, ms, voll: await volleStadt(p) };
}
/** La ville que la personne voit : le cadre sans classe. Il change à chaque nouvelle lecture. */
export async function sichtbareStadt(p) { for (let i = 0; i < 200; i += 1) { for (const f of p.frames()) if (/\/stadt\.html/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } await p.waitForTimeout(50); } throw new Error("keine sichtbare Stadt"); }
/** Seit h96b öffnet die Stadt in zwei Schritten: erst das Bild (der Rest steht als „wird gelesen“ in meta.ng), dann alles. Wartet auf die direkte Lesung und auf den zweiten Schritt. → ms, oder null nach `max`. */
export async function volleStadt(p, max = 120000) { const t = Date.now(); while (Date.now() - t < max) { if (await sichtbareStadt(p).then((f) => f.evaluate(() => { const m = window.parent.PSBUEHNE.meta(window); return m.quelle === "direkt" && !(m.ng || []).some((x) => /wird gelesen/.test(x.grund || "")); })).catch(() => false)) return Date.now() - t; await p.waitForTimeout(500); } return null; }
