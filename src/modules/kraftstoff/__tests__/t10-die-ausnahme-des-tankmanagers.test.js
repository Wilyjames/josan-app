// ============================================================
//  LOT t10 · 24.10.2026 — L'EXCEPTION DU TANKMANAGER.
//
//  L'ORDRE DU PROPRIÉTAIRE, mot pour mot : « quand il y a Schicht storniert,
//  Ausfallschicht (bezahlt & unbezahlt) usw… les Mitarbeiter sont sommés de
//  rembourser l'argent du Tank. Mais le Tankmanager peut accorder une
//  exception si le Mitarbeiter est trotzdem allé au Schicht parce qu'il ne
//  savait pas. Mais l'exception est streng dokumentiert et vue par le
//  Geschäftsführung, Teamleiter, Einsatzleiter et QM-Manager. »
//
//  CE QUI ÉTAIT MESURÉ (carte du 24.10) : la créance existait déjà et
//  fonctionnait — `rueckzahlungsFaelle` relit le plan et réclame la totalité
//  dès que la Schicht est Storniert / Ausfallschicht* / effacée / non
//  exécutée. Ce qui n'existait NULLE PART, c'était la sortie : aucune porte du
//  module n'écrivait jamais autre chose que « offen » et « erledigt », et le
//  statut « storniert » que son filtre écarte était un champ mort. L'homme qui
//  s'était déplacé pour rien, parce que personne ne l'avait prévenu, devait
//  rendre l'argent de son carburant comme les autres.
//
//  CE QUE CE BANC MESURE — SIX BLOCS, ONZE BANCS, et ce que chacun tient :
//   ① LE CHEMIN (2) — la créance naît à l'annulation, l'exception l'éteint, et
//     le cas cesse d'être re-signalé. Y compris sur une créance DÉJÀ réclamée :
//     elle est REPRISE, jamais laissée ouverte derrière une exonération.
//   ② LES REFUS (4) — motif absent, droit retiré, mois clos, Anfrage inconnue.
//   ③ LA KENNUNG DÉTERMINISTE (1) — deux appels du même geste, une seule
//     ligne. Elle ne dépend d'aucune garde métier annexe (Gate Sweep I1).
//   ④ LA CLOCHE (2) — aux quatre profils nommés, et à l'homme : chez lui EN
//     REMPLACEMENT de l'avis kritisch qui lui réclamait l'argent, et non en
//     kritisch — il ne doit plus rien.
//   ⑤ LE VERLAUF (1) — « streng dokumentiert » : un changement, son avant et
//     son après, le motif, le montant, l'Anfrage, l'auteur.
//   ⑥ LES DEUX DROITS (1) — décider est au Tankmanager (domaine `kraftstoff`),
//     voir est aux quatre (domaine `kraftstoff_rueckzahlung_ausnahme`), et
//     l'Einsatzleitung atteint enfin l'écran où l'exception se lit.
//
//  CHIFFRES DÉCLARÉS : 50,00 € libérés sur une demande de 61,63 € ; la Schicht
//  du mercredi (`2026-W36_0_2_0`) passe « Storniert » ; la créance vaut donc
//  50,00 €, et l'exception porte ce même montant — une exonération ne recalcule
//  jamais la somme, elle l'éteint.
//
//  ROUGE D'ABORD : joué sur `v2-socle@71d168f34` (sans le lot), les onze bancs
//  tombent — `rueckzahlungAusnahmeGewaehren` n'y existe pas, et le module
//  `rueckzahlungAusnahme.js` non plus.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository, kraftstoffAusnahme } from "../repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { rueckzahlungsFaelle } from "../logic.js";
import { AUSNAHME_STATUS, ausnahmeZeugen, ausnahmeKennung, ausnahmen,
  darfAusnahmeGewaehren, darfAusnahmeSehen } from "../rueckzahlungAusnahme.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";

