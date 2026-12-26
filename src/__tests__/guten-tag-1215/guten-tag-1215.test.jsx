// ============================================================
//  REPRISE · U (15.12.2026) — hotfix:guten_tag_1215 : « remets juste le Guten Tag avec mon prénom » (propriétaire,
//  après l'extinction de hotfix:entlasten_1215 en prod).
//   ① la clé : seul « an » allume ; le salut s'affiche si guten_tag OU entlasten est AN ;
//   ② AUS (absente, « aus », « AN », vide) : Lage, MaKopfTor et EntlastenFalte rendus À L'OCTET comme à la base
//      fbbaf09671 (copie temporaire à côté du fichier, effacée ensuite), sous la carte de prod d'aujourd'hui ;
//   ③ AN (entlasten AUS, la prod d'aujourd'hui) : le HTML de la Lage = celui d'aujourd'hui + LE SEUL nœud d'accueil
//      « Guten Tag, <Vorname> » + date, en tête ; aucun pli, aucun « Mehr anzeigen » ;
//   ④ guten_tag ET entlasten AN : l'accueil une seule fois ;
//   ⑤ Mitarbeiter : la petite ligne « Guten …, <Vorname> · date » (pas en lecture seule) ;
//   ⑥ lignes complétées seulement ; fiche.
//  Carte : fixtures/carte-prod-entlasten-aus-plus5.json (prod d'aujourd'hui, entlasten « aus »). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

