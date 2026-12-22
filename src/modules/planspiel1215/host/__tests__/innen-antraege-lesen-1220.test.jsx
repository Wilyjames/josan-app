// ============================================================
//  PS-C1 · 20.12.2026 — banc de fix:planspiel_innen_antraege_lesen_1220 (host/innenAntraegeLesen1220.js + innenQuellenJe.js) :
//   ① clé AUS : innenQuellenJe rend le MÊME objet, rien n'est lu ; le rendu (JSON + renderToStaticMarkup) de l'intérieur Anträge est
//      identique à l'octet au rendu clé ABSENTE, calculé dans le même processus (méthode 03:02Z ; plus de capture figée) ;
//   ② clé AN : la lecture remplit l'intérieur (seulement les champs permis ; Vorschuss, supprimés, betrag/grund : nulle part) ;
//   ③ données absentes (null, échec, forme illisible) → « antraege: nicht gelesen », jamais 0 ; liste vide LUE → « 0 » réel ;
//   ④ profil sans la vue « antr » : rien n'est lu ; la clé AN ne change pas un autre domaine ;
//   ⑤ AUCUNE écriture : sSet jamais appelé, seule la clé state:sonstige_antraege est lue, la source n'importe aucun dépôt
//      d'écriture ni module de paie, n'appelle ni Schicht-Abgleich ni file d'envoi.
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
      if (k === "state:sonstige_antraege") { gelesen.push(k); if (leseFehler) throw new Error("x (erfunden)"); return rohWert === undefined ? fb : JSON.parse(JSON.stringify(rohWert)); }
      return o.sGet(k, fb, ...rest);
    },
    sSet: async (k, ...rest) => { geschrieben.push(k); return o.sSet(k, ...rest); },
  };
});

const { innenQuellenJe } = await import("../innenQuellenJe.js");
const { innenLesen } = await import("../innen.js");
const { ANTRAEGE_LESEN_SCHALTER, ANTRAEGE_KEY, ANTRAEGE_FELDER, antraegeAufbereiten, antraegeLesenAn, antraegeNurLesen } = await import("../innenAntraegeLesen1220.js");
const InnenAnsicht = (await import("../../lesen/innen/ansicht/InnenAnsicht.jsx")).default;
const { JE_DOMAENE } = await import("../innenQuellenJe.js");

const SCHALTER = "fix:planspiel_innen_antraege_lesen_1220";
const SPAETER = "planspiel:innen_modell_1222";   // clé née le 22.12, qui lit ces sources par elle-même : hors de « toutes les autres clés comme avant »
const aus = (k) => k !== SCHALTER && k !== SPAETER;
const an = () => true;
const QUELLEN = () => ({ karte: {}, mitarbeiter: [{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }] });
const REF = { domaene: "antraege" };
const ng = (r) => ((r && r.modell && r.modell.nichtGelesen) || []).map((x) => x.id);
const mit = (p, lesen = {}) => ({ profil: p, heute: "2026-12-18", quellen: QUELLEN(), ...lesen });

const ROH = () => ({
  antraege: [
    { id: "a1", mitarbeiterId: "m1", name: "Person A (erfunden)", typ: "tausch", status: "beantragt", zielMitarbeiterId: "m2",
      createdAt: "2026-12-16T08:00:00.000Z", updatedAt: "2026-12-16T08:00:00.000Z", grund: "GEHEIMER-GRUND (erfunden)", schichtRef: { x: 1 }, bearbeitungNotiz: "NOTIZ (erfunden)", kollegeGrund: "KG (erfunden)" },
    { id: "a2", mitarbeiterId: "m2", name: "Person B (erfunden)", typ: "vorschuss", status: "beantragt", createdAt: "2026-12-16T09:00:00.000Z", betrag: 777, grund: "VORSCHUSS-GRUND (erfunden)" },
    { id: "a3", mitarbeiterId: "m1", name: "Person A (erfunden)", typ: "tausch", status: "genehmigt", createdAt: "2026-12-15T09:00:00.000Z", updatedAt: "2026-12-17T09:00:00.000Z", geloescht: true },
  ],
  checkins: [{ id: "c1", mitarbeiterId: "m1", grund: "CHECKIN (erfunden)" }],
});

beforeEach(() => { gelesen.length = 0; geschrieben.length = 0; rohWert = ROH(); leseFehler = false; });