const ANNA = { id: "ma-fiktiv", name: "Fiktiv Fahrerin" };
const MONAT = new Date().toISOString().slice(0, 7);
const TAG = "2026-W36";
const SCHICHT = TAG + "_0_2_0";           // mercredi, premier Kasten, première place
const KF = { bearbeiter: "Fiktiv Tankmanager", rolle: "kraftstoff" };
const MOTIF = "war trotz Storno vor Ort — die Absage kam erst nach Dienstbeginn";

/** Le plan que `rueckzahlungsFaelle` relit : la Schicht du mercredi est
 *  STORNIERT, et la Fiktiv Fahrerin y est toujours inscrite. */
const WEEKS = [{ tag: TAG, blocks: [{
  days: [{}, {}, { status: "Storniert" }, {}, {}, {}, {}],
  pers: [{ perDay: [null, null, { abgerechnet: ANNA.name }, null, null, null, null] }],
}] }];

const beimMa = async () => notificationsRepository.list({ art: "ma", id: ANNA.id });
const beiProfil = async (drole) => notificationsRepository.list({ art: "dispo", drole });
const spur = async (aktion) => (await verlaufListe("kraftstoff")).find((x) => x.aktion === aktion);
const zahlungen = async () => (await kraftstoffRepository.leitstand()).rueckzahlungen || [];
const faelle = async () => rueckzahlungsFaelle({
  anfragen: (await kraftstoffRepository.leitstand()).anfragen,
  weeks: WEEKS, rueckzahlungen: await zahlungen() });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Fiktiv Tankmanager", rolle: "Kraftstoff" });
  _readFromFuerBank({ "kraftstoff:rueckzahlung_ausnahme": "ein" });   // KS-04 : la porte est derrière cette clé, STANDARD AUS
});

/** 61,63 € demandés, 50,00 € libérés — l'argent est parti dès « angenommen ». */
async function bisZumGeld() {
  const a = await kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Hbf", betragVorschlag: 61.63,
    schichtId: SCHICHT, schichtInfo: { baustelle: "100 SI", datum: MONAT + "-02" } });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Fiktiv Tankmanager" });
  return a;
}

describe("① le chemin : la créance naît à l'annulation, l'exception l'éteint", () => {
  it("le cas est reconnu à 50,00 €, et l'exception le fait taire SANS passer par une réclamation", async () => {
    const a = await bisZumGeld();
    const vorher = await faelle();
    expect(vorher, "la Schicht est Storniert et 50,00 € sont partis").toHaveLength(1);
    expect(vorher[0].grund).toBe("storniert");
    expect(vorher[0].betrag).toBe(50);

    const ausnahme = await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({
      anfrageId: a.id, grund: MOTIF, forderungGrund: "Schicht storniert", ...KF });
    expect(ausnahme.status).toBe(AUSNAHME_STATUS);
    expect(ausnahme.betrag, "une exonération éteint la somme, elle ne la recalcule pas").toBe(50);
    expect(ausnahme.ausnahmeGrund).toBe(MOTIF);
    expect(ausnahme.ausnahmeWer).toBe("Fiktiv Tankmanager");

    expect(await faelle(), "un cas tranché ne se re-signale pas").toHaveLength(0);
    expect(ausnahmen(await zahlungen())).toHaveLength(1);
  });

  it("une créance DÉJÀ réclamée est REPRISE — pas d'exonération au-dessus d'une réclamation ouverte", async () => {
    const a = await bisZumGeld();
    await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id, maId: ANNA.id,
      maName: ANNA.name, betrag: 50, grund: "Schicht storniert", ...KF });
    expect((await zahlungen()).filter((r) => r.status === "offen")).toHaveLength(1);

    await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({
      anfrageId: a.id, grund: MOTIF, ...KF });
    const liste = await zahlungen();
    expect(liste, "la ligne est reprise, jamais doublée").toHaveLength(1);
    expect(liste[0].status).toBe(AUSNAHME_STATUS);
    expect(liste[0].grund, "le motif de la CRÉANCE est conservé").toBe("Schicht storniert");
    expect(liste[0].ausnahmeGrund, "celui de l'EXCEPTION s'écrit à côté").toBe(MOTIF);
    expect(liste.filter((r) => r.status === "offen"),
      "une réclamation restée ouverte redemanderait l'argent").toHaveLength(0);
  });
});

