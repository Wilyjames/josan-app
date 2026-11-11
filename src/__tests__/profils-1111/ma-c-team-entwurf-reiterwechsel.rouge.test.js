// PROFILS 1111 · Mitarbeiter · collisions — PR-ma-c-06 (MAJEUR) — banc ROUGE voulu.
// Vu dans le navigateur (360×740) : Team › un fil (Chat Disposition, Baustelle « Karlsruhe Gbf », Abteilung LN-Management,
// Alle Mitarbeiter) › taper un message › onglet Plan › retour onglet Team → le fil est fermé, rouvert : champ VIDE (4/4).
// Le temps réel pendant la frappe, lui, ne vide rien (4/4 gardés). Attendu : le brouillon d'un fil survit au changement
// d'onglet (on est appelé au téléphone, on regarde son Plan, on revient).
// Cause : le texte vit dans un useState du composant du fil (DispoFaden.jsx:31 `const [txt, setTxt] = useState("")`,
// MaTeamUnterSchirm.jsx:44, TeamFil) démonté au changement d'onglet ; aucun brouillon par fil (sessionStorage ou état hissé).
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const lies = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const dateien = { DispoFaden: lies("../../modules/maTeamB1/DispoFaden.jsx"), MaTeamUnterSchirm: lies("../../modules/maTeamB2/MaTeamUnterSchirm.jsx") };

describe("PR-ma-c-06 · le brouillon d'un fil Team survit au changement d'onglet", () => {
  for (const [n, q] of Object.entries(dateien)) {
    it(`ROUGE : ${n} garde le brouillon hors du composant (sessionStorage / entwurfLesen / état hissé)`, () => {
      expect(/sessionStorage|localStorage|entwurf(Lesen|Merken|Speicher)|brouillon(Lesen|Merken)|useEntwurf/i.test(q), "texte perdu en changeant d'onglet").toBe(true);
    });
  }
});
