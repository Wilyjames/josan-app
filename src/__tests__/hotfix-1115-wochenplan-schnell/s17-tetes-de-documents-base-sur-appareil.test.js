// ============================================================
//  HOTFIX 15.11 · LENTEUR (démarrage) — LA LISTE ENTIÈRE DES TÊTES DE
//  DOCUMENTS N'EST PLUS TÉLÉCHARGÉE À CHAQUE DÉMARRAGE.
//  Prod (lecture seule) : 2,2 Mo à chaque démarrage à froid de la Disposition.
//  La base du delta (LOT B2) ne vivait qu'en mémoire. Gardée sur l'appareil,
//  elle fait du démarrage suivant une lecture du delta. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

let konto = "konto-a";
let alterWindow;
beforeEach(() => {
  alterWindow = globalThis.window; konto = "konto-a";
  globalThis.window = { storage: { kontoId: () => konto, subscribe() { return () => {}; } }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
});
afterEach(() => { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; vi.useRealTimers(); });

const { kopfStandLesen, _kopfStandVergessen, KOPF_SEIT_RPC } = await import("../../lib/dokument/kopfStand.js");
const geraet = await import("../../lib/dokument/kopfBasisGeraet.js");

/** Un magasin d'appareil en mémoire, qui copie comme IndexedDB (clone structuré). */
function magazin() {
  const m = { wert: undefined, schreibungen: 0, leerungen: 0 };
  m.lesen = async () => (m.wert === undefined ? undefined : structuredClone(m.wert));
  m.schreiben = async (w) => { m.wert = structuredClone(w); m.schreibungen += 1; };
  m.leeren = async () => { m.wert = undefined; m.leerungen += 1; };
  return m;
}
/** Le serveur : la porte delta, à la lettre de `dokumente_kopf_ausgabe`. */
function server(koepfe, zug) {
  const s = { koepfe, zug, anrufe: [], aendern(id, kopf) { s.zug += 1; s.geaendert.set(id, s.zug); s.koepfe = s.koepfe.map((k) => (k.id === id ? kopf : k)); }, geaendert: new Map() };
  s.rpc = async (name, args) => {
    if (name !== KOPF_SEIT_RPC) return { data: null, error: { code: "PGRST202" }, status: 404 };
    const z = args.p_zug; const kopf = { n: s.koepfe.length, version: 100 + s.zug, am: "2026-11-15T10:00:00Z", zug: s.zug };
    if (z == null || z < 0 || z > s.zug) { const data = { ganz: true, liste: s.koepfe, ...kopf }; s.anrufe.push({ zug: z, ganz: true, zeichen: JSON.stringify(data).length }); return { data, error: null, status: 200 }; }
    const neu = s.koepfe.map((k, pos) => ({ id: k.id, pos, kopf: k })).filter((e) => (s.geaendert.get(e.id) || 0) > z);
    const data = { ganz: false, neu, weg: [], laenge: s.koepfe.length, ...kopf };
    s.anrufe.push({ zug: z, ganz: false, zeichen: JSON.stringify(data).length });
    return { data, error: null, status: 200 };
  };
  return s;
}
const KOEPFE = Array.from({ length: 400 }, (_, i) => ({ id: "dok-" + i, vorlage: "leistungsnachweis", baustelle: "ERFUNDEN-" + i, zustand: "entwurf", text: "x".repeat(200) }));
const neuLaden = () => _kopfStandVergessen();   // un rechargement : la mémoire de la page est vide, l'appareil garde

describe("s17 · la base du delta des têtes survit à un rechargement", () => {
  it("① premier démarrage : lecture entière, gardée sur l'appareil ; démarrage suivant : le delta seul", async () => {
    vi.useFakeTimers();
    const m = magazin(); geraet._kopfBasisBackend(m); neuLaden();
    const s = server(KOEPFE, 7);
    const a = await kopfStandLesen({ rpc: s.rpc });
    expect(a.liste.length).toBe(400);
    expect(s.anrufe).toEqual([{ zug: null, ganz: true, zeichen: s.anrufe[0].zeichen }]);
    await vi.advanceTimersByTimeAsync(geraet.KOPF_BASIS_PAUSE_MS + 10);
    expect(m.schreibungen).toBe(1);
    expect(m.wert.konto).toBe("konto-a"); expect(m.wert.zug).toBe(7);

    neuLaden(); s.aendern("dok-3", { ...KOEPFE[3], zustand: "unterschrieben" });
    const b = await kopfStandLesen({ rpc: s.rpc });
    expect(s.anrufe.length).toBe(2);
    expect(s.anrufe[1].zug).toBe(7);
    expect(s.anrufe[1].ganz).toBe(false);
    expect(s.anrufe[1].zeichen).toBeLessThan(s.anrufe[0].zeichen / 50);   // le delta, pas la liste
    expect(b.liste.length).toBe(400);
    expect(b.liste[3].zustand).toBe("unterschrieben");
    expect(b.liste[4]).toEqual(KOEPFE[4]);
    expect(b.n).toBe(400);
  });

  it("② la base d'un AUTRE compte n'est jamais reprise : lecture entière, et elle est effacée", async () => {
    const m = magazin(); geraet._kopfBasisBackend(m); neuLaden();
    m.wert = { konto: "konto-b", zug: 7, ids: KOEPFE.map((k) => k.id), liste: KOEPFE.map((k) => ({ ...k, baustelle: "FREMD" })), am: Date.now() };
    const s = server(KOEPFE, 7);
    const a = await kopfStandLesen({ rpc: s.rpc });
    expect(s.anrufe[0]).toMatchObject({ zug: null, ganz: true });
    expect(a.liste.some((k) => k.baustelle === "FREMD")).toBe(false);
    expect(m.leerungen).toBe(1);
  });

  it("③ trop vieille, illisible, ou zug inconnu du serveur : lecture entière, comme avant", async () => {
    const m = magazin(); geraet._kopfBasisBackend(m); neuLaden();
    m.wert = { konto: "konto-a", zug: 7, ids: KOEPFE.map((k) => k.id), liste: KOEPFE, am: Date.now() - geraet.KOPF_BASIS_MAX_ALTER_MS - 1000 };
    let s = server(KOEPFE, 7);
    await kopfStandLesen({ rpc: s.rpc });
    expect(s.anrufe[0]).toMatchObject({ zug: null, ganz: true });

    neuLaden(); m.wert = { konto: "konto-a", zug: 7, ids: ["a"], liste: [], am: Date.now() };
    s = server(KOEPFE, 7);
    await kopfStandLesen({ rpc: s.rpc });
    expect(s.anrufe[0]).toMatchObject({ zug: null, ganz: true });

    neuLaden(); m.wert = { konto: "konto-a", zug: 99, ids: KOEPFE.map((k) => k.id), liste: KOEPFE.map((k) => ({ ...k, baustelle: "ALT" })), am: Date.now() };
    s = server(KOEPFE, 7);
    const c = await kopfStandLesen({ rpc: s.rpc });
    expect(s.anrufe[0]).toMatchObject({ zug: 99, ganz: true });   // le serveur ne connaît pas ce zug : il rend tout
    expect(c.liste.some((k) => k.baustelle === "ALT")).toBe(false);
  });

  it("④ un delta qui ne colle pas à la base gardée (longueur) : lecture entière", async () => {
    const m = magazin(); geraet._kopfBasisBackend(m); neuLaden();
    m.wert = { konto: "konto-a", zug: 7, ids: KOEPFE.slice(0, 390).map((k) => k.id), liste: KOEPFE.slice(0, 390), am: Date.now() };
    const s = server(KOEPFE, 7);
    const a = await kopfStandLesen({ rpc: s.rpc });
    expect(s.anrufe.map((x) => [x.zug, x.ganz])).toEqual([[7, false], [null, true]]);
    expect(a.liste.length).toBe(400);
  });

  it("⑤ la session part : rien ne reste sur l'appareil, l'écriture en attente ne part plus", async () => {
    vi.useFakeTimers();
    const m = magazin(); geraet._kopfBasisBackend(m); neuLaden();
    const s = server(KOEPFE, 7);
    await kopfStandLesen({ rpc: s.rpc });
    expect(await geraet.kopfBasisVergessen()).toBe(true);
    await vi.advanceTimersByTimeAsync(geraet.KOPF_BASIS_PAUSE_MS + 10);
    expect(m.schreibungen).toBe(0);
    expect(m.wert).toBe(undefined);
    const gate = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
    //  T44 (16.11, OUI du modérateur — verdict M6 d5me) : 3 → 4. C11
    //  (lesen:spiegel_konto_marke, livré ÉTEINT) ajoute un 4e endroit où le
    //  miroir part : le `vergessen` par défaut de spiegelKontoPruefen, au
    //  changement de compte. La règle ne bouge pas d'un pouce — les DEUX
    //  comptes restent ÉGAUX, donc la base du delta part toujours partout où
    //  le miroir part. Aucune assertion n'est retirée ni affaiblie.
    expect(gate.split("spiegelVergessen(); kontoWerteVergessen(); kopfBasisVergessen();").length - 1).toBe(4);
    expect(gate.split("spiegelVergessen();").length - 1).toBe(4);   // partout où le miroir part, la base part
  });

  it("⑦ la réponse arrive APRÈS la déconnexion : la base de l'ancien compte n'est pas écrite (verdict du contrôle)", async () => {
    vi.useFakeTimers();
    const m = magazin(); geraet._kopfBasisBackend(m); neuLaden();
    const s = server(KOEPFE, 7);
    let frei; const tor = new Promise((r) => { frei = r; });
    const langsam = async (name, args) => { await tor; return s.rpc(name, args); };
    const lesung = kopfStandLesen({ rpc: langsam });
    await vi.advanceTimersByTimeAsync(5);
    konto = null;                                   // la personne se déconnecte pendant que la lecture est en vol
    expect(await geraet.kopfBasisVergessen()).toBe(true);
    frei(); await lesung;
    await vi.advanceTimersByTimeAsync(geraet.KOPF_BASIS_PAUSE_MS + 10);
    expect(m.schreibungen).toBe(0);
    expect(m.wert).toBe(undefined);
  });

  it("⑧ une écriture programmée AVANT la sortie ne part plus après (génération), même si son minuteur a survécu", async () => {
    vi.useFakeTimers();
    const m = magazin(); geraet._kopfBasisBackend(m);
    const gen = geraet.kopfBasisGeneration();
    expect(geraet.kopfBasisMerken({ konto: "konto-a", zug: 1, ids: ["a"], liste: [{ id: "a" }] })).toBe(true);
    await geraet.kopfBasisVergessen();
    expect(geraet.kopfBasisGeneration()).toBe(gen + 1);
    expect(geraet.kopfBasisMerken({ konto: "konto-a", zug: 1, ids: ["a"], liste: [{ id: "a" }] }, { generation: gen })).toBe(false);   // une base née avant la sortie
    await vi.advanceTimersByTimeAsync(geraet.KOPF_BASIS_PAUSE_MS + 10);
    expect(m.schreibungen).toBe(0);
    const q = readFileSync(new URL("../../lib/dokument/kopfStand.js", import.meta.url), "utf8");
    expect(q).toContain("if (basis && !(b && b.zug === basis.zug) && kontoAktuell() === konto) kopfBasisMerken(basis, { generation });");
  });

  it("⑥ sans magasin (navigation privée, node) : rien n'est gardé, rien ne tombe", async () => {
    geraet._kopfBasisBackend(null); neuLaden();
    const s = server(KOEPFE, 7);
    expect((await kopfStandLesen({ rpc: s.rpc })).liste.length).toBe(400);
    expect(await geraet.kopfBasisLaden("konto-a")).toBe(null);
    expect(geraet.kopfBasisMerken({ konto: "konto-a", zug: 1, ids: [], liste: [] })).toBe(false);
    expect(await geraet.kopfBasisVergessen()).toBe(false);
  });
});
