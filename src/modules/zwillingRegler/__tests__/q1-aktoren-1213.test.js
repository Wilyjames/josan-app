// ============================================================
//  HF2 · Q1 chantier ③ (13.12.2026) — LES ACTIONNEURS, SOUS zwilling:q1_konzept_1213.
//   ① #17 · chaque option du régulateur nomme sa ligne du catalogue (action / décision), « Jetzt lösen » celle de la
//      règle ; un geste sans ligne propre reste null. Les leviers « meldung » pointent vers un geste du même profil.
//      Clé AUS : les options et les leviers d'hier, à l'octet.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach } from "vitest";

const Q1 = "zwilling:q1_konzept_1213";
vi.setConfig({ testTimeout: 180000 });
const KATALOG = JSON.parse(fs.readFileSync("docs/ZWILLING-1213/KATALOG-1213.json", "utf8"));
const BY = new Map(KATALOG.map((z) => [z.id, z]));

async function lade(karte = {}) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const fall = (regel, view) => ({ id: `f-${regel}`, regel, text: regel, aktion: { view } });

describe("① #17 · les actionneurs portent leur ligne du catalogue", () => {
  it("clé AUS (absente, « aus », « AN ») : options et leviers d'hier, sans champ neuf", async () => {
    for (const wert of [undefined, "aus", "AN"]) {
      await lade(wert === undefined ? {} : { [Q1]: wert });
      const { ausnahmen, OPTIONEN } = await import("../leitstand/ausnahmen.js");
      const { profilZieleVoll, HEBEL } = await import("../leitstand/ziele.js");
      const aus = ausnahmen(Object.keys(OPTIONEN).map((r) => fall(r, "plan")), { max: 99 });
      for (const a of aus) for (const o of a.optionen) expect("katalog" in o, `${a.regel} · ${o.text}`).toBe(false);
      for (const p of ["lohn", "kraftstoff", "material", "qm"]) expect(profilZieleVoll(p, { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-13" }).hebel).toBe(HEBEL[p]);
    }
  });

  it("clé AN : chaque option nommée par la table est une action ou une décision réelle ; « Jetzt lösen » = la ligne de la règle", async () => {
    await lade({ [Q1]: "an" });
    const { ausnahmen, OPTIONEN } = await import("../leitstand/ausnahmen.js");
    const { OPTION_ZEILE } = await import("../q1Konzept/aktoren.js");
    const { REGEL_ANKER } = await import("../anker.js");
    // la table couvre chaque option d'hier, texte pour texte
    for (const [regel, liste] of Object.entries(OPTIONEN)) for (const [text] of liste) expect(text in (OPTION_ZEILE[regel] || {}), `${regel} · ${text}`).toBe(true);
    for (const t of Object.values(OPTION_ZEILE)) for (const id of Object.values(t)) if (id) expect(["aktion", "entscheidung"]).toContain(BY.get(id).art);
    const aus = ausnahmen([...Object.keys(OPTIONEN), "konto_fehlt"].map((r) => fall(r, "todosall")), { max: 99 });
    let mit = 0, ohne = 0;
    for (const a of aus) for (const o of a.optionen) {
      expect("katalog" in o).toBe(true);
      if (o.text === "Jetzt lösen") expect(o.katalog).toBe(REGEL_ANKER[a.regel] ? REGEL_ANKER[a.regel].id : null);
      if (o.katalog) { mit += 1; expect(BY.has(o.katalog), o.katalog).toBe(true); } else ohne += 1;
    }
    // « Projekt informieren », « Rückfrage stellen » et « In die Aufgabenliste » n'ont pas de ligne propre : dit, pas inventé
    expect(mit).toBeGreaterThan(30);
    expect(ohne).toBeGreaterThanOrEqual(1);
    const ln = aus.find((a) => a.regel === "ln_abgelehnt");
    expect(ln.optionen.find((o) => o.text === "Korrektur anfordern").katalog).toBe("08099938b4");
    expect(ln.optionen.find((o) => o.text === "Projekt informieren").katalog).toBe(null);
  });

  it("clé AN : les quatre leviers « meldung » pointent vers un geste du même profil ; plus aucun levier ne pointe une « meldung »", async () => {
    await lade({ [Q1]: "an" });
    const { profilZieleVoll, HEBEL } = await import("../leitstand/ziele.js");
    const vorher = Object.values(HEBEL).flat().filter((x) => x.katalog && BY.get(x.katalog).art === "meldung");
    expect(vorher).toHaveLength(4);   // hier (la table HEBEL elle-même ne bouge pas)
    for (const p of Object.keys(HEBEL)) {
      const hebel = profilZieleVoll(p, { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-13" }).hebel;
      expect(hebel.map((x) => x.text)).toEqual(HEBEL[p].map((x) => x.text));
      for (const x of hebel.filter((y) => y.katalog)) {
        expect(BY.get(x.katalog).art, `${p} · ${x.text}`).not.toBe("meldung");
        expect(BY.get(x.katalog).v, `${p} · ${x.text}`).toContain(p);
      }
    }
  });
});
