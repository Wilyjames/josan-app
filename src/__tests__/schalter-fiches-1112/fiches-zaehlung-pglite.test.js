// ============================================================
//  M2.t-urgent · CONTRÔLE DES FICHES D'INTERRUPTEURS DE M2 (12.11.2026).
//  Pour aider A à ALLUMER : chaque fiche docs/schalter/*.md de M2 dit
//   a) la clé exacte et la VALEUR que le code compare (« ein » / « an » /
//      « server », ou la porte c15 scharf = true) — le piège de T38 et frische ;
//   b) une requête de comptage EN LECTURE SEULE qui MARCHE : chaque bloc
//      ```sql sans écriture est joué ici dans une transaction READ ONLY, sur
//      la base complète (toutes les migrations de l'arbre) ;
//   c) la ligne EIN et la ligne de RETOUR ;
//   d) le contrôle staging ;
//   e) le droit retiré (ou « aucun droit ne change »).
//  La liste et la valeur attendue viennent de ./manifest.js (la valeur a été
//  relevée dans le CODE de chaque tête, pas dans la fiche).
//  Jouable sur une autre tête : FICHEN=<noms séparés par des virgules>.
//  Aucun réseau, aucun navigateur. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { FICHEN } from "./manifest.js";

const DIR = "docs/schalter";
const NUR = (process.env.FICHEN || "").split(",").map((s) => s.trim()).filter(Boolean);
const LISTE = FICHEN.filter((f) => (NUR.length ? NUR.includes(f.datei) : fs.existsSync(`${DIR}/${f.datei}`)));
const SCHREIBT = /\b(update|insert|delete|alter|drop|truncate|create|grant|revoke|notify|reset)\b/i;
const ohneKommentar = (sql) => sql.replace(/--.*$/gm, "");
const bloecke = (t) => [...t.matchAll(/```sql\n([\s\S]*?)```/g)].map((m) => m[1]);
const esc = (k) => k.replace(/[.]/g, "\\.");
/** La ligne EIN : `value || '{"clé": "val"}'` ou `jsonb_set(value, '{clé}', '"val"'…)`. */
const einRe = (f) => new RegExp(`(\\{\\s*"${esc(f.schluessel)}"\\s*:\\s*"${f.wert}"\\s*\\})|(jsonb_set\\(\\s*value\\s*,\\s*'\\{${esc(f.schluessel)}\\}'\\s*,\\s*'"${f.wert}"')`);
const lesend = (t) => bloecke(t).filter((b) => /\bselect\b/i.test(ohneKommentar(b)) && !SCHREIBT.test(ohneKommentar(b)));

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("fiches d'interrupteurs de M2 — prêtes pour A", () => {
  it("la liste n'est pas vide", () => { expect(LISTE.length).toBeGreaterThan(0); });

  for (const f of LISTE) {
    describe(f.datei, () => {
      // La fiche, plus son complément `kontrolle-1112/<fiche>` quand il existe (fiche d'une autre tête : pas de conflit).
      const text = () => fs.readFileSync(`${DIR}/${f.datei}`, "utf8")
        + (fs.existsSync(`${DIR}/kontrolle-1112/${f.datei}`) ? "\n" + fs.readFileSync(`${DIR}/kontrolle-1112/${f.datei}`, "utf8") : "");

      it(`a) clé « ${f.schluessel} » et valeur « ${f.wert} » écrites telles que le code les lit`, () => {
        const t = text();
        expect(t, "la clé").toContain(f.schluessel);
        if (f.form === "scharf") expect(t).toMatch(new RegExp(`scharf\\s*=\\s*true[^;]*where\\s+tuer\\s*=\\s*'${f.schluessel}'`, "i"));
        else if (f.form === "zeile") expect(t).toMatch(new RegExp(`'${f.schluessel}'\\s*,\\s*'"${f.wert}"'`));
        else expect(t, "la valeur lue par le code est écrite").toMatch(einRe(f));
      });

      it("b) au moins une requête de comptage en lecture seule, et chacune se joue (READ ONLY)", async () => {
        const qs = lesend(text());
        expect(qs.length, "aucun bloc ```sql de lecture seule").toBeGreaterThan(0);
        for (const sql of qs) {
          await db.exec("begin transaction read only");
          let fehler = null;
          try { await db.exec(sql); } catch (e) { fehler = String(e.message || e); }
          await db.exec("rollback");
          expect(fehler, `requête : ${sql.trim().slice(0, 160)}`).toBeNull();
        }
      });

      it("c) une ligne EIN et une ligne de RETOUR", () => {
        const sql = text();   // bloc ```sql ou ligne `code` : A copie l'une ou l'autre
        if (f.form === "zeile") {
          expect(sql, "EIN").toMatch(new RegExp(`'${f.schluessel}'\\s*,\\s*'"${f.wert}"'`));
          expect(sql, "RETOUR").toMatch(new RegExp(`set\\s+value\\s*=\\s*'"aus"'[^;]*key\\s*=\\s*'${f.schluessel}'`, "i"));
        } else if (f.form === "scharf") {
          expect(sql).toMatch(new RegExp(`scharf\\s*=\\s*true[^;]*'${f.schluessel}'`, "i"));
          expect(sql).toMatch(new RegExp(`scharf\\s*=\\s*false[^;]*'${f.schluessel}'`, "i"));
        } else {
          expect(sql, "EIN (bloc sql)").toMatch(einRe(f));
          expect(sql, "RETOUR").toMatch(new RegExp(`value\\s*-\\s*'${f.schluessel.replace(/[.]/g, "\\.")}'`));
        }
      });

      it("d) le contrôle staging (avant / après)", () => {
        expect(text()).toMatch(/staging/i);
      });

      it("e) le droit retiré est nommé (ou « aucun droit ne change »)", () => {
        expect(text()).toMatch(f.recht);
      });
    });
  }
});
