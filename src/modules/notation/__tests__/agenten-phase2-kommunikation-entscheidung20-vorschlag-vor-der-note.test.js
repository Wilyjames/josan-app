// ============================================================
//  05.09.2026 — DÉCISION n°20 DE LE PROPRIÉTAIRE (ENTSCHEIDUNGEN-26-2026-09-05.md,
//  ligne 20), **CONTRE LA RECOMMANDATION DE LA SESSION** :
//
//     « Ponctualité (S65) — PROPOSITION PUIS DÉCISION HUMAINE. ≠ reco —
//       `puenktlichkeit` quitte AUTO_QUELLEN : le retard mesuré au check-in
//       devient une proposition d'événement, la note ne bouge qu'après un OK
//       humain, comme la Schuldfrage. »
//
//  CE QUE LA MAISON FAISAIT, ET QUE CETTE DÉCISION DÉFAIT. `antraege#
//  checkinBuchen` appelait `notation#puenktlichkeitBuchen` en cascade, et ce
//  dernier écrivait le delta DANS LA NOTE, à l'instant du pointage. Un homme
//  dont le téléphone n'avait pas de réseau perdait ses points avant que
//  quiconque ait pu l'entendre — signature d'échec de S65, mot pour mot :
//  « la note tombe à 96 AVANT toute décision humaine ».
//
//  CE QUE CE BANC MET À L'ÉPREUVE — les DEUX moitiés de la décision :
//   ① la machine CONSTATE et ne décide plus (la note ne bouge pas d'un point) ;
//   ② un homme TRANCHE, avec un motif quand cela coûte ;
//   ③ et rien ne reste posé sur un fait annulé.
//
//  Il ne rend AUCUN écran : il joue sur le magasin en mémoire, et lit le
//  texte des sources seulement là où la preuve EST le câblage (le hook et le
//  panneau — une porte sans écran est un travail mort).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeEach, vi } from "vitest";

const meldungen = new Map();
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async sende(m) { meldungen.set(m.id, m); return m; },
    async sendeAlle(l) { for (const m of l || []) meldungen.set(m.id, m); return l; },
    async zurueckziehen(id) { meldungen.delete(id); return { id }; },
  },
}));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur, verlaufListe } = await import("../../../lib/verlauf.js");
const { notationRepository } = await import("../repository.js");
const { AUTO_QUELLEN, BEWERTUNG_QUELLE, VORSCHLAG_QUELLEN, VORSCHLAG_STATUS,
  offeneVorschlaege, vorschlagEntscheidungFehler, notationFuerMa,
  notationRegelnMitStandard } = await import("../logic.js");
const { AKTION_LABEL } = await import("../../verlauf/aktionen.js");

const HIER = path.dirname(fileURLToPath(import.meta.url));
const lies = (p) => fs.readFileSync(path.resolve(HIER, p), "utf8");

// L'homme de S65, préfixé comme l'exige l'exploitation réelle.
const TOMASZ = "ma-p-kette-e20-tomasz";
const CHECKIN = "chk-kette-e20-4103-2109";
const GLOCKE = (id) => "notenvorschlag:" + id;

const START = () => notationRegelnMitStandard(null).startwert;
/** La note TELLE QU'ELLE S'AFFICHE. `null` = cet homme ne porte AUCUN point :
 *  c'est la règle du module (« 66 lignes à 100 ne se lisent pas »), et c'est
 *  précisément ce que la décision 20 doit préserver tant que personne n'a
 *  tranché — pas « 100 », mais « rien à dire sur lui ». */
const note = async (maId) => {
  const u = await notationRepository.uebersicht();
  return notationFuerMa(u.bewertungEreignisse, maId, START()).gesamt;
};
const vorschlaege = async () => (await notationRepository.uebersicht()).notenVorschlaege || [];

/** Le retard de S65 : 38 minutes, chantier et jour nommés. */
const konstatiere = (minuten = 38, refId = CHECKIN) =>
  notationRepository.puenktlichkeitBuchen({
    mitarbeiterId: TOMASZ, minutenVerspaetung: minuten, refId,
    baustelle: "P-4103 Frankfurt Ost Gleis 7", am: "2026-09-21",
  });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  meldungen.clear();
  setVerlaufAkteur({ name: "Nina Brandt", rolle: "einsatzleiter" });
});

