// ============================================================
//  AUTO-LN · 15.12.2026 — clé hotfix:neue_baustelle_paar_1215 (revue externe du 15.12, point 2, priorité critique).
//  Le cas de la revue : 2 × SI pendant 1 jour de 8 h ; A libre seulement lundi, B seulement mardi → aucun jour commun.
//  Le témoin : A et B libres tous deux lundi → une seule date possible, lundi.
//   ① AUS : le calcul d'hier, à l'octet (les deux cas donnent « 2 deckbar, Rest 0 », comme la revue l'a observé) ;
//   ② AN, cas de la revue : 0 deckbar, Rest 2, aucune date possible, rien d'engagé ; les 2 jours-personnes restent montrés ;
//   ③ AN, témoin : 2 deckbar, Rest 0, une date (lundi 21.12.), engagé 2 Personen × 1 Tag ;
//   ④ AN, la fonction demandée : une personne d'une autre fonction ne fait pas un créneau commun ;
//   ⑤ la phrase de la comparaison A/B (VergleichPremium) : « an keinem Tag … gemeinsam frei » / la date et ce qui est engagé.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";

const WURZEL = path.resolve(__dirname, "../../../../..");
const leer = (i, uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `s-${i}` });
const block = (titel, tage, wer, fn) => ({
  titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array.from({ length: 7 }, (_, d) => leer(`${wer}-${d}`, tage.includes(d) ? "06:00-14:30 P30" : "")),
  pers: [{ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: wer, funktion: fn }])) }],
});
// La semaine prochaine du plan : chaque personne planifiée les jours ouvrés où elle N'EST PAS libre.
const woche = (aBelegt, bBelegt, bFn = "100") => ({ tag: "KW-erfunden", monday: "2026-12-21",
  blocks: [block("Baustelle A (erfunden)", aBelegt, "Person A (erfunden)", "100"), block("Baustelle B (erfunden)", bBelegt, "Person B (erfunden)", bFn)] });
const REVUE = () => woche([1, 2, 3, 4], [0, 2, 3, 4]);    // A libre lundi, B libre mardi
const ZEUGE = () => woche([1, 2, 3, 4], [1, 2, 3, 4]);    // A et B libres lundi
const EINGABE = { personen: 2, tage: 1, stundenJeTag: 8, funktion: "100 SI" };

async function lade(an) {
  vi.resetModules();
  const karte = { "zwilling:q2_konzept_1213": "an", ...(an ? { "hotfix:neue_baustelle_paar_1215": "an" } : {}) };
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: () => null, get length() { return 0; } });
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  return import("../neueBaustelle.js");
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const zeile = (res, key) => res.zeilen.find((z) => z.key === key);

describe("hotfix:neue_baustelle_paar_1215 — une équipe indivisible a besoin d'un jour commun", () => {
  it("① AUS : le calcul d'hier, à l'octet, pour le cas de la revue et pour le témoin", async () => {
    const { neueBaustelleSimulieren } = await lade(false);
    for (const w of [REVUE(), ZEUGE()]) {
      const res = neueBaustelleSimulieren(EINGABE, { week: w });
      expect(res.bedarf).toEqual({ schichten: 2, stunden: 16, deckbar: 2, rest: 0 });
      expect(res.zeilen.map((z) => z.key)).toEqual(["glied:1", "glied:2", "glied:3", "schichten", "offen", "deckbar"]);
      expect(zeile(res, "deckbar")).toEqual({ key: "deckbar", label: "Aus freien Tagen deckbar", einheit: "", heute: 0, simuliert: 2, hoeherBesser: true });
      expect(res).not.toHaveProperty("paar");
    }
  });

  it("② AN, cas de la revue : aucun jour commun → 0 deckbar, Rest 2, aucune date, rien d'engagé", async () => {
    const { neueBaustelleSimulieren } = await lade(true);
    const res = neueBaustelleSimulieren(EINGABE, { week: REVUE() });
    expect(res.bedarf).toEqual({ schichten: 2, stunden: 16, deckbar: 0, rest: 2 });
    expect(zeile(res, "deckbar").simuliert).toBe(0);
    expect(zeile(res, "deckbar").label).toBe("Gemeinsam deckbar (ganzes Team am selben Tag)");
    expect(zeile(res, "personentage").simuliert).toBe(2); expect(zeile(res, "personentage").hoeherBesser).toBe(null);   // les jours-personnes d'hier, montrés à part, jamais un critère du verdict A/B
    expect(zeile(res, "gemeinsame_tage").simuliert).toBe(0);
    expect(res.paar.gemeinsam).toEqual([]);
    expect(res.paar.gebunden).toEqual({ personen: 0, tage: 0 });
    expect(res.paar.machbar).toBe(false);
    expect(res.paar.jeTag.map((x) => x.frei)).toEqual([1, 1, 0, 0, 0]);
  });

  it("③ AN, témoin : les deux libres lundi → une date possible (lundi 21.12.), 2 Personen × 1 Tag engagés", async () => {
    const { neueBaustelleSimulieren } = await lade(true);
    const res = neueBaustelleSimulieren(EINGABE, { week: ZEUGE() });
    expect(res.bedarf).toEqual({ schichten: 2, stunden: 16, deckbar: 2, rest: 0 });
    expect(zeile(res, "gemeinsame_tage").simuliert).toBe(1);
    expect(res.paar.gemeinsam).toEqual([{ tag: 0, iso: "2026-12-21", frei: 2 }]);
    expect(res.paar.gebunden).toEqual({ personen: 2, tage: 1 });
    expect(res.paar.machbar).toBe(true);
  });

  it("④ AN, la fonction demandée : B en 120 n'entre pas dans un créneau de 100 SI", async () => {
    const { neueBaustelleSimulieren } = await lade(true);
    const res = neueBaustelleSimulieren(EINGABE, { week: woche([1, 2, 3, 4], [1, 2, 3, 4], "120") });
    expect(res.paar.jeTag[0].frei).toBe(1);
    expect(res.paar.gemeinsam).toEqual([]);
    expect(res.bedarf.deckbar).toBe(0);
  });

  it("⑤ la phrase de la comparaison A/B : pas de jour commun / la date et ce qui est engagé ; branchée dans VergleichPremium", async () => {
    const { neueBaustelleSimulieren } = await lade(true);
    const { paarText } = await import("../neueBaustellePaar.js");
    const revue = paarText(neueBaustelleSimulieren(EINGABE, { week: REVUE() }).paar);
    expect(revue).toBe("Neue Baustelle: an keinem Tag sind 2 Personen gemeinsam frei — kein möglicher Tag in dieser Woche (2 freie Personentage einzeln reichen dafür nicht).");
    const zeuge = paarText(neueBaustelleSimulieren(EINGABE, { week: ZEUGE() }).paar);
    expect(zeuge).toBe("Neue Baustelle: möglicher Tag für das ganze Team — Mo 21.12. (2 frei); gebunden: 2 Personen × 1 Tag.");
    const v = fs.readFileSync(path.join(WURZEL, "src/modules/zwillingRegler/reglerPremium/VergleichPremium.jsx"), "utf8");
    expect(v).toMatch(/x && x\.paar \? \[`\$\{n\}: \$\{paarText\(x\.paar\)\}`\]/);
  });
});
