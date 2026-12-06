// ============================================================
//  PROFIL-DEV (06.12) — GÉNÉRATEUR DU LOT 1 (clé netz:profil_empfang_1206).
//  Construit le monde PGlite de l'arbre (toutes les migrations SAUF 20261206120500), lit les corps EN VIGUEUR des cinq
//  fonctions (P1_FUNKTIONEN), et écrit entre les marques « >>> lot P1 » / « <<< lot P1 » :
//   · dans la migration : chaque fonction avec les lignes « -- lot P1 » (mitP1Zeilen) ;
//   · dans l'inverse : chaque fonction telle qu'hier, à l'octet.
//  Usage : node scripts/profil-lot1-gen.mjs   (le banc netz-profil-empfang-1206-pglite refait le calcul et compare.)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weltAufbauen } from "../src/__tests__/m2-s-droits/_welt.js";
import { P1_FUNKTIONEN, mitP1Zeilen, mitKoerper } from "../src/modules/tagesbericht/__tests__/_profil-empfang-zeilen.js";

export const P1_MIGRATION = "20261206120500_netz_profil_empfang.sql";
const MIG = path.join(process.cwd(), "supabase/migrations", P1_MIGRATION);
const INV = path.join(process.cwd(), "supabase/rollback", P1_MIGRATION.replace(".sql", "_inverse.sql"));
const AUF = "-- >>> lot P1";
const ZU = "-- <<< lot P1";

/** Les deux blocs (neu, alt) depuis un monde SANS la migration du lot. */
export async function p1Bloecke(db) {
  const neu = [], alt = [];
  for (const [name, sig] of Object.entries(P1_FUNKTIONEN)) {
    const r = (await db.query("select prosrc s, pg_get_functiondef(oid) d from pg_proc where oid = $1::regprocedure", [sig])).rows[0];
    const def = r.d.replace(/\s+$/, "");
    alt.push(`-- ${name} : corps d'hier\n${def};`);
    neu.push(`-- ${name} : corps en vigueur + lignes « -- lot P1 »\n${mitKoerper(def, r.s, mitP1Zeilen(name, r.s))};`);
  }
  return { neu: neu.join("\n\n"), alt: alt.join("\n\n") };
}

export function einsetzen(text, block) {
  const a = text.indexOf(AUF), z = text.indexOf(ZU);
  if (a < 0 || z < a) throw new Error("marques lot P1 introuvables");
  const kopf = text.slice(0, text.indexOf("\n", a) + 1);
  return `${kopf}${block}\n${text.slice(z)}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const db = await weltAufbauen({ ohne: [P1_MIGRATION] });
  const { neu, alt } = await p1Bloecke(db);
  fs.writeFileSync(MIG, einsetzen(fs.readFileSync(MIG, "utf8"), neu));
  fs.writeFileSync(INV, einsetzen(fs.readFileSync(INV, "utf8"), alt));
  console.log("lot P1 : migration et inverse écrits");
  await db.close();
}