// ---------------------------------------------------------------
//  ÉTAGE 1 — LA MACHINE CONSTATE, ELLE NE DÉCIDE PLUS.
// ---------------------------------------------------------------
describe("décision 20 ① — le retard se PROPOSE, il ne se booke plus", () => {
  it("`puenktlichkeit` a QUITTÉ les sources objectives — et reste une source", () => {
    // C'est le cœur de la décision : « la note objective est celle que
    // personne n'a décidée ; un point qu'un homme a dû accepter n'en est
    // plus une ».
    expect(AUTO_QUELLEN, "décision 20 : elle n'est plus objective")
      .not.toContain("puenktlichkeit");
    expect(BEWERTUNG_QUELLE, "elle reste une source d'événement")
      .toContain("puenktlichkeit");
    expect(VORSCHLAG_QUELLEN, "elle est nommée comme ce qui se propose")
      .toContain("puenktlichkeit");
    expect(VORSCHLAG_STATUS).toEqual(["vorgeschlagen", "angenommen", "abgelehnt"]);
  });

  it("LE TORT MESURÉ EST ÉTEINT : le pointage NE FAIT PLUS BOUGER LA NOTE", async () => {
    const avant = await note(TOMASZ);
    const v = await konstatiere();
    expect(v.status, "un constat, pas un point").toBe("vorgeschlagen");
    expect(await note(TOMASZ), "la note n'a pas bougé d'un point").toBe(avant);
    const u = await notationRepository.uebersicht();
    expect(u.bewertungEreignisse.filter((e) => e.quelle === "puenktlichkeit"),
      "aucun événement de ponctualité n'a été posé").toEqual([]);
  });

  it("le fait mesuré est GARDÉ ENTIER — minutes, chantier, jour, barème du jour", async () => {
    const v = await konstatiere(38);
    expect(v.minutenVerspaetung).toBe(38);
    expect(v.baustelle).toBe("P-4103 Frankfurt Ost Gleis 7");
    expect(v.am).toBe("2026-09-21");
    expect(v.refTabelle).toBe("checkins");
    expect(v.refId).toBe(CHECKIN);
    // Le delta QUI SERAIT POSÉ est calculé tout de suite, au barème du jour :
    // décider trois jours plus tard ne doit pas coûter un autre prix.
    expect(v.delta, "38 min = retard fort, au barème standard").toBeLessThan(0);
    expect(v.entschiedenAm).toBeNull();
    expect(v.begruendung).toBeNull();
  });

  it("BORD : le check-in rejoué ne fait pas DEUX propositions du même retard", async () => {
    const a = await konstatiere(38);
    const b = await konstatiere(38);
    expect(b.id, "la première est RÉÉCRITE, jamais dupliquée").toBe(a.id);
    expect((await vorschlaege()).length).toBe(1);
  });

  it("un pointage À L'HEURE se décide AUSSI — la maison ne monte pas une note sans décision", async () => {
    const v = await konstatiere(0);
    expect(v.delta, "le bonus du barème standard").toBeGreaterThan(0);
    expect(v.status).toBe("vorgeschlagen");
    expect(await note(TOMASZ), "…et il ne monte pas tout seul").toBeNull();
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — LA QUESTION EST POSÉE À QUELQU'UN.
// ---------------------------------------------------------------
describe("décision 20 ② — sans cloche, « proposition puis décision » se lit « proposition puis rien »", () => {
  it("UNE cloche part à l'Einsatzleitung — AUCUNE au Mitarbeiter (Wortlaut n°32)", async () => {
    const v = await konstatiere();
    const m = meldungen.get(GLOCKE(v.id));
    expect(m, "la décision appartient à l'Einsatzleitung").toBeTruthy();
    expect(m.an).toBe("dispo:einsatzleiter");
    expect(m.typ).toBe("notenvorschlag_offen");
    expect(m.ziel).toEqual({ view: "notation" });
    expect([...meldungen.values()].filter((x) => String(x.an).startsWith("ma:")),
      "la note est interne — il n'apprend pas son chiffre").toEqual([]);
  });

  it("BORD : rejouer le check-in ne fait pas sonner deux fois (id dérivé)", async () => {
    const a = await konstatiere();
    await konstatiere();
    expect([...meldungen.keys()].filter((k) => k.startsWith("notenvorschlag:")))
      .toEqual([GLOCKE(a.id)]);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 3 — LA MAIN QUI TRANCHE.
// ---------------------------------------------------------------
describe("décision 20 ③ — un homme décide, et il le motive quand cela coûte", () => {
  it("la garde : un motif est exigé pour ACCEPTER, jamais pour REFUSER", () => {
    // Même asymétrie que la Schuldfrage : on motive ce qui COÛTE, pas ce qui
    // acquitte.
    expect(vorschlagEntscheidungFehler({ entscheidung: "angenommen" })).toBeTruthy();
    expect(vorschlagEntscheidungFehler({ entscheidung: "angenommen", begruendung: "  " })).toBeTruthy();
    expect(vorschlagEntscheidungFehler({ entscheidung: "angenommen", begruendung: "Kein Nachweis" })).toBeNull();
    expect(vorschlagEntscheidungFehler({ entscheidung: "abgelehnt" })).toBeNull();
    expect(vorschlagEntscheidungFehler({ entscheidung: "irgendwas" })).toBeTruthy();
  });

  it("la porte REFUSE une acceptation sans motif — l'écran n'est que la politesse", async () => {
    const v = await konstatiere();
    await expect(notationRepository.ereignisEntscheiden({
      id: v.id, entscheidung: "angenommen", wer: "einsatzleiter" })).rejects.toThrow();
    expect(await note(TOMASZ), "rien n'a bougé").toBeNull();
  });

  it("ACCEPTÉE : le point se pose, la note bouge, la question cesse d'être posée", async () => {
    const v = await konstatiere();
    const avant = await note(TOMASZ);
    const n = await notationRepository.ereignisEntscheiden({
      id: v.id, entscheidung: "angenommen", begruendung: "Kein Nachweis für die Störung",
      wer: "Nina Brandt" });
    expect(n.status).toBe("angenommen");
    expect(n.entschiedenVon).toBe("Nina Brandt");
    expect(n.begruendung).toBe("Kein Nachweis für die Störung");
    expect(n.ereignisId, "le point posé est NOMMÉ dans la proposition").toBeTruthy();
    expect(avant, "avant la décision, il ne porte aucun point").toBeNull();
    expect(await note(TOMASZ), "…et c'est MAINTENANT que la note descend")
      .toBe(START() + v.delta);
    expect(meldungen.get(GLOCKE(v.id)), "une question répondue ne reste pas posée")
      .toBeUndefined();
    // Le motif voyage jusqu'au point lui-même : « −5 » sans un mot ne
    // s'explique pas dans six mois (n°203).
    const u = await notationRepository.uebersicht();
    const e = u.bewertungEreignisse.find((x) => x.id === n.ereignisId);
    expect(e.notiz).toContain("Kein Nachweis für die Störung");
    expect(e.erstelltVon).toBe("Nina Brandt");
  });

  it("REFUSÉE : aucun point, et le constat RESTE au dossier — on n'efface pas l'histoire", async () => {
    const v = await konstatiere();
    const n = await notationRepository.ereignisEntscheiden({
      id: v.id, entscheidung: "abgelehnt", wer: "Nina Brandt" });
    expect(n.status).toBe("abgelehnt");
    expect(n.ereignisId).toBeNull();
    expect(await note(TOMASZ), "un constat refusé ne coûte rien").toBeNull();
    expect((await vorschlaege()).length, "il reste écrit, marqué refusé").toBe(1);
    expect(offeneVorschlaege(await vorschlaege()), "il n'attend plus personne").toEqual([]);
    expect(meldungen.get(GLOCKE(v.id))).toBeUndefined();
  });

  it("RÉVERSIBLE comme la Schuldfrage : re-décider retire le point déjà posé", async () => {
    const v = await konstatiere();
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen",
      begruendung: "Zunächst kein Nachweis", wer: "Nina Brandt" });
    expect(await note(TOMASZ)).toBe(START() + v.delta);
    const n = await notationRepository.ereignisEntscheiden({ id: v.id,
      entscheidung: "abgelehnt", wer: "Jörg Petrak" });
    expect(n.status).toBe("abgelehnt");
    expect(await note(TOMASZ), "« une note punie pour une faute non établie est pire »")
      .toBeNull();
    const u = await notationRepository.uebersicht();
    expect(u.bewertungEreignisse.filter((e) => e.quelle === "puenktlichkeit"),
      "le point ne reste pas debout sans décision").toEqual([]);
  });

  it("BORD : une proposition DÉJÀ TRANCHÉE ne se rouvre pas dans le dos de qui l'a tranchée", async () => {
    const v = await konstatiere();
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "abgelehnt" });
    // Le check-in rejoué (retour de réseau, second clic) ne remet pas la
    // question : la correction du pointage passe par `puenktlichkeitStornieren`.
    const wieder = await konstatiere();
    expect(wieder.status).toBe("abgelehnt");
    expect(offeneVorschlaege(await vorschlaege())).toEqual([]);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 4 — RIEN NE RESTE POSÉ SUR UN FAIT ANNULÉ.
// ---------------------------------------------------------------
describe("décision 20 ④ — le pointage corrigé emporte le point ET la question", () => {
  it("une proposition OUVERTE tombe avec le check-in, sa cloche avec elle", async () => {
    const v = await konstatiere();
    const r = await notationRepository.puenktlichkeitStornieren(CHECKIN);
    expect(r.vorschlaege, "la question retirée").toBe(1);
    expect(r.punkte, "…mais aucun point rendu : rien n'avait été décidé").toBe(0);
    expect(await vorschlaege()).toEqual([]);
    expect(meldungen.get(GLOCKE(v.id)),
      "décider d'un retard qui n'a plus eu lieu est la faute à éviter").toBeUndefined();
  });

  it("une proposition ACCEPTÉE tombe AVEC son point — les deux, jamais l'un sans l'autre", async () => {
    const v = await konstatiere();
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen",
      begruendung: "Kein Nachweis", wer: "Nina Brandt" });
    const r = await notationRepository.puenktlichkeitStornieren(CHECKIN);
    expect(r.punkte, "les points rendus à la note").toBe(v.delta);
    expect(await note(TOMASZ), "il ne porte plus aucun point").toBeNull();
    expect(await vorschlaege()).toEqual([]);
  });

  it("sans rien à retirer, la porte ne ment pas : trois zéros", async () => {
    expect(await notationRepository.puenktlichkeitStornieren("chk-inconnu"))
      .toEqual({ entfernt: 0, punkte: 0, vorschlaege: 0 });
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 5 — LA TRACE (n°158) ET SES MOTS (K-1676).
// ---------------------------------------------------------------
describe("décision 20 ⑤ — l'écriture laisse sa trace, et elle se lit en six langues", () => {
  it("les deux gestes sont au journal, avec leur ancien → nouveau", async () => {
    const v = await konstatiere();
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen",
      begruendung: "Kein Nachweis", wer: "Nina Brandt" });
    const j = await verlaufListe("notation");
    const erstellt = j.find((x) => x.aktion === "notenvorschlag_erstellt");
    const entschieden = j.find((x) => x.aktion === "notenvorschlag_entschieden");
    expect(erstellt, "une écriture sans trace est une faute (n°158)").toBeTruthy();
    // Ce qui change quand on PROPOSE, c'est le nombre de décisions en attente.
    expect(erstellt.vorher).toBe("0");
    expect(erstellt.nachher).toBe("1");
    expect(entschieden, "et la décision aussi").toBeTruthy();
    expect(entschieden.vorher).toBe("vorgeschlagen");
    expect(entschieden.nachher).toBe("angenommen");
    expect(entschieden.grund).toBe("Kein Nachweis");
  });

  it("K-1676 : les deux codes ont leur libellé allemand — sinon le journal parle jeton", () => {
    // Sans ces deux lignes, l'écran Verlauf rendait « notenvorschlag erstellt »
    // par son repli brut, hors tt() : identique chez Kadir (tr) et Ionuț (ro).
    expect(AKTION_LABEL.notenvorschlag_erstellt).toBe("Notenpunkt vorgeschlagen");
    expect(AKTION_LABEL.notenvorschlag_entschieden).toBe("Notenpunkt entschieden");
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 6 — UNE PORTE SANS ÉCRAN EST UN TRAVAIL MORT.
// ---------------------------------------------------------------
describe("décision 20 ⑥ — la seconde moitié de la décision a un écran", () => {
  const HOOKS = lies("../hooks.js");
  const SCHIRM = lies("../components/StellungnahmeBereich.jsx");
  const INDEX = lies("../index.js");

  it("le hook porte les propositions ET le geste qui les tranche", () => {
    expect(HOOKS, "sans cela l'écran ne voit aucune proposition")
      .toContain("notenVorschlaege: daten.notenVorschlaege");
    expect(HOOKS, "…et n'a aucune porte pour décider")
      .toContain("ereignisEntscheiden: aktion(");
    // Le repli du premier rendu porte la même clef : un écran qui dit « rien
    // à décider » pendant 200 ms est un écran qui ment.
    expect(HOOKS).toMatch(/const LEER = \{[\s\S]*notenVorschlaege: \[\]/);
  });

  it("l'écran Notation rend le panneau, et il appelle la porte", () => {
    expect(SCHIRM).toContain("offeneVorschlaege");
    expect(SCHIRM).toContain("VorschlagZeile");
    expect(SCHIRM).toContain("no.ereignisEntscheiden");
    // Le panneau disparaît quand il n'y a rien à trancher : une section vide
    // sur un écran de travail se lit comme une panne.
    expect(SCHIRM).toContain("{offeneVs.length > 0 && (");
  });

  it("la porte du module expose la règle — un voisin ne devine pas", () => {
    for (const nom of ["VORSCHLAG_QUELLEN", "VORSCHLAG_STATUS",
      "offeneVorschlaege", "vorschlagEntscheidungFehler"]) {
      expect(INDEX, `${nom} sort du module`).toContain(nom);
    }
  });

  it("la cascade du check-in fait voyager le chantier et le jour", () => {
    // Un « −5, à décider » sans chantier ni date ne se tranche pas : il se
    // reporte. Les deux appels de `antraege#checkin*` les passent.
    const ANTR = lies("../../antraege/repository.js");
    const appels = ANTR.split("puenktlichkeitBuchen({").slice(1);
    expect(appels.length, "les deux appels de la cascade").toBe(2);
    for (const a of appels) {
      const kopf = a.slice(0, 260);
      expect(kopf).toContain("baustelle:");
      expect(kopf).toContain("am:");
    }
  });
});
