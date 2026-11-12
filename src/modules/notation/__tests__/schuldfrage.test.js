// ============================================================
//  LA SCHULDFRAGE SE TRANCHE À LA MAIN — décision le propriétaire 08.08.2026 :
//  « on doit manuellement trancher si c'est notre Mitarbeiter qui a eu
//  tort et dans ce cas sa note diminue. »
//
//  Ce banc protège deux choses : être NOMMÉ ne coûte pas un point, et une
//  décision se retire — parce qu'une note punie pour une faute non
//  établie est pire qu'une note trop douce.
//
//  NIVEAU 1 : le signalement suit L'HOMME, pas le chantier — visible
//  partout où la Disposition le planifie, jamais bloquant, jamais montré
//  au Mitarbeiter (Wortlaut 32 : la note reste interne).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM } from "../../../lib/storage.js";
import { notationRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import {
  schuldStand, offeneSchuldfragen, maStellungnahmeHinweise, hinweiseFuerPersonen,
  notationFuerMa, SCHULD_WORT, NOTE_START,
} from "../logic.js";
import { schichtBereitschaft } from "../../../lib/bereitschaft.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const lade = async () => notationRepository.uebersicht();
const malus = (S, maId, refId) => S.bewertungEreignisse.filter((e) =>
  e.quelle === "stellungnahme" && e.mitarbeiterId === maId && e.refId === refId);

describe("Schuldfrage — nommer n'est pas condamner", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    if (notificationsRepository._resetDemo) notificationsRepository._resetDemo();
  });

  const anlegen = () => notationRepository.stellungnahmeSpeichern({
    baustelle: "Speyer Bf", betreff: "Warnkleidung nicht getragen",
    verursacher: ["m1", "m2"], erstelltVon: "einsatzleiter" });

  it("créer une Stellungnahme ne retire AUCUN point", async () => {
    const s = await anlegen();
    const S = await lade();
    expect(malus(S, "m1", s.id)).toEqual([]);
    expect(malus(S, "m2", s.id)).toEqual([]);
    expect(notationFuerMa(S.bewertungEreignisse, "m1").gesamt).toBe(null);
  });

  it("la question s'ouvre pour chaque personne nommée", async () => {
    const s = await anlegen();
    const S = await lade();
    expect(schuldStand(s, "m1", S.bewertungEreignisse).status).toBe("offen");
    expect(offeneSchuldfragen(S.stellungnahmen, S.bewertungEreignisse)).toHaveLength(2);
  });

  it("« Verschulden festgestellt » — et SEULEMENT là — la note baisse", async () => {
    const s = await anlegen();
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Verstoß eingeräumt", entschiedenVon: "gf" });
    const S = await lade();
    expect(malus(S, "m1", s.id)).toHaveLength(1);
    expect(malus(S, "m1", s.id)[0].delta).toBe(-5);
    expect(notationFuerMa(S.bewertungEreignisse, "m1").gesamt).toBe(NOTE_START - 5);
    // l'autre n'a rien fait de prouvé : il ne perd rien
    expect(malus(S, "m2", s.id)).toEqual([]);
  });

  it("la décision porte un nom, une date et un motif", async () => {
    const s = await anlegen();
    const neu = await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Verstoß eingeräumt", entschiedenVon: "gf" });
    const stand = schuldStand(neu, "m1", (await lade()).bewertungEreignisse);
    expect(stand.entschiedenVon).toBe("gf");
    expect(stand.begruendung).toBe("Verstoß eingeräumt");
    expect(stand.entschiedenAm).toBeTruthy();
    expect(stand.widerspruch, "l'étiquette et la note disent la même chose").toBe(false);
  });

  it("« kein Verschulden » ne coûte rien et ferme la question", async () => {
    const s = await anlegen();
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m2",
      entscheidung: "kein_verschulden", entschiedenVon: "gf" });
    const S = await lade();
    expect(malus(S, "m2", s.id)).toEqual([]);
    expect(offeneSchuldfragen(S.stellungnahmen, S.bewertungEreignisse).map((f) => f.mitarbeiterId))
      .toEqual(["m1"]);
  });

  it("REVENIR sur une décision rend les points", async () => {
    const s = await anlegen();
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Verstoss eingeraeumt", entschiedenVon: "gf" });
    expect(malus(await lade(), "m1", s.id)).toHaveLength(1);
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "offen", begruendung: "neue Aussage", entschiedenVon: "gf" });
    const S = await lade();
    expect(malus(S, "m1", s.id), "le malus disparaît avec la décision").toEqual([]);
    expect(notationFuerMa(S.bewertungEreignisse, "m1").gesamt).toBe(null);
  });

  it("décider deux fois ne punit pas deux fois", async () => {
    const s = await anlegen();
    for (let i = 0; i < 3; i++)
      await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
        entscheidung: "verschuldet", begruendung: "Verstoss eingeraeumt", entschiedenVon: "gf" });
    expect(malus(await lade(), "m1", s.id)).toHaveLength(1);
  });

  it("on ne tranche que pour quelqu'un qui est nommé", async () => {
    const s = await anlegen();
    await expect(notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m9",
      entscheidung: "verschuldet" })).rejects.toThrow(/nicht genannt/);
    await expect(notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "vielleicht" })).rejects.toThrow(/Entscheidung/);
  });

  it("retirer quelqu'un de la liste efface son malus", async () => {
    const s = await anlegen();
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Verstoss eingeraeumt", entschiedenVon: "gf" });
    await notationRepository.stellungnahmeSpeichern({ id: s.id, baustelle: "Speyer Bf",
      betreff: "Warnkleidung nicht getragen", verursacher: ["m2"] });
    const S = await lade();
    expect(malus(S, "m1", s.id), "plus mis en cause, plus puni").toEqual([]);
  });

  it("supprimer l'affaire efface le malus qu'elle avait posé", async () => {
    const s = await anlegen();
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Verstoss eingeraeumt", entschiedenVon: "gf" });
    await notationRepository.stellungnahmeLoeschen(s.id, "Vorfall ist geklaert");
    const S = await lade();
    expect(S.bewertungEreignisse.filter((e) => e.quelle === "stellungnahme")).toEqual([]);
  });

  it("les données d'avant la décision : un malus déjà posé vaut « verschuldet »", () => {
    const alt = { id: "st-alt", baustelle: "X", verursacher: ["m1", "m2"], status: "offen" };
    const ereignisse = [{ quelle: "stellungnahme", refId: "st-alt", mitarbeiterId: "m1", delta: -5 }];
    expect(schuldStand(alt, "m1", ereignisse).status).toBe("verschuldet");
    expect(schuldStand(alt, "m2", ereignisse).status,
      "et personne n'est condamné rétroactivement").toBe("offen");
  });

  it("le Mitarbeiter apprend l'issue — jamais le chiffre", async () => {
    const s = await anlegen();
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Verstoss eingeraeumt", entschiedenVon: "gf" });
    const n = await notificationsRepository.list({ art: "ma", id: "m1" });
    const entschieden = n.find((x) => x.typ === "stellungnahme_entschieden");
    expect(entschieden).toBeTruthy();
    // ce que le Mitarbeiter LIT : ni chiffre, ni mot de notation.
    // (on ne teste pas l'objet entier — un id aléatoire peut contenir « -5 ».)
    expect(`${entschieden.titel} ${entschieden.text}`).not.toMatch(/\d+\s*Punkt|Note|Bewertung|[-−]\s?\d/);
  });
});

