// ============================================================
//  23.12.2026 (Chef, Prod, Telefon) — « QUELLE FEHLT » À CHAQUE OUVERTURE, SANS AUCUNE PANNE.
//  Mesuré en production (téléphone, processeur lent, aucune requête tombée) : le bandeau « Verwaltung — die Daten konnten nicht gelesen werden »
//  à 21 s, puis de nouveau à 43 s. Cause : l'échéance de 2,5 s de la requête Personal courait pendant que le téléphone calculait.
//   ① l'échéance ne compte que le temps éveillé ; un serveur vraiment muet est vu à l'heure ;
//   ② une échéance dont la lecture court encore ne va pas au bandeau ; une lecture tombée, oui ;
//   ③ une panne passagère d'une requête : relue une fois après 3 s, puis seulement le bandeau ; un 5xx tout de suite ;
//   ④ au démarrage « wird geladen », jamais « nicht gelesen ».
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { wachFrist, _offeneFristen } from "../../lib/wachUhr.js";
import { mitPersonalFrist, PERSONAL_LESE_FRIST_MS } from "../../modules/verwaltung/personalLeseReprise1122.js";
import * as K from "../../lib/lesefehlerKanal.js";
import { quelleFehltListe, quelleWiederDa } from "../../lib/kvEigen.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { GNADE_MS, _leseFehlerVergessen, leseFehlerMelden } from "../../lib/leseFehler.js";
import { ladephase, LADEPHASE_MS, _ladephaseSetzen } from "../../lib/ladephase.js";
import { heuteBueroTeile } from "../../modules/v2/ansicht/heuteBuero/zaehlen.js";

const band = () => quelleFehltListe().filter((k) => k.startsWith("lesefehler:"));
/** Le téléphone calcule pendant `ms` : l'horloge avance, aucune minuterie ne tourne. */
const blockiert = (ms) => vi.setSystemTime(Date.now() + ms);

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); _leseFehlerVergessen(); for (const k of quelleFehltListe()) quelleWiederDa(k); });

describe("① l'échéance ne compte que le temps éveillé", () => {
  it("appareil éveillé : exactement à l'heure", async () => {
    const f = vi.fn(); wachFrist(f, 2500); await vi.advanceTimersByTimeAsync(2499); expect(f).not.toHaveBeenCalled(); await vi.advanceTimersByTimeAsync(1); expect(f).toHaveBeenCalledTimes(1); expect(_offeneFristen()).toBe(0);
  });
  it("bloqué 10 s : une demi-seconde comptée, pas dix", async () => {
    const f = vi.fn(); wachFrist(f, 2500); blockiert(10000); await vi.advanceTimersByTimeAsync(250); expect(f).not.toHaveBeenCalled(); await vi.advanceTimersByTimeAsync(1990); expect(f).not.toHaveBeenCalled(); await vi.advanceTimersByTimeAsync(20); expect(f).toHaveBeenCalledTimes(1);
  });
  it("téléphone endormi 5 min (poche) : l'échéance passe au réveil, comme avant", async () => {
    const f = vi.fn(); wachFrist(f, 30000); blockiert(300000); await vi.advanceTimersByTimeAsync(250); expect(f).toHaveBeenCalledTimes(1);
  });
  it("plusieurs échéances, une seule horloge ; l'annulation ne touche que la sienne", async () => {
    const a = vi.fn(), b = vi.fn(), c = vi.fn(); const ab = wachFrist(a, 1000); await vi.advanceTimersByTimeAsync(130); wachFrist(b, 1000); wachFrist(c, 300); ab(); ab();
    await vi.advanceTimersByTimeAsync(300); expect(c).toHaveBeenCalledTimes(1); expect(vi.getTimerCount()).toBe(1); await vi.advanceTimersByTimeAsync(699); expect(b).not.toHaveBeenCalled(); await vi.advanceTimersByTimeAsync(1); expect(b).toHaveBeenCalledTimes(1); expect(a).not.toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0);
  });
  it("Personal : la réponse arrivée pendant le blocage est servie, sans erreur", async () => {
    let gib; const p = mitPersonalFrist(() => new Promise((ok) => { gib = ok; }), { ohneSpiegel: () => false }); const aus = vi.fn(); p.then(aus, aus);
    await vi.advanceTimersByTimeAsync(500); blockiert(4000); await vi.advanceTimersByTimeAsync(250); expect(aus).not.toHaveBeenCalled(); gib({ maDokumente: [] }); await vi.advanceTimersByTimeAsync(1); expect(aus).toHaveBeenCalledWith({ maDokumente: [] });
  });
});

