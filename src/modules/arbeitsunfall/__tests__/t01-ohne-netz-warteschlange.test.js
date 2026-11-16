// ============================================================
//  T01 · FILE HORS LIGNE (ordre M1 12.11 08:00Z) — une déclaration légale ne se perd pas sans réseau ;
//  données médicales sur téléphone partagé : le minimum, effacé après l'envoi, sous le seul uid du déclarant ;
//  le binaire de la photo n'entre jamais dans la file (n°416). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
vi.mock("../../notifications/repository.js", () => ({ notificationsRepository: { sende: async () => {} } }));
vi.mock("../../../lib/verlauf.js", () => ({ logEreignis: async () => {}, ohneWarten: async (x) => x }));
import * as W from "../warteschlange.js";
import { arbeitsunfallRepository, _bancClientSetzen } from "../repository.js";

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m }; };
let L;
const F = { id: "u-1", am: "2026-11-12T07:40", baustelle: "Bruchsal (erfunden)", hergang: "Hand am Schacht geklemmt", koerperteil: "linke Hand", zeuge: "", ersteHilfe: true, arbeitsunfaehig: false, fotoDatei: "unfall-u-1" };
const NETZ = () => new TypeError("Failed to fetch");
beforeEach(() => { L = mem(); W._lagerSetzen(L); });

describe("① le minimum, sous l'uid du déclarant", () => {
  it("seuls les champs de la RPC sont gardés — ni nom, ni réponse, ni binaire", () => {
    W.einreihen("uid-a", { ...F, ma_name: "Name (erfunden)", foto: { data: "data:image/jpeg;base64,AAAA" }, krankAntragId: "k1" });
    const [e] = W.wartende("uid-a");
    expect(Object.keys(e).sort()).toEqual(Object.keys(F).sort());
    expect(JSON.stringify([...L._m.values()])).not.toMatch(/base64|Name \(erfunden\)/);
  });
  it("un autre compte sur le même téléphone ne voit rien", () => {
    W.einreihen("uid-a", F);
    expect(W.wartende("uid-b")).toEqual([]);
    expect(W.wartende(null)).toEqual([]);
  });
  it("le même id ne fait jamais deux entrées", () => {
    W.einreihen("uid-a", F); W.einreihen("uid-a", { ...F, hergang: "korrigiert" });
    expect(W.wartende("uid-a").map((x) => x.hergang)).toEqual(["korrigiert"]);
  });
});

describe("② rejeu : effacé après l'envoi, gardé sans réseau, marqué sur refus", () => {
  it("pris par le serveur → l'entrée ET la clé disparaissent", async () => {
    W.einreihen("uid-a", F);
    const melden = vi.fn(async (f) => ({ id: f.id }));
    await W.nachholen("uid-a", melden);
    expect(melden).toHaveBeenCalledWith(F);
    expect(L._m.size).toBe(0);
  });
  it("toujours sans réseau → tout reste", async () => {
    W.einreihen("uid-a", F);
    await W.nachholen("uid-a", async () => { throw Object.assign(new Error("x"), { ohneNetz: true }); });
    expect(W.wartende("uid-a")).toHaveLength(1);
  });
  it("refus du serveur → reste, avec le motif, et se retire à la main", async () => {
    W.einreihen("uid-a", F);
    await W.nachholen("uid-a", async () => { throw Object.assign(new Error("Unfallzeit liegt in der Zukunft"), { code: "22023" }); });
    expect(W.wartende("uid-a")[0].fehler).toMatch(/Zukunft/);
    W.entfernen("uid-a", F.id); expect(L._m.size).toBe(0);
  });
});

describe("③ la porte : meldenOderWarten / nachholen, même id rejoué", () => {
  it("sans réseau : { wartet } ; au retour : une seule déclaration, même id, file vide", async () => {
    const appels = []; let netz = false;
    _bancClientSetzen({
      auth: { getSession: async () => ({ data: { session: { user: { id: "uid-a" } } } }) },
      rpc: async (name, args) => { appels.push([name, args.p_id]); if (!netz) throw NETZ(); return { data: { id: args.p_id, ma_name: "x", arbeitsunfaehig: false }, error: null }; },
    });
    const r = await arbeitsunfallRepository.meldenOderWarten(F);
    expect(r).toEqual({ wartet: true, id: "u-1", arbeitsunfaehig: false });
    expect(await arbeitsunfallRepository.wartende()).toEqual([{ id: "u-1", am: F.am, baustelle: F.baustelle, fehler: null }]);
    netz = true;
    await arbeitsunfallRepository.nachholen();
    expect(appels.filter(([n]) => n === "arbeitsunfall_melden").map(([, id]) => id)).toEqual(["u-1", "u-1"]);
    expect(L._m.size).toBe(0);
  });
  it("l'appareil ne peut rien garder (pas de session) → l'erreur « ohne Netz » remonte, rien n'est posé", async () => {
    _bancClientSetzen({ auth: { getSession: async () => ({ data: { session: null } }) }, rpc: async () => { throw NETZ(); } });
    await expect(arbeitsunfallRepository.meldenOderWarten(F)).rejects.toMatchObject({ ohneNetz: true });
    expect(L._m.size).toBe(0);
  });
});
