// ============================================================
//  04.09.2026 (ronde ABC, liste B — DIGNITÉ) — LE POINTAGE FAUX SE CORRIGE.
//
//  CE QUI ÉTAIT MESURÉ. `checkinBuchen` horodate le CLIC (« am = maintenant,
//  jamais antidaté »), calcule l'écart au début planifié, et fait descendre
//  ce retard dans la NOTE du Mitarbeiter (`notation#puenktlichkeitBuchen`).
//  Le pointage était ensuite GRAVÉ : aucune porte du dépôt ne le touchait.
//  Pas de réseau sur le chantier à 6 h et le clic part à 6 h 25 ; la Schicht
//  décalée après coup ; l'homme qui pointe de la voiture garée devant — et sa
//  note reste punie pour un retard qui n'a pas eu lieu, sans aucun moyen de
//  le faire corriger.
//
//  CE QUI EST CONSTRUIT : `sonstigeAntraegeRepository.checkinKorrigieren`
//  (rôle `durchfuehrung`, MOTIF obligatoire, verrou du mois de paie, Verlauf
//  avant/après, cloche au Mitarbeiter, rien d'effacé) et sa cascade
//  `notationRepository.puenktlichkeitStornieren(refId)` — sans le retrait de
//  l'ancien point, les deux s'additionneraient et la correction PUNIRAIT au
//  lieu de réparer (leçon R18/A6, le check-in doublé).
//
//  Portes réelles : les magasins sur MEM/DEMO, `abschlussRepository` pour le
//  mois, `notificationsRepository` pour la cloche, `verlaufListe` pour la
//  trace, et `SonstigeAntraegeBereich` RENDU par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SonstigeAntraegeBereich from "../components/SonstigeAntraegeBereich.jsx";
import { MEM, setDemo } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../repository.js";
import { notationRepository } from "../../notation/repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
const MONAT = new Date().toISOString().slice(0, 7);
const MOTIF = "kein Netz auf der Baustelle — Ankunft war 06:00";
// n°159 : `akteur` est une PERSONNE — un mot de rôle y devient « System » et
// descend dans sa vraie colonne. On nomme donc quelqu'un.
const EL = { akteur: "Frau Weber", rolle: "einsatzleiter" };

/** Un début de Schicht du mois courant, et un pointage 25 minutes plus tard. */
const START = `${MONAT}-15T06:00:00.000Z`;
const SPAET = `${MONAT}-15T06:25:00.000Z`;
const ECHT = `${MONAT}-15T06:00:00.000Z`;

const spur = async (aktion) => (await verlaufListe("antraege")).find((x) => x.aktion === aktion);
const beimMa = async () => notificationsRepository.list({ art: "ma", id: ANNA.id });
const punkte = async () => (await notationRepository.uebersicht()).bewertungEreignisse
  .filter((e) => e.mitarbeiterId === ANNA.id)
  .reduce((s, e) => s + (+e.delta || 0), 0);
// 05.09.2026, décision n°20 : ce que le pointage écrit est une PROPOSITION.
const vorschlaege = async () => (await notationRepository.uebersicht()).notenVorschlaege
  .filter((v) => v.mitarbeiterId === ANNA.id && v.quelle === "puenktlichkeit");

const zu = () => abschlussRepository.schliessen({ monat: MONAT, akteur: "Frau Josan", rolle: "master" });
const auf = () => abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur Check-in",
  akteur: "Frau Josan", rolle: "master" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  vi.useRealTimers();
});

/** Le chemin réel : le Mitarbeiter pointe 25 minutes après le début. */
async function spaetEingecheckt() {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(SPAET));
  const c = await sonstigeAntraegeRepository.checkinBuchen({
    zuweisungRef: "zw-1", mitarbeiterId: ANNA.id, startIso: START, baustelle: "100 SI" });
  vi.useRealTimers();
  return c;
}

