// ============================================================
//  M3-P2 (07.12) — GÉNÉRATEUR DU LOT 2 « PARTIES PARALLÈLES » (clé netz:profil_teile_1206). Même méthode que le lot 1.
//  Construit le monde PGlite de l'arbre (toutes les migrations SAUF 20261207070500), lit les corps EN VIGUEUR (ceux du lot 1)
//  des cinq fonctions (P2_FUNKTIONEN), et écrit entre les marques « >>> lot P2 » / « <<< lot P2 » :
//   · dans la migration : chaque fonction avec les lignes « -- lot P2 » (mitP2Zeilen) ;
//   · dans l'inverse : chaque fonction telle qu'avant, à l'octet, PLUS les trois aides du lot 1 que la migration redéfinit
//     (P2_LOT1_HELFER : corrections (a) et (b)), telles qu'avant, à l'octet.
//  Usage : node scripts/profil-lot2-gen.mjs   (le banc netz-profil-teile-1207-pglite refait le calcul et compare.)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { weltAufbauen } from "../src/__tests__/m2-s-droits/_welt.js";
import { P2_FUNKTIONEN, mitP2Zeilen } from "../src/modules/tagesbericht/__tests__/_profil-teile-zeilen.js";

export const P2_MIGRATION = "20261207070500_netz_profil_teile.sql";
/** Les aides du lot 1 redéfinies À LA MAIN par la migration (constats (a) et (b)) : l'inverse les rend telles qu'avant. */
export const P2_LOT1_HELFER = Object.freeze({
  netz_profil_pruefen: "public.netz_profil_pruefen(text,integer,jsonb)",
  netz_profil_empfaenger: "public.netz_profil_empfaenger(integer,text,integer,date,uuid[])",
  netz_profil_empfang: "public.netz_profil_empfang(text)",
});
const MIG = path.join(process.cwd(), "supabase/migrations", P2_MIGRATION);
const INV = path.join(process.cwd(), "supabase/rollback", P2_MIGRATION.replace(".sql", "_inverse.sql"));
const AUF = "-- >>> lot P2";
const ZU = "-- <<< lot P2";

async function form(db, name, sig) {
  const r = (await db.query(`select p.prosrc s, pg_get_function_arguments(p.oid) a, pg_get_function_result(p.oid) t, p.provolatile v,
      p.prosecdef d, p.proconfig::text c, l.lanname l from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = $1::regprocedure`, [sig])).rows[0];
  if (!r || !r.d || r.c !== '{"search_path=\\"\\""}' || r.l !== "plpgsql" || r.s.includes("$$")) throw new Error(`lot P2 : ${name} — forme inattendue`);
  const vol = { v: "volatile", s: "stable", i: "immutable" }[r.v];
  return { s: r.s, kopf: `create or replace function public.${name}(${r.a})\nreturns ${r.t}\nlanguage plpgsql\n${vol}\nsecurity definer\nset search_path = ''\nas $$` };
}

/** Les deux blocs (neu, alt) depuis un monde SANS la migration du lot. */
export async function p2Bloecke(db) {
  const neu = [], alt = [];
  for (const [name, sig] of Object.entries(P2_FUNKTIONEN)) {
    const { s, kopf } = await form(db, name, sig);
    alt.push(`-- ${name} : corps d'avant (lot 1)\n${kopf}${s}$$;`);
    neu.push(`-- ${name} : corps en vigueur + lignes « -- lot P2 »\n${kopf}${mitP2Zeilen(name, s)}$$;`);
  }
  for (const [name, sig] of Object.entries(P2_LOT1_HELFER)) {
    const { s, kopf } = await form(db, name, sig);
    alt.push(`-- ${name} : aide du lot 1, telle qu'avant\n${kopf}${s}$$;`);
  }
  return { neu: neu.join("\n\n"), alt: alt.join("\n\n") };
}

export function einsetzen(text, block) {
  const a = text.indexOf(AUF), z = text.indexOf(ZU);
  if (a < 0 || z < a) throw new Error("marques lot P2 introuvables");
  const kopf = text.slice(0, text.indexOf("\n", a) + 1);
  return `${kopf}${block}\n${text.slice(z)}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const db = await weltAufbauen({ ohne: [P2_MIGRATION] });
  const { neu, alt } = await p2Bloecke(db);
  fs.writeFileSync(MIG, einsetzen(fs.readFileSync(MIG, "utf8"), neu));
  fs.writeFileSync(INV, einsetzen(fs.readFileSync(INV, "utf8"), alt));
  console.log("lot P2 : migration et inverse écrits");
  await db.close();
}
