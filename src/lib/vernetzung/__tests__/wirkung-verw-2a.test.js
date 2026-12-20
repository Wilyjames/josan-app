// ============================================================
//  VERNETZUNG V6.verw.2a (17.12.2026) — le registre du Datencenter (wirkung/verwRegister.js + registerNachfuehrung.js) :
//   ① l'écouteur d'inscription : clés AUS ou niveau jamais réglé → inscription seule, comme avant ; niveau réglé 3 → semis à
//      blanc, la pièce attend, le Zwilling demande, le Ja inscrit par le même chemin ; niveau 1 → aucune proposition de Zeiger
//   ② 9 gestes (7 Abläufe), 3 déclencheurs ; plafonds ; proposition confirmée seulement avec deux indices indépendants ;
//      demande partie et Stand « neu » → in Bearbeitung (Rückgängig : neu)
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ saen: [], vorschlaege: 0, neu: 2, zeiger: [], meldungen: [], status: {}, aufrufe: [] }));
vi.mock("../../../modules/datencenter/registerSaat.js", () => ({ registerSaen: vi.fn(async (a) => { R.saen.push(a.dry); return { gelesenAm: "2026-12-17T09:00:00Z", dokumente: { neu: R.neu }, zeiger: {}, fehler: [], vollstaendig: true }; }) }));
vi.mock("../../../modules/datencenter/vorschlagLauf.js", () => ({ vorschlaegeErzeugen: vi.fn(async () => { R.vorschlaege += 1; return { gesetzt: 1, schon: 0, abgelehnt: [] }; }) }));
vi.mock("../../../modules/datencenter/registerRepository.js", () => ({ registerRepository: {
  zeiger: async () => R.zeiger,
  vorschlagBestaetigen: async (id) => { R.aufrufe.push(["vorschlagBestaetigen", id]); return { id }; },
  zeigerSchliessen: async (id, o) => { R.aufrufe.push(["zeigerSchliessen", id, o.grund]); return { id }; } } }));
vi.mock("../../../modules/datencenter/repository.js", () => ({ datencenterRepository: {
  quellen: async () => null,
  bearbStatusSetzen: async (id, st, a, d, notiz) => { R.aufrufe.push(["bearbStatusSetzen", id, st, notiz]); return { ok: true }; } } }));
vi.mock("../../../modules/dateien/repository.js", () => ({ dateienRepository: {
  fotosList: async () => ({}), statusList: async () => R.status,
  wiederherstellen: async (id) => { R.aufrufe.push(["wiederherstellen", id]); return { ok: true }; } } }));