describe("DIGNITÉ — un check-in faux se corrige, et la note suit", () => {
  // ============================================================
  //  05.09.2026 — DÉCISION n°20 DE LE PROPRIÉTAIRE (S65), ≠ recommandation : « le
  //  retard mesuré au check-in devient une PROPOSITION d'événement, la note
  //  ne bouge qu'après un OK humain ». La cascade de la correction n'a pas
  //  changé de nature — elle retire ce que le faux pointage avait laissé —
  //  mais ce qu'il laisse est désormais une proposition OUVERTE, et non plus
  //  un point déjà posé. Les deux cas sont mesurés ci-dessous : le retard
  //  seulement proposé, et le retard qu'un homme avait accepté.
  // ============================================================
  it("l'heure change, le retard tombe, et l'ANCIEN point de note est repris", async () => {
    const c = await spaetEingecheckt();
    expect(c.minuten, "25 minutes de retard au pointage").toBe(25);
    const vor = await vorschlaege();
    expect(vor, "…et un malus PROPOSÉ sur sa note").toHaveLength(1);
    expect(vor[0].delta).toBeLessThan(0);
    expect(await punkte(), "rien de posé sans décision humaine").toBe(0);

    const neu = await sonstigeAntraegeRepository.checkinKorrigieren({
      checkinId: c.id, amNeu: ECHT, grund: MOTIF, ...EL });
    expect(neu.am).toBe(ECHT);
    expect(neu.minuten, "arrivé à l'heure : plus de retard").toBe(0);
    expect(neu.stufe).toBe("puenktlich");
    const nach = await vorschlaege();
    expect(nach, "une seule proposition — l'ancienne a été retirée, pas doublée").toHaveLength(1);
    expect(nach[0].delta,
      "l'ancien constat est RETIRÉ avant que le nouveau ne soit posé — sinon la correction punirait")
      .toBeGreaterThan(vor[0].delta);
  });

  it("le retard DÉJÀ ACCEPTÉ est rendu, lui aussi — points et question", async () => {
    const c = await spaetEingecheckt();
    const [v] = await vorschlaege();
    await notationRepository.ereignisEntscheiden({ id: v.id, entscheidung: "angenommen",
      begruendung: "25 Min. ohne Meldung", wer: "Frau Weber" });
    const malus = await punkte();
    expect(malus, "décidé : le point est sur sa note").toBeLessThan(0);

    await sonstigeAntraegeRepository.checkinKorrigieren({
      checkinId: c.id, amNeu: ECHT, grund: MOTIF, ...EL });
    expect(await punkte(), "le point posé pour un retard qui n'a pas eu lieu remonte")
      .toBeGreaterThan(malus);
  });

  it("RIEN N'EST EFFACÉ : l'heure d'origine descend dans korrekturen", async () => {
    const c = await spaetEingecheckt();
    const neu = await sonstigeAntraegeRepository.checkinKorrigieren({
      checkinId: c.id, amNeu: ECHT, grund: MOTIF, ...EL });
    expect(neu.korrekturen).toHaveLength(1);
    expect(neu.korrekturen[0].amAlt, "le pointage reste le sien").toBe(SPAET);
    expect(neu.korrekturen[0].minutenAlt).toBe(25);
    expect(neu.korrekturen[0].grund).toBe(MOTIF);
    expect(neu.korrekturen[0].akteur).toBe("Frau Weber");
  });

  it("SANS DROIT, SANS MOTIF, SANS HEURE, MOIS CLOS — les quatre refus", async () => {
    const c = await spaetEingecheckt();

    for (const rolle of ["mitarbeiter", "material", "kraftstoff"])
      await expect(sonstigeAntraegeRepository.checkinKorrigieren({
        checkinId: c.id, amNeu: ECHT, grund: MOTIF, akteur: "X", rolle }),
        "le bouton peut se cacher, le magasin doit refuser")
        .rejects.toThrow(/Einsatzleitung/);

    await expect(sonstigeAntraegeRepository.checkinKorrigieren({
      checkinId: c.id, amNeu: ECHT, grund: "   ", ...EL }))
      .rejects.toThrow(/Grund/);

    await expect(sonstigeAntraegeRepository.checkinKorrigieren({
      checkinId: c.id, amNeu: "", grund: MOTIF, ...EL }))
      .rejects.toThrow(/Uhrzeit/);

    await zu();
    await expect(sonstigeAntraegeRepository.checkinKorrigieren({
      checkinId: c.id, amNeu: ECHT, grund: MOTIF, ...EL }),
      "une présence est la base de la paie : elle ne se déplace pas dans un mois arrêté")
      .rejects.toThrow(new RegExp(MONAT));
    await auf();

    const neu = await sonstigeAntraegeRepository.checkinKorrigieren({
      checkinId: c.id, amNeu: ECHT, grund: MOTIF, ...EL });
    expect(neu.minuten).toBe(0);
  });

  it("LA TRACE ET LA CLOCHE : Verlauf avant/après avec motif, et le Mitarbeiter l'apprend", async () => {
    const c = await spaetEingecheckt();
    await sonstigeAntraegeRepository.checkinKorrigieren({
      checkinId: c.id, amNeu: ECHT, grund: MOTIF, ...EL });

    const e = await spur("checkin_korrigiert");
    expect(e, "n°158 : aucun acte sans trace").toBeTruthy();
    expect(e.vorher).toBe("spaet");
    expect(e.nachher).toBe("puenktlich");
    expect(e.grund).toBe(MOTIF);
    expect(e.akteur).toBe("Frau Weber");
    expect(e.rolle).toBe("einsatzleiter");
    expect(e.details.amAlt).toBe(SPAET);
    expect(e.details.amNeu).toBe(ECHT);

    // …et le module notation trace SON mouvement de son côté.
    // 05.09.2026, décision n°20 : le retard n'était encore que PROPOSÉ, donc
    // aucun point n'était posé — le total ne remonte pas, il n'était pas
    // descendu. Ce que la trace doit dire, et qu'elle dit : la question posée
    // sur un fait annulé a été retirée.
    const n = (await verlaufListe("notation")).find((x) => x.aktion === "puenktlichkeit_storniert");
    expect(n, "le point de note retiré se relit dans le journal de la note").toBeTruthy();
    expect(+n.nachher, "le total de points ne descend pas").toBeGreaterThanOrEqual(+n.vorher);
    expect(n.details.vorschlaege, "la proposition ouverte est retirée avec le fait").toBe(1);
    expect(n.details.entfernt).toBe(1);

    const glocke = (await beimMa()).find((x) => x.typ === "checkin_korrigiert");
    expect(glocke, "c'est SA note qui bouge — il l'apprend").toBeTruthy();
    expect(glocke.text).toContain(MOTIF);
  });

  it("un no-op ne s'écrit pas et ne sonne pas", async () => {
    const c = await spaetEingecheckt();
    const r = await sonstigeAntraegeRepository.checkinKorrigieren({
      checkinId: c.id, amNeu: SPAET, grund: MOTIF, ...EL });
    expect(r.korrekturen, "la même heure re-signée n'est pas une décision").toBeUndefined();
    expect(await spur("checkin_korrigiert")).toBeUndefined();
  });
});

