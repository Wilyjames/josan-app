// ============================================================
//  TRAIN 41 · P3 P76 — QCM LOS-L2 (Inhaber-Entscheide 30.10.2026), repris de
//  feat/qcm-los-l2@0d1ef73e28 (banc qcm-los-l2.test.js), RÉÉCRIT sous AUS,
//  une clé par comportement (src/lib/dokument/lnL2Schalter.js) :
//   K10.12b ln:postfach_tafel · K10.4b ln:papier_pruefen ·
//   K10.3b ln:annehmen_nach_zuordnung · K10.16b dokument:freigabe_je_fassung ·
//   K10.6b dokument:unterschrift_nach_freigabe.
//  Les cas de la source sont repris tels quels sous AN (beforeEach : toutes AN),
//  sauf K10.16b ① : objekt.js reste pur, la décision y entre en paramètre
//  (`freigabeMitnehmen: false`) ; le passage par la porte (ablage) est un cas neuf.
//  Les cas AUS (neufs) tiennent le comportement d'hier.
//  NON repris : C2 (droit séparé et migration 131500 : P93, couvert par
//  LN-ORDRE W6) ; le cas « bouton grisé » de K10.3b : la base grise déjà le
//  bouton sur `!d.zugeordnet` (LnPostfach.jsx), seule la porte est neuve.
//  Données inventées (TEST-…). Aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const P = await import("../../modules/ln/postfach.js");
const O = await import("../../lib/dokument/objekt.js");
const { darfZoneUnterschreiben, RECHT_ART } = await import("../../lib/dokument/unterschrift.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../lib/dokument/ablage.js");
const { lnL2Setzen, LN_POSTFACH_TAFEL_SCHALTER, LN_PAPIER_PRUEFEN_SCHALTER, LN_ANNEHMEN_NACH_ZUORDNUNG_SCHALTER, DOK_FREIGABE_JE_FASSUNG_SCHALTER, DOK_UNTERSCHRIFT_NACH_FREIGABE_SCHALTER } = await import("../../lib/dokument/lnL2Schalter.js");
const ALLE = [LN_POSTFACH_TAFEL_SCHALTER, LN_PAPIER_PRUEFEN_SCHALTER, LN_ANNEHMEN_NACH_ZUORDNUNG_SCHALTER, DOK_FREIGABE_JE_FASSUNG_SCHALTER, DOK_UNTERSCHRIFT_NACH_FREIGABE_SCHALTER];

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; for (const k of ALLE) lnL2Setzen(k, true); });
afterEach(() => lnL2Setzen());

const dossier = (x = {}) => ({
  id: "d1", baustelleKey: "K-L2", zeitraumBestaetigt: true, neuPruefen: false, anrAbweichung: false,
  kontrolle: { stand: P.KONTROLLE_OFFEN }, zustand: "Entwurf", freigabe: null, sids: ["s1"], tage: ["2026-10-26"],
  nachweise: { papier: false, digital: false, vollstaendigkeit: { gemessen: true, offenImApp: [] } }, ...x,
});


describe("QCM K10.12b · die Annahme auf der LN-Tafel genügt", () => {
  const tafel = dossier({ kontrolle: { stand: P.KONTROLLE_KLASSISCH }, nachweise: { papier: true, digital: false, vollstaendigkeit: { gemessen: false, offenImApp: null } } });
  it("keine zweite Annahme : nächste Handlung « nichts »", () => {
    expect(P.naechsteAktion(tafel).code).toBe(P.AKTION.NICHTS);
  });
  it("die Abdeckung zählt sie als gedeckt", () => {
    const d = P.deckung([{ sid: "s1", datum: "2026-10-26", baustelleKey: "K-L2", bestaetigt: true, stand: P.ERWARTUNG_STAND.LN_FEHLT }], [tafel]);
    expect(d.erwartungen[0].stand).toBe(P.ERWARTUNG_STAND.GEDECKT);
    expect(d.offen).toBe(0);
  });
});

describe("QCM K10.4b · Papier-Rücklauf eines digitalen LN → « Prüfen »", () => {
  it("Papier da, App-Zonen leer : Prüfen statt Unterschrift anfordern", () => {
    const d = dossier({ nachweise: { papier: true, digital: false, vollstaendigkeit: { gemessen: true, offenImApp: ["auftraggeber"] } } });
    expect(P.naechsteAktion(d).code).toBe(P.AKTION.PRUEFEN);
  });
  it("Gegenprobe : ohne Papier bleibt « Unterschrift anfordern »", () => {
    const d = dossier({ nachweise: { papier: false, digital: true, vollstaendigkeit: { gemessen: true, offenImApp: ["auftraggeber"] } } });
    expect(P.naechsteAktion(d).code).toBe(P.AKTION.UNTERSCHRIFT_ANFORDERN);
  });
});

