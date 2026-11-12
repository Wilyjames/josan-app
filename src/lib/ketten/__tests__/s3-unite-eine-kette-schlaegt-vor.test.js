// ============================================================
//  S3 · PREMIER ÉTAGE (UNITÉ) — UNE CHAÎNE QUI PROPOSE N'EST PAS UNE CHAÎNE
//  QUI DÉCIDE, ET LA PRÉVISUALISATION DIT TOUT AVANT LE OUI.
//  (Concept concret v1, §6 ; entreprise vivante v1, §10 ; Wortlaut 268, 274.)
//
//  LE MONDE DE CE BANC EST INVENTÉ, ET IL LE RESTE : « Karim Muster » absent
//  le 02.10 à « Musterstadt », remplaçant « Adel Muster ». Le sujet touche des
//  absences, donc des motifs possiblement médicaux : aucun cas ne porte un vrai
//  nom ni un vrai motif.
//
//  CE QUE CE BANC MESURE, ET POURQUOI CHAQUE POINT.
//
//   ① SANS OUI, RIEN. `schrittAusfuehrbar` refuse `ohne_freigabe` avant tout
//      autre examen. Témoin positif : avec le oui et la lage en ordre, elle
//      laisse passer — sinon un banc vert prouverait seulement qu'on refuse
//      tout.
//
//   ② LE OUI COLLECTIF ATTEND LE PROPRIÉTAIRE (§16). `SAMMEL_JA_ERLAUBT` est faux,
//      donc le bouton unique n'autorise QUE l'étape noyau. Le banc mesure
//      AUSSI l'état `true`, pour que la bascule du jour où le propriétaire répond ne
//      soit pas une surprise.
//
//   ③ LE RANG TRANCHE, PAS L'HORLOGE. Deux décisions du même instant à la
//      milliseconde restent ordonnables par leur rang ; `vergleicheEntscheidungen`
//      ne lit même pas `am`, et rend `null` quand un rang manque.
//
//   ④ UNE PRÉCONDITION NON LUE BLOQUE. `null` n'est pas `false` et n'est pas
//      `true` : le refus NOMME ce qui n'a pas été lu.
//
//   ⑤ LA BASE RELUE. Un champ qui a bougé depuis le oui rend l'accord
//      insuffisant POUR CETTE ÉTAPE, et le refus nomme le champ.
//
//   ⑥ SEULES LES ÉTAPES RÉVERSIBLES PROPOSENT UNE ANNULATION, et les autres
//      rendent leur motif.
//
//   ⑦ LA PRÉVISUALISATION N'A AUCUN EFFET et nomme les irréversibles, y
//      compris celui qu'un autre posera (`zielUnumkehrbar`).
//
//   ⑧ LES QUATRE GARDE-FOUS DU §6, chacun dans les deux sens.
//
//   ⑨ L'ALLER ET LE RETOUR DE LA CELLULE, sur la même semaine inventée : la
//      porte de retour a été vérifiée avant qu'on pose celle de l'aller.
//
//   ⑩ LE DOSSIER NE SE FERME PAS PAR LE OUI SEUL, et une condition non lue le
//      laisse ouvert.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  SCHRITT_STAND, SCHRITT_STAND_SICHTBAR, KETTE_STAND, SAMMEL_JA_ERLAUBT,
  KETTE_START_LABEL, SCHRITT_REFUS,
  ketteDefinition, schrittVon, naechsterRang, vergleicheEntscheidungen,
  freigabe, sammelFreigabe, basisSignatur, basisAbweichung, schrittNeu,
  schrittStand, ketteStand, ketteZaehler, schrittAusfuehrbar, schrittUmkehrbar,
  schrittWiederholbar, kettenVorschau, dossierAbschluss, ausfuehrungsSchluessel,
} from "../kette.js";
import {
  ABWESENHEIT_KETTE, KETTE_ABWESENHEIT, LOHN_BEREICHE, BEDINGUNG,
  bestaetigungNachErsatz, dokumentNachErsatz, lohnFolgeDerAbwesenheit,
  ketteBeruehrtLohn, ersatzSichtbarkeit, kandidatLage, kandidatenLage,
} from "../abwesenheit.js";
import {
  ersatzEinsetzen, ersatzZurueck, planLage, zelleVon, istArbeitstag, PLAN_ERSATZ_REFUS,
} from "../planErsatz.js";
import { ersatzKontext, KONTEXT_REFUS } from "../kontext.js";
import { weekEinsaetze } from "../../woche.js";

// ------------------------------------------------------------
//  LE MONDE INVENTÉ. Noms « … Muster », chantier « Musterstadt ».
// ------------------------------------------------------------
const ABWESEND = "Karim Muster";
const ERSATZ = "Adel Muster";
const DATUM = "2026-10-02";

/** Une semaine minimale mais VRAIE au sens de `woche.js` : un bloc, un titre,
 *  un horaire le vendredi (index 4), deux lignes de personnes. */
const welt = () => ({
  tag: "KW40-26", monday: "2026-09-28",
  blocks: [{
    titles: ["", "", "", "", "Musterstadt", "", ""],
    days: [{}, {}, {}, {},
      { uhrzeit: "22:00-06:00", kunde: "Musterbahn Beispiel", anr: "A-9001", sid: "sid-musterstadt-1" },
      {}, {}],
    pers: [
      { perDay: [{}, {}, {}, {}, { gemeldet: ABWESEND, maId: "ma-karim", funktion: "150 SA" }, {}, {}] },
      { perDay: [{}, {}, {}, {}, { gemeldet: "Nora Beispiel", maId: "ma-nora", funktion: "100 SiPO" }, {}, {}] },
    ],
  }],
});

const POS = { block: 0, tag: 4, pi: 0 };
const KONTEXT = {
  ...POS, weekTag: "KW40-26", sid: "sid-musterstadt-1", baustelle: "Musterstadt",
  abwesender: ABWESEND, ersatz: ERSATZ, ersatzMaId: "ma-adel",
  funktion: "150 SA", datum: DATUM,
};

