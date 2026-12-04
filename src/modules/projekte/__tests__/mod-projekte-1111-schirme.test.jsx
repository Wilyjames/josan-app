// ============================================================
//  11.11.2026 · AUDIT MODUL PROJEKTE — ce que les écrans RENDENT.
//  ROUGE sur de4da92466 (train 27+28), VERT après. Mondes inventés.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { akteKonsolidieren, normAktenRegister } from "../../../lib/akte.js";
import * as L from "../../../lib/checkliste.js";
import { emptyBlock } from "../../../lib/woche.js";
import { PROJEKTE_QK } from "../repository.js";
import ProjekteBereich from "../components/ProjekteBereich.jsx";
import Checkliste from "../components/Checkliste.jsx";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("« Neues Projekt » du Kopf suit le droit `projekte`, comme le bouton de la section et la porte", () => {
  const rendre = (drole) => {
    queryClient.setQueryData(PROJEKTE_QK, { projekte: [{ id: "p1", titel: "P-AUD-1111 (erfunden)", budget: {}, baustellen: [], anrs: [] }], nachtraege: [], kataloge: {} });
    return renderToStaticMarkup(
      <QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks: [] }} drole={drole} toast={() => {}} /></QueryClientProvider>);
  };
  it("le Statistiker (droit `projekte`, pas `nachtrag`) voit les DEUX boutons — avant : un seul", () => {
    const html = rendre("statistiker");
    expect(html, "le bouton de la section").toMatch(/<svg class="linien-icon "[^>]*>.*?<\/svg><span class="pj-knopf-t">Neues Projekt<\/span><\/button>/);   // 04.12 (M3, int15 #19) : le texte dans `pj-knopf-t` — bouton-icône au téléphone, aria-label porte le nom   // 04.12 (M11, PROJEKT-FORMAT-1204, M3 : « pas d'emoji, icônes du design system ») : l'emoji devient l'icône au trait de la maison
    expect(html, "le bouton du Kopf").toContain('data-anker="projekte.kopf-neu"');
  });
  it("un profil sans le droit `projekte` n'en voit aucun", () => {
    const html = rendre("kraftstoff");
    expect(html).not.toContain("➕ Neues Projekt");
    expect(html).not.toContain('data-anker="projekte.kopf-neu"');
  });
});

describe("Checkliste · « Versionen » : la date se lit en allemand, au jour de Berlin", () => {
  const W = (() => {
    const b = emptyBlock();
    for (const d of [0, 1, 2]) {
      b.titles[d] = "P-Strecke";
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "P-Kunde AG", anr: "A-4335", pnr: "4711.35",
        z: { eigentum: { massnahme: "josan", material: "josan", personal: "josan" } } };
    }
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d < 3 ? { gemeldet: "P-Anna Muster", funktion: "150 SA" } : {})) }];
    b.mat = [];
    return { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
  })();
  const grappe = () => ({ ...L.checklisteGrappen({ weeks: [W] })[0], nurAnr: "A-4335" });
  it("une version modifiée le 03.11 à 23:30 UTC est du 04.11.2026 à Berlin — avant : « 2026-11-03 »", () => {
    const reg = akteKonsolidieren(normAktenRegister(null), { gruppe: grappe(), kunde: "P-Kunde AG", jahr: "2026" }).register;
    const html = renderToStaticMarkup(createElement(Checkliste, {
      weeks: [W], gruppe: grappe(), aktenRegister: reg, projekte: [],
      dokumente: [{ id: "d1", version: 2, zustand: "Entwurf", geaendertAm: "2026-11-03T23:30:00.000Z" }],
    }));
    expect(html).toContain('<span class="ckl-v-zeit">04.11.2026</span>');
    expect(html).not.toContain("2026-11-03");
  });
});

