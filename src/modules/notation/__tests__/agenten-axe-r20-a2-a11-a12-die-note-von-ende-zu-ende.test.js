// ============================================================
//  03.09.2026 — R20 · BATTERIE DES QUINZE AXES, JOUEE EN MACHINE.
//  Axes A2 (un chiffre suivi de bout en bout), A11 (l'argent), A12 (le
//  temps), A5 (les bords) et A15 (les clauses du Wortlaut) du DOSSIER R20.
//
//  CE QUE CE BANC JOUE, ET PAR QUELLE PORTE. Le dossier R20 demande « une
//  note suivie : le fait constate (avec son pourquoi, n203), le bareme
//  applique (celui du JOUR DU FAIT, jamais retroactif), la note calculee,
//  l'ecran interne qui la porte ». Le banc joue exactement cette chaine par
//  les portes REELLES du module — `notationRepository` sur le magasin en
//  memoire (backend kv, le meme code que la production) — et non par des
//  fonctions pures choisies pour etre commodes.
//
//  A11 se joue ici parce que le bareme est LE seul endroit de R20 ou l'argent
//  se parle : « ce qu'un manquement coute se REGLE dans l'app » (Wortlaut
//  119). Le banc prouve les deux moities de la clause : le reglage EXISTE et
//  agit sur la suite ; et il ne DEPLACE aucun euro — la frontiere R1 (paie)
//  reste fermee, aucune ecriture de ce module ne touche un magasin de paie.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { notationRepository, NOTATION_KEY } from "../repository.js";
import {
  notationFuerMa, noteStufe100, deltaFuer, objektiveNote, zuverlaessigkeitWert,
  notationRegelnMitStandard, NOTE_START, AUTO_QUELLEN,
} from "../logic.js";

const MA = "P-MA-NOTE-1";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // banc de la maison : magasin en memoire
});

const laden = () => (MEM[NOTATION_KEY] || {});
const ereignisseVon = (id) => (laden().bewertungEreignisse || []).filter((e) => e.mitarbeiterId === id);

describe("R20 · A2 — UN CHIFFRE SUIVI DE BOUT EN BOUT", () => {
  it("du fait constate a la note lue : chaque maillon nomme le suivant", async () => {
    // 1. LE BAREME DU JOUR — ce qu'un manquement coute, regle dans l'app.
    const regeln = await notationRepository.regelnSpeichern({
      startwert: 100, deltas: { stellungnahme: -8, ln_ablehnung: -3 },
    });
    expect(regeln.deltas.stellungnahme, "le bareme regle est bien celui qui vaut").toBe(-8);

    // 2. LE FAIT CONSTATE, avec son POURQUOI (etalon n203).
    const st = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-Nord", betreff: "Warnkleidung nicht getragen",
      text: "Beim Kontrollgang ohne Warnweste angetroffen.",
      verursacher: [MA], erstelltVon: "P-einsatzleiter",
    });
    // Etre NOMME n'est pas etre condamne (Wortlaut 117) : rien n'a bouge.
    expect(ereignisseVon(MA).length, "nommer ne note pas").toBe(0);

    // 3. LA MAIN QUI TRANCHE — avec motif obligatoire.
    await notationRepository.schuldEntscheiden({
      id: st.id, mitarbeiterId: MA, entscheidung: "verschuldet",
      begruendung: "Verstoss eingeraeumt; Warnweste lag im Fahrzeug.",
      entschiedenVon: "P-einsatzleiter",
    });

    // 4. LE POINT POSE porte le bareme DU JOUR, son motif et sa reference.
    const [malus] = ereignisseVon(MA);
    expect(malus.delta, "le delta pose est celui du bareme regle").toBe(-8);
    expect(malus.quelle).toBe("stellungnahme");
    expect(malus.refId, "le point remonte au fait qui l'a cause").toBe(st.id);
    expect(malus.notiz, "et il porte le POURQUOI, n203").toContain("Warnweste lag im Fahrzeug");

    // 5. LA NOTE CALCULEE — et le detail qui la refait (n200).
    const n = notationFuerMa(ereignisseVon(MA), MA, 100);
    expect(n.gesamt).toBe(92);
    expect(n.posten.stellungnahme, "le detail explique le total").toBe(-8);
    expect(100 + Object.values(n.posten).reduce((s, d) => s + d, 0),
      "la somme des postes REFAIT la note : elle est contestable").toBe(n.gesamt);

    // 6. L'ECRAN INTERNE qui la porte : le palier de couleur.
    expect(noteStufe100(n.gesamt, regeln)).toBe("gut");
    expect(noteStufe100(40, regeln)).toBe("schwach");
  });

  it("la note OBJECTIVE se calcule sans inventer un bareme (etalon n201)", async () => {
    // Composantes AUTO seules : la main humaine n'y entre pas.
    await notationRepository.bewertungHinzufuegen({
      mitarbeiterId: MA, quelle: "bestaetigungs_quote", delta: -13,
      notiz: "Bestaetigungs-Quote 74%",
    });
    await notationRepository.bewertungHinzufuegen({
      mitarbeiterId: MA, quelle: "puenktlichkeit", delta: -16, notiz: "Puenktlichkeit 68%",
    });
    // Une decision HUMAINE, qui ne doit PAS entrer dans l'objectif.
    await notationRepository.bewertungHinzufuegen({
      mitarbeiterId: MA, quelle: "manuell", delta: -20, notiz: "Einschaetzung Teamleiter",
    });
    const eig = ereignisseVon(MA);
    // 05.09.2026 — DECISION n°20 DE LE PROPRIÉTAIRE (S65), ≠ recommandation : la
    // ponctualite « quitte AUTO_QUELLEN », elle devient une proposition qu'un
    // homme accepte. La clause d'etalon ne se desserre pas : l'objectif ne
    // compte QUE ce que personne n'a decide — donc la quote de confirmation
    // (-13) et elle seule ; le -16 de ponctualite et le -20 humain restent
    // entiers dans la note GLOBALE, qui, elle, ne bouge pas d'un point.
    expect(objektiveNote(eig, 100), "l'objectif ne compte QUE les sources auto").toBe(87);
    expect(zuverlaessigkeitWert(eig, 100), "le global compte tout").toBe(51);
    const n = notationFuerMa(eig, MA, 100);
    expect(n.objektiv).toBe(87);
    expect(n.gesamt).toBe(51);
    for (const q of Object.keys(n.posten))
      if (q === "manuell" || q === "puenktlichkeit")
        expect(AUTO_QUELLEN.includes(q)).toBe(false);
  });

  it("un homme SANS AUCUN FAIT n'a pas de note — une note vide se dit, elle ne s'invente pas (A5)", () => {
    const n = notationFuerMa([], "P-MA-VIERGE", 100);
    expect(n.gesamt, "pas de fait, pas de note — surtout pas 100 par defaut").toBe(null);
    expect(n.objektiv).toBe(null);
    expect(n.posten).toEqual({});
    expect(noteStufe100(null), "et l'ecran n'affiche aucun palier").toBe(null);
  });
});

