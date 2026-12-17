// ============================================================
//  VERNETZUNG V6.verw.1d (17.12.2026) — Dateien, partie Ablage (wirkung/verwDateien.js), sous vernetzung:wirkung_verw_1217 :
//   ① 15 gestes (15 pas de la dissection, 7 Abläufe), 3 déclencheurs, seulement sous la clé ; plafonds dits en allemand
//   ② les déclencheurs : photo en double (même fichier, même Kasten), Tankbeleg direct en double (même dateiId),
//      semaine LN geprüft depuis 6 mois (deux formes de semaine) ; rien de ce que la fenêtre écrit n'est écrit d'ici
//   ③ le passage complet au niveau 4 : tout attend le Ja ; Ja → corbeille ; Rückgängig rend la photo
//   ④ Dokumente : 10 gestes (5 Abläufe), 3 déclencheurs (retour → unterschrieben, abgelehnt → neue Fassung, Fassung
//      ersetzt → archivieren) ; signature et gabarit restent à 1 ; un refus du magasin → « fehler »
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ fotos: {}, store: {}, dok: [], aufrufe: [] }));
vi.mock("../../dokument/ablage.js", () => ({ dokumentAblage: {
  liste: async () => R.dok,
  zustand: async (id, nach, o) => { R.aufrufe.push(["zustand", id, nach, o.grund]); return id === "verweigert" ? { refus: { code: "keine_berechtigung" } } : { dokument: { id } }; },
  versionAnlegen: async (id, o) => { R.aufrufe.push(["versionAnlegen", id, o.grund]); return { dokument: { id: `${id}-2` } }; },
  archivieren: async (id, o) => { R.aufrufe.push(["archivieren", id, o.grund]); return { dokument: { id } }; } } }));
vi.mock("../../../modules/dateien/repository.js", () => ({ dateienRepository: {
  fotosList: async () => R.fotos,
  fotoLoeschen: async (k, id, wer, drole, grund) => { R.aufrufe.push(["fotoLoeschen", k, id, grund]); return { ok: true }; },
  fotoWiederherstellen: async (k, id, o) => { R.aufrufe.push(["fotoWiederherstellen", k, id, o.grund]); return { ok: true }; } } }));
vi.mock("../../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: {
  leitstand: async () => ({ anfragen: [] }),
  tankbelegDirektLoeschen: async (a) => { R.aufrufe.push(["tankbelegDirektLoeschen", a.belegId, a.grund]); return { ok: true }; } } }));
vi.mock("../../storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => (k in R.store ? R.store[k] : d) }));
vi.mock("../../../data/repositories/auditMappe.js", () => ({ auditMappeRepository: { liste: async () => [] } }));
vi.mock("../../../modules/audit/nachfassenRepository.js", () => ({ nachfassenRepository: { regardJe: async () => ({}) }, nachfassGlockeLaeuten: async () => false }));
vi.mock("../../../modules/arbeitsunfall/repository.js", () => ({ arbeitsunfallRepository: { eigene: async () => [], verbandbuch: async () => [] } }));
vi.mock("../../audit/nichtkonformitaeten.js", async (orig) => ({ ...(await orig()), nichtkonformitaetenRepository: { liste: async () => [] } }));
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { gesteVon, gesteDeckel, gesteGrenzeText, _bancGestenLeeren } from "../gesten.js";
import { faelligeAusfuehren, jaSagen, rueckgaengigMachen } from "../ausfuehren.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { VERW_DATEIEN_GESTEN, VERW_DATEIEN_AUSLOESER, wocheEnde } from "../wirkung/verwDateien.js";
import { VERW_DOKUMENTE_GESTEN, VERW_DOKUMENTE_AUSLOESER } from "../wirkung/verwDokumente.js";

const ALLE = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")];
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
const autopilot = (n) => { autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: n }); };
const JETZT = new Date("2026-12-17T10:00:00Z");
const finden = async (id, jetzt = JETZT) => VERW_DATEIEN_AUSLOESER.find((a) => a.id === id).finden(new Map(), jetzt);
const FOTOS = { "2026-12-07|0": [{ id: "foto-f1", fileId: "f1", ts: "2026-12-07T08:00:00Z" }, { id: "foto-x9", fileId: "f1", ts: "2026-12-07T08:05:00Z" }, { id: "foto-f2", fileId: "f2", ts: "2026-12-07T09:00:00Z" }],
  "2026-12-14|1": [{ id: "foto-f1", fileId: "f1", ts: "2026-12-14T08:00:00Z" }] };