describe("Niveau 1 — le signalement suit l'homme", () => {
  const stellungnahmen = [{ id: "st1", baustelle: "Kaiserslautern Hbf", status: "offen",
    betreff: "Sicherheitsverstoß", verursacher: ["m1"], createdAt: "2026-08-01T08:00:00Z",
    schuldfrage: {} }];

  it("il est signalé même planifié sur un TOUT AUTRE chantier", () => {
    const h = maStellungnahmeHinweise(stellungnahmen, [], "m1");
    expect(h).toHaveLength(1);
    expect(h[0].text).toContain(SCHULD_WORT.offen);
    expect(h[0].baustelle, "l'affaire nomme son chantier, mais le signal suit l'homme")
      .toBe("Kaiserslautern Hbf");
  });
  it("une affaire close ne suit plus personne", () => {
    const zu = [{ ...stellungnahmen[0], status: "erledigt" }];
    expect(maStellungnahmeHinweise(zu, [], "m1")).toEqual([]);
  });
  it("les autres ne portent rien", () => {
    expect(maStellungnahmeHinweise(stellungnahmen, [], "m2")).toEqual([]);
  });

  it("dans la Bereitschaft §3.1 : signalé, JAMAIS bloquant", () => {
    const hinweise = hinweiseFuerPersonen(stellungnahmen, [], [{ name: "Anna" }],
      [{ id: "m1", name: "Anna" }]);
    expect(hinweise).toHaveLength(1);
    const br = schichtBereitschaft({
      personen: [{ name: "Anna", bestaetigt: true }], zeitOk: true, hinweise });
    const check = br.checks.find((c) => c.bereich === "hinweis");
    expect(check.ok).toBe(false);
    expect(check.blockierend, "la Schicht part quand même").toBe(false);
    expect(br.blockiert).toBe(false);
    expect(check.text).toContain("Anna");
  });
  it("sans Stellungnahme ouverte, aucun point ne s'ajoute au score", () => {
    const br = schichtBereitschaft({ personen: [{ name: "Anna", bestaetigt: true }], zeitOk: true });
    expect(br.checks.some((c) => c.bereich === "hinweis")).toBe(false);
    expect(br.prozent).toBe(100);
  });
});

