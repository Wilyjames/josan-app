// app_config tombé à l'ouverture (503) : la carte des interrupteurs est vide, « le serveur mène » ne retient plus, les sentinelles sonnaient seules.
// Non lu n'est pas éteint. Le vrai backendFlag.js, un faux serveur ; aucune cloche ne sort du banc.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import React, { act } from "react";
import { createRoot } from "react-dom/client";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Le dépôt n'a pas de jsdom : une racine React n'a besoin ici que d'un conteneur vide, les sentinelles ne rendent rien.
const DOC = { nodeType: 9, addEventListener() {}, removeEventListener() {}, visibilityState: "visible" };
const conteneur = () => ({ nodeType: 1, nodeName: "DIV", tagName: "DIV", namespaceURI: "http://www.w3.org/1999/xhtml", ownerDocument: DOC, addEventListener() {}, removeEventListener() {}, textContent: "", lastChild: null, firstChild: null });
let antwort, gefragt;
const zeilen = (karte) => ({ data: karte ? [{ key: "read_from", value: karte }] : [], error: null, status: 200 });
const PANNE = { data: null, error: { message: "Störung" }, status: 503 };
vi.mock("../../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ in: async () => { gefragt += 1; return antwort; } }) }), auth: { getSession: async () => ({ data: { session: {} } }), onAuthStateChange: () => ({ data: { subscription: {} } }) } } }));

const MIN5 = 5 * 60 * 1000;
let M, wurzel;
beforeEach(async () => {
  vi.useFakeTimers(); vi.resetModules(); gefragt = 0; antwort = PANNE; DOC.defaultView = globalThis; vi.stubGlobal("window", globalThis); vi.stubGlobal("document", DOC); vi.stubGlobal("HTMLIFrameElement", class {}); globalThis.storage = { get: async () => null, set: async () => null };
  M = { karte: await import("../../../lib/automatikTor.js"), flag: await import("../../../data/backendFlag.js"), tor: await import("../waechterTor.js") };
  wurzel = createRoot(conteneur());
});
afterEach(async () => { await act(async () => wurzel.unmount()); vi.useRealTimers(); delete globalThis.storage; vi.unstubAllGlobals(); });
const ruhe = (ms = 0) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

/** Eine Sentinelle wie die echten : das Soll ist beim Rechnen vom Schalter abhängig. */
const waechter = (gesendet, tor) => function Waechter({ aktiv }) {
  const { useEffect, useMemo } = React; const soll = useMemo(() => (M.flag.schalterAn("server:fuehrt") ? [] : ["glocke-1"]), []);
  useEffect(() => { if (aktiv) tor.lauf(JSON.stringify(soll), async () => { gesendet.push(...soll); }); }, [soll, aktiv]); return null;
};

describe("Glocken ohne Schalterkarte", () => {
  it("app_config 503 : kein Wächter entsteht ; kommt die Karte, rechnet er mit den echten Schaltern", async () => {
    const gesendet = [], W = waechter(gesendet, M.tor.waechterTor()), geboren = [];
    const Kind = ({ hier }) => { React.useState(() => { geboren.push(hier); }); return <W aktiv />; };
    const Schale = () => { M.karte.useAutomatikDarf(); return <M.karte.AutomatikTor><Kind hier={M.flag.schalterAn("nur:hier")} /></M.karte.AutomatikTor>; };   // wie Dispo : die Schale rechnet die Props mit
    await act(async () => wurzel.render(<Schale />)); await ruhe(10000); expect(gefragt).toBeGreaterThan(0); expect(geboren).toEqual([]); expect(gesendet).toEqual([]);
    antwort = zeilen({ "server:fuehrt": "an", "nur:hier": "an" }); await ruhe(MIN5); expect(geboren).toEqual([true]); expect(gesendet).toEqual([]);
  });
  it("normaler Start, die Karte kommt eine Sekunde später : die echte Glocke läutet, genau einmal", async () => {
    let los; antwort = new Promise((ok) => { los = ok; }); const gesendet = [], W = waechter(gesendet, M.tor.waechterTor());
    await act(async () => wurzel.render(<M.karte.AutomatikTor><W aktiv /></M.karte.AutomatikTor>));
    await ruhe(900); expect(gesendet).toEqual([]); los(zeilen({ andere: "an" })); await ruhe(200); expect(gesendet).toEqual(["glocke-1"]);
    antwort = PANNE; await ruhe(MIN5 * 2); expect(gesendet).toEqual(["glocke-1"]);   // eine gefallene Nachlesung nimmt nichts zurück und läutet nicht neu
  });
  it("geantwortet, aber ohne Zeile read_from : gelesen, alles AUS, die Wächter laufen", async () => {
    antwort = zeilen(null); const gesendet = [], W = waechter(gesendet, M.tor.waechterTor());
    await act(async () => wurzel.render(<M.karte.AutomatikTor><W aktiv /></M.karte.AutomatikTor>)); await ruhe(100); expect(gesendet).toEqual(["glocke-1"]);
  });
  it("das Tor allein (Wächter in einem Schirm) : ohne Karte geht kein Tour, er zählt nicht und wird nie später so gespielt", async () => {
    const tor = M.tor.waechterTor(), alt = vi.fn(), neu = vi.fn(); M.flag.schalterAn("x"); await ruhe(10);
    expect(await tor.lauf("s", alt)).toBe(false); antwort = zeilen({}); await ruhe(MIN5 + 100000); expect(alt).not.toHaveBeenCalled();
    expect(await tor.lauf("s", neu)).toBe(true); expect(neu).toHaveBeenCalledTimes(1);
  });
  it("ohne jede Lesung (Demo, Bank, Server) : wie vorher", async () => {
    delete globalThis.storage; const fn = vi.fn(); expect(M.karte.automatikDarf()).toBe(true); expect(M.flag.karteFehlt()).toBe(false); expect(await M.tor.waechterTor().lauf("s", fn)).toBe(true); expect(fn).toHaveBeenCalled();
  });
  it("nach einer gefallenen ersten Lesung : nach 15 s, dann alle 30 s, ab dem neunten Versuch alle 60 s ; nach einer Antwort keine mehr", async () => {
    M.flag.schalterAn("x"); await ruhe(100); expect(gefragt).toBe(1); await ruhe(14000); expect(gefragt).toBe(1); await ruhe(1500); expect(gefragt).toBe(2); await ruhe(30000); expect(gefragt).toBe(3);
    await ruhe(6 * 30000); expect(gefragt).toBe(9); await ruhe(20 * 60000); expect(gefragt).toBeGreaterThanOrEqual(9 + 20); expect(gefragt).toBeLessThanOrEqual(9 + 20 + 5);   // auch eine lange Störung : höchstens 60 s nach ihrem Ende ist die Karte da
    antwort = zeilen({}); await ruhe(60000); expect(M.flag.karteFehlt()).toBe(false); const n = gefragt; await ruhe(MIN5 - 61000); expect(gefragt).toBeLessThanOrEqual(n + 1);
  });
  it("« Erneut versuchen » (die App entsteht neu) und « online » fragen sofort, nie zwei Lesungen zugleich", async () => {
    let netz = null; vi.stubGlobal("addEventListener", (a, f) => { if (a === "online") netz = f; }); M.flag.schalterAn("x"); await ruhe(5000); expect(gefragt).toBe(1);
    let los; antwort = new Promise((ok) => { los = ok; }); const Schale = () => { M.karte.useAutomatikDarf(); return null; };
    await act(async () => wurzel.render(<Schale key="a" />)); await ruhe(100); expect(gefragt).toBe(2);
    await act(async () => wurzel.render(<Schale key="b" />)); netz(); await ruhe(20000); expect(gefragt).toBe(2); los(PANNE); await ruhe(100);
    netz(); await ruhe(100); expect(gefragt).toBe(3); antwort = zeilen({}); netz(); await ruhe(100); expect(gefragt).toBe(4); expect(M.karte.automatikDarf()).toBe(true); netz(); await ruhe(100); expect(gefragt).toBe(4);
  });
  it("AuthGate : der Klick auf « Erneut versuchen » und die Wiederholung von K11 (beide zählen `versuch`) fragen die Karte noch einmal", () => {
    const q = fs.readFileSync(new URL("../../../AuthGate.jsx", import.meta.url), "utf8"); expect(q).toMatch(/useEffect\(\(\) => \{ if \(versuch\) karteNachholen\(\); \}, \[versuch\]\);/); expect(q).toMatch(/setZustand\("laedt"\); setVersuch\(\(n\) => n \+ 1\); \}\}/); expect(q).toMatch(/profil: \(\) => setVersuch\(\(n\) => n \+ 1\)/);
  });
  it("401 : kein früher Versuch", async () => { antwort = { data: null, error: { message: "JWT expired", code: "PGRST301" }, status: 401 }; M.flag.schalterAn("x"); await ruhe(120000); M.flag.karteNachholen(); await ruhe(100); expect(gefragt).toBe(1); });
  it("App.jsx : jeder Wächter der Büro-Schale steht im AutomatikTor", () => {
    const t = fs.readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
    for (const n of ["Material", "Fuhrpark", "Kraftstoff", "Abwesenheit", "UebertragVerfall", "Unterkunft", "Koordination"]) { const l = t.filter((z) => z.includes(`<${n}Waechter`) && !z.includes(`<${n}Waechter.`)); expect([n, l.length]).toEqual([n, 1]); expect(l[0]).toMatch(new RegExp(`<AutomatikTor>(?:(?!</AutomatikTor>).)*<${n}Waechter`)); }
  });
  it("die Veille der 14 Tage im Material wartet auf die Karte (material:fehlschlag_wache_nur_schreiber hält sie zurück)", () => {
    const t = fs.readFileSync(new URL("../../material/components/MaterialVerfolgung.jsx", import.meta.url), "utf8"); expect(t).toMatch(/if \(!automatik\) return; if \(wacheAussetzen\(darfIchSchreiben\)\) return;/); expect(t).toMatch(/\}, \[bewegungen, automatik\]\);/);
  });
});
