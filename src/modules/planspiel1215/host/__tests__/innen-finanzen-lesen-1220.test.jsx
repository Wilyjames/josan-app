// ============================================================
//  PS-C2 · 20.12.2026 — banc de fix:planspiel_innen_finanzen_lesen_1220 (host/innenFinanzenLesen1220.js + innenQuellenJe.js) :
//   ① clé AUS : innenQuellenJe rend le MÊME objet, rien n'est lu ; le rendu (JSON + renderToStaticMarkup) de l'intérieur Finanzen est
//      identique à l'octet au rendu clé ABSENTE, calculé dans le même processus (méthode 03:02Z ; plus de capture figée) ;
//   ② clé AN : le dépôt de lecture remplit l'intérieur (colonnes permises seulement ; montants de FACTURES CLIENTS, jamais de paie) ;
//   ③ données absentes (null, échec, forme illisible) → « rechnreg: nicht gelesen », jamais 0 ; registre lu à 0 ligne → 0 réel ;
//   ④ profil sans la vue Finanzen : rien n'est lu ; la clé AN ne change pas un autre domaine ;
//   ⑤ AUCUNE écriture : sSet jamais appelé, seule la clé state:rechnreg est lue, le dépôt n'a aucune méthode d'écriture, la source
//      n'importe aucun module de l'app ni de paie.
//  DONNÉES INVENTÉES (« (erfunden) »).
// ============================================================
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

const gelesen = [];
const geschrieben = [];
let rohWert = null;
let leseFehler = false;
vi.mock("../../../../lib/storage.js", async (orig) => {
  const o = await orig();
  return {
    ...o,
    sGet: async (k, fb, ...rest) => {
      if (k === "state:rechnreg") { gelesen.push(k); if (leseFehler) throw new Error("x (erfunden)"); return rohWert === undefined ? fb : JSON.parse(JSON.stringify(rohWert)); }
      return o.sGet(k, fb, ...rest);
    },
    sSet: async (k, ...rest) => { geschrieben.push(k); return o.sSet(k, ...rest); },
  };
});

const { innenQuellenJe, JE_DOMAENE } = await import("../innenQuellenJe.js");
const { innenLesen } = await import("../innen.js");
const { FINANZEN_LESEN_SCHALTER, RECHNREG_KEY, RECHNREG_FELDER, rechnungsausgangAufbereiten, finanzenLesenAn, rechnungsausgangLeseRepository } = await import("../innenFinanzenLesen1220.js");
const InnenAnsicht = (await import("../../lesen/innen/ansicht/InnenAnsicht.jsx")).default;

const SCHALTER = "fix:planspiel_innen_finanzen_lesen_1220";
const SPAETER = "planspiel:innen_modell_1222";   // clé née le 22.12, qui lit ces sources par elle-même : hors de « toutes les autres clés comme avant »
const aus = (k) => k !== SCHALTER && k !== SPAETER;
const an = () => true;
const QUELLEN = () => ({ karte: {}, mitarbeiter: [{ id: "m1", name: "Person A (erfunden)" }], baustellen: [{ id: "b1", name: "Nordring 12 (erfunden)" }] });
const REF = { domaene: "finanzen" };
const ng = (r) => ((r && r.modell && r.modell.nichtGelesen) || []).map((x) => x.id);
const mit = (p, lesen = {}) => ({ profil: p, heute: "2026-12-18", quellen: QUELLEN(), ...lesen });
const html = (r) => renderToStaticMarkup(React.createElement(InnenAnsicht, { innen: r.modell }));

const ROH = () => ({
  stand: "2026-12-10T08:00:00.000Z",
  rows: [
    { nr: "R-1001", datum: "2026-12-01", anr: "A-100", von: "2026-11-01", bis: "2026-11-30", netto: 1000, brutto: 1190, eingB: 0, offen: 1190, kunde: "Kunde X (erfunden)", baustelle: "Nordring 12 (erfunden)", faellig: "2026-12-31", status: "offen",
      interneNotiz: "GEHEIME-NOTIZ (erfunden)", marge: 4242, mitarbeiter: "GEHEIM-MA (erfunden)" },
    { nr: "R-1002", datum: "2026-12-02", netto: 500, brutto: 595, eingB: 595, offen: 0, kunde: "Kunde Y (erfunden)", status: "bezahlt", faellig: "2026-12-20" },
    "keine Zeile (erfunden)",
  ],
});

