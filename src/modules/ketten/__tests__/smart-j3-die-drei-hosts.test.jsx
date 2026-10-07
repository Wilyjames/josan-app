// ============================================================
//  07.10.2026 · SMART v2, LOT J PARTIE 3 (clause 385) — LES HÔTES DES TROIS
//  CHAÎNES À TÂCHES : l'Akte (nouveau chantier, Audit-Probe) et la
//  Verwaltung (entrée d'une personne).
//
//  UNIT, nourri par le VRAI producteur des variantes (`varianteBauen`) :
//   ① projets non lus → « nicht gelesen », pas « aucun projet » ;
//   ② l'Akte trouve SON projet par ses A-Nummern ; sans variante, elle le dit ;
//   ③ la variante acceptée l'emporte sur une saisie plus récente ; une
//     variante écartée ne compte pas ; TÉMOIN : ses lacunes se lisent ;
//   ④ distance et jours QUI SE SUIVENT → le logement selon la règle ; règles
//     non lues → ni oui ni non, et le motif le dit.
//  RENDU : le bouton n'ouvre que la lecture et les étapes ; les motifs de
//  `maPlanbar` (des objets) ne s'affichent jamais « [object Object] ».
//  SCHIRM : les hôtes posent les trois chaînes, sans seconde simulation.
//  Monde inventé (« … Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { varianteBauen } from "../../../lib/zwilling/variante.js";
import { neuerAuftragAusVarianten, laengsteFolge, VARIANTE_QUELLE, LAGE_STAND, KETTE_NEUER_AUFTRAG }
  from "../../../lib/ketten/neuerAuftrag.js";
import { KETTE_AUFNAHME, aufnahmeLage } from "../../../lib/ketten/aufnahme.js";
import { KETTE_AUDIT_PROBE } from "../../../lib/ketten/auditProbe.js";
import { maPlanbar } from "../../verwaltung/logic.js";
import AufgabenKetteBlock, { KettenLage } from "../components/AufgabenKetteBlock.jsx";
// 07.10.2026 : la table des mots vit hors du composant
// (`react-refresh/only-export-components`), et le banc la lit la ou elle est.
import { AUFGABEN_KETTE_TEXT } from "../ketteTexte.js";

const ergebnis = (status) => ({
  zeilen: [{ art: "personal", status, text: "Personal" }, { art: "material", status: "gedeckt", text: "Material" }],
  stand: { gelesenAm: "2026-10-07", zeitraum: null, fehlendeQuellen: [] },
});
const variante = (id, status, am, st = "gedeckt", anfrage = null) => {
  const { variante: v } = varianteBauen({ id, option: "plan", grund: "Muster", ergebnis: ergebnis(st), anfrage, am });
  return status === "angenommen" ? { ...v, status, angenommenAm: am } : { ...v, status };
};
const ANFRAGE = { baustelle: "Muster-Strecke", naechte: ["2026-10-12", "2026-10-13", "2026-10-14", "2026-10-20"],
  wirtschaft: { entfernungKm: 450 } };