describe("② les trois refus : sans motif, sans droit, mois clos", () => {
  it("le motif est Pflicht — une exception muette serait pire qu'un refus muet", async () => {
    const a = await bisZumGeld();
    for (const g of [undefined, "", "   "])
      await expect(kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({
        anfrageId: a.id, grund: g, ...KF })).rejects.toThrow(/Grund ist Pflicht/);
    expect(await zahlungen()).toHaveLength(0);
  });

  it("sans le droit « Kraftstoff », la porte refuse — comme réclamer et comme solder", async () => {
    const a = await bisZumGeld();
    for (const rolle of ["mitarbeiter", "teamleiter", "einsatzleiter", "qm", "lohn"])
      await expect(kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({
        anfrageId: a.id, grund: MOTIF, bearbeiter: "X", rolle }),
        `${rolle} VOIT les exceptions ; il n'en accorde aucune`)
        .rejects.toThrow(/Schreibrecht/);
    expect(await zahlungen()).toHaveLength(0);
  });

  it("un mois clos verrouille l'exception comme il verrouille la créance", async () => {
    const a = await bisZumGeld();
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Fiktiv Inhaberin", rolle: "master" });
    await expect(kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({
      anfrageId: a.id, grund: MOTIF, ...KF }),
      "exonérer touche le mois de paie, comme réclamer")
      .rejects.toThrow(new RegExp(MONAT));
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Ausnahme nachtragen",
      akteur: "Fiktiv Inhaberin", rolle: "master" });
    await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: MOTIF, ...KF });
    expect(await zahlungen()).toHaveLength(1);
  });

  it("une Anfrage inconnue ne devine pas son mois — donc elle ne s'exonère pas", async () => {
    await expect(kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({
      anfrageId: "gibt-es-nicht", grund: MOTIF, ...KF }))
      .rejects.toThrow(/Anfrage nicht gefunden/);
  });
});

describe("③ la Kennung déterministe (Gate Sweep I1)", () => {
  it("deux fois le même geste : une seule ligne, et son id se déduit de l'Anfrage", async () => {
    const a = await bisZumGeld();
    await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: MOTIF, ...KF });
    await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: MOTIF, ...KF });
    const liste = await zahlungen();
    expect(liste, "un rejeu réseau n'empile pas une seconde exonération").toHaveLength(1);
    expect(liste[0].id, "l'unicité ne dépend d'aucune garde annexe").toBe(ausnahmeKennung(a.id));
  });
});

