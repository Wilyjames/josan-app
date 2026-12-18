// V2 · ÉCRANS · C2-RESSOURCES (19.12.2026) — banc concept 7.9 : le Machbarkeitsnachweis à l'écran, sous l'écran Krise (même copie du ch. 09).
// ① clé concept:v2_ressourcen_1219 AUS : l'élément de l'hôte TEL QUEL (même objet), même HTML qu'avant ; ② AN : une carte
// par engagement, « Gültig », preuves, réserve, échéance, conflit dans un volet ; ③ règles d'écran (pas de <select>, pas de px
// hors 1px, « Std. », aucun montant ni motif) ; ④ données réelles AN : « nicht gelesen » ; ⑤ montage sans ligne de plus.
// Données INVENTÉES (kriseWelt.js). À lancer sous TZ=UTC ET TZ=Europe/Berlin.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { nachweisDazu, nachweisAn, V2_RESSOURCEN_1219 } from "../nachweisHost.jsx";
import { V2Nachweis, nachweisDerKopie } from "../V2Nachweis.jsx";
import { V2Krise } from "../../V2Krise.jsx";
import { V2_ECRAN_KRISE } from "../../schalter.js";
import { KOPIE_SATZ } from "../../tranche172.js";
import { V2_RESSOURCEN_1219 as TOR_SCHLUESSEL } from "../../../ressourcen/kalenderTor.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const BASIS = "c1199a796e"; // reprise/pose-1217-l au départ de C2-RESSOURCES

describe("concept 7.9 · ① clé AUS : l'hôte tel quel", () => {
  it("sans carte, valeur ≠ « an » : nachweisDazu rend le même objet ; une seule clé pour le moteur et l'écran", () => {
    const el = h("p", null, "x");
    expect(nachweisAn()).toBe(false);
    expect(nachweisDazu(el)).toBe(el);
    karte({ [V2_RESSOURCEN_1219]: "ja" });
    expect(nachweisDazu(el)).toBe(el);
    expect(V2_RESSOURCEN_1219).toBe(TOR_SCHLUESSEL);
  });
  it("écran Krise, clé 1219 AUS : la copie seule (rien ajouté, rien chargé) ; Krise AUS : rien", () => {
    karte({ [V2_ECRAN_KRISE]: "an" });
    const html = r(h(V2Krise));
    expect(html.length).toBeGreaterThan(0);
    expect(html).not.toMatch(/Machbarkeitsnachweis|v2\.nachweis/);
    karte({});
    expect(r(h(V2Krise))).toBe("");
  });
});

describe("concept 7.9 · ② AN : le justificatif lisible pour la Disposition", () => {
  const { dokument } = nachweisDerKopie();
  it("une carte par engagement (A, B, C), « Gültig », la copie dite, la première échéance à risque", () => {
    karte({ [V2_RESSOURCEN_1219]: "an" });
    const html = r(h(V2Nachweis));
    expect(html).toContain('data-anker="v2.nachweis"');
    expect(html).toContain(KOPIE_SATZ);
    expect(html).toContain("Gültig: nichts Verwendetes hat sich geändert.");
    expect([...html.matchAll(/data-engagement="([A-C])"/g)].map((m) => m[1])).toEqual(["A", "B", "C"]);
    expect(dokument.zeilen.map((z) => z.engagementId)).toEqual(["A", "B", "C"]);
    expect(html).toContain("Stand: 14.12.2026, 16:00");
    expect(html).toMatch(/Erste Frist mit Risiko: (keine|14\.12\.2026, 22:00)/);
    expect(html).toMatch(/data-zustand="(bereit|zu_bestaetigen|nicht_moeglich)"/);
  });
  it("le conflit est derrière un bouton (aria-expanded) ; jamais déplié d'office", () => {
    const mitKonflikt = dokument.zeilen.filter((z) => z.konflikt);
    karte({ [V2_RESSOURCEN_1219]: "an" });
    const html = r(h(V2Nachweis));
    expect((html.match(/data-konflikt="/g) || []).length).toBe(mitKonflikt.length);
    expect(html).not.toContain("data-konflikt-detail");
    if (mitKonflikt.length) expect(html).toContain('aria-expanded="false"');
  });
});

describe("concept 7.9 · ③ règles d'écran", () => {
  it("pas de <select>, pas de px hors 1px, « Std. » jamais « h », aucun montant ni motif d'absence", () => {
    karte({ [V2_RESSOURCEN_1219]: "an" });
    const html = r(h(V2Nachweis));
    expect(html).not.toMatch(/<select/i);
    expect(html.match(/\d+(\.\d+)?px/g) || []).toEqual((html.match(/\b1px/g) || []));
    expect(html).not.toMatch(/\d\s*h\b|€|krank|urlaub/i);
    for (const f of ["V2Nachweis.jsx", "nachweisHost.jsx"]) {
      const s = lies(`src/modules/v2/ansicht/ressourcen/${f}`);
      expect(s).not.toMatch(/<select/i);
      expect((s.match(/\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    }
  });
});

describe("concept 7.9 · ④ données réelles AN : « nicht gelesen », jamais un faux document", () => {
  it("concept:v2_echte_daten_1217 AN : aucune carte, le texte dit « nicht gelesen »", () => {
    karte({ [V2_RESSOURCEN_1219]: "an", "concept:v2_echte_daten_1217": "an" });
    const html = r(h(V2Nachweis));
    expect(html).toContain("Nachweis aus echten Daten: nicht gelesen");
    expect(html).not.toContain("data-engagement");
  });
});

describe("concept 7.9 · ⑤ montage", () => {
  it("V2Krise.jsx : aucune ligne ajoutée, la ligne du retour complétée par nachweisDazu ; V2Vergleich.jsx intact", () => {
    const p = "src/modules/v2/ansicht/V2Krise.jsx";
    const basis = execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8" });
    const WC = (s) => (s.match(/\n/g) || []).length;
    expect(WC(lies(p))).toBe(WC(basis));
    expect(lies(p)).toContain("return nachweisDazu(datenWahl({ fiktiv: () => kriseVollDazu(<Inhalt />), echt: () => <EchtKrise /> }).daten);");
    const v = "src/modules/v2/ansicht/V2Vergleich.jsx";
    // C2-INTEGRATION : V2Vergleich.jsx n'est touché que par c2-inverse (mitStrategie, 616c4e2638) ; C2-RESSOURCES n'y ajoute rien.
    const quelle = lies(v).includes("mitStrategie") ? "616c4e2638" : BASIS;
    expect(lies(v)).toBe(execFileSync("git", ["show", `${quelle}:${v}`], { cwd: WURZEL, encoding: "utf8" }));
  });
  it("l'écran est chargé à la demande (import dynamique), jamais importé en dur", () => {
    expect(lies("src/modules/v2/ansicht/ressourcen/nachweisHost.jsx")).toMatch(/import\("\.\/V2Nachweis\.jsx"\)/);
    expect(lies("src/modules/v2/ansicht/V2Krise.jsx")).not.toMatch(/V2Nachweis\.jsx/);
  });
  it("la fiche dit son Profil et son Rückweg", () => {
    const f = lies("docs/schalter/concept-v2-ressourcen-1219.md");
    expect(f).toMatch(/\*\*Profil\*\* :/);
    expect(f).toMatch(/Rückweg/);
  });
});