describe("Hôtes des chaînes · UNIT", () => {
  it("① projets non lus → « nicht gelesen »", () => {
    const r = neuerAuftragAusVarianten({ projekte: null, anrs: ["A-1"] });
    expect(r.quelle).toBe(VARIANTE_QUELLE.NICHT_GELESEN);
    expect(r.lage.machbarkeit.stand).toBe(LAGE_STAND.NICHT_GELESEN);
  });

  it("② le projet se trouve par les A-Nummern ; sans variante, la source le dit", () => {
    const projekte = [{ id: "p-1", anrs: ["A-1"] }, { id: "p-2", anrs: ["a-2 "], varianten: [] }];
    expect(neuerAuftragAusVarianten({ projekte, anrs: ["A-9"] }).quelle).toBe(VARIANTE_QUELLE.OHNE_PROJEKT);
    expect(neuerAuftragAusVarianten({ projekte, anrs: [] }).quelle).toBe(VARIANTE_QUELLE.OHNE_PROJEKT);
    const r = neuerAuftragAusVarianten({ projekte, anrs: ["A-2"] });
    expect(r.quelle).toBe(VARIANTE_QUELLE.OHNE_VARIANTE);
    expect(r.projekt.id).toBe("p-2");
  });

  it("③ l'acceptée l'emporte, l'écartée ne compte pas ; TÉMOIN : les lacunes se lisent", () => {
    const projekte = [{ id: "p-1", anrs: ["A-1"], varianten: [
      variante("v-alt", "angenommen", "2026-10-01T08:00", "luecke"),
      variante("v-neu", "erfasst", "2026-10-05T08:00", "gedeckt"),
      variante("v-weg", "verworfen", "2026-10-06T08:00", "gedeckt"),
    ] }];
    const r = neuerAuftragAusVarianten({ projekte, anrs: ["A-1"] });
    expect(r.variante.id).toBe("v-alt");
    expect(r.lage.machbarkeit).toEqual({ stand: LAGE_STAND.OFFEN, luecken: 1, nichtBeurteilbar: 0 });
    const ohneAnnahme = neuerAuftragAusVarianten({ projekte: [{ ...projekte[0],
      varianten: projekte[0].varianten.filter((v) => v.status !== "angenommen") }], anrs: ["A-1"] });
    expect(ohneAnnahme.variante.id, "sinon la saisie la plus récente, jamais l'écartée").toBe("v-neu");
    expect(ohneAnnahme.lage.machbarkeit.stand).toBe(LAGE_STAND.OK);
  });

  it("④ distance et jours qui se suivent → logement ; règles non lues → ni oui ni non", () => {
    expect(laengsteFolge(ANFRAGE.naechte)).toBe(3);
    expect(laengsteFolge([])).toBe(0);
    const projekte = [{ id: "p-1", anrs: ["A-1"], varianten: [variante("v", "erfasst", "2026-10-05", "gedeckt", ANFRAGE)] }];
    expect(neuerAuftragAusVarianten({ projekte, anrs: ["A-1"] }).lage.unterkunft.noetig).toBe(true);
    const ohne = neuerAuftragAusVarianten({ projekte, anrs: ["A-1"], regelnGelesen: false });
    expect(ohne.lage.unterkunft).toEqual({ noetig: null, gruende: ["Regeln der Unterkunft nicht gelesen"] });
  });
});