beforeEach(() => { gelesen.length = 0; geschrieben.length = 0; rohWert = ROH(); leseFehler = false; });

describe("① clé AUS : octet", () => {
  it("innenQuellenJe rend le MÊME objet et ne lit rien ; innenLesen = celui d'avant (identité)", async () => {
    const basis = { karte: {} };
    expect(await innenQuellenJe("finanzen", basis, { an: aus, rechte: ["finanzen"], mod: { ANSICHTEN: ["finanzen"] } })).toBe(basis);
    expect(gelesen).toEqual([]);
    for (const p of ["chefin", "statistiker", "einsatzleiter", "mitarbeiter"]) {
      const neu = await innenLesen(REF, mit(p, { an: aus }));
      const alt = await innenLesen(REF, mit(p, { an: aus, jeLaden: async (d, b) => b }));
      expect(neu).toEqual(alt);
    }
    expect(gelesen).toEqual([]);
    expect(geschrieben).toEqual([]);
  });

  // Méthode 03:02Z : la référence est calculée ICI, dans ce processus = le rendu avec la clé du lot ABSENTE (toutes les autres clés comme
  // avant). Aucune capture figée, aucun fichier lu, aucun processus fils.
  const PROFILE = ["chefin", "statistiker", "einsatzleiter", "mitarbeiter"];
  const LESER_AUS = {
    "absente": (k) => (k === SCHALTER ? undefined : k !== SPAETER),
    "aus": (k) => (k === SCHALTER ? "aus" : k !== SPAETER),
    "AUS": (k) => (k === SCHALTER ? "AUS" : k !== SPAETER),
    "« »": (k) => (k === SCHALTER ? "" : k !== SPAETER),
    "lecteur qui lève": (k) => { if (k === SCHALTER) throw new Error("x (erfunden)"); return k !== SPAETER; },
    "illisible {}": (k) => (k === SCHALTER ? { an: true } : k !== SPAETER),
    "illisible \"true\"": (k) => (k === SCHALTER ? "true" : k !== SPAETER),
    "false": aus,
  };
  const rendu = async (lesenAn) => {
    const out = [];
    for (const profil of PROFILE) {
      const r = await innenLesen(REF, { profil, heute: "2026-12-18", an: lesenAn, quellen: QUELLEN() });
      out.push(profil + "\n" + JSON.stringify(r) + "\n" + (r && r.modell ? html(r) : "-"));
    }
    return out.join("\n=====\n");
  };
  const octetChange = (s) => { const i = Math.floor(s.length / 2); return s.slice(0, i) + String.fromCharCode(s.charCodeAt(i) ^ 1) + s.slice(i + 1); };

  it("le rendu (JSON + renderToStaticMarkup) de chaque profil, pour chaque variante AUS, est identique à l'octet au rendu clé ABSENTE (même processus)", async () => {
    const referenz = await rendu(LESER_AUS["absente"]);
    expect(referenz.split("\n=====\n").map((b) => b.split("\n")[0])).toEqual(PROFILE);
    for (const [name, lesenAn] of Object.entries(LESER_AUS)) expect(await rendu(lesenAn), name).toBe(referenz);
    expect(gelesen).toEqual([]);
    expect(geschrieben).toEqual([]);
    // contre-épreuves : un octet changé dans la référence fait rougir la comparaison ; clé AN, le rendu change
    const kaputt = octetChange(referenz);
    expect(kaputt).not.toBe(referenz);
    expect(await rendu(LESER_AUS["absente"])).not.toBe(kaputt);
    expect(await rendu(an)).not.toBe(referenz);
  });

  it("IDENTITÉ à clé AUS : pour chaque variante, innenQuellenJe rend le MÊME objet (toBe) et ne lit rien", async () => {
    for (const [name, lesenAn] of Object.entries(LESER_AUS)) {
      const basis = { karte: {} };
      expect(await innenQuellenJe("finanzen", basis, { an: lesenAn, rechte: ["finanzen"], mod: { ANSICHTEN: ["finanzen"] } }), name).toBe(basis);
      expect(finanzenLesenAn(lesenAn), name).toBe(false);
    }
    expect(gelesen).toEqual([]);
    const basis = { karte: {} };
    expect(await innenQuellenJe("finanzen", basis, { an, rechte: ["finanzen"], mod: { ANSICHTEN: ["finanzen"] } })).not.toBe(basis);
  });

  it("clé illisible, « an » en texte ou autre que vrai = AUS", () => {
    for (const a of [() => "an", () => 1, () => { throw new Error("x"); }, null, undefined]) expect(finanzenLesenAn(a)).toBe(false);
    expect(finanzenLesenAn(an)).toBe(true);
    expect(FINANZEN_LESEN_SCHALTER).toBe(SCHALTER);
    expect(RECHNREG_KEY).toBe("state:rechnreg");
  });
});