describe("R20 · A12 — LE BAREME DU JOUR DU FAIT, JAMAIS RETROACTIF", () => {
  it("changer le bareme ne reecrit pas le passe : deux fautes identiques, deux valeurs legitimes", async () => {
    await notationRepository.regelnSpeichern({ deltas: { stellungnahme: -5 } });
    const st1 = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-A", betreff: "Fall im Mai", verursacher: [MA],
    });
    await notationRepository.schuldEntscheiden({ id: st1.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "Motif A", entschiedenVon: "P-el" });

    // Le bareme durcit. Le fait deja juge ne bouge pas.
    await notationRepository.regelnSpeichern({ deltas: { stellungnahme: -12 } });
    expect(ereignisseVon(MA)[0].delta, "le point d'hier garde sa valeur d'hier").toBe(-5);

    const st2 = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-B", betreff: "Fall im Juni", verursacher: [MA],
    });
    await notationRepository.schuldEntscheiden({ id: st2.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "Motif B", entschiedenVon: "P-el" });

    const deltas = ereignisseVon(MA).map((e) => e.delta).sort((a, b) => a - b);
    expect(deltas, "MEME faute, DEUX valeurs — et c'est la regle, pas un defaut").toEqual([-12, -5]);
    expect(notationFuerMa(ereignisseVon(MA), MA, 100).gesamt).toBe(83);
  });

  it("chaque evenement porte sa date : le chiffre est datable, donc explicable", async () => {
    const e = await notationRepository.bewertungHinzufuegen({
      mitarbeiterId: MA, quelle: "ln_ablehnung", delta: -3, notiz: "LN abgelehnt",
    });
    expect(e.createdAt, "l'horodatage est ecrit").toBeTruthy();
    expect(Number.isNaN(Date.parse(e.createdAt)), "et il est lisible").toBe(false);
  });
});

