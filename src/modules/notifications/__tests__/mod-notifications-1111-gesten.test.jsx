// ============================================================
//  AUDIT 11.11.2026 · mod-notifications — DIE GESTEN DER GLOCKE.
//
//  ① Ein Schreiben, das scheitert (Funkloch, Server 503, « Bereits
//     bestätigt »), blieb STUMM : `bestaetigen/ablehnen/erinnern/markGelesen`
//     liefen ohne `await` und ohne `catch` — die Glocke zeigte den Haken
//     (Vorab-Anzeige), nahm ihn bei der Nachlesung wortlos zurück, und im
//     Fehlerprotokoll stand eine « unhandledrejection ». Jetzt : ein Toast.
//  ② Doppeltipp : zwei Tipps auf « Bestätigen » einer Schicht-Glocke riefen
//     den Wirt (die ECHTE Schicht-Bestätigung) zweimal ; zwei Tipps auf
//     « Ablehnen » schrieben einmal und warfen einmal « Bereits bestätigt ».
//     Jetzt : solange das Schreiben EINER Glocke läuft, zählt der zweite
//     Tipp auf derselben Glocke nicht.
// ============================================================
/* global process */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";

const spion = vi.hoisted(() => ({ props: null, liste: [], ruf: {}, tun: {} }));
const tuer = (name) => (...a) => { (spion.ruf[name] = spion.ruf[name] || []).push(a); return spion.tun[name] ? spion.tun[name](...a) : Promise.resolve(); };
vi.mock("../hooks.js", () => ({
  useNotifications: () => ({
    list: spion.liste, laedt: false, bereit: true, lesemarkierungOffen: false,
    markGelesen: tuer("markGelesen"), markAlleGelesen: tuer("markAlleGelesen"),
    bestaetigen: tuer("bestaetigen"), ablehnen: tuer("ablehnen"), erinnern: tuer("erinnern"),
    refresh: () => Promise.resolve(),
    markUngelesen: tuer("markUngelesen"), quittungZuruecknehmen: tuer("quittungZuruecknehmen"),
    letzteLesemarkierungZuruecknehmen: tuer("letzteLesemarkierungZuruecknehmen"),
    ablehnungGrundKorrigieren: tuer("ablehnungGrundKorrigieren"),
  }),
}));
vi.mock("../components/NotificationCenter.jsx", () => ({
  default: (props) => { spion.props = props; return null; },
}));

const { queryClient } = await import("../../../data/queryClient.js");
const { default: NotificationBell } = await import("../components/NotificationBell.jsx");

const WHO = { art: "ma", id: "dorian-hellmann" };
const INFO = { id: "kritisch:1", an: "ma:dorian-hellmann", typ: "baustelle_storniert", prioritaet: "kritisch",
  titel: "Baustelle storniert", text: "", created_at: "2026-11-10T08:00:00.000Z", gelesen_am: null, bestaetigt_am: null };
const SCHICHT = { id: "schicht-zuweisung:1", an: "ma:dorian-hellmann", typ: "schicht_zuweisung", prioritaet: "wichtig",
  titel: "Neue Schicht zugewiesen", text: "", ziel: { tab: "plan", weekTag: "07.12-13.12.26", block: 0, tag: 2 },
  created_at: "2026-11-10T08:00:00.000Z", gelesen_am: null, bestaetigt_am: null };
const BEST = { key: "best", label: "Bestätigen", kind: "bestaetigen", prim: true };
const AB = { key: "ab", label: "Ablehnen", kind: "ablehnen" };
const SNOOZE = { key: "snooze", label: "Erinnerung", kind: "snooze" };

let toasts; let unbehandelt;
const merkeUnbehandelt = (e) => { unbehandelt.push(String((e && e.message) || e)); };
const rendere = (props = {}) => {
  renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(NotificationBell, { who: WHO, toast: (t, art) => toasts.push([t, art]), onOpen: () => {}, ...props })));
  expect(spion.props, "Panel offen (Tieflink)").toBeTruthy();
  return spion.props;
};
const ruhe = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => setTimeout(r, 0)); };

beforeEach(() => {
  spion.props = null; spion.liste = [INFO, SCHICHT]; spion.ruf = {}; spion.tun = {};
  toasts = []; unbehandelt = [];
  process.on("unhandledRejection", merkeUnbehandelt);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("window", { location: { href: "https://app.example/?notif=gibt-es-nicht" } });
});
afterEach(() => { process.off("unhandledRejection", merkeUnbehandelt); vi.restoreAllMocks(); vi.unstubAllGlobals(); queryClient.clear(); });

