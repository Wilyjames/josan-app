// ============================================================
//  M2.s-edge · 11.11.2026 — backfill v14, joué en entier (code LIVRÉ).
//   S-EDGE-13 : interrupteur `edge_backfill_streng` (app_config, AUS par défaut).
//     AUS  : le comportement d'hier, mot pour mot (les Konto-Bewegungen du KV
//            s'écrivent, {loeschen:true} part vers backfill_woche_ersetzen).
//     EIN  : {loeschen:true} est refusé (409) AVANT toute écriture ; la phase 2
//            n'écrit AUCUNE ligne dans ma_konto_bewegungen (le compte du
//            salarié — une écriture de paie ne passe pas par ce chemin).
//   Et ce qui doit rester vrai : sans jeton 401 ; sans sonder.vollzugriff 403 ;
//   sans phase 400 ; aucune de ces portes n'écrit ; la fonction n'émet jamais
//   un DELETE direct sur une table.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { ladeFunktion, anfrage, ENV, zaehle, quelle } from "./_welt.js";

const GF = "eeeeeeee-eeee-4eee-8eee-000000000001", LOHN = "eeeeeeee-eeee-4eee-8eee-000000000002";
function welt({ streng = undefined, planung = "kv", quellen = { kraftstoff: "kv", ln: "kv" } } = {}) {
  const w = { env: ENV, jwts: { "J-GF": GF, "J-LOHN": LOHN } };
  const kv = {
    "app:stammdaten": { mitarbeiter: [{ id: "m1", name: "Banc Eins" }] },
    "state:fuelreq": { bewegungen: [{ id: "bw1", maId: "m1", betrag: -25.5, grund: "aufrechnung", notiz: "Banc" }, { id: "bw2", maId: "m1", betrag: 10, grund: "korrektur" }] },
    "state:planindex": [],
    "state:ln": { "KW46|0|1": { st: "angefordert", ts: "2026-11-01T08:00:00Z" } },
    "state:fuhrpark": { fahrzeuge: [{ id: "f1", kennzeichen: "B-AN 1", name: "Banc" }] },
  };
  w.tabellen = {
    profiles: async (a) => (a.einzel ? { data: [{ role: "disposition", drole: "chefin", droles: ["chefin"], aktiv: true }] } : { data: [] }),
    app_state: async (a) => { const k = (a.filter.find((f) => f.startsWith("eq key ")) || "").slice(7); return { data: kv[k] != null ? [{ value: JSON.stringify(kv[k]) }] : [] }; },
    app_config: async (a) => {
      const k = (a.filter.find((f) => f.startsWith("eq key ")) || "").slice(7);
      if (k === "edge_backfill_streng") return streng === "fehler" ? { error: { message: "x" } } : { data: streng === undefined ? [] : [{ value: streng }] };
      if (k === "read_from") return { data: [{ value: { planung, ...quellen } }] };
      return { data: [] };
    },
    schichten: async () => ({ data: [{ id: "uuid-s1", baustelle_id: "uuid-b1" }] }),
    mitarbeiter: async (a) => (a.op === "select" ? { data: [{ id: "uuid-m1", source_key: "m1", name: "Banc Eins" }] } : { data: null }),
  };
  w.rpc = { hat_recht_fuer: async (a) => ({ data: a.p_uid === GF }) };
  return w;
}
const ruf = async (w, body, jwt = "J-GF") => (await ladeFunktion("backfill"))(w)(anfrage(body, { jwt }));
const schreibt = (w) => zaehle(w, (l) => (l.art === "from" && l.op !== "select") || (l.art === "rpc" && !["hat_recht_fuer", "edge_drossel_zaehlen"].includes(l.name)));
const konto = (w) => w.log.filter((l) => l.art === "from" && l.tabelle === "ma_konto_bewegungen");

