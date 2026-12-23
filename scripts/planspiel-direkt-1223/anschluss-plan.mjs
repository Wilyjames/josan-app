// C2-ANSCHLUSS-PLAN — ARRIVE-T-IL SUR LA PAGE ? Champ par champ : les valeurs que l'app garde pour les Schichten (semaine en cours et suivante) et leur part retrouvée
// dans D1 (le texte que la page reçoit). Monde INVENTÉ du banc, enrichi ici de notes, travaux et numéros inventés. Aussi : demandes, octets.
//   node scripts/planspiel-direkt-1223/anschluss-plan.mjs <CLES….tsv> <dossier planspiel-direkt-1223 du bus> [sortie.json] [profil]
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { createRequire } from "node:module";
import { bankStarten, KONTEN, WURZEL } from "../planspiel-abnahme-1222/bank.mjs";
import { packWeek, unpackWeek } from "../../src/lib/woche.js";
const [karte, bus, aus = "", profil = "chefin"] = process.argv.slice(2), HOST = "https://bank.supabase.co";
/** Des notes inventées : du travail (à montrer) et des motifs privés (jamais à montrer). */
export const NOTIZEN = ["Schlüssel für die Schranke am Stellwerk abholen", "Material am Parkplatz Süd entladen", "Zugang nur über Bahnsteig drei"], GEHEIM = ["Kollege krank gemeldet, Attest folgt", "kommt später wegen Arzttermin"];
const BEM = ["Unterlagen zur Einweisung mitbringen", "Absperrung bis zum Schichtende stehen lassen"], ARBEIT = ["Vegetationsarbeiten", "Kabelbau im Gleisbereich"];
async function anreichern(db) {
  const q = async (s, p) => (await db.query(s, p)).rows, als = (k) => db.query("select set_config('request.jwt.claims', $1, false)", [k ? JSON.stringify({ sub: k.id, role: "authenticated" }) : ""]), master = KONTEN.find((k) => k.drole === "master");
  let n = 0;
  for (const r of await q("select key, value from public.app_state where key like 'plan:week:%'")) {
    const w = unpackWeek(typeof r.value === "string" ? JSON.parse(r.value) : r.value);
    const nah = (Date.parse(w.monday) - Date.now()) / 864e5; if (nah < -7 || nah > 7) continue;   // la semaine en cours et la suivante
    w.blocks.forEach((b, bi) => b.days.forEach((t, d) => { if (!b.titles[d]) return; const i = bi + d; n++;
      t.sap = i % 3 ? "" : `4500${1000 + i}`; if (i % 4 === 3) t.tp = ""; t.ap = i % 5 === 4 ? "" : "Fr. Erfunden · 0170 5550000 · erfunden@beispiel.invalid";
      t.z = { hinweise: [{ text: NOTIZEN[i % 3], kategorie: "organisation" }, ...(i % 3 === 0 ? [{ text: GEHEIM[0] }] : [])], bemerkungen: [{ text: i % 4 ? BEM[i % 2] : GEHEIM[1] }], artDerArbeit: ARBEIT[i % 2] }; }));
    const roh = packWeek(w); await q("update public.app_state set value = $2, version = version + 1 where key = $1", [r.key, JSON.stringify(roh)]);
    await als(master); await db.exec("set role authenticated"); try { const schreib = async (g) => (await q("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [w.tag, JSON.stringify(roh), g ? JSON.stringify(g) : null]))[0].r; let x = await schreib(null); if (x && x.code === "erst_lesen") x = await schreib(x.gelesen); if (!x || !x.ok) console.log("Woche nicht geschrieben:", JSON.stringify(x).slice(0, 160)); } finally { await db.exec("reset role"); await als(null); }
  }
  return n;
}
const leer = fs.mkdtempSync(path.join(process.env.BANK_TMP || "/tmp", "leer-")); fs.writeFileSync(path.join(leer, "index.html"), "");
const bank = await bankStarten({ karte, dist: leer, an: ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222"], weltFertig: async (db) => console.log("Schichten angereichert:", await anreichern(db)) }), db = bank.db;
const { PASSWORT } = await import("../r33/boot-bank/welt.mjs"), { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: HOST, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "bidon", VITE_APP_ENV: "staging", VITE_ENV: "staging" });
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))); let rufe = [];
globalThis.fetch = async (url, init = {}) => { const u = typeof url === "string" ? url : url.url || String(url); if (!/^https?:\/\/[^/]+\/(rest|auth)\/v1\//.test(u)) throw new TypeError("kein Netz");
  const h = {}; new Headers(init.headers || url.headers || {}).forEach((x, k) => (h[k] = x)); let a; try { a = await rest.behandeln({ method: init.method || "GET", url: u, headers: h, body: init.body || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
  rufe.push([init.method || "GET", new URL(u).pathname + new URL(u).search, a.status]); return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } }); };
const { createServer } = await import(createRequire(WURZEL + "/package.json").resolve("vite"));
const vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", server: { middlewareMode: true, hmr: false, watch: null }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
await import(path.join(bus, "ausfuhr/huelle.mjs")); const L = (p) => vite.ssrLoadModule(p);
const { supabase } = await L("/src/supabase.js"), konto = KONTEN.find((k) => k.drole === profil), an = await supabase.auth.signInWithPassword({ email: konto.email, password: PASSWORT }); if (an.error) throw an.error;
(await L("/src/lib/verlauf.js")).setVerlaufAkteur({ id: konto.id, name: "Übung", rolle: "disposition", drole: profil, droles: [profil] });
const { kontextNeu } = await L("/src/modules/planspielFassung/direkt/kontext.js"), { alleTeile } = await L("/src/modules/planspielFassung/direkt/lauf.js"), { laufenMitRechten } = await L("/src/modules/planspielFassung/direkt/rechte.js");
const { teile } = await alleTeile(), K = kontextNeu({ sb: supabase, jetzt: Date.now(), profil }); rufe = []; const t0 = Date.now(), r = await laufenMitRechten(K, teile);
const D1 = K.werte.get("D1"), schlecht = r.bericht.filter((e) => !["ok", "fertig"].includes(e.zustand)).map((e) => `${e.name}: ${e.zustand} ${String(e.grund || "").slice(0, 90)}`);
console.log("Teile", teile.length, "· nicht ok:", schlecht); if (!D1) { console.log("D1 fehlt"); process.exit(1); }
const text = JSON.stringify(D1), alles = JSON.stringify([D1, K.werte.get("D2"), K.werte.get("Z_kern")]), ohneHtml = text.replace(/&amp;/g, "&");
// ce que l'app garde : la semaine en cours et la suivante
const plus = (iso, n) => new Date(Date.parse(iso + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10), W = (K.werte.get("IQ").weeks || []).filter((w) => { const m = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date(w.monday)); return m === K.montag || m === plus(K.montag, 7); });
const T = {}, zaehl = (n, v) => { if (!v) return; const e = (T[n] ||= { gefuellt: 0, da: 0 }); e.gefuellt++; if (ohneHtml.includes(v)) e.da++; };
let S = 0; for (const w of W) w.blocks.forEach((b) => b.days.forEach((t, d) => { if (!b.titles[d]) return; S++; const z = t.z || {};
  zaehl("Treffpunkt", String(t.tp).replace(/^Treffpunkt /, "")); zaehl("Treffpunkt (als Antwort der Karte)", t.tp && `"treffpunkt","${String(t.tp).replace(/^Treffpunkt /, "")}`); zaehl("Ansprechpartner", t.ap && String(t.ap).split(" · ")[0]); zaehl("Auftragsnummer", t.anr && `"${t.anr}"`); zaehl("SAP", t.sap && `"${t.sap}"`); zaehl("Projektnummer", t.pnr && `"${t.pnr}"`); zaehl("Kunde", t.kunde && `"${t.kunde}"`); zaehl("Art der Arbeit", z.artDerArbeit);
  for (const x of z.hinweise || []) if (!GEHEIM.includes(x.text)) zaehl("Hinweis (Arbeit)", x.text); for (const x of z.bemerkungen || []) if (!GEHEIM.includes(x.text)) zaehl("Bemerkung (Arbeit)", x.text); }));
console.log("Schichten in zwei Wochen:", S); console.table(T);
const zu = [...GEHEIM, "0170 5550000", "beispiel.invalid"].filter((x) => alles.includes(x)); console.log("PRIVAT gefunden (muss leer sein):", zu);
const gz = (x) => zlib.gzipSync(x).length, bericht = { profil, T, S, privat: zu, rufe: rufe.length, verschieden: new Set(rufe.map((x) => x[0] + x[1])).size, schreibend: rufe.filter((x) => ["PATCH", "DELETE", "PUT"].includes(x[0])).length, d1: text.length, d1gz: gz(text), ganz: alles.length, ms: Date.now() - t0, dinge: D1.o.length };
console.log(JSON.stringify({ ...bericht, T: undefined })); if (aus) fs.writeFileSync(aus, JSON.stringify({ ...bericht, D1, rufe, DINGE: K.werte.get("DINGE") }, null, 0));
fs.rmSync(leer, { recursive: true, force: true }); await vite.close(); await bank.zu(); process.exit(0);
