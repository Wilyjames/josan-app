// ============================================================
//  03.09.2026 (14 h) · AGENT DE FINITION — (A) LES ONZE CODES À ESPACES.
//
//  LE FAIT, MESURÉ. Le balayage du dépôt (celui-là même qui tient K-1676)
//  rendait 297 codes d'action. ONZE portaient un ESPACE, et tous venaient de
//  App.jsx — les écrans de paie du legacy :
//      « verwaister stundenlohn entfernt » (aktion: d'un logEreignis),
//      sept `journal("…")` (feiertag ×2, zuschlag-regel ×3, steuerklasse,
//      vertragsart) et trois `pauseJournal("…")` (pausenregel ×3).
//  Les 286 autres sont en souligné ASCII.
//
//  POURQUOI C'EST UN DÉFAUT. Le code d'action est une CLÉ : il filtre
//  l'écran Verlauf, il part à l'export, il se compare. Et le repli
//  append-only de K-1676 est `aktionRepli = c.replace(/_/g," ")` : il
//  DÉPLIE le souligné en espace. « feiertag entfernt » est donc
//  indistinguable du repli de « feiertag_entfernt » — deux formes pour un
//  acte, dont l'une ressemble à un libellé déjà rendu.
//
//  CE QUE CE BANC TIENT :
//   ① plus aucun code émis par App.jsx ne porte d'espace ;
//   ② les onze codes neufs ont leur libellé allemand, et il passe par tt() ;
//   ③ les clés HISTORIQUES restent lisibles — le Verlauf de production porte
//      des lignes écrites avec elles, et on ne les rend pas muettes.
// ============================================================
import path from "node:path";
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { AKTION_LABEL, AKTION_HISTORISCH, aktionLabel, aktionRepli }
  from "../modules/verlauf/aktionen.js";
import { aktionenBalayen } from "../modules/verlauf/__tests__/aktionen-balayage.js";

const SRC = path.resolve(process.cwd(), "src");
const BALAYAGE = aktionenBalayen(SRC);
const APP = readFileSync(path.join(SRC, "legacy", "App.jsx"), "utf8");
const ttFalsch = (s) => (s ? `[xx]${s}` : s);

/** Les onze codes que la correction a posés. */
const NEU = [
  "verwaister_stundenlohn_entfernt",
  "vertragsart_geaendert", "steuerklasse_geaendert",
  "zuschlag_regel_geaendert", "zuschlag_regel_hinzugefuegt", "zuschlag_regel_geloescht",
  "feiertag_hinzugefuegt", "feiertag_entfernt",
  "pausenregel_standard", "pausenregel_stufe_entfernt", "pausenregel_stufe_hinzugefuegt",
  // 03.09 (16 h) : codes en souligné, le balayage lit spur/pauseSpur. Les
  // sept portes `spur(…)` / `pauseSpur(…)` de App.jsx passaient sous le banc
  // faute d'être scannées ; cinq codes naissent ici, deux (zuschlag_regel_
  // geaendert, pausenregel_geaendert) étaient déjà posés et sont RÉUTILISÉS.
  "grundlohn_geaendert", "fester_stundensatz_geaendert",
  "funktions_zusatz_geaendert", "funktions_zusatz_ausgangswert_geaendert",
  "vertragsvolumen_geaendert", "pausenregel_geaendert",
];

