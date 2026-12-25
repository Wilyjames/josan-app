// CONCEPT 1 N° 6 (25.12.2026, FONCTIONS-1) — die zwölf Türen, die im Register fehlten, und die zwei Hinweise, die jetzt einen Knopf haben : der Fund, der Schritt durch die ECHTE Tür auf einem Magazin im Speicher, das Zurück.
//  Dazu : Schlüssel aus = nichts ; eine Folge ohne Angaben löst nichts aus ; kein Name im Auftrag ; der Fund ist weg = nichts geschrieben. Erfundene Daten.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const { M } = vi.hoisted(() => ({ M: { kv: {}, wochen: [], T: {}, gefallen: "" } }));
vi.mock("../../storage.js", async (orig) => { const o = await orig(), klon = (x) => (x == null ? x : structuredClone(x)), sGet = async (k, d) => klon(k in M.kv ? M.kv[k] : d);
  return { ...o, dualSchreiben: () => false, frischGelesen: () => true, sGet, sGetStand: async (k, d) => (M.gefallen === k ? { wert: d, gefallen: "netz" } : { wert: await sGet(k, d), gefallen: "" }), sSet: async (k, v) => { M.kv[k] = klon(v); return true; }, sSeriell: async (_k, f) => f() }; });
vi.mock("../../verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {} }));
vi.mock("../../../modules/notifications/repository.js", async (orig) => ({ ...(await orig()), notificationsRepository: { sende: async () => {}, sendeAlle: async () => {}, meldungenVomTyp: async () => [], zurueckziehen: async () => {}, zurueckziehenAlle: async () => ({ entfernt: 0 }), raeumeAuf: async () => {} } }));
vi.mock("../../../data/repositories/planung.js", async (orig) => ({ ...(await orig()), planungRepository: { listWeeks: async () => ["KW 2"], readWeek: async (t) => structuredClone(M.wochen.find((w) => w.tag === t) || null) }, wochenLesen: async () => structuredClone(M.wochen) }));
vi.mock("../../../supabase.js", async (orig) => ({ ...(await orig()), supabase: { from: () => ({ select: () => ({ order: () => ({ range: async () => ({ data: [], error: null }) }) }) }), rpc: async () => ({ data: null, error: { code: "42501" } }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
vi.mock("../../zwilling/loesen/tueren.js", async (orig) => { const o = await orig(); return { ...o, ALLE_TUEREN: new Proxy(o.ALLE_TUEREN, { get: (t, k) => M.T[k] || t[k] }) }; });
vi.mock("../../../modules/verwaltung/repository.js", async (orig) => ({ ...(await orig()), verwaltungRepository: { uebersicht: async () => ({ maDokumente: [{ id: "d1", mitarbeiterId: "ma-1", typId: "ty", ablaufAm: "2027-01-02" }], dokumentTypen: [{ id: "ty", name: "Schein A", kategorie: "qualifikation" }] }) } }));
vi.mock("../../../modules/kraftstoff/repository.js", async (orig) => ({ ...(await orig()), kraftstoffRepository: { leitstand: async () => ({ anfragen: [] }) } }));
vi.mock("../../../modules/abschluss/repository.js", async (orig) => ({ ...(await orig()), abschlussRepository: { istGeschlossen: async () => false, list: async () => ({}) }, monatSicherGelesen: () => true }));
import { setVerlaufAkteur } from "../../verlauf.js";
import { gesteVon, gesteDeckel, gestenAlle, _bancGestenLeeren } from "../gesten.js";
import { ausloeserAlle, wirkungKarteSetzen, _bancLaufLeeren } from "../lauf.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { DOMAENE } from "../wirkung/index.js";
import { ALLE_TUEREN_GESTEN, ALLE_TUEREN_SCHALTER, _alleTuerenVergessen, _anfangSetzen } from "../wirkung/alleTueren1225.js";
import { kurzHash } from "../../../modules/zwillingZustand/kurzHash.js";
import { ALLE_TUEREN_WARUM } from "../wirkung/alleTuerenWarum1225.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { fristKettenMerken as merken } from "../../ketten/fristKettenJetzt.js";
import { erneuerungVorschlaege } from "../../ketten/erneuerung.js";
import { messungLeihen } from "../../../modules/zwillingZustand/zustand.js";
import { emptyBlock } from "../../woche.js";
import { _dokuVergessen } from "../wirkung/projektDoku1225.js";
import { _bancDokuClientSetzen } from "../../../modules/projekte/projektDokuRepository.js";
import { klartext, klartextLaden } from "../../../modules/zwillingRegler/vernetzung/auftragKlartext.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

/** Die Lage ist seit fünf Minuten gerechnet : alle Quellen sind da. */
const fristKettenMerken = (l) => { merken(l); if (l && l.length) vi.setSystemTime(Date.now() + 301000); };
const NAME = "Anna Probe", woche = () => { const b = emptyBlock(), row = { perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }; b.titles = Array(7).fill(""); for (const d of [0, 4]) { b.titles[d] = "Bahnhof Muster"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde Muster", anr: "A-77" }; row.perDay[d] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" }; } b.pers.push(row); return { tag: "KW 2", monday: new Date(2027, 0, 11).toISOString(), blocks: [b] }; };
const fund = async (id) => ausloeserAlle().find((a) => a.id === id).finden(new Map());
/** Der Weg eines Auftrags : Fund → Entwurf (nur einfache Werte) → Schritt → Ergebnis (nur einfache Werte). */
const ctx = { mensch: true }, NICHTSAGEND = /Nicht mehr offen|nicht gelesen|Nur für Zuständige/u;
async function tun(id) { const f = await fund(id), g = gesteVon(id), e = JSON.parse(JSON.stringify(g.entwurf(f[0].ctx))); expect(gesteDeckel(g, f[0].ctx)).toBe(gesteDeckel(g)); const satz = await g.worauf(e); expect(satz).toMatch(/[A-Za-z]{3}/u); expect(satz).not.toMatch(NICHTSAGEND); for (const v of Object.values(e)) if (/^[0-9a-z]{6,8}$/u.test(v)) expect(satz).not.toContain(v); const r = await g.ausfuehren(e, ctx); expect(Object.values({ ...e, ...r }).every((v) => v === null || ["string", "number", "boolean"].includes(typeof v))).toBe(true); expect(JSON.stringify([f, e])).not.toContain(NAME); return { f, g, e, r, satz }; }
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-13T11:00:00Z") }); M.kv = { "app:stammdaten": { mitarbeiter: [{ id: "ma-1", name: NAME, funktion: "SI", status: "aktiv" }] } }; M.wochen = [woche()]; M.T = {}; M.gefallen = "";
  setVerlaufAkteur({ name: "Chef Test", drole: "master", droles: ["master"] }); wirkungKarteSetzen(() => true); _bancGestenLeeren(); _bancLaufLeeren(); _alleTuerenVergessen(); _anfangSetzen(async () => []); fristKettenMerken(null); messungLeihen(null); for (const d of Object.values(DOMAENE)) d.registrieren();
});
afterEach(() => { vi.useRealTimers(); wirkungKarteSetzen(null); });

describe("die Türen, die im Register fehlten", () => {
  it("147 Abläufe : vierzehn mit Tür, 133 mit einem Satz ; jeder einmal, jeder in seinem Bereich ; Schlüssel aus : keiner", () => {
    const ids = [...ALLE_TUEREN_GESTEN.map((g) => g.ablauf), ...ALLE_TUEREN_WARUM.map((z) => z[0])]; expect(ALLE_TUEREN_GESTEN).toHaveLength(14); expect(ids).toHaveLength(147); expect(new Set(ids).size).toBe(147);
    for (const a of ids) { expect(ABLAUF_DOMAENE[a], a).toBeTruthy(); expect(gestenAlle().filter((g) => g.ablauf === a), a).toHaveLength(1); } for (const z of ALLE_TUEREN_WARUM) expect(z[3].length, z[0]).toBeGreaterThan(15);
    const an = gestenAlle().length; _bancGestenLeeren(); _bancLaufLeeren(); wirkungKarteSetzen((k) => k !== ALLE_TUEREN_SCHALTER); for (const d of Object.values(DOMAENE)) d.registrieren(); expect(an - gestenAlle().length).toBe(147); expect(gestenAlle().some((g) => ids.includes(g.ablauf))).toBe(false);
  });
  it("wer allein gehen kann, hat ein Zurück ; das Ende eines anderen Ablaufs bringt nur einen Hinweis", () => {
    const vier = ALLE_TUEREN_GESTEN.filter((g) => gesteDeckel(gesteVon(g.id)) === 4); expect(vier).toHaveLength(10); for (const g of vier) expect(typeof g.rueckgaengig, g.id).toBe("function");
    for (const g of ALLE_TUEREN_GESTEN) expect(gesteDeckel(gesteVon(g.id), { id: "x", ref: "x", ereignis: {} }), g.id).toBe(1);
  });
  it("übereinstimmende Schichten : eingetragen und zurück ; ein Widerspruch bleibt stehen", async () => {
    const id = "pl.durchfuehrung.gesammeltFeststellen"; M.kv["state:anwesen"] = { "KW 2_0_0_0": { st: "da", name: NAME } }; M.kv["state:ist"] = { "KW 2_0_0_0": { von: "07:00", bis: "15:00", maId: "ma-1", name: NAME, st: "ok" } };
    const { f, g, e, r } = await tun(id); expect(f).toHaveLength(1); expect(r.anzahl).toBe(1); expect(JSON.stringify(r)).not.toContain(NAME); expect(gesteDeckel(g)).toBe(3); const st = () => Object.values(M.kv["state:durchfuehrung"])[0].schichten["b0:t0:p0"]?.st || "offen"; expect(st()).toBe("durchgefuehrt"); await g.rueckgaengig(e, ctx, r); expect(st()).toBe("offen");
    M.kv["state:ist"]["KW 2_0_0_0"].bis = "12:00"; await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/nichts geschrieben/u);
  });
  it("eine Anfrage wird eine Aufgabe der Einsatzleitung und geht zurück ; ein Lohn-Thema nie ; beantwortet : nichts", async () => {
    const id = "pl.koordination.anfrageAlsAufgabe", m = (x) => ({ id: "m1", maId: "ma-1", from: "ma", ts: "2027-01-13T08:00:00.000Z", text: "Geht Freitag später?", topic: "allgemein", ...x }); M.kv["state:msgs"] = [m()];
    const { g, e, r } = await tun(id), todos = () => M.kv["state:koordination"].todos; expect(todos()).toHaveLength(1); expect(todos()[0].besitzerRolle).toBe("einsatzleiter"); expect(kurzHash(todos()[0].clientRequestId)).toBe(e.anfrage); await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/schon eine Aufgabe/u); await g.rueckgaengig(e, ctx, r); expect(todos()).toHaveLength(0);
    M.kv["state:msgs"] = [m(), { ...m(), id: "m2", from: "office", ts: "2027-01-13T09:00:00.000Z" }]; await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/beantwortet/u); _alleTuerenVergessen(); M.kv["state:msgs"] = [m({ topic: "lohn" })]; expect(await fund(id)).toEqual([]);
    _alleTuerenVergessen(); M.gefallen = "state:msgs"; await expect(fund(id)).rejects.toThrow(/nicht gelesen/u);
  });
  it("ein erfasster Fakt wird ein Vorschlag für die Notation ; Zurück lehnt ihn ab, nie über eine Entscheidung", async () => {
    const id = "nt.notation.faktVorschlag", { g, e, r } = await tun(id), v = () => M.kv["state:notation"].notenVorschlaege[0]; expect(v()).toMatchObject({ mitarbeiterId: "ma-1", quelle: "dokument_verspaetung", refId: "d1", status: "vorgeschlagen" }); await g.rueckgaengig(e, ctx, r); expect(v().status).toBe("abgelehnt"); await expect(g.rueckgaengig(e, ctx, r)).rejects.toThrow(/schon jemand entschieden/u);
  });
  it("ein fertiges Projekt geht ins Archiv und kommt zurück ; ist noch etwas offen, bleibt es", async () => {
    const id = "pj.projekte.ablauf.projektAbschluss.projektArchivieren"; M.kv["state:projekte"] = [{ id: "p1", titel: "Alt", anrs: ["A-1"], zeitraum: { von: "2026-10-01", bis: "2026-12-01" } }, { id: "p2", titel: "Läuft", anrs: ["A-2"], zeitraum: { von: "2026-10-01", bis: "2027-12-01" } }];
    const { f, g, e, r } = await tun(id), p = () => M.kv["state:projekte"][0]; expect(f.map((x) => x.ctx.id)).toEqual(["p1"]); expect(p()).toMatchObject({ archiviert: true, archiviertVon: "Chef Test" }); await g.rueckgaengig(e, ctx, r); expect(p().archiviert).toBe(false);
    M.kv["state:rechnreg"] = { rows: [{ nr: "R-1", anr: "A-1", offen: 900, status: "offen" }] }; await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/wieder etwas offen/u); expect(p().archiviert).toBe(false);
  });
  it("die Dokumentation der abgeschlossenen Woche : ein Entwurf je Baustelle mit Arbeit, nach Ja ; liegt ein Blatt da oder fällt eine Lesung, wird nichts geschrieben", async () => {
    const id = "pj.projekte.ablauf.projektDoku.projektDokuSpeichern", blatt = [], ruf = []; _dokuVergessen(); _readFromFuerBank({ "projekte:dokumentation_1214": "an" });
    _bancDokuClientSetzen({ rpc: async (fn, a) => { ruf.push(fn); if (fn === "projekt_doku_lesen") return { data: structuredClone(blatt), error: null }; blatt.push({ id: "b" + blatt.length, baustelle: a.p_baustelle, kw: a.p_kw, zustand: "gespeichert", inhalt: a.p_inhalt }); return { data: blatt.at(-1), error: null }; } });
    try {
      vi.setSystemTime(new Date("2027-01-18T07:00:00Z")); M.kv["state:projekte"] = [{ id: "p1", titel: "Bahnhof Muster", anrs: ["A-77"] }, { id: "p2", titel: "Woanders", pnr: "P-99", anrs: ["A-99"] }];
      const { f, g, e, r } = await tun(id); expect(f.map((x) => x.ctx)).toEqual([{ id: "p1", kw: "2027-W02" }]); expect(gesteDeckel(g)).toBe(3); expect(r).toEqual({ anzahl: 1 }); expect(blatt).toHaveLength(1); expect(blatt[0].inhalt.summe.schichten).toBe(2);
      await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/nichts geschrieben/u); _dokuVergessen(); _alleTuerenVergessen(); expect(await fund(id)).toEqual([]); expect(ruf.filter((x) => x === "projekt_doku_speichern")).toHaveLength(1);
      blatt.length = 0; _dokuVergessen(); M.gefallen = "state:ln"; await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/nicht gelesen/u); expect(blatt).toHaveLength(0);
    } finally { _bancDokuClientSetzen(null); _readFromFuerBank(null); }
  });
  it("eine abgelehnte Schicht : die nächste Person kommt nach Ja, durch die Tür des Zwillings ; ohne Namen ; Absage zurückgenommen : nichts", async () => {
    const id = "ne.ketten.ersatzAbgelehnt.ersatzAbgelehntWeiter", ruf = []; let frei = true; M.T.ersatzEinsetzen = async (a) => { ruf.push(a); return frei ? { getan: ["x"], namen: ["Ida Erfunden"], zurueck: { porte: "ersatzZurueck", args: {} } } : { getan: [], nicht: [["x", "Ida Erfunden ist krank"]] }; };
    const sag = (st) => { M.kv["state:conf2"] = { [`KW 2_${NAME.toLowerCase()}`]: { ts: "2027-01-13T11:00:00.000Z", schichten: { "b0:t4:p0": { st, ts: "2027-01-13T11:00:00.000Z" } } } }; }; sag("abgelehnt");
    const { f, g, e, r, satz } = await tun(id); expect(satz).toBe(`Bahnhof Muster · 15.01.2027 · abgelehnt von ${NAME}`); expect(f).toHaveLength(1); expect(e.schicht).toBe("KW 2|0|4"); expect(gesteDeckel(g)).toBe(3); expect(r).toEqual({ anzahl: 1 }); expect(ruf).toEqual([{ ursache: "absage", dinge: [{ id: "KW 2|0|4" }] }]); expect(JSON.stringify([f, e, r])).not.toMatch(/Anna|Ida/u);
    frei = false; await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/niemand frei/u); sag("bestaetigt"); await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/inzwischen besetzt/u); expect(ruf).toHaveLength(2); _alleTuerenVergessen(); expect(await fund(id)).toEqual([]);
  });
  it("eine Baustelle ohne Projekt wird ein Projekt, höchstens nach Ja, und geht zurück", async () => {
    const id = "pj.projekte.ablauf.projektAufsetzen.projektAnlegen", { f, g, e, r } = await tun(id), l = () => M.kv["state:projekte"]; expect(f.map((x) => x.ctx.ding)).toEqual(["ohne-projekt:Bahnhof Muster"]); expect(gesteDeckel(g)).toBe(3); expect(l()).toHaveLength(1); expect(l()[0]).toMatchObject({ kunde: "Kunde Muster" }); await g.rueckgaengig(e, ctx, r); expect(l()).toHaveLength(0);
  });
  it("die Kette einer Frist öffnet sich und schließt sich wieder ; das Medizinische bleibt ungenannt ; ohne Rechnung der Lage wartet der Auftrag", async () => {
    const id = "ne.ketten.erneuerungNachweis"; expect(await gesteVon(id).bereit({})).toBe(false);
    fristKettenMerken(erneuerungVorschlaege({ jetzt: "2027-01-13", nachweisLaeuftAb: [{ id: "ma-1:dt-g25", name: "G25", medizinisch: true, person: NAME, frist: "2027-01-20", betroffen: [{ sid: "s1" }] }] }, { jetzt: "2027-01-13" }));
    const { g, e, r, satz } = await tun(id), k = () => M.kv["state:ketten"][0]; expect(satz).toContain(NAME); expect(satz).not.toMatch(/g25|20\.01/iu); expect(JSON.stringify(e)).not.toMatch(/g25/iu); expect(await g.bereit(e)).toBe(true); expect(k()).toMatchObject({ kette: "erneuerung_nachweis", abgebrochen: null }); expect(await fund(id)).toEqual([]); await expect(g.ausfuehren(e, ctx)).rejects.toThrow(); await g.rueckgaengig(e, ctx, r); expect(k().abgebrochen).toBeTruthy(); expect(JSON.stringify([e, r])).not.toMatch(/ma-1/u);
  });
  it("eine Quelle, die noch nicht da ist, ist keine weggefallene Frist : der Auftrag wartet, erst nach fünf Minuten zählt sie als weg", async () => {
    const g = gesteVon("ne.ketten.erneuerungNachweis"), e = { objekt: kurzHash("nachweisLaeuftAb:x") }; fristKettenMerken([]); expect(await g.bereit(e)).toBe(false); vi.setSystemTime(new Date("2027-01-13T11:06:00Z")); fristKettenMerken([]); expect(await g.bereit(e)).toBe(true); await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/inzwischen geändert/u);
  });
  it("je Person eine Kette nach der anderen ; Ersatz nur für eine Schicht nach der Frist ; eine Frist ohne Datum bleibt beim Menschen", async () => {
    const n = (id, person, frist, tag) => ({ id, name: "Schein", person, frist, betroffen: [{ sid: id, tag }] }), welt = { jetzt: "2027-01-13", nachweisLaeuftAb: [n("a1", NAME, "2027-01-20", "2027-01-22"), n("a2", NAME, "2027-01-15", "2027-01-22"), n("b1", "Bert Probe", "2027-01-20", "2027-01-18"), n("c1", "Cora Probe", "", "2027-01-18")] };
    fristKettenMerken(erneuerungVorschlaege(welt, { jetzt: "2027-01-13" })); expect((await fund("ne.ketten.ersatzSchichten")).map((x) => x.ctx.objekt)).toEqual([kurzHash("nachweisLaeuftAb:a2")]); expect((await fund("ne.ketten.erneuerungNachweis")).map((x) => x.ctx.objekt)).toEqual(["a2", "b1"].map((x) => kurzHash(`nachweisLaeuftAb:${x}`)));
  });
  it("ein freies Fahrzeug : nur wo wirklich eines frei ist, durch die Tür des Zwillings, mit Zurück ; eine Zeile ohne Akte macht ein Mensch", async () => {
    const id = "rs.fuhrpark.fahrzeugVorschlagUebernehmen", ding = "kompass:fahrzeug_bedarf:fz-bedarf:2027-01-11:ma-1:2027-01-14_2027-01-15"; messungLeihen({ gemessen: ["fahrzeug_bedarf"], fakten: [{ regel: "fahrzeug_bedarf", id: ding.slice(8) }, { regel: "fahrzeug_bedarf", id: "fahrzeug_bedarf:fz-bedarf:2027-01-11:anna probe:2027-01-14_2027-01-15" }] });
    const zu = vi.fn(async () => ({ getan: ["x"], nicht: [] })); M.T = { rsBedarfKann: async ({ dinge }) => dinge.filter((x) => !/anna/u.test(x)), rsBedarfGeben: vi.fn(async ({ dinge }) => ({ getan: dinge, nicht: [], zurueck: { porte: "rsZurueck", args: { schritte: [{ ding: dinge[0], porte: "rsPeriodeWeg", args: { ruf: "ruf-1", maId: "ma-1", name: NAME } }] } } })), rsZurueck: zu };
    const { f, g, e, r, satz } = await tun(id); expect(satz).toBe(`${NAME} · 14.01.2027 bis 15.01.2027`); expect(f.map((x) => x.ctx.ding)).toEqual([kurzHash(ding)]); expect(JSON.stringify(f)).not.toMatch(/anna/iu); expect(M.T.rsBedarfGeben.mock.calls[0][0]).toEqual({ dinge: [ding] }); await g.rueckgaengig(e, ctx, r); expect(JSON.stringify(r)).not.toMatch(/ma-1|Anna/u); expect(zu).toHaveBeenCalledWith({ schritte: [{ ding: e.ding, porte: "rsPeriodeWeg", args: { ruf: "ruf-1" } }] }, expect.objectContaining({ drole: "master" })); M.T.rsBedarfGeben = async ({ dinge }) => ({ getan: [], nicht: [[dinge[0], `Für ${NAME} ist nichts frei.`]] }); await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/^Das hat sich inzwischen geändert/u);
  });
  it("ein Nachtrag ohne Nachweis wird eine Aufgabe des LN-Managements, einmal, und geht zurück ; ist der Nachweis da : nichts", async () => {
    const id = gestenAlle().find((g) => g.id.endsWith("nachweisFehlt")).id, L = (l) => l || []; M.kv["state:nachtraege"] = [{ id: "n1", nr: "NT-1", status: "eingereicht", betrag: 900 }];
    const { g, e, r } = await tun(id), todos = () => L(M.kv["state:koordination"].todos); expect(todos().map((t) => [t.besitzerRolle, t.titel])).toEqual([["lnb", "Nachweis zum Nachtrag NT-1 beifügen"]]); expect(todos()[0].deadline).toBe("2027-01-20");   /* K23.9 : ohne Termin nimmt die echte Tür nichts an */ await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/steht schon/u); await g.rueckgaengig(e, ctx, r); expect(todos()).toHaveLength(0);
    M.kv["state:nachtraege"][0].lnIds = ["l1"]; await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/Nachweis ist da/u); expect(todos()).toHaveLength(0);
  });
  it("ein Aushang ohne Bestätigung : höchstens nach Ja, erinnert nur, wer fehlt ; haben alle bestätigt, geht nichts hinaus", async () => {
    const g = gestenAlle().find((x) => x.id.endsWith("aushangOffen")); expect(gesteDeckel(g)).toBe(3); M.kv["state:anschlaege"] = { items: [{ id: "a1", titel: "Regel", text: "x", zielgruppe: ["mitarbeiter"], ts: "2027-01-08T08:00:00.000Z", status: "aktiv" }] }; const raus = vi.spyOn(notificationsRepository, "sendeAlle");
    const e = { aushangId: "a1" }; expect(await g.worauf(e)).toMatch(/^Regel · \d+ Bestätigung/u); const r = await g.ausfuehren(e, ctx); expect(r.anzahl).toBeGreaterThan(0); expect(raus.mock.calls[0][0].every((n) => n.id.startsWith("anschlag_erinnerung:a1:"))).toBe(true); await expect(g.ausfuehren({ aushangId: "weg" }, ctx)).rejects.toThrow(/niemand erinnert/u); raus.mockRestore();
  });
  it("eine Fahrgemeinschaft passt nicht mehr zum Plan : wer nicht mehr eingeplant ist, fährt nicht mehr mit ; danach zurück, und nur solange sie niemand geändert hat", async () => {
    const id = "rs.fahrgemeinschaft.neuZusammensetzen", w = woche(), b = structuredClone(w.blocks[0].pers[0]); for (const d of [0, 4]) b.perDay[d].gemeldet = "Bert Probe"; w.blocks[0].pers.push(b); M.wochen = [w]; M.kv["app:stammdaten"].mitarbeiter.push({ id: "ma-2", name: "Bert Probe", status: "aktiv" }, { id: "ma-3", name: "Cora Probe", status: "aktiv" });
    M.kv["state:fuhrpark"] = { fahrzeuge: [{ id: "fz-1", kennzeichen: "X-1", status: "aktiv", sitze: 5 }], fuehrerscheine: { "ma-1": { maId: "ma-1", gueltigBis: "2030-01-01", klassen: ["B"], status: "gueltig" } } };
    M.kv["state:fahrgemeinschaften"] = { fahrgemeinschaften: [{ id: "fg-1", status: "Bestätigt", datum: "2027-01-15", baustelle: "Bahnhof Muster", fahrer: { name: NAME }, mitfahrer: [{ maId: "ma-2", name: "Bert Probe" }, { maId: "ma-3", name: "Cora Probe" }], fahrzeugId: "privat", plaetze: 5 }] };
    const mit = () => M.kv["state:fahrgemeinschaften"].fahrgemeinschaften[0].mitfahrer.map((m) => m.name), { f, g, e, r, satz } = await tun(id); expect(satz).toMatch(/^Bahnhof Muster · 15\.01\.2027 · Fahrer oder Mitfahrer/u); expect(f).toHaveLength(1); expect(e.tag).toBe("2027-01-15"); expect(mit()).toEqual(["Bert Probe"]); await expect(g.ausfuehren(e, ctx)).rejects.toThrow(/inzwischen geändert/u);
    await g.rueckgaengig(e, ctx, r); expect(mit()).toEqual(["Bert Probe", "Cora Probe"]); await expect(g.rueckgaengig(e, ctx, r)).rejects.toThrow();
  });
  it("was man vor dem Ja liest : ohne Recht kein Name, gefallene Lesung gesagt, weg gesagt ; nie ein Abdruck", async () => {
    const a = gesteVon("pj.projekte.ablauf.projektAbschluss.projektArchivieren"), k = gesteVon("ne.ketten.ersatzAbgelehnt.ersatzAbgelehntWeiter"); M.kv["state:projekte"] = []; expect(await a.worauf({ id: "p9" })).toBe("Nicht mehr offen"); expect(await k.worauf({ schicht: "KW 2|0|4", wer: "x" })).toBe("Bahnhof Muster · 15.01.2027 · Nicht mehr offen");
    _alleTuerenVergessen(); M.gefallen = "state:msgs"; expect(await gesteVon("pl.koordination.anfrageAlsAufgabe").worauf({ anfrage: "x" })).toBe("Gerade nicht gelesen"); M.gefallen = "";
    const wert = { schicht: "KW 2|0|4", wer: "x" }, karten = await klartextLaden([{ geste: k.id, entwurf: wert }]); expect(klartext(wert, karten)).toBe("Bahnhof Muster · 15.01.2027 · Nicht mehr offen");
    const vier = { Personen: 4, maId: "a|b|c|d" }; expect(klartext(vier, { personen: new Map(["a", "b", "c", "d"].map((x) => [x, { name: `P ${x}` }])) })).toBe("Personen: 4 · Namen: P a, P b, P c und 1 weitere");
    setVerlaufAkteur({ name: "Tank Test", drole: "kraftstoff", droles: ["kraftstoff"] }); for (const g of ALLE_TUEREN_GESTEN) if (!/anfrageAlsAufgabe/u.test(g.id)) expect(await gesteVon(g.id).worauf({}), g.id).toBe("Nur für Zuständige lesbar");
  });
  it("was beim Einschalten schon da war, bleibt beim Menschen ; genommen wird, was danach entsteht ; ohne Antwort des Servers nichts", async () => {
    const id = "pl.koordination.anfrageAlsAufgabe", alt = new Map(), da = new Set(), ruf = []; _anfangSetzen(async (g, l) => { ruf.push(g); if (!da.has(g)) { da.add(g); alt.set(g, new Set(l)); } return l.filter((x) => alt.get(g).has(x)); });
    const m = (maId, ts) => ({ id: maId + ts, maId, from: "ma", ts, text: "Geht Freitag später?", topic: "allgemein" }); M.kv["state:msgs"] = [m("ma-1", "2027-01-13T08:00:00.000Z")]; expect(await fund(id)).toEqual([]); expect(await fund(id)).toEqual([]); expect(ruf).toHaveLength(1);
    M.kv["app:stammdaten"].mitarbeiter.push({ id: "ma-2", name: "Bert Probe", status: "aktiv" }); const b = structuredClone(M.wochen[0].blocks[0].pers[0]); for (const d of [0, 4]) b.perDay[d].gemeldet = "Bert Probe"; M.wochen[0].blocks[0].pers.push(b); M.kv["state:msgs"].push(m("ma-2", "2027-01-13T10:59:00.000Z")); vi.setSystemTime(new Date("2027-01-13T12:01:00Z"));
    expect(await fund(id)).toHaveLength(1);
    _alleTuerenVergessen(); _anfangSetzen(async () => { throw new Error("weg"); }); for (const g of [id, "rs.fahrgemeinschaft.neuZusammensetzen", "nt.notation.faktVorschlag"]) await expect(fund(g), g).rejects.toThrow();
    for (const g of ALLE_TUEREN_GESTEN) if (gesteDeckel(gesteVon(g.id)) === 4) expect(g.finden.toString(), g.id).toContain("nurNeue(");
  });
  it("die Frist von zwei Nachweisen : beide waren schon da, keiner rückt nach ; ein neuer kommt ; ein vergangener Fahrzeug-Bedarf wird nicht mehr zugeteilt", async () => {
    const n = (i, frist) => ({ id: i, name: "Schein", person: NAME, frist, betroffen: [{ sid: i, tag: "2027-01-22" }] }), lage = (l) => erneuerungVorschlaege({ jetzt: "2027-01-13", nachweisLaeuftAb: l }, { jetzt: "2027-01-13" }), id = "ne.ketten.erneuerungNachweis", alt = []; let erst = true; _anfangSetzen(async (_g, l) => { if (erst) { alt.push(...l); erst = false; } return l.filter((x) => alt.includes(x)); });
    merken(lage([n("a1", "2027-01-15")])); expect(await fund(id)).toEqual([]); expect(erst).toBe(true);   // noch nicht vollständig : kein erster Blick
    fristKettenMerken(lage([n("a1", "2027-01-15"), n("a2", "2027-01-20")])); expect(await fund(id)).toEqual([]); expect(alt).toHaveLength(2); merken(lage([n("a2", "2027-01-20")])); expect(await fund(id)).toEqual([]);
    merken(lage([n("a2", "2027-01-20"), n("a3", "2027-01-21")])); expect((await fund(id)).map((x) => x.ctx.objekt)).toEqual([kurzHash("nachweisLaeuftAb:a3")]);
    _anfangSetzen(async () => []); M.T = { rsBedarfKann: async ({ dinge }) => dinge }; const ding = (v, b) => `fahrzeug_bedarf:fz-bedarf:2027-01-11:ma-1:${v}_${b}`; messungLeihen({ gemessen: ["fahrzeug_bedarf"], fakten: [ding("2027-01-11", "2027-01-13"), ding("2027-01-14", "2027-01-15")].map((x) => ({ regel: "fahrzeug_bedarf", id: x })) }); expect(await fund("rs.fuhrpark.fahrzeugVorschlagUebernehmen")).toHaveLength(1);
  });
  // Aufgaben darf jedes Profil des Büros schreiben
  it("wer das Recht nicht hat, findet nichts", async () => { setVerlaufAkteur({ name: "Tank Test", drole: "kraftstoff", droles: ["kraftstoff"] }); for (const g of ALLE_TUEREN_GESTEN) { expect(await fund(g.id), g.id).toEqual([]); if (!/anfrageAlsAufgabe/u.test(g.id)) expect(g.darf(), g.id).toBe(false); } });
});
