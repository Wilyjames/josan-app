// ============================================================
//  24.12.2026 (A4) — UNE LECTURE TOMBÉE N'EST PAS UN FAIT.
//  Mesuré dans l'app montée, monde inventé : la lecture de state:verwaltung tombe, on ouvre des pages, et 24 ordres « Funktion fehlt » partent
//  pour des gens dont la fonction est connue. Ce qu'un déclencheur trouve pendant qu'une lecture tombe n'est plus demandé.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, vernetzungLauf, wirkungSchalter, ausloeserRegistrieren, _bancLaufLeeren } from "../lauf.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { lesungGefallenMerken } from "../../lesungGefallen.js";
import { _stempelZuruecksetzen } from "../../../modules/zwillingRegler/laden.js";

const ABLAUF = "D4.audit.nkAbschlussTl", NETZ = { fehler: true, code: "" };   // ce que rend la porte (ausfuehren.js#rpc) quand le fetch échoue
let FAELLE = []; const MACHEN = (n) => Array.from({ length: n }, (_, i) => i + 1).map((i) => ({ schluessel: `probe:${i}`, ctx: { id: String(i) } }));
let angelegt;
/** `stoerung(n)` pour la n-ième demande : null (passe), "hin" (jamais arrivée), "zurueck" (faite, réponse perdue). */
const server = (db, stoerung = () => null) => { let n = 0;
  return { bekannt: vi.fn(async ({ p_schluessel }) => p_schluessel.filter((k) => db.has(k)).map((k) => ({ ...db.get(k) }))),
    anlegen: vi.fn(async (a) => { const s = stoerung(++n); if (s === "hin") return NETZ;
      if (!db.has(a.p_schluessel)) { angelegt.push(a.p_schluessel); db.set(a.p_schluessel, { id: a.p_schluessel, schluessel: a.p_schluessel, status: "wartet_ja", stufe: a.p_stufe, entwurf: a.p_entwurf }); }
      return s === "zurueck" ? NETZ : { ...db.get(a.p_schluessel) }; }),
    lesen: vi.fn(async () => []) }; };
const alle = MACHEN(5).map((f) => f.schluessel), gefragt = (S) => S.anlegen.mock.calls.map((c) => c[0].p_schluessel);

beforeEach(() => { FAELLE = MACHEN(5); angelegt = []; _bancLaufLeeren(); _bancGestenLeeren(); _stempelZuruecksetzen();
  const f = (k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")].includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f);
  autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: 3 });
  gesteRegistrieren({ id: "probe.geste", ablauf: ABLAUF, text: "Probe", entwurf: (c) => ({ id: c.id }), ausfuehren: async () => ({}), stufeMax: 3 });
  ausloeserRegistrieren({ id: "probe.ausloeser", domaene: "verw", ablauf: ABLAUF, geste: "probe.geste", finden: async () => FAELLE }); });
afterEach(() => { vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

const fallen = () => lesungGefallenMerken();   // ce que fait leseFehlerMelden à chaque lecture tombée
const reg = (id, finden) => ausloeserRegistrieren({ id, domaene: "verw", ablauf: ABLAUF, geste: "probe.geste", finden });

describe("une lecture tombe pendant que l'on cherche les faits", () => {
  it("rien n'est demandé ; relue au passage suivant, le vrai fait part", async () => {
    _bancLaufLeeren(); let kaputt = true;
    reg("a", async () => { if (kaputt) { fallen(); return MACHEN(5); } return MACHEN(1); });
    const S = server(new Map()), r = await vernetzungLauf(S);
    expect(S.anlegen).not.toHaveBeenCalled(); expect(r.ungelesen).toBe(1); expect(r.faelle).toBe(0);
    kaputt = false; const r2 = await vernetzungLauf(S);
    expect(gefragt(S)).toEqual(["probe:1"]); expect(r2.ungelesen).toBeUndefined();
  });
  it("les autres déclencheurs partent ; la valeur vide gardée en mémoire ne sert à personne", async () => {
    _bancLaufLeeren(); const lies = (cache, k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
    const verw = async () => { fallen(); return {}; }; let gelesen = 0;
    reg("a", async (c) => { await lies(c, "stamm", async () => { gelesen += 1; return 1; }); await lies(c, "verwaltung", verw); return MACHEN(5); });
    reg("b", async (c) => { await lies(c, "verwaltung", verw); return MACHEN(4); });
    reg("c", async (c) => { await lies(c, "stamm", async () => { gelesen += 1; return 1; }); return [{ schluessel: "gut:1", ctx: { id: "1" } }]; });
    const S = server(new Map()), r = await vernetzungLauf(S);
    expect(gefragt(S)).toEqual(["gut:1"]); expect(r.ungelesen).toBe(2); expect(gelesen).toBe(2);
  });
  it("aucune lecture tombée : comme avant", async () => {
    const S = server(new Map()), r = await vernetzungLauf(S);
    expect(gefragt(S)).toEqual(alle); expect(Object.keys(r).sort()).toEqual(["ergebnisse", "faelle", "fehler", "gelesen", "neu"]);
  });
});
