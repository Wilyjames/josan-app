// F5 (lot D) — App.jsx n'affichait ni le refus d'un champ sensible, ni l'avis de fusion, ni l'avis discret
// à l'autre personne. Attendu : l'événement window `josan:feld-merge` fait un toast ; `feldMergeHinweise`
// est lu au chargement puis au rythme (2 min) — et RIEN ne part tant que l'interrupteur est AUS.
import { describe, it, expect, vi, afterEach } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { FELD_MERGE_EREIGNIS, feldKonfliktText, feldMergeMelden } from "../../lib/feldMerge.js";

const z = zeile("window.addEventListener(FELD_MERGE_EREIGNIS,an)");
const effekt = z.slice(z.indexOf("useEffect(()=>{if(typeof window", z.indexOf("installFehlerCapture")), z.indexOf("/* F5"));

function welt({ karte = {}, session = { user: 1 }, DEMO = false, hinweise = [] } = {}) {
  const toasts = []; let gelesen = 0; let ab = null;
  const fenster = new EventTarget();
  fenster.dispatchEvent = EventTarget.prototype.dispatchEvent.bind(fenster);
  ausfuehren(effekt, { useEffect: (f) => { ab = f(); }, window: fenster, toast: (t, a) => toasts.push([t, a]), tt: (x) => x,
    FELD_MERGE_EREIGNIS, feldKonfliktText, readFromKarte: () => karte, DEMO, session, supabase: {},
    feldMergeHinweise: async () => { gelesen++; return hinweise; }, setInterval, clearInterval });
  return { toasts, fenster, ab: () => ab && ab(), gelesen: () => gelesen };
}
const melden = (fenster, detail) => fenster.dispatchEvent(new CustomEvent(FELD_MERGE_EREIGNIS, { detail }));

afterEach(() => { vi.useRealTimers(); });

describe("LOT C · F5 — le refus et la fusion d'un champ se voient", () => {
  it("abgelehnt → un toast d'avertissement avec la phrase du refus (le champ est nommé)", () => {
    const w = welt();
    melden(w.fenster, { art: "abgelehnt", key: "state:fuhrpark", feld: "kennzeichen" });
    expect(w.toasts).toEqual([[feldKonfliktText("state:fuhrpark", { feld: "kennzeichen" }), "warn"]]);
    expect(w.toasts[0][0]).toMatch(/NICHT gespeichert/);
  });
  it("zusammengefuehrt → un toast d'information ; un autre événement → rien", () => {
    const w = welt();
    melden(w.fenster, { art: "zusammengefuehrt", key: "k", eintraege: [] });
    melden(w.fenster, { art: "autre" });
    expect(w.toasts).toHaveLength(1);
    expect(w.toasts[0][1]).toBe("info");
  });
  it("au démontage, l'écoute s'arrête", () => {
    const w = welt();
    w.ab();
    melden(w.fenster, { art: "abgelehnt", key: "k" });
    expect(w.toasts).toEqual([]);
  });
  it("interrupteur AUS (défaut) : aucune lecture des avis, jamais", async () => {
    vi.useFakeTimers();
    const w = welt({ karte: {} });
    await vi.advanceTimersByTimeAsync(10 * 60 * 1000);
    expect(w.gelesen()).toBe(0);
    w.ab();
  });
  it("interrupteur EIN : lus au chargement puis toutes les 2 min ; chaque avis est un toast discret", async () => {
    vi.useFakeTimers();
    const w = welt({ karte: { "feld_merge.fuhrpark": "ein" }, hinweise: [{ id: 1, text: "Hinweis: Das Feld „ort“ wurde gleichzeitig von jemand anderem geändert — der neuere Wert gilt." }] });
    await vi.advanceTimersByTimeAsync(0);
    expect(w.gelesen()).toBe(1);
    expect(w.toasts).toEqual([["Hinweis: Das Feld „ort“ wurde gleichzeitig von jemand anderem geändert — der neuere Wert gilt.", "info"]]);
    await vi.advanceTimersByTimeAsync(4 * 60 * 1000);
    expect(w.gelesen()).toBe(3);
    w.ab();
    await vi.advanceTimersByTimeAsync(10 * 60 * 1000);
    expect(w.gelesen()).toBe(3);
  });
  it("sans session ou en démo : aucune lecture", async () => {
    vi.useFakeTimers();
    const a = welt({ karte: { "feld_merge.x": "ein" }, session: null });
    const b = welt({ karte: { "feld_merge.x": "ein" }, DEMO: true });
    await vi.advanceTimersByTimeAsync(5 * 60 * 1000);
    expect(a.gelesen() + b.gelesen()).toBe(0);
    a.ab(); b.ab();
  });
  it("le vrai émetteur de lib/feldMerge.js parle bien à cette écoute", () => {
    const w = welt();
    const echtesFenster = globalThis.window;
    globalThis.window = w.fenster;
    try { feldMergeMelden({ art: "zusammengefuehrt", key: "k" }); } finally { globalThis.window = echtesFenster; }
    expect(w.toasts).toHaveLength(1);
  });
});