describe("② clé AN : le dépôt de lecture remplit l'intérieur", () => {
  it("source posée avec son heure ; les factures sortent avec leur état ; aucune colonne hors liste", async () => {
    const q = await innenQuellenJe("finanzen", { karte: {} }, { an, rechte: ["finanzen"], mod: { ANSICHTEN: ["finanzen"] }, jetzt: () => "2026-12-20T02:00:00.000Z" });
    expect(q.rechnreg.rows.map((r) => r.nr)).toEqual(["R-1001", "R-1002"]);
    for (const r of q.rechnreg.rows) for (const k of Object.keys(r)) expect(RECHNREG_FELDER).toContain(k);
    expect(q.rechnreg.stand).toBe("2026-12-10T08:00:00.000Z");
    expect(q.quellenAm).toEqual({ rechnreg: "2026-12-20T02:00:00.000Z" });
    expect(gelesen).toEqual([RECHNREG_KEY]);

    const r = await innenLesen(REF, mit("chefin", { an }));
    expect(r.art).toBe("innen");
    expect(ng(r)).not.toContain("rechnreg");
    expect(r.modell.stand.quellen.rechnreg).toBe("gelesen");
    expect(r.modell.objekte.map((o) => o.id)).toEqual(["rechnung:R-1001", "rechnung:R-1002"]);
    expect(r.modell.objekte.map((o) => o.zustand)).toEqual(["offen", "bezahlt"]);
    expect(r.modell.stand.rechnungen).toEqual({ anzahl: 2, offen: 1, ueberfaellig: 0, bezahlt: 1, storniert: 0, gutschrift: 0 });
    const blob = JSON.stringify(r) + html(r);
    for (const verboten of ["GEHEIME-NOTIZ", "GEHEIM-MA", "4242"]) expect(blob, verboten).not.toContain(verboten);
  });

  it("clé AN ≠ AUS : la source passe de « nicht gelesen » à « gelesen », le rendu change seulement par ce qu'il lit", async () => {
    const ohne = await innenLesen(REF, mit("chefin", { an: aus }));
    const mitAn = await innenLesen(REF, mit("chefin", { an }));
    expect(ng(ohne)).toContain("rechnreg");
    expect(ng(mitAn)).not.toContain("rechnreg");
    expect(html(ohne)).not.toBe(html(mitAn));
  });
});

describe("③ données absentes → « nicht gelesen », jamais 0", () => {
  it("valeur absente (null), forme illisible, échec de lecture : la source n'est pas posée", async () => {
    for (const roh of [null, undefined, "x", { rows: "x" }, { stand: "s" }, []]) {
      rohWert = roh;
      const q = await innenQuellenJe("finanzen", {}, { an, rechte: ["finanzen"], mod: { ANSICHTEN: ["finanzen"] } });
      expect("rechnreg" in q, JSON.stringify(roh)).toBe(false);
      expect(q.quellenAm).toEqual({});
      const r = await innenLesen(REF, mit("chefin", { an }));
      expect(ng(r)).toContain("rechnreg");
      expect(r.modell.stand.quellen.rechnreg).toBe("nicht gelesen");
      expect(r.modell.stand.rechnungen).toBe("nicht gelesen");
    }
    leseFehler = true;
    const r = await innenLesen(REF, mit("chefin", { an }));
    expect(ng(r)).toContain("rechnreg");
    expect(await rechnungsausgangLeseRepository.lesen(async () => { throw new Error("x"); })).toBe(null);
  });

  it("un registre lu à 0 ligne est un vrai « 0 Rechnungen » : gelesen, 0 objet", async () => {
    rohWert = { stand: "", rows: [] };
    const r = await innenLesen(REF, mit("chefin", { an }));
    expect(ng(r)).not.toContain("rechnreg");
    expect(r.modell.objekte).toEqual([]);
    expect(r.modell.stand.rechnungen.anzahl).toBe(0);
  });

  it("rechnungsausgangAufbereiten est pur : n'écrit pas dans son entrée, ne garde que les colonnes permises", () => {
    const roh = ROH(); const kopie = JSON.stringify(roh);
    const a = rechnungsausgangAufbereiten(roh);
    expect(JSON.stringify(roh)).toBe(kopie);
    expect(a.rows[0]).toEqual({ nr: "R-1001", datum: "2026-12-01", anr: "A-100", von: "2026-11-01", bis: "2026-11-30", netto: 1000, brutto: 1190, eingB: 0, offen: 1190,
      kunde: "Kunde X (erfunden)", baustelle: "Nordring 12 (erfunden)", faellig: "2026-12-31", status: "offen" });
    expect(a.rows.length).toBe(2);
  });
});

