// ============================================================
//  13.08 · DÉFAUT n°118 — UN GESTE, TROIS TRACES.
//
//  S-143 : « le MA confirme deux fois de suite → une seule décision ».
//
//  MESURÉ EN PRODUCTION, `FINALTEST-BAU-S143` (samedi 15.08, planifiée exprès
//  pour ce scénario). Trois clics rapides sur « ✓ Bestätigen » :
//
//      state:conf2     → 3 écritures
//      state:eventlog  → 3 lignes pour la même Schicht
//      state:notifv2   → 4 notifications
//
//  La DÉCISION restait unique : l'écran affichait un seul « ✓ bestätigt ».
//  Ce n'est donc pas la donnée qui était fausse — c'est le JOURNAL.
//  L'Einsatzleitung recevait trois cloches pour une seule confirmation, et le
//  Verlauf, dont le seul métier est de dire QUI A FAIT QUOI, montrait trois
//  actes là où il n'y en avait eu qu'un. Un journal qui compte mal est pire
//  qu'un journal vide : on s'y fie.
//
//  POURQUOI LE GARDE-FOU EXISTANT NE GARDAIT RIEN.
//  Le bouton portait déjà `disabled={busy}`. Mais `setBstBusy(true)` est un
//  état React : il ne s'applique qu'au rendu suivant. Les trois clics partent
//  dans le même tick, tous avant ce rendu. Un verrou qui s'arme trop tard ne
//  garde rien — et il rassure, ce qui est pire.
//
//  Le verrou est donc SYNCHRONE (`useRef`), posé à la première ligne du
//  gestionnaire, avant le moindre `await`. Il se relâche dans un `finally` :
//  un vrai second geste — changer d'avis, refuser après avoir confirmé —
//  doit rester possible. **Ce verrou ferme la rafale, pas la porte.**
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();

/** La portion du fichier qui porte les réponses de confirmation. */
const bloc = (() => {
  const i = APP.indexOf("const antworte=async");
  const j = APP.indexOf("const[open,setOpen]", i);
  return APP.slice(i, j > i ? j : i + 3000);
})();

describe("n°118 · la rafale de clics ne laisse qu'une trace", () => {
  it("① un verrou SYNCHRONE existe — un useRef, pas un useState", () => {
    expect(APP).toMatch(/const\s+bstLaufend\s*=\s*useRef\(\s*new Set\(\)\s*\)/);
  });

  it("② il est posé AVANT le premier await du gestionnaire", () => {
    const posee = bloc.indexOf("bstLaufend.current.add");
    const attente = bloc.indexOf("await best.antworten");
    expect(posee, "le verrou doit exister").toBeGreaterThan(-1);
    expect(posee, "s'armer après l'await ne garderait rien").toBeLessThan(attente);
  });

  it("③ le second clic du même geste repart sans rien écrire", () => {
    expect(bloc).toMatch(/if\(bstLaufend\.current\.has\(schluessel\)\)return/);
  });

  it("④ la clé distingue les gestes — jour, bloc, Baustelle, statut", () => {
    const m = bloc.match(/const schluessel=`([^`]+)`/);
    expect(m, "sans clé, un verrou global bloquerait aussi les autres Schichten").toBeTruthy();
    for (const part of ["tag", "block", "baustelle", "status"])
      expect(m[1], part).toContain(part);
  });

  it("⑤ le verrou se relâche TOUJOURS — même quand la commande refuse", () => {
    expect(bloc, "sans `finally`, un refus figerait la Schicht pour de bon")
      .toMatch(/finally\{bstLaufend\.current\.delete\(schluessel\)/);
  });

  it("⑥ changer d'avis reste possible : la clé porte le statut", () => {
    // « bestaetigt » et « abgelehnt » donnent deux clés différentes : confirmer
    // puis refuser n'est pas une rafale, c'est une décision nouvelle.
    const m = bloc.match(/const schluessel=`([^`]+)`/);
    expect(m[1]).toContain("status");
  });

  it("⑦ « Ganze Woche bestätigen » est protégé aussi", () => {
    const d = APP.indexOf("const wocheOk=async");
    const w = koerperAb(APP, d);
    expect(w, "trois clics feraient trois fois le tour de la semaine")
      .toMatch(/if\(bstLaufend\.current\.has\("woche"\)\)return/);
    expect(w).toMatch(/finally\{bstLaufend\.current\.delete\("woche"\)/);
  });

  it("⑧ `bstBusy` reste — les deux rôles ne se remplacent pas", () => {
    // L'un grise le bouton (ce que l'utilisateur voit), l'autre ferme la
    // rafale (ce qui protège le journal). Retirer l'un pour l'autre serait
    // refaire le défaut dans l'autre sens.
    expect(bloc).toMatch(/setBstBusy\(true\)/);
    expect(bloc).toMatch(/setBstBusy\(false\)/);
  });
});