describe("R20 · A11 — LE BAREME PARLE D'ARGENT SANS EN BOUGER (Wortlaut 119)", () => {
  it("ce qu'un manquement coute SE REGLE — et le reglage vaut pour la suite", async () => {
    const std = notationRegelnMitStandard(null);
    expect(std.deltas.stellungnahme, "il existe un standard").toBe(-5);
    const regeln = await notationRepository.regelnSpeichern({ deltas: { tankbeleg_fehlt: -7 } });
    expect(deltaFuer("tankbeleg_fehlt", regeln), "et il se regle dans l'app").toBe(-7);
    // Une source DESACTIVEE ne coute plus rien : le geste existe, il ne compte pas.
    const aus = await notationRepository.regelnSpeichern({ aktiv: { tankbeleg_fehlt: false } });
    expect(deltaFuer("tankbeleg_fehlt", aus)).toBe(0);
  });

  it("aucune ecriture de la notation ne touche un magasin d'argent — la frontiere R1 reste fermee", async () => {
    await notationRepository.regelnSpeichern({ deltas: { stellungnahme: -9 } });
    const st = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-Geld", betreff: "Verstoss", verursacher: [MA],
    });
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "Motif", entschiedenVon: "P-el" });
    // A11 : le bareme RACONTE de l'argent, il n'en DEPLACE pas. Aucune clef de
    // paie / de facturation ne nait de ce parcours. La preuve se lit sur le
    // magasin entier, pas sur une promesse.
    const beruehrt = Object.keys(MEM).filter((k) => k !== NOTATION_KEY && !k.startsWith("state:eventlog"));
    for (const k of beruehrt)
      expect(/lohn|abrechn|rechnung|zahlung|gehalt/i.test(k),
        `la notation a ecrit dans ${k} — la frontiere R1 est percee`).toBe(false);
    // Et le point pose est un POINT DE NOTE, pas un montant.
    expect(ereignisseVon(MA)[0].delta).toBe(-9);
    expect(ereignisseVon(MA)[0].betrag, "aucun montant n'existe ici").toBe(undefined);
  });

  it("un bareme incoherent est REFUSE : une note que personne ne sait expliquer ne s'ecrit pas (A5)", async () => {
    await expect(notationRepository.regelnSpeichern({ deltas: { stellungnahme: 5 } }))
      .rejects.toThrow(/Verstoss|Verstoß/);
    await expect(notationRepository.regelnSpeichern({ startwert: 0 })).rejects.toThrow();
    await expect(notationRepository.regelnSpeichern({ stufen: { gut: 50, mittel: 80 } })).rejects.toThrow();
    await expect(notationRepository.regelnSpeichern({
      puenktlichkeit: { toleranzMinuten: 20, leichtMinuten: 10 } })).rejects.toThrow();
    expect(laden().regeln, "aucun de ces refus n'a laisse de trace ecrite").toBeFalsy();
  });
});

describe("R20 · A5 — LES BORDS", () => {
  it("LE BAREME A ZERO : tout coute zero, la note ne bouge plus, et rien ne casse", async () => {
    await notationRepository.regelnSpeichern({
      deltas: { stellungnahme: 0, ln_ablehnung: 0, ln_verspaetung: 0,
        tankbeleg_fehlt: 0, dokument_verspaetung: 0 },
      puenktlichkeit: { bonus: 0, leichtDelta: 0, starkDelta: 0 },
    });
    const st = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-Null", betreff: "Fall bei Barem 0", verursacher: [MA],
    });
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "Motif", entschiedenVon: "P-el" });
    const [malus] = ereignisseVon(MA);
    expect(malus, "la DECISION existe : elle est le fait, pas le point").toBeTruthy();
    expect(malus.delta, "mais elle ne coute rien").toBe(0);
    expect(notationFuerMa(ereignisseVon(MA), MA, 100).gesamt, "la note reste entiere").toBe(100);
    // Et le detail ne ment pas : un poste a zero n'est pas un poste.
    expect(notationFuerMa(ereignisseVon(MA), MA, 100).posten).toEqual({});
  });

  it("la note est BORNEE : cent malus ne descendent pas sous zero, cent bonus ne montent pas au-dessus de cent", async () => {
    for (let i = 0; i < 40; i++)
      await notationRepository.bewertungHinzufuegen({
        mitarbeiterId: MA, quelle: "manuell", delta: -10, notiz: "Malus " + i });
    expect(zuverlaessigkeitWert(ereignisseVon(MA), 100), "plancher a zero").toBe(0);
    const bonus = Array.from({ length: 40 }, () => ({ quelle: "puenktlichkeit", delta: 5 }));
    expect(zuverlaessigkeitWert(bonus, 100), "plafond a cent").toBe(100);
  });

  it("une STELLUNGNAHME sans chantier ni objet est refusee — un constat anonyme n'est pas un constat", async () => {
    await expect(notationRepository.stellungnahmeSpeichern({ betreff: "Ohne Baustelle" }))
      .rejects.toThrow(/Baustelle/);
    await expect(notationRepository.stellungnahmeSpeichern({ baustelle: "P-B", betreff: "  " }))
      .rejects.toThrow(/Betreff/);
    expect((laden().stellungnahmen || []).length).toBe(0);
  });

  it("trancher sur un constat RETIRE, ou sur un homme qui n'y est plus nomme, est refuse", async () => {
    const st = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-Rand", betreff: "Fall", verursacher: [MA, "P-MA-2"],
    });
    // On retire MA de la liste des nommes.
    await notationRepository.stellungnahmeSpeichern({
      id: st.id, baustelle: "P-Baustelle-Rand", betreff: "Fall", verursacher: ["P-MA-2"],
    });
    await expect(notationRepository.schuldEntscheiden({
      id: st.id, mitarbeiterId: MA, entscheidung: "verschuldet",
      begruendung: "Motif", entschiedenVon: "P-el",
    })).rejects.toThrow(/nicht genannt/);
    // Et sur un dossier supprime : la porte se dit, elle ne fait pas semblant.
    await notationRepository.stellungnahmeLoeschen(st.id, "Vorfall ist geklaert");
    await expect(notationRepository.schuldEntscheiden({
      id: st.id, mitarbeiterId: "P-MA-2", entscheidung: "kein_verschulden",
      entschiedenVon: "P-el",
    })).rejects.toThrow(/nicht gefunden/);
  });
});

