// K4 · 23.12.2026 — un profil : ce que l'app lui montre des quatre maisons de documents, et ce que le Teil en dit. Un processus par profil (mémoire neuve).
//   node scripts/planspiel-direkt-dokumente-1223/profile.mjs --karte <tsv> --profil fuhrpark
import { dienstStarten } from "./dienst.mjs";
import { kartelesen } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; }, profil = arg("profil", "chefin"); process.on("unhandledRejection", () => {});
const AN = ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "planspiel:baustelle_weg_1222"];
const d = await dienstStarten({ karte: { ...kartelesen(arg("karte")), ...Object.fromEntries(AN.map((k) => [k, "an"])), verlauf: "tables" } }); await d.stadt.an(profil);
const P = "/src/modules/planspielFassung/direkt/", { kontextNeu } = await d.stadt.L(P + "kontext.js"), { laufen } = await d.stadt.L(P + "lauf.js"), { teil: quellen } = await d.stadt.L(P + "teile/quellen.js"), { teil: dok } = await d.stadt.L(P + "teile/dokumente.js"), { teil: bauer } = await d.stadt.L(P + "bauer/dok.js");
const ORTE = ["wochenplan", "mitarbeiter", "fuhrpark", "kraftstoff", "verwaltung", "berichte"];
const bau = { name: "bau*", braucht: ["Q", "I", "IQ"], liefert: ["BAU", "KENN"], tabellen: [], async rechne(K) { const BAU = {}, KENN = {}; let n = 0; for (const h of ORTE) { const r = await K.I.innenLesen({ domaene: h, ziel: null }, { profil: K.profil, heute: K.heute, q: K.Q, quellen: K.IQ }); BAU[h] = { art: r && r.art, m: (r && r.modell && r.modell.modell1222) || null }; for (const o of (BAU[h].m || {}).objekte || []) (KENN[o.id] ||= []).push([h, 0, n++]); } return { BAU, KENN }; } };
const K = kontextNeu({ sb: d.stadt.sb, profil }), r = await laufen(K, [quellen, bau, dok, bauer]), D = K.werte.get("DOKUMENTE"), B = K.werte.get("BAU") || {};
for (const e of r.bericht.filter((x) => x.zustand !== "fertig")) console.log("  ", e.name, e.zustand, e.grund);
const je = {}; for (const x of D ? D.liste : []) (je[x.haus] ||= []).push(x);
console.log(profil, "| App:", ORTE.map((h) => `${h}=${(B[h] || {}).art}${B[h] && B[h].m ? "/" + B[h].m.objekte.length : "/kein Modell"}`).join(" "));
console.log("   Teil:", Object.entries(je).map(([h, l]) => `${h} ${l.length}`).join(", ") || "nichts", "| hält:", (D ? D.liste : []).flatMap((x) => x.haelt).reduce((a, h) => ({ ...a, [h.art]: (a[h.art] || 0) + 1 }), {}), "| nicht gelesen:", D && D.nichtGelesen.join(", "), "| nicht sichtbar:", D && (D.nichtSichtbar || []).join(", "));
const geheim = JSON.stringify(K.werte.get("Z_dok") || {}); console.log("   Personen in den Sätzen:", [...new Set((K.IQ.mitarbeiter || []).filter((m) => geheim.includes(m.name)).map((m) => m.id))].length, "· http", JSON.stringify(d.http4).slice(0, 200)); process.exit(0);
