// ============================================================
//  16.08 · TEST 17 · DÉFAUT n°184 — UNE SCHICHT ANNULÉE GARDAIT SES
//  ACTIONS DANS LA VUE DU MITARBEITER.
//
//  Joué en production le 16.08, `Mitarbeiter-Ansicht` de `T4-MA-STORNO`
//  (accessible depuis la Disposition, sans mot de passe), KW 34. Relevé
//  dans le DOM — le canvas de capture ne compositait pas, APP_TRAPS le
//  prévoit et impose de lire le DOM et de le dire :
//
//      P-TEST17-STORNO  07:00-15:00  STORNIERT  100 SI
//      📄 LN: fehlt   [hochladen]  [digital erfasst ✓]
//      [⚠ Problem auf dieser Baustelle melden]
//      [✋ Kann nicht — Einsatzleitung informieren]
//
//  La pastille dit STORNIERT, et juste en dessous l'app :
//    · réclame un Leistungsnachweis — un justificatif de PRESTATION pour
//      une journée qui n'a pas eu lieu ;
//    · propose de se décommander d'une Schicht déjà annulée.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. Le statut est lu
//  par la PASTILLE, pas par les ACTIONS. Et le voisin immédiat le lisait
//  déjà : le bloc « 🕒 Ist / Zeiten erfassen », UNE LIGNE plus bas, porte
//  `dd && dd<=new Date() && e.wirk.zaehlt`. La garde était à portée de
//  regard.
//
//  C'est le même motif que le S-077 (« la cloche demandait de confirmer une
//  Schicht déjà annulée »), retourné : là le plan avait raison et la cloche
//  non ; ici la pastille a raison et les boutons non.
//
//  DECISION — la garde est `geplanteSchicht(e)`, pas `e.wirk.zaehlt` :
//  `zaehlt` est FAUX pour une Schicht simplement NON CONFIRMÉE, et c'est
//  précisément là qu'un Mitarbeiter a besoin du bouton « Kann nicht ». On
//  retire les actions des Schichten ANNULÉES, jamais de celles qui
//  attendent une réponse.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { geplanteSchicht } from "../lib/woche.js";
import { quelle } from "./_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const SRC = quelle();
// APP_TRAPS / contrat : on dépouille les commentaires de LIGNE seulement.
// Retirer les blocs /* */ sur ce fichier avale du code (piège payé le 16.08).
const CODE = SRC.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle qui décide, seule.
// ------------------------------------------------------------
describe("n°184 · UNIT — qui garde ses actions, qui les perd", () => {
  it("① une Schicht ordinaire garde ses actions", () => {
    expect(geplanteSchicht({ wirk: { zaehlt: true } })).toBe(true);
  });

  it("② ⭐ une Schicht annulée les perd", () => {
    expect(geplanteSchicht({ wirk: { zaehlt: false } })).toBe(false);
  });

  it("③ ⭐ mais une Schicht NON CONFIRMÉE les garde — c'est là qu'on en a besoin", () => {
    // le piège du correctif : `wirk.zaehlt` seul aurait retiré « Kann nicht »
    // à quelqu'un qui n'a pas encore répondu.
    expect(geplanteSchicht({ wirk: { zaehlt: false }, unbestaetigt: true })).toBe(true);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la carte du Mitarbeiter, dans le vrai source.
//  Sens 1 (statut -> écran) : les trois blocs d'action consultent la règle.
//  Sens 2 (écran -> statut) : ce que la carte affiche déjà correctement —
//    la pastille et le bloc « Ist » — n'a pas bougé.
// ------------------------------------------------------------
describe("n°184 · KETTE — les trois actions de la carte lisent le statut", () => {
  it("④ ⭐ le bloc LN ne s'ouvre plus sur une Schicht annulée", () => {
    expect(CODE.includes("if(!darfLn||!geplanteSchicht(e))return null;"),
      "le LN atteste d'une prestation : pas de prestation, pas de LN").toBe(true);
  });

  // n°303 (21.08) — LES DEUX LITTÉRAUX ONT BOUGÉ, PAS LA RÈGLE. Wortlaut 162
  // rend la vue empruntée muette : les deux boutons portent désormais
  // `{...gesperrt}` entre leur classe et leur `onClick`. La garde de CE banc —
  // `geplanteSchicht(e)&&`, « une Schicht annulée ne garde pas ses actions » —
  // est intacte et reste vérifiée telle quelle.
  // r363.6 (31.10) — LE LITTÉRAL DE « Kann nicht » A BOUGÉ UNE SECONDE FOIS,
  // PAS LA RÈGLE. MA-Premium (`feat/ma-start-premium`, GRÜN K1-PRÜFER-R23,
  // #43 6543071447 : « Die Klasse `ma-kann-nicht` ersetzt die feste Creme im
  // `style=` ») remplace le style en ligne par la classe `ma-kann-nicht`. La
  // garde `geplanteSchicht(e)&&` devant le bouton est intacte : on suit le
  // littéral, on ne desserre rien (toujours deux boutons gardés, ni plus ni moins).
  it("⑤ ⭐ les deux boutons d'action sont gardés par la MÊME règle", () => {
    const problem = CODE.indexOf('{geplanteSchicht(e)&&<button className="btn-problem" {...gesperrt} onClick=');
    const kann = CODE.indexOf('{geplanteSchicht(e)&&<button className="btn-problem ma-kann-nicht" {...gesperrt}');
    expect(problem, "« Problem melden » doit être gardé").toBeGreaterThan(0);
    expect(kann, "« Kann nicht » doit être gardé").toBeGreaterThan(0);
    expect(problem).not.toBe(kann);
  });

  it("⑥ la règle vient de woche.js — pas d'une condition réécrite sur place", () => {
    expect(CODE.includes("geplanteSchicht, AUSLASTUNG_SEUIL_H"),
      "importée de la source unique, comme pour le n°177").toBe(true);
    const inline = CODE.match(/\(e\.wirk\.zaehlt\s*\|\|\s*e\.unbestaetigt\)/g) || [];
    expect(inline.length, "aucune ré-implémentation locale de la règle").toBe(0);
  });

  it("⑦ ⭐ le bloc « Ist » garde SA propre garde — on n'a pas touché au voisin", () => {
    // Il doit rester sur `wirk.zaehlt` : saisir des heures réelles n'a de sens
    // que si la Schicht compte. Le confondre avec `geplanteSchicht` ouvrirait
    // la saisie sur une Schicht non confirmée.
    expect(CODE.includes("{dd&&dd<=new Date()&&e.wirk.zaehlt&&(()=>{const rec=ist[e.id];"))
      .toBe(true);
  });

  it("⑧ la pastille de statut n'a pas été touchée — elle avait raison", () => {
    expect(CODE.includes('statusWirkung'), "le rendu du statut reste en place").toBe(true);
  });

  it("⑨ ⭐ les trois gardes DE LA CARTE, et pas une de plus", () => {
    // Compter `geplanteSchicht(e)` dans TOUT le fichier serait un compteur de
    // distance, pas de structure : le n°188 a légitimement ajouté la même
    // règle ailleurs (la barre des mois du Lohn), et ce banc est devenu rouge
    // sans qu'aucune garde de la carte n'ait bougé. On compte donc les TROIS
    // formes précises qui gardent la carte du Mitarbeiter.
    const gardes = [
      "if(!darfLn||!geplanteSchicht(e))return null;",
      '{geplanteSchicht(e)&&<button className="btn-problem" {...gesperrt} onClick=',
      '{geplanteSchicht(e)&&<button className="btn-problem ma-kann-nicht" {...gesperrt}',
    ];
    for (const g of gardes)
      expect(CODE.includes(g), `garde manquante : ${g.slice(0, 46)}…`).toBe(true);
    // et aucune quatrième garde ne s'est glissée dans la carte
    const inDerKarte = (CODE.match(/geplanteSchicht\(e\)\)?&&<button className="btn-problem[ "]/g) || []).length;
    expect(inDerKarte, "deux boutons gardés, pas trois").toBe(2);
  });
});