describe("R20 · A15 — SES CLAUSES DU WORTLAUT, UNE PAR UNE", () => {
  it("(117) LA SCHULDFRAGE SE TRANCHE A LA MAIN — etre nomme n'est pas etre condamne", async () => {
    const st = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-117", betreff: "Zwei Genannte", verursacher: [MA, "P-MA-2"],
    });
    // Deux hommes nommes, AUCUN point pose : le nommage est automatique, le
    // jugement jamais (A4).
    expect((laden().bewertungEreignisse || []).length).toBe(0);
    // Un seul est juge : l'autre reste indemne.
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "Motif nomme", entschiedenVon: "P-el" });
    expect(ereignisseVon(MA).length).toBe(1);
    expect(ereignisseVon("P-MA-2").length, "l'autre nomme n'a rien").toBe(0);
    // Et « verschuldet » SANS motif est refuse — n203, la garde vit dans la porte.
    const st2 = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-117b", betreff: "Ohne Grund", verursacher: [MA] });
    await expect(notationRepository.schuldEntscheiden({ id: st2.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "   ", entschiedenVon: "P-el" }))
      .rejects.toThrow(/Begründung|Begruendung/);
    // L'ACQUITTEMENT, lui, n'a rien a justifier.
    await expect(notationRepository.schuldEntscheiden({ id: st2.id, mitarbeiterId: MA,
      entscheidung: "kein_verschulden", entschiedenVon: "P-el" })).resolves.toBeTruthy();
  });

  it("(119) LE BAREME DE NOTATION SE REGLE DANS L'APP — et se remet a l'origine", async () => {
    await notationRepository.regelnSpeichern({ deltas: { stellungnahme: -20 } });
    expect((await notationRepository.uebersicht()).regelnEigen, "un bareme propre est declare").toBe(true);
    const zurueck = await notationRepository.regelnZuruecksetzen("Zurueck zum Hausstandard");
    expect(zurueck.deltas.stellungnahme, "et l'origine se retrouve").toBe(-5);
    expect((await notationRepository.uebersicht()).regelnEigen).toBe(false);
  });

  it("(32) LA LEISTUNGSNOTE RESTE INTERNE — ce qui part vers le Mitarbeiter ne porte aucun chiffre", async () => {
    const st = await notationRepository.stellungnahmeSpeichern({
      baustelle: "P-Baustelle-32", betreff: "Interner Fall", verursacher: [MA] });
    await notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: MA,
      entscheidung: "verschuldet", begruendung: "Motif interne", entschiedenVon: "P-el" });
    // On lit par la porte REELLE du Mitarbeiter : sa liste de cloches.
    const { notificationsRepository } = await import("../../notifications/repository.js");
    const meine = await notificationsRepository.list({ maId: MA, art: "ma", id: MA });
    const meldungen = JSON.stringify(await notificationsRepository.meldungenVomTyp(null));
    // Ce qui a ete envoye a « ma:… » existe bien — il apprend l'affaire.
    expect(meldungen).toContain("ma:" + MA);
    expect(Array.isArray(meine)).toBe(true);
    expect(/-\d+\s*(Punkte|Punkt)/.test(meldungen), "aucun point annonce").toBe(false);
    expect(meldungen.includes("Leistungsnote"), "aucune note nommee").toBe(false);
    for (const n of [92, 100, NOTE_START])
      expect(new RegExp("\\b" + n + "\\b").test(meldungen), "aucun chiffre de note").toBe(false);
  });
});
