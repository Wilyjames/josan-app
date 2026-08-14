// ============================================================
//  E3 · U3.3 — LA TÂCHE EST PROPOSÉE, DATÉE SUR LA SCHICHT, ET NE MEURT
//              JAMAIS EN SILENCE.
//
//  Contrat, verbatim :
//
//      « Aufgaben are PROPOSED (autoTodos pattern), taken over by a named
//        owner. deadline computed from the SCHICHT date, never from today.
//        the proposal dies when its cause dies. an untaken proposal
//        escalates after N days — it never dies in silence. »
//
//  ─────────────────────────────────────────────────────────────
//  DÉFAUT n°154 — l'échéance qui poursuit l'observateur.
//
//  `todo/logic.js:autoTodos` calcule ses SEPT échéances depuis `now`.
//  Sonde exécutée avant d'écrire une ligne, sur une Schicht du 19.08 :
//
//      radar le 14.08 -> échéance 15.08 · überfällig: false
//      radar le 20.08 -> échéance 21.08 · überfällig: false  (Schicht passée)
//      radar le 30.09 -> échéance 01.10 · überfällig: false  (six semaines après)
//
//  Et comme une proposition NON REPRISE n'est persistée nulle part
//  (`vorschlagKey` n'est stocké qu'une fois reprise), elle est re-dérivée à
//  chaque rendu avec une échéance neuve. Donc `istUeberfaellig` ne peut
//  JAMAIS être vrai pour elle : jamais en retard, donc jamais d'escalade.
//
//  Ce n'est pas un oubli, c'est pire : le mécanisme A L'AIR de marcher.
//  L'échéance s'affiche, `istUeberfaellig` existe et est câblée — elle ne
//  peut simplement pas se déclencher. Un cadran resté au vert parce qu'il
//  n'est branché à rien.
//  ─────────────────────────────────────────────────────────────
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  l'échéance vient de la SCHICHT — regarder plus tard ne la déplace pas.
//   F2  n°154, reproduit et fermé : une proposition en retard le RESTE.
//   F3  la proposition se souvient de sa première apparition ; c'est la
//       seule chose qui rende « escalade après N jours » calculable.
//   F4  l'escalade MONTE avec les jours et ne redescend pas toute seule.
//   F5  sans estampille on ne sait pas depuis quand : `RUHIG`, jamais un
//       palier inventé — et l'appelant reçoit de quoi savoir la fois d'après.
//   F6  la proposition meurt quand sa cause meurt.
//   F7  un cas revenu repart à zéro : prétendre « en attente depuis 40
//       jours » alors qu'il était réglé pendant 39 serait un chiffre faux.
//   F8  PROPOSÉE : aucune ne naît avec un propriétaire.
//   F9  la reprise exige un nom — « übernommen von (leer) » ne se relit pas.
//   F10 une Schicht sans date ne fabrique pas d'échéance inventée.
//   F11 pas d'homonyme : `fristUeberschritten` ne peut pas être confondue
//       avec l'`istUeberfaellig` de koordination, qui prend un TODO.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  FALL_ART, FALL_STATUS, fallAnlegen, fristAusSchicht, fristUeberschritten,
  eskalation, ESKALATION, ESKALATION_TAGE, aufgabenVorschlaege,
  vorschlagUebernehmen, vorschlagKeyVon,
} from "../logic.js";

const SCHICHT = "2026-08-19";
const CAS = fallAnlegen({
  art: FALL_ART.UNTERKUNFT, baustelle: "T4-BAU-STORNO", datum: SCHICHT,
  betroffene: ["ma-anna", "ma-bernd"], zielBereich: "unterkunft",
});

