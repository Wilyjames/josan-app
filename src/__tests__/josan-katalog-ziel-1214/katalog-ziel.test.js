// JOSAN · l'aiguillage du catalogue (clé josan:katalog_ziel_1214, Z1 14.12.2026).
// ① chaque domaine nommé existe ; ② chaque question du catalogue a un lecteur (famille, domaine) ou une raison
// (OHNE_LESER) ; ③ clé AN : la question cliquée va à SON domaine ; ④ clé AUS : l'app d'hier (rien n'est aiguillé).
import { describe, it, expect, beforeEach } from "vitest";
import * as sk from "../../lib/schalterKarte.js";
import { KATALOG_ZIEL, OHNE_LESER, katalogLesbar, zielFuerText, KATALOG_ZIEL_SCHALTER } from "../../lib/smart/katalogZiel1214.js";
import { SMART_KATALOG } from "../../lib/smart/katalog.js";
import { ALLE_DOMAENEN, KETTE_DOMAENEN } from "../../lib/assistent/wissen/stellen.js";

let karte = {};
const setze = (k) => { karte = k; sk.schalterLeserSetzen(() => karte); };
beforeEach(() => setze({}));

describe("JOSAN · Katalog-Ziel 1214", () => {
  it("① jeder genannte Bereich existiert in Josan", () => {
    const ids = new Set([...ALLE_DOMAENEN, ...KETTE_DOMAENEN].map((d) => d.id));
    const fehlt = Object.entries(KATALOG_ZIEL).filter(([, d]) => !ids.has(d));
    expect(fehlt).toEqual([]);
  });
  it("② jede Katalog-ID im Ziel und in OHNE_LESER ist eine echte Frage des Katalogs, nie beides", () => {
    const fragen = new Map(SMART_KATALOG.filter((e) => e.art === "frage").map((e) => [e.id, e]));
    for (const id of [...Object.keys(KATALOG_ZIEL), ...Object.keys(OHNE_LESER)]) expect(fragen.has(id), id).toBe(true);
    for (const id of Object.keys(OHNE_LESER)) expect(KATALOG_ZIEL[id], id).toBeUndefined();
    for (const id of Object.keys(OHNE_LESER)) expect(fragen.get(id).stand === "lesbar", id).toBe(false);
  });
  it("② Schlüssel AN : jede Frage hat einen Leser oder steht mit Grund in OHNE_LESER", () => {
    setze({ [KATALOG_ZIEL_SCHALTER]: "an" });
    const offen = SMART_KATALOG.filter((e) => e.art === "frage" && !katalogLesbar(e) && !OHNE_LESER[e.id]).map((e) => e.id);
    expect(offen).toEqual([]);
    for (const g of Object.values(OHNE_LESER)) { expect(g).toMatch(/^[A-ZÄÖÜ].*\.$/); expect(g).not.toMatch(/\b[a-z_]+:[a-z_0-9]+\b/); }
  });
  it("③ Schlüssel AN : der Satz des Katalogs (Groß-/Kleinschreibung, Satzzeichen egal) geht zu seinem Bereich", () => {
    setze({ [KATALOG_ZIEL_SCHALTER]: "an" });
    for (const e of SMART_KATALOG.filter((x) => x.art === "frage" && KATALOG_ZIEL[x.id])) {
      expect(zielFuerText(e.satz, SMART_KATALOG)).toEqual({ id: e.id, domain: KATALOG_ZIEL[e.id] });
      expect(zielFuerText("  " + e.satz.toUpperCase().replace(/\?$/, "") + " !", SMART_KATALOG)?.domain).toBe(KATALOG_ZIEL[e.id]);
    }
    expect(zielFuerText("Wie ist das Wetter morgen", SMART_KATALOG)).toBeNull();
  });
  it("④ Schlüssel AUS : nichts wird umgeleitet, „lesbar“ wie gestern", () => {
    for (const e of SMART_KATALOG) {
      expect(katalogLesbar(e)).toBe(e.stand === "lesbar");
      if (e.art === "frage") expect(zielFuerText(e.satz, SMART_KATALOG)).toBeNull();
    }
  });
  it("Lohn : kein Ziel liest Beträge, Sätze oder Zuschläge einer Person", () => {
    const lohnZiele = new Set(Object.entries(KATALOG_ZIEL).filter(([id]) => id.startsWith("lohn-")).map(([, d]) => d));
    expect([...lohnZiele].sort()).toEqual(["kf_lohn_pruefung", "kf_monatsabschluss", "zeitbefund"]);
  });
});