describe("④ la cloche : aux quatre profils nommés, et à l'homme", () => {
  it("les quatre la reçoivent, chacun sur son propre avis", async () => {
    const a = await bisZumGeld();
    await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: MOTIF, ...KF });
    expect(ausnahmeZeugen()).toEqual(["chefin", "teamleiter", "qm"]);   // KS-04 voie A (verdict M5) : l'Einsatzleitung n'a pas la vue « fuel » (borne qm1 33 tenue) → ni registre ni cloche
    for (const drole of ausnahmeZeugen()) {
      const n = (await beiProfil(drole)).filter((x) => x.typ === "kraftstoff_rueckzahlung_ausnahme");
      expect(n, `${drole} doit VOIR l'exception sans aller la chercher`).toHaveLength(1);
      expect(n[0].text).toContain(ANNA.name);
      expect(n[0].text, "le motif voyage avec l'avis").toContain(MOTIF);
    }
    const muet = (await beiProfil("lohn")).filter((x) => x.typ === "kraftstoff_rueckzahlung_ausnahme");
    expect(muet, "les témoins, et personne d'autre").toHaveLength(0);
    // M9 (02.12, demande M3 pour la propriétaire) : l'Einsatzleitung reçoit la cloche EN TÉMOIN — sans cible d'écran
    // (elle n'a toujours pas la vue « fuel ») ; hier (voie A) : aucune cloche.
    const el = (await beiProfil("einsatzleiter")).filter((x) => x.typ === "kraftstoff_rueckzahlung_ausnahme");
    expect(el, "l'Einsatzleitung, témoin par la cloche").toHaveLength(1);
    expect(el[0].ziel == null, "pas de lien vers un écran qu'elle ne peut pas ouvrir").toBe(true);
  });

  it("chez l'homme, elle REMPLACE l'avis kritisch — et elle n'est pas kritisch", async () => {
    const a = await bisZumGeld();
    await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id, maId: ANNA.id,
      maName: ANNA.name, betrag: 50, grund: "Schicht storniert", ...KF });
    const gefordert = (await beimMa()).filter((n) => n.typ === "kraftstoff_rueckzahlung");
    expect(gefordert).toHaveLength(1);
    expect(gefordert[0].prioritaet).toBe("kritisch");

    await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: MOTIF, ...KF });
    const danach = (await beimMa()).filter((n) => n.typ === "kraftstoff_rueckzahlung");
    expect(danach, "un seul avis sur ce cas — le même id, donc remplacé").toHaveLength(1);
    expect(danach[0].prioritaet, "il ne doit plus rien : plus rien de kritisch").toBe("normal");
    expect(danach[0].titel).toBe("Keine Rückzahlung nötig");
  });
});

describe("⑤ « streng dokumentiert » : la trace par changement", () => {
  it("un changement, son avant, son après, le motif, le montant, l'Anfrage, l'auteur", async () => {
    const a = await bisZumGeld();
    await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id, maId: ANNA.id,
      maName: ANNA.name, betrag: 50, grund: "Schicht storniert", ...KF });
    await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: MOTIF, ...KF });

    const e = await spur("rueckzahlung_ausnahme_gewaehrt");
    expect(e, "une décision d'argent sans trace n'est pas relisable").toBeTruthy();
    expect(e.domaene).toBe("kraftstoff");
    expect(e.ref).toBe(ausnahmeKennung(a.id));
    expect(e.vorher, "l'état QUITTÉ — la créance était ouverte").toBe("offen");
    expect(e.nachher).toBe(AUSNAHME_STATUS);
    expect(e.grund).toBe(MOTIF);
    expect(e.akteur).toBe("Fiktiv Tankmanager");
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    const d = JSON.stringify(e.details || {});
    expect(d, "Q7 : le montant EST la décision, il s'écrit avec").toContain("50,00");
    expect(d).toContain(ANNA.name);
    expect(d).toContain(a.id);
  });
});

describe("⑥ les deux droits, et l'écran où l'exception se lit", () => {
  it("décider au Tankmanager ; voir aux quatre ; l'Einsatzleitung n'y est pas (voie A)", () => {
    for (const r of ["master", "chefin", "kraftstoff"])
      expect(darfAusnahmeGewaehren(r, null), `${r} décide`).toBe(true);
    for (const r of ["teamleiter", "einsatzleiter", "qm", "lohn", "mitarbeiter"])
      expect(darfAusnahmeGewaehren(r, null), `${r} ne décide pas`).toBe(false);

    for (const r of ["master", "chefin", "teamleiter", "qm", "kraftstoff"])
      expect(darfAusnahmeSehen(r, null), `${r} voit le registre`).toBe(true);
    for (const r of ["lohn", "material", "statistiker", "einsatzleiter"])   // KS-04 voie A : l'Einsatzleitung n'y est pas ; le registre se lit par `berichte_lesen` (+ `kraftstoff`), pas par un domaine neuf
      expect(darfAusnahmeSehen(r, null), `${r} n'est pas dans l'ordre du 24.10`).toBe(false);

    for (const r of ausnahmeZeugen())
      expect(DISPO_ALLOW[r], `${r} doit pouvoir ouvrir l'écran des Rückzahlungen`)
        .toContain("fuel");
    expect(DISPO_ALLOW.einsatzleiter, "voie A : la vue « fuel » n'est PAS donnée à l'Einsatzleitung").not.toContain("fuel");
  });
});

