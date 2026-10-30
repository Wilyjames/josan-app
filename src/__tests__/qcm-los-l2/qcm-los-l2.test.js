// ============================================================
//  QCM LOS-L2 (Inhaber, 30.10.2026, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md
//  auf origin/docs/inhaber-entscheide) — LN-Postfach.
//
//   C2      eigenes Recht für annehmen, archivieren, KW abschließen ; Standard
//           = die neun Profile von heute (Migration 20261031131500, PGlite-Bank
//           qcm-los-l2-recht-pglite.test.js).
//   K10.12b « l'acceptation du tableau suffit et la boîte la reprend ».
//   K10.16b « nouvelle validation dès qu'un contenu validé change ».
//   K10.3b  « griser « Accepter » tant que le rattachement manque ».
//   K10.4b  Papier-Rücklauf eines digitalen LN → « Vérifier » (Prüfen).
//   K10.6b  « Seulement après validation » (⚠ retrait gewollt).
//  Fragen und Fundstellen : docs/COCKPIT-TEST/ERGEBNIS-k3-k10.md
//  (origin/test/cockpit-k3-k10).
//
//  ROT AUF DER BASIS (r363 `ad11ace5f`) : LN_POSTFACH_RECHT fehlt, annehmen
//  ist « nicht getrennt » ; Tafel-Annahme → « Prüfen » und « Prüfung
//  erwartet » ; v2 trägt « Freigabe übernommen aus v1 » ; ein Scan ohne
//  Baustelle wird angenommen ; Papier-Rücklauf → « Unterschrift anfordern » ;
//  ein nicht freigegebener LN-Entwurf lässt unterschreiben.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const PF = await import("../../modules/ln/postfachFile.js");
const P = await import("../../modules/ln/postfach.js");
const RS = await import("../../lib/rechteSpeicher.js");
const O = await import("../../lib/dokument/objekt.js");
const { darfZoneUnterschreiben, RECHT_ART } = await import("../../lib/dokument/unterschrift.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../lib/dokument/ablage.js");

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");
const NEUN = ["master", "chefin", "teamleiter", "einsatzleiter", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "lnb"];
const SERVER = { master: "administrator", chefin: "geschaeftsfuehrung", lnb: "ln_manager" };

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });
afterEach(() => { RS.setRechteZeilen(null); RS.setRechteKatalog(null); });

describe("QCM C2 · LN-Postfach : eigenes Recht, Standard die neun Profile", () => {
  it("das Recht ist benannt, Standard = genau die neun Profile, die es am 30.10. durften", () => {
    expect(PF.LN_POSTFACH_RECHT).toBe("sonder.ln_postfach_entscheiden");
    expect([...PF.LN_POSTFACH_STANDARD].sort()).toEqual([...NEUN].sort());
    expect(PF.LN_POSTFACH_GESTEN).toEqual(["annehmen", "archivieren", "abschluss"]);
  });
  it("ohne Rechte-Tabelle : niemand gewinnt, niemand verliert", () => {
    for (const p of NEUN) for (const g of ["annehmen", "archivieren", "abschluss", "zuordnen"]) expect(PF.postfachRechte(p)[g].darf, `${p} ${g}`).toBe(true);
    for (const p of ["statistiker", "qm", "material", "projektmanager"]) expect(PF.postfachRechte(p).annehmen.darf, p).toBe(false);
    expect(PF.postfachRechte("lnb").annehmen.getrennt).toBe(true);
  });
  it("am Rechte-Schirm entzogen : nur die drei Gesten fallen, Zuordnen und Sehen bleiben", () => {
    RS.setRechteKatalog([PF.LN_POSTFACH_RECHT]);
    RS.setRechteZeilen(NEUN.filter((p) => p !== "kraftstoff").map((p) => ({ rolle: SERVER[p] || p, permission: PF.LN_POSTFACH_RECHT })));
    const k = PF.postfachRechte("kraftstoff");
    expect([k.annehmen.darf, k.archivieren.darf, k.abschluss.darf]).toEqual([false, false, false]);
    expect(k.annehmen.grund).toMatch(/LN-Postfach: annehmen, archivieren, KW abschließen/);
    expect(PF.postfachRechte("lnb").annehmen.darf).toBe(true);
  });
  it("die Migration legt Katalog und neun Zeilen an, nur beim ersten Lauf", () => {
    const sql = lies("supabase/migrations/20261031131500_c2_ln_postfach_recht.sql");
    expect(sql).toContain("on conflict (recht) do nothing");
    expect(sql).toContain("returning recht");
    for (const r of ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "ln_manager"]) expect(sql).toContain(`('${r}')`);
    expect(JSON.parse(lies("supabase/baseline/manifest-abweichungen.json")).ausstehend).toHaveProperty("20261031131500");
  });
});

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
  it("der Knopf ist grau, solange die Zuordnung fehlt, und sagt warum", () => {
    const s = lies("src/modules/ln/components/LnPostfach.jsx");
    expect(s).toContain("disabled={!rechte.annehmen.darf || laeuft || !d.dokumentId || !d.baustelleKey || !d.zeitraumBestaetigt");
    expect(s).toContain("Erst zuordnen: ohne Baustelle und Leistungszeitraum wird ein Leistungsnachweis nicht angenommen.");
  });
});

describe("QCM K10.16b · geänderter freigegebener Inhalt : neue Freigabe nötig", () => {
  it("v2 trägt keine Freigabe aus v1, auch wenn die offene Pflichtangabe gleich bleibt", () => {
    const zu = [{ feld: "personalnr", label: "Personalnr", pflicht: true, grund: "fehlt" }];
    const v1 = ln({ zuErgaenzen: zu, entscheidungen: [freigabe(1)] });
    expect(O.letzteFreigabe(v1)).toBeTruthy();
    const r = O.neueVersion(v1, { id: "dok-l2-v2", jetzt: "2026-10-28T08:00:00.000Z", von: "TEST", tabellen: { blatt1: [{ tagFwd: "Mo 26.10.", name: "TEST-A", von: "09:00" }] } });
    expect(O.letzteFreigabe(r.dokument)).toBeFalsy();
    expect(JSON.stringify(r.dokument.verlauf)).not.toContain("Freigabe übernommen");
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