describe("S-EDGE-13 · interrupteur edge_backfill_streng", () => {
  it("AUS (absent) : comme hier — les deux Konto-Bewegungen du KV s'écrivent", async () => {
    const w = welt();
    const r = await ruf(w, { phase: 2 });
    const k = await r.json();
    expect(r.status).toBe(200);
    expect(k.stats.streng).toBe(false);
    expect(k.stats.version).toBe(14);
    expect(konto(w).filter((l) => l.op === "insert")).toHaveLength(2);
    expect(k.stats.ksBewegungen).toBe(2);
  });
  it("EIN : aucune lecture ni écriture de ma_konto_bewegungen ; le reste de la phase 2 tourne ; c'est compté", async () => {
    for (const wert of [true, "ein", "an", "true"]) {
      const w = welt({ streng: wert });
      const r = await ruf(w, { phase: 2 });
      const k = await r.json();
      expect(r.status).toBe(200);
      expect(k.stats.streng).toBe(true);
      expect(konto(w)).toHaveLength(0);
      expect(k.stats.ksBewegungenGesperrt).toBe(2);
      expect(k.stats.ksBewegungen).toBe(0);
      expect(zaehle(w, (l) => l.art === "from" && l.tabelle === "mitarbeiter" && l.op === "upsert")).toBe(1);
    }
  });
  it("EIN : {loeschen:true} → 409 avant toute écriture ; AUS : la demande arrive à la base comme hier", async () => {
    const w = welt({ streng: "ein" });
    const r = await ruf(w, { phase: 1, loeschen: true });
    expect(r.status).toBe(409);
    expect((await r.json()).grund).toBe("streng_kein_loeschen");
    expect(schreibt(w)).toBe(0);
    const aus = welt();
    const r2 = await ruf(aus, { phase: 1, loeschen: true });
    expect(r2.status).toBe(200);
    expect((await r2.json()).stats.loeschen).toBe(true);
  });
  it("valeur inattendue ou interrupteur illisible = AUS (jamais une panne)", async () => {
    for (const wert of ["vielleicht", 0, null, { a: 1 }, "fehler"]) {
      const w = welt({ streng: wert });
      const r = await ruf(w, { phase: 2 });
      expect(r.status).toBe(200);
      expect((await r.json()).stats.streng).toBe(false);
    }
  });
});

describe("S-EDGE-15 · sous l'interrupteur, une phase ne réécrit pas un domaine qui lit déjà les tables", () => {
  const ln = (w) => w.log.filter((l) => l.art === "from" && l.tabelle === "leistungsnachweise" && l.op === "upsert");
  it("AUS : comme hier — la phase 6 réécrit le LN depuis le KV même si read_from.ln = tables", async () => {
    const w = welt({ quellen: { ln: "tables" } });
    const k = await (await ruf(w, { phase: 6 })).json();
    expect(ln(w)).toHaveLength(1);
    expect(ln(w)[0].daten.status).toBe("angefordert");
    expect(k.stats.gesperrt).toBeUndefined();
  });
  it("EIN + read_from.ln = tables (ou absent) : la phase 6 est sautée et nommée, aucune écriture", async () => {
    for (const quellen of [{ ln: "tables" }, {}, { ln: "dual" }]) {
      const w = welt({ streng: "ein", quellen });
      const r = await ruf(w, { phase: 6 });
      const k = await r.json();
      expect(r.status).toBe(200);
      expect(ln(w)).toHaveLength(0);
      expect(k.stats.gesperrt.p6).toMatch(/read_from\.ln/);
      expect(zaehle(w, (l) => l.art === "from" && l.tabelle === "leistungsnachweise")).toBe(0);
    }
  });
  it("EIN + read_from.ln = kv : la phase 6 tourne", async () => {
    const w = welt({ streng: "ein", quellen: { ln: "kv" } });
    const k = await (await ruf(w, { phase: 6 })).json();
    expect(ln(w)).toHaveLength(1);
    expect(k.stats.gesperrt).toBeUndefined();
  });
  it("EIN + read_from.kraftstoff = tables : les phases 2 et 5 sont sautées (aucun fahrzeuge, aucun tankbeleg écrit)", async () => {
    const w = welt({ streng: "ein", quellen: { kraftstoff: "tables", ln: "kv" } });
    const k = await (await ruf(w, { phase: "alle" }, "J-GF")).json().catch(() => ({}));
    const geschrieben = w.log.filter((l) => l.art === "from" && l.op !== "select").map((l) => l.tabelle);
    expect(geschrieben.filter((t) => /^(fahrzeug|kraftstoff|tankbeleg|ma_konto|fuehrerschein)/.test(t))).toEqual([]);
    expect(Object.keys((k.stats || {}).gesperrt || {}).sort()).toEqual(["p2", "p5"]);
  });
});

describe("ce qui reste vrai · porte et écritures", () => {
  it("sans jeton 401 ; sans sonder.vollzugriff 403 ; sans phase 400 — et rien n'est écrit", async () => {
    const w = welt();
    expect((await ruf(w, { phase: 2 }, null)).status).toBe(401);
    expect((await ruf(w, { phase: 2 }, "J-LOHN")).status).toBe(403);
    expect((await ruf(w, {})).status).toBe(400);
    expect((await ruf(w, { phase: ["1"] })).status).toBe(400);
    expect(schreibt(w)).toBe(0);
  });
  it("phase 1 hors read_from.planung = kv : 409, rien n'est écrit", async () => {
    const w = welt({ planung: "tables" });
    expect((await ruf(w, { phase: 1 })).status).toBe(409);
    expect(schreibt(w)).toBe(0);
  });
  it("la fonction n'émet aucun DELETE direct sur une table", () => {
    const code = quelle("backfill").replace(/\/\/.*$/gm, "");
    expect(code).not.toMatch(/\.delete\(\)/);
  });
});
