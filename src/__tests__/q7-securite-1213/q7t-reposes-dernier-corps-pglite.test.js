// ============================================================
//  Q7t · RÈGLE GÉNÉRALE (Z1, 13.12.2026) : chaque fonction re-posée part du DERNIER corps.
//  Le catalogue est relevé migration par migration (toutes les migrations du 13.12, dans l'ordre officiel) : une re-pose
//  faite par texte (create or replace) comme par greffe dynamique (execute … pg_get_functiondef) est vue.
//  Pour chaque changement d'une fonction : les lignes qu'avait AJOUTÉES le changement précédent doivent se retrouver dans
//  le corps FINAL (une perte réparée plus loin, p. ex. 640700 puis 730300, ne compte pas). Sinon la re-pose est partie
//  d'un corps ancien — sauf exception RELUE et motivée ci-dessous (réécriture voulue d'une ligne, retour voulu).
//  Cas réels du jour : 640700 (PT409 de 627100), 696000 (garde T16), 730000 (démarrage d'Ablauf de 661000).
//  ERFUNDENE DATEN : aucune donnée, seulement le catalogue.
// ============================================================
import { describe, it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import path from "node:path";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";
import { migrationsListe, MIG } from "../bugs947/l15/_pglite-dekor.js";

/** Relues une à une (t6, Q7t) : la ligne « perdue » est réécrite ou retirée exprès. Clé : « signature | migration ». */
const RELUES = Object.freeze({
  "netz_motor_stufe(text,text,integer,text,boolean) | 20261213122000_rouge_t4_alle_sinne_einmal.sql":
    "t4 réécrit la ligne de la seule main : zwilling_alle_sinne_tx() (clé lue une fois par instruction) au lieu de zwilling_alle_sinne_an()",
  "zwilling_ereignis_profile(text) | 20261213110500_zwilling_ausfall.sql":
    "la garde santé s'élargit à « ausfall » (krankmeldung, arbeitsunfall, ausfall) ; lnb retiré des destinataires d'une Krankmeldung",
  "netz_verteilung_an() | 20261213696150_n1_verteilung_an_zurueck.sql":
    "N1 rend à T16 sa garde de 200500 mot pour mot ; la clé de la règle unique passe sous netz_eine_verteilung_an()",
  "netz_motor_traeger(text,date) | 20261213696150_n1_verteilung_an_zurueck.sql":
    "N1 : l'appel de garde passe de netz_verteilung_an() à netz_eine_verteilung_an() (même clé qu'en 696000)",
  "zwilling_szenario_annehmen(uuid) | 20261213730300_q6_annehmen_t7.sql":
    "730300 repart du corps de t7 627100 (arbitrage Z1) : la trace de 640700 est remplacée par celle de 627100, qui la contient plus le résultat simulé",
});

const lignen = (d) => new Set(String(d || "").split("\n").map((x) => x.trim()).filter((x) => x && !x.startsWith("--")));

describe("Q7t — chaque fonction re-posée part du dernier corps", () => {
  it("aucune ligne ajoutée par une re-pose n'est perdue par la suivante (hors exceptions relues)", async () => {
    const db = new PGlite({ extensions: { pgcrypto } });
    try {
      await db.exec(SUPABASE_DEKOR);
      await db.exec(SUPABASE_STANDARDRECHTE);
      const ALLE = `select p.oid::regprocedure::text sig, pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prokind = 'f'`;
      let stand = null;            // sig -> corps
      const verlauf = new Map();   // sig -> [{ m, d }]
      for (const f of migrationsListe()) {
        const heute = f.startsWith("20261213");
        if (heute && stand === null) stand = new Map((await db.query(ALLE)).rows.map((r) => [r.sig, r.d]));
        await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8")));
        if (!heute) continue;
        for (const r of (await db.query(ALLE)).rows) {
          if (stand.get(r.sig) === r.d) continue;
          if (!verlauf.has(r.sig)) verlauf.set(r.sig, [{ m: "(avant le 13.12)", d: stand.get(r.sig) ?? null }]);
          verlauf.get(r.sig).push({ m: f, d: r.d });
          stand.set(r.sig, r.d);
        }
      }
      const funde = [];
      for (const [sig, l0] of verlauf) {
        const l = l0.filter((x) => x.d !== null);
        const final = lignen(l[l.length - 1].d);
        for (let k = 2; k < l.length; k++) {
          const a = lignen(l[k - 2].d), b = lignen(l[k - 1].d), c = lignen(l[k].d);
          const verloren = [...b].filter((x) => !a.has(x) && !c.has(x) && !final.has(x));
          const schluessel = `${sig} | ${l[k].m}`;
          if (verloren.length && !RELUES[schluessel]) funde.push(`${schluessel} : perd ${verloren.length} ligne(s) de ${l[k - 1].m} — « ${verloren[0].slice(0, 120)} »`);
        }
      }
      expect(funde).toEqual([]);
    } finally { await db.close(); }
  }, 1200000);
});
