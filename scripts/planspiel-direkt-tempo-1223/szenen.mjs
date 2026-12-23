// K2 · 23.12.2026 : combien coûtent les 16 scènes (Teil « szenen ») ? Base INVENTÉE. Trois calculs du même état, le résultat JSON réduit à une empreinte.
//   BANK_TMP=… node scripts/planspiel-direkt-tempo-1223/szenen.mjs --karte <CLES.tsv> [--jetzt ISO] [--prof f] [--wert f]
import fs from "node:fs"; import crypto from "node:crypto";
import { dienstStarten } from "../planspiel-direkt-dokumente-1223/dienst.mjs"; import { kartelesen } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d = null) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; }; process.on("unhandledRejection", () => {});
const AN = ["planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "planspiel:baustelle_weg_1222"];
const d = await dienstStarten({ karte: { ...kartelesen(arg("karte")), ...Object.fromEntries(AN.map((k) => [k, "an"])), verlauf: "tables" } }); await d.stadt.an("chefin");
const P = "/src/modules/planspielFassung/direkt/", { kontextNeu } = await d.stadt.L(P + "kontext.js"), { laufen, alleTeile } = await d.stadt.L(P + "lauf.js"), { teile } = await alleTeile();
const K = await kontextNeu({ sb: d.stadt.sb, alt: null, jetzt: Date.parse(arg("jetzt", "2026-12-23T11:00:00Z")) }); await laufen(K, teile.filter((t) => ["appstand", "eingang"].includes(t.name)), {});
const szenen = teile.find((t) => t.name === "szenen"), EIN = K.EIN; let S = null;
const eins = async () => { K.werte.set("EIN", { ...EIN, stand: { ...EIN.stand } }); const t = performance.now(), r = await szenen.rechne(K, {}); return [Math.round(performance.now() - t), JSON.stringify(r)]; };
const aus = [await eins(), await eins(), await eins()];
if (arg("prof")) { const { Session } = await import("node:inspector/promises"); S = new Session(); S.connect(); await S.post("Profiler.enable"); await S.post("Profiler.start"); await eins(); const { profile } = await S.post("Profiler.stop"); fs.writeFileSync(arg("prof"), JSON.stringify(profile)); }
console.log("ms:", aus.map((x) => x[0]).join(", "), "·", Math.round(aus[0][1].length / 1024), "KB ·", new Set(aus.map((x) => x[1])).size === 1 ? "gleich" : "VERSCHIEDEN", crypto.createHash("sha1").update(aus[2][1]).digest("hex").slice(0, 12));
if (arg("wert")) fs.writeFileSync(arg("wert"), aus[2][1]); process.exit(0);