/** Un dossier d'étapes neuves — l'état de naissance, sans aucun oui. */
const dossier = (extra = {}) => ({
  id: "abwesenheit:sid-musterstadt-1:karim muster",
  kette: KETTE_ABWESENHEIT,
  kontext: KONTEXT,
  basis: basisSignatur(KONTEXT),
  schritte: ABWESENHEIT_KETTE.schritte.map((s) => schrittNeu(s.code)),
  abgebrochen: null,
  ...extra,
});

/** Le même dossier, avec un oui sur une étape. */
function mitJa(k, code, { rang = 1, von = "Gerda Muster", rolle = "einsatzleiter" } = {}) {
  return {
    ...k,
    schritte: k.schritte.map((s) => (s.code === code
      ? { ...s, stand: "zu_genehmigen", freigabe: freigabe({ von, rolle, am: "2026-10-01T08:00:00.000Z", rang }) }
      : s)),
  };
}

const alleJa = (vorbedingungen) => vorbedingungen;
const LAGE_OK = {
  abwesenheit_belegt: true, ersatz_planbar: true, plan_basis_frisch: true,
  plan_geschrieben: true, kundenregel_geprueft: true,
};

// ============================================================
describe("S3 ① sans oui, aucun effet — et le témoin positif", () => {
  it("une étape sans freigabe refuse « ohne_freigabe », avant toute autre question", () => {
    const k = dossier();
    const r = schrittAusfuehrbar(ABWESENHEIT_KETTE, k, "plan_ersetzen", {
      // La lage est PARFAITE : le refus ne peut donc venir que du oui manquant.
      vorbedingungen: alleJa(LAGE_OK), frischeBasis: basisSignatur(KONTEXT),
      darfBereich: () => true,
    });
    expect(r.ok, "une étape sans oui ne part pas").toBeUndefined();
    expect(r.refus.code).toBe("ohne_freigabe");
    expect(r.refus.text, "un refus sans motif n'apprend rien").toBe(SCHRITT_REFUS.ohne_freigabe);
  });

  it("TÉMOIN POSITIF — avec le oui et la lage en ordre, elle part", () => {
    const k = mitJa(dossier(), "plan_ersetzen");
    const r = schrittAusfuehrbar(ABWESENHEIT_KETTE, k, "plan_ersetzen", {
      vorbedingungen: alleJa(LAGE_OK), frischeBasis: basisSignatur(KONTEXT),
      darfBereich: () => true,
    });
    expect(r.ok).toBe(true);
  });

  it("le oui porte sa personne et son rang, et il les EXIGE", () => {
    expect(() => freigabe({ von: "", rang: 1 })).toThrow();
    expect(() => freigabe({ von: "Gerda Muster", rang: 0 })).toThrow();
    const f = freigabe({ von: "Gerda Muster", rolle: "einsatzleiter", am: "2026-10-01T08:00:00.000Z", rang: 3 });
    expect(f.von).toBe("Gerda Muster");
    expect(f.rolle).toBe("einsatzleiter");
    expect(f.rang).toBe(3);
  });

  it("un rôle sans droit sur le domaine de l'étape est refusé, nommément", () => {
    const k = mitJa(dossier(), "plan_ersetzen");
    const r = schrittAusfuehrbar(ABWESENHEIT_KETTE, k, "plan_ersetzen", {
      vorbedingungen: alleJa(LAGE_OK), frischeBasis: basisSignatur(KONTEXT),
      darfBereich: (b) => b !== "plan",
    });
    expect(r.refus.code).toBe("falsche_rolle");
    expect(r.refus.bereich).toBe("plan");
  });
});

// ============================================================
describe("S3 ② le oui collectif est une décision ouverte de le propriétaire (§16)", () => {
  it("tant qu'il n'a pas répondu, le bouton unique n'autorise QUE l'étape noyau", () => {
    expect(SAMMEL_JA_ERLAUBT, "la décision du §16 n'est pas tranchée par nous").toBe(false);
    const r = sammelFreigabe(ABWESENHEIT_KETTE, { darfBereich: () => true, sammelErlaubt: SAMMEL_JA_ERLAUBT });
    expect(r.freigegeben).toEqual(["plan_ersetzen"]);
    expect(r.eigenesJa.length, "les cinq autres gardent leur oui").toBe(5);
    expect(r.ohneRecht).toEqual([]);
  });

  it("le jour où il dira oui, le même bouton couvre les étapes du profil — sauf les assignées", () => {
    const r = sammelFreigabe(ABWESENHEIT_KETTE, { darfBereich: () => true, sammelErlaubt: true });
    // « les autorisations des autres responsables restent nécessaires » (§10)
    expect(r.freigegeben).toEqual(["plan_ersetzen", "bestaetigung_anfordern", "informationen", "dokumente_pruefen"]);
    expect(r.eigenesJa).toEqual(["unterkunft_fahrt", "kundeninformation"]);
  });

  it("sans prédicat de droit, RIEN n'est autorisé — on n'invente pas un droit", () => {
    const r = sammelFreigabe(ABWESENHEIT_KETTE, {});
    expect(r.freigegeben).toEqual([]);
    expect(r.ohneRecht).toEqual(["plan_ersetzen"]);
  });

  it("le libellé du bouton est cité par UNE seule chaîne", () => {
    expect(KETTE_START_LABEL).toBe("Ersatz bestätigen und Kette starten");
  });
});

