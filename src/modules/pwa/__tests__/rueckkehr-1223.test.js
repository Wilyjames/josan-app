// 23.12.2026 · Audit Revue 05, Seite 5 : « Une mise à jour automatique a ramené le navigateur au tableau de bord. » Nach einem
// Neuladen, das die App selbst auslöst, steht man wieder im Planspiel ; gegen Schleifen und nach einer Abmeldung bleibt es bei der Startseite.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { rueckkehrMerken, rueckkehrNehmen, planspielOffen, planspielArbeit, updateBegleiten, updateStehtAn, RUECKKEHR_KEY, GILT_MS, ABSTAND_MS } from "../rueckkehr.js";
import { vorNeuladenMerken, hinweisNehmen } from "../updateHinweis.js";
import { NEULADEN_MARKEN } from "../../../lib/neuLadenNachDeploy.js";
import { startWaechter } from "../../../lib/startAnsicht.js";
import { saisieLaeuftIrgendwo, aktivitaetVergessen, eingabenVergessen, eingabeLaeuft } from "../neue-version.js";
import { adresseLesen } from "../../../lib/navigation/adresse.js";

/** Ein Tab : Adresse, Verlaufseintrag und sessionStorage überleben das Neuladen ; der Rahmen des Planspiels nicht. */
function tab(pfad = "/mein_zwilling", { planspiel = true, konto = "u1", arbeitet = null } = {}) {
  const m = new Map(), h = {}, t = { konto, planspiel, arbeitet, reloads: 0 };
  let ort = new URL(pfad, "https://app.test"), state = { josanOrt: pfad, psfRahmen: true };
  t.weg = () => { for (const f of h.pagehide || []) f(); };
  t.location = { get pathname() { return ort.pathname; }, get search() { return ort.search; }, get hash() { return ort.hash; }, reload() { t.reloads++; t.weg(); } };
  t.history = { get state() { return state; }, replaceState(s, _t, url) { state = s; ort = new URL(url, "https://app.test"); }, pushState(s, _t, url) { state = s; ort = new URL(url, "https://app.test"); } };
  t.sessionStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  t.storage = { kontoId: () => t.konto };
  t.addEventListener = (n, f) => { (h[n] = h[n] || []).push(f); }; t.removeEventListener = (n, f) => { h[n] = (h[n] || []).filter((x) => x !== f); };
  t.setInterval = (f, ms) => setInterval(f, ms); t.clearInterval = (i) => clearInterval(i); t.setTimeout = (f, ms) => setTimeout(f, ms); t.navigator = { onLine: true };
  t.document = { activeElement: null, visibilityState: "visible", addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [{ getAttribute: () => "/assets/index-ALT.js" }], querySelector: (s) => (!t.planspiel ? null : /iframe$/.test(s) ? { contentWindow: { PSBUEHNE: t.arbeitet ? { arbeitet: t.arbeitet } : {} } } : {}) };
  return t;
}
/** Eine neue Fassung ist angekündigt (main.jsx, versionsWache.js), dann verlässt die Seite den Schirm. */
const update = (t, jetzt) => { vorNeuladenMerken("neu", t.sessionStorage); return rueckkehrMerken({ fenster: t, jetzt }); };
/** Die Seite startet neu : eine neue Startregel, die Sitzung desselben Kontos wird fortgesetzt. Rend l'écran ouvert. */
function start(t, jetzt, konto = t.konto) {
  const w = startWaechter();
  w.beimStart({ fenster: t, art: null, jetzt }); hinweisNehmen(t.sessionStorage);
  w.beiAnmeldung(konto, { fenster: t, art: null, jetzt: jetzt + 1500 });
  const a = adresseLesen(t.location.pathname);
  return { w, view: a ? a.view : "lage", rahmen: !!(t.history.state && t.history.state.psfRahmen) };
}
const T0 = 1_800_000_000_000;

