// Concept 12.1 l. 894 (12-11) · lot c3/v2-abschluss-nachweis-1220 — clé concept:v2_abschluss_nachweis_1220 (AUS : à l'octet).
// « Échéance d'un titre » → le dossier ne se clôt que sur « une preuve valide à la date ou une affectation autorisée de remplacement ».
// La référence « avant » est calculée ici, à l'exécution (appel sans la clé / sans l'argument neuf) ; rien de figé.
import { describe, it, expect, afterEach, vi } from "vitest";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Signale, meineV2Signale } from "../../anschluss/signale.js";
import { abschlussStand, V2_AUDIT_12_SCHALTER, V2_ABSCHLUSS_LN_SCHALTER } from "../audit12.js";
import { V2_ABSCHLUSS_NACHWEIS_SCHALTER, abschlussNachweisAn, nachweisDossier, nachweisZustand, nachweisAbschluss, nachweisStaendeAusVorschau, tagText } from "../abschlussNachweis.js";
import * as ueberAudit12 from "../audit12.js";
import * as direkt from "../abschlussNachweis.js";
import { V2_AUDIT_TERRAIN } from "../audit1218.js";
import { kurzHash } from "../../../zwillingZustand/kurzHash.js";

afterEach(() => { schalterLeserSetzen(null); vi.unstubAllGlobals(); });
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const JETZT = min("2026-12-15T11:00:00Z");
const AN = { [V2_ABSCHLUSS_NACHWEIS_SCHALTER]: "an" };
const VORSCHAU_ID = "ma:p1|qualifikation:stapler";
const REF = kurzHash(`nachweis|${VORSCHAU_ID}`);
const NW_FAKT = { id: `ereignis:nachweis_ablauf:dokument:${REF}`, quelle: "ereignis", herkunft: "nachweis_ablauf", objekt_art: "dokument", objekt_ref: REF, frist: "2026-12-18", offen: true };
const nwD = { id: `dossier:dokument:${REF}`, quelle: `dokument:${REF}`, ursachen: [{ ereignis: NW_FAKT.id, typ: "nachweis_ablauf" }], engagements: [], reagieren: ["verwaltung", "fuhrpark", "einsatzleiter"] };
const andererD = { id: "dossier:schicht:x", quelle: "schicht:x", ursachen: [{ ereignis: "e", typ: "nicht_verfuegbar" }], engagements: ["x"], reagieren: ["einsatzleiter"] };
const GUELTIG = { gueltigBis: "2027-03-31", schichten: [{ tag: "2026-12-19", ersatz: null }, { tag: "2026-12-21", ersatz: null }] };
const ABGELAUFEN = { gueltigBis: "2026-12-18", schichten: [{ tag: "2026-12-19", ersatz: null }, { tag: "2026-12-21", ersatz: null }] };
const geprueft = (d) => { const h = abschlussStand(d, {}).handeln; return { [`${d.id}|${h}`]: { ergebnisGeprueft: true } }; };
const sig = (zustand) => ({ id: `signal:${nwD.id}|verwaltung`, an: { profil: "verwaltung" }, dossierId: nwD.id, handeln: "du", bis: null, wichtig: false, anzahl: 1, kanal: "normal", eskalation: null, zustand });

describe("Abschluss Nachweis · la clé", () => {
  it("absente, « aus », vraie, carte illisible → AUS ; « an » → AN", () => {
    for (const k of [null, undefined, {}, { [V2_ABSCHLUSS_NACHWEIS_SCHALTER]: "aus" }, { [V2_ABSCHLUSS_NACHWEIS_SCHALTER]: true }, "an"]) expect(abschlussNachweisAn(k)).toBe(false);
    expect(abschlussNachweisAn(AN)).toBe(true);
    expect(V2_ABSCHLUSS_NACHWEIS_SCHALTER).toBe("concept:v2_abschluss_nachweis_1220");
  });
  it("le ré-export d'audit12.js est la MÊME fonction (identité)", () => {
    for (const n of ["abschlussNachweisAn", "nachweisDossier", "nachweisAbschluss", "nachweisZustand", "nachweisStaendeAusVorschau"]) expect(ueberAudit12[n]).toBe(direkt[n]);
  });
});

