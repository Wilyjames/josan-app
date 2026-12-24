// MA-2 · 24.12.2026 — zwei Personen mit gleichem Namen : die Antwort der einen (WhatsApp, Telefon, « Ganze Woche ») bestätigt
// nicht die Schichten der anderen. Schalter der Produktion : ma:homonym_kein_namensrueckfall. Erfundene Welt.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
vi.mock("../../notifications/repository.js", async (orig) => { const e = await orig(); return { ...e, notificationsRepository: { ...e.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {}, list: async () => [] } }; });
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { rueckRepository, CONF2_KEY, RUECK_KEY } from "../repository.js";
import { neueRueckmeldung, gedeckteEinsaetze } from "../rueck.js";
import { wochenStatus } from "../logic.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { rueckmeldungenVon } from "../../verwaltung/bestaetigungenAkte.js";

const N = "Kim Muster", TAG = "KW02-2027", an = (ja) => _readFromFuerBank(ja ? { "ma:homonym_kein_namensrueckfall": "an" } : {});
const kasten = (ort, tage, maId) => ({ titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? ort : "")), days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { uhrzeit: "07:00-15:00", auftraggeber: "X" } : {})),
  pers: [{ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: N, funktion: "Sakra", ...(maId ? { maId } : {}) }])) }] });
const woche = () => ({ tag: TAG, monday: new Date(2027, 0, 11), blocks: [kasten("Nord", [1, 2], "k1"), kasten("Sued", [1, 3], "k2")] });
const rueck = (maId, extra = {}) => neueRueckmeldung({ tag: TAG, name: N, maId, umfang: "woche", antwort: "bestaetigt", quelle: "telefon", erfasstVon: "Dispo", jetzt: new Date("2027-01-08T10:00:00Z"), ...extra });
const stand = async () => { const w = woche(), m = wochenStatus(w, {}, await sGet(CONF2_KEY, {})); return weekEinsaetze(w).map((e) => `${e.maId || "-"}:${e.tag}:${(m.get(e.id) || {}).st || "offen"}`).sort(); };
const antwort = async (r) => { await rueckRepository.erfassen(r, { week: woche() }); return rueckRepository.validieren({ id: r.id, week: woche(), entschiedenVon: "Dispo", maId: r.maId }); };

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-08T12:00:00Z") }); setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; an(true); });
afterEach(() => { vi.useRealTimers(); an(false); setDemo(false); });

describe("Rückmeldung je Person", () => {
  it("« Ganze Woche » der einen lässt die andere offen", async () => {
    const res = await antwort(rueck("k2")); expect(res.angewendet).toHaveLength(2);
    expect(await stand()).toEqual(["k1:1:offen", "k1:2:offen", "k2:1:bestaetigt", "k2:3:bestaetigt"]);
  });
  it("beide antworten verschieden : jede behält ihre Antwort", async () => {
    await antwort(rueck("k1")); await antwort(rueck("k2", { antwort: "abgelehnt", grund: "krank" }));
    expect(await stand()).toEqual(["k1:1:bestaetigt", "k1:2:bestaetigt", "k2:1:abgelehnt", "k2:3:abgelehnt"]);
  });
  it("Zurücknehmen trifft nur die eigene Antwort", async () => {
    await antwort(rueck("k1")); const r = rueck("k2"); await antwort(r);
    await rueckRepository.zuruecknehmen({ id: r.id, week: woche(), entschiedenVon: "Dispo", grund: "Irrtum" });
    expect(await stand()).toEqual(["k1:1:bestaetigt", "k1:2:bestaetigt", "k2:1:offen", "k2:3:offen"]);
  });
  it("ohne Nummer, oder Schalter aus : der Name, wie bisher", () => {
    expect(gedeckteEinsaetze(woche(), rueck(undefined))).toHaveLength(4); an(false); expect(gedeckteEinsaetze(woche(), rueck("k2"))).toHaveLength(4);
    expect("maId" in rueck(undefined)).toBe(false);
  });
  it("die Personalakte zeigt nur die eigenen Rückmeldungen ; eine alte ohne Nummer bei beiden", async () => {
    await sSet(RUECK_KEY, [rueck("k1"), rueck("k2"), rueck(undefined)]); const l = await sGet(RUECK_KEY, []);
    expect(rueckmeldungenVon(l, N, "k1").map((r) => r.maId)).toEqual(["k1", undefined]); expect(rueckmeldungenVon(l, N)).toHaveLength(3);
  });
});