describe("Rückkehr ins Planspiel nach einem Update, das die App selbst auslöst", () => {
  it("wer im Planspiel stand, steht wieder dort : gleiche Adresse, und der Verlaufseintrag öffnet den Rahmen", () => {
    const t = tab();
    expect(update(t, T0)).toBe(true);
    const r = start(t, T0 + 4000);
    expect(r.view).toBe("mein_zwilling");
    expect(r.rahmen).toBe(true);
    expect(t.sessionStorage.getItem(RUECKKEHR_KEY)).toBe(null);   // einmal, dann verbraucht
  });
  it("steht kein Update an (F5, Schließen, anderer Tab), gibt es keinen Vermerk : Startseite wie bisher", () => {
    const t = tab();
    expect(rueckkehrMerken({ fenster: t, jetzt: T0 })).toBe(false);
    const r = start(t, T0);
    expect(r.view).toBe("lage");
    expect(t.location.pathname).toBe("/");
    expect(r.rahmen).toBe(false);
  });
  it("eine fehlende Datei nach einem Deploy zählt auch, aber nur eben erst", () => {
    for (const k of NEULADEN_MARKEN) {
      const t = tab(); t.sessionStorage.setItem(k, String(T0 - 2000));
      expect(updateStehtAn(t.sessionStorage, T0)).toBe(true);
      expect(updateStehtAn(t.sessionStorage, T0 + 60_000)).toBe(false);
    }
  });
  it("auf einem anderen Bildschirm, mit geschlossenem Planspiel oder ohne Konto schreibt niemand einen Vermerk", () => {
    expect(update(tab("/plan/kw52-2026"), T0)).toBe(false);
    expect(update(tab("/mein_zwilling", { planspiel: false }), T0)).toBe(false);
    expect(update(tab("/mein_zwilling", { konto: null }), T0)).toBe(false);
    expect(planspielOffen(tab("/mein_zwilling/"))).toBe(true);
  });
  it("ein zweites Neuladen kurz danach führt auf die Startseite : keine Schleife", () => {
    const t = tab();
    update(t, T0);
    expect(start(t, T0 + 3000).view).toBe("mein_zwilling");
    expect(update(t, T0 + 3000 + ABSTAND_MS - 1)).toBe(false);
    expect(start(t, T0 + 3000 + ABSTAND_MS).view).toBe("lage");
  });
  it("Dauerfeuer : eine Seite, die jede Minute neu lädt, kommt höchstens jedes zweite Mal ins Planspiel zurück", () => {
    const t = tab(); let zurueck = 0, laeufe = 0;
    for (let jetzt = T0; jetzt < T0 + 30 * 60_000; jetzt += 61_000) {
      laeufe++; update(t, jetzt);
      if (start(t, jetzt + 2000).view === "mein_zwilling") zurueck++; else t.history.pushState({ josanOrt: "/mein_zwilling", psfRahmen: true }, "", "/mein_zwilling");
    }
    expect(zurueck).toBeLessThanOrEqual(Math.ceil(laeufe / 2));
    expect(zurueck).toBeGreaterThan(0);
  });
  it("zu alt, anderes Konto, Abmeldung : Startseite", () => {
    const alt = tab(); update(alt, T0);
    expect(start(alt, T0 + GILT_MS + 1).view).toBe("lage");
    const fremd = tab(); update(fremd, T0);
    expect(start(fremd, T0 + 2000, "u2").view).toBe("lage");
    const ab = tab(); update(ab, T0);
    const w = startWaechter();
    expect(w.beimStart({ fenster: ab, art: null, jetzt: T0 + 2000 })).toBe(false);
    w.beiAbmeldung({ fenster: ab, art: null });   // die Sitzung war abgelaufen
    expect(ab.location.pathname).toBe("/");
    ab.history.replaceState(null, "", "/mein_zwilling");
    expect(w.beiAnmeldung("u1", { fenster: ab, art: null, jetzt: T0 + 9000 })).toBe(true);
    expect(ab.location.pathname).toBe("/");
  });
  it("die Rückkehr gilt nur für die erste Fortsetzung der Sitzung : danach ist die Regel wieder die alte", () => {
    const t = tab(); update(t, T0);
    const { w } = start(t, T0 + 2000);
    w.beiAbmeldung({ fenster: t, art: null });
    t.history.replaceState(null, "", "/mein_zwilling");
    expect(w.beiAnmeldung("u1", { fenster: t, art: null, jetzt: T0 + 5000 })).toBe(true);
    expect(t.location.pathname).toBe("/");
  });
  it("gesperrter Speicher : kein Vermerk, kein Fehler, Startseite", () => {
    const t = tab(); Object.defineProperty(t, "sessionStorage", { get() { throw new Error("gesperrt"); } });
    expect(rueckkehrMerken({ fenster: t, jetzt: T0 })).toBe(false);
    expect(rueckkehrNehmen({ fenster: t, jetzt: T0 })).toBe(null);
    const w = startWaechter(); expect(w.beimStart({ fenster: t, art: null, jetzt: T0 })).toBe(true);
  });
});

