// ============================================================
//  HOTFIX 15.11.2026 · lenteur A1 — LA PORTE DES LIGNES ET LE RESTE PARTENT ENSEMBLE.
//  lib/liesZeile.js, getViele : la porte `kv_zeilen_lesen` était ATTENDUE avant
//  que les clés hors porte ne partent (trace de l'app locale, 430 clés de prod :
//  la grande lecture du démarrage = kv_zeilen_lesen puis kv_tabellen_lesen puis
//  app_state, en série). Les clés hors porte sont connues d'avance : elles
//  partent en même temps. Aucune requête de plus quand la porte sert ses clés.
//   ① liste mêlée : la porte et le reste sont en vol ENSEMBLE ; le reste part
//      une fois, sans les clés de la porte ; le résultat est l'union ;
//   ② la porte rend « blob » pour une de ses clés : celle-là seule repart ;
//   ③ la porte tombe : ses clés se lisent comme avant, rien ne manque ;
//   ④ que des clés de porte / aucune clé de porte : les appels d'avant ;
//   ⑤ le reste tombe : l'erreur remonte, comme avant.
//  ROUGE SANS LE FIX : ① (jamais deux lectures en vol). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { zeilenLesenUmhuellen } from "../../lib/liesZeile.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const A = "chat:konv:b_bank_b1", B = "chat:konv:b_bank_b2", X = "state:bank_x", Y = "state:bank_y";
const blobWert = (k) => ({ value: JSON.stringify({ aus: "blob", k }), version: 3, da: true });
function welt({ tuer = () => [], tuerFehler = false, blobFehler = false } = {}) {
  const z = { tuer: [], blob: [], inFlug: 0, max: 0 };
  const flug = async (f) => { z.inFlug++; z.max = Math.max(z.max, z.inFlug); try { await warte(20); return f(); } finally { z.inFlug--; } };
  const speicher = {
    async get(k) { return blobWert(k); },
    async getViele(keys) { z.blob.push([...keys]); return flug(() => { if (blobFehler) throw new Error("réseau"); return Object.fromEntries(keys.map((k) => [k, blobWert(k)])); }); },
  };
  const rpc = (name, { p_keys }) => { z.tuer.push([...p_keys]); return flug(() => (tuerFehler ? { data: null, error: { code: "08006", message: "réseau" } } : { data: tuer(p_keys), error: null })); };
  zeilenLesenUmhuellen(speicher, { rpc });
  return { speicher, z };
}
const zeile = (k) => ({ key: k, quelle: "zeilen", da: true, value: JSON.stringify({ aus: "zeilen", k }), version: 7, am: "2026-11-15T08:00:00Z" });
const an = () => _readFromFuerBank({ "lies_zeile.chat": "ein", "schreib_zeile.chat": "ein" });
afterEach(() => { _readFromFuerBank(null); });

describe("hotfix 15.11 · A1 — getViele : la porte des lignes et le reste en même temps", () => {
  it("① liste mêlée : ensemble en vol, le reste une seule fois, l'union rendue", async () => {
    an();
    const { speicher, z } = welt({ tuer: (ks) => ks.map(zeile) });
    const r = await speicher.getViele([A, X, B, Y]);
    expect(z.max, "porte et reste en vol ensemble").toBe(2);
    expect(z.tuer).toEqual([[A, B]]);
    expect(z.blob).toEqual([[X, Y]]);
    expect(Object.keys(r).sort()).toEqual([A, B, X, Y].sort());
    expect(r[A].quelle).toBe("zeilen"); expect(r[A].version).toBe(7);
    expect(JSON.parse(r[X].value).aus).toBe("blob");
  });

  it("② « blob » pour une clé de la porte : elle seule repart", async () => {
    an();
    const { speicher, z } = welt({ tuer: (ks) => ks.map((k) => (k === B ? { key: k, quelle: "blob", grund: "form" } : zeile(k))) });
    const r = await speicher.getViele([A, X, B]);
    expect(z.blob.map((l) => [...l].sort())).toEqual([[X], [B]]);
    expect(r[A].quelle).toBe("zeilen"); expect(JSON.parse(r[B].value).aus).toBe("blob"); expect(JSON.parse(r[X].value).aus).toBe("blob");
  });

  it("③ la porte tombe : ses clés se lisent au blob, rien ne manque", async () => {
    an();
    const { speicher, z } = welt({ tuerFehler: true });
    const r = await speicher.getViele([A, X, B, Y]);
    expect(Object.keys(r).sort()).toEqual([A, B, X, Y].sort());
    expect(z.blob.flat().sort()).toEqual([A, B, X, Y].sort());
    for (const k of [A, B, X, Y]) expect(JSON.parse(r[k].value).aus).toBe("blob");
  });

  it("④ que des clés de porte, ou aucune : les appels d'avant", async () => {
    an();
    const nur = welt({ tuer: (ks) => ks.map(zeile) });
    await nur.speicher.getViele([A, B]);
    expect(nur.z.tuer).toEqual([[A, B]]); expect(nur.z.blob).toEqual([]);
    const ohne = welt();
    await ohne.speicher.getViele([X, Y]);
    expect(ohne.z.tuer).toEqual([]); expect(ohne.z.blob).toEqual([[X, Y]]);
  });

  it("⑤ le reste tombe : l'erreur remonte", async () => {
    an();
    const { speicher } = welt({ tuer: (ks) => ks.map(zeile), blobFehler: true });
    await expect(speicher.getViele([A, X])).rejects.toThrow("réseau");
  });
});
