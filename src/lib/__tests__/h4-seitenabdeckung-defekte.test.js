// ============================================================
//  08.10.2026 · WORTLAUT 473 et 517, LOT H4 : LES DÉFAUTS D'APP TROUVÉS EN
//  REJOUANT LA SEITENABDECKUNG, CHACUN AVEC SON BANC.
//
//   ① master-baustellen-waisen : une clé de Kasten (semaine|bloc) lue comme un
//     nom de chantier rendait orphelins les documents d'un chantier VIVANT ;
//   ② le semis des check-ins écrivait un code de fonction au champ Baustelle ;
//   ③ material-mitarbeiter-entfernt : la cascade du retrait écrivait la marque
//     sans rafraîchir l'écran déjà ouvert ;
//   ④ U-ZE-05 : le retrait « nach Plan » ne nommait pas la mesure sautée ;
//   ⑤ bl-r1 : « Zurück » rendait la liste des rapports en haut de page ;
//   ⑥ hoch474-wochenplan-reihe : à 360 x 740 la grille commençait à 1 203 px
//     pour une borne de 1 110 (clause 502, un écran et demi).
//  Le cinquième défaut (la mesure semée effacée par « Planzeiten übernehmen »)
//  a son banc à part : src/lib/demo/__tests__/h4-demo-zeitbefund-magazin.test.js.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../storage.js";
import { emptyBlock } from "../woche.js";
import { verwaisteBaustellenFinden, KASTEN_SCHLUESSEL } from "../baustelleCascade.js";
import { seedeDemoSonstigeAntraege, SONSTIGE_KEY } from "../../modules/antraege/repository.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import { queryClient } from "../../data/queryClient.js";
import { ruecknahmeUebersprungen, SPRUNG_SCHON_ERFASST } from "../../modules/zeitbefund/zeiterfassung.js";
import { scrollMerken, scrollSetzen, scrollWiederherstellen } from "../scrollRueckkehr.js";

const quelle = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

const TAG = "05.10-11.10.26";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "H4-PRÜFSTAND Gleis 5";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:00", kunde: "Prüfkunde", anr: "A-0011" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === 0 ? "100 SI" : "", gemeldet: d === 0 ? "Ida Probst" : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
}

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });
afterEach(() => { vi.restoreAllMocks(); setDemo(false); });

describe("① une clé de Kasten n'est pas un nom de chantier", () => {
  it("la forme semaine|bloc est reconnue, un nom ne l'est pas", () => {
    expect(KASTEN_SCHLUESSEL.test("05.10-11.10.26|0")).toBe(true);
    expect(KASTEN_SCHLUESSEL.test("28.09-04.10.26|11")).toBe(true);
    expect(KASTEN_SCHLUESSEL.test("Kaiserslautern Hbf")).toBe(false);
    expect(KASTEN_SCHLUESSEL.test("100 SI")).toBe(false);
  });
  it("un document rangé par la clé d'un Kasten vivant n'est pas orphelin ; un vrai nom sans plan l'est", async () => {
    await sSet("state:dokumente", [
      { id: "d1", baustelle: `${TAG}|0`, vorlage: "LNW-INFRAGO" },
      { id: "d2", baustelle: "H4-ALT Bahnhof ohne Plan", vorlage: "LNW-INFRAGO" },
    ]);
    const namen = await verwaisteBaustellenFinden([woche()]);
    expect(namen).toContain("H4-ALT Bahnhof ohne Plan");
    expect(namen.some((n) => KASTEN_SCHLUESSEL.test(n)), "une clé de Kasten passait pour un chantier orphelin").toBe(false);
  });
});

describe("② les check-ins de la démo portent un nom de chantier du plan", () => {
  it("le semis prend les titres de la semaine, jamais un code de fonction", async () => {
    seedeDemoSonstigeAntraege([], woche());
    const S = await sGet(SONSTIGE_KEY, null);
    expect(S.checkins.map((c) => c.baustelle)).toEqual(["H4-PRÜFSTAND Gleis 5", "H4-PRÜFSTAND Gleis 5"]);
    expect(S.checkins.some((c) => /^\d{3} [A-Z]/.test(String(c.baustelle || "")))).toBe(false);
  });
  it("sans semaine, aucun nom n'est inventé", async () => {
    seedeDemoSonstigeAntraege([], null);
    const S = await sGet(SONSTIGE_KEY, null);
    expect(S.checkins.map((c) => c.baustelle)).toEqual([null, null]);
  });
});

