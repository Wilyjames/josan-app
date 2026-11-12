// ============================================================
//  05.09.2026 · S37 — LE TIROIR QUI N'EXISTAIT PAS, ET LA MIGRATION QUI
//  L'OUVRE. Banc sous VRAI PostgreSQL (PGlite, en mémoire).
//
//  LE SCÉNARIO (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S37 « Sonstiger
//  Antrag : sechs Sprachen, ein Funkloch, eine Antwort ») : un Mitarbeiter
//  veut signaler « Arbeitshose Größe 52 fehlt seit zwei Wochen », photo à
//  l'appui. La sonde a lu SEPT entrées à l'écran, aucune ne portait cette
//  demande ; l'homme détournait « Gespräch ».
//
//  CE QUI RESTAIT OUVERT. Le correcteur de S37 a construit le type dans la
//  famille legacy `data.antraege` et a rendu la raison à le propriétaire
//  (37.fix.json, offen ①) : la table que le cahier nomme,
//  `public.sonstige_antraege`, se contraint à un enum qui n'a que DEUX
//  valeurs — `create type public.sonstiger_antrag_typ as enum ('tausch',
//  'vorschuss')` (p5, l. 94) — et une migration lui était interdite.
//  Réponse : ouvrir l'enum. La migration existe désormais, elle N'EST PAS
//  APPLIQUÉE (geste de le propriétaire), et ce banc est sa preuve.
//
//  CE QUE CE BANC MESURE, ET POURQUOI DEUX FOIS.
//   ① le TEXTE de la migration : elle ouvre un CONTENANT, pas un droit —
//     aucun grant, aucune policy, aucune ligne déplacée ;
//   ② l'EFFET sur une vraie base : après application, l'enum porte les trois
//     valeurs et la colonne accepte 'sonstige' ;
//   ③ la DOUBLE APPLICATION : une migration se rejoue (reprise après coupure,
//     staging puis prod, `db-apply.mjs` qui déroule tout le dossier). Rejouée,
//     elle ne doit ni lever ni dupliquer la valeur. C'est la clause qui
//     justifie `add value IF NOT EXISTS` plutôt que `add value` nu.
//
//  RIEN N'EST RECOPIÉ : les deux fichiers SQL sont lus dans
//  `supabase/migrations/`. Si quelqu'un les change, ce banc suit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { ANTRAG_TYP } from "../logic.js";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const lies = (n) => fs.readFileSync(path.join(MIG, n), "utf8");

const P5 = "20260718400000_p5_dokumente_kosten_notation_todos.sql";
const S37 = "20260905130000_s37_sonstiger_antrag_typ_sonstige.sql";
const S37_SQL = lies(S37);

/** La naissance de l'enum, prélevée dans SA migration d'origine — pas
 *  recopiée ici. C'est le décor de départ : deux valeurs, celles de p5. */
function geburtDesEnums() {
  const m = lies(P5).match(
    /do \$\$ begin\s*create type public\.sonstiger_antrag_typ as enum \([^)]*\);[\s\S]*?end \$\$;/,
  );
  if (!m) throw new Error("p5 ne déclare plus public.sonstiger_antrag_typ — ce banc a perdu son décor");
  return m[0];
}