describe("les écrans appellent la règle (ce que le rendu sans DOM ne peut pas jouer)", () => {
  const lies = (f) => readFileSync(new URL("../components/" + f, import.meta.url), "utf8");
  it("ProjekteBereich : « ✓ » et champ vidé seulement quand c'est écrit ; Material par l'analyseur ; forecast par `projektForecast`", () => {
    const src = lies("ProjekteBereich.jsx");
    expect(src).toMatch(/const ok = await sollSetzen\(patch\);\n\s+if \(ok\) toast && toast\(tt\("Zuordnung entfernt ✓"\)\);/);
    expect(src).toMatch(/if \(ok\) \{ setBstNeu\(""\); toast && toast\(tt\("Baustelle zugeordnet ✓"\)\); \}/);
    expect(src).toContain("sollMaterial: sollMaterialAusText(e.target.value)");
    expect(src).toContain("const f = projektForecast({ projekt, stand, nachtraege: projektNachtraege, ohneErloesNichtMessbar: schalterAn(P15_SCHALTER) })");   // revue 11.11 : même appel, plus l'interrupteur P-15 (AUS par défaut)
    expect(src).not.toMatch(/budgetCt: Math\.round\(\(stand\.gesamt/);
  });
  it("LvLosePanel : la saisie d'un LN reste si l'écriture échoue ; l'import ne dit « importiert » qu'écrit", () => {
    const src = lies("LvLosePanel.jsx");
    expect(src).toMatch(/setLaeuft\(false\); if \(ok === false\) return;\n\s+setLn\(""\)/);
    expect(src).toMatch(/if \(!\(await speichern\(\(p\) => \(\{ vertrag:/);
    expect(src).not.toMatch(/filter\(\(m\) => \+m\)/);
  });
  it("MachbarkeitPanel et KontrolleErfassung passent par les mêmes fonctions", () => {
    expect(lies("MachbarkeitPanel.jsx")).toContain("material: sollMaterialAusText(e.target.value)");
    expect(lies("KontrolleErfassung.jsx")).toContain("setE((alt) => fotoAnMangel(alt, ziel, id))");
  });
});

describe("Akte · une liste coupée à 60 lignes le DIT", () => {
  it("la règle : rien tant que tout est montré ; au-delà, combien manquent", async () => {
    const { akteGekuerztText, AKTE_ZEILEN_MAX } = await import("../akteOrdnung.js");
    expect(AKTE_ZEILEN_MAX).toBe(60);
    expect(akteGekuerztText(Array(60).fill(0))).toBe(null);
    expect(akteGekuerztText(null)).toBe(null);
    expect(akteGekuerztText(Array(72).fill(0))).toBe("60 von 72 — die übrigen 12 stehen im Wochenplan");
  });
  it("l'écran : 12 personnes × 6 jours = 72 Schichten → 60 lignes ET la phrase (avant : 60 lignes, pas un mot)", async () => {
    const { default: AkteAnsicht } = await import("../components/AkteAnsicht.jsx");
    const { postfachBaustellen } = await import("../../dateien/logic.js");
    const b = emptyBlock();
    for (const d of [0, 1, 2, 3, 4, 5]) {
      b.titles[d] = "P-Strecke";
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "P-Kunde AG", anr: "A-4335" };
    }
    b.pers = Array.from({ length: 12 }, (_, i) => ({ perDay: Array(7).fill(null).map((_, d) => (d < 6 ? { gemeldet: `P-Muster ${i + 1}`, funktion: "150 SA" } : {})) }));
    b.mat = [];
    const weeks = [{ tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] }];
    const key = postfachBaustellen(weeks)[0].key;
    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}><AkteAnsicht data={{ weeks }} baustelleKey={key} drole="qm" /></QueryClientProvider>);
    expect(html).toContain("Schichten (72)");
    const zeilen = (/data-anker="akte.schichten"[\s\S]*?<\/tbody>/.exec(html)[0].match(/<tr/g) || []).length - 1;
    expect(zeilen).toBe(60);
    expect(html).toContain('data-anker="akte.schichten-gekuerzt"');
    expect(html).toContain("60 von 72 — die übrigen 12 stehen im Wochenplan");
    expect(html, "pas de phrase pour une liste entière").not.toContain('data-anker="akte.material-gekuerzt"');
  });
});
