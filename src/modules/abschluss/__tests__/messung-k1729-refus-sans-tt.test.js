// ============================================================
//  03.09.2026 (soir) · MESURE K-1729 — DES REFUS ARRIVENT À L'ÉCRAN SANS
//  PASSER PAR `tt()`.
//
//  DOCTRINE DU MESUREUR : ce banc ne répare rien. Il rend, avec
//  `react-dom/server`, le MARKUP EXACT que produit le point unique d'affichage
//  des toasts (`legacy/App.jsx` l. 1343 :
//    `<div className={"toast "+t.type}>{t.msg}</div>`),
//  nourri par des messages venus de PORTES RÉELLES qui refusent
//  aujourd'hui (`abschlussRepository.schliessen`, `schreibRechteFehler`),
//  langue active FRANÇAIS — et compare au texte que `tt()` en ferait.
//
//  Les deux cas ci-dessous prennent des chemins où le point d'affichage
//  (`toast(e.message)` / `toast(fehler,"warn")`) ne passe PAS par `tt()` —
//  contrairement à `rolleFehler` (même fichier, l. 51-54) qui, lui, s'enveloppe
//  déjà dans `tt()` AU MOMENT DU THROW (dette assumée différente, pas mesurée
//  ici).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";
import { schreibRechteFehler } from "../../../lib/roles.js";
import { tt, setActiveLang } from "../../../i18n.js";

// LE POINT UNIQUE D'AFFICHAGE — copié à l'identique de `legacy/App.jsx` l. 1343.
// Un banc qui invente sa propre div ne mesurerait pas l'écran ; celle-ci EST
// l'écran.
const ToastDiv = ({ t }) => createElement("div", { className: "toast " + t.type }, t.msg);
const rendu = (msg, type = "err") => renderToStaticMarkup(createElement(ToastDiv, { t: { msg, type } }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("fr");
});
afterEach(() => setActiveLang("de"));

describe("K-1729 — un refus produit par une porte réelle atteint le markup du toast SANS traduction", () => {
  it("abschlussRepository.schliessen(mois déjà fermé) : `e.message` brut à l'écran, alors que le catalogue connaît sa traduction", async () => {
    const args = { monat: "2026-01", akteur: "P-K1729", rolle: "master" };
    await abschlussRepository.schliessen(args);           // 1ère fermeture : passe
    let message = null;
    try { await abschlussRepository.schliessen(args); }    // 2e fermeture : refusée
    catch (e) { message = e.message; }
    expect(message, "la porte réelle refuse bien la double clôture").toBe("Monat ist bereits geschlossen");

    // CE QUE L'ÉCRAN AFFICHE VRAIMENT (MonatsAbschluss.jsx l. 89 :
    // `catch(e){toast(e.message,"err")}`, App.jsx l. 1343 pour le rendu) —
    // langue active FRANÇAIS.
    const markup = rendu(message);
    expect(markup, "K-1729 vit : le toast reste en ALLEMAND alors que la langue active est fr")
      .toContain("Monat ist bereits geschlossen");

    // Preuve que ce n'est pas une dette de TRADUCTION (le catalogue a le
    // mot) mais de BRANCHEMENT (personne n'appelle `tt()` sur ce chemin) :
    expect(tt(message), "le catalogue connaît déjà la phrase").toBe("Le mois est déjà clôturé");
    expect(rendu(tt(message)), "si le point d'affichage appelait tt(), l'écran dirait juste")
      .toContain("Le mois est déjà clôturé");
  });

  it("rechteSetzen (App.jsx l. 9696-9698) : `schreibRechteFehler` brut à l'écran — un motif du catalogue tronqué par l'absence de tt()", () => {
    // Exactement la porte que `rechteSetzen` interroge avant d'écrire
    // (App.jsx l. 9696 : `const fehler=schreibRechteFehler(bereich,liste); if(fehler){toast(fehler,"warn");return;}`).
    const fehler = schreibRechteFehler("bestaetigung", []);
    expect(fehler).toBe("Mindestens eine Rolle wählen — eine leere Liste ändert nichts (Standard bleibt).");

    const markup = rendu(fehler, "warn");
    expect(markup, "K-1729 vit : le motif reste en ALLEMAND en langue fr")
      .toContain("Mindestens eine Rolle wählen");

    // La clef existe bien au catalogue (repli `tt()` sur le fragment avant
    // « — », i18n.js l. 2723) : appelée, elle traduirait au moins la tête de
    // la phrase — preuve supplémentaire que le manque est un branchement,
    // pas une traduction absente.
    expect(tt(fehler)).toContain("Choisissez au moins un rôle");
    expect(tt(fehler)).not.toContain("Mindestens eine Rolle wählen");
  });
});
