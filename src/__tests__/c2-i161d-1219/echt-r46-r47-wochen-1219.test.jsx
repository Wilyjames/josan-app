// ============================================================
//  C2-I161d — R46 et R47 (concept §18.4, Q6 aligné) sur la VRAIE source : la RPC zwilling_kette_woche_lesen (migration
//  20261213730200 ; la table zwilling_kette_woche elle-même est REVOKE pour authenticated, 20261213140000:36 — seule la RPC
//  SECURITY DEFINER la sert, grant execute to authenticated). Le lecteur réel existe : v2/ansicht/ergebnis/echt.js
//  `ergebnisLesen` → `ketteZeilen` → `ergebnisEchtInhalt` (wochenLauf), écran V2Ergebniskontrolle, clé
//  concept:v2_ergebnis_echt_1219 (A8, AUS ; fiche existante). Ce banc n'ajoute AUCUNE clé, aucun code : il joue la chaîne
//  réelle avec des lignes au format exact de la RPC (montag, glied, stunden). INVENTÉES.
//  Scènes : ECHT (la vraie valeur à l'écran), FEHLT (RPC en échec / réponse vide → « nicht gelesen »), KOPIE forcée (clé
//  absente → l'écran de copie, le contrôle rouge), AUS (rien n'est lu), graphe d'import sans paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";

