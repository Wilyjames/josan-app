// ============================================================
//  SIM5 · SOLL-X18-DST (volet App.jsx) — LA DIFFÉRENCE AFFICHÉE SUR
//  /plan CONNAÎT LE JOUR DE SA SCHICHT.
//
//  LA DÉCISION, ET ELLE EST DE PROPRIETAIRE (21.10.2026 au soir, reprise dans
//  `CONSIGNES-SIM5.md` §0 bis) : « Tranche en heures écoulées : la nuit
//  du 25.10 compte le temps réellement écoulé (la nuit fait 9 h de
//  présence réelle), pour le repos et la paie. » Le Soll est donc : une
//  vacation qui enjambe un changement d'heure se compte en temps
//  RÉELLEMENT ÉCOULÉ.
//
//  CE QUE LA DÉCISION A DÉJÀ PRODUIT. O2 a aligné les quatre lectures de
//  `src/lib` sur `minutenSeitBasis` ; O3 a branché `spanneMinuten`,
//  `istAbweichung` et `istMeldung` (`modules/durchfuehrung/differenz.js`)
//  sur les minutes réellement écoulées, avec un paramètre `datum`
//  FACULTATIF — sans lui, la lecture d'avant tient intacte, et rien ne
//  casse. Les trois appelants de modules passent déjà le jour.
//
//  CE QUI MANQUAIT, ET QUE CE BANC TIENT. Les DEUX appels d'`App.jsx`
//  connaissent eux aussi le jour de la Schicht — ils s'en servent à la
//  ligne voisine pour le mois, pour le verrou de clôture, pour
//  `schichtDatum` du journal — et ne le passaient pas. La différence
//  affichée sur `/plan` et celle écrite au journal se comptaient donc
//  encore AU TOUR D'HORLOGE, la seule lecture que la décision écarte.
//
//  CE QUE ÇA COÛTE, EN CLAIR. Nuit du 24 au 25.10.2026, Schicht prévue
//  22:00–06:00 : elle dure 9 heures réelles, pas 8. Un homme qui s'arrête
//  à 23:30 a manqué 7 h 30, pas 6 h 30. Sans le jour, l'écran lui affiche
//  « -6:30 » et c'est ce chiffre-là qui part au Lohn. Fin mars, la nuit
//  de 23 heures fait la même erreur en sens inverse.
//
//  ⚠ LE BANC NE MESURE PAS L'ÉCRAN, ET LE DIT. Monter `/plan` demanderait
//  un DOM ; la maison n'en a pas en banc (pas de jsdom). Ce banc lit donc
//  DEUX choses : la SOURCE des deux appels — le jour y est-il passé — et
//  le MOTEUR — ce jour change-t-il vraiment le chiffre. Les deux
//  ensemble prouvent le mécanisme ; la relecture à l'écran appartient à
//  la ligne de mesure.
// ============================================================
import { describe, expect, it } from "vitest";
import { istAbweichung, istMeldung } from "../modules/durchfuehrung/differenz.js";
import { quelle } from "./_quelle.js";
// Le jour d'une Schicht au Wochenplan est le jour LOCAL de l'appareil, à Berlin (changement d'heure). Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

// T37 (M2.s-maplan37) : l'écran /plan (MaPlan) est sorti d'App.jsx vers src/modules/ma/MaPlan.jsx (T36),
// corps octet pour octet (E1). Ses deux appels sont partis avec lui, inchangés. `quelle()` = App.jsx PUIS
// chaque module sorti : ①② trouvent l'appel où il vit, ③ compte sur App.jsx ET les modules sortis.
const APP = quelle();

/** La nuit où l'horloge recule : 24 → 25.10.2026, 25 heures. */
const NACHT_LANG = "2026-10-24";
/** Et celle où elle avance : 27 → 28.03.2027, 23 heures. */
const NACHT_KURZ = "2027-03-27";

const PLAN = { von: "22:00", bis: "06:00" };