function server() {
  const db = new Map(); let n = 0;
  const schritt = (id, von, nach, extra = {}) => { const a = db.get(id); if (!a || !von.includes(a.status)) return { fehler: true, code: "22023" }; Object.assign(a, { status: nach }, extra); return { ...a }; };
  return { db,
    anlegen: vi.fn(async (a) => { const da = [...db.values()].find((x) => x.schluessel === a.p_schluessel); if (da) return { ...da };
      n += 1; const z = { id: `a${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, entwurf: a.p_entwurf, stufe: a.p_stufe, status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; db.set(z.id, z); return { ...z }; }),
    lesen: vi.fn(async (a = {}) => [...db.values()].filter((x) => !a.p_status || a.p_status.includes(x.status)).map((x) => ({ ...x }))),
    ja: async ({ p_id }) => schritt(p_id, ["wartet_ja"], "faellig"),
    nein: async ({ p_id }) => schritt(p_id, ["vorschlag", "wartet_ja", "einspruch_frist"], "abgelehnt"),
    erledigt: async ({ p_id, p_ok, p_ergebnis }) => schritt(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", { ergebnis: p_ergebnis }),
    rueckgaengig: async ({ p_id }) => schritt(p_id, ["ausgefuehrt"], "rueckgaengig"),
    tick: () => { for (const a of db.values()) if (a.status === "einspruch_frist") a.status = "faellig"; } };
}
beforeEach(() => { Object.assign(R, { fotos: {}, store: {}, dok: [], aufrufe: [] }); _bancLaufLeeren(); _bancGestenLeeren(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
afterEach(() => { vi.useRealTimers(); karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("V6.verw.1d · ① gestes et plafonds", () => {
  it("clé AUS : rien chargé, rien lu", async () => {
    karte([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER]); R.fotos = FOTOS;
    expect(await wirkungLaden()).toEqual([]);
    expect(gesteVon("dateien.fotoLoeschen")).toBeNull();
    expect((await vernetzungLauf(server())).gelesen).toBe(0); expect(R.aufrufe).toEqual([]);
  });
  it("15 gestes sur 7 Abläufe, 3 déclencheurs ; plafonds", async () => {
    karte(ALLE); await wirkungLaden();
    expect(VERW_DATEIEN_GESTEN.length).toBe(15);
    expect(new Set(VERW_DATEIEN_GESTEN.map((g) => g.ablauf)).size).toBe(7);
    expect(ausloeserAlle().filter((a) => a.id.startsWith("dateien.")).length).toBe(3);
    const d = (id) => gesteDeckel(gesteVon(id), {});
    expect(Object.fromEntries(VERW_DATEIEN_GESTEN.map((g) => [g.id, d(g.id)]))).toEqual({
      "dateien.lnHochladen": 1, "dateien.rechnungZuordnen": 1, "dateien.lnEntfernen": 1, "dateien.rechnungEntfernen": 1,
      "dateien.tankbelegHochladen": 1, "dateien.tankbelegEntfernen": 3, "dateien.fotoHinzufuegen": 1, "dateien.fotoVerschieben": 1,
      "dateien.fotoLoeschen": 3, "dateien.fotoWiederherstellen": 1, "dateien.statusSetzen": 1, "dateien.statusEntfernen": 1,
      "dateien.lnFreigeben": 2, "dateien.alleFreigeben": 1, "dateien.auFreigeben": 1 });
    expect(gesteGrenzeText(gesteVon("dateien.alleFreigeben"))).toBe("Die Listen (LN, AU, Lohn) rechnet nur die Speicher-Ansicht des offenen Fensters: kein Schreibweg ohne sie: höchstens Stufe 1");   // V6.reprise
    expect(gesteGrenzeText(gesteVon("dateien.fotoLoeschen"))).toBe("Ein Foto ist ein Nachweis: höchstens Stufe 3");
  });
});

describe("V6.verw.1d · ② les déclencheurs", () => {
  it("photo en double : même fichier dans le même Kasten (la plus récente) ; le même fichier dans deux Kästen n'est pas un doublon", async () => {
    R.fotos = FOTOS;
    expect(await finden("dateien.fotoLoeschen")).toEqual([{ schluessel: "dateien.fotoLoeschen:2026-12-07|0:foto-x9", ctx: { kasten: "2026-12-07|0", fotoId: "foto-x9", erstes: "foto-f1" } }]);
  });
  it("Tankbeleg direct en double (même dateiId) ; un Beleg d'une Tankanfrage ou déjà au Papierkorb ne compte pas", async () => {
    R.store["state:fuelreq"] = { belege: [{ id: "B1", dateiId: "d1", createdAt: "2026-12-01" }, { id: "B2", dateiId: "d1", createdAt: "2026-12-02" },
      { id: "B3", dateiId: "d1", createdAt: "2026-12-03", geloescht: true }, { id: "B4", dateiId: "d1", transaktionId: "T1", createdAt: "2026-12-04" }, { id: "B5", dateiId: null }] };
    expect(await finden("dateien.tankbelegEntfernen")).toEqual([{ schluessel: "dateien.tankbelegEntfernen:B2", ctx: { belegId: "B2", erster: "B1" } }]);
  });
  it("semaine LN entièrement geprüft depuis plus de 6 mois (deux formes de semaine) ; une ligne non geprüft retient la semaine", async () => {
    expect([wocheEnde("2026-03-02"), wocheEnde("03.08-09.08.26"), wocheEnde("x")]).toEqual(["2026-03-02", "2026-08-09", null]);
    R.store["state:ln"] = { "2026-03-02|0|2026-03-02": { fileId: "a", st: "geprueft" }, "2026-03-02|1|2026-03-03": { fileId: "b", st: "geprueft" },
      "02.03-08.03.26|0|02.03": { fileId: "c", st: "geprueft" }, "09.03-15.03.26|0|09.03": { fileId: "d", st: "hochgeladen" },
      "2026-11-02|0|2026-11-02": { fileId: "e", st: "geprueft" }, "2026-02-02|0|2026-02-02": { fileId: null, st: "geprueft", freigegeben: true } };
    expect(await finden("dateien.lnFreigeben")).toEqual([
      { schluessel: "dateien.lnFreigeben:2026-03-02", ctx: { woche: "2026-03-02", dateien: 2 } },
      { schluessel: "dateien.lnFreigeben:02.03-08.03.26", ctx: { woche: "02.03-08.03.26", dateien: 1 } }]);
  });
});

describe("V6.verw.1d · ③ le passage complet (niveau 4 du domaine)", () => {
  it("tout attend le Ja (ou reste un Vorschlag) ; Ja → corbeille ; Rückgängig rend la photo", async () => {
    karte(ALLE); autopilot(4); await wirkungLaden();
    R.fotos = FOTOS;
    R.store["state:fuelreq"] = { belege: [{ id: "B1", dateiId: "d1", createdAt: "2026-12-01" }, { id: "B2", dateiId: "d1", createdAt: "2026-12-02" }] };
    R.store["state:ln"] = { "2026-03-02|0|2026-03-02": { fileId: "a", st: "geprueft" } };
    const S = server();
    expect((await vernetzungLauf(S)).ergebnisse).toEqual({ wartet_ja: 2, vorschlag: 1 });
    S.tick(); await faelligeAusfuehren({}, S); expect(R.aufrufe).toEqual([]);
    const von = (g) => [...S.db.values()].find((x) => x.geste === g);
    expect(await jaSagen(von("dateien.fotoLoeschen"), {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(await rueckgaengigMachen(von("dateien.fotoLoeschen"), {}, S)).toMatchObject({ lief: true });
    expect(await jaSagen(von("dateien.tankbelegEntfernen"), {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(R.aufrufe).toEqual([
      ["fotoLoeschen", "2026-12-07|0", "foto-x9", "Doppelt: gleiche Datei wie foto-f1 (Vorschlag des Zwillings)"],
      ["fotoWiederherstellen", "2026-12-07|0", "foto-x9", "Rückgängig: vom Zwilling gelöschtes Foto zurückgeholt"],
      ["tankbelegDirektLoeschen", "B2", "Doppelt: gleiche Datei wie Beleg B1 (Vorschlag des Zwillings)"]]);
  });
});

const DOK = [{ id: "D1", zustand: "zurück erhalten", rueckgabe: { dateiId: "r1" }, version: 1 }, { id: "D2", zustand: "abgelehnt", version: 1 },
  { id: "D3", zustand: "abgelehnt", version: 1 }, { id: "D3b", vorgaenger: "D3", zustand: "Entwurf", version: 2 },
  { id: "D4", zustand: "gesendet", version: 1 }, { id: "D5", zustand: "archiviert", version: 1 }, { id: "D5b", vorgaenger: "D5", zustand: "Entwurf", version: 2 }];
describe("V6.verw.1d · ④ Dokumente", () => {
  it("10 gestes sur 5 Abläufe ; signature et gabarit à 1 ; trois déclencheurs", async () => {
    karte(ALLE); await wirkungLaden();
    expect(VERW_DOKUMENTE_GESTEN.length).toBe(10);
    expect(new Set(VERW_DOKUMENTE_GESTEN.map((g) => g.ablauf)).size).toBe(5);
    expect(Object.fromEntries(VERW_DOKUMENTE_GESTEN.map((g) => [g.id, gesteDeckel(gesteVon(g.id), {})]))).toEqual({
      "dok.ausgeben": 1, "dok.rueckgabe": 1, "dok.unterschrieben": 3, "dok.neueVersion": 3, "dok.archivieren": 3,
      "dok.korrigieren": 1, "dok.freigeben": 1, "dok.unterschreiben": 1, "dok.bauueberwacher": 1, "dok.zurueckAnManager": 1 });
    expect(gesteGrenzeText(gesteVon("dok.unterschreiben"))).toBe("Eine Unterschrift leistet nur ein Mensch: höchstens Stufe 1");
    R.dok = DOK;
    const f = async (id) => VERW_DOKUMENTE_AUSLOESER.find((a) => a.id === id).finden(new Map());
    expect(await f("dok.unterschrieben")).toEqual([{ schluessel: "dok.unterschrieben:D1", ctx: { id: "D1", version: 1 } }]);
    expect(await f("dok.neueVersion")).toEqual([{ schluessel: "dok.neueVersion:D2", ctx: { id: "D2", version: 1 } }]);   // D3 a déjà sa suivante
    expect(await f("dok.archivieren")).toEqual([{ schluessel: "dok.archivieren:D3", ctx: { id: "D3", nachfolger: "D3b" } }]);   // D5 déjà archivé
  });
  it("niveau 4 : tout attend le Ja ; Ja → les portes du magasin ; un refus → fehler", async () => {
    karte(ALLE); autopilot(4); await wirkungLaden();
    R.dok = [...DOK, { id: "verweigert", zustand: "zurück erhalten", rueckgabe: {}, version: 1 }];
    const S = server();
    expect((await vernetzungLauf(S)).ergebnisse).toEqual({ wartet_ja: 4 });
    const von = (g, id) => [...S.db.values()].find((x) => x.geste === g && x.entwurf.id === id);
    expect(await jaSagen(von("dok.unterschrieben", "D1"), {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(await jaSagen(von("dok.neueVersion", "D2"), {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(await jaSagen(von("dok.archivieren", "D3"), {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    await jaSagen(von("dok.unterschrieben", "verweigert"), {}, S);
    expect(von("dok.unterschrieben", "verweigert").status).toBe("fehler");
    expect(R.aufrufe).toEqual([
      ["zustand", "D1", "unterschrieben", "Rückläufer hinterlegt (Vorschlag des Zwillings)"],
      ["versionAnlegen", "D2", "Abgelehnt: neue Fassung (Vorschlag des Zwillings)"],
      ["archivieren", "D3", "Ersetzt durch D3b (Vorschlag des Zwillings)"],
      ["zustand", "verweigert", "unterschrieben", "Rückläufer hinterlegt (Vorschlag des Zwillings)"]]);
  });
});