import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
// Copies locales (règle C1 07:44Z, COORD 08:08Z : _buehne.jsx charge lib/woche.js et lib/lohn.js) — texte identique à
// c2-echt-r-serie-1219/_buehne.jsx:40-42, :51-52 (KOPIE_SPUR, text, kopieMarken).
// Porte A61 vérifiée SUR LE TEXTE de components/FaulerBildschirm.jsx (le charger atteint la paie : fehlerKlartext → rechteKatalog →
// roles.js → lohnKontoProfile.js, lohnEntscheide1111.js — kern/appFaul.js:3) : `faul` exporté (l.186) et déposé dans kern/appTor.js
// (l.216 : appTorSetzen({ faul, h })). Même verdict que _buehne.jsx:29-31 (« function »), sans rien importer de l'app.
const FAUL_SRC = fs.readFileSync(path.join(process.cwd(), "src/components/FaulerBildschirm.jsx"), "utf8");
const A61 = { faul: /\nexport function faul\(/.test(FAUL_SRC) ? "function" : "fehlt" };
const faulImTor = () => (/appTorSetzen\(\{ faul\b/.test(FAUL_SRC) ? "function" : "fehlt");
const KOPIE_SPUR = ["data-v2-kopie", "alle Daten erfunden", "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "14.12.2026, 18:00",
  "Baustelle A", "Baustelle B", "Tor 5", "k-fakt", "k-prog", "k-s-", "Übung (fiktiv)", "(erfunden)", "Übungsannahme", "Gerechnet auf einer Kopie",
  "data-v2-erfunden", "data-v2-simulation"];
const kopieMarken = (html) => KOPIE_SPUR.filter((m) => html.includes(m));
import { LOHN } from "../c2-sans-kopie-1219/schluessel.js";
import { V2Ergebniskontrolle } from "../../modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx";
import { ergebnisLesen, ergebnisEchtInhalt } from "../../modules/v2/ansicht/ergebnis/echt.js";

const AN = { "concept:v2_echte_daten_1217": "an", "concept:v2_ergebnis_echt_1219": "an" };
afterEach(() => schalterLeserSetzen(null));
const sichtbar = (t) => t.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const MO = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];
/** des lignes au format de zwilling_kette_woche_lesen().zeilen ; glied 1 = la base (100 Std.) */
const zeilen = (g3, g5, mo = MO) => mo.flatMap((montag, i) => [{ montag: `${montag}T00:00:00`, glied: 1, stunden: 100, geschrieben_am: "2026-12-18T06:00:00Z", durch_profil: "chefin", in_vertretung: [] },
  ...(g3[i] === undefined ? [] : [{ montag, glied: 3, stunden: g3[i] }]), ...(g5[i] === undefined ? [] : [{ montag, glied: 5, stunden: g5[i] }])]);
const KAP15 = zeilen([75, 90, 75, 90, 75, null], [null, 35, 60, 35, 60, 35]);   // le chapitre 15 : S6 absente en 3, S1 absente en 5
async function szene(antwort, { k = AN } = {}) {
  schalterLeserSetzen(() => k);
  const rufe = [];
  const rpc = async (n) => { rufe.push(n); if (antwort === "fehler") throw new Error("nein"); return antwort; };
  const g = await ergebnisLesen({ rpc, dossierLesen: async () => ({ lief: false }), messungenLesen: async () => ({ lief: false }) });
  const html = renderToStaticMarkup(h(V2Ergebniskontrolle, { anfang: g }));
  return { g, rufe, html, text: sichtbar(html), inhalt: ergebnisEchtInhalt(g) };
}
const R46_MUSS = [/Wochenkette · 6 Wochen/, /Glied 5: alte Methode r = 1, ausgerichtet gegenläufig \(r = -1, aus 4 Wochen\) · Vorschlag prüfen/, /nichts wird automatisch übernommen/];
const fehlt = (t, muss = R46_MUSS) => muss.filter((m) => !m.test(t)).map(String);
const glied = (inhalt, nr) => {
  const n = inhalt.kette.vergleich.neu;
  return (n.gegenlaeufig || []).concat(n.wirkt || [], n.nichtMessbar || []).find((x) => x.nr === nr) || null;
};

describe("R46 · six semaines réelles du Verlauf, puis l'ordre de réception inversé", () => {
  it("porte A61 : faul est une fonction ; écran monté non vide", async () => {
    expect(A61.faul).toBe("function"); expect(faulImTor()).toBe("function");
    expect((await szene({ zeilen: KAP15 })).text.length).toBeGreaterThan(100);
  });
  it("ECHT : les 4 paires S2–S5 donnent −1, la suggestion positive de l'ancienne méthode est à réexaminer, rien n'est adopté seul", async () => {
    const s = await szene({ zeilen: KAP15 });
    expect(fehlt(s.text), s.text).toEqual([]);
    expect(s.rufe).toEqual(["zwilling_kette_woche_lesen"]);
    expect(glied(s.inhalt, 5)).toMatchObject({ nr: 5, r: -1, n: 4 });
    expect(s.inhalt.kette.autonomErlaubt).toBe(false);
    expect(kopieMarken(s.html)).toEqual([]);
  });
  it("ECHT, ordre de réception inversé : le même écran, octet pour octet", async () => {
    const a = await szene({ zeilen: KAP15 });
    const b = await szene({ zeilen: [...KAP15].reverse() });
    expect(b.html).toBe(a.html);
  });
  it("FEHLT : RPC en échec, sans `zeilen`, ou { fehler } → « Wochenkette nicht gelesen », jamais 0, 0 [data-v2-kopie]", async () => {
    for (const antwort of ["fehler", {}, { fehler: true }, null]) {
      const s = await szene(antwort);
      expect(s.inhalt.kette.gelesen).toBe(false);
      expect(s.inhalt.kette.text).toBe("Wochenkette nicht gelesen");
      expect(s.html.includes("data-v2-kopie")).toBe(false);
      expect(fehlt(s.text).length).toBeGreaterThanOrEqual(2);
      expect(s.text).not.toMatch(/r = -1/);
    }
  });
  it("KOPIE forcée (clé de l'écran absente) : l'écran de copie, aucune des valeurs réelles → le contrôle R46 est ROUGE", async () => {
    const s = await szene({ zeilen: KAP15 }, { k: { "concept:v2_echte_daten_1217": "an" } });
    expect(fehlt(s.text).length).toBeGreaterThanOrEqual(2);
    expect(s.text).not.toMatch(/Wochenkette · 6 Wochen/);
  });
  it("AUS : la clé de l'écran absente, « aus » ou « AN » → l'écran d'hier, identique avec ou sans données", async () => {
    for (const k of [{}, { "concept:v2_ergebnis_echt_1219": "aus" }, { "concept:v2_ergebnis_echt_1219": "AN" }]) {
      schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an", ...k }));
      const vorher = renderToStaticMarkup(h(V2Ergebniskontrolle));
      let gerufen = 0;
      expect(renderToStaticMarkup(h(V2Ergebniskontrolle, { lesen: () => { gerufen += 1; return {}; }, anfang: { kette: KAP15 } }))).toBe(vorher);
      expect(gerufen).toBe(0);
    }
  });
});

describe("R47 · zéro mesuré, absence, trois paires, série constante, même n° de semaine sur deux années — par la RPC réelle", () => {
  it("un zéro mesuré reste une paire ; une absence (null) est écartée", async () => {
    const s = await szene({ zeilen: zeilen([0, 10, 20, 30, null, 50], [5, 0, 15, 25, 40, null]) });
    const g = glied(s.inhalt, 5);
    expect(g && g.n).toBe(4);   // S1..S4 : le zéro de S1 (glied 3) et celui de S2 (glied 5) comptent ; S5 et S6 écartées
  });
  it("trois paires (24.12.2026, plus de minimum de 4) → r sur 3 semaines ; un lien contraire se dit avec son nombre de semaines", async () => {
    const s = await szene({ zeilen: zeilen([75, 90, 75, null, null, null], [35, 60, 35, 60, 35, 60]) });
    expect(glied(s.inhalt, 5)).toMatchObject({ nr: 5, r: 1, n: 3 });
    const g = await szene({ zeilen: zeilen([75, 90, 80, null, null, null], [60, 35, 50, 75, 90, 80]) });
    expect(glied(g.inhalt, 5)).toMatchObject({ nr: 5, n: 3 });
    expect(g.text).toMatch(/ausgerichtet gegenläufig \(r = -[\d.]+, aus 3 Wochen\)/);
  });
  it("une seule paire → « nicht messbar », aucun r", async () => {
    const s = await szene({ zeilen: zeilen([75, null, null, null, null, null], [35, 60, 35, 60, 35, 60]) });
    expect(glied(s.inhalt, 5)).toMatchObject({ nr: 5, grund: "zu_wenig_paare", n: 1 });
    expect(glied(s.inhalt, 5).r).toBeUndefined();
  });
  it("série constante → non interprétable, aucun r", async () => {
    const s = await szene({ zeilen: zeilen([50, 50, 50, 50, 50, 50], [10, 20, 30, 40, 50, 60]) });
    expect(glied(s.inhalt, 5)).toEqual({ nr: 5, grund: "konstant", n: 6 });
    expect(s.text).not.toMatch(/Glied 5: [^·]*r = /);
  });
  it("même n° de semaine sur deux années : 2025-W45… ne se joint pas à 2026-W45…", async () => {
    const MO25 = ["2025-11-03", "2025-11-10", "2025-11-17", "2025-11-24"];
    const z = [...zeilen([1, 2, 3, 4], [], MO25), ...zeilen([], [4, 3, 2, 1], MO.slice(0, 4))];
    const s = await szene({ zeilen: z });
    expect(glied(s.inhalt, 5)).toEqual({ nr: 5, grund: "zu_wenig_paare", n: 0 });   // quatre semaines de chaque côté, aucune paire
  });
});

describe("garde-fous", () => {
  it("graphe d'import de l'écran et du lecteur : aucun fichier de paie atteint (un fichier de paie n'est jamais ouvert)", () => {
    const wurzel = process.cwd(), gesehen = new Set(), lohn = [];
    const loesen = (von, spec) => { const b = path.resolve(path.dirname(von), spec); for (const k of [b, `${b}.js`, `${b}.jsx`, path.join(b, "index.js")]) if (fs.existsSync(k) && fs.statSync(k).isFile()) return k; return null; };
    const gehen = (f) => {
      const rel = path.relative(wurzel, f).split(path.sep).join("/");
      if (gesehen.has(rel)) return; gesehen.add(rel);
      if (LOHN.test(rel)) { lohn.push(rel); return; }
      if (!/\.(m?js|jsx)$/.test(f)) return;
      for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:^|\n|;)\s*(?:import|export)[^"'\n;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const spec = m[1] || m[2]; if (!spec || !spec.startsWith(".")) continue; const z = loesen(f, spec); if (z) gehen(z);
      }
    };
    gehen(path.join(wurzel, "src/modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx"));
    gehen(path.join(wurzel, "src/modules/v2/ansicht/ergebnis/echt.js"));
    expect(gesehen.size).toBeGreaterThan(5);
    expect(lohn).toEqual([]);
  });
});
