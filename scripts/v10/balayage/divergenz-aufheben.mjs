// ============================================================
//  LEVER LA MARQUE DE DIVERGENCE, AVEC SON MOTIF — et rien d'autre.
//
//  24.09.2026 — DÉCISION ⑩ DE LE PROPRIÉTAIRE (« décide tout selon ton vorschlag ») :
//  « corriger d'abord (la sortie d'usine et la restauration doivent atteindre
//  les tables), puis lever la marque avec son motif ». La correction existait
//  (k4b, 12.09) ; elle est PROUVÉE par le banc n°458 (4ded4107, en ligne dans
//  les deux mondes depuis la bascule de 16:14). La marque ouverte le 12.09
//  (« la sortie d'usine et la restauration n'atteignent aucune table ») rend
//  le contrôle ⑫ de System-Health orange.
//
//  CE QUE FAIT L'OUTIL : exactement ce que fait `public.divergenz_aufheben`
//  (migration 20260912320000_k4b, §3) — remplir `aufgehoben_am`,
//  `aufgehoben_von`, `aufhebung_grund` des marques encore ouvertes, avec un
//  motif OBLIGATOIRE. Il passe par la porte SQL de la maison parce que la
//  fonction exige une session applicative administrateur (authorize
//  config.write) et qu'aucun écran ne l'appelle. Il ne supprime rien : la
//  marque, sa date, son auteur et son motif d'origine restent lisibles.
//   · sans `--anwenden` : LECTURE SEULE des deux mondes ;
//   · `--welt=prod|staging --anwenden --grund="…"` : photo des lignes
//     ouvertes dans un fichier local, puis la levée, puis relecture ;
//   · `--welt=… --zuruecknehmen=<id,id>` : remet ces marques à l'état ouvert.
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sql } from "./sql-mondes.mjs";

const WELTEN = { prod: "production", staging: "staging" };
const txt = (s) => `'${String(s == null ? "" : s).replace(/'/g, "''")}'`;
const ici = dirname(fileURLToPath(import.meta.url));

const argv = process.argv.slice(2);
const get = (n) => { const x = argv.find((a) => a.startsWith(`--${n}=`)); return x ? x.slice(n.length + 3) : null; };
const anwenden = argv.includes("--anwenden");
const weltArg = get("welt");
const grund = get("grund");
const zurueck = get("zuruecknehmen");
const wer = get("wer") || "le propriétaire (Entscheidung ⑩ vom 24.09.2026, per SQL ausgeführt)";
if (weltArg && !WELTEN[weltArg]) throw new Error(`--welt= accepte « prod » ou « staging »`);
if ((anwenden || zurueck) && !weltArg) throw new Error("--anwenden et --zuruecknehmen exigent --welt=prod ou --welt=staging");
if (anwenden && (!grund || grund.trim().length < 20)) throw new Error("--anwenden exige un --grund écrit (20 caractères au moins)");

const offene = (welt) => sql(welt, `select id, geste, gesetzt_am, wer, grund, aufgehoben_am from public.divergenz_marken order by gesetzt_am`);
const zeigen = (welt, rows) => {
  const auf = rows.filter((r) => !r.aufgehoben_am);
  console.log(`\n=== ${welt} : ${rows.length} marque(s), ${auf.length} ouverte(s)`);
  for (const r of rows) console.log(`  · ${r.aufgehoben_am ? "levée le " + r.aufgehoben_am : "OUVERTE"} ${r.id} geste=${r.geste} posée ${r.gesetzt_am} par ${r.wer} — « ${String(r.grund || "").slice(0, 140)} »`);
};

if (zurueck) {
  const welt = WELTEN[weltArg];
  const ids = zurueck.split(",").map((x) => x.trim()).filter(Boolean);
  const r = await sql(welt, `update public.divergenz_marken set aufgehoben_am = null, aufgehoben_von = null, aufhebung_grund = null where id in (${ids.map(txt).join(",")}) returning id`);
  console.log(`${welt} : ${r.length} marque(s) rouverte(s).`);
  zeigen(welt, await offene(welt));
} else if (!anwenden) {
  for (const welt of Object.values(WELTEN)) zeigen(welt, await offene(welt));
  console.log("\nLECTURE SEULE — rien n'a été écrit.");
} else {
  const welt = WELTEN[weltArg];
  const vorher = await offene(welt);
  const auf = vorher.filter((r) => !r.aufgehoben_am);
  zeigen(`${welt} (avant)`, vorher);
  if (!auf.length) { console.log("Aucune marque ouverte : rien à lever."); process.exit(0); }
  const photo = join(ici, "..", "..", "..", "docs", "AUTOPILOT", `divergenz-vor-aufhebung-${weltArg}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(photo, JSON.stringify({ welt, am: new Date().toISOString(), zeilen: vorher }, null, 1));
  console.log(`photo des lignes : ${photo}`);
  const r = await sql(welt, `update public.divergenz_marken set aufgehoben_am = now(), aufgehoben_von = ${txt(wer)}, aufhebung_grund = ${txt(grund)}
    where aufgehoben_am is null returning id`);
  console.log(`${welt} : ${r.length} marque(s) levée(s) : ${r.map((x) => x.id).join(", ")}`);
  zeigen(`${welt} (après)`, await offene(welt));
  console.log(`\nRetour possible : node scripts/v10/balayage/divergenz-aufheben.mjs --welt=${weltArg} --zuruecknehmen=${r.map((x) => x.id).join(",")}`);
}