describe("① clé AUS : octet", () => {
  it("innenQuellenJe rend le MÊME objet et ne lit rien ; innenLesen = celui d'avant (identité)", async () => {
    const basis = { karte: {} };
    expect(await innenQuellenJe("antraege", basis, { an: aus, rechte: ["antr"], mod: { ANSICHTEN: ["antr"] } })).toBe(basis);
    expect(gelesen).toEqual([]);
    for (const p of ["chefin", "einsatzleiter", "mitarbeiter"]) {
      const neu = await innenLesen(REF, mit(p, { an: aus }));
      const alt = await innenLesen(REF, mit(p, { an: aus, jeLaden: async (d, b) => b }));
      expect(neu).toEqual(alt);
    }
    expect(gelesen).toEqual([]);
    expect(geschrieben).toEqual([]);
  });

  // Méthode 03:02Z : la référence est calculée ICI, dans ce processus = le rendu avec la clé du lot ABSENTE (toutes les autres clés comme
  // avant). Aucune capture figée, aucun fichier lu, aucun processus fils.
  const PROFILE = ["chefin", "einsatzleiter", "mitarbeiter"];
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
      const r = await innenLesen(REF, { profil, heute: "2026-12-18", an: lesenAn, quellen: { karte: {}, mitarbeiter: [{ id: "m1", name: "Person A (erfunden)" }] } });
      out.push(profil + "\n" + JSON.stringify(r) + "\n" + (r && r.modell ? renderToStaticMarkup(React.createElement(InnenAnsicht, { innen: r.modell })) : "-"));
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
      expect(await innenQuellenJe("antraege", basis, { an: lesenAn, rechte: ["antr"], mod: { ANSICHTEN: ["antr"] } }), name).toBe(basis);
      expect(antraegeLesenAn(lesenAn), name).toBe(false);
    }
    expect(gelesen).toEqual([]);
    const basis = { karte: {} };
    expect(await innenQuellenJe("antraege", basis, { an, rechte: ["antr"], mod: { ANSICHTEN: ["antr"] } })).not.toBe(basis);
  });

  it("clé illisible, « true » en texte ou autre que vrai = AUS", async () => {
    for (const a of [() => "an", () => 1, () => { throw new Error("x"); }, null, undefined]) expect(antraegeLesenAn(a)).toBe(false);
    expect(antraegeLesenAn(an)).toBe(true);
    expect(ANTRAEGE_LESEN_SCHALTER).toBe(SCHALTER);
    expect(ANTRAEGE_KEY).toBe("state:sonstige_antraege");
  });
});

describe("② clé AN : la lecture remplit l'intérieur", () => {
  it("source posée avec son heure ; l'intérieur montre l'Antrag permis ; ni Vorschuss, ni supprimé, ni champ interdit", async () => {
    const q = await innenQuellenJe("antraege", { karte: {} }, { an, rechte: ["antr"], mod: { ANSICHTEN: ["antr"] }, jetzt: () => "2026-12-20T02:00:00.000Z" });
    expect(Array.isArray(q.antraege)).toBe(true);
    expect(q.antraege.map((a) => a.id)).toEqual(["a1"]);   // a2 (Vorschuss) et a3 (supprimé) ne sortent pas
    for (const a of q.antraege) for (const k of Object.keys(a)) expect(ANTRAEGE_FELDER).toContain(k);
    expect(q.quellenAm).toEqual({ antraege: "2026-12-20T02:00:00.000Z" });
    expect(gelesen).toEqual([ANTRAEGE_KEY]);

    const r = await innenLesen(REF, mit("chefin", { an }));
    expect(r.art).toBe("innen");
    expect(ng(r)).not.toContain("antraege");
    expect(r.modell.stand.quellen.antraege).toBe("gelesen");
    expect(r.modell.objekte.map((o) => o.id)).toEqual(["antrag:a1"]);
    expect(r.modell.objekte[0].titel).toBe("Schichttausch");
    const blob = JSON.stringify(r) + renderToStaticMarkup(React.createElement(InnenAnsicht, { innen: r.modell }));
    for (const verboten of ["GEHEIMER-GRUND", "NOTIZ (erfunden)", "KG (erfunden)", "VORSCHUSS-GRUND", "777", "CHECKIN", "antrag:a2"]) expect(blob, verboten).not.toContain(verboten);
  });

  it("le rendu change seulement par ce qu'il lit (clé AN ≠ AUS) : la source passe de « nicht gelesen » à « gelesen »", async () => {
    const ohne = await innenLesen(REF, mit("chefin", { an: aus }));
    const mitAn = await innenLesen(REF, mit("chefin", { an }));
    expect(ng(ohne)).toContain("antraege");
    expect(ng(mitAn)).not.toContain("antraege");
    expect(renderToStaticMarkup(React.createElement(InnenAnsicht, { innen: ohne.modell }))).not.toBe(renderToStaticMarkup(React.createElement(InnenAnsicht, { innen: mitAn.modell })));
  });
});