describe("U3.3 — l'échéance vient de la Schicht, l'escalade de la mémoire", () => {
  it("F1 · l'échéance vient de la Schicht — regarder plus tard ne la déplace pas", () => {
    // C'est le coeur de n°154 : un point fixe dans le MONDE, pas dans
    // l'observateur.
    expect(fristAusSchicht(SCHICHT, 1)).toBe("2026-08-18");
    expect(fristAusSchicht(SCHICHT, 3)).toBe("2026-08-16");

    for (const jour of ["2026-08-01", "2026-08-19", "2026-09-30"]) {
      const { vorschlaege } = aufgabenVorschlaege([CAS], { heute: jour });
      expect(vorschlaege[0].frist, `observe le ${jour}`).toBe("2026-08-18");
    }
  });

  it("F2 · n°154 reproduit et fermé : en retard, ça le RESTE", () => {
    // L'ancien comportement mesuré : radar le 30.09 -> echeance 01.10,
    // ueberfaellig false. Six semaines APRES la Schicht.
    const tard = aufgabenVorschlaege([CAS], { heute: "2026-09-30" }).vorschlaege[0];
    expect(tard.frist).toBe("2026-08-18");
    expect(tard.ueberfaellig, "six semaines apres, c'est en retard").toBe(true);

    // …et ca ne se « repare » pas en regardant encore plus tard
    const encore = aufgabenVorschlaege([CAS], { heute: "2026-12-25" }).vorschlaege[0];
    expect(encore.ueberfaellig).toBe(true);
    expect(encore.frist).toBe(tard.frist);
  });

  it("F3 · la proposition se souvient de sa première apparition", () => {
    // Sans cette memoire, « escalade apres N jours » n'a RIEN a compter.
    const p1 = aufgabenVorschlaege([CAS], { heute: "2026-08-10" });
    const key = vorschlagKeyVon(CAS);
    expect(p1.seit[key]).toBe("2026-08-10");
    expect(p1.vorschlaege[0].seitTag).toBe("2026-08-10");

    // dix jours plus tard, avec la memoire rendue : l'age est REEL
    const p2 = aufgabenVorschlaege([CAS], { heute: "2026-08-20", seit: p1.seit });
    expect(p2.vorschlaege[0].seitTag, "la premiere vue ne bouge pas").toBe("2026-08-10");
    expect(p2.vorschlaege[0].eskalationTage).toBe(10);
  });

  it("F4 · l'escalade monte avec les jours et ne redescend pas toute seule", () => {
    expect(eskalation("2026-08-10", "2026-08-10").stufe).toBe(ESKALATION.RUHIG);
    expect(eskalation("2026-08-10", "2026-08-12").stufe).toBe(ESKALATION.ERINNERUNG);
    expect(eskalation("2026-08-10", "2026-08-15").stufe).toBe(ESKALATION.DRINGEND);
    expect(eskalation("2026-08-10", "2026-08-20").stufe).toBe(ESKALATION.ALARM);
    // et elle RESTE en alarme : « ne meurt jamais en silence »
    expect(eskalation("2026-08-10", "2027-01-01").stufe).toBe(ESKALATION.ALARM);
    expect(ESKALATION_TAGE).toEqual({ erinnerung: 2, dringend: 5, alarm: 10 });
  });

  it("F5 · sans estampille : RUHIG, jamais un palier inventé", () => {
    // Meme doctrine que U3.2 : sans quoi juger, on ne juge pas. Un palier
    // devine serait un chiffre attache a la lenteur supposee de quelqu'un.
    expect(eskalation(null, "2026-08-20").stufe).toBe(ESKALATION.RUHIG);
    expect(eskalation(null, "2026-08-20").tage).toBe(null);
    expect(eskalation("2026-08-20", "2026-08-10").tage, "date future = pas d'age")
      .toBe(null);

    // …mais l'appelant recoit de quoi SAVOIR la fois d'apres
    const r = aufgabenVorschlaege([CAS], { heute: "2026-08-20" });
    expect(r.seit[vorschlagKeyVon(CAS)]).toBe("2026-08-20");
  });

  it("F6 · la proposition meurt quand sa cause meurt", () => {
    for (const mort of [FALL_STATUS.GELOEST, FALL_STATUS.HINFAELLIG]) {
      const { vorschlaege, seit } = aufgabenVorschlaege([{ ...CAS, status: mort }],
        { heute: "2026-08-20" });
      expect(vorschlaege, `cause ${mort}`).toHaveLength(0);
      expect(Object.keys(seit), "l'estampille part avec elle").toHaveLength(0);
    }
    // vivant, y compris deja repris : la proposition existe
    for (const vif of [FALL_STATUS.OFFEN, FALL_STATUS.UEBERNOMMEN]) {
      const { vorschlaege } = aufgabenVorschlaege([{ ...CAS, status: vif }],
        { heute: "2026-08-20" });
      expect(vorschlaege, `cause ${vif}`).toHaveLength(1);
    }
  });

  it("F7 · un cas revenu repart à zéro", () => {
    // Pretendre « en attente depuis 40 jours » alors que le probleme etait
    // regle pendant 39 d'entre eux serait un chiffre FAUX — et ce chiffre
    // servirait a juger un service.
    const vu = aufgabenVorschlaege([CAS], { heute: "2026-07-01" });
    expect(vu.seit[vorschlagKeyVon(CAS)]).toBe("2026-07-01");

    // resolu : l'estampille disparait
    const mort = aufgabenVorschlaege([{ ...CAS, status: FALL_STATUS.GELOEST }],
      { heute: "2026-07-10", seit: vu.seit });
    expect(Object.keys(mort.seit)).toHaveLength(0);

    // revenu : l'horloge repart d'aujourd'hui, pas du 01.07
    const zurueck = aufgabenVorschlaege([CAS], { heute: "2026-08-10", seit: mort.seit });
    expect(zurueck.vorschlaege[0].seitTag).toBe("2026-08-10");
    expect(zurueck.vorschlaege[0].eskalation).toBe(ESKALATION.RUHIG);
  });

  it("F8 · PROPOSÉE : aucune ne naît avec un propriétaire", () => {
    const { vorschlaege } = aufgabenVorschlaege([CAS], { heute: "2026-08-10" });
    expect(vorschlaege[0].besitzer).toBe("");
  });

  it("F9 · la reprise exige un nom", () => {
    const v = aufgabenVorschlaege([CAS], { heute: "2026-08-10" }).vorschlaege[0];
    for (const vide of ["", "   ", null, undefined]) {
      const r = vorschlagUebernehmen(v, vide);
      expect(r.ok, `« ${vide} » n'est pas une reprise`).toBe(false);
      expect(r.grund).toBe("kein_besitzer");
      expect(r.vorschlag.besitzer).toBe("");
    }
    const ok = vorschlagUebernehmen(v, "  Sabrina K.  ");
    expect(ok.ok).toBe(true);
    expect(ok.vorschlag.besitzer).toBe("Sabrina K.");
  });

  it("F10 · une Schicht sans date ne fabrique pas d'échéance inventée", () => {
    expect(fristAusSchicht("", 1)).toBe("");
    expect(fristAusSchicht(null, 1)).toBe("");
    expect(fristAusSchicht("pas-une-date", 1)).toBe("");
    // …et sans echeance, on ne declare personne en retard
    expect(fristUeberschritten("", "2026-09-30")).toBe(false);
    expect(fristUeberschritten("2026-08-18", "")).toBe(false);
  });

  it("F11 · pas d'homonyme : la fonction ne peut pas être confondue", () => {
    // `koordination/logic.js` exporte deja `istUeberfaellig`, mais elle prend
    // un TODO la ou celle-ci prend une DATE. Deux homonymes aux contrats
    // differents, c'est n152 transpose au code : appeler la mauvaise rendrait
    // `false` en silence — soit exactement la forme de n154.
    expect(typeof fristUeberschritten).toBe("function");
    expect(fristUeberschritten("2026-08-18", "2026-09-30")).toBe(true);
    // …et le contrat est bien celui d'une DATE, pas d'un objet
    expect(fristUeberschritten({ deadline: "2026-08-18" }, "2026-09-30"))
      .toBe(false);
  });
});
