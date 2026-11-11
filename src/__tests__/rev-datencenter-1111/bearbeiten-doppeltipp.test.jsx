// ============================================================
//  REV-DATENCENTER 1111 · A2 — « SPEICHERN » DE « DOKUMENT BEARBEITEN »
//  TAPÉ DEUX FOIS : UNE ÉCRITURE.
//
//  La boîte reste ouverte tant que l'écriture n'a pas répondu ; un second
//  tap relançait `dokumentSetzen` : deux lignes « Zugeordnet » au Verlauf,
//  deux toasts « Gespeichert ». Un refus garde la boîte ouverte et permet
//  de réessayer (S102-6).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const welt = vi.hoisted(() => ({ dz: {}, aufrufe: [], antwort: null }));
vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  return reactDoppel(await orig());
});
vi.mock("../../modules/datencenter/hooks.js", async () => {
  const { dzDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  return { useDatencenter: () => dzDoppel(welt.dz), QUELLEN_QK: ["datencenter", "quellen"] };
});
vi.mock("../../modules/datencenter/lesungHook.js", () => ({
  useDatencenterLesung: () => ({ lesung: null, lage: null, zeiger: null, registerFehler: null, refresh: () => {} }),
}));
vi.mock("../../lib/roles.js", async (orig) => ({ ...(await orig()), darfSchreiben: () => true }));

const { krochenNeu, rendern, knopfMit, textVon } = await import("../mod-datencenter-1111/_werkbank.js");
const { default: DatencenterView } = await import("../../modules/datencenter/components/DatencenterView.jsx");

const A = { id: "fz:rev-a", name: "Bericht-A.pdf", kategorie: "fahrzeug", bezug: "X", datum: "2026-10-01T08:00:00.000Z", dateiId: "f-a", bearbStatus: "neu" };
let toasts;
const sicht = () => rendern(DatencenterView, { data: { weeks: [] }, toast: (t, ton) => toasts.push([t, ton]), drole: "lnb" });
const tick = () => new Promise((r) => setTimeout(r, 0));
beforeEach(() => {
  krochenNeu(); toasts = []; welt.aufrufe = [];
  welt.dz = { sichtbar: [A], sichtbarOhneSuche: [A], meine: [A], alleSichtbar: [A], zaehler: { fahrzeug: 1 },
    dokumentSetzen: (...a) => { welt.aufrufe.push(a); return new Promise((r) => { welt.antwort = r; }); } };
});

function oeffnenUndAendern() {
  let k = sicht();
  k.find((n) => n.tag === "button" && textVon(n.el).includes("Bearbeiten")).el.props.onClick();
  k = sicht();
  k.find((n) => n.tag === "input" && n.el.props.value === A.name).el.props.onChange({ target: { value: "Bericht neu" } });
  return sicht();
}

describe("A2 · double tap sur Speichern", () => {
  it("deux taps pendant l'écriture → un seul appel, un seul toast", async () => {
    const k = oeffnenUndAendern();
    const sp = knopfMit(k, "Speichern");
    sp.el.props.onClick(); sp.el.props.onClick();
    expect(welt.aufrufe).toHaveLength(1);
    welt.antwort(true); await tick();
    expect(toasts.filter(([t]) => String(t).startsWith("Gespeichert"))).toHaveLength(1);
  });

  it("après un refus, un nouveau tap réécrit (la garde se lève)", async () => {
    const k = oeffnenUndAendern();
    knopfMit(k, "Speichern").el.props.onClick();
    welt.antwort(null); await tick();
    knopfMit(sicht(), "Speichern").el.props.onClick();
    expect(welt.aufrufe).toHaveLength(2);
  });
});
