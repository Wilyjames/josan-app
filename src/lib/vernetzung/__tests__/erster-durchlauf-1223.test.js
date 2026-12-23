// ============================================================
//  23.12.2026 (défaut trouvé par Z1) — LE PREMIER PASSAGE PART À L'OUVERTURE.
//  L'app telle qu'elle démarre, horloge avancée : la carte des clés à 1 s, le compte à 2,5 s, les droits à 4 s, puis une carte
//  toutes les 5 min. Vraie oreille (leser.js → leserRpc.js), vrais exécuteurs ; seul le serveur est une doublure.
//  Avant : 0 ordre en 30 s, le premier après plus de 5 min. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const S = vi.hoisted(() => ({ rpc: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => S.rpc(...a) } }));
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { AUSFUEHRER_SCHALTER, vernetzungKarteGekommen, vernetzungLeserKarteSetzen } from "../leser.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { akteurLeserSetzen } from "../../akteurKarte.js";
import { setRechteZeilen } from "../../rechteSpeicher.js";
import { AUFTRAG_BUERO_SCHALTER } from "../bueroTor1222.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { faelligeAusfuehren } from "../ausfuehren.js";
import { _bancLaufLeeren } from "../lauf.js";
import { TAKT_SCHALTER, TAKT_MS, taktFaellig, _bancTaktLeeren } from "../laufTakt1221.js";
import "../leserRpc.js";

const KARTE = { [TAKT_SCHALTER]: "an", [AUFTRAG_BUERO_SCHALTER]: "an", [VERNETZUNG_SCHALTER]: "an", [AUSFUEHRER_SCHALTER]: "an" };
let start, akteur, ordres, lesungen, getan, gleichzeitig, hoechstens, uhren, dauer;
const sek = () => (Date.now() - start) / 1000;
const lesen = () => lesungen.length;
/** L'app s'ouvre ; `konto`, `rechte` : la seconde où ils sont connus (null : jamais). */
function oeffnen({ konto = 2.5, rechte = 4, wer = { drole: "einsatzleiter" }, karte = KARTE } = {}) {
  const bei = (s, f) => { if (s != null) uhren.push(setTimeout(f, s * 1000)); };
  bei(1, () => { schalterLeserSetzen(() => karte); vernetzungKarteGekommen(karte); uhren.push(setInterval(() => vernetzungKarteGekommen(karte), 300000)); });
  bei(konto, () => { akteur = wer; }); bei(rechte, () => setRechteZeilen([{ rolle: "administrator", permission: "ansicht.plan" }]));
}
const bis = async (s) => { await vi.advanceTimersByTimeAsync(Math.max(0, s * 1000 - (Date.now() - start))); };
beforeEach(async () => {
  vi.useFakeTimers(); vi.setSystemTime(1.8e12); start = Date.now(); akteur = null; lesungen = []; getan = []; gleichzeitig = 0; hoechstens = 0; uhren = []; dauer = 0;
  vi.stubGlobal("window", { document: { hidden: false } });
  _bancTaktLeeren(); _bancLaufLeeren(); _bancGestenLeeren(); vernetzungLeserKarteSetzen(null); setRechteZeilen(null); akteurLeserSetzen(() => akteur); schalterLeserSetzen(null);
  gesteRegistrieren({ id: "probe.geste", ablauf: "D4.audit.nkAbschlussTl", text: "Probe", entwurf: (c) => c, stufeMax: 4,
    ausfuehren: async (e) => { gleichzeitig += 1; hoechstens = Math.max(hoechstens, gleichzeitig); if (dauer) await new Promise((r) => { setTimeout(r, dauer); }); getan.push({ id: e.id, s: sek() }); gleichzeitig -= 1; return {}; } });
  ordres = Array.from({ length: 12 }, (_, i) => ({ id: `o${i}`, geste: "probe.geste", status: "faellig", stufe: 4, entwurf: { id: `o${i}` } }));
  S.rpc = vi.fn(async (n, a) => {
    if (n === "zwilling_auftraege_lesen") { lesungen.push(sek()); return { data: ordres.filter((o) => (a.p_status || []).includes(o.status)).map((o) => ({ ...o })), error: null }; }
    if (n === "zwilling_auftrag_erledigt") { const o = ordres.find((x) => x.id === a.p_id); o.status = a.p_ok ? "ausgefuehrt" : "fehler"; return { data: { ...o }, error: null }; }
    return { data: [], error: null };
  });
});
afterEach(() => { for (const u of uhren) { clearTimeout(u); clearInterval(u); } _bancTaktLeeren(); schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("le premier passage des ordres échus", () => {
  it("les 12 ordres échus sont faits dans les 30 premières secondes, dès que compte et droits sont lus", async () => {
    oeffnen(); await bis(3.9); expect(getan).toHaveLength(0);
    await bis(30); expect(getan).toHaveLength(12); expect(getan[0].s).toBeLessThanOrEqual(4.5); expect(new Set(getan.map((g) => g.id)).size).toBe(12);
  });
  it("les droits n'arrivent pas : le passage part quand même, avant 10 s", async () => {
    oeffnen({ rechte: null }); await bis(10); expect(getan).toHaveLength(12);
  });
  it("puis la cadence normale : un passage par 5 min, même si la carte arrive un instant trop tôt", async () => {
    oeffnen(); await bis(30); expect(lesen()).toBe(1);
    ordres.push({ id: "spaet", geste: "probe.geste", status: "faellig", stufe: 4, entwurf: { id: "spaet" } });
    await bis(299); expect(getan).toHaveLength(12); await bis(302); expect(getan).toHaveLength(13); expect(lesen()).toBe(2);
    await bis(1 + 4 * 300 + 1); expect(lesen()).toBe(5);
    expect(taktFaellig(KARTE, 1e12 + TAKT_MS - 400, 1e12)).toBe(true); expect(taktFaellig(KARTE, 1e12 + TAKT_MS / 2, 1e12)).toBe(false);
  });
  it("rien d'échu : une seule lecture par passage, comme avant ; aucune pendant l'attente du compte", async () => {
    ordres = []; oeffnen({ konto: 20 }); await bis(19); expect(S.rpc).not.toHaveBeenCalled();
    await bis(60); expect(lesen()).toBe(1); expect(getan).toHaveLength(0);
  });
  it("jamais deux à la fois : « Mein Zwilling » ouvert pendant le passage ne refait rien", async () => {
    dauer = 1000; oeffnen(); await bis(6); expect(gleichzeitig).toBe(1);
    const zweiter = faelligeAusfuehren({}); await bis(60); await zweiter;
    expect(hoechstens).toBe(1); expect(getan).toHaveLength(12); expect(lesen()).toBe(1);
  });
  it("onglet caché à l'ouverture : le passage part quand on le regarde, pas à la carte suivante", async () => {
    window.document.hidden = true; oeffnen(); await bis(90); expect(S.rpc).not.toHaveBeenCalled();
    window.document.hidden = false; await bis(100); expect(getan).toHaveLength(12);
  });
  it("Mitarbeiter, ou clé éteinte : rien ne part, jamais", async () => {
    oeffnen({ wer: { drole: "mitarbeiter", rolle: "mitarbeiter" } }); await bis(700); expect(S.rpc).not.toHaveBeenCalled();
    for (const u of uhren) { clearTimeout(u); clearInterval(u); } _bancTaktLeeren(); start = Date.now();
    oeffnen({ karte: { ...KARTE, [TAKT_SCHALTER]: "aus" } }); await bis(700); expect(S.rpc).not.toHaveBeenCalled();
  });
});