describe("③ données absentes → « nicht gelesen », jamais 0", () => {
  it("valeur absente (null), forme illisible, échec de lecture : la source n'est pas posée", async () => {
    for (const roh of [null, undefined, "x", { antraege: "x" }, { checkins: [] }, []]) {
      rohWert = roh;
      const q = await innenQuellenJe("antraege", {}, { an, rechte: ["antr"], mod: { ANSICHTEN: ["antr"] } });
      expect("antraege" in q, JSON.stringify(roh)).toBe(false);
      expect(q.quellenAm).toEqual({});
      const r = await innenLesen(REF, mit("chefin", { an }));
      expect(ng(r)).toContain("antraege");
      expect(r.modell.stand.quellen.antraege).toBe("nicht gelesen");
    }
    leseFehler = true;
    const r = await innenLesen(REF, mit("chefin", { an }));
    expect(ng(r)).toContain("antraege");
    expect(await antraegeNurLesen(async () => { throw new Error("x"); })).toBe(null);
  });

  it("une liste vide LUE est un vrai « 0 » : gelesen, 0 objet", async () => {
    rohWert = { antraege: [], checkins: [] };
    const r = await innenLesen(REF, mit("chefin", { an }));
    expect(ng(r)).not.toContain("antraege");
    expect(r.modell.objekte).toEqual([]);
    expect(r.modell.stand.quellen.antraege).toBe("gelesen");
  });

  it("antraegeAufbereiten est pur : n'écrit pas dans son entrée, ne garde que les champs permis", () => {
    const roh = ROH(); const kopie = JSON.stringify(roh);
    const l = antraegeAufbereiten(roh);
    expect(JSON.stringify(roh)).toBe(kopie);
    expect(l).toEqual([{ id: "a1", mitarbeiterId: "m1", name: "Person A (erfunden)", typ: "tausch", status: "beantragt", zielMitarbeiterId: "m2",
      createdAt: "2026-12-16T08:00:00.000Z", updatedAt: "2026-12-16T08:00:00.000Z" }]);
  });
});

describe("④ droits et portée", () => {
  it("profil sans la vue « antr » (ou sans module) : rien n'est lu", async () => {
    const basis = {};
    expect(await innenQuellenJe("antraege", basis, { an, rechte: ["fuel"], mod: { ANSICHTEN: ["antr"] } })).toBe(basis);
    expect(await innenQuellenJe("antraege", basis, { an, rechte: ["antr"], mod: null })).toBe(basis);
    expect(gelesen).toEqual([]);
  });
  it("un MA ne voit que lui-même : le lecteur ne montre que SES Anträge ; la clé AN ne touche aucun autre domaine ni un plan donné", async () => {
    const r = await innenLesen(REF, mit("mitarbeiter", { an }));
    expect(["innen", "verweigert"]).toContain(r.art);
    if (r.art === "innen") expect(r.modell.objekte.length).toBe(0);
    const basis = {};
    expect(await innenQuellenJe("signale", basis, { an, rechte: ["antr"], mod: { ANSICHTEN: ["antr"] } })).toBe(basis);
    const spion = vi.fn(async () => [{ id: "x" }]);
    const q = await innenQuellenJe("antraege", {}, { an, rechte: ["antr"], mod: { ANSICHTEN: ["antr"] }, je: { antraege: { antraege: spion } } });
    expect(spion).toHaveBeenCalledTimes(1);
    expect(q.antraege).toEqual([{ id: "x" }]);
    expect(gelesen).toEqual([]);
    expect(Object.keys(JE_DOMAENE)).not.toContain("antraege");   // la table d'hier est inchangée : AUS = plan absent
  });
});

describe("⑤ aucune écriture", () => {
  it("clé AN : sSet jamais appelé, seule la clé state:sonstige_antraege est lue", async () => {
    await innenLesen(REF, mit("chefin", { an }));
    await innenLesen(REF, mit("einsatzleiter", { an }));
    expect(geschrieben).toEqual([]);
    expect([...new Set(gelesen)]).toEqual([ANTRAEGE_KEY]);
  });
  it("la source : aucun dépôt, aucun Schicht-Abgleich, aucune écriture, aucune paie, aucune file d'envoi", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../innenAntraegeLesen1220.js"), "utf8").replace(/\/\/.*$/gm, "");
    expect(src).not.toMatch(/repository|schichtenAbgleichen|abgleich|uebersicht\(|notifications|queryClient|outbox/i);
    expect(src).not.toMatch(/\b(sSet|sDel|sSeriell|speichern|anlegen|setzen|loeschen|schreiben|update|insert|upsert|delete|rpc|mutate|fetch|post)\(/);
    expect(src).not.toMatch(/import\([^)]*(lohn|abschluss|verwaltung)|from "[^"]*(lohn|abschluss|verwaltung)/i);
    expect([...src.matchAll(/import\("([^"]+)"\)/g)].map((m) => m[1])).toEqual(["../../../lib/storage.js"]);
    expect([...src.matchAll(/m\.(\w+)\(/g)].map((m) => m[1])).toEqual(["sGet"]);
    const je = fs.readFileSync(path.resolve(__dirname, "../innenQuellenJe.js"), "utf8");
    expect(je).not.toMatch(/\.(speichern|anlegen|setzen|loeschen|schreiben|update|insert|upsert)\(/);
  });
});