describe("③ la cascade du retrait rafraîchit l'écran Material", () => {
  it("une Ausgabe marquée par le retrait invalide la clé [\"material\"]", async () => {
    await sSet(MATERIAL_KEY, { inventar: [{ id: "a1", name: "Handlampe", einheit: "Stück", bestand: 4 }],
      bewegungen: [{ id: "m1", artikelId: "a1", typ: "ausgabe", menge: 1, baustelle: "H4-BAU", empfaenger: "Ida Probst", wer: "Lager", ts: "2026-10-01T07:00:00.000Z" }] });
    const spion = vi.spyOn(queryClient, "invalidateQueries");
    const r = await materialRepository.mitarbeiterEntfernt("ida-probst", "Admin", "Ida Probst");
    expect(r.positionen).toBe(1);
    expect(spion.mock.calls.some(([a]) => a && JSON.stringify(a.queryKey) === JSON.stringify(["material"]))).toBe(true);
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.bewegungen[0].austrittOffen).toBe(true);
  });
});

describe("④ le retrait « nach Plan » nomme ce qu'il n'a pas touché", () => {
  it("la mesure sautée à la pose se dit au retrait, une fois, motif de la porte d'abord", () => {
    const r = ruecknahmeUebersprungen([{ name: "Ida Probst", grund: "nicht nach Plan gesetzt" }],
      [{ name: "Ida Probst", grund: SPRUNG_SCHON_ERFASST }, { name: "Olaf Wendt", grund: SPRUNG_SCHON_ERFASST }]);
    expect(r).toEqual([{ name: "Ida Probst", grund: "nicht nach Plan gesetzt" }, { name: "Olaf Wendt", grund: SPRUNG_SCHON_ERFASST }]);
    expect(ruecknahmeUebersprungen(null, undefined)).toEqual([]);
  });
  it("l'écran porte la liste avec la pile et la rend au retrait", () => {
    const src = quelle("../../modules/zeitbefund/components/Zeiterfassung.jsx");
    expect(src).toMatch(/unberuehrt: ruecknahmeUebersprungen\(uebersprungen, r\.uebersprungen\)/);
    expect(src).toMatch(/uebersprungen = ruecknahmeUebersprungen\(r && r\.uebersprungen, e\.unberuehrt\)/);
  });
});

describe("⑤ « Zurück » rend la position de la liste", () => {
  const faux = () => { const s = { scrollTop: 562, scrollTo({ top }) { this.scrollTop = top; } }; return { scrollingElement: s }; };
  it("la position se note, se rend tout de suite, et se rend encore après la peinture, sans animation", () => {
    const doc = faux();
    const pos = scrollMerken(doc);
    expect(pos).toBe(562);
    doc.scrollingElement.scrollTop = 28;
    expect(scrollSetzen(pos, { doc })).toBe(true);
    expect(doc.scrollingElement.scrollTop).toBe(562);
    doc.scrollingElement.scrollTop = 28;
    const bilder = [];
    scrollWiederherstellen(pos, { doc, naechsteBild: (f) => bilder.push(f) });
    bilder.shift()(); bilder.shift()();
    expect(doc.scrollingElement.scrollTop).toBe(562);
    expect(scrollSetzen(null, { doc })).toBe(false);
  });
  it("le lecteur des rapports note avant d'ouvrir et rend dans l'effet de mise en page", () => {
    const src = quelle("../../modules/koordination/components/GfCockpit.jsx");
    expect(src).toMatch(/setListenPos\(scrollMerken\(\)\);\s*setOffenId\(b\.id\);/);
    expect(src).toMatch(/useLayoutEffect\(\(\) => \{\s*if \(offenId \|\| listenPos == null\) return;/);
    expect(src).toMatch(/onSchliessen=\{schliessen\}/);
  });
});

describe("⑥ la grille dans le premier écran et demi à 360 x 740 (clause 502)", () => {
  const css = quelle("../../styles.js");
  const block = css.slice(css.indexOf("WORTLAUT 517, LOT H4"), css.indexOf("/* ---- fin WORTLAUT 517 ---- */"));
  it("le bloc vit après le dernier bloc, avec sa marque de fin", () => {
    expect(block.length).toBeGreaterThan(200);
    expect(css.indexOf("fin WORTLAUT 517")).toBeGreaterThan(css.indexOf("fin WORTLAUT 512"));
  });
  it("la recherche tient une ligne sous 560 px, les gestes se serrent d'un cran sous 390 px, sans rogner les cibles", () => {
    expect(block).toMatch(/@media\(max-width:560px\)\{\s*\.fsearch-bar\{flex-wrap:nowrap\}/);
    expect(block).toMatch(/\.fsearch-bar input\{flex:1 1 auto;order:0;min-width:0\}/);
    expect(block).toMatch(/@media\(max-width:390px\)\{\s*\.plan-toolbar\{gap:6px\}\s*\.plan-toolbar>\.btn-ghost\{padding-left:8px;padding-right:8px\}/);
    expect(block, "aucune hauteur de cible n'est touchée").not.toMatch(/min-height|height:/);
    expect(block, "les dépliants gardent leurs 48 px").not.toMatch(/dispo-falte/);
  });
});
