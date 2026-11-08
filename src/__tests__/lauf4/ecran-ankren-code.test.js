// ============================================================
//  LAUF 4 · K9 · LES ANCRES QUE L'APP PORTE VRAIMENT (15.10.2026).
//
//  Ce banc garde la LECTURE d'une table que je n'ai pas écrite
//  (ANCRES-PAR-VUE-LAUF-4.json, posée par `liens.mjs --ancres`), parce que
//  c'est elle qui décide si une absence à l'écran prouve un refus. Et il garde
//  surtout la raison pour laquelle le juge lit CELLE-LÀ : ma propre extraction
//  statique avait déclaré `lnb-rechnung-abgleich` absente de l'app, et cette
//  table l'a réfutée en nommant son fichier et sa ligne. Deux de mes sept
//  candidats sont tombés comme ça, et c'est le banc qui en garde la trace.
//
//  AUCUN LITTÉRAL DE COMPTE : la table grossit à chaque ancre posée par ANC.
// ============================================================
import { describe, it, expect } from "vitest";
import { ankrenImCode, ankerImCode, ANKREN_DATEI } from "../../../scripts/v10/lauf4/ecran/ankren-im-code.mjs";

describe("LAUF 4 · K9 · les ancres que l'app porte vraiment", () => {
  it("① la table se lit, avec le fichier et la ligne de chaque ancre", () => {
    const t = ankrenImCode();
    expect(t.da).toBe(true);
    expect(t.ancres.size).toBeGreaterThan(0);
    expect(t.introuvables.size).toBeGreaterThan(0);
    // la source n'est pas de moi, et le banc le dit
    expect(ANKREN_DATEI).toMatch(/ANCRES-PAR-VUE-LAUF-4\.json$/);
    const p = t.stellen.get("lnb-rechnung-abgleich");
    expect(p, "lnb-rechnung-abgleich doit porter son fichier et sa ligne").toBeTruthy();
    expect(p.datei).toMatch(/\.jsx$/);
    expect(p.zeile).toBeGreaterThan(0);
  });

  it("② ce que l'app porte, ce qu'elle ne porte pas, et ce qu'on ne peut pas savoir", () => {
    // MESURÉ : celle-ci existe (RechnungAbgleich.jsx), et mon extraction
    // statique l'avait manquée — c'est la réfutation qui a coûté deux de mes
    // sept candidats, et elle est tenue ici pour qu'elle ne se reperde pas.
    expect(ankerImCode("lnb-rechnung-abgleich")).toBe(true);
    // celles-ci sont au dictionnaire des introuvables du relevé. 05.11.2026 :
    // « mitarbeiter-vorschuss » était le témoin, et la pose des ancres l'a
    // posé (SonstigeAntraegeBereich.jsx) — un témoin sur un nom réel est
    // l'otage de la prochaine pose : il est pris DANS les introuvables du jour.
    const tabelle = ankrenImCode();
    const zeuge = [...tabelle.introuvables].find((n) => !tabelle.ancres.has(n));
    expect(zeuge, "plus aucun introuvable : la clause ne garderait rien").toBeTruthy();
    expect(ankerImCode(zeuge)).toBe(false);
    expect(ankerImCode("master-mois-reouvrir")).toBe(false);
    // une ancre bâtie « préfixe + variable » est portée par son préfixe
    expect(ankerImCode("lnb-rechnung-abgleich.m03")).toBe(true);
    // et sans table, le juge ne devine RIEN : null, jamais un verdict
    const vide = { ancres: new Set(), stellen: new Map(), introuvables: new Set(), da: false };
    expect(ankerImCode("quoi-que-ce-soit", vide)).toBe(null);
    expect(ankerImCode("", ankrenImCode())).toBe(null);
  });
});

describe("26.11 · la fiche fgVorschlagRepository.speichern vise l'ancre que l'app pose", () => {
  it("fg.analyse (FgVorschlaege.jsx:251), jamais l'ancien nom fg-analyse, dans les gestes du 26.11", async () => {
    const { readFileSync } = await import("node:fs");
    const racine = new URL("../../../", import.meta.url);
    const jsx = readFileSync(new URL("src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx", racine), "utf8");
    expect(jsx).toContain('data-anker="fg.analyse"');
    expect(jsx).not.toContain('data-anker="fg-analyse"');
    const d = JSON.parse(readFileSync(new URL("docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-26.kontrolle.json", racine), "utf8"));
    const g = d.gesten.find((x) => x.id === "2026-11-26|fahrgemeinschaft|passage|fgVorschlagRepository.speichern#kontrolle");
    const namen = [...(g.lesen || []).map((l) => l.anker), ...((g.rezept && g.rezept.anker) || [])];
    expect(namen).toContain("fg.analyse");
    expect(namen).not.toContain("fg-analyse");
  });
});