describe("Abschluss Nachweis · clé AUS = octet (calcul pur)", () => {
  it("abschlussStand : sans l'argument neuf = carte AUS + preuves fournies — dossier de titre et autre dossier, marques ou non, avec ou sans clé LN", () => {
    for (const d of [nwD, andererD]) for (const m of [{}, geprueft(d)]) for (const basis of [{}, { [V2_ABSCHLUSS_LN_SCHALTER]: "an" }]) {
      const vorher = JSON.stringify(abschlussStand(d, m, { karte: basis }));
      for (const karte of [basis, { ...basis, [V2_ABSCHLUSS_NACHWEIS_SCHALTER]: "aus" }]) {
        expect(JSON.stringify(abschlussStand(d, m, { karte }))).toBe(vorher);
        expect(JSON.stringify(abschlussStand(d, m, { karte, nachweisStaende: { [d.quelle]: GUELTIG } }))).toBe(vorher);
      }
    }
  });
  it("v2Signale (état réel du banc + fait du serveur) : carte sans la clé → objet identique à l'appel d'avant, aucun champ nachweisAbschluss", () => {
    schalterLeserSetzen(() => ({ [V2_AUDIT_TERRAIN]: "an" }));
    for (const basis of [{}, { [V2_AUDIT_12_SCHALTER]: "an" }, { [V2_AUDIT_12_SCHALTER]: "an", [V2_ABSCHLUSS_LN_SCHALTER]: "an" }]) {
      const vorher = JSON.stringify(v2Signale(echtStand(), { jetzt: JETZT, heute: "2026-12-15", fakten: [NW_FAKT], karte: basis }));
      const nachher = v2Signale(echtStand(), { jetzt: JETZT, heute: "2026-12-15", fakten: [NW_FAKT], karte: { ...basis, [V2_ABSCHLUSS_NACHWEIS_SCHALTER]: "aus" }, nachweisStaende: { [nwD.quelle]: GUELTIG } });
      expect(JSON.stringify(nachher)).toBe(vorher);
      expect("nachweisAbschluss" in nachher).toBe(false);
    }
  });
  it("meineV2Signale : entrée sans nachweisAbschluss → lignes d'avant ; un signal « Ergebnis geprüft » reste masqué", () => {
    expect(meineV2Signale({ signale: [sig("ergebnis_geprueft")], dossiers: [nwD], baustelle: {} }, "verwaltung", {})).toEqual([]);
    const vorher = JSON.stringify(meineV2Signale({ signale: [sig("neu")], dossiers: [nwD], baustelle: {} }, "verwaltung", {}));
    expect(JSON.stringify(meineV2Signale({ signale: [sig("neu")], dossiers: [nwD], baustelle: {}, nachweisAbschluss: null }, "verwaltung", {}))).toBe(vorher);
  });
});

describe("Abschluss Nachweis · règle pure (nachweisZustand)", () => {
  it("non lue → « nicht gelesen », jamais erfüllt", () => {
    for (const z of [null, undefined, "x", [], 5]) expect(nachweisZustand(z)).toEqual({ gelesen: false, zu: false, text: "Nachweis zum Termin: nicht gelesen" });
    for (const z of [{}, { gueltigBis: "2027-01-01" }, { gueltigBis: "2027-01-01", schichten: [] }]) expect(nachweisZustand(z)).toEqual({ gelesen: false, zu: false, text: "Betroffene Schichten: nicht gelesen" });
  });
  it("pièce valide à la date de chaque Schicht → erfüllt, date TT.MM.JJJJ", () => {
    expect(nachweisZustand(GUELTIG)).toEqual({ gelesen: true, zu: true, text: "Nachweis erfüllt: gültiger Nachweis zum Termin für 2 Schichten (gültig bis 31.03.2027)" });
    expect(nachweisZustand({ gueltigBis: "2026-12-19", schichten: [{ tag: "2026-12-19" }] }).zu).toBe(true);   // valide le jour même
  });
  it("pièce échue avant les Schichten, remplacement non lu → offen + « nicht gelesen »", () => {
    expect(nachweisZustand(ABGELAUFEN)).toEqual({ gelesen: false, zu: false, text: "Nachweis offen ab 19.12.2026: Ersatzzuteilung für 2 Schichten: nicht gelesen" });
  });
  it("remplacement autorisé pour chaque Schicht non couverte → erfüllt ; refusé → offen", () => {
    const teil = { gueltigBis: "2026-12-20", schichten: [{ tag: "2026-12-19", ersatz: null }, { tag: "2026-12-21", ersatz: true }] };
    expect(nachweisZustand(teil)).toEqual({ gelesen: true, zu: true, text: "Nachweis erfüllt: gültiger Nachweis zum Termin für 1 Schicht (gültig bis 20.12.2026), zulässige Ersatzzuteilung für 1 Schicht" });
    const nein = { gueltigBis: "2026-12-18", schichten: [{ tag: "2026-12-19", ersatz: false }, { tag: "2026-12-21", ersatz: true }] };
    expect(nachweisZustand(nein)).toEqual({ gelesen: true, zu: false, text: "Nachweis offen ab 19.12.2026: zulässige Ersatzzuteilung für 1 Schicht, keine zulässige Ersatzzuteilung für 1 Schicht" });
  });
  it("date illisible → « nicht gelesen », jamais erfüllt", () => {
    expect(nachweisZustand({ gueltigBis: "irgendwann", schichten: [{ tag: "2026-12-19", ersatz: true }] })).toEqual({ gelesen: false, zu: true, text: "Nachweis erfüllt: zulässige Ersatzzuteilung für 1 Schicht, gültig bis: nicht gelesen" });
    expect(nachweisZustand({ gueltigBis: "2027-01-01", schichten: [{ tag: "kein Tag" }] })).toEqual({ gelesen: false, zu: false, text: "Nachweis offen: Datum von 1 Schicht: nicht gelesen" });
    expect(nachweisZustand({ gueltigBis: null, schichten: [{ tag: "2026-12-19" }] })).toEqual({ gelesen: false, zu: false, text: "Nachweis offen ab 19.12.2026: Ersatzzuteilung für 1 Schicht: nicht gelesen" });
    expect(tagText("2026-12-01")).toBe("01.12.2026");
    expect(tagText("01.12.2026")).toBeNull();
  });
});