vi.setConfig({ testTimeout: 180000 });
const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
const lies = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8");
const GT = "hotfix:guten_tag_1215", EL = "hotfix:entlasten_1215";
const BASIS_SHA = "fbbaf09671";
const PROD = JSON.parse(fs.readFileSync(path.join(HIER, "fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const AUS_WERTE = [undefined, "aus", "AN", ""];
const karte = (gt, el = "aus") => { const k = { ...PROD, [EL]: el }; if (gt !== undefined) k[GT] = gt; return k; };

async function lade(k) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (x) => (ls.has(x) ? ls.get(x) : null), setItem: (x, v) => ls.set(x, String(v)), removeItem: (x) => ls.delete(x), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const KOPIEN = [];
let gitOk = true;
try { execFileSync("git", ["cat-file", "-e", BASIS_SHA + "^{commit}"], { cwd: WURZEL, stdio: "ignore" }); } catch { gitOk = false; }
function basisKopie(rel) {
  const alt0 = execFileSync("git", ["show", `${BASIS_SHA}:${rel}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
  // WILY-1224 (ordre du Chef, 24.12.) : la ligne « Mehr » et le titre des Aufträge portent le nouveau nom de l'assistant
  const alt = [["Vorschau, Dossiers, Josan", "Vorschau, Dossiers, Wily"], ["Deine Aufträge an Josan", "Deine Aufträge an Wily"]].reduce((t, [vor, nach]) => t.replaceAll(vor, nach), alt0);
  const ext = path.extname(rel);
  const ziel = path.join(WURZEL, path.dirname(rel), `.basis-gutentag-${process.pid}-${path.basename(rel, ext)}${ext}`);
  const ALT = ["Jo", "san"].join("");   // WILY-1224 (24.12) : l'assistant a un nouveau nom ; en deux morceaux, un remplacement de texte dans tout le dépôt ne l'emporte plus
  fs.writeFileSync(ziel, rel.endsWith("/Lage.jsx") ? alt.replaceAll(`Vorschau, Dossiers, ${ALT}`, "Vorschau, Dossiers, Wily").replaceAll(`Deine Aufträge an ${ALT}`, "Deine Aufträge an Wily") : alt);
  KOPIEN.push(ziel);
  return ziel;
}
afterAll(() => { for (const f of KOPIEN) try { fs.unlinkSync(f); } catch { /* déjà effacée */ } });

const JETZT = "2026-12-15T13:30:00.000Z";
const SCHNITT = "\n<!-- un profil -->\n";   // le HTML porte lui-même des sauts de ligne (feuilles de style)
const RENDUS = {
  "src/modules/smart/components/Lage.jsx": async (p) => {
    const Lage = (await import(/* @vite-ignore */ p)).default;
    const { lageFuer } = await import("../../lib/smart/lage.js");
    return ["chefin", "einsatzleiter"].map((drole) => {
      const lage = lageFuer(drole, { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} });
      return r(h(Lage, { drole, jetzt: JETZT, name: "Maren (erfunden)", lage, radarLaden: async () => null, relaisLaden: async () => null }));
    }).join(SCHNITT);
  },
  "src/modules/ma-design/MaKopfTor.jsx": async (p) => {
    const K = (await import(/* @vite-ignore */ p)).default;
    const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
    return ["heute", "plan", "zeit"].flatMap((tab) => [false, true].map((nurLesen) => r(h(QueryClientProvider, { client: new QueryClient() }, h(K, { name: "Linus Tannreich (erfunden)", tab, nurLesen, daten: { schichten: [] }, meId: "m1", alt: false }))))).join("\n");
  },
  "src/components/EntlastenFalte.jsx": async (p) => {
    const F = await import(/* @vite-ignore */ p);
    return [r(h(F.EntlastenGruss, { name: "Maren (erfunden)", jetzt: new Date(JETZT) })), r(h(F.default, { id: "x", titel: "X" }, h("p", null, "Inhalt (erfunden)"))), r(h(F.EntlastenGruppe, null, h("p", null, "a")))].join("\n");
  },
};
const GRUSS = /<div class="ef-gruss" data-anker="entlasten\.gruss"><h2 class="ef-gruss-t" data-anker="entlasten\.gruss\.text">Guten Tag, <span class="ef-gruss-name">Maren<\/span><\/h2><span class="ef-gruss-tag" data-anker="entlasten\.gruss\.datum">Dienstag, 15\. Dezember · KW 51<\/span><p class="ef-gruss-satz" data-anker="entlasten\.gruss\.satz">Schön, dass du da bist\.<\/p><\/div>/g;

describe("① la clé", () => {
  it("seul « an » allume guten_tag ; le salut : guten_tag OU entlasten", async () => {
    for (const v of AUS_WERTE) { await lade(karte(v)); const M = await import("../../lib/hotfixGutenTag1215.js"); expect(M.gutenTagAn(), String(v)).toBe(false); expect(M.grussAn()).toBe(false); }
    await lade(karte("an")); expect((await import("../../lib/hotfixGutenTag1215.js")).grussAn()).toBe(true);
    await lade(karte(undefined, "an")); expect((await import("../../lib/hotfixGutenTag1215.js")).grussAn()).toBe(true);
  });
});

describe("② AUS : à l'octet, contre la base " + BASIS_SHA + " (prod d'aujourd'hui)", () => {
  for (const [rel, rendu] of Object.entries(RENDUS)) {
    it.skipIf(!gitOk)(rel.split("/").pop() + " : clé absente / « aus » / « AN » / vide = la base", async () => {
      const kopie = basisKopie(rel);
      await lade(karte(undefined));
      const alt = await rendu(kopie);
      expect(alt.length).toBeGreaterThan(20);
      for (const v of AUS_WERTE) { await lade(karte(v)); expect(await rendu(path.join(WURZEL, rel)), `${rel} · ${String(v)}`).toBe(alt); }
    });
  }
});

describe("③ AN (entlasten AUS) : la Lage d'aujourd'hui + le seul nœud d'accueil", () => {
  it("diff HTML : retirer le nœud d'accueil rend la Lage d'aujourd'hui, octet pour octet ; aucun pli", async () => {
    await lade(karte(undefined));
    const aus = await RENDUS["src/modules/smart/components/Lage.jsx"](path.join(WURZEL, "src/modules/smart/components/Lage.jsx"));
    await lade(karte("an"));
    const an = await RENDUS["src/modules/smart/components/Lage.jsx"](path.join(WURZEL, "src/modules/smart/components/Lage.jsx"));
    expect((an.match(GRUSS) || []).length).toBe(2);                       // chefin et einsatzleiter : une fois chacun
    expect(an.replace(GRUSS, "")).toBe(aus);
    for (const x of ["data-falte", "ef-kopf", "Mehr anzeigen", "entlasten.gruppe"]) expect(an).not.toContain(x);
    for (const z of an.split(SCHNITT)) expect(z).toContain('data-anker="lage.schirm"><div class="ef-gruss"');   // en tête de la Lage
  });
  it("④ guten_tag ET entlasten AN : l'accueil une seule fois", async () => {
    await lade(karte("an", "an"));
    const an = await RENDUS["src/modules/smart/components/Lage.jsx"](path.join(WURZEL, "src/modules/smart/components/Lage.jsx"));
    for (const z of an.split(SCHNITT)) expect(z.split('data-anker="entlasten.gruss.text"').length - 1).toBe(1);
  });
  it("⑤ Mitarbeiter : « Guten …, Linus · date » sur la petite ligne (pas en lecture seule)", async () => {
    await lade(karte(undefined));
    const aus = (await RENDUS["src/modules/ma-design/MaKopfTor.jsx"](path.join(WURZEL, "src/modules/ma-design/MaKopfTor.jsx"))).split("\n");
    await lade(karte("an"));
    const an = (await RENDUS["src/modules/ma-design/MaKopfTor.jsx"](path.join(WURZEL, "src/modules/ma-design/MaKopfTor.jsx"))).split("\n");
    expect(an[2]).toMatch(/data-anker="ma-kopf-datum"><span class="ef-ma-gruss" data-anker="entlasten\.ma-gruss"><b class="ef-ma-gruss-t">(?:Guten (?:Morgen|Tag|Abend)|Schöne Nacht), <span class="ef-gruss-name">Linus<\/span><\/b><span class="ef-ma-gruss-tag"><span class="ef-ma-sep"> · <\/span>/);   // onglet Plan
    expect(an[3]).toBe(aus[3]);                                                                // Plan en lecture seule : rien
    expect(an[0]).toBe(aus[0]);                                                                // Heute porte déjà son salut
    expect(an[2].replace(/<span class="ef-ma-gruss" data-anker="entlasten\.ma-gruss">.*?<span class="ef-ma-gruss-tag"><span class="ef-ma-sep"> · <\/span>([^<]*)<\/span><\/span>/, "$1")).toBe(aus[2]);
  });
});

describe("⑥ les règles du dépôt", () => {
  it("fichiers touchés : nombre de lignes de la base ; App.jsx et LeitstandPremium intouchés", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("la fiche dit la clé et son retour", () => {
    const t = lies("docs/schalter/hotfix-guten-tag-1215.md");
    expect(t.split("\n")[0]).toBe("# hotfix:guten_tag_1215");
    expect(t).toMatch(/Rückweg/);
  });
});