let db;
/** Les valeurs de l'enum, DANS L'ORDRE que Postgres leur donne. */
const enumWerte = async () => (await db.query(`
  select e.enumlabel as w from pg_enum e
    join pg_type t on t.oid = e.enumtypid
   where t.typname = 'sonstiger_antrag_typ'
   order by e.enumsortorder`)).rows.map((r) => r.w);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create schema if not exists public;`);
  await db.exec(geburtDesEnums());
  // Le décor minimal de la colonne contrainte. La vraie table
  // `public.sonstige_antraege` référence mitarbeiter / schichten / dateien /
  // profiles, absents d'un PGlite nu : on garde d'elle ce que la migration
  // touche — la colonne `typ` sur cet enum, et son voisin `grund`.
  await db.exec(`
    create table public.sonstige_antraege_probe (
      id bigserial primary key,
      typ public.sonstiger_antrag_typ not null,
      grund text);`);
}, 60000);

afterAll(async () => { if (db) await db.close(); });

// ------------------------------------------------------------
//  ① LE TEXTE — ce que la migration promet de ne PAS faire.
// ------------------------------------------------------------
describe("S37 ① la migration ouvre un contenant, pas un droit", () => {
  it("elle ajoute la valeur, et sous la forme idempotente", () => {
    expect(S37_SQL, "la troisième valeur de l'enum")
      .toMatch(/alter type public\.sonstiger_antrag_typ\s+add value if not exists\s+'sonstige';/);
  });

  it("… et elle ne touche NI droit, NI policy, NI ligne existante", () => {
    // Le texte est plein de commentaires qui NOMMENT ces mots pour dire
    // qu'ils sont écartés : on ne mesure donc que le SQL exécutable.
    const code = S37_SQL.split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n");
    for (const verboten of [/\bgrant\b/i, /\bcreate policy\b/i, /\balter policy\b/i,
      /\bupdate\s+public\./i, /\bdelete\s+from\b/i, /\binsert\s+into\b/i, /\balter table\b/i]) {
      expect(code, `une ouverture d'enum n'écrit pas ${verboten}`).not.toMatch(verboten);
    }
  });

  it("… et le miroir JS n'a PAS bougé : le module Tausch/Vorschuss reste à deux", () => {
    // Volontaire, et c'est la moitié qu'il faut savoir lire. `ANTRAG_TYP` est
    // la liste des demandes du module `sonstige_antraege` côté app ; la
    // demande libre vit, elle, dans la famille legacy `data.antraege`. La
    // migration rend le SCHÉMA capable de l'accueillir le jour où elle
    // déménagera — elle ne la déménage pas.
    expect(ANTRAG_TYP).toEqual(["tausch", "vorschuss"]);
  });
});

// ------------------------------------------------------------
//  ② + ③ L'EFFET, ET LE REJEU.
// ------------------------------------------------------------
describe("S37 ② la base : le tiroir s'ouvre, et il s'ouvre deux fois sans casser", () => {
  it("avant la migration, l'enum n'a que les deux valeurs de p5", async () => {
    expect(await enumWerte()).toEqual(["tausch", "vorschuss"]);
    await expect(db.query(
      `insert into public.sonstige_antraege_probe (typ, grund) values ('sonstige', 'Arbeitshose Größe 52')`,
    ), "l'état dénoncé par S37 : le schéma REFUSE la demande libre").rejects.toBeTruthy();
  });

  it("première application : la troisième valeur existe, et elle est LA DERNIÈRE", async () => {
    await db.exec(S37_SQL);
    expect(await enumWerte(), "les deux anciennes gardent leur rang — aucune ligne existante ne change de sens")
      .toEqual(["tausch", "vorschuss", "sonstige"]);
  });

  it("… et la colonne contrainte accepte enfin la demande du scénario", async () => {
    await db.query(
      `insert into public.sonstige_antraege_probe (typ, grund) values ('sonstige', 'Arbeitshose Größe 52 fehlt seit zwei Wochen')`);
    const r = await db.query(`select typ, grund from public.sonstige_antraege_probe where typ = 'sonstige'`);
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0].grund).toBe("Arbeitshose Größe 52 fehlt seit zwei Wochen");
  });

  it("DOUBLE APPLICATION — rejouée, la migration ne lève rien et ne double rien", async () => {
    await expect(db.exec(S37_SQL), "une migration se rejoue : reprise, staging puis prod, db-apply.mjs")
      .resolves.toBeTruthy();
    expect(await enumWerte(), "trois valeurs, pas quatre")
      .toEqual(["tausch", "vorschuss", "sonstige"]);
  });

  it("… et une TROISIÈME passe ne change toujours rien — y compris aux lignes déjà écrites", async () => {
    await db.exec(S37_SQL);
    expect(await enumWerte()).toEqual(["tausch", "vorschuss", "sonstige"]);
    const r = await db.query(`select count(*)::int as n from public.sonstige_antraege_probe where typ = 'sonstige'`);
    expect(r.rows[0].n, "la ligne du scénario a survécu aux rejeux").toBe(1);
  });

  it("l'enum reste FERMÉ à ce qu'il ne nomme pas — ouvrir n'est pas ouvrir à tout", async () => {
    await expect(db.query(
      `insert into public.sonstige_antraege_probe (typ, grund) values ('gespraech', 'x')`,
    ), "'gespraech' vit dans la famille legacy, pas ici").rejects.toBeTruthy();
  });

  it("… et les deux valeurs d'origine n'ont rien perdu", async () => {
    await db.query(`insert into public.sonstige_antraege_probe (typ, grund) values ('tausch', 'Schicht')`);
    await db.query(`insert into public.sonstige_antraege_probe (typ, grund) values ('vorschuss', 'Miete')`);
    const r = await db.query(`select count(*)::int as n from public.sonstige_antraege_probe`);
    expect(r.rows[0].n).toBe(3);
  });
});