// ============================================================
describe("S3 ③ le rang tranche, l'horloge ne tranche pas", () => {
  it("deux décisions du MÊME instant à la milliseconde restent ordonnables", () => {
    const meme = "2026-10-01T08:00:00.000Z";
    const a = { rang: 4, am: meme }, b = { rang: 7, am: meme };
    expect(vergleicheEntscheidungen(a, b)).toBe(-1);
    expect(vergleicheEntscheidungen(b, a)).toBe(1);
  });

  it("deux rangs égaux ne se départagent pas par l'heure — même avec des heures différentes", () => {
    const a = { rang: 4, am: "2026-10-01T08:00:00.000Z" };
    const b = { rang: 4, am: "2026-10-01T09:00:00.000Z" };
    expect(vergleicheEntscheidungen(a, b)).toBe(0);
  });

  it("un rang absent rend `null` : on ne départage pas ce qu'on ne sait pas ordonner", () => {
    expect(vergleicheEntscheidungen({ am: "2026-10-01T08:00:00.000Z" }, { rang: 2 })).toBeNull();
    expect(vergleicheEntscheidungen({ rang: 0 }, { rang: 2 })).toBeNull();
  });

  it("le prochain rang part de 1 et dépasse tous les rangs déjà posés, oui compris", () => {
    expect(naechsterRang(dossier())).toBe(1);
    const k = mitJa(dossier(), "informationen", { rang: 9 });
    expect(naechsterRang(k)).toBe(10);
  });
});

// ============================================================
describe("S3 ④ une précondition non lue bloque, et le refus la nomme", () => {
  it("`null` n'est ni vrai ni faux : l'étape est bloquée et dit ce qui n'a pas été lu", () => {
    const k = mitJa(dossier(), "plan_ersetzen");
    const r = schrittAusfuehrbar(ABWESENHEIT_KETTE, k, "plan_ersetzen", {
      vorbedingungen: { ...LAGE_OK, ersatz_planbar: null },
      frischeBasis: basisSignatur(KONTEXT), darfBereich: () => true,
    });
    expect(r.refus.code).toBe("vorbedingung_offen");
    expect(r.refus.ungelesen).toEqual(["ersatz_planbar"]);
    expect(r.refus.offen, "non lu n'est pas non satisfait").toEqual([]);
  });

  it("une précondition FAUSSE est « offen », distincte d'une non lue", () => {
    const k = mitJa(dossier(), "plan_ersetzen");
    const r = schrittAusfuehrbar(ABWESENHEIT_KETTE, k, "plan_ersetzen", {
      vorbedingungen: { ...LAGE_OK, abwesenheit_belegt: false },
      frischeBasis: basisSignatur(KONTEXT), darfBereich: () => true,
    });
    expect(r.refus.offen).toEqual(["abwesenheit_belegt"]);
    expect(r.refus.ungelesen).toEqual([]);
  });

  it("une carte de préconditions ABSENTE bloque toutes celles de l'étape", () => {
    const k = mitJa(dossier(), "kundeninformation");
    const r = schrittAusfuehrbar(ABWESENHEIT_KETTE, k, "kundeninformation", {
      vorbedingungen: null, frischeBasis: basisSignatur(KONTEXT), darfBereich: () => true,
    });
    expect(r.refus.code).toBe("vorbedingung_offen");
    expect(r.refus.ungelesen.sort()).toEqual(["kundenregel_geprueft", "plan_geschrieben"]);
  });
});

// ============================================================
describe("S3 ⑤ la base relue : un changement rend l'ancien accord insuffisant", () => {
  it("le champ qui a bougé est NOMMÉ dans le refus", () => {
    const k = mitJa(dossier(), "plan_ersetzen");
    const autre = basisSignatur({ ...KONTEXT, abwesender: "Nora Beispiel" });
    const r = schrittAusfuehrbar(ABWESENHEIT_KETTE, k, "plan_ersetzen", {
      vorbedingungen: alleJa(LAGE_OK), frischeBasis: autre, darfBereich: () => true,
    });
    expect(r.refus.code).toBe("basis_veraendert");
    expect(r.refus.geaendert).toEqual(["abwesender"]);
    expect(r.refus.ungelesen).toBe(false);
  });

  it("une base NON LUE bloque aussi, et se distingue d'un changement", () => {
    const k = mitJa(dossier(), "plan_ersetzen");
    const r = schrittAusfuehrbar(ABWESENHEIT_KETTE, k, "plan_ersetzen", {
      vorbedingungen: alleJa(LAGE_OK), frischeBasis: null, darfBereich: () => true,
    });
    expect(r.refus.code).toBe("basis_veraendert");
    expect(r.refus.ungelesen).toBe(true);
    expect(r.refus.geaendert).toEqual([]);
  });

  it("`basisAbweichung` ne conclut jamais « identique » faute de lecture", () => {
    expect(basisAbweichung(null, null)).toEqual({ gleich: false, geaendert: [], ungelesen: true });
    const b = basisSignatur(KONTEXT);
    expect(basisAbweichung(b, b)).toEqual({ gleich: true, geaendert: [], ungelesen: false });
  });

  it("une signature vide vaut `null`, jamais un objet de champs vides", () => {
    expect(basisSignatur({})).toBeNull();
    expect(basisSignatur(null)).toBeNull();
  });
});

// ============================================================
describe("S3 ⑥ seules les étapes réellement réversibles proposent une annulation", () => {
  const erledigt = (code) => {
    const k = dossier();
    return { ...k, schritte: k.schritte.map((s) => (s.code === code ? { ...s, stand: "erledigt", rang: 2 } : s)) };
  };

  it("le plan s'annule", () => {
    expect(schrittUmkehrbar(ABWESENHEIT_KETTE, erledigt("plan_ersetzen"), "plan_ersetzen").ok).toBe(true);
  });

  it("un message envoyé ne s'annule pas, et le motif est rendu", () => {
    const r = schrittUmkehrbar(ABWESENHEIT_KETTE, erledigt("informationen"), "informationen");
    expect(r.refus.code).toBe("nicht_umkehrbar");
    expect(r.refus.grund).toBe("kette.unumkehrbar.nachricht");
  });

  it("une version de document ne s'annule pas", () => {
    const r = schrittUmkehrbar(ABWESENHEIT_KETTE, erledigt("dokumente_pruefen"), "dokumente_pruefen");
    expect(r.refus.code).toBe("nicht_umkehrbar");
    expect(r.refus.grund).toBe("kette.unumkehrbar.version");
  });

  it("une étape qui n'est pas terminée n'a rien à annuler", () => {
    expect(schrittUmkehrbar(ABWESENHEIT_KETTE, dossier(), "plan_ersetzen").refus.code).toBe("nichts_zu_wiederholen");
  });

  it("une étape échouée se REPREND ; une étape terminée, non", () => {
    const k = dossier();
    const fail = { ...k, schritte: k.schritte.map((s) => (s.code === "informationen" ? { ...s, stand: "fehlgeschlagen" } : s)) };
    expect(schrittWiederholbar(ABWESENHEIT_KETTE, fail, "informationen").ok).toBe(true);
    const bloq = { ...k, schritte: k.schritte.map((s) => (s.code === "informationen" ? { ...s, stand: "blockiert" } : s)) };
    expect(schrittWiederholbar(ABWESENHEIT_KETTE, bloq, "informationen").ok).toBe(true);
    expect(schrittWiederholbar(ABWESENHEIT_KETTE, erledigt("informationen"), "informationen").refus.code).toBe("schon_erledigt");
  });
});

