// C2-PLAN-BILD · 23.12.2026 — LA PREUVE des Teile bau, bsplan, bs_alt : sur le même monde inventé, le script d'origine et le Teil donnent le même JSON.
//   node scripts/planspiel-direkt-1223/gleich-bau.mjs <dossier ausfuhr du bus> <CLES….tsv> [--wart 80] [--welt leer|fuhrpark] [--drole chefin]
import path from "node:path"; import { kernStarten, abstand } from "./kern-bank.mjs";
const [aus, karte] = process.argv.slice(2, 4).map((x) => path.resolve(x)), wahl = (n, s) => { const i = process.argv.indexOf("--" + n); return i < 0 ? s : process.argv[i + 1]; };
const AN = ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "fix:ersatz_echte_personen_1222", "planspiel:baustelle_weg_1222"];
/** Les autres mondes : la semaine en cours sans aucun plan ; aucun véhicule. */
const WELTEN = {
  leer: async (db) => { const { MONTAG } = await import("../planspiel-abnahme-1222/woche.mjs"); const [, m, t] = MONTAG.split("-"); for (const s of ["delete from public.plan_wochen where tag like $1", "delete from public.app_state where key like 'plan:week:' || $1"]) await db.query(s, [`${t}.${m}-%`]); },
  fuhrpark: async (db) => { await db.query("delete from public.app_state where key = 'state:fuhrpark'"); for (const t of ["fuhrpark_kv_eintraege", "fahrzeuge"]) await db.query(`delete from public.${t}`).catch((e) => console.log(t, e.message)); },
};
const welt = wahl("welt", null), k = await kernStarten({ karte, an: AN, wart: +wahl("wart", 0), drole: wahl("drole", "chefin"), aendern: welt ? WELTEN[welt] : null });
const klar = (x) => JSON.parse(JSON.stringify(x)), ohne = (p) => /^\/[^/]+(\/[^/]+)?\/ms$/.test(p); let rot = 0;
const vergleich = (n, a, b) => { const d = abstand(klar(a), klar(b), { ohne, max: 12 }), text = (o) => JSON.stringify(o, (s, v) => (s === "ms" ? 0 : v)).length; if (d.length) rot++; console.log(n, d.length ? "UNGLEICH " + JSON.stringify(d) : "gleich", `${Object.keys(a).length} Orte, ${text(a)} Zeichen`); };
await k.skript(aus + "/s1.js"); const vor = k.info.rufe, s2 = await k.skript(aus + "/s2.js"), BAU = globalThis.BAU, r2 = k.info.rufe - vor;
await k.skript(aus + "/s3.js"); const s5 = await k.skript(aus + "/s5.js"); globalThis.BSALT = undefined; const s6 = await k.skript(aus + "/s6.js"), { BSPLAN, BSALT, EINZEL } = globalThis;
k.info.geschrieben.clear(); for (const n of ["Q", "I", "IQ", "EINZEL"]) k.K.werte.set(n, globalThis[n]);
const v = k.info.rufe, r = await k.teile(["bau"]), rufe = k.info.rufe - v, geschrieben = [...k.info.geschrieben];
const { laufen, alleTeile } = await k.L("/src/modules/planspielFassung/direkt/lauf.js"), rest = (await alleTeile()).teile.filter((t) => ["bsplan", "bs_alt"].includes(t.name)); let t = performance.now(); const zeit = {};
const stumm = { name: "vorgabe", braucht: [], liefert: ["Q", "I", "IQ", "EINZEL"], tabellen: [], rechne: async () => ({ Q: globalThis.Q, I: globalThis.I, IQ: globalThis.IQ, EINZEL }) };
const r3 = await laufen(k.K, [stumm, ...rest], { melde: (e) => { zeit[e.name] = Math.round(performance.now() - t); t = performance.now(); } });
for (const e of [...r.bericht, ...r3.bericht]) if (e.zustand !== "fertig") { rot++; console.log("TEIL", e.name, e.zustand, e.grund); }
if (!rot) { vergleich("bau", BAU, k.K.BAU); vergleich("bsplan", BSPLAN, k.K.BSPLAN); vergleich("bs_alt", BSALT, k.K.BSALT); }
console.log("ms (Skript → Teil): bau", s2.ms, "→", r.zeit.bau, "· Anfragen", r2, "→", rufe, "· bsplan", s5.ms, "→", zeit.bsplan, "· bs_alt", s6.ms, "→", zeit.bs_alt, "· geschrieben:", geschrieben.join(" ") || "nichts", "· gleichzeitig höchstens", k.info.gleichzeitig);
console.log("Baustellen", Object.keys(EINZEL.bs).length, "leer", Object.keys(BSPLAN).length, "Fremdes", [...k.info.fremd].length);
await k.zu(); process.exit(rot ? 1 : 0);