const ln = (x = {}) => ({ ...O.neuesDokument({ id: "dok-l2", vorlage: "LNW-FWD", vorlageVersion: 1, akte: "A-L2", baustelle: "K-L2", zeitraum: { von: "2026-10-26", bis: "2026-11-01" }, jetzt: "2026-10-27T08:00:00.000Z" }), ...x });
const freigabe = (version = 1) => O.entscheidungEintrag({ art: O.D_FREIGABE, am: "2026-10-27T09:00:00.000Z", von: "TEST-LNM", version });

describe("QCM K10.3b · « Annehmen » erst nach der Zuordnung", () => {
  it("die Tür nimmt einen Scan ohne Baustelle oder Zeitraum nicht an", async () => {
    await S.sSet(DOKUMENTE_KEY, [ln({ id: "dok-scan", baustelle: null, zeitraum: null, rueckgabe: { dateiId: "f-1", name: "scan.pdf" } })]);
    const r = await dokumentAblage.akzeptieren("dok-scan", { von: "TEST-LNM" });
    expect(r.refus && r.refus.code).toBe("ohne_zuordnung");
  });
  it("zugeordnet : die Annahme geht wie bisher", async () => {
    await S.sSet(DOKUMENTE_KEY, [ln({ id: "dok-zu", rueckgabe: { dateiId: "f-2", name: "scan.pdf" } })]);
    const r = await dokumentAblage.akzeptieren("dok-zu", { von: "TEST-LNM" });
    expect(r.refus).toBeFalsy();
  });
});

describe("QCM K10.16b · geänderter freigegebener Inhalt : neue Freigabe nötig", () => {
  it("v2 trägt keine Freigabe aus v1, auch wenn die offene Pflichtangabe gleich bleibt", () => {
    const zu = [{ feld: "personalnr", label: "Personalnr", pflicht: true, grund: "fehlt" }];
    const v1 = ln({ zuErgaenzen: zu, entscheidungen: [freigabe(1)] });
    expect(O.letzteFreigabe(v1)).toBeTruthy();
    // objekt.js reste pur : la décision arrive en paramètre (ablage.js la lit de dokument:freigabe_je_fassung).
    const r = O.neueVersion(v1, { id: "dok-l2-v2", jetzt: "2026-10-28T08:00:00.000Z", von: "TEST", tabellen: { blatt1: [{ tagFwd: "Mo 26.10.", name: "TEST-A", von: "09:00" }] }, freigabeMitnehmen: false });
    expect(O.letzteFreigabe(r.dokument)).toBeFalsy();
    expect(JSON.stringify(r.dokument.verlauf)).not.toContain("Freigabe übernommen");
  });
  it("par la porte (ablage.versionAnlegen, AN) : v2 naît sans la Freigabe de v1", async () => {
    const zu = [{ feld: "personalnr", label: "Personalnr", pflicht: true, grund: "fehlt" }];
    await S.sSet(DOKUMENTE_KEY, [ln({ zuErgaenzen: zu, entscheidungen: [freigabe(1)] })]);
    const r = await dokumentAblage.versionAnlegen("dok-l2", { tabellen: { blatt1: [{ tagFwd: "Mo 26.10.", name: "TEST-A", von: "09:00" }] }, grund: "TEST", von: "TEST-LNM" });
    expect(r.refus, JSON.stringify(r.refus)).toBeFalsy();
    expect(O.letzteFreigabe(r.dokument)).toBeFalsy();
  });
});

describe("QCM K10.6b · unterschreiben erst nach der Freigabe (⚠ retrait)", () => {
  const zone = { id: "zeile-1", zeile: 1, recht: { art: RECHT_ART.ZEILE, name: "TEST-MA" } };
  const person = { name: "TEST-MA", drole: "mitarbeiter" };
  it("ein LN-Entwurf ohne Freigabe : Refus « freigabe_vor_unterschrift »", () => {
    expect(darfZoneUnterschreiben(zone, person, ln())).toMatchObject({ code: "freigabe_vor_unterschrift" });
  });
  it("freigegeben : die Unterschrift geht", () => {
    expect(darfZoneUnterschreiben(zone, person, ln({ entscheidungen: [freigabe(1)] }))).toBeNull();
  });
  it("Gegenprobe : ein Dokument, das kein LN ist (Checkliste), wie bisher", () => {
    expect(darfZoneUnterschreiben(zone, person, ln({ vorlage: "CHECKLISTE-TEST" }))).toBeNull();
  });
  it("Gegenprobe : eine Büro-Zone (Profil) eines LN-Entwurfs wie bisher", () => {
    expect(darfZoneUnterschreiben({ id: "vorgesetzter", recht: { art: RECHT_ART.PROFIL, drolen: ["lnb"] } }, { name: "TEST-LNB", drole: "lnb" }, ln())).toBeNull();
  });
});

