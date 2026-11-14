// tl-l-02 (12.11.2026, M2.fautes-app) — CAUSE, sans navigateur. frische.js règle ③ : toute requête « d'écriture »
// oublie la famille « rpc: ». Le tri lecture/écriture se fait au NOM de la porte (`istLeseRpc`) : /_lesen$|_lesbar$|^meine_/,
// LESE_RPCS, VOLATILE_LESER, TEAM_LESER. Une porte de LECTURE au nom hors règle part comme une écriture et vide le cache
// de Kommunikation › Team. Ce banc rejoue `frischeFetch` réel : Team lu, puis une porte, puis Team relu.
// Sans le patch : 4 rouges (une par porte de lecture) ; avec le patch (frische.js l.108, une ligne remplacée) : 6/6.
import { describe, it, expect, beforeEach, vi } from "vitest";
const KARTE = vi.hoisted(() => ({ an: true }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => (k === "lesen:frische_15s" ? KARTE.an : false) }));
import { frischeFetch, frischSitzungWechsel, istLeseRpc } from "../../lib/frische.js";

const BASE = "https://x.supabase.co/rest/v1/rpc/";
let anfragen;
const netz = (u) => { anfragen.push(String(u).replace(BASE, "")); return Promise.resolve(new Response("[]", { status: 200 })); };
const post = (f, name) => f(BASE + name, { method: "POST", body: "{}", headers: { authorization: "Bearer t" } });

beforeEach(() => { anfragen = []; frischSitzungWechsel(); KARTE.an = true; });

// Portes de LECTURE appelées par l'app, dont le nom échappe à `istLeseRpc` (relevé src/, 12.11) :
const LESER_HORS_REGLE = ["chat_faden_bilanz", "chat_ungelesen_tabellen", "waechter_uhr_stand", "betriebsdaten_zaehlen"];   // toutes STABLE en base (migrations) ; kollision_zaehlen écrit (compteur), elle reste une écriture

describe("tl-l-02 · une porte de lecture prise pour une écriture vide le cache de Team", () => {
  it("témoin : Team relu sans rien entre deux → 1 seule requête", async () => {
    const f = frischeFetch(netz);
    await post(f, "team_alle_lesen"); await post(f, "team_alle_lesen");
    expect(anfragen).toEqual(["team_alle_lesen"]);
  });
  for (const r of LESER_HORS_REGLE) {
    it(`${r} (lecture) ne doit pas faire relire Team`, async () => {
      const f = frischeFetch(netz);
      await post(f, "team_alle_lesen"); await post(f, r); await post(f, "team_alle_lesen");
      expect(anfragen.filter((a) => a === "team_alle_lesen"), `${r} classée ${istLeseRpc(r) ? "lecture" : "ÉCRITURE"}`).toHaveLength(1);
    });
  }
  it("une vraie écriture (glocke_lesestand, kollision_zaehlen) vide le cache, comme la règle ③ le veut", async () => {
    const f = frischeFetch(netz);
    await post(f, "team_alle_lesen"); await post(f, "glocke_lesestand"); await post(f, "team_alle_lesen"); await post(f, "kollision_zaehlen"); await post(f, "team_alle_lesen");
    expect(anfragen.filter((a) => a === "team_alle_lesen")).toHaveLength(3);
  });
});