describe("②③ le bandeau", () => {
  let client, ab; const an = { "fehler:lesefehler_kanal": "an", "lesen:fehler_gnade": "an" };
  beforeEach(() => { _readFromFuerBank(an); client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 60000 } } }); ab = K.kanalAnschliessen(client); });
  afterEach(() => { ab(); client.clear(); K._kanalVergessen(); });
  const beobachten = (queryKey, queryFn) => new QueryObserver(client, { queryKey, queryFn, retry: false }).subscribe(() => {});
  it("échéance passée, lecture encore en route : aucun bandeau", async () => {
    const zu = beobachten(["verwaltung", "uebersicht"], () => mitPersonalFrist(() => new Promise(() => {}), { ohneSpiegel: () => false }));
    await vi.advanceTimersByTimeAsync(PERSONAL_LESE_FRIST_MS + 20000); expect(client.getQueryState(["verwaltung", "uebersicht"]).status).toBe("error"); expect(band()).toEqual([]); zu();
  });
  it("lecture vraiment tombée (sans copie) : relue une fois, puis nommée", async () => {
    const lies = vi.fn(async () => ({})), zu = beobachten(["verwaltung", "uebersicht"], () => mitPersonalFrist(lies, { ohneSpiegel: () => true }));
    await vi.advanceTimersByTimeAsync(10); expect(band()).toEqual([]); await vi.advanceTimersByTimeAsync(GNADE_MS + 50); expect(lies).toHaveBeenCalledTimes(2); expect(band()).toEqual(["lesefehler:Verwaltung"]); zu();
  });
  it("« Failed to fetch » une seule fois (téléphone réveillé) : relue, jamais de bandeau", async () => {
    let n = 0; const zu = beobachten(["ln", "a"], async () => { n += 1; if (n === 1) throw new TypeError("Failed to fetch"); return [1]; });
    await vi.advanceTimersByTimeAsync(10); expect(band()).toEqual([]); await vi.advanceTimersByTimeAsync(GNADE_MS + 50); expect(n).toBe(2); expect(band()).toEqual([]); zu();
  });
  it("toujours tombée : le bandeau après la relecture, et il s'en va quand elle revient", async () => {
    let gut = false; const zu = beobachten(["ln", "a"], async () => { if (!gut) throw new TypeError("Failed to fetch"); return [1]; });
    await vi.advanceTimersByTimeAsync(GNADE_MS + 100); expect(band()).toEqual(["lesefehler:Leistungsnachweise"]); gut = true; await client.refetchQueries({ queryKey: ["ln", "a"] }); expect(band()).toEqual([]); zu();
  });
  it("une vraie panne du serveur (503) : tout de suite, comme avant", async () => {
    const zu = beobachten(["ln", "b"], () => Promise.reject(Object.assign(new Error("kaputt"), { status: 503 }))); await vi.advanceTimersByTimeAsync(10); expect(band()).toEqual(["lesefehler:Leistungsnachweise"]); zu();
  });
  it("sans la clé de grâce : comme avant, tout de suite", async () => {
    _readFromFuerBank({ "fehler:lesefehler_kanal": "an" }); const zu = beobachten(["ln", "c"], () => Promise.reject(new TypeError("Failed to fetch"))); await vi.advanceTimersByTimeAsync(10); expect(band()).toEqual(["lesefehler:Leistungsnachweise"]); zu();
  });
});

describe("④ au démarrage « wird geladen »", () => {
  it("la phase finit à l'heure, ou dès qu'une lecture tombe", () => {
    _ladephaseSetzen(Date.now()); expect(ladephase()).toBe(true); expect(ladephase(Date.now() + LADEPHASE_MS)).toBe(false);
    leseFehlerMelden("state:conf", { status: 503 }); expect(ladephase()).toBe(false);
  });
  it("la phrase de Josan", () => {
    expect(heuteBueroTeile({ laedt: true }).map((t) => t.text)).toEqual(["Offene Schichten heute werden geladen …", "Wartende Anträge werden geladen …"]);
    expect(heuteBueroTeile({}).map((t) => t.text)).toEqual(["Offene Schichten heute nicht gelesen", "Wartende Anträge nicht gelesen"]);
    expect(heuteBueroTeile({ schichten: 3, antraege: 0, laedt: true }).map((t) => t.zahl)).toEqual([3, 0]);
  });
});
