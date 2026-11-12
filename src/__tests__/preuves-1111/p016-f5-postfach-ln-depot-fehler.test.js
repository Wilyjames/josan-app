// BANC (rouge sur la prod 145305cc56, vert avec le correctif) : le Teamleiter dépose un LN au Baustellen-Postfach, le dépôt RÉUSSIT (fichier, state:ln, Datencenter) mais l'écran crie « Keine Berechtigung: Rolle „teamleiter“ hat kein Schreibrecht „Einsatztabelle“ » — à verdir par la correction dans src/modules/dateien/components/BaustellenPostfach.jsx (addLn l.360-363) et src/modules/dateien/logic.js (nouvelle `lnPlanMarkeSetzen`)
// ============================================================
//  PARCOURS 016 (11.11.2026) · Teamleiter · Dokumente (dépôt) — F5.
//
//  JOUÉ DANS L'APP (build local, monde de banc, 390×844) : Baustellen-Postfach
//  › « Diese KW » › Leistungsnachweis › choisir un PDF › « 📎 LN hochladen »
//  (double tap). Résultat : le fichier est rangé UNE fois (file:…, state:ln,
//  le Datencenter passe à « Alle (4) » avec ln-test.pdf, le Postfach dit
//  « ohne LN: 0 ») — et pourtant un toast rouge, deux fois : « Keine
//  Berechtigung: Rolle „teamleiter“ hat kein Schreibrecht „Einsatztabelle“ —
//  den Plan schreibt die Einsatzplanung ». Le Teamleiter croit l'envoi raté
//  et recommence. (console : « [plan] Woche nicht gespeichert ».)
//
//  CAUSE. addLn (BaustellenPostfach.jsx l.327-371) offre le geste sur la
//  garde `dateien` (l.692, useSchreibWache("dateien")), puis, après
//  lnHochladen + boxManuellZuordnen, pose AUSSI la marque `ln = "X"` dans la
//  semaine du plan (l.360-363, updateWeek → App.jsx l.2383 aufFehler → toast)
//  — une écriture `plan` que le Teamleiter n'a pas (« Nur Lesen — der
//  Wochenplan wird von der Einsatzplanung gepflegt »). La marque n'est pas
//  nécessaire à la lecture : postfachLn (dateien/logic.js l.239) lit déjà
//  l'enregistrement de state:ln.
//
//  CORRECTION PROPOSÉE. dateien/logic.js :
//    export function lnPlanMarkeSetzen(updateWeek, z) {
//      if (typeof updateWeek !== "function" || schreibWacheFehler("plan", "lnMarke")) return false;
//      updateWeek(z.wi, (ww) => { const b = ww.blocks[z.bi]; if (!b) return; z.tage.forEach((d) => { if (b.days[d]) b.days[d].ln = "X"; }); });
//      return true;
//    }
//  (schreibWacheFehler : verwaltung/components/schreibWache.js l.53, la même
//  garde que le bouton) ; BaustellenPostfach.jsx l.360-363 → une ligne
//  `lnPlanMarkeSetzen(updateWeek, z);` + trois lignes vides (compte de lignes gardé).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as dateienLogic from "../../modules/dateien/logic.js";
import { schreibWacheFehler } from "../../modules/verwaltung/components/schreibWache.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";

const als = (drole) => { setSchreibRechteAktuell(null); setVerlaufAkteur({ name: "Bank " + drole, rolle: drole, drole }); };
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

const Z = { wi: 0, bi: 0, tage: [0, 1] };
const markeVersuch = (drole) => {
  als(drole);
  const aufrufe = [];
  const setze = dateienLogic.lnPlanMarkeSetzen;
  // Aujourd'hui : addLn appelle updateWeek sans condition (l.360).
  if (typeof setze !== "function") { aufrufe.push(Z.wi); return aufrufe; }
  setze((wi) => aufrufe.push(wi), Z);
  return aufrufe;
};

describe("Parcours 016 · F5 — un dépôt de LN réussi ne crie pas « Keine Berechtigung »", () => {
  it("① garde (vert) : le Postfach OFFRE le dépôt au Teamleiter (garde `dateien`)", () => {
    als("teamleiter");
    expect(schreibWacheFehler("dateien", "fotoHinzufuegen")).toBeNull();
  });
  it("② garde (vert) : la porte du plan le REFUSE au Teamleiter", () => {
    als("teamleiter");
    expect(schreibWacheFehler("plan", "lnMarke")).toBeTruthy();
  });
  it("③ Teamleiter : le dépôt ne tente pas l'écriture du plan qu'on lui refuse", () => {
    expect(markeVersuch("teamleiter"), "updateWeek part, la porte refuse, toast rouge après un dépôt réussi").toEqual([]);
  });
  it("④ Administrator : la marque du plan est toujours posée", () => {
    expect(markeVersuch("master")).toEqual([0]);
  });
});