describe("P76 · AUS (défaut) : le comportement d'hier", () => {
  beforeEach(() => { for (const k of ALLE) lnL2Setzen(k, false); });
  it("ln:postfach_tafel AUS : la Tafel-Annahme demande encore « Prüfen », et la Prüfung reste attendue", () => {
    const tafel = dossier({ kontrolle: { stand: P.KONTROLLE_KLASSISCH }, nachweise: { papier: true, digital: false, vollstaendigkeit: { gemessen: false, offenImApp: null } } });
    expect(P.naechsteAktion(tafel).code).toBe(P.AKTION.PRUEFEN);
    const d = P.deckung([{ sid: "s1", datum: "2026-10-26", baustelleKey: "K-L2", bestaetigt: true, stand: P.ERWARTUNG_STAND.LN_FEHLT }], [tafel]);
    expect(d.erwartungen[0].stand).toBe(P.ERWARTUNG_STAND.PRUEFUNG_ERWARTET);
  });
  it("ln:papier_pruefen AUS : papier présent, zone app ouverte → « Unterschrift anfordern »", () => {
    const d = dossier({ nachweise: { papier: true, digital: false, vollstaendigkeit: { gemessen: true, offenImApp: ["auftraggeber"] } } });
    expect(P.naechsteAktion(d).code).toBe(P.AKTION.UNTERSCHRIFT_ANFORDERN);
  });
  it("ln:annehmen_nach_zuordnung AUS : la porte ne refuse pas pour « ohne_zuordnung »", async () => {
    await S.sSet(DOKUMENTE_KEY, [ln({ id: "dok-scan0", baustelle: null, zeitraum: null, rueckgabe: { dateiId: "f-0", name: "scan.pdf" } })]);
    const r = await dokumentAblage.akzeptieren("dok-scan0", { von: "TEST-LNM" });
    expect(r.refus && r.refus.code).not.toBe("ohne_zuordnung");
  });
  it("dokument:freigabe_je_fassung AUS : v2 reprend la Freigabe de v1 quand la Pflichtangabe ouverte est la même", () => {
    const zu = [{ feld: "personalnr", label: "Personalnr", pflicht: true, grund: "fehlt" }];
    const v1 = ln({ zuErgaenzen: zu, entscheidungen: [freigabe(1)] });
    const r = O.neueVersion(v1, { id: "dok-l2-v2", jetzt: "2026-10-28T08:00:00.000Z", von: "TEST", tabellen: { blatt1: [{ tagFwd: "Mo 26.10.", name: "TEST-A", von: "09:00" }] } });
    expect(O.letzteFreigabe(r.dokument)).toBeTruthy();
    expect(JSON.stringify(r.dokument.verlauf)).toContain("Freigabe übernommen");
  });
  it("dokument:freigabe_je_fassung AUS, par la porte (ablage.versionAnlegen) : v2 reprend la Freigabe comme hier", async () => {
    const zu = [{ feld: "personalnr", label: "Personalnr", pflicht: true, grund: "fehlt" }];
    await S.sSet(DOKUMENTE_KEY, [ln({ zuErgaenzen: zu, entscheidungen: [freigabe(1)] })]);
    const r = await dokumentAblage.versionAnlegen("dok-l2", { tabellen: { blatt1: [{ tagFwd: "Mo 26.10.", name: "TEST-A", von: "09:00" }] }, grund: "TEST", von: "TEST-LNM" });
    expect(r.refus, JSON.stringify(r.refus)).toBeFalsy();
    expect(O.letzteFreigabe(r.dokument)).toBeTruthy();
  });
  it("dokument:unterschrift_nach_freigabe AUS : le Mitarbeiter signe un LN-Entwurf comme hier", () => {
    const zone = { id: "zeile-1", zeile: 1, recht: { art: RECHT_ART.ZEILE, name: "TEST-MA" } };
    expect(darfZoneUnterschreiben(zone, { name: "TEST-MA", drole: "mitarbeiter" }, ln())).toBeNull();
  });
});
