// ============================================================
//  M9 (02.12.2026) — « AUSNAHME ZURÜCKNEHMEN » : le retour de l'exception du Tankmanager (demande M3 pour la propriétaire).
//  ① exception puis retour ⇒ la créance est « offen » à nouveau, même Kennung, historique gardé ; le chemin ordinaire reprend
//  ② la paie : aucune ligne écrite, rien d'autre que la file Kraftstoff, les cloches et le Verlauf ne bouge
//  ③ refus : autres rôles, sans motif, pas une exception, une ligne de paie la vise, mois clos
//  ④ cloches : témoins + Einsatzleitung (sans cible d'écran), l'homme (« Rückzahlung offen ») ; Verlauf
//  ⑤ AUS : la porte refuse, le magasin à l'octet ; l'écran ne monte rien ; EIN : le bouton au seul cercle qui accorde
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository, kraftstoffAusnahme } from "../repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { rueckzahlungsFaelle } from "../logic.js";
import { AUSNAHME_STATUS, ausnahmeKennung, ausnahmeZeugen, ausnahmeGlockenZeugen, AUSNAHME_ZURUECK_ABGESCHLOSSEN_TEXT } from "../rueckzahlungAusnahme.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import AusnahmeRegister from "../components/RueckzahlungAusnahmen.jsx";

const ANNA = { id: "ma-fiktiv", name: "Fiktiv Fahrerin" };
const MONAT = new Date().toISOString().slice(0, 7);
const TAG = "2026-W36";
const SCHICHT = TAG + "_0_2_0";
const KF = { bearbeiter: "Fiktiv Tankmanager", rolle: "kraftstoff" };
const MOTIF = "war trotz Storno vor Ort — die Absage kam erst nach Dienstbeginn";
const ZURUECK = "Irrtum: die Absage war rechtzeitig im Postfach";
const WEEKS = [{ tag: TAG, blocks: [{ days: [{}, {}, { status: "Storniert" }, {}, {}, {}, {}],
  pers: [{ perDay: [null, null, { abgerechnet: ANNA.name }, null, null, null, null] }] }] }];

const beimMa = async () => notificationsRepository.list({ art: "ma", id: ANNA.id });
const beiProfil = async (drole) => notificationsRepository.list({ art: "dispo", drole });
const spur = async (aktion) => (await verlaufListe("kraftstoff")).find((x) => x.aktion === aktion);
const zahlungen = async () => (await kraftstoffRepository.leitstand()).rueckzahlungen || [];
const abzuege = async () => (await kraftstoffRepository.leitstand()).lohnabzuege || [];
const faelle = async () => rueckzahlungsFaelle({ anfragen: (await kraftstoffRepository.leitstand()).anfragen, weeks: WEEKS, rueckzahlungen: await zahlungen() });
const fuelKey = () => Object.keys(MEM).find((k) => /fuelreq/.test(k));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Fiktiv Tankmanager", rolle: "Kraftstoff" });
  _readFromFuerBank({ "kraftstoff:rueckzahlung_ausnahme": "ein" });
});

async function mitAusnahme({ angefordert = false } = {}) {
  const a = await kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Hbf", betragVorschlag: 61.63,
    schichtId: SCHICHT, schichtInfo: { baustelle: "100 SI", datum: MONAT + "-02" } });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Fiktiv Tankmanager" });
  if (angefordert) await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id, maId: ANNA.id, maName: ANNA.name, betrag: 50, grund: "Schicht storniert", ...KF });
  await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: MOTIF, forderungGrund: "Schicht storniert", ...KF });
  return a;
}

