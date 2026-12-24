// ============================================================
//  23.12.2026 (Chef : « l'application est devenue très lente … le serveur ne suit pas ») — UN ORDRE DÉJÀ LÀ N'EST PLUS REDEMANDÉ.
//  Mesuré en production : 218 appels zwilling_auftrag_anlegen de suite à chaque passage, 0 créé. Ici :
//   ① tout est connu : UNE lecture, aucun appel anlegen, le même compte rendu qu'hier ; ② seuls les nouveaux sont demandés ;
//   ③ lecture impossible ou serveur sans la fonction : un appel par fait, comme hier ; ④ plus de 1000 clés : par paquets ;
//   ⑤ un Ja en attente dont la version a changé est encore annulé ; ⑥ le premier passage laisse 20 s à l'app.
//  DONNÉES INVENTÉES, aucune base.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, vernetzungLauf, vernetzungLaufAm, wirkungSchalter, ausloeserRegistrieren, _bancLaufLeeren } from "../lauf.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { laufTaktKarte, TAKT_SCHALTER, START_RUHE_MS, _bancTaktLeeren } from "../laufTakt1221.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { JA_VERALTET_SCHALTER } from "../jaVeraltet1220.js";

const ABLAUF = "D4.audit.nkAbschlussTl";
let faelle = [];
const an = () => { const f = (k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")].includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: 3 }); };
const server = (da = [], extra = {}) => { const db = new Map(da.map((z) => [z.schluessel, z])); let n = 0;
  return { db, anlegen: vi.fn(async (a) => { const z = db.get(a.p_schluessel) || { id: `n${++n}`, schluessel: a.p_schluessel, status: "wartet_ja", stufe: a.p_stufe, entwurf: a.p_entwurf }; db.set(z.schluessel, z); return { ...z }; }),
    bekannt: vi.fn(async ({ p_schluessel }) => p_schluessel.filter((k) => db.has(k)).map((k) => ({ ...db.get(k) }))), lesen: vi.fn(async () => []), ja: vi.fn(), nein: vi.fn(async () => ({})), ...extra }; };
const fakt = (i) => ({ schluessel: `probe:${i}`, ctx: { id: String(i) } });
beforeEach(() => { _bancLaufLeeren(); _bancGestenLeeren(); an();
  gesteRegistrieren({ id: "probe.geste", ablauf: ABLAUF, text: "Probe", entwurf: (c) => ({ id: c.id }), ausfuehren: async () => ({}), stufeMax: 3 });
  ausloeserRegistrieren({ id: "probe.ausloeser", domaene: "verw", ablauf: ABLAUF, geste: "probe.geste", finden: async () => faelle }); });
afterEach(() => { vi.useRealTimers(); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); schalterLeserSetzen(null); _bancTaktLeeren(); });

describe("ordres déjà connus (23.12.2026)", () => {
  it("① tout est là : une lecture, aucun appel anlegen", async () => {
    faelle = Array.from({ length: 218 }, (_, i) => fakt(i)); const hier = server(faelle.map((f) => ({ id: f.schluessel, schluessel: f.schluessel, status: "vorschlag", stufe: 2 })), { bekannt: undefined });
    const alt = await vernetzungLauf(hier); expect(hier.anlegen).toHaveBeenCalledTimes(218);
    const S = server([...hier.db.values()]), r = await vernetzungLauf(S);
    expect(S.bekannt).toHaveBeenCalledTimes(1); expect(S.anlegen).not.toHaveBeenCalled(); expect(r.neu).toBeUndefined();
    expect({ ...r }).toEqual({ gelesen: alt.gelesen, faelle: 218, ergebnisse: alt.ergebnisse, fehler: 0 }); expect(vernetzungLaufAm()).toBeGreaterThan(0);
  });
  it("② seuls les nouveaux sont demandés, une fois ; au passage suivant plus rien", async () => {
    faelle = [1, 2, 3, 4].map(fakt); const S = server([{ id: "a", schluessel: "probe:1", status: "wartet_ja", stufe: 3, entwurf: { id: "1" } }, { id: "b", schluessel: "probe:2", status: "ausgefuehrt", stufe: 3 }]);
    expect((await vernetzungLauf(S)).neu).toBe(2); expect(S.anlegen.mock.calls.map((c) => c[0].p_schluessel)).toEqual(["probe:3", "probe:4"]);
    expect((await vernetzungLauf(S)).neu).toBeUndefined(); expect(S.anlegen).toHaveBeenCalledTimes(2);
  });
  it("③ lecture refusée, muette ou illisible : comme hier, un appel par fait", async () => {
    faelle = [1, 2, 3].map(fakt);
    for (const bekannt of [async () => ({ fehler: true, code: "PGRST202" }), async () => null, async () => "x"]) { const S = server([], { bekannt }); await vernetzungLauf(S); expect(S.anlegen).toHaveBeenCalledTimes(3); }
  });
  it("④ plus de 1000 clés : par paquets de 1000 ; un seul fait : vérifié aussi", async () => {
    faelle = Array.from({ length: 2100 }, (_, i) => fakt(i)); const S = server(faelle.map((f) => ({ id: f.schluessel, schluessel: f.schluessel, status: "vorschlag", stufe: 2 }))); await vernetzungLauf(S);
    expect(S.bekannt.mock.calls.map((c) => c[0].p_schluessel.length)).toEqual([1000, 1000, 100]); expect(S.anlegen).not.toHaveBeenCalled();
    faelle = [fakt(1)]; const E = server(); await vernetzungLauf(E); expect(E.bekannt).toHaveBeenCalledTimes(1); expect(E.anlegen).toHaveBeenCalledTimes(1);   // 24.12 : un seul fait se vérifie aussi, sinon son ordre était redemandé à chaque passage
  });
  it("⑤ un Ja en attente dont le brouillon a changé tombe encore, sans appel anlegen", async () => {
    schalterLeserSetzen(() => ({ [JA_VERALTET_SCHALTER]: "an" })); faelle = [1, 2].map(fakt);
    const S = server([{ id: "a", schluessel: "probe:1", status: "wartet_ja", stufe: 3, entwurf: { id: "alt" } }, { id: "b", schluessel: "probe:2", status: "wartet_ja", stufe: 3, entwurf: { id: "2" } }], { jaEntwerten: vi.fn(async () => ({ ja_ungueltig: true })) });
    await vernetzungLauf(S); expect(S.anlegen).not.toHaveBeenCalled(); expect(S.jaEntwerten.mock.calls.map((c) => c[0].p_id)).toEqual(["a"]);
  });
  it("⑥ au démarrage le passage attend 20 s, ensuite plus jamais ; un passage donné (banc, Mein Zwilling) n'attend pas", async () => {
    vi.useFakeTimers(); const lauf = vi.fn(async () => ({})), laden = async () => [{ wirkungLaden: async () => [], vernetzungLauf: lauf }, {}], karte = { [TAKT_SCHALTER]: "an" };
    laufTaktKarte(karte, { umgebung: {}, jetzt: 1e12, laden, ruhe: START_RUHE_MS }); await vi.advanceTimersByTimeAsync(START_RUHE_MS - 1); expect(lauf).not.toHaveBeenCalled(); await vi.advanceTimersByTimeAsync(2); expect(lauf).toHaveBeenCalledTimes(1);
    laufTaktKarte(karte, { umgebung: {}, jetzt: 1e12 + 4e5, laden }); await vi.advanceTimersByTimeAsync(1); expect(lauf).toHaveBeenCalledTimes(2);
  });
});
