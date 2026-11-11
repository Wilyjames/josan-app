// ============================================================
//  PROFILS-1111 · off-l (hors ligne + PWA, axe LENTEUR) — PR-off-l-01 · BANC ROUGE VOULU.
//
//  LE REJEU DE LA FILE HORS LIGNE COÛTE LE CARRÉ DU NOMBRE D'ENTRÉES, EN OCTETS DE DISQUE.
//
//  La file vit dans UNE clé de localStorage (« ausstand:schreiben », src/lib/storage.js:931) :
//   · `ausstandLesen` (storage.js:934-939) relit le TEXTE ENTIER du disque à chaque appel pour savoir si un
//     autre onglet l'a changé (`plattePruefen`, storage.js:3061-3068 : `localStorage.getItem` + comparaison) ;
//   · `ausstandErledigt` (storage.js:1331-1337) puis `ausstandSchreiben` (storage.js:952-957) re-sérialisent et
//     réécrivent la file ENTIÈRE après CHAQUE entrée partie.
//  Pour N entrées de taille s : ≈ N²·s/2 octets écrits et k·N²·s/2 octets relus, en synchrone, sur le fil de
//  l'écran, pendant le retour du réseau. Un rejeu linéaire écrit la file un nombre CONSTANT de fois.
//
//  Le banc ne borne aucun TEMPS : il compte des octets et des appels. Rouge aujourd'hui (①②③), vert quand le
//  rejeu ne réécrit / ne relit plus la file entière par entrée (p. ex. l'interrupteur `v2:outbox_idb`, une
//  entrée par clé en IndexedDB — lib/outboxIdb.js — ou une écriture groupée en fin de passe).
//  Témoin vert ⓪ : tout part, la file est vide. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const AUSSTAND = "ausstand:schreiben";
const N = 60;

function umgebung() {
  const lager = new Map(); const server = new Map();
  const zustand = { offline: false };
  const zaehler = { get: 0, getOctets: 0, set: 0, setOctets: 0 };
  vi.stubGlobal("localStorage", {
    getItem: (k) => { const v = lager.has(k) ? lager.get(k) : null; if (k === AUSSTAND) { zaehler.get++; zaehler.getOctets += v ? v.length : 0; } return v; },
    setItem: (k, v) => { if (k === AUSSTAND) { zaehler.set++; zaehler.setOctets += String(v).length; } lager.set(k, String(v)); },
    removeItem: (k) => lager.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      kontoId: () => "konto-banc",
      async get(k) { if (zustand.offline) throw new Error("kein Netz"); return server.has(k) ? { value: server.get(k) } : null; },
      async set(k, v) { if (zustand.offline) throw new Error("kein Netz"); server.set(k, v); },
    },
  });
  return { lager, server, zustand, zaehler };
}

let U;
beforeEach(() => { U = umgebung(); vi.resetModules(); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function rejeu() {
  const S = await import("../../lib/storage.js");
  U.zustand.offline = true;
  for (let i = 0; i < N; i++) await S.sSet("state:offl-banc-" + i, { nr: i, text: "x".repeat(180) });
  const anfang = (U.lager.get(AUSSTAND) || "").length;
  const wartend = S.ausstehendeSchreibungen().length;
  U.zustand.offline = false;
  Object.assign(U.zaehler, { get: 0, getOctets: 0, set: 0, setOctets: 0 });
  const r = await S.ausstandSenden();
  return { S, r, anfang, wartend, z: { ...U.zaehler } };
}

describe("PR-off-l-01 · rejeu de la file hors ligne : octets de disque par entrée", () => {
  it("⓪ témoin : les " + N + " entrées partent, la file est vide", async () => {
    const { S, r, wartend } = await rejeu();
    expect(wartend, "les entrées attendaient").toBe(N);
    expect(r.gesendet, "toutes parties").toBe(N);
    expect(S.ausstehendeSchreibungen(), "file vide").toEqual([]);
    expect(U.server.size, "arrivées au serveur").toBe(N);
  });

  it("① ROUGE VOULU : le rejeu n'écrit pas plus de 3 fois la taille de la file sur le disque", async () => {
    const { anfang, z } = await rejeu();
    console.info(`[PR-off-l-01] N=${N} · file ${anfang} o · écrit ${z.setOctets} o en ${z.set} setItem (×${(z.setOctets / anfang).toFixed(1)}) · relu ${z.getOctets} o en ${z.get} getItem (×${(z.getOctets / anfang).toFixed(1)})`);
    expect(z.setOctets, `octets écrits (${z.setOctets}) pour une file de ${anfang} o`).toBeLessThanOrEqual(3 * anfang);
  });

  it("② ROUGE VOULU : le rejeu ne réécrit pas la file une fois par entrée", async () => {
    const { z } = await rejeu();
    expect(z.set, `setItem de la file entière pendant le rejeu de ${N} entrées`).toBeLessThan(N);
  });

  it("③ ROUGE VOULU : le rejeu ne relit pas plus de 10 fois la taille de la file depuis le disque", async () => {
    const { anfang, z } = await rejeu();
    expect(z.getOctets, `octets relus (${z.getOctets}) pour une file de ${anfang} o`).toBeLessThanOrEqual(10 * anfang);
  });
});
