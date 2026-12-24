// C2-PROFILE13 · 23.12.2026 — « alles lesen » in der montierten App : jedes Profil sieht dieselben Zahlen wie die Geschäftsführung, bleibt es selbst, schreibt nichts, und das Geschlossene bleibt zu.
//   node scripts/planspiel-direkt-1223/alles-lesen-app.mjs --karte <CLES-PROD.tsv> --dist <gebaut, Seite darin> --rechte <20261223661000….sql> [--profile …] [--aus <Ordner>] [--breite 390] [--ohne]   (--ohne : Schalter aus, zum Vergleich)
import fs from "node:fs"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { rechtePosen } from "./rechte-matrix.mjs"; import { BUERO } from "../../src/modules/planspielFassung/direkt/rechte.js"; import { SEITE_VON } from "../../src/modules/planspielFassung/direkt/ich.js";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; }, K = '[data-geste="planspiel-reiter-planspiel"]', aus = arg("aus"); if (aus) fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: ["planspiel:fassung_1223", "planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:fassung_alle_profile_1223", ...(process.argv.includes("--ohne") ? [] : ["planspiel:alles_lesen_1223", "planspiel:rechte_1223"])] });
if (arg("rechte")) { await rechtePosen(bank.db); await bank.db.exec(fs.readFileSync(arg("rechte"), "utf8")); }   // sans --rechte : les droits du monde de banc
let rot = 0, gut = 0; const ok = (was, w, m = "") => { if (w) gut++; else { rot++; console.log("ROT  " + was, m); } };
async function lesen(drole) {
  await bank.db.exec("delete from public.planspiel_fassung where position('.' in fassung) > 0"); const s = await bank.sitzung({ drole, planspiel: false, breite: +arg("breite", 1440) }), p = s.page, warn = []; p.on("console", (c) => { if (/planspiel-fassung/.test(c.text())) warn.push(c.text()); });
  await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 40000, state: "attached" }); await s.ruhig(8000); s.http4.length = 0; s.schreiben.length = 0; const t = Date.now(); await p.$eval(K, (b) => b.click());   // 24.12 : le menu du haut remplace cette barre, elle est montée mais cachée
  await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: 60000 }); const ms = Date.now() - t;
  let r = null; for (let i = 0; i < 90 && !r; i++) { await p.waitForTimeout(1000); for (const f of p.frames()) if (/\/stadt(\.html)?$/.test(new URL(f.url(), bank.APP).pathname)) r = r || await f.evaluate(() => { const m = window.parent.PSBUEHNE.meta(window); if (window.FERTIG !== 1 || m.quelle !== "direkt" || (m.ng || []).some((y) => /wird (gelesen|nachgerechnet)/.test(y.grund || ""))) return null;
    const b = (k) => window.parent.PSBUEHNE.block(window, k); return { ich: ZUSATZ.profil.ich, ng: m.ng, d1: JSON.parse(b("d1")), d2: JSON.parse(b("d2")), d3: JSON.parse(b("d3")) }; }).catch(() => null); }
  if (aus) await s.bild(`${aus}/${drole}.png`); const o = { ms, r, http4: [...new Set(s.http4)], warn: [...new Set(warn)], schreiben: s.schreiben.filter((x) => !/\/rpc\//.test(x.pfad)) }; await s.zu(); return o;
}
/** Jedes Ding der Stadt, ganz (Name, Zustand, die fünf Fragen). Zwei Ausnahmen, benannt : die Störungen (jede Person hat ihre eigene Liste vom Server) und der Tag,
 *  an dem eine Abwesenheit beantragt wurde (der Antrag kommt gekürzt, ohne Grund und ohne Datum : dort steht « Gestellt » oder « Genehmigt »). */
const dinge = (a, b) => { const zahl = (r) => { const m = new Map(); for (const x of r.d1.o) { if (x.a === "signal") continue; const q = x.a === "brief" && /^Abwesenheit/.test(x.n) ? x.q.filter((_, i) => i !== 1) : x.q, k = [x.a, x.n, x.k, x.z, JSON.stringify(q)].join(" | "); m.set(k, (m.get(k) || 0) + 1); } return m; };
  const A = zahl(a), B = zahl(b), l = []; for (const k of new Set([...A.keys(), ...B.keys()])) if ((A.get(k) || 0) !== (B.get(k) || 0)) l.push(`${A.get(k) || 0}→${B.get(k) || 0} ${k}`); return l; };
const chef = await lesen("chefin"); ok("Geschäftsführung gelesen", !!chef.r); console.log(`chefin: ${chef.ms} ms · nicht gelesen: ${(chef.r.ng || []).map((x) => x.was + (x.grund ? ` (${x.grund})` : "")).join(" · ") || "nichts"}`); if (aus) fs.writeFileSync(`${aus}/chefin.json`, JSON.stringify(chef.r));
for (const drole of arg("profile", BUERO.join(",")).split(",")) try {
  const o = await lesen(drole), N = drole + ": "; if (!o.r) { ok(N + "ganz gelesen", false, o.warn.join(" | ").slice(0, 600)); continue; } if (aus) fs.writeFileSync(`${aus}/${drole}.json`, JSON.stringify(o.r));
  ok(N + "bleibt es selbst", o.r.ich.k === SEITE_VON[drole] && o.r.ich.darf.length === 1, JSON.stringify(o.r.ich)); ok(N + "Beträge sichtbar", o.r.ich.geld === true);
  const zu = (o.r.ng || []).filter((y) => /nicht sichtbar/.test(y.grund || "")), nie = (o.r.ng || []).filter((y) => !/nicht sichtbar/.test(y.grund || "") && !(chef.r.ng || []).some((z) => z.was === y.was));
  ok(N + "nichts mehr „nicht sichtbar“", !zu.length, zu.map((x) => x.was).join(", ")); ok(N + "nichts zusätzlich „nicht gelesen“", !nie.length, nie.map((x) => `${x.was} (${x.grund || ""})`).join(", "));
  const v = dinge(chef.r, o.r); ok(N + "jedes Ding der Stadt wie bei der Geschäftsführung", !v.length, v.length + ": " + v.slice(0, +arg("lang", 6)).join(" · ").slice(0, 1500));
  console.log(`${N}offen ${o.ms} ms · kz ${JSON.stringify((o.r.d2 || {}).kz || {}).slice(0, 200)} · http ${o.http4.map((x) => x.slice(0, 90)).join(" | ")}`);
} catch (e) { ok(drole + ": Abbruch", false, e.message.slice(0, 200)); }
await bank.zu(); console.log(`${gut}/${gut + rot}` + (rot ? " · ROT" : " in Ordnung")); process.exit(rot ? 1 : 0);
