// ============================================================
//  ROUGES · 19.12.2026 — fix:planspiel_demo_netzverlauf_1219 (AUS) : le monde de démo reçoit un Verlauf du Netz minimal,
//  INVENTÉ et MARQUÉ, pour la seule Probe de l'onglet Einstellen ; ④ strict (app-pruefen) redevient vert honnêtement.
//  ① AUS, ou hors démo : undefined, la Probe d'avant (« … konnte nicht geladen werden. ») — contre-épreuve ;
//  ② AN + démo : la forme de netz_zwilling_verlauf, vide de tout fait, marquée, jour de Berlin ;
//  ③ la Probe d'une ligne netz.signal.* tourne pour de vrai et sa phrase dit « Demo-Daten » ; jamais « kaputt » pour ④ strict ;
//  ④ source : seules deux lignes de appDaten.jsx et deux de steuerung.js complétées (nombre de lignes gardé), fiche présente.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { demoNetzVerlaufFuer, demoNetzVerlauf, demoSatz, DEMO_NETZ_QUELLE, DEMO_NETZ_HINWEIS, FIX_PLANSPIEL_DEMO_NETZVERLAUF_SCHALTER as K } from "../demoNetzVerlauf1219.js";
import { probe } from "../../gesten/netzSteuerung.js";
import { a3Eingabe } from "../gestenBruecke.js";
import { probeSatzUrteil } from "../../../../../scripts/planspiel-1215/app-pruefen.mjs";

const AN = (k) => k === K, AUS = () => false, JA = () => true, NEIN = () => false;
const GRUND = "Prüfstand: nur eine Probe, nichts speichern.";
const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

describe("fix:planspiel_demo_netzverlauf_1219", () => {
  it("① AUS ou hors démo : rien (la lecture d'avant) ; la Probe d'avant reste « konnte nicht geladen » (contre-épreuve)", () => {
    expect(demoNetzVerlaufFuer({ heute: "2026-12-19" })).toBeUndefined();   // la clé réelle : AUS par défaut
    expect(demoNetzVerlaufFuer({ heute: "2026-12-19" }, { schalter: AUS, demo: JA })).toBeUndefined();
    expect(demoNetzVerlaufFuer({ heute: "2026-12-19" }, { schalter: AN, demo: NEIN })).toBeUndefined();
    expect(demoNetzVerlaufFuer({ heute: "2026-12-19" }, { schalter: AN, demo: () => { throw new Error("x"); } })).toBeUndefined();
    const ohne = probe({ entwurf: { werte: {}, stufen: { "signal|schicht_problem|alle": 2 } }, grund: GRUND }, { verlauf: null });
    expect(ohne.ok).toBe(false);
    expect(probeSatzUrteil(ohne.satz)).toBe("kaputt");
    expect(demoSatz("Satz.", { verlauf: demoNetzVerlauf("2026-12-19") }, { schalter: AUS })).toBe("Satz.");
  });

  it("② AN + démo : forme netz_zwilling_verlauf, aucun fait, aucun nom, marquée, jour de Berlin", () => {
    const v = demoNetzVerlaufFuer({ heute: "2026-12-19" }, { schalter: AN, demo: JA });
    expect(v.demo).toBe(true);
    expect(v.quelle).toBe(DEMO_NETZ_QUELLE);
    expect(v.stand).toBe("demo:2026-12-19");
    expect([v.format, v.stichtag, v.von, v.tage]).toEqual([1, "2026-12-19", "2026-11-21", 28]);
    for (const k of ["stufen", "ablaeufe", "feiertage", "funktionen", "vorschlaege", "vorgaenge", "aktionen", "dossiers"]) expect(v[k], k).toEqual([]);
    expect(v.schutz).toEqual({});
    expect(Object.isFrozen(v)).toBe(true);
    // 23:30 UTC le 19.12 = le 20.12 à Berlin
    expect(demoNetzVerlauf(new Date("2026-12-19T23:30:00Z")).stichtag).toBe("2026-12-20");
    expect(demoNetzVerlauf("kaputt").stichtag).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("③ la Probe d'une ligne netz.signal.* tourne sur le Verlauf inventé ; phrase marquée « Demo-Daten » ; ④ strict : pas kaputt", () => {
    const v = demoNetzVerlaufFuer({ heute: "2026-12-19" }, { schalter: AN, demo: JA });
    const e = a3Eingabe("netz.signal.schicht_problem", 2, { grund: GRUND });
    expect(e && e.id).toBe("netz");
    const r = probe(e.eingabe, { verlauf: v });
    expect(r.ok).toBe(true);
    expect(r.geschrieben).toBe(false);
    const satz = demoSatz(r.satz, { verlauf: v }, { schalter: AN });
    expect(satz.endsWith(DEMO_NETZ_HINWEIS)).toBe(true);
    expect(satz).toMatch(/^Probe · nichts wird gespeichert/);
    expect(probeSatzUrteil(satz)).not.toBe("kaputt");
    expect(DEMO_NETZ_HINWEIS).not.toMatch(/nicht geladen|konnte nicht/);
    // un Verlauf réel (non marqué) : la phrase n'est jamais marquée
    expect(demoSatz(r.satz, { verlauf: { ...v, demo: false } }, { schalter: AN })).toBe(r.satz);
    expect(demoSatz(r.satz, { verlauf: { ...v, quelle: "echt" } }, { schalter: AN })).toBe(r.satz);
  });

  it("④ source : lignes complétées seulement (nombre gardé), la ligne d'avant intacte une fois le fragment retiré ; fiche", () => {
    const FR = [
      ["src/modules/planspiel1215/host/appDaten.jsx", [
        [' import { demoNetzVerlaufFuer } from "./demoNetzVerlauf1219.js";   // ROUGES 19.12 : monde de démo, Verlauf inventé et marqué pour la seule Probe (clé AUS)', 'import { tor } from "../../zwillingRegler/leitstand/laden.js";'],
        [" || demoNetzVerlaufFuer({ heute })", "netz: { verlauf: q.netzVerlauf || null },"]]],
      ["src/modules/planspiel1215/host/einstellen/steuerung.js", [
        [' import { demoSatz } from "../demoNetzVerlauf1219.js";', 'import { a3Eingabe } from "../gestenBruecke.js";'],
        ['satz: demoSatz(r && (r.satz || r.nein) ? r.satz || r.nein : "", quellenFuer(porten, e.id)), id: e.id, eingabe: e.eingabe, wert };   // ROUGES 19.12 : Verlauf inventé de la démo → phrase marquée (AUS : la même)',
          'satz: r && (r.satz || r.nein) ? r.satz || r.nein : "", id: e.id, eingabe: e.eingabe, wert };', true]]],
    ];
    for (const [datei, frags] of FR) {
      let s = lies(datei);
      const n = s.split("\n").length;
      for (const [f, alt, ersetzen] of frags) { expect(s.split(f).length - 1, `${datei} : ${f}`).toBe(1); s = s.replace(f, ersetzen ? alt : ""); }
      for (const [, alt] of frags) expect(s.split(alt).length - 1, `${datei} : ${alt}`).toBe(1);
      expect(s.split("\n").length).toBe(n);   // aucune ligne ajoutée
    }
    const fiche = lies("docs/schalter/fix-planspiel-demo-netzverlauf-1219.md");
    expect(fiche).toContain(K);
    expect(fiche).toMatch(/AUS/);
  });
});
