// C2-ANSCHLUSS-MITTEL · 23.12.2026 — Vertragsstunden, Urlaub, PSA et « verlangt für » : chaque valeur avec son droit, jamais un faux 0. Données inventées.
import { describe, it, expect, vi } from "vitest";
import { personalAus, personalLesen, psaFlach, VERTRAG_RECHTE } from "../innenPersonal1223.js";
import { verwaltungAuszug } from "../verwaltungLesen1220.js";
import { personalDazu } from "../../lesen/innen/modell1222/domaenen/mitarbeiter.js";
import { verlangtWort, modell as verwaltung } from "../../lesen/innen/modell1222/domaenen/verwaltung.js";
import { vertragsWochenstunden } from "../../../../lib/vertragsWochen.js";

const zelle = (n, id) => ({ gemeldet: n, maId: id, funktion: "100 SI" });
const WEEKS = [{ tag: "w52", monday: "21.12.2026", blocks: [{ titles: ["Gleis Nord", "", "", "", "", "", ""], days: [{}], pers: [{ perDay: [zelle("Anna Muster", "m1")] }, { perDay: [zelle("Bert Beispiel", "")] }] }] }], MO = "2026-12-21";
const SD = { mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bert Beispiel", vertrag: "vollzeit_168" }, { id: "m3", name: "Cora Probe" }], vertragsWochenstunden: { m1: [{ ab: "2026-01-01", stunden: 30 }, { ab: "2027-01-01", stunden: 20 }] } };
const regeln = { vertragsWochenstunden, urlaubStand: (m) => (m.id === "m1" ? { anspruch: 24, rest: 6, unbekannt: false } : { anspruch: null, rest: -2, unbekannt: true }) };
const PSA = { "w52_0_0_0": { ts: "2026-12-21T04:40:00Z", name: "Anna Muster" }, "w52_0_0_1": { ts: "2026-12-21T04:40:00Z", name: "Jemand Anderes" } };

describe("die Quelle", () => {
  it("Vertragsstunden gelten für die Woche ; ohne Vertrag « leer », ohne Recht « zu »", () => {
    const r = personalAus(WEEKS, { sd: SD, darf: { vertrag: true, urlaub: false }, heute: "2026-12-23", regeln });
    expect(r.map((x) => [x.ma, x.vertrag.st, x.vertrag.je[MO], x.urlaub.st, x.psa])).toEqual([["m1", "da", 30, "zu", null], ["m2", "da", 38.8, "zu", null], ["m3", "leer", undefined, "zu", null]]);
    expect(personalAus(WEEKS, { sd: SD, darf: { vertrag: false, urlaub: false }, heute: "2026-12-23", regeln }).every((x) => x.vertrag.st === "zu" && !Object.keys(x.vertrag.je).length)).toBe(true);
    expect(personalAus(WEEKS, { sd: null, darf: { vertrag: true }, regeln })).toBeNull();
  });
  it("PSA : seulement la personne de la case ; pas lu reste null", () => {
    expect(psaFlach(WEEKS, PSA, SD.mitarbeiter)).toEqual([{ ma: "m1", montag: MO, bi: 0, d: 0, pi: 0, am: "2026-12-21" }]);
    expect(psaFlach(WEEKS, null)).toBeNull();
  });
  it("Urlaub : un reste sans droit connu n'est pas un solde ; sans l'écran « Urlaub », les comptes ne sont pas demandés", async () => {
    const lesen = vi.fn(async (k) => ({ "app:stammdaten": SD, "state:psaq": PSA, "state:verwaltung": { urlaubKonto: {} }, "state:antraege": [], "state:buero": [] })[k]), o = { lesen, regeln, jetzt: new Date("2026-12-23T10:00:00Z") };
    const r = await personalLesen({ weeks: WEEKS }, ["urlaubverw"], "chefin", { ...o, recht: () => true });
    expect(r[0].urlaub).toEqual({ st: "da", jahr: 2026, anspruch: 24, rest: 6 }); expect(r[1].urlaub).toEqual({ st: "leer", jahr: 2026 });
    lesen.mockClear(); const z = await personalLesen({ weeks: WEEKS }, ["plan"], "fuhrpark", { ...o, recht: () => false });
    expect(lesen.mock.calls.map((c) => c[0]).sort()).toEqual(["app:stammdaten", "state:psaq"]); expect(z[0]).toMatchObject({ vertrag: { st: "zu" }, urlaub: { st: "zu" } });
    const weg = await personalLesen({ weeks: WEEKS }, ["urlaubverw"], "chefin", { ...o, recht: () => true, lesen: async (k) => (k === "state:buero" ? null : lesen(k)) }); expect(weg[0].urlaub.st).toBe("ng");
    expect(VERTRAG_RECHTE).toContain("plan.anlegen");
  });
});

describe("die Karte der Person", () => {
  const u = { stunden: 24, bedingungen: [], gesten: [], fuenf: { geplant: "3 Schichten.", beweise: "Bestätigungen: 3 von 3." } }, s = { montag: MO, bi: 0, d: 0, je: 8 };
  const K = (personal, sichten = ["loehne", "urlaubverw"]) => ({ q: { personal, quellenAm: {} }, g: { von: MO }, darf: (v) => sichten.includes(v) }), x = { maId: "m1", einsaetze: [[s, { pi: 0 }]] };
  const satz = (r, id) => r.bedingungen.find((b) => b.id === id).name;
  it("geplant gegen Vertrag, Rest des Urlaubs, PSA ; nichts davon hält auf", () => {
    const r = personalDazu(K([{ ma: "m1", vertrag: { st: "da", je: { [MO]: 38 } }, urlaub: { st: "da", jahr: 2026, anspruch: 24, rest: 6 }, psa: [{ ma: "m1", montag: MO, bi: 0, d: 0, pi: 0, am: MO }] }]), x, u);
    expect([satz(r, "vertrag"), satz(r, "urlaub"), satz(r, "psa")]).toEqual(["24 von 38 Vertragsstunden diese Woche geplant", "Urlaub 2026: noch 6 von 24 Tagen", "PSA vor der Schicht: bei 1 von 1 Schicht bestätigt"]);
    expect(r.zustand).toBe(u.zustand); expect(r.bedingungen.some((b) => b.zustand === "blockiert" || b.zustand === "offen")).toBe(false);
  });
  it("leer, verboten, nicht gelesen : drei verschiedene Sätze, nie 0", () => {
    const leer = personalDazu(K([{ ma: "m1", vertrag: { st: "leer", je: {} }, urlaub: { st: "leer" }, psa: null }]), x, u);
    expect([satz(leer, "vertrag"), satz(leer, "urlaub"), satz(leer, "psa")]).toEqual(["Vertragsstunden: nicht eingetragen", "Urlaubsanspruch: nicht eingetragen", "PSA vor der Schicht: nicht gelesen"]); expect(leer.gesten.map((g) => g.id)).toEqual(["vertrag", "urlaub"]);
    const zu = personalDazu(K([{ ma: "m1", vertrag: { st: "zu", je: {} }, urlaub: { st: "zu" }, psa: [] }]), x, u); expect(satz(zu, "vertrag")).toBe("Vertragsstunden: für dein Profil nicht freigegeben"); expect(zu.gesten).toEqual([]);
    expect(satz(personalDazu(K(undefined), x, u), "vertrag")).toBe("Vertragsstunden: nicht gelesen");
    expect(personalDazu({ q: {}, g: null }, x, u)).toBe(u);
  });
});

describe("für wen ein Nachweis verlangt ist", () => {
  const S = [{ ma: "m1", datum: "2026-12-23", kasten: 0, funktionen: ["100 SI"] }, { ma: "m1", datum: "2026-12-24", kasten: 0, funktionen: ["200 HELFER"] }, { ma: "m1", datum: "2026-12-25", kasten: 0 }];
  it("Funktion, Zahl der Schichten, Sperre", () => {
    expect(verlangtWort({}, { verlangtFuer: ["100 SI"] }, S)).toBe("Verlangt für Sicherungsposten, betrifft 1 Schicht dieser Woche, bei 1 Schicht fehlt die Funktion. Die Sperre ist an: ein abgelaufener Nachweis hält die Schicht auf");
    expect(verlangtWort({ sperreAus: true }, { verlangtFuer: ["100 SI"] }, S.slice(0, 2))).toMatch(/betrifft 1 Schicht dieser Woche\. Die Sperre ist aus: nichts wird aufgehalten$/);
    expect(verlangtWort({}, { hinweisFuer: ["150 SA"] }, S.slice(0, 2))).toBe("Verlangt für Sakra, diese Woche keine Schicht damit. Nur ein Hinweis: nichts wird aufgehalten");
    expect(verlangtWort({}, { pflicht: true }, null)).toMatch(/^Verlangt für alle Funktionen, Wochenplan nicht gelesen\./); expect(verlangtWort({}, {}, S)).toBe("Freiwilliger Nachweis, für keine Funktion verlangt");
  });
  it("abgelaufen hält nur auf, wo die Sperre für diese Funktion an ist", () => {
    const m = (typ, mehr = {}) => verwaltung({ heute: "2026-12-23", kw: "2026-W52", rechte: ["dokumente"], profil: "chefin", gelesen: { schichten: S.slice(0, 2), mitarbeiter: [{ id: "m1", name: "Anna Muster" }], personen: [], belege: [], verwaltung: { typen: [{ id: "t", name: "Schein", ...typ }], dokumente: [{ id: "d", mitarbeiterId: "m1", typId: "t", status: "geprueft", ablaufAm: "2026-12-01" }], ...mehr } } }).objekte.find((o) => o.id === "dokument:d");
    expect(m({ verlangtFuer: ["100 SI"] })).toMatchObject({ zustand: "blockiert" }); expect(m({ verlangtFuer: ["150 SA"] }).zustand).toBe("offen");
    const aus = m({ verlangtFuer: ["100 SI"], pflicht: true }, { sperreAus: true }); expect(aus.zustand).toBe("offen"); expect(aus.grund).toMatch(/die Sperre ist aus/); expect(JSON.stringify(aus.bedingungen)).not.toMatch(/blockiert/);
    expect(m({ hinweisFuer: ["100 SI"] }).zustand).toBe("offen");
  });
  it("der Auszug nimmt nur die Funktionen, ohne Einstellung kein Feld", () => {
    const [a, b, ...mehr] = verwaltungAuszug({ dokumentTypen: [{ id: "a", name: "A", kategorie: "qualifikation", voraussetzungFuerFunktionen: ["100 SI"], hinweisFuerFunktionen: [] }, { id: "b", name: "B", kategorie: "qualifikation", voraussetzungFuerFunktionen: [] },
      { id: "c", name: "ohne Kategorie" }, { id: "d", name: "Med", kategorie: "medizinisch" }] }).typen;
    expect(a).toEqual({ id: "a", name: "A", pflicht: false, medizinisch: false, verlangtFuer: ["100 SI"] }); expect(b).toEqual({ id: "b", name: "B", pflicht: false, medizinisch: false }); expect(mehr).toEqual([]);   // médical, ou sans catégorie : ne sort pas
  });
});
