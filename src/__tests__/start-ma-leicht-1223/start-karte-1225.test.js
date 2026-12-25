// MA-TELEFON · 25.12.2026 — perf:ma_start_karte_1225 : la Schicht du jour sur l'image de démarrage, jamais celle d'un autre compte, jamais devinée.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { START_KARTE_SCHALTER, nurMitarbeiter, startKarteAn, startKarteWorte, startKarteZeigen } from "../../ma/startKarte1225.js";
import { GEMERKTE_SCHALTER } from "../../data/backendFlag.js";

const JETZT = new Date(2026, 11, 25, 6, 10), MA = { role: "mitarbeiter", mitarbeiter_id: "m1", aktiv: true, droles: [] };
const AN = { "ma:heute_block_1219": "an", "perf:ma_heute_sofort_1223": "an", [START_KARTE_SCHALTER]: "an" };
let platte;
const karte = (o = {}) => ({ v: 1, konto: "k1", tag: "2026-12-25", heute: { ort: "Musterstadt Gbf", zeit: "07:00-15:00" }, naechste: { tag: "2026-12-28", ort: "Musterstadt Gbf", zeit: "07:00-15:00" }, ...o });
const lege = (an, k) => { platte.set("v2:schalter_gemerkt", JSON.stringify(an)); if (k) platte.set("josan:ma:heute", JSON.stringify(k)); };
/** Une page sans navigateur : l'image de démarrage attend `takte` tours, puis l'app a écrit. */
function seite(takte = 3) {
  const gelegt = []; const el = (art) => ({ art, kinder: [], hidden: false, setAttribute() {}, appendChild(k) { this.kinder.push(k); }, remove() { this.weg = true; } });
  const doc = { n: takte, createElement: el, body: { appendChild: (e) => gelegt.push(e) }, querySelector: (q) => (q.startsWith(".boot") ? (doc.n > 0 ? {} : null) : doc.n > 0 ? null : {}) };
  return { doc, gelegt, warten: async () => { doc.n -= 1; }, text: () => gelegt.map((e) => e.kinder.filter((k) => k.art !== "style").map((k) => k.textContent).join(" | ")).join() };
}
beforeEach(() => { platte = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => (platte.has(k) ? platte.get(k) : null), setItem: (k, v) => platte.set(k, String(v)), removeItem: (k) => platte.delete(k) }); });
afterEach(() => vi.unstubAllGlobals());

describe("die Schicht des Tages auf dem Startbild", () => {
  it("die Karte dieses Kontos für heute steht da, bis die App geschrieben hat, und geht dann", async () => {
    lege(AN, karte()); const s = seite(), lesenServer = vi.fn(); expect(await startKarteZeigen({ konto: "k1", profil: MA, jetzt: JETZT, ...s, lesenServer })).toBe(true);
    expect(s.text()).toBe("Heute | 07:00 – 15:00 | Musterstadt Gbf | Danach Mo., 28.12. · 07:00 – 15:00 · Musterstadt Gbf"); expect(s.gelegt[0].weg).toBe(true); expect(lesenServer).not.toHaveBeenCalled();
  });
  it("woher sie kommt, steht dabei: die Uhrzeit der letzten Lesung dieses Kontos ; der Satz darüber schweigt solange", async () => {
    for (const [konto, soll] of [["m1", " | Zuletzt gelesen 05:12"], ["m2", ""]]) { lege(AN, karte()); platte.set("josan:ma:letzter_plan", JSON.stringify({ v: 1, konto, am: new Date(2026, 11, 25, 5, 12).toISOString(), zeilen: [] })); const s = seite(); await startKarteZeigen({ konto: "k1", profil: MA, jetzt: JETZT, ...s });
      expect(s.text()).toBe("Heute | 07:00 – 15:00 | Musterstadt Gbf | Danach Mo., 28.12. · 07:00 – 15:00 · Musterstadt Gbf" + soll); expect(s.gelegt[0].kinder[0].textContent).toContain('[data-anker="start.letzter-plan"]{display:none}'); }
  });
  it("Karte von gestern oder von einem anderen Konto: der Server wird gefragt, die alte nie gezeigt", async () => {
    for (const k of [karte({ tag: "2026-12-24" }), karte({ konto: "k2" })]) { lege(AN, k); const s = seite(), lesenServer = vi.fn(async () => ({ heute: { ort: "Testdorf BÜ", zeit: "06:00-14:00" }, naechste: null }));
      await startKarteZeigen({ konto: "k1", profil: MA, jetzt: JETZT, ...s, lesenServer }); expect(lesenServer).toHaveBeenCalledWith({ konto: "k1", maId: "m1", jetzt: JETZT }); expect(s.text()).toBe("Heute | 06:00 – 14:00 | Testdorf BÜ"); }
  });
  it("nichts gelesen: nichts gezeigt ; die App war schneller als der Server: nichts gezeigt", async () => {
    lege(AN); let s = seite(); expect(await startKarteZeigen({ konto: "k1", profil: MA, jetzt: JETZT, ...s, lesenServer: async () => { throw new Error("Netz"); } })).toBe(false); expect(s.gelegt).toEqual([]);
    s = seite(1); expect(await startKarteZeigen({ konto: "k1", profil: MA, jetzt: JETZT, ...s, lesenServer: async () => { s.doc.n = 0; return karte(); } })).toBe(false); expect(s.gelegt).toEqual([]);
  });
  it("Schalter aus, Büro, zweite Rolle, gesperrtes Konto: nichts", async () => {
    lege({ ...AN, [START_KARTE_SCHALTER]: undefined }, karte()); expect(startKarteAn()).toBe(false); let s = seite(); expect(await startKarteZeigen({ konto: "k1", profil: MA, jetzt: JETZT, ...s })).toBe(false);
    for (const p of [null, { ...MA, role: "master" }, { ...MA, droles: ["teamleiter"] }, { ...MA, aktiv: false }]) expect(nurMitarbeiter(p)).toBe(false);
  });
  it("heute frei: die nächste Schicht mit ihrem Tag, nie « kein Einsatz »", () => {
    expect(startKarteWorte({ heute: null, naechste: { tag: "2026-12-28", ort: "A", zeit: "07:00-15:00" } })).toEqual({ titel: "Nächste Schicht · Mo., 28.12.", zeit: "07:00 – 15:00", ort: "A", danach: "" }); expect(startKarteWorte({ heute: null, naechste: null })).toBe(null); expect(startKarteWorte(null)).toBe(null);
  });
  it("das Gerät merkt sich den Schalter vor der Karte des Servers", () => expect(GEMERKTE_SCHALTER).toContain(START_KARTE_SCHALTER));
});
