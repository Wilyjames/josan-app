// ============================================================
//  LAUF 4 · lot D3 — UN CAS CLASSÉ EST ANONYME POUR QUI NE PEUT PAS ÉCRIRE.
//
//  LES DEUX LISTES DE `FgProbleme.jsx` NE SE LISENT PAS DE LA MÊME FAÇON.
//  La ligne d'un problème OUVERT porte ses deux écritures sur la ligne
//  elle-même — `data-anker="einsatzleiter-fg-fahrer-fehlt"` et
//  `data-id={p.id}` (l.68). La ligne d'un problème CLARIFIÉ, elle, est nue :
//  `<div key={p.id} className="drow dim">`. Son id ne vivait que sur le bouton
//  « ↺ wieder öffnen » — ET CE BOUTON N'EST RENDU QUE SI L'ON PEUT ÉCRIRE
//  (`darfIchSchreiben`, l.96). Donc pour un profil qui LIT la Fahrgemeinschaft
//  sans y écrire, un cas classé n'a plus d'identité du tout : son état
//  « ✓ Geklärt » est à l'écran et rien ne dit DE QUEL CAS il est l'état.
//
//  La clause ① le mesure sur l'écran rendu, et elle le mesure pour un profil
//  dont elle VÉRIFIE D'ABORD, par la fonction de la maison
//  (`darfSchreiben("fahrgemeinschaft", drole)`), qu'il ne peut pas écrire —
//  jamais sur un nom de rôle supposé.
//
//  CE QUE CE CORRECTIF NE FERME PAS, ET JE LE DIS PLUTÔT QUE DE LE COMPTER :
//  les deux portes du relevé `PORTES-SANS-GABARIT.md` (obstacle « ii »,
//  `fgProblemRepository.geklaert` et `wiederOeffnen`) attendent AUSSI leur
//  moitié côté gestes — leur `eingabe.id` est une valeur de REMPLACEMENT
//  (« {id du problème …} »), et aucun sélecteur ne se bâtit sur un id qui
//  n'existe pas. L'attribut est ma moitié ; le drehbuch est à son poseur. Je
//  ne revendique donc aucun geste débloqué, seulement la lecture rendue
//  possible.
//
//  LA FORME : l'attribut SUR la ligne qui portait déjà le `key`, par
//  remplacement, SANS COMMENTAIRE, et SANS nom d'ancre neuf — `data-id` est
//  l'écriture que la ligne sœur emploie déjà, et la maison lit une ligne par
//  sa classe quand elle n'a pas d'ancre (`.drow.dim`, nommée l.90). Zéro
//  ligne de delta : clause ③.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import FgProbleme from "../../modules/fahrgemeinschaft/components/FgProbleme.jsx";
import { darfSchreiben } from "../../lib/roles.js";

const RACINE = fileURLToPath(new URL("../../../", import.meta.url));
const DATEI = "src/modules/fahrgemeinschaft/components/FgProbleme.jsx";

const ID_OFFEN = "fgp-2026-12-03-offen";
const ID_KLAR = "fgp-2026-12-03-geklaert";
const PROBLEME = [
  { id: ID_OFFEN, fgId: "fg-b01", typ: "fahrer_fehlt", text: "Kein Fahrer für VT2609-B01", status: "offen" },
  { id: ID_KLAR, fgId: "fg-b01", typ: "sonstiges", text: "M15 fährt mit M14", status: "geklaert" },
];
const FG = [{ id: "fg-b01", baustelle: "VT2609-B01 Frankfurt", datum: "2026-12-03" }];

const markup = (drole) => renderToStaticMarkup(createElement(FgProbleme, {
  probleme: PROBLEME, fahrgemeinschaften: FG, toast: () => {}, akteur: "Marek Wolf", drole,
}));

describe("LAUF 4 · D3 · un cas classé garde son identité, même sans le bouton", () => {
  it("① pour un profil qui ne peut PAS écrire, la ligne du cas classé porte son id", () => {
    expect(darfSchreiben("fahrgemeinschaft", "statistiker"),
      "le profil de l'essai doit être un profil qui lit sans écrire").toBe(false);
    const m = markup("statistiker");
    // Le bouton de retour n'est pas rendu : c'est bien le cas nu qu'on mesure.
    expect(m).not.toContain('data-anker="fg-problem-wieder-oeffnen"');
    expect(m).toContain("✓ Geklärt");
    expect(m.split(`data-id="${ID_KLAR}"`).length - 1, "l'id du cas classé, une fois").toBe(1);
  });

  it("② les deux listes se lisent désormais de la même façon : la ligne porte l'id, pas seulement le bouton", () => {
    const m = markup("einsatzleiter");
    expect(darfSchreiben("fahrgemeinschaft", "einsatzleiter")).toBe(true);
    const ligneOffen = m.split(`data-id="${ID_OFFEN}"`).length - 1;   // la ligne + son bouton « klären »
    expect(ligneOffen).toBe(2);
    const ligneKlar = m.split(`data-id="${ID_KLAR}"`).length - 1;     // la ligne + son bouton « wieder öffnen »
    expect(ligneKlar).toBe(2);
    expect(m).toContain('data-anker="fg-problem-wieder-oeffnen"');
  });

  it("③ l'attribut est posé SUR la ligne du key, sans commentaire, et le fichier garde son compte de lignes", () => {
    const src = readFileSync(join(RACINE, DATEI), "utf8");
    expect(src.split("\n")).toHaveLength(106);   // 105 lignes + la dernière vide
    const ligne = src.split("\n").find((l) => l.includes('className="drow dim"'));
    expect(ligne).toContain("key={p.id}");
    expect(ligne).toContain("data-id={p.id}");
    expect(ligne, "un commentaire est une insertion").not.toContain("//");
    // Et la ligne sœur n'a pas changé : son ancre et son id sont toujours là.
    expect(src).toContain('className="drow" data-anker="einsatzleiter-fg-fahrer-fehlt" data-id={p.id}');
  });
});
