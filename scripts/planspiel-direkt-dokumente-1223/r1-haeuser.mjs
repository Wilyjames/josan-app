// K4 · 23.12.2026 — Réserve R1 : la chaîne quellen → bau → einzel → bsplan → bs_alt → haeuser → dokumente → bau-dok sur d'autres mondes inventés.
//   node scripts/planspiel-direkt-dokumente-1223/r1-haeuser.mjs --karte <tsv> --welt normal|fuhrpark|leer|jahr
import { dienstStarten } from "./dienst.mjs";
import { kartelesen } from "../planspiel-abnahme-1222/bank.mjs";
import { MONTAG } from "../planspiel-abnahme-1222/woche.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; }, welt = arg("welt", "normal"); process.on("unhandledRejection", () => {});
const AN = ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "planspiel:baustelle_weg_1222"];
const d = await dienstStarten({ karte: { ...kartelesen(arg("karte")), ...Object.fromEntries(AN.map((k) => [k, "an"])), verlauf: "tables" } }), [, m, t] = MONTAG.split("-");
const los = async (s, p = []) => { const r = await d.db.query(s, p); console.log("  Welt:", s.slice(0, 60), "→", r.affectedRows, "Zeilen"); };
if (welt === "fuhrpark") { await los("delete from public.app_state where key = 'state:fuhrpark'"); await los("delete from public.fahrzeuge").catch((e) => console.log("  ", e.message)); }
if (welt === "leer") { await los("delete from public.plan_wochen where tag like $1", [`${t}.${m}-%`]); await los("delete from public.app_state where key like $1", [`plan:week:${t}.${m}-%`]); }
await d.stadt.an("chefin");
const P = "/src/modules/planspielFassung/direkt/", { kontextNeu } = await d.stadt.L(P + "kontext.js"), { laufen, alleTeile } = await d.stadt.L(P + "lauf.js");
const nur = (await alleTeile()).teile.filter((x) => ["quellen", "bau", "einzel", "bsplan", "bs_alt", "haeuser", "dokumente", "bau-dok"].includes(x.name));
const K = kontextNeu({ sb: d.stadt.sb, ...(welt === "jahr" ? { jetzt: Date.UTC(2027, 0, 1, 9) } : {}) }), r = await laufen(K, nur);
console.log(welt, K.heute, "KW", K.kw); for (const e of r.bericht) console.log("  ", e.name, e.zustand, e.ms, "ms", e.grund || "");
const D1 = K.werte.get("D1"), Z = K.werte.get("Z_dok"), krank = [];
const geh = (x, w) => { if (typeof x === "number" ? !Number.isFinite(x) : typeof x === "string" ? /NaN|undefined|Invalid Date|\[object|\bnull\b/.test(x) : false) krank.push(w + " = " + String(x).slice(0, 80)); else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) geh(v, w + "." + k); };
if (D1) { geh(D1, "D1"); const n = D1.o.length, lose = []; for (const [h, x] of Object.entries(D1.h)) x.r.forEach((q, i) => q.d.forEach((j) => { if (!(j >= 0 && j < n)) lose.push([h, i, j]); }));
  console.log("  D1:", n, "Dinge,", Object.keys(D1.h).length, "Häuser,", D1.bs.length, "Baustellen,", D1.ma.length, "Personen,", D1.fz.length, "Fahrzeuge, lose Nummern", lose.length, "· Bahnhöfe", D1.bahn.map((q) => q.map((y) => y.length).join("/")).join(" "));
  console.log("  nicht gelesen:", JSON.stringify(D1.ng || [])); for (const h of ["fuhrpark", "wochenplan", "einsatzleitung"]) console.log("  ", h, "|", D1.h[h] && D1.h[h].a, "|", JSON.stringify((D1.h[h] || {}).ng)); }
if (Z) { geh(Z, "Z_dok"); console.log("  Z_dok:", Object.keys(Z.d).length, "Dokumente halten etwas, nicht gelesen", JSON.stringify(Z.ng), "· neu", Z.neu.length); }
console.log("  kranke Werte:", krank.length, krank.slice(0, 5)); process.exit(0);