describe("CASCADE — puenktlichkeitStornieren ne touche QUE le point du check-in", () => {
  it("le malus manuel du même homme reste, le point du pointage part", async () => {
    const c = await spaetEingecheckt();
    await notationRepository.bewertungHinzufuegen({
      mitarbeiterId: ANNA.id, quelle: "manuell", delta: -5, notiz: "Werkzeug verloren" });
    const vorher = await punkte();

    const r = await notationRepository.puenktlichkeitStornieren(c.id);
    // 05.09.2026, décision n°20 : ce que le pointage avait laissé est une
    // PROPOSITION ouverte — elle part avec le fait, et la note ne bouge donc
    // pas (`punkte` = 0). La clause gardée ici ne change pas : le malus posé à
    // la main sur le MÊME homme n'est pas une affaire de pointage.
    expect(r.entfernt).toBe(1);
    expect(r.vorschlaege, "c'est la question ouverte qui est retirée").toBe(1);
    expect(r.punkte, "rien n'avait été posé, rien n'est rendu").toBe(0);
    expect(await punkte(), "seul le point du check-in est repris").toBe(vorher - r.punkte);
    expect(await vorschlaege(), "et la question ne reste pas posée").toHaveLength(0);

    const rest = (await notationRepository.uebersicht()).bewertungEreignisse;
    expect(rest.some((e) => e.quelle === "manuell"),
      "le malus posé à la main n'est pas une affaire de pointage").toBe(true);
  });

  it("rien à reprendre ⇒ rien d'écrit (pas de bruit dans le journal)", async () => {
    const r = await notationRepository.puenktlichkeitStornieren("checkin-inconnu");
    expect(r.entfernt).toBe(0);
    expect((await verlaufListe("notation")).find((x) => x.aktion === "puenktlichkeit_storniert"))
      .toBeUndefined();
  });
});

// ------------------------------------------------------------
//  L'ÉCRAN : le bouton existe pour le rôle, il n'existe pour personne d'autre
// ------------------------------------------------------------
describe("ÉCRAN — le protocole des check-ins porte « Check-in korrigieren »", () => {
  const rendre = async (drole) => {
    const daten = await sonstigeAntraegeRepository.uebersicht();
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(["sonstige_antraege", "uebersicht"], daten);
    qc.setQueryData(["sonstige_antraege", "papierkorb"], []);
    return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(SonstigeAntraegeBereich, { drole, toast: null, mitarbeiter: [ANNA] })));
  };

  it("l'Einsatzleitung le voit, le Mitarbeiter et le Material non", async () => {
    await spaetEingecheckt();
    const html = await rendre("einsatzleiter");
    expect(html).toContain("CHECK-IN-PROTOKOLL");
    expect(html, "le pointage gravé a maintenant son bouton").toContain("Check-in korrigieren");

    for (const drole of ["mitarbeiter", "material"])
      expect(await rendre(drole), `le bouton n'existe pas pour ${drole}`)
        .not.toContain("Check-in korrigieren");
  });
});