describe("④ droits et portée", () => {
  it("profil sans la vue Finanzen (ou sans module) : rien n'est lu", async () => {
    const basis = {};
    expect(await innenQuellenJe("finanzen", basis, { an, rechte: ["fuel"], mod: { ANSICHTEN: ["finanzen"] } })).toBe(basis);
    expect(await innenQuellenJe("finanzen", basis, { an, rechte: ["finanzen"], mod: null })).toBe(basis);
    expect(gelesen).toEqual([]);
    const r = await innenLesen(REF, mit("mitarbeiter", { an }));
    expect(["verweigert", "innen"]).toContain(r.art);
    if (r.art === "innen") expect(r.modell.objekte.length).toBe(0);
  });
  it("la clé AN ne touche aucun autre domaine ni un plan donné ; la table d'hier est inchangée", async () => {
    const basis = {};
    expect(await innenQuellenJe("signale", basis, { an, rechte: ["finanzen"], mod: { ANSICHTEN: ["finanzen"] } })).toBe(basis);
    const spion = vi.fn(async () => ({ rows: [] }));
    const q = await innenQuellenJe("finanzen", {}, { an, rechte: ["finanzen"], mod: { ANSICHTEN: ["finanzen"] }, je: { finanzen: { rechnreg: spion } } });
    expect(spion).toHaveBeenCalledTimes(1);
    expect(q.rechnreg).toEqual({ rows: [] });
    expect(gelesen).toEqual([]);
    expect(Object.keys(JE_DOMAENE)).not.toContain("finanzen");
  });
});

describe("⑤ aucune écriture", () => {
  it("clé AN : sSet jamais appelé, seule la clé state:rechnreg est lue, le dépôt n'a que « lesen »", async () => {
    await innenLesen(REF, mit("chefin", { an }));
    await innenLesen(REF, mit("statistiker", { an }));
    expect(geschrieben).toEqual([]);
    expect([...new Set(gelesen)]).toEqual([RECHNREG_KEY]);
    expect(Object.keys(rechnungsausgangLeseRepository)).toEqual(["lesen"]);
  });
  it("la source : aucun module de l'app ni de paie, aucune écriture, aucun montant de paie", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../innenFinanzenLesen1220.js"), "utf8").replace(/\/\/.*$/gm, "");
    expect(src).not.toMatch(/\b(sSet|sDel|sSeriell|speichern|anlegen|setzen|loeschen|schreiben|update|insert|upsert|delete|rpc|mutate|fetch|post)\(/);
    expect(src).not.toMatch(/import\([^)]*(lohn|geld|rechnungRepository|abschluss|verwaltung)|from "[^"]*(lohn|geld|rechnungRepository|abschluss|verwaltung)/i);
    expect(src).not.toMatch(/notifications|queryClient|outbox/i);
    expect([...src.matchAll(/import\("([^"]+)"\)/g)].map((m) => m[1])).toEqual(["../../../lib/storage.js", "./rechnregZahlung1223.js"]);   // K2 23.12. : le Zahlungseingang, lecture seule, sa propre clé et son propre banc
    expect([...src.matchAll(/m\.(\w+)\(/g)].map((m) => m[1])).toEqual(["sGet"]);
    const je = fs.readFileSync(path.resolve(__dirname, "../innenQuellenJe.js"), "utf8");
    expect(je).not.toMatch(/\.(speichern|anlegen|setzen|loeschen|schreiben|update|insert|upsert)\(/);
  });
});