describe("kein Neuladen mitten in einer Simulation oder einem Handgriff im Planspiel", () => {
  const altF = globalThis.window;
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(T0); aktivitaetVergessen(); eingabenVergessen(); });
  afterEach(() => { vi.useRealTimers(); eingabenVergessen(); if (altF === undefined) delete globalThis.window; else globalThis.window = altF; });
  it("die Seite sagt, ob dort gearbeitet wird ; eine ältere Seite schweigt, und es gilt wie bisher", () => {
    expect(planspielArbeit(tab("/mein_zwilling", { arbeitet: () => "probe" }))).toBe("probe");
    expect(planspielArbeit(tab("/mein_zwilling", { arbeitet: () => "hand" }))).toBe("hand");
    expect(planspielArbeit(tab())).toBe("");
    expect(planspielArbeit(tab("/mein_zwilling", { arbeitet: () => { throw new Error("weg"); } }))).toBe("");
    expect(planspielArbeit(tab("/mein_zwilling", { planspiel: false, arbeitet: () => "probe" }))).toBe("");
  });
  it("solange gearbeitet wird, gilt es als laufende Eingabe ; fertig oder geschlossen : wieder frei", () => {
    let z = "probe"; const t = tab("/mein_zwilling", { arbeitet: () => z }), ab = updateBegleiten({ fenster: t });
    expect(eingabeLaeuft()).toBe(true);
    expect(saisieLaeuftIrgendwo({ activeElement: null }, { ohneHand: true })).toBe(true);   // auch bei der Rückkehr in den Tab
    z = ""; vi.advanceTimersByTime(1000); expect(eingabeLaeuft()).toBe(false);
    z = "hand"; vi.advanceTimersByTime(1000); expect(eingabeLaeuft()).toBe(true);
    ab(); expect(eingabeLaeuft()).toBe(false);
    vi.advanceTimersByTime(5000); expect(eingabeLaeuft()).toBe(false); expect(vi.getTimerCount()).toBe(0);
  });
  it("Versionswache, ganz : Simulation läuft → sie wartet ; zu Ende → sie lädt neu, und danach steht man wieder im Planspiel", async () => {
    let z = "probe"; const t = tab("/mein_zwilling", { arbeitet: () => z }); t.fetch = async () => ({ ok: true, text: async () => '<script src="/assets/index-NEU.js"></script>' });
    globalThis.window = t; const { installiereVersionswache } = await import("../../../lib/versionsWache.js");
    const ab = updateBegleiten({ fenster: t }), stopp = installiereVersionswache({ fenster: t });
    await vi.advanceTimersByTimeAsync(30_000);
    expect(t.reloads).toBe(0);
    z = ""; await vi.advanceTimersByTimeAsync(6000);
    expect(t.reloads).toBe(1);
    expect(JSON.parse(t.sessionStorage.getItem(RUECKKEHR_KEY))).toMatchObject({ pfad: "/mein_zwilling", konto: "u1" });
    stopp(); ab(); expect(start(t, Date.now() + 3000).view).toBe("mein_zwilling");
  });
  it("der Wirt des Planspiels begleitet das Update, solange er offen ist", () => {
    const host = readFileSync(new URL("../../planspielFassung/host/Host.jsx", import.meta.url), "utf8");
    expect(host).toMatch(/useEffect\(\(\) => updateBegleiten\(\), \[\]\)/);
    expect(host).toMatch(/data-anker="planspiel-fassung\.host"/);
  });
});
