// ============================================================
//  T44 · I2 (17.11.2026, M6.DIAG) — LE CANAL D'ERREURS DES REQUÊTES, NOMMÉ.
//  TRAIN-42 P2 I2 : « Canal d'erreurs des requêtes (meta.lesefehler) nommé
//  dans « Quelle fehlt » ». Au gel : une lecture sGet tombée va à la bande
//  « Quelle fehlt » (lib/leseFehler.js) ; une requête useQuery tombée, NON —
//  0 « meta.lesefehler » dans src. Clé fehler:lesefehler_kanal, livrée AUS.
//   ① la clé et son lecteur ;
//   ② AUS : une requête tombée ne touche pas la bande (le gel) ;
//   ③ AN : la requête tombée est NOMMÉE dans la bande (meta.lesefehler, sinon
//      le nom du module de sa queryKey) ; une lecture réussie l'efface ;
//      deux requêtes du même nom : la bande reste tant qu'une est tombée ;
//   ④ ce qui n'est PAS un Lesefehler : 401/403/42501 (droit), hors ligne,
//      une racine inconnue sans meta ;
//   ⑤ le texte de la bande et le branchement dans queryClient.js.
// ============================================================
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { QueryClient } from "@tanstack/react-query";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as K from "../../lib/lesefehlerKanal.js";
import { quelleFehltListe, quelleWiederDa } from "../../lib/kvEigen.js";
import { schluesselText } from "../../lib/kollisionsText.js";

const KLEF = "fehler:lesefehler_kanal";
const ROOT = new URL("../../../", import.meta.url).pathname;
let client; let ab;
const neu = () => { client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 60_000 } } }); ab = K.kanalAnschliessen(client); };
const fehler = (status, code) => Object.assign(new Error("kaputt"), status ? { status } : {}, code ? { code } : {});
const holen = (key, fn, meta) => client.fetchQuery({ queryKey: key, queryFn: fn, ...(meta ? { meta } : {}) }).catch(() => null);
const band = () => quelleFehltListe().filter((k) => k.startsWith("lesefehler:"));

beforeEach(() => { for (const k of quelleFehltListe()) quelleWiederDa(k); neu(); });
afterEach(() => { if (ab) ab(); _readFromFuerBank(null); K._kanalVergessen(); for (const k of quelleFehltListe()) quelleWiederDa(k); });

describe("I2 ① la clé, livrée AUS", () => {
  it("le nom de la clé", () => expect(K.LESEFEHLER_KANAL).toBe(KLEF));
  it("AUS : carte vide, absente, « ein », « aus » → faux ; « an » → vrai", () => {
    for (const k of [null, {}, { [KLEF]: "ein" }, { [KLEF]: "aus" }]) { _readFromFuerBank(k); expect(K.lesefehlerKanalAn()).toBe(false); }
    _readFromFuerBank({ [KLEF]: "an" }); expect(K.lesefehlerKanalAn()).toBe(true);
  });
});

describe("I2 ② AUS : le gel", () => {
  it("une requête tombée, même nommée, ne touche pas la bande", async () => {
    _readFromFuerBank({});
    await holen(["dokumente", "liste"], () => Promise.reject(fehler(500)), { lesefehler: "Dokumente" });
    await holen(["kraftstoff", "belege"], () => Promise.reject(fehler(500)));
    expect(band()).toEqual([]);
  });
});

describe("I2 ③ AN : la requête tombée est nommée dans « Quelle fehlt »", () => {
  beforeEach(() => _readFromFuerBank({ [KLEF]: "an" }));
  it("meta.lesefehler donne le nom", async () => {
    await holen(["dokumente", "liste"], () => Promise.reject(fehler(500)), { lesefehler: "Dokumente" });
    expect(band()).toEqual(["lesefehler:Dokumente"]);
  });
  it("sans meta : le nom du module de la queryKey", async () => {
    await holen(["kraftstoff", "belege"], () => Promise.reject(fehler(503)));
    expect(band()).toEqual(["lesefehler:Kraftstoff"]);
    expect(K.lesefehlerName({ queryKey: ["verwaltung", "x"] })).toBe("Verwaltung");
    expect(K.lesefehlerName({ queryKey: ["verwaltung"], meta: { lesefehler: "Fristen" } })).toBe("Fristen");
  });
  it("une lecture réussie efface la bande", async () => {
    await holen(["ln", "a"], () => Promise.reject(fehler(500)));
    expect(band()).toEqual(["lesefehler:Leistungsnachweise"]);
    await holen(["ln", "a"], () => Promise.resolve([1]));
    expect(band()).toEqual([]);
  });
  it("deux requêtes du même nom : la bande reste tant qu'une est tombée", async () => {
    await holen(["material", "a"], () => Promise.reject(fehler(500)));
    await holen(["material", "b"], () => Promise.reject(fehler(500)));
    await holen(["material", "a"], () => Promise.resolve([]));
    expect(band()).toEqual(["lesefehler:Material"]);
    await holen(["material", "b"], () => Promise.resolve([]));
    expect(band()).toEqual([]);
  });
});

describe("I2 ④ ce qui n'est pas un Lesefehler", () => {
  beforeEach(() => _readFromFuerBank({ [KLEF]: "an" }));
  it("un refus de droit (401, 403, 42501) ne va pas à la bande", async () => {
    await holen(["verwaltung", "a"], () => Promise.reject(fehler(401)));
    await holen(["verwaltung", "b"], () => Promise.reject(fehler(403)));
    await holen(["verwaltung", "c"], () => Promise.reject(fehler(null, "42501")));
    expect(band()).toEqual([]);
  });
  it("hors ligne : la bande « Offline » le dit déjà", async () => {
    const vorher = Object.getOwnPropertyDescriptor(globalThis.navigator || {}, "onLine");
    const nav = globalThis.navigator; Object.defineProperty(nav, "onLine", { configurable: true, get: () => false });
    try { await holen(["ln", "a"], () => Promise.reject(fehler(500))); expect(band()).toEqual([]); }
    finally { if (vorher) Object.defineProperty(nav, "onLine", vorher); else delete nav.onLine; }
  });
  it("une racine inconnue sans meta : rien", async () => {
    await holen(["chat-unread", "x"], () => Promise.reject(fehler(500)));
    expect(band()).toEqual([]);
  });
});

describe("I2 ⑤ le texte et le branchement", () => {
  it("la bande dit le nom, pas la clé brute", () => {
    expect(schluesselText("lesefehler:Dokumente").text).toBe("Dokumente");
  });
  it("queryClient.js branche le canal sur le client de l'app", () => {
    const q = readFileSync(ROOT + "src/data/queryClient.js", "utf8");
    expect(q).toMatch(/kanalAnschliessen\(queryClient\)/);
  });
});