describe("X18 · les deux appels d'App.jsx passent le jour de la Schicht", () => {
  it("① `istMeldung` — celui qui ÉCRIT la différence au journal", () => {
    const appel = APP.slice(APP.indexOf("istMeldung({"), APP.indexOf("istMeldung({") + 160);
    expect(APP.indexOf("istMeldung({"), "l'appel a disparu d'App.jsx").toBeGreaterThan(-1);
    expect(appel, "sans `datum`, la différence écrite au Lohn se compte au tour d'horloge")
      .toMatch(/datum:/);
  });

  it("② `istAbweichung` — celui qui MONTRE la différence sur la cellule du plan", () => {
    const appel = APP.slice(APP.indexOf("istAbweichung({"), APP.indexOf("istAbweichung({") + 160);
    expect(APP.indexOf("istAbweichung({"), "l'appel a disparu d'App.jsx").toBeGreaterThan(-1);
    expect(appel, "sans `datum`, la cellule affiche un chiffre que la décision de Proprietaire écarte")
      .toMatch(/datum:/);
  });

  it("③ et il n'y a toujours que ces DEUX appels : un troisième, muet, rouvrirait le trou", () => {
    expect([...APP.matchAll(/istMeldung\(\{/g)].length, "un second `istMeldung` dans App.jsx").toBe(1);
    expect([...APP.matchAll(/istAbweichung\(\{/g)].length, "un second `istAbweichung` dans App.jsx").toBe(1);
  });
});

// ------------------------------------------------------------
//  POURQUOI CE JOUR CHANGE QUELQUE CHOSE — sinon le passer serait un
//  geste décoratif, et un banc de source seul ne le dirait pas.
//
//  ⚠ ET LE CAS QUI NE BOUGE PAS EST LE PIÈGE. Quand le plan ET le réel
//  enjambent tous deux la même nuit, les soixante minutes s'ajoutent des
//  deux côtés et la DIFFÉRENCE est la même : 22:00–06:00 contre
//  22:00–05:00 vaut -1:00 avec ou sans le jour. Une mesure qui n'aurait
//  regardé que ce cas-là aurait conclu « le jour ne sert à rien » et
//  refermé le dossier. L'écart naît quand UN SEUL des deux enjambe.
// ------------------------------------------------------------
describe("X18 · le jour change le chiffre, et on sait exactement quand", () => {
  it("④ la nuit de 25 heures : un départ à 23:30 manque 7 h 30, pas 6 h 30", () => {
    const ist = { von: "22:00", bis: "23:30" };
    expect(istAbweichung({ plan: PLAN, ist }).text, "la lecture au tour d'horloge, celle d'avant").toBe("-6:30");
    expect(istAbweichung({ plan: PLAN, ist, datum: NACHT_LANG }).text,
      "la nuit du 24 au 25.10.2026 dure 9 heures : c'est la décision de Proprietaire").toBe("-7:30");
  });

  it("⑤ la nuit de 23 heures, en sens inverse — la règle vaut les deux saisons", () => {
    const ist = { von: "22:00", bis: "23:30" };
    expect(istAbweichung({ plan: PLAN, ist, datum: NACHT_KURZ }).text,
      "fin mars la nuit perd une heure, et le manque rétrécit d'autant").toBe("-5:30");
  });

  it("⑥ `istMeldung` porte le même chiffre que la cellule — une seule vérité", () => {
    const ist = { von: "22:00", bis: "23:30" };
    const sans = istMeldung({ vorher: null, plan: PLAN, ist });
    const avec = istMeldung({ vorher: null, plan: PLAN, ist, datum: NACHT_LANG });
    expect(sans.abw.minuten, "ce que le journal écrivait").toBe(-390);
    expect(avec.abw.minuten, "ce qu'il écrit maintenant, et qui part au Lohn").toBe(-450);
    expect(avec.nachherText, "le texte de la plage ne change pas : ce sont les minutes qui comptent")
      .toBe("22:00–23:30");
  });

  it("⑦ une nuit ordinaire ne bouge pas d'une minute — la décision ne déborde pas", () => {
    const ist = { von: "22:00", bis: "23:30" };
    expect(istAbweichung({ plan: PLAN, ist, datum: "2026-10-20" }).text,
      "hors changement d'heure, le temps écoulé EST le tour d'horloge").toBe("-6:30");
  });

  it("⑧ et sans jour, rien ne casse : la lecture d'avant tient intacte", () => {
    expect(istAbweichung({ plan: PLAN, ist: { von: "22:00", bis: "23:30" }, datum: null }).text).toBe("-6:30");
    expect(istAbweichung({ plan: PLAN, ist: { von: "22:00", bis: "23:30" }, datum: "pas une date" }).text).toBe("-6:30");
  });
});
