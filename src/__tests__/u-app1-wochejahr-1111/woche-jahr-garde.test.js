// Train 34 — décision d'A (A.chef-train …v1md ; enquête M2 …dbik : la semaine 2056 est née d'une faute de frappe).
// addWeek (App.jsx) : une semaine à PLUS de 12 mois de la date du jour (passé ou futur) DEMANDE une confirmation
// (la boîte de la maison, frage) avec l'année et la KW ; elle n'est PAS bloquée. Derrière read_from["plan:woche_jahr_garde"] :
// AUS = comme avant. Ce banc EXÉCUTE le vrai addWeek d'App.jsx ; le magasin et la boîte sont des doublures. Monde inventé.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { APP, ausfuehren } from "../u-app1-1111/_app.js";
import { weekTagFor, isoWeek, isoJahr } from "../../lib/dates.js";

const von = APP.findIndex((l) => l.includes("const JAHR_MIN=2000,JAHR_MAX=2099;"));
const bis = APP.findIndex((l, k) => k > von && l.includes('return created?"ok":"existiert";};'));
const QUELLE = APP.slice(von, bis + 1).join("\n");

function welt({ schalter, antwort = true }) {
  const fragen = [], toasts = [], geschrieben = [];
  let data = { weeks: [], stammdaten: { mitarbeiter: [] } };
  const frisch = { current: data };
  const ref = { current: null };
  const addWeek = ausfuehren(`${QUELLE}\nreturn addWeek;`, {
    useRef: () => ref, kastenKarte: () => (schalter ? { "plan:woche_jahr_garde": schalter } : {}),
    frage: (f) => { fragen.push(f); return Promise.resolve(antwort); },
    tt: (s) => s, toast: (t, k) => toasts.push([t, k]), weekTagFor, isoWeek, isoJahr, frisch,
    setData: (fn) => { data = fn(data); frisch.current = data; }, normSd: (x) => x,
    persistAll: (nd, o) => { geschrieben.push(o.tags); return Promise.resolve(); }, setWi: () => {},
  });
  return { addWeek, fragen, toasts, geschrieben, wochen: () => data.weeks.map((w) => w.tag) };
}
const fertig = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-12T10:00:00")); });
afterEach(() => { vi.useRealTimers(); });

describe("plan:woche_jahr_garde — une semaine lointaine se confirme, elle ne se bloque pas", () => {
  it("EIN · 2056-08-31 : la question est posée, avec l'année et la KW ; rien n'est créé avant la réponse", () => {
    const w = welt({ schalter: "ein", antwort: true });
    expect(w.addWeek("2056-08-28")).toBe("frage");
    expect(w.fragen).toHaveLength(1);
    expect(w.fragen[0].text).toContain("Jahr 2056");
    expect(w.fragen[0].text).toContain("KW " + isoWeek(new Date("2056-08-28T00:00:00")));
    expect(w.fragen[0].gefahr).toBe(false);
    expect(w.wochen()).toEqual([]);
  });
  it("EIN · 2056 · « oui » → la semaine est créée et écrite", async () => {
    const w = welt({ schalter: "ein", antwort: true });
    w.addWeek("2056-08-28"); await fertig();
    expect(w.wochen()).toHaveLength(1);
    expect(w.geschrieben).toHaveLength(1);
    expect(w.toasts).toEqual([["Woche angelegt", undefined]]);
  });
  it("EIN · 2056 · « non » → rien", async () => {
    const w = welt({ schalter: "ein", antwort: false });
    w.addWeek("2056-08-28"); await fertig();
    expect(w.wochen()).toEqual([]);
    expect(w.geschrieben).toEqual([]);
    expect(w.toasts).toEqual([]);
  });
  it("EIN · passé lointain (2024) : la question aussi", () => {
    expect(welt({ schalter: "ein" }).addWeek("2024-08-26")).toBe("frage");
  });
  it("EIN · 2026-08-31 (moins de 12 mois) : aucune question, la semaine est créée", () => {
    const w = welt({ schalter: "ein" });
    expect(w.addWeek("2026-08-31")).toBe("ok");
    expect(w.fragen).toEqual([]);
    expect(w.wochen()).toHaveLength(1);
  });
  it("AUS · 2056 : comme avant — aucune question, la semaine est créée", () => {
    const w = welt({ schalter: null });
    expect(w.addWeek("2056-08-28")).toBe("ok");
    expect(w.fragen).toEqual([]);
    expect(w.wochen()).toHaveLength(1);
  });
  it("garde inchangée : hors 2000–2099 → « jahr », sans question, même en EIN", () => {
    const w = welt({ schalter: "ein" });
    expect(w.addWeek("2126-08-31")).toBe("jahr");
    expect(w.fragen).toEqual([]);
  });
  it("les deux boutons « Woche anlegen » / « + Woche » connaissent l'issue « frage » (pas de faux « existiert schon »)", () => {
    expect(APP.filter((l) => l.includes('else if(r==="frage")')).length).toBe(2);
  });
});