describe("Abschluss Nachweis · source réelle : la Vorschau, rattachée par l'identifiant du serveur", () => {
  const VORSCHAU = { dossiers: [
    { id: VORSCHAU_ID, person: { name: "Erika Beispiel", maId: "p1" }, stueck: { name: "Staplerschein", gueltigBis: "2026-12-18" }, schichten: [{ einsatzId: "e1", tag: "2026-12-19" }, { einsatzId: "e2", tag: "2026-12-21" }] },
    { id: "ohne-person", person: { name: "X", maId: "" }, stueck: { gueltigBis: "2026-12-01" }, schichten: [] },
  ] };
  it("même clé que le fait du serveur ; personne et nom de pièce ne sortent pas ; Vorschau non lue → null", () => {
    const st = nachweisStaendeAusVorschau(VORSCHAU);
    expect(st).toEqual({ [nwD.quelle]: { gueltigBis: "2026-12-18", schichten: [{ tag: "2026-12-19", ersatz: null }, { tag: "2026-12-21", ersatz: null }] } });
    expect(JSON.stringify(st)).not.toMatch(/Erika|Stapler|p1|e1|e2/);
    for (const v of [null, undefined, {}, { dossiers: "x" }]) expect(nachweisStaendeAusVorschau(v)).toBeNull();
  });
  it("remplacement lu par l'appelant (par Schicht) ; une erreur de lecture → null (« nicht gelesen »)", () => {
    const st = nachweisStaendeAusVorschau(VORSCHAU, { ersatz: (e) => (e === "e1" ? true : e === "e2" ? false : null) });
    expect(st[nwD.quelle].schichten.map((s) => s.ersatz)).toEqual([true, false]);
    const kaputt = nachweisStaendeAusVorschau(VORSCHAU, { ersatz: () => { throw new Error("x"); } });
    expect(kaputt[nwD.quelle].schichten.map((s) => s.ersatz)).toEqual([null, null]);
  });
});

