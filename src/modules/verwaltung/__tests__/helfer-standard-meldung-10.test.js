// 30.10.2026 · Meldung des Inhabers Nr. 10 : « Standardmäßig haben alle
// Mitarbeiter die Funktion Helfer. »
//   ① une fiche NEUVE naît avec « 200 HELFER » (écran, Dispo), et reste modifiable ;
//   ② un homme SANS fonction se lit comme Helfer (Verwaltung, plan, Lohn-Sperre) ;
//   ③ les fiches existantes ne sont PAS réécrites (aucune donnée ne bouge).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { STANDARD_FUNKTION_CODE, standardFunktion, normFunktion, mitStandardFunktion } from "../../../lib/funktionen.js";
import { einsatzFunktionen } from "../../datencenter/deckungLage.js";
import { funktionenVon } from "../logic.js";
import { fichenPlanen } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { normSd } from "../../../lib/lohn.js";
import { neuerMitarbeiterMitSpur as ficheMitSpur } from "../mitarbeiterAnlegen.js";   // K1-BAU-BANK6 : la fabrique de « + Mitarbeiter » depuis M16
import { quelle } from "../../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

describe("Meldung 10 — Helfer ist die Standardfunktion", () => {
  it("der Standard ist der Code 200, geschrieben wie der Katalog", () => {
    expect(STANDARD_FUNKTION_CODE).toBe("200");
    expect(standardFunktion()).toBe("200 HELFER");
    expect(normFunktion(standardFunktion())).toBe("200 HELFER");
  });

  it("Pforten und Rechnung lesen einen MA ohne Funktion als Helfer — Feld fehlt, Fiche leer, Zuordnung leer", () => {
    const wirk = (ma, karte) => mitStandardFunktion(funktionenVon(ma, karte));
    expect(wirk({ id: "a" }, {})).toEqual(["200 HELFER"]);
    expect(wirk({ id: "a", funktionen: [] }, null)).toEqual(["200 HELFER"]);
    expect(wirk({ id: "a", funktionen: ["150 SA"] }, { a: [] })).toEqual(["200 HELFER"]);
    // die Deckung (Datencenter) fragt für eine Schicht ohne Funktion dasselbe wie die Planungs-Pforte
    expect(einsatzFunktionen({ funktion: "" }, { id: "a" }, {})).toEqual(["200 HELFER"]);
  });

  it("die Daten selbst bleiben leer: funktionenVon erfindet nichts (Funktionsliste zählt weiter « nicht eingeordnet »)", () => {
    expect(funktionenVon({ id: "a" }, {})).toEqual([]);
  });

  it("eine gesetzte Funktion bleibt, wie sie ist (änderbar, kein Helfer dazu)", () => {
    expect(mitStandardFunktion(funktionenVon({ id: "a", funktionen: ["150 SA"] }, {}))).toEqual(["150 SA"]);
    expect(mitStandardFunktion(funktionenVon({ id: "a" }, { a: ["100 SI", "250 BAE"] }))).toEqual(["100 SI", "250 BAE"]);
    expect(einsatzFunktionen({ funktion: "100 SI" }, { id: "a" }, {})).toEqual(["100 SI"]);
  });

  it("die Dispo legt eine neue Fiche mit Helfer an", () => {
    let n = 0;
    const neu = fichenPlanen([], () => "id" + (++n), [{ name: "Test Person" }]);
    expect(neu).toHaveLength(1);
    expect(neu[0].funktionen).toEqual(["200 HELFER"]);
  });

  it("das Stammdaten-Formular legt eine neue Fiche mit Helfer an", () => {
    // 31.10.2026 · K1-BAU-BANK6 (r363.5) : depuis M16 (5f227f484) la fiche
    // naît dans modules/verwaltung/mitarbeiterAnlegen.js ; la seule ligne
    // d'App.jsx qui portait encore 'name:"Neuer Mitarbeiter"' était un
    // COMMENTAIRE. Le banc lit donc l'appel d'App.jsx (il passe SA fonction
    // standard) et joue la fabrique.
    const src = quelle();
    expect(src).toMatch(/const neuerMitarbeiterMitSpur=\(\)=>ficheMitSpurAnlegen\(\{sperre:stammNeueFiche,uid,standardFunktion,logEreignis\b/);
    expect(src).toMatch(/import \{[^}]*\bstandardFunktion\b[^}]*\} from "\.\.\/lib\/funktionen\.js"/);
    const fiche = ficheMitSpur({ sperre: null, uid: () => "neu-1", standardFunktion, logEreignis: () => Promise.resolve() });
    expect(fiche.funktionen).toEqual(["200 HELFER"]);
    // et sans fonction passée, la fabrique prend la même : Helfer
    expect(ficheMitSpur({ sperre: null, uid: () => "neu-2", logEreignis: () => Promise.resolve() }).funktionen).toEqual([standardFunktion()]);
  });

  it("bestehende Fichen werden beim Lesen NICHT umgeschrieben", () => {
    const sd = normSd({ mitarbeiter: [{ id: "x", name: "Alt" }, { id: "y", name: "Leer", funktionen: [] }] });
    const x = sd.mitarbeiter.find((m) => m.id === "x"), y = sd.mitarbeiter.find((m) => m.id === "y");
    expect("funktionen" in x).toBe(false);
    expect(y.funktionen).toEqual([]);
  });
});

describe("Meldung 10 — die lesende Zählung (scripts/schalter/funktion-zaehlen.mjs)", () => {
  it("zählt je Funktion und ohne Funktion, ohne Namen", async () => {
    const { funktionenZaehlen } = await import("../../../../scripts/schalter/funktion-zaehlen.mjs");
    const r = funktionenZaehlen(
      [{ id: "a", name: "A", funktionen: ["150 SA"] }, { id: "b", name: "B" }, { id: "c", name: "C", funktionen: [] },
        { id: "d", name: "D", funktionen: ["ARB"] }, { id: "e", name: "E", aktiv: false }],
      { c: ["100 SI", "250 BAE"] });
    expect(r).toEqual({ fichen: 5, davonInaktiv: 1, jeFunktion: { "100": 1, "150": 1, "200": 1, "250": 1 }, ohneFunktion: 2, davonNurUnbekannteSchrift: 0 });
    expect(JSON.stringify(r)).not.toMatch(/"A"|"B"|"name"/);
  });

  it("ohne Staging-Ref und ohne --nur-lesen-prod: EXIT 2, nichts gelesen", async () => {
    const { spawnSync } = await import("node:child_process"); const process = (await import("node:process")).default;
    const p = spawnSync(process.execPath, ["scripts/schalter/funktion-zaehlen.mjs", "--ref", "abcdefghijklmnopqrst"], { encoding: "utf8", env: { PATH: process.env.PATH } });
    expect(p.status).toBe(2);
  });
});
