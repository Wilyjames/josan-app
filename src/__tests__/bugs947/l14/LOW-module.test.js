// ============================================================
//  BUGS-947 / L14 — LES LOW DES MODULES.
//
//  S109-2 — `torZustand` : avec `["gruen", "ohne"]`, le `every` echouait, rien
//    n etait `offen` ni `blockiert`, et la derniere ligne retombait sur
//    « offen » : un travail fait passait pour un travail a faire.
//  S108-7 — `ladeDiagnose` lisait la clef REELLE `diag:errors` meme en demo,
//    alors que l ecriture s en abstient : une session de demonstration
//    affichait le journal d erreurs de la production.
//  S108-4 — le journal ne prevenait pas ses lecteurs : une erreur capturee
//    pendant que l ecran de diagnostic est ouvert restait invisible.
//  S106-3 — `demoRaumLeeren` comptait chaque clef PARCOURUE, orphelines
//    comprises : le journal de la sortie d usine annoncait un menage plus
//    large qu il ne fut.
//  S061-7 — deux retours identiques citaient la MEME ligne du Verlauf.
//
//  AUCUNE DONNEE DE DEMONSTRATION N EST EFFACEE ICI : les bancs travaillent
//  dans un magasin de memoire vide, monte et jete par le banc lui-meme.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { torZustand } from "../../../modules/diagnose/registerSpalten.js";

// ------------------------------------------------------------
describe("S109-2 — une colonne verte melee de « ohne » est VERTE", () => {
  /** Une porte a deux controles, dont l un « sans objet ».
   *  `zellZustand` lit la COLONNE dans le controle : `kontrolle[spalte]`. */
  const tor = (stands) => ({
    kontrollen: Object.fromEntries(stands.map((st, i) => [`k${i}`,
      { banc: { stand: st, beweis: { geste: "g", datei: "f.js", zeile: 1 } } }])),
  });
  const kontrollen = (n) => Array.from({ length: n }, (_, i) => `k${i}`);

  it("[gruen, ohne] rend « gruen », non « offen »", () => {
    expect(torZustand(tor(["PASS", "ohne Objekt"]), "banc", kontrollen(2))).toBe("gruen");
  });

  it("[ohne, ohne] — rien de joue — reste « offen »", () => {
    expect(torZustand(tor(["ohne Objekt", "ohne Objekt"]), "banc", kontrollen(2)),
      "aucun vert : il n y a rien a declarer fait").toBe("offen");
  });

  it("un rouge garde la priorite, meme avec un « ohne »", () => {
    expect(torZustand(tor(["FAIL", "ohne Objekt"]), "banc", kontrollen(2))).toBe("rot");
  });

  it("tout vert reste vert, et un « nicht gespielt » rend « offen »", () => {
    expect(torZustand(tor(["PASS", "PASS"]), "banc", kontrollen(2))).toBe("gruen");
    expect(torZustand(tor(["PASS", "nicht gespielt"]), "banc", kontrollen(2))).toBe("offen");
  });
});

// ------------------------------------------------------------
describe("S108-7 / S108-4 — le journal de diagnostic", () => {
  let magasin = null;

  beforeEach(() => {
    magasin = {};
    vi.stubGlobal("localStorage", {
      getItem: (k) => (k in magasin ? magasin[k] : null),
      setItem: (k, v) => { magasin[k] = String(v); },
      removeItem: (k) => { delete magasin[k]; },
    });
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  it("S108-7 — en DEMO, il ne lit PAS le journal reel de la production", async () => {
    magasin["diag:errors"] = JSON.stringify([
      { id: "echt-1", ts: "2026-10-01T08:00:00.000Z", typ: "fehler",
        kategorie: "manuell", message: "ECHTER PRODUKTIONSFEHLER", quelle: "", stack: "" },
    ]);
    vi.resetModules();
    vi.doMock("../../../lib/storage.js", async (orig) => {
      const reel = await orig();
      return { ...reel, DEMO: true };
    });
    const { ladeDiagnose } = await import("../../../modules/diagnose/errorLog.js");
    const journal = ladeDiagnose();
    expect(journal.map((e) => e.message), "la demo ne voit pas les erreurs du reel")
      .not.toContain("ECHTER PRODUKTIONSFEHLER");
    expect(journal).toEqual([]);
  });

  it("hors demo, il lit bien le journal du magasin", async () => {
    magasin["diag:errors"] = JSON.stringify([
      { id: "e-1", ts: "2026-10-01T08:00:00.000Z", typ: "fehler",
        kategorie: "manuell", message: "ECHTER FEHLER", quelle: "", stack: "" },
    ]);
    vi.resetModules();
    vi.doMock("../../../lib/storage.js", async (orig) => {
      const reel = await orig();
      return { ...reel, DEMO: false };
    });
    const { ladeDiagnose } = await import("../../../modules/diagnose/errorLog.js");
    expect(ladeDiagnose().map((e) => e.message)).toContain("ECHTER FEHLER");
  });

  it("S108-4 — une arrivee PREVIENT ses lecteurs, et le retrait les detache", async () => {
    vi.resetModules();
    const { pushFehler, aufFehler, clearFehler } = await import("../../../modules/diagnose/errorLog.js");
    let takt = 0;
    const weg = aufFehler(() => { takt += 1; });
    pushFehler({ message: "eine neue Panne" });
    expect(takt, "① le lecteur est prevenu").toBe(1);
    clearFehler();
    expect(takt, "② et un vidage le previent aussi").toBe(2);
    weg();
    pushFehler({ message: "noch eine" });
    expect(takt, "③ apres le retrait, plus rien").toBe(2);
  });

  it("S108-4 — un lecteur qui leve n'emporte pas l'ecriture du journal", async () => {
    vi.resetModules();
    const { pushFehler, aufFehler, getFehler } = await import("../../../modules/diagnose/errorLog.js");
    const weg = aufFehler(() => { throw new Error("mauvais lecteur"); });
    expect(() => pushFehler({ message: "trotzdem notiert" })).not.toThrow();
    expect(getFehler().map((e) => e.message)).toContain("trotzdem notiert");
    weg();
  });
});