describe("① ein gescheitertes Schreiben der Glocke wird GESAGT", () => {
  it("« Zur Kenntnis » ohne Netz : ein Fehler-Toast, keine unbehandelte Ablehnung", async () => {
    spion.tun.bestaetigen = () => Promise.reject(new Error("notifications (Status): Failed to fetch"));
    const p = rendere();
    await p.onAktion(INFO, BEST);
    await ruhe();
    expect(unbehandelt).toEqual([]);
    expect(toasts.length).toBe(1);
    expect(toasts[0][1]).toBe("err");
    expect(toasts[0][0]).toMatch(/Speichern fehlgeschlagen/);
  });
  it("« Ablehnen », das der Server abweist (« Bereits bestätigt ») : der Grund steht im Toast", async () => {
    spion.tun.ablehnen = () => Promise.reject(new Error("Bereits bestätigt"));
    const p = rendere();
    await p.onAktion(INFO, AB, { grund: "krank" });
    await ruhe();
    expect(unbehandelt).toEqual([]);
    expect(toasts.map((t) => t[1])).toEqual(["err"]);
    expect(toasts[0][0]).toMatch(/Bereits bestätigt/);
  });
  it("« Erinnerung » und « Alle als gelesen » : dasselbe", async () => {
    spion.tun.erinnern = () => Promise.reject(new Error("Meldung nicht gefunden"));
    spion.tun.markAlleGelesen = () => Promise.reject(new Error("notifications (alle gelesen): 503"));
    const p = rendere();
    await p.onAktion(INFO, SNOOZE);
    await p.onAlleGelesen();
    await ruhe();
    expect(unbehandelt).toEqual([]);
    expect(toasts.map((t) => t[1])).toEqual(["err", "err"]);
  });
  it("Öffnen : die Lesemarke scheitert leise (kein Toast), aber nie als unbehandelte Ablehnung — und der Schirm öffnet trotzdem", async () => {
    spion.tun.markGelesen = () => Promise.reject(new Error("Failed to fetch"));
    const offen = [];
    const p = rendere({ onOpen: (n) => offen.push(n.id) });
    p.onOeffnen(INFO);
    await p.onAktion(SCHICHT, { key: "open", label: "Öffnen", kind: "nav", ziel: { tab: "plan" } });
    await ruhe();
    expect(offen).toEqual(["kritisch:1", "schicht-zuweisung:1"]);
    expect(unbehandelt).toEqual([]);
    expect(toasts).toEqual([]);
  });
  it("ein Schreiben, das gelingt, sagt nichts", async () => {
    const p = rendere();
    await p.onAktion(INFO, BEST);
    await ruhe();
    expect(spion.ruf.bestaetigen).toEqual([["kritisch:1"]]);
    expect(toasts).toEqual([]);
  });
});

describe("② Doppeltipp : solange EINE Glocke schreibt, zählt der zweite Tipp nicht", () => {
  it("Schicht « Bestätigen » zweimal getippt : der Wirt (echte Bestätigung) wird EINMAL gerufen", async () => {
    let los; const warte = new Promise((r) => { los = r; });
    const entscheidung = vi.fn(async () => { await warte; return true; });
    const p = rendere({ onEntscheidung: entscheidung });
    const a = p.onAktion(SCHICHT, BEST);
    const b = p.onAktion(SCHICHT, BEST);
    los(); await a; await b; await ruhe();
    expect(entscheidung).toHaveBeenCalledTimes(1);
    expect(spion.ruf.bestaetigen).toEqual([["schicht-zuweisung:1"]]);
  });
  it("« Ablehnen » zweimal getippt : EIN Schreiben, kein « Bereits bestätigt »", async () => {
    let n = 0;
    spion.tun.ablehnen = async () => { n += 1; await new Promise((r) => setTimeout(r, 5)); if (n > 1) throw new Error("Bereits bestätigt"); };
    const p = rendere();
    const a = p.onAktion(INFO, AB, { grund: "" });
    const b = p.onAktion(INFO, AB, { grund: "" });
    await a; await b; await ruhe();
    expect(spion.ruf.ablehnen.length).toBe(1);
    expect(toasts).toEqual([]);
  });
  it("« Erinnerung » zweimal getippt : EINE Frist, eine Zeile im Verlauf", async () => {
    spion.tun.erinnern = () => new Promise((r) => setTimeout(r, 5));
    const p = rendere();
    const a = p.onAktion(INFO, SNOOZE);
    const b = p.onAktion(INFO, { ...SNOOZE, stunden: 24 });
    await a; await b;
    expect(spion.ruf.erinnern).toEqual([["kritisch:1", 3]]);
  });
  it("« Alle als gelesen » zweimal getippt : EIN Lot", async () => {
    spion.tun.markAlleGelesen = () => new Promise((r) => setTimeout(r, 5));
    const p = rendere();
    const a = p.onAlleGelesen(); const b = p.onAlleGelesen();
    await a; await b;
    expect(spion.ruf.markAlleGelesen.length).toBe(1);
  });
  it("eine ANDERE Glocke wird nicht aufgehalten, und nach dem Ende geht dieselbe wieder", async () => {
    spion.tun.erinnern = () => new Promise((r) => setTimeout(r, 5));
    const p = rendere();
    const a = p.onAktion(INFO, SNOOZE);
    const b = p.onAktion(SCHICHT, SNOOZE);
    await a; await b;
    await p.onAktion(INFO, SNOOZE);
    expect(spion.ruf.erinnern.map((x) => x[0])).toEqual(["kritisch:1", "schicht-zuweisung:1", "kritisch:1"]);
  });
});

describe("③ der Rückweg sagt, ob er gelungen ist (die Eingabe hängt daran)", () => {
  it("gescheitert → false und ein Toast ; gelungen → true", async () => {
    spion.tun.markUngelesen = () => Promise.reject(new Error("Meldung nicht gefunden"));
    const p = rendere();
    expect(await p.onKorrigieren(INFO, "ungelesen", "Versehen")).toBe(false);
    expect(toasts.map((t) => t[1])).toEqual(["err"]);
    spion.tun.markUngelesen = null;
    expect(await p.onKorrigieren(INFO, "ungelesen", "Versehen")).toBe(true);
  });
});