describe("KS-04 · interrupteur kraftstoff:rueckzahlung_ausnahme (STANDARD AUS)", () => {
  it("AUS (carte vide) : la porte refuse avant toute écriture, la créance reste due", async () => {
    _readFromFuerBank({});
    const a = await bisZumGeld();
    await expect(kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: MOTIF, ...KF })).rejects.toThrow(/nicht freigeschaltet/);
    expect((await zahlungen()).filter((r) => r.status === AUSNAHME_STATUS)).toHaveLength(0);
    expect((await faelle()).length, "le cas reste signalé : l'app d'aujourd'hui").toBe(1);
  });
  it("« ein » seulement", async () => {
    const { ausnahmeAn, AUSNAHME_SCHALTER } = await import("../rueckzahlungAusnahme.js");
    for (const v of [undefined, "an", "aus", ""]) expect(ausnahmeAn({ [AUSNAHME_SCHALTER]: v })).toBe(false);
    expect(ausnahmeAn({ [AUSNAHME_SCHALTER]: "ein" })).toBe(true);
  });
  it("AUS : l'écran ne monte ni le bouton ni le registre", async () => {
    _readFromFuerBank({});
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { AusnahmeKnopf, default: AusnahmeRegister } = await import("../components/RueckzahlungAusnahmen.jsx");
    const lt = { rueckzahlungen: [], schreibRechte: null };
    expect(renderToStaticMarkup(createElement(AusnahmeKnopf, { lt, drole: "kraftstoff", busy: null, nimm() {}, gib() {}, schluessel: "x", anfrageId: "x", maName: "x", betrag: 1 }))).toBe("");
    expect(renderToStaticMarkup(createElement(AusnahmeRegister, { lt, drole: "chefin" }))).toBe("");
  });
  it("EIN : le registre PEINT pour un témoin, sans bouton ; le bouton peint pour le Tankmanager", async () => {
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { AusnahmeKnopf, default: AusnahmeRegister } = await import("../components/RueckzahlungAusnahmen.jsx");
    const lt = { rueckzahlungen: [{ id: "ausnahme:a1", anfrageId: "a1", status: AUSNAHME_STATUS, maName: "Fiktiv Fahrerin", betrag: 50, ausnahmeGrund: MOTIF, ausnahmeAm: "2026-11-02T08:00:00Z", ausnahmeWer: "Fiktiv Tankmanager" }], schreibRechte: null };
    const reg = renderToStaticMarkup(createElement(AusnahmeRegister, { lt, drole: "chefin" }));
    expect(reg).toContain("AUSNAHMEN — RÜCKZAHLUNG ERLASSEN");
    expect(reg).toContain(MOTIF);
    expect(reg).not.toContain("<button");
    expect(renderToStaticMarkup(createElement(AusnahmeRegister, { lt, drole: "einsatzleiter" })), "voie A").toBe("");
    expect(renderToStaticMarkup(createElement(AusnahmeKnopf, { lt, drole: "kraftstoff", busy: null, nimm() {}, gib() {}, schluessel: "x", anfrageId: "x", maName: "x", betrag: 1 }))).toContain("Ausnahme gewähren");
    expect(renderToStaticMarkup(createElement(AusnahmeKnopf, { lt, drole: "teamleiter", busy: null, nimm() {}, gib() {}, schluessel: "x", anfrageId: "x", maName: "x", betrag: 1 })), "le témoin ne décide pas").toBe("");
  });
});