describe("① exception puis retour ⇒ la créance est « offen » à nouveau", () => {
  for (const angefordert of [false, true]) {
    it(`${angefordert ? "après une réclamation" : "sans réclamation préalable"} : offen, même Kennung, historique, une seule ligne`, async () => {
      const a = await mitAusnahme({ angefordert });
      const r = await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ id: ausnahmeKennung(a.id), grund: ZURUECK, ...KF });
      expect(r.status).toBe("offen");
      const liste = await zahlungen();
      expect(liste).toHaveLength(1);
      expect(liste[0]).toMatchObject({ id: ausnahmeKennung(a.id), status: "offen", betrag: 50, grund: "Schicht storniert", ausnahmeGrund: null, ausnahmeAm: null, ausnahmeWer: null });
      expect(liste[0].revisionen.at(-1)).toMatchObject({ aktion: "ausnahme_zurueckgenommen", vorher: AUSNAHME_STATUS, nachher: "offen", grund: ZURUECK,
        akteur: "Fiktiv Tankmanager", ausnahmeGrundAlt: MOTIF, ausnahmeWerAlt: "Fiktiv Tankmanager" });
      expect(await faelle(), "une créance ouverte n'est pas re-signalée en double").toHaveLength(0);
    });
  }
  it("le chemin ordinaire reprend : solder la créance rouverte ; ou accorder de nouveau (même ligne)", async () => {
    const a = await mitAusnahme();
    await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF });
    await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: MOTIF, ...KF });
    expect((await zahlungen()).map((r) => [r.id, r.status])).toEqual([[ausnahmeKennung(a.id), AUSNAHME_STATUS]]);
    await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF });
    await kraftstoffRepository.rueckzahlungErledigen({ id: ausnahmeKennung(a.id), art: "zurückgezahlt", ...KF });
    expect((await zahlungen()).map((r) => r.status)).toEqual(["erledigt"]);
  });
});

describe("② la paie : le geste n'écrit rien d'autre que la créance", () => {
  it("lohnabzuege identiques ; seules la file Kraftstoff, les cloches et le Verlauf changent", async () => {
    const a = await mitAusnahme();
    const vorher = JSON.parse(JSON.stringify(MEM));
    const lzVorher = JSON.stringify(await abzuege());
    await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF });
    expect(JSON.stringify(await abzuege()), "aucune ligne de paie écrite").toBe(lzVorher);
    const geaendert = Object.keys({ ...vorher, ...MEM }).filter((k) => JSON.stringify(vorher[k]) !== JSON.stringify(MEM[k]));
    const fremd = geaendert.filter((k) => k !== fuelKey() && !/notif|verlauf|glocke|event|log/i.test(k));
    expect(fremd, `clés touchées : ${geaendert.join(", ")}`).toEqual([]);
    const S = MEM[fuelKey()];
    const ohneRz = (x) => JSON.stringify({ ...(typeof x === "string" ? JSON.parse(x) : x), rueckzahlungen: null });
    expect(ohneRz(S), "dans la file Kraftstoff, seule la créance change").toBe(ohneRz(vorher[fuelKey()]));
  });
});

describe("③ refus", () => {
  it("les autres rôles : Schreibrecht ; la créance reste une exception", async () => {
    const a = await mitAusnahme();
    for (const rolle of ["mitarbeiter", "teamleiter", "einsatzleiter", "qm", "lohn"])
      await expect(kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, bearbeiter: "X", rolle }), rolle).rejects.toThrow(/Schreibrecht/);
    expect((await zahlungen())[0].status).toBe(AUSNAHME_STATUS);
  });
  it("master et chefin : le même cercle que pour accorder", async () => {
    for (const rolle of ["master", "chefin"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      _resetDemo();
      const a = await mitAusnahme();
      await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, bearbeiter: "Fiktiv " + rolle, rolle });
      expect((await zahlungen())[0].status, rolle).toBe("offen");
    }
  });
  it("sans motif ; pas une exception ; inconnue", async () => {
    const a = await mitAusnahme();
    for (const g of [undefined, "", "   "])
      await expect(kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: g, ...KF })).rejects.toThrow(/Grund ist Pflicht/);
    await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF });
    await expect(kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF })).rejects.toThrow(/Nur eine genehmigte Ausnahme/);
    await expect(kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: "gibt-es-nicht", grund: ZURUECK, ...KF })).rejects.toThrow(/nicht gefunden/);
  });
  it("une ligne de paie qui la vise : la créance est retenue, l'exception reste", async () => {
    const a = await mitAusnahme();
    const k = fuelKey(); const S = typeof MEM[k] === "string" ? JSON.parse(MEM[k]) : MEM[k];
    const neu = { ...S, lohnabzuege: [...(S.lohnabzuege || []), { id: "lz-fiktiv", maId: ANNA.id, anfrageId: a.id, status: "vorgeschlagen", monat: MONAT }] };
    MEM[k] = typeof MEM[k] === "string" ? JSON.stringify(neu) : neu;
    await expect(kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF })).rejects.toThrow(AUSNAHME_ZURUECK_ABGESCHLOSSEN_TEXT);
    expect((await zahlungen())[0].status).toBe(AUSNAHME_STATUS);
  });
  it("mois clos : refusé comme accorder", async () => {
    const a = await mitAusnahme();
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Fiktiv Inhaberin", rolle: "master" });
    await expect(kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF })).rejects.toThrow(new RegExp(MONAT));
    expect((await zahlungen())[0].status).toBe(AUSNAHME_STATUS);
  });
});