// ============================================================
describe("S3 ⑦ la prévisualisation dit tout avant le oui, et ne fait rien", () => {
  it("elle rend les six étapes, leur porte, leur domaine et leur droit", () => {
    const v = kettenVorschau(ABWESENHEIT_KETTE, { darfBereich: (b) => b === "plan" });
    expect(v.schritte.length).toBe(6);
    expect(v.schritte.map((s) => s.nr)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(v.schritte[0].tor).toBe("planungRepository.writeWeekZusammengefuehrt");
    expect(v.schritte[0].darf).toBe(true);
    expect(v.schritte[1].darf, "le profil n'a que `plan`").toBe(false);
  });

  it("elle NOMME les irréversibles, y compris le geste qu'un autre posera", () => {
    const v = kettenVorschau(ABWESENHEIT_KETTE, { darfBereich: () => true });
    expect(v.unumkehrbar.sort()).toEqual(["dokumente_pruefen", "informationen", "kundeninformation"]);
    const kunde = v.schritte.find((s) => s.code === "kundeninformation");
    // L'envoi au client ne se défait pas, et la chaîne ne l'envoie pas elle-même.
    expect(kunde.umkehrbar).toBe(true);
    expect(kunde.zielTor).toBe("dokumentAblage.versenden");
    expect(kunde.zielUnumkehrbar).toBe("kette.unumkehrbar.kunde");
  });

  it("elle dit quelles étapes ont besoin de leur PROPRE oui", () => {
    const v = kettenVorschau(ABWESENHEIT_KETTE, { darfBereich: () => true });
    expect(v.schritte.filter((s) => s.braucht_eigenes_ja).map((s) => s.code))
      .toEqual(["bestaetigung_anfordern", "informationen", "dokumente_pruefen", "unterkunft_fahrt", "kundeninformation"]);
  });

  it("aucun libellé n'est une phrase : ce sont des CODES que l'écran traduit", () => {
    const v = kettenVorschau(ABWESENHEIT_KETTE, { darfBereich: () => true });
    for (const s of v.schritte) {
      expect(s.label, s.code).toMatch(/^kette\./);
      expect(s.wirkung, s.code).toMatch(/^kette\./);
      expect(/[0-9]/.test(s.label), "un chiffre dans un libellé ne se traduit jamais").toBe(false);
    }
  });
});

// ============================================================
describe("S3 ⑧ les quatre garde-fous du §6, dans les deux sens", () => {
  it("① la confirmation de l'absent NE PASSE PAS au remplaçant", () => {
    // Le monde le plus défavorable : l'absent avait tout confirmé.
    const r = bestaetigungNachErsatz({
      abwesender: ABWESEND, ersatz: ERSATZ,
      confStand: (n) => (n === ABWESEND ? "bestaetigt" : "offen"),
    });
    expect(r.standDesAbwesenden).toBe("bestaetigt");
    expect(r.stand, "le remplaçant part de zéro").toBe("offen");
    expect(r.uebernommen).toBe(false);
  });

  it("① une source NON LUE ne rend ni « offen » ni « bestaetigt »", () => {
    const r = bestaetigungNachErsatz({ abwesender: ABWESEND, ersatz: ERSATZ, confStand: () => null });
    expect(r.stand).toBe("nicht_bewertet");
    expect(r.standDesAbwesenden).toBe("nicht_bewertet");
  });

  it("① TÉMOIN POSITIF — quand le remplaçant a confirmé, on le lit", () => {
    const r = bestaetigungNachErsatz({
      abwesender: ABWESEND, ersatz: ERSATZ,
      confStand: (n) => (n === ERSATZ ? "bestaetigt" : "abgelehnt"),
    });
    expect(r.stand).toBe("bestaetigt");
  });

  it("② les signatures existantes ne sont pas récupérées sur un document modifié", () => {
    const dokumente = [
      { id: "dok-1", unterschriften: [{ zone: "sa" }] },
      { id: "dok-2", unterschriften: [] },
    ];
    // La règle du gel vient de la maison : ce banc la PASSE, il ne la récrit pas.
    const gesperrt = (d) => Array.isArray(d.unterschriften) && d.unterschriften.length > 0;
    const r = dokumentNachErsatz({ dokumente, gesperrt });
    expect(r.neueVersion).toEqual(["dok-1"]);
    expect(r.unberuehrt).toEqual(["dok-2"]);
    expect(r.unterschriftenUebernommen).toBe(false);
    expect(r.nichtGelesen).toBe(false);
  });

  it("② une liste de documents NON LUE n'est pas « aucun document »", () => {
    const r = dokumentNachErsatz({ dokumente: null, gesperrt: () => true });
    expect(r.nichtGelesen).toBe(true);
    expect(r.neueVersion).toEqual([]);
  });

  it("③ l'absence ne touche AUCUN droit de paie — mesuré sur les six étapes", () => {
    expect(lohnFolgeDerAbwesenheit().aenderung).toBe(false);
    expect(lohnFolgeDerAbwesenheit().grund).toBe("kette.lohn.unberuehrt");
    expect(ketteBeruehrtLohn(ABWESENHEIT_KETTE), "aucune étape n'écrit dans un domaine de paie").toEqual([]);
    // Et le témoin NÉGATIF de la mesure : la fonction sait repérer un domaine
    // de paie quand il y en a un — sinon le vert ci-dessus ne prouverait rien.
    const faux = ketteDefinition({
      code: "probe", schritte: [
        { nr: 1, code: "kern", tor: "x.y", bereich: "plan", umkehrbar: true, kern: true },
        { nr: 2, code: "geld", tor: "x.z", bereich: LOHN_BEREICHE[0], umkehrbar: true },
      ],
    });
    expect(ketteBeruehrtLohn(faux)).toEqual(["geld"]);
  });

  it("④ un remplaçant au plan mais non confirmé reste VISIBLE comme tel", () => {
    expect(ersatzSichtbarkeit({ imPlan: true, bestaetigungsStand: "offen" }))
      .toEqual({ code: "im_plan_unbestaetigt", quelle: "bestaetigung" });
    expect(ersatzSichtbarkeit({ imPlan: true, bestaetigungsStand: "pendeln" }).code).toBe("im_plan_unbestaetigt");
    expect(ersatzSichtbarkeit({ imPlan: true, bestaetigungsStand: "abgelehnt" }).code).toBe("im_plan_abgelehnt");
    expect(ersatzSichtbarkeit({ imPlan: true, bestaetigungsStand: "bestaetigt" }).code).toBe("bestaetigt");
  });

  it("④ non lu reste non lu, et l'écran sait d'OÙ vient ce qu'il montre", () => {
    expect(ersatzSichtbarkeit({ imPlan: null })).toEqual({ code: "nicht_bewertet", quelle: "plan" });
    expect(ersatzSichtbarkeit({ imPlan: true, bestaetigungsStand: null }))
      .toEqual({ code: "nicht_bewertet", quelle: "bestaetigung" });
    expect(ersatzSichtbarkeit({ imPlan: false }).code).toBe("nicht_im_plan");
  });
});

// ============================================================
describe("S3 ⑧bis aucun candidat n'est « disponible » sans lecture de sa source", () => {
  it("source non lue ⇒ `nicht_bewertet`, et aucune source nommée", () => {
    const k = kandidatLage({ name: ERSATZ, gelesen: false, meldung: "plus" });
    expect(k.verfuegbarkeit).toBe("nicht_bewertet");
    expect(k.quelle, "on ne cite pas une source qu'on n'a pas lue").toBeNull();
  });

  it("TÉMOIN POSITIF — source lue : les trois états, avec leur source nommée", () => {
    expect(kandidatLage({ name: ERSATZ, gelesen: true, meldung: "plus" }).verfuegbarkeit).toBe("will_arbeiten");
    expect(kandidatLage({ name: ERSATZ, gelesen: true, meldung: "nein" }).verfuegbarkeit).toBe("nicht_verfuegbar");
    expect(kandidatLage({ name: ERSATZ, gelesen: true, meldung: "" }).verfuegbarkeit).toBe("frei");
    expect(kandidatLage({ name: ERSATZ, gelesen: true, meldung: "" }).quelle).toBe("verfuegbarkeit");
  });

  it("un befund absent rend `null`, jamais `[]` : « non évalué » n'est pas « personne »", () => {
    const r = kandidatenLage(null);
    expect(r.kandidaten).toBeNull();
    expect(r.gelesen).toBe(false);
  });

  it("les motifs de la porte sont TRANSPORTÉS, jamais recalculés", () => {
    const befund = {
      kandidaten: [ERSATZ, "Nora Beispiel"],
      nachgereiht: { anzahl: 1, namen: ["Nora Beispiel"] },
      gesperrt: { anzahl: 1, personen: [{ name: "Ion Beispiel", gruende: [{ code: "dokument" }] }], nachCode: { dokument: 1 }, ohneGrund: 0 },
    };
    const r = kandidatenLage(befund, { verfuegbarGelesen: true, meldung: () => "" });
    expect(r.kandidaten.map((x) => x.name)).toEqual([ERSATZ, "Nora Beispiel"]);
    expect(r.kandidaten[0].nachgereiht).toBe(false);
    expect(r.kandidaten[1].nachgereiht, "le rang du titre se dit").toBe(true);
    expect(r.gesperrt.nachCode).toEqual({ dokument: 1 });
  });
});

// ============================================================
describe("S3 ⑨ l'aller et le retour de la cellule, sur la même semaine", () => {
  // 07.10.2026 · Wortlaut 376 et 378 : le remplaçant s'écrit en « abgerechnet
  // als » (« c est le nom de abgerechnet als qui va au chantier ») ;
  // « gemeldet als » garde le nom annoncé.
  it("l'aller pose le remplaçant en « abgerechnet als » et garde le nom annoncé", () => {
    const w = welt();
    const r = ersatzEinsetzen(w, { ...POS, abwesender: ABWESEND, ersatz: ERSATZ, ersatzMaId: "ma-adel" });
    expect(r.refus).toBeUndefined();
    expect(zelleVon(r.woche, POS).abgerechnet).toBe(ERSATZ);
    expect(zelleVon(r.woche, POS).abMaId).toBe("ma-adel");
    expect(zelleVon(r.woche, POS).gemeldet, "le nom annoncé reste").toBe(ABWESEND);
    expect(zelleVon(r.woche, POS).maId).toBe("ma-karim");
    expect(r.vorher).toEqual({ abgerechnet: null, abMaId: null });
    // La maison lit le remplaçant comme l'homme qui part (Lohn, Bestätigung).
    const e = weekEinsaetze(r.woche).find((x) => x.block === 0 && x.tag === 4 && x.pi === 0);
    expect(e.name).toBe(ERSATZ);
    expect(r.sid).toBe("sid-musterstadt-1");
    // La semaine d'ORIGINE n'a pas bougé : la fusion du plan compare les deux.
    expect(zelleVon(w, POS).gemeldet).toBe(ABWESEND);
    // Et le voisin de la même Schicht est intact.
    expect(zelleVon(r.woche, { ...POS, pi: 1 }).gemeldet).toBe("Nora Beispiel");
  });

  it("le retour remet la cellule EXACTEMENT où elle était", () => {
    const w = welt();
    const hin = ersatzEinsetzen(w, { ...POS, abwesender: ABWESEND, ersatz: ERSATZ, ersatzMaId: "ma-adel" });
    const zu = ersatzZurueck(hin.woche, { ...POS, vorher: hin.vorher, nachher: hin.nachher });
    expect(zu.refus).toBeUndefined();
    expect(zelleVon(zu.woche, POS).gemeldet).toBe(ABWESEND);
    expect(zelleVon(zu.woche, POS).maId).toBe("ma-karim");
    // L'Einsatz relu par la maison porte de nouveau l'absent.
    const e = weekEinsaetze(zu.woche).find((x) => x.block === 0 && x.tag === 4 && x.pi === 0);
    expect(e.name).toBe(ABWESEND);
  });

  it("le retour REFUSE si un collègue a écrit entre-temps", () => {
    const w = welt();
    const hin = ersatzEinsetzen(w, { ...POS, abwesender: ABWESEND, ersatz: ERSATZ, ersatzMaId: "ma-adel" });
    const dazwischen = ersatzEinsetzen(hin.woche, { ...POS, abwesender: ERSATZ, ersatz: "Malik Beispiel", ersatzMaId: "ma-malik" });
    const zu = ersatzZurueck(dazwischen.woche, { ...POS, vorher: hin.vorher, nachher: hin.nachher });
    expect(zu.refus.code).toBe("anderer_abwesender");
    expect(zu.refus.steht).toBe("Malik Beispiel");
  });

  it("l'aller refuse quand la cellule porte quelqu'un d'autre que l'absent annoncé", () => {
    const r = ersatzEinsetzen(welt(), { ...POS, abwesender: "Malik Beispiel", ersatz: ERSATZ });
    expect(r.refus.code).toBe("anderer_abwesender");
    expect(r.refus.text).toBe(PLAN_ERSATZ_REFUS.anderer_abwesender);
  });

  it("(Wortlaut 378) l'absent inscrit en « abgerechnet als » se remplace, et le retour le remet", () => {
    const w = welt();
    w.blocks[0].pers[0].perDay[4].abgerechnet = "Malik Beispiel";
    w.blocks[0].pers[0].perDay[4].abMaId = "ma-malik";
    // L'absent annoncé est l'homme qui part, pas le nom annoncé.
    expect(ersatzEinsetzen(w, { ...POS, abwesender: ABWESEND, ersatz: ERSATZ }).refus.code)
      .toBe("anderer_abwesender");
    const hin = ersatzEinsetzen(w, { ...POS, abwesender: "Malik Beispiel", ersatz: ERSATZ, ersatzMaId: "ma-adel" });
    expect(hin.refus).toBeUndefined();
    expect(zelleVon(hin.woche, POS).abgerechnet).toBe(ERSATZ);
    expect(hin.vorher).toEqual({ abgerechnet: "Malik Beispiel", abMaId: "ma-malik" });
    const zu = ersatzZurueck(hin.woche, { ...POS, vorher: hin.vorher, nachher: hin.nachher });
    expect(zelleVon(zu.woche, POS).abgerechnet).toBe("Malik Beispiel");
    expect(zelleVon(zu.woche, POS).abMaId).toBe("ma-malik");
  });

  it("une étape enregistrée avant le 07.10 (écrite en « gemeldet als ») se défait encore", () => {
    const w = welt();
    w.blocks[0].pers[0].perDay[4].gemeldet = ERSATZ;
    w.blocks[0].pers[0].perDay[4].maId = "ma-adel";
    const zu = ersatzZurueck(w, { ...POS,
      vorher: { gemeldet: ABWESEND, maId: "ma-karim" }, nachher: { gemeldet: ERSATZ, maId: "ma-adel" } });
    expect(zu.refus).toBeUndefined();
    expect(zelleVon(zu.woche, POS).gemeldet).toBe(ABWESEND);
    expect(zelleVon(zu.woche, POS).maId).toBe("ma-karim");
  });

  it("l'aller refuse une position inconnue, un jour sans travail, et le même homme", () => {
    expect(ersatzEinsetzen(welt(), { block: 9, tag: 4, pi: 0, ersatz: ERSATZ }).refus.code).toBe("zelle_unbekannt");
    expect(ersatzEinsetzen(welt(), { block: 0, tag: 1, pi: 0, ersatz: ERSATZ }).refus.code).toBe("kein_tag");
    expect(ersatzEinsetzen(welt(), { ...POS, abwesender: ABWESEND, ersatz: ABWESEND }).refus.code).toBe("gleiche_person");
    expect(ersatzEinsetzen(welt(), { ...POS, ersatz: "" }).refus.code).toBe("kein_ersatz");
  });

  it("`istArbeitstag` lit les quatre mêmes champs que `weekEinsaetze`", () => {
    const w = welt();
    expect(istArbeitstag(w, { block: 0, tag: 4 })).toBe(true);
    expect(istArbeitstag(w, { block: 0, tag: 1 })).toBe(false);
    // Croisement : la maison lit un Einsatz là, et nulle part ailleurs.
    const tage = new Set(weekEinsaetze(w).map((e) => e.tag));
    expect([...tage]).toEqual([4]);
  });

  it("la lage du plan est nommée champ par champ, et `null` quand la cellule manque", () => {
    const l = planLage(welt(), POS);
    expect(l.sid).toBe("sid-musterstadt-1");
    expect(l.abwesender).toBe(ABWESEND);
    expect(l.funktion).toBe("150 SA");
    expect(planLage(welt(), { block: 9, tag: 4, pi: 0 })).toBeNull();
  });
});

// ============================================================
describe("S3 ⑩ le dossier ne se ferme pas par le oui, ni par un geste posé", () => {
  const toutErledigt = () => {
    const k = dossier();
    return { ...k, schritte: k.schritte.map((s) => ({ ...s, stand: "erledigt", rang: 2 })) };
  };

  it("toutes les étapes terminées NE SUFFISENT PAS : trois conditions sont observées", () => {
    const r = dossierAbschluss(ABWESENHEIT_KETTE, toutErledigt(), { beobachtet: null });
    expect(r.fertig).toBe(false);
    expect(r.ungelesen.sort()).toEqual(["kundeninformation", "unterkunft_fahrt"].concat(["bestaetigung_anfordern"]).sort());
  });

  it("une condition observée FAUSSE garde le dossier ouvert, et se distingue d'une non lue", () => {
    const r = dossierAbschluss(ABWESENHEIT_KETTE, toutErledigt(), {
      beobachtet: { [BEDINGUNG.bestaetigung_erhalten]: false,
        [BEDINGUNG.unterkunft_geprueft]: true, [BEDINGUNG.kunde_entschieden]: true },
    });
    expect(r.fertig).toBe(false);
    expect(r.offen).toEqual(["bestaetigung_anfordern"]);
    expect(r.ungelesen).toEqual([]);
  });

  it("TÉMOIN POSITIF — les trois conditions satisfaites ferment le dossier", () => {
    const r = dossierAbschluss(ABWESENHEIT_KETTE, toutErledigt(), {
      beobachtet: { [BEDINGUNG.bestaetigung_erhalten]: true,
        [BEDINGUNG.unterkunft_geprueft]: true, [BEDINGUNG.kunde_entschieden]: true },
    });
    expect(r.fertig).toBe(true);
  });

  it("une étape non terminée laisse le dossier ouvert quoi qu'on observe", () => {
    const r = dossierAbschluss(ABWESENHEIT_KETTE, dossier(), {
      beobachtet: { [BEDINGUNG.bestaetigung_erhalten]: true,
        [BEDINGUNG.unterkunft_geprueft]: true, [BEDINGUNG.kunde_entschieden]: true },
    });
    expect(r.fertig).toBe(false);
    expect(r.offen.length).toBe(6);
  });
});

// ============================================================
describe("S3 ⑪ l'état de la chaîne se DÉRIVE, et les compteurs sont des nombres", () => {
  it("les cinq états sont fermés, et les quatre que l'écran sépare en font partie", () => {
    expect(SCHRITT_STAND).toEqual(["offen", "zu_genehmigen", "erledigt", "fehlgeschlagen", "blockiert"]);
    for (const s of SCHRITT_STAND_SICHTBAR) expect(SCHRITT_STAND).toContain(s);
    expect(KETTE_STAND).toEqual(["vorbereitet", "teilweise", "erledigt", "abgebrochen"]);
  });

  it("un dossier neuf est « vorbereitet » ; une étape faite le rend « teilweise »", () => {
    expect(ketteStand(dossier())).toBe("vorbereitet");
    const k = dossier();
    const un = { ...k, schritte: k.schritte.map((s) => (s.code === "plan_ersetzen" ? { ...s, stand: "erledigt" } : s)) };
    expect(ketteStand(un)).toBe("teilweise");
    const tout = { ...k, schritte: k.schritte.map((s) => ({ ...s, stand: "erledigt" })) };
    expect(ketteStand(tout)).toBe("erledigt");
    expect(ketteStand({ ...tout, abgebrochen: { grund: "x" } })).toBe("abgebrochen");
  });

  it("les compteurs rendent des NOMBRES et des CODES, jamais une phrase", () => {
    const k = dossier();
    const melange = { ...k, schritte: k.schritte.map((s, i) => ({ ...s,
      stand: ["erledigt", "fehlgeschlagen", "blockiert", "zu_genehmigen", "offen", "offen"][i] })) };
    const z = ketteZaehler(melange);
    expect(z.erledigt).toEqual({ anzahl: 1, codes: ["plan_ersetzen"] });
    expect(z.fehlgeschlagen.anzahl).toBe(1);
    expect(z.blockiert.codes).toEqual(["informationen"]);
    expect(z.offen.anzahl).toBe(2);
    expect(z.stand).toBe("teilweise");
  });

  it("la clé d'exécution est déterministe et sans horloge", () => {
    expect(ausfuehrungsSchluessel("abwesenheit:sid-1:karim muster", "informationen"))
      .toBe("kette:abwesenheit:sid-1:karim muster:informationen");
  });
});

// ============================================================
describe("S3 ⑫ la définition se refuse incomplète", () => {
  it("une chaîne sans étape, sans noyau, ou avec deux noyaux, lève", () => {
    expect(() => ketteDefinition({ code: "x", schritte: [] })).toThrow();
    expect(() => ketteDefinition({ code: "x", schritte: [
      { nr: 1, code: "a", tor: "t.u", bereich: "plan", umkehrbar: true }] })).toThrow();
    expect(() => ketteDefinition({ code: "x", schritte: [
      { nr: 1, code: "a", tor: "t.u", bereich: "plan", umkehrbar: true, kern: true },
      { nr: 2, code: "b", tor: "t.v", bereich: "plan", umkehrbar: true, kern: true }] })).toThrow();
  });

  it("une étape sans porte, sans domaine, sans réversibilité déclarée, lève", () => {
    const base = { nr: 1, code: "a", tor: "t.u", bereich: "plan", umkehrbar: true, kern: true };
    expect(() => ketteDefinition({ code: "x", schritte: [{ ...base, tor: "" }] })).toThrow();
    expect(() => ketteDefinition({ code: "x", schritte: [{ ...base, bereich: "" }] })).toThrow();
    expect(() => ketteDefinition({ code: "x", schritte: [{ ...base, umkehrbar: undefined }] })).toThrow();
  });

  it("une étape IRRÉVERSIBLE sans motif lève : un interdit muet n'explique rien", () => {
    expect(() => ketteDefinition({ code: "x", schritte: [
      { nr: 1, code: "a", tor: "t.u", bereich: "plan", umkehrbar: false, kern: true }] })).toThrow();
  });

  it("la chaîne de l'absence porte exactement les six étapes du §6, dans l'ordre", () => {
    expect(ABWESENHEIT_KETTE.code).toBe(KETTE_ABWESENHEIT);
    expect(ABWESENHEIT_KETTE.schritte.map((s) => s.code)).toEqual([
      "plan_ersetzen", "bestaetigung_anfordern", "informationen",
      "dokumente_pruefen", "unterkunft_fahrt", "kundeninformation",
    ]);
    expect(ABWESENHEIT_KETTE.kern).toBe("plan_ersetzen");
    expect(schrittVon(ABWESENHEIT_KETTE, "nichts")).toBeNull();
  });

  it("les deux étapes assignées nomment leur porteur et la porte qu'IL poussera", () => {
    const u = schrittVon(ABWESENHEIT_KETTE, "unterkunft_fahrt");
    expect(u.zugewiesen).toBe(true);
    expect(u.traeger).toBe("unterkunft");
    const kd = schrittVon(ABWESENHEIT_KETTE, "kundeninformation");
    expect(kd.zugewiesen).toBe(true);
    expect(kd.bereich, "l'envoi a son propre domaine (Wortlaut 251/252)").toBe("dokument-senden");
  });

  it("une étape inconnue ou un dossier interrompu refusent, nommément", () => {
    expect(schrittAusfuehrbar(ABWESENHEIT_KETTE, dossier(), "nichts", {}).refus.code).toBe("unbekannt");
    const ab = { ...dossier(), abgebrochen: { grund: "Baustelle abgesagt" } };
    expect(schrittAusfuehrbar(ABWESENHEIT_KETTE, ab, "plan_ersetzen", {}).refus.code).toBe("kette_abgebrochen");
  });

  it("une étape déjà terminée ne part pas deux fois", () => {
    const k = dossier();
    const fait = { ...k, schritte: k.schritte.map((s) => (s.code === "informationen" ? { ...s, stand: "erledigt" } : s)) };
    expect(schrittAusfuehrbar(ABWESENHEIT_KETTE, fait, "informationen", {}).refus.code).toBe("schon_erledigt");
    expect(schrittStand(fait, "informationen").stand).toBe("erledigt");
    expect(schrittStand(fait, "nichts")).toBeNull();
  });
});

// ============================================================
describe("S3 ⑬ le contexte se dérive de la semaine, et la personne ne se devine pas", () => {
  it("avec la ligne cliquée, les six champs sortent de la semaine", () => {
    const r = ersatzKontext({ week: welt(), ...POS, ersatz: ERSATZ, ersatzMaId: "ma-adel", datum: DATUM });
    expect(r.refus).toBeUndefined();
    expect(r.kette).toBe(KETTE_ABWESENHEIT);
    expect(r.kontext).toMatchObject({
      weekTag: "KW40-26", block: 0, tag: 4, pi: 0, sid: "sid-musterstadt-1",
      baustelleKey: "KW40-26|0", baustelle: "Musterstadt",
      abwesender: ABWESEND, abwesenderMaId: "ma-karim",
      ersatz: ERSATZ, ersatzMaId: "ma-adel", funktion: "150 SA", datum: DATUM,
    });
  });

  it("sans la ligne, la personne se CHERCHE dans les absences lues", () => {
    const r = ersatzKontext({ week: welt(), block: 0, tag: 4, ersatz: ERSATZ, datum: DATUM,
      abwesenheiten: [{ id: "a1", name: ABWESEND, von: DATUM, bis: DATUM, status: "genehmigt" }] });
    expect(r.kontext.pi).toBe(0);
    expect(r.kontext.abwesender).toBe(ABWESEND);
  });

  it("une source d'absences NON LUE ne fait choisir personne", () => {
    const r = ersatzKontext({ week: welt(), block: 0, tag: 4, ersatz: ERSATZ, datum: DATUM });
    expect(r.refus.code).toBe("mehrdeutig");
    expect(r.refus.text).toBe(KONTEXT_REFUS.mehrdeutig);
  });

  it("deux absences sur la même Schicht : la fonction DEMANDE, elle ne tranche pas", () => {
    const r = ersatzKontext({ week: welt(), block: 0, tag: 4, ersatz: ERSATZ, datum: DATUM,
      abwesenheiten: [{ id: "a1", name: ABWESEND, von: DATUM, bis: DATUM },
        { id: "a2", name: "Nora Beispiel", von: DATUM, bis: DATUM }] });
    expect(r.refus.code).toBe("mehrdeutig");
  });

  it("aucune absence sur cette Schicht : rien à remplacer, et c'est dit", () => {
    const r = ersatzKontext({ week: welt(), block: 0, tag: 4, ersatz: ERSATZ, datum: DATUM,
      abwesenheiten: [{ id: "a1", name: "Malik Beispiel", von: DATUM, bis: DATUM }] });
    expect(r.refus.code).toBe("niemand");
  });

  it("un jour sans travail et une semaine absente refusent, nommément", () => {
    expect(ersatzKontext({ week: welt(), block: 0, tag: 1, pi: 0 }).refus.code).toBe("kein_tag");
    expect(ersatzKontext({}).refus.code).toBe("zelle_unbekannt");
  });

  it("la substitution de facturation fait foi pour la personne de la cellule", () => {
    const w = welt();
    w.blocks[0].pers[0].perDay[4].abgerechnet = "Malik Beispiel";
    w.blocks[0].pers[0].perDay[4].abMaId = "ma-malik";
    const r = ersatzKontext({ week: w, ...POS, ersatz: ERSATZ, datum: DATUM });
    expect(r.kontext.abwesender).toBe("Malik Beispiel");
    expect(r.kontext.abwesenderMaId).toBe("ma-malik");
  });
});