describe("(A) les codes d'action de App.jsx sont en souligné ASCII", () => {
  it("① le défaut mesuré : App.jsx n'émet plus AUCUN code porteur d'espace", () => {
    // Le balayage sait de quel fichier vient chaque code (`quelle`).
    const ausApp = [...BALAYAGE.quelle.entries()]
      .filter(([, dateien]) => dateien.some((f) => f.endsWith("legacy/App.jsx")))
      .map(([code]) => code);
    expect(ausApp.length, "le balayage ne voit plus App.jsx du tout").toBeGreaterThan(20);
    const mitLeerzeichen = ausApp.filter((c) => /\s/.test(c));
    expect(mitLeerzeichen, `codes à espace restants : ${mitLeerzeichen.join(" | ")}`).toEqual([]);
  });

  it("② et le texte de App.jsx ne porte plus les onze anciennes formes", () => {
    for (const alt of ['aktion:"verwaister stundenlohn entfernt"',
      'journal("vertragsart geaendert"', 'journal("steuerklasse geaendert"',
      'journal("zuschlag-regel geaendert"', 'journal("zuschlag-regel hinzugefuegt"',
      'journal("zuschlag-regel geloescht"', 'journal("feiertag hinzugefuegt"',
      'journal("feiertag entfernt"', 'pauseJournal("pausenregel standard"',
      'pauseJournal("pausenregel stufe entfernt"',
      'pauseJournal("pausenregel stufe hinzugefuegt"',
      // 03.09 (16 h) : les sept formes à espace des portes `spur`/`pauseSpur`.
      '"grundlohn geaendert"', '"fester stundensatz geaendert"',
      '"funktions-zusatz geaendert"', '"funktions-zusatz (ausgangswert) geaendert"',
      '"vertragsvolumen geaendert"', '"zuschlag-regel geaendert"',
      '"pausenregel geaendert"'])
      expect(APP, `forme à espace encore émise : ${alt}`).not.toContain(alt);
  });

  it("③ chaque code neuf est ÉMIS, a son libellé allemand, et passe par tt()", () => {
    for (const c of NEU) {
      expect(BALAYAGE.codes, `« ${c} » n'est émis par personne`).toContain(c);
      expect(AKTION_LABEL[c], `« ${c} » sans libellé`).toBeTruthy();
      // Un libellé n'est pas le code déguisé (clause ⑤ de K-1676, rejouée ici).
      expect(AKTION_LABEL[c]).not.toBe(aktionRepli(c));
      expect(aktionLabel(c, ttFalsch).startsWith("[xx]"), `« ${c} » hors tt()`).toBe(true);
    }
    expect(aktionLabel("feiertag_entfernt", (s) => s)).toBe("Feiertag entfernt");
    expect(aktionLabel("verwaister_stundenlohn_entfernt", (s) => s))
      .toBe("Verwaister Stundenlohn entfernt");
  });

  it("④ les lignes DÉJÀ écrites en production restent lisibles (clés historiques)", () => {
    // Le Verlauf est append-only : rendre ces codes muets effacerait le sens
    // de lignes réelles. Elles ne sont plus émises, elles sont encore lues.
    for (const alt of AKTION_HISTORISCH) {
      expect(AKTION_LABEL[alt], `clé historique perdue : ${alt}`).toBeTruthy();
      expect(aktionLabel(alt, ttFalsch).startsWith("[xx]"),
        `clé historique hors tt() : ${alt}`).toBe(true);
      // …et plus personne ne l'émet : c'est bien de l'HISTORIQUE.
      expect(BALAYAGE.codes, `« ${alt} » est encore émis — ce n'est pas de l'historique`)
        .not.toContain(alt);
    }
    expect(aktionLabel("verwaister stundenlohn entfernt", (s) => s))
      .toBe("Verwaister Stundenlohn entfernt");
  });

  it("⑤ les codes morts sont EXACTEMENT les codes historiques", () => {
    // 03.09 (16 h) : codes en souligné, le balayage lit spur/pauseSpur.
    // Le plafond en dur (« au plus dix ») ne mesurait rien : il montait avec
    // la dette. La règle juste est une ÉGALITÉ — mort ⇔ déclaré historique.
    // 04.11.2026 (AUD-D01-G1-009) : les gestes de compte sont tracés par le
    // SERVEUR (supabase/functions/admin-accounts, KONTO_SPUR_AKTIONEN et
    // zugang_deaktiviert) — ces codes sont vivants, émis hors de src/.
    const EDGE = readFileSync(path.resolve(process.cwd(), "supabase/functions/admin-accounts/index.ts"), "utf8");
    const serverCodes = new Set([...EDGE.matchAll(/["']([a-z]+(?:_[a-z]+)+)["']/g)].map((m) => m[1]));
    const tot = Object.keys(AKTION_LABEL)
      .filter((c) => !BALAYAGE.codes.includes(c) && !serverCodes.has(c)).sort();
    expect(tot, "un code meurt sans être déclaré historique, ou l'inverse")
      .toEqual([...AKTION_HISTORISCH].sort());
  });
});