describe("④ cloches et Verlauf", () => {
  it("témoins + Einsatzleitung (sans cible d'écran) ; l'homme : « Rückzahlung offen » remplace « Keine Rückzahlung nötig »", async () => {
    const a = await mitAusnahme();
    await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF });
    expect(new Set(ausnahmeGlockenZeugen())).toEqual(new Set([...ausnahmeZeugen(), "einsatzleiter"]));
    for (const drole of ausnahmeGlockenZeugen()) {
      const n = (await beiProfil(drole)).filter((x) => x.titel === "Tank-Rückzahlung: Ausnahme zurückgenommen");
      expect(n, drole).toHaveLength(1);
      expect(n[0].text).toContain(ZURUECK);
      if (drole === "einsatzleiter") expect(n[0].ziel == null).toBe(true); else expect(n[0].ziel).toEqual({ view: "fuel" });
    }
    expect((await beiProfil("lohn")).filter((x) => x.typ === "kraftstoff_rueckzahlung_ausnahme")).toHaveLength(0);
    const ma = (await beimMa()).filter((n) => n.typ === "kraftstoff_rueckzahlung");
    expect(ma).toHaveLength(1);
    expect(ma[0].titel).toBe("Rückzahlung offen");
  });
  it("un second retour, même motif : chaque témoin est averti une seconde fois (revue M3 (3))", async () => {
    const a = await mitAusnahme();
    await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF });
    await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: MOTIF, ...KF });
    await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF });
    for (const drole of ausnahmeGlockenZeugen())
      expect((await beiProfil(drole)).filter((x) => x.titel === "Tank-Rückzahlung: Ausnahme zurückgenommen"), drole).toHaveLength(2);
  });
  it("Verlauf : avant « ausnahme », après « offen », motif, montant, Anfrage, auteur, exception reprise", async () => {
    const a = await mitAusnahme();
    await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF });
    const e = await spur("rueckzahlung_ausnahme_zurueckgenommen");
    expect(e).toMatchObject({ domaene: "kraftstoff", ref: ausnahmeKennung(a.id), vorher: AUSNAHME_STATUS, nachher: "offen", grund: ZURUECK, akteur: "Fiktiv Tankmanager" });
    const d = JSON.stringify(e.details || {});
    for (const x of ["50,00", ANNA.name, a.id, MOTIF]) expect(d).toContain(x);
  });
});

describe("⑤ AUS à l'octet ; l'écran", () => {
  it("AUS : la porte refuse avant toute lecture, le magasin identique à l'octet", async () => {
    const a = await mitAusnahme();
    _readFromFuerBank({});
    const vorher = JSON.stringify(MEM);
    await expect(kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ anfrageId: a.id, grund: ZURUECK, ...KF })).rejects.toThrow(/nicht freigeschaltet/);
    expect(JSON.stringify(MEM)).toBe(vorher);
  });
  it("AUS : le registre ne rend rien ; EIN : un bouton par ligne au seul cercle qui accorde, aucun aux témoins", () => {
    const lt = { rueckzahlungen: [{ id: "ausnahme:a1", anfrageId: "a1", maName: "Fiktiv Fahrerin", betrag: 50, status: AUSNAHME_STATUS, ausnahmeGrund: MOTIF }], schreibRechte: null };
    const P = { busy: null, nimm() {}, gib() {}, toast() {} };
    _readFromFuerBank({});
    expect(renderToStaticMarkup(createElement(AusnahmeRegister, { lt, drole: "kraftstoff", ...P }))).toBe("");
    _readFromFuerBank({ "kraftstoff:rueckzahlung_ausnahme": "ein" });
    for (const d of ["kraftstoff", "chefin", "master"]) expect(renderToStaticMarkup(createElement(AusnahmeRegister, { lt, drole: d, ...P })), d).toContain("kraftstoff-ausnahme-zuruecknehmen");
    for (const d of ["teamleiter", "qm"]) {
      const html = renderToStaticMarkup(createElement(AusnahmeRegister, { lt, drole: d, ...P }));
      expect(html, d).toContain("kf-rueckzahlung-ausnahmen");
      expect(html, d).not.toContain("kraftstoff-ausnahme-zuruecknehmen");
    }
    expect(renderToStaticMarkup(createElement(AusnahmeRegister, { lt, drole: "kraftstoff" })), "sans verrou passé : pas de bouton").not.toContain("kraftstoff-ausnahme-zuruecknehmen");
  });
});