vi.mock("../../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: async () => R.meldungen } }));
vi.mock("../../../data/repositories/auditMappe.js", () => ({ auditMappeRepository: { liste: async () => [] } }));
vi.mock("../../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: { leitstand: async () => ({ anfragen: [] }) } }));
vi.mock("../../../modules/audit/nachfassenRepository.js", () => ({ nachfassenRepository: { regardJe: async () => ({}) }, nachfassGlockeLaeuten: async () => false }));
vi.mock("../../../modules/arbeitsunfall/repository.js", () => ({ arbeitsunfallRepository: { eigene: async () => [], verbandbuch: async () => [] } }));
vi.mock("../../dokument/ablage.js", () => ({ dokumentAblage: { liste: async () => [] } }));
vi.mock("../../../modules/datencenter/zurueckRepository.js", () => ({ reportLesen: async () => ({ report: {} }) }));
vi.mock("../../audit/nichtkonformitaeten.js", async (orig) => ({ ...(await orig()), nichtkonformitaetenRepository: { liste: async () => [] } }));
import { MEM, setDemo, sSet } from "../../storage.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungLaden, vernetzungLauf, wirkungSchalter, ausloeserAlle, automatikStufe, _bancLaufLeeren } from "../lauf.js";
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { jaSagen, rueckgaengigMachen } from "../ausfuehren.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { registerNachfuehrerStarten, nachfuehrungsBericht, nachfuehrungWartend } from "../../../modules/datencenter/registerNachfuehrung.js";
import { VERW_REGISTER_GESTEN, VERW_REGISTER_AUSLOESER } from "../wirkung/verwRegister.js";

const AN = { [VERNETZUNG_SCHALTER]: "an", [AUSFUEHRER_SCHALTER]: "an", [wirkungSchalter("verw")]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
const autopilot = (n) => { autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen(n == null ? null : { verw: n }); };
const ABLAUF = "D4.datencenter.registerNachfuehrung";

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
let stop = null;
beforeEach(() => { Object.assign(R, { saen: [], vorschlaege: 0, neu: 2, zeiger: [], meldungen: [], status: {}, aufrufe: [] }); setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); _bancLaufLeeren(); _bancGestenLeeren(); });
afterEach(() => { if (stop) stop(); stop = null; karte({}); schalterLeserSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });
const schreiben = async () => { await sSet("state:fuelreq", []); await vi.waitFor(() => expect(nachfuehrungsBericht("tankbelege")).toBeTruthy(), { timeout: 4000, interval: 20 }); await new Promise((r) => setTimeout(r, 30)); };

describe("V6.verw.2a · ① l'écouteur d'inscription lit le niveau réglé", () => {
  it("clés AUS : inscription seule et propositions, comme avant ; automatikStufe → null", async () => {
    karte({}); autopilot(1);
    expect(automatikStufe({ ablauf: ABLAUF })).toBeNull();
    stop = registerNachfuehrerStarten({ warteMs: 0 });
    await schreiben();
    expect(R.saen).toEqual([false]); expect(R.vorschlaege).toBe(1); expect(nachfuehrungWartend()).toEqual([]);
  });
  it("clés AN, niveau jamais réglé (Standard) : comme avant", async () => {
    karte(AN); autopilot(null);
    expect(automatikStufe({ ablauf: ABLAUF })).toBeNull();
    stop = registerNachfuehrerStarten({ warteMs: 0 });
    await schreiben();
    expect(R.saen).toEqual([false]); expect(R.vorschlaege).toBe(1);
  });
  it("clés AN, niveau 3 : semis à blanc, la pièce attend ; le Zwilling demande ; le Ja inscrit par le même chemin", async () => {
    karte(AN); autopilot(3);
    expect(automatikStufe({ ablauf: ABLAUF })).toBe(3);
    stop = registerNachfuehrerStarten({ warteMs: 0 });
    await schreiben();
    expect(R.saen).toEqual([true]); expect(R.vorschlaege).toBe(0);
    expect(nachfuehrungWartend()).toEqual([{ domaene: "tankbelege", neu: 2, stufe: 3 }]);
    expect(nachfuehrungsBericht("tankbelege")).toMatchObject({ wartet: true, stufe: 3 });
    await wirkungLaden();
    const S = server();
    expect((await vernetzungLauf(S)).ergebnisse).toEqual({ wartet_ja: 1 });
    const a = [...S.db.values()].find((x) => x.geste === "dc.registerNachfuehren");
    expect(a.entwurf).toEqual({ domaene: "tankbelege", neu: 2 });
    expect(await jaSagen(a, {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect(R.saen).toEqual([true, false]); expect(R.vorschlaege).toBe(1); expect(nachfuehrungWartend()).toEqual([]);
  });
  it("clés AN, niveau 4 : inscription seule ; niveau 1 : la pièce attend, aucune proposition ne part", async () => {
    karte(AN); autopilot(4);
    stop = registerNachfuehrerStarten({ warteMs: 0 });
    await schreiben();
    expect(R.saen).toEqual([false]); expect(R.vorschlaege).toBe(1);
    stop(); stop = null; R.saen = []; R.vorschlaege = 0; Object.keys(MEM).forEach((k) => delete MEM[k]);
    autopilot(1);
    stop = registerNachfuehrerStarten({ warteMs: 0 });
    await schreiben();
    expect(R.saen).toEqual([true]); expect(R.vorschlaege).toBe(0);
  });
});

describe("V6.verw.2a · ② gestes, plafonds, déclencheurs", () => {
  it("9 gestes sur 7 Abläufe, 3 déclencheurs ; plafonds", async () => {
    karte(AN); await wirkungLaden();
    expect(VERW_REGISTER_GESTEN.length).toBe(9);
    expect(new Set(VERW_REGISTER_GESTEN.map((g) => g.ablauf)).size).toBe(7);
    expect(ausloeserAlle().filter((a) => VERW_REGISTER_AUSLOESER.some((b) => b.id === a.id)).length).toBe(3);
    expect(Object.fromEntries(VERW_REGISTER_GESTEN.map((g) => [g.id, gesteDeckel(gesteVon(g.id), {})]))).toEqual({
      "dc.registerNachfuehren": 3, "dc.vorschlaegeAuto": 2, "dc.vorschlagBestaetigen": 4, "dc.vorschlaegeSuchen": 1, "dc.zielZuordnen": 1,
      "dc.zeigerWiederOeffnen": 1, "dc.unterlageAnfordern": 1, "dc.pruefungSpeichern": 4, "dc.nachweisPaket": 1 });
  });
  it("proposition confirmée seulement avec deux indices indépendants ; Rückgängig la referme", async () => {
    R.zeiger = [{ id: "z1", herkunft: "vorschlag", bestaetigt: false, indizien: [{ art: "name" }, { art: "einsatz" }] },
      { id: "z2", herkunft: "vorschlag", bestaetigt: false, indizien: [{ art: "name" }, { art: "name" }] },
      { id: "z3", herkunft: "hand", bestaetigt: true, indizien: [{ art: "name" }, { art: "einsatz" }] },
      { id: "z4", herkunft: "vorschlag", bestaetigt: false, geschlossenAm: "x", indizien: [{ art: "a" }, { art: "b" }] }];
    const f = await VERW_REGISTER_AUSLOESER.find((a) => a.id === "dc.vorschlagBestaetigen").finden(new Map());
    expect(f).toEqual([{ schluessel: "dc.vorschlagBestaetigen:z1", ctx: { zeiger: "z1", hinweise: 2 } }]);
    karte(AN); autopilot(4); await wirkungLaden();
    const S = server();
    R.meldungen = [{ id: "unterlage-angefordert:dok-7" }, { id: "unterlage-angefordert:dok-8" }, { id: "anderes:1" }];
    R.status = { "dok-8": { status: "in_bearbeitung" } };
    //  + la pièce laissée en attente par ① (niveau 1) : à 4 maintenant, mais l'inscription demandée reste plafonnée à 3 (Ja)
    expect((await vernetzungLauf(S)).ergebnisse).toEqual({ einspruch_frist: 2, wartet_ja: 1 });
    S.tick();
    const { faelligeAusfuehren } = await import("../ausfuehren.js");
    expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 2 });
    for (const a of [...S.db.values()].filter((x) => x.status === "ausgefuehrt")) expect(await rueckgaengigMachen(a, {}, S)).toMatchObject({ lief: true });
    expect(R.aufrufe).toEqual([
      ["vorschlagBestaetigen", "z1"], ["bearbStatusSetzen", "dok-7", "in_bearbeitung", "Unterlage angefordert (Vorschlag des Zwillings)"],
      ["zeigerSchliessen", "z1", "Rückgängig: vom Zwilling bestätigter Vorschlag zurückgenommen"], ["wiederherstellen", "dok-7"]]);
  });
});
