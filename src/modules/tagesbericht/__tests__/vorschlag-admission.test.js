// ============================================================
//  TAGESBERICHT · F2 r1 — les LISTES D'ADMISSION du Vorschlag : la migration 20261125280000 (v_domaenen,
//  v_rollen, v_aktionen) et sa jumelle client (vorschlag.js : VORSCHLAG_DOMAENEN, _ROLLEN, _AKTIONEN) sont
//  ÉGALES AU CARACTÈRE PRÈS (même ordre, même texte). Aucun code admis ne porte un fragment de la paie ou des
//  absences ni des Leistungsnachweise (ln, décision du propriétaire) ; chaque code admis est un code connu du Verlauf (AKTION_LABEL). Décision du propriétaire P2 NON.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { VORSCHLAG_DOMAENEN, VORSCHLAG_ROLLEN, VORSCHLAG_AKTIONEN } from "../vorschlag.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";

const SQL = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261125280000_tagesbericht_vorschlag.sql"), "utf8");
const FRAGMENTE = ["lohn", "loehne", "urlaub", "abwesenheit", "krank", "zeit", "zeiterfassung", "stundenzettel", "zeitbefund",
  "vorschuss", "abzug", "ln", "leistungsnachweis", "kosten", "rechnung", "zahlung", "gehalt", "datev", "abrechnung", "personal"];

/** Le tableau SQL `nom text[] := array[ … ];` tel qu'écrit : son texte brut (espaces normalisés) et ses éléments. */
function sqlListe(nom) {
  const m = new RegExp(nom + "\\s+text\\[\\]\\s*:=\\s*array\\[([^\\]]*)\\]", "m").exec(SQL);
  expect(m, nom).not.toBeNull();
  const roh = m[1].replace(/\s+/g, " ").trim();
  const elemente = [...m[1].matchAll(/'([^']*)'/g)].map((x) => x[1]);
  return { roh, elemente };
}
const jsRoh = (liste) => liste.map((x) => `'${x}'`).join(", ");

describe("F2 r1 · listes d'admission : serveur = client au caractère près", () => {
  for (const [nom, liste] of [["v_domaenen", VORSCHLAG_DOMAENEN], ["v_rollen", VORSCHLAG_ROLLEN], ["v_aktionen", VORSCHLAG_AKTIONEN]]) {
    it(`${nom} : même texte, même ordre, sans doublon`, () => {
      const { roh, elemente } = sqlListe(nom);
      expect(roh).toBe(jsRoh(liste));
      expect(elemente).toEqual([...liste]);
      expect(new Set(liste).size).toBe(liste.length);
      expect(Object.isFrozen(liste)).toBe(true);
    });
  }

  it("le serveur filtre les actes PAR ADMISSION (= any (v_aktionen)), plus par exclusion", () => {
    const nu = SQL.replace(/--[^\n]*/g, "");
    expect(nu).toMatch(/l\.aktion\s*=\s*any\s*\(v_aktionen\)/);
    expect(nu).toMatch(/l\.domaene\s*=\s*any\s*\(v_domaenen\)/);
    expect(nu).toMatch(/l\.rolle\s*=\s*any\s*\(v_rollen\)/);
    expect(nu).not.toMatch(/is distinct from 'zugriff_verweigert'|aktion\s*(<>|!=|not\s+like|!~)/i);
  });

  it("aucun code, domaine ou profil admis ne porte un fragment de la paie, des absences ou des heures", () => {
    for (const x of [...VORSCHLAG_AKTIONEN, ...VORSCHLAG_DOMAENEN, ...VORSCHLAG_ROLLEN]) {
      for (const f of FRAGMENTE) expect(x.includes(f), `${x} ⊃ ${f}`).toBe(false);
    }
  });

  it("chaque code admis est un code connu du Verlauf, de forme sûre", () => {
    expect(VORSCHLAG_AKTIONEN.length).toBe(26);
    for (const a of VORSCHLAG_AKTIONEN) {
      expect(a).toMatch(/^[a-z0-9_]{1,60}$/);
      expect(Object.prototype.hasOwnProperty.call(AKTION_LABEL, a), a).toBe(true);
    }
  });
});