describe("Hôtes des chaînes · RENDU", () => {
  const rendre = (props) => renderToStaticMarkup(createElement(AufgabenKetteBlock, props));
  it("sans code, ou avec un code inconnu, le bloc SE REFUSE et dit pourquoi", () => {
    // ============================================================
    //  07.10.2026 — CE QUE CE CAS GARDE.
    //
    //  Le bloc se repliait sur `{ titel: code, knopf: code }`. Sans code, le
    //  bouton portait le mot « undefined » en toutes lettres et l ancre
    //  devenait `kette.undefined.block` — un nom qui ne désigne aucune
    //  chaîne et qu une recette ne peut pas viser. Le banc du rendu hors
    //  ligne l a vu DEUX FOIS, au rendu ordinaire et sur le chemin du refus.
    //
    //  Un bloc muet aurait laissé croire qu il n y a pas de chaîne ici ; un
    //  bloc avec « undefined » aurait laissé croire qu elle s appelle ainsi.
    // ============================================================
    for (const code of [undefined, null, "", "kette_erfunden"]) {
      const h = rendre({ code, kontext: {} });
      expect(h, String(code)).toContain('data-anker="kette.ohne-code"');
      expect(h, "le refus porte son motif").toContain('data-anker="kette.ohne-code-grund"');
      expect(h, "aucun mot de machine à l écran").not.toContain("undefined");
      expect(h, "ni bouton qui n ouvrirait rien").not.toContain("<button");
    }
    // TÉMOIN — une chaîne CONNUE ne tombe pas dans le refus.
    expect(rendre({ code: KETTE_AUFNAHME, kontext: {} }))
      .not.toContain('data-anker="kette.ohne-code"');
  });

  it("fermé : un bouton nommé, ni lecture ni étapes", () => {
    for (const code of [KETTE_NEUER_AUFTRAG, KETTE_AUFNAHME, KETTE_AUDIT_PROBE]) {
      const h = rendre({ code, kontext: {} });
      expect(h).toContain(`data-anker="kette.${code}.oeffnen"`);
      expect(h).toContain(AUFGABEN_KETTE_TEXT[code].knopf);
      expect(h).not.toContain(`data-anker="kette.${code}.lage"`);
      expect(h).not.toContain('data-anker="kette.host"');
    }
  });
  it("ouvert : la lecture d'abord, puis l'hôte des étapes", () => {
    const h = rendre({ code: KETTE_AUDIT_PROBE, kontext: { akte: "AKTE-1" }, offen: true });
    expect(h.indexOf(`kette.${KETTE_AUDIT_PROBE}.lage`)).toBeGreaterThan(-1);
    expect(h.indexOf(`kette.${KETTE_AUDIT_PROBE}.lage`)).toBeLessThan(h.indexOf('data-anker="kette.host"'));
    expect(h, "sans probe tirée : « nicht gemessen »").toContain(`kette.${KETTE_AUDIT_PROBE}.lage-stumm`);
  });
  it("les motifs de maPlanbar ne s'affichent jamais « [object Object] »", () => {
    const typen = [{ id: "t-1", name: "Muster-Schein", pflicht: true }];
    const p = maPlanbar([{ id: "d-1", typId: "t-1", mitarbeiterId: "m", ablaufAm: "2020-01-01" }], typen, [],
      new Date("2026-10-07"));
    expect(p.planbar, "TÉMOIN : la personne est bien bloquée").toBe(false);
    const h = renderToStaticMarkup(createElement(KettenLage, { code: KETTE_AUFNAHME, lage: aufnahmeLage({ planbar: p }) }));
    expect(h).not.toContain("[object");
    expect(h).toContain("Muster-Schein");
    const mitText = renderToStaticMarkup(createElement(KettenLage, { code: KETTE_AUFNAHME,
      lage: { ...aufnahmeLage({ planbar: p }), gruendeText: "Muster-Schein — abgelaufen" } }));
    expect(mitText).toContain("Muster-Schein — abgelaufen");
  });
});

describe("Hôtes des chaînes · SCHIRM", () => {
  const AKTE = readFileSync(new URL("../../projekte/components/AkteAnsicht.jsx", import.meta.url), "utf8");
  const VW = readFileSync(new URL("../../verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");
  it("l'Akte pose le nouveau chantier et l'Audit-Probe, sans seconde simulation", () => {
    expect(AKTE).toMatch(/<AufgabenKetteBlock code=\{KETTE_NEUER_AUFTRAG\}/);
    expect(AKTE).toMatch(/<AufgabenKetteBlock code=\{KETTE_AUDIT_PROBE\}[\s\S]{0,200}auditProbeLage\(\{ probe \}\)/);
    expect(AKTE).toContain("neuerAuftragAusVarianten(");
    expect(AKTE, "aucune simulation de Machbarkeit dans l'Akte").not.toMatch(/\bmachbarkeit\(\{/);
  });
  it("la Verwaltung ne propose l'entrée qu'à une personne non planifiable", () => {
    expect(VW).toMatch(/aufnahme\.gelesen && !aufnahme\.planbar[\s\S]{0,300}<AufgabenKetteBlock code=\{KETTE_AUFNAHME\}/);
    expect(VW).toContain("gruendeText: p.gruende.length ? sperrGruendeText(p.gruende)");
  });
});