// ============================================================
//  LA DÉCISION LAISSE UNE TRACE — 02.09.2026, agents (doctrine n°158).
//  « schuldEntscheiden declare un homme fautif et note son malus sans une
//  ligne au Verlauf » : le malus tombait, et six mois plus tard le journal
//  universel ne savait ni qui avait tranché, ni quand, ni pourquoi.
//  Ce banc lit le VRAI journal (state:eventlog), pas le texte de la source.
// ============================================================
describe("Schuldfrage — la décision passe par le Verlauf universel", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    if (notificationsRepository._resetDemo) notificationsRepository._resetDemo();
  });

  const anlegen = () => notationRepository.stellungnahmeSpeichern({
    baustelle: "Speyer Bf", betreff: "Warnkleidung nicht getragen",
    verursacher: ["m1"], erstelltVon: "einsatzleiter" });

  const spuren = async () => (await verlaufListe("notation"))
    .filter((e) => e.aktion === "schuldfrage_entschieden");

  it("« verschuldet » nomme QUI a tranché, POURQUOI, et le point retiré", async () => {
    const s = await anlegen();
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Weste im Auto gelassen",
      entschiedenVon: "le propriétaire" });
    const [ev] = await spuren();
    expect(ev, "la décision qui fait bouger une note doit s'écrire au Verlauf").toBeTruthy();
    expect(ev.akteur).toBe("le propriétaire");
    expect(ev.ts, "le cahier §1 : chaque événement est précisément daté").toBeTruthy();
    expect(ev.grund).toBe("Weste im Auto gelassen");
    expect(ev.vorher).toBe("offen");
    expect(ev.nachher).toBe("verschuldet");
    expect(ev.ref.stellungnahmeId).toBe(s.id);
    expect(ev.ref.mitarbeiterId).toBe("m1");
    // Le chiffre de la trace est CELUI de l'événement de note, jamais un
    // second calcul : une seule autorité pour un même point.
    const S = await lade();
    expect(ev.details.malus).toBe(malus(S, "m1", s.id)[0].delta);
    expect(ev.details.bewertungId).toBe(malus(S, "m1", s.id)[0].id);
  });

  it("le RETRAIT se trace aussi : rendre le point n'est pas moins grave que le prendre", async () => {
    const s = await anlegen();
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "verschuldet", begruendung: "Weste im Auto gelassen",
      entschiedenVon: "le propriétaire" });
    await notationRepository.schuldEntscheiden({ id: s.id, mitarbeiterId: "m1",
      entscheidung: "offen", begruendung: "Zeuge widerspricht",
      entschiedenVon: "le propriétaire" });
    const alle = await spuren();
    expect(alle).toHaveLength(2);
    const rueck = alle[0]; // verlaufListe rend le plus récent d'abord
    expect(rueck.vorher).toBe("verschuldet");
    expect(rueck.nachher).toBe("offen");
    expect(rueck.details.malus, "plus aucun point posé").toBe(0);
    expect(rueck.details.zurueckgenommen, "le malus a bien été repris").toBe(true);
    const S = await lade();
    expect(malus(S, "m1", s.id)).toEqual([]);
  });
});