describe("Abschluss Nachweis · clé AN", () => {
  it("dossier de titre : « Ergebnis geprüft » seul ne clôt pas ; preuve non lue → offen + « nicht gelesen »", () => {
    expect(nachweisDossier(nwD)).toBe(true);
    expect(nachweisDossier(andererD)).toBe(false);
    const s = abschlussStand(nwD, geprueft(nwD), { karte: AN });
    expect(s.stand).toBe("offen");
    expect(s.nachweis).toEqual({ gelesen: false, zu: false, text: "Nachweis zum Termin: nicht gelesen" });
    expect(s.text).toBe("Offen bis: Gültiger Nachweis zum Termin oder zulässige Ersatzzuteilung · Nachweis zum Termin: nicht gelesen");
  });
  it("preuve valide lue + « Ergebnis geprüft » → abgeschlossen ; sans la marque → offen ; pièce d'un autre fait → offen", () => {
    const nachweisStaende = { [nwD.quelle]: GUELTIG };
    const s = abschlussStand(nwD, geprueft(nwD), { karte: AN, nachweisStaende });
    expect(s.stand).toBe("abgeschlossen");
    expect(s.text).toBe("Ergebnis geprüft · Nachweis erfüllt: gültiger Nachweis zum Termin für 2 Schichten (gültig bis 31.03.2027)");
    expect(abschlussStand(nwD, {}, { karte: AN, nachweisStaende }).stand).toBe("offen");
    expect(abschlussStand(nwD, geprueft(nwD), { karte: AN, nachweisStaende: { "dokument:autre": GUELTIG } }).stand).toBe("offen");
    expect(abschlussStand(nwD, geprueft(nwD), { karte: AN, nachweisStaende: { [nwD.quelle]: ABGELAUFEN } }).stand).toBe("offen");
  });
  it("un dossier sans titre échu : identique à AUS", () => {
    for (const m of [{}, geprueft(andererD)]) expect(JSON.stringify(abschlussStand(andererD, m, { karte: AN, nachweisStaende: { "schicht:x": GUELTIG } }))).toBe(JSON.stringify(abschlussStand(andererD, m)));
    expect(nachweisAbschluss(andererD, {})).toBeNull();
  });
  it("de bout en bout (état réel du banc + fait du serveur) : nachweisAbschluss « nicht gelesen » sans source ; aucune écriture, aucun appel réseau", () => {
    const f = vi.fn(() => { throw new Error("aucun appel réseau attendu"); });
    vi.stubGlobal("fetch", f);
    schalterLeserSetzen(() => ({ [V2_AUDIT_TERRAIN]: "an" }));
    const r = v2Signale(echtStand(), { jetzt: JETZT, heute: "2026-12-15", fakten: [NW_FAKT], karte: { [V2_AUDIT_12_SCHALTER]: "an", ...AN } });
    expect(r.nachweisAbschluss).toEqual({ [nwD.id]: { dossierId: nwD.id, zu: false, gelesen: false, text: "Nachweis zum Termin: nicht gelesen" } });
    expect(r.abschluss.find((a) => a.dossierId === nwD.id).stand).toBe("offen");
    for (const a of r.abschluss.filter((x) => x.dossierId !== nwD.id)) expect(a.nachweis).toBeUndefined();
    const mit = v2Signale(echtStand(), { jetzt: JETZT, heute: "2026-12-15", fakten: [NW_FAKT], karte: { [V2_AUDIT_12_SCHALTER]: "an", ...AN }, nachweisStaende: { [nwD.quelle]: GUELTIG } });
    expect(mit.nachweisAbschluss[nwD.id].zu).toBe(true);
    expect(f).not.toHaveBeenCalled();
  });
  it("Meine Signale : un signal « Ergebnis geprüft » reste à l'écran tant que la preuve n'est pas lue ; aucun id, nom ni montant", () => {
    const offen = { [nwD.id]: nachweisAbschluss(nwD, {}) };
    const z = meineV2Signale({ signale: [sig("ergebnis_geprueft")], dossiers: [nwD], baustelle: {}, nachweisAbschluss: offen }, "verwaltung", {});
    expect(z.length).toBe(1);
    expect(z[0].funktion).toBe("ohne Ton · du handelst · bis ohne Frist · nicht abgeschlossen: Nachweis zum Termin: nicht gelesen");
    expect(z[0].kanal).toBe("still");
    const zu = { [nwD.id]: nachweisAbschluss(nwD, { nachweisStaende: { [nwD.quelle]: GUELTIG } }) };
    expect(meineV2Signale({ signale: [sig("ergebnis_geprueft")], dossiers: [nwD], baustelle: {}, nachweisAbschluss: zu }, "verwaltung", {})).toEqual([]);
    const neu = meineV2Signale({ signale: [sig("neu")], dossiers: [nwD], baustelle: {}, nachweisAbschluss: zu }, "verwaltung", {});
    expect(neu[0].funktion).toBe("ohne Ton · du handelst · bis ohne Frist · Nachweis erfüllt: gültiger Nachweis zum Termin für 2 Schichten (gültig bis 31.03.2027)");
    expect(meineV2Signale({ signale: [sig("ergebnis_geprueft")], dossiers: [nwD], baustelle: {}, nachweisAbschluss: offen }, "mitarbeiter", {})).toEqual([]);   // un autre profil : rien
    expect(JSON.stringify(z.concat(neu).map((x) => [x.signalName, x.funktion]))).not.toMatch(new RegExp(`${REF}|€|dokument:`));
  });
});
