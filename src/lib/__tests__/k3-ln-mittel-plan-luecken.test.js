// ============================================================
//  K3-LN-MITTEL · 30.10.2026 (Audit 12-4, 12-7) — CE QUE LE PLAN N'A PAS
//  FAIT NAÎTRE, DIT AU LN-MANAGER.
//
//  12-4 : les Baustellen sautées par le planFolger (`uebersprungen`) ne
//  s'écrivaient que dans la console de la session Disposition ; le toast ne
//  parlait que de ce qui était né. 12-7 : pour un Kunde « LN mit Istzeiten »,
//  aucun LN ne naît, et personne ne le disait.
//
//  `planLuecken(data)` relit le plan avec LA MÊME fassung que le planFolger
//  (`lnwPlanFassung`), sans rien écrire ; l'écran du LN-Management la montre,
//  et la phrase du planFolger (`planFolgerSatz`) nomme aussi les sautés et
//  les refus au lieu de se taire.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { demoData } from "../demoData.js";
import { checklisteGrappen } from "../checkliste.js";
import { planLuecken, planLueckeText } from "../lnwPlanEingaben.js";

const SRC = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

function mitIstKunde() {
  const data = demoData();
  const kunden = (data.stammdaten && data.stammdaten.kundenStammdaten) || [];
  const gleich = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  const ziel = checklisteGrappen({ weeks: data.weeks }).find((g) => g.kunde && kunden.some((x) => gleich(x.name, g.kunde)));
  const k = ziel ? kunden.find((x) => gleich(x.name, ziel.kunde)) : null;
  if (k) k.lnwMitIstzeiten = true;
  return { data, ziel, gefunden: !!k };
}

describe("Audit 12-4 / 12-7 — les Baustellen sans Nachweis se nomment", () => {
  it("un Kunde « LN mit Istzeiten » : sa Baustelle « wartet auf Ist-Zeiten »", () => {
    const { data, ziel, gefunden } = mitIstKunde();
    expect(gefunden).toBe(true);
    const l = planLuecken(data);
    const eintrag = l.find((x) => x.baustelle === (ziel.baustelle || "?"));
    expect(eintrag).toBeTruthy();
    expect(eintrag.grund).toBe("lnw_mit_istzeiten");
    expect(planLueckeText(eintrag.grund)).toBe("wartet auf Ist-Zeiten");
  });

  it("plan non lu : null (pas « aucun manque ») ; plan lu sans manque : []", () => {
    expect(planLuecken(null)).toBe(null);
    expect(planLuecken({ weeks: [] })).toEqual([]);
  });

  it("un motif de refus de la préparation se lit en mots, jamais en code nu", () => {
    expect(planLueckeText("lnw_keine_tage")).toBe("Kein Leistungszeitraum — ohne Datum gibt es keine Zeile");
    expect(planLueckeText("lnw_quatsch")).toBe("Kein Nachweis abgeleitet");
  });

  it("l'écran du LN-Management les montre, une ligne par Baustelle", async () => {
    const { default: LnPlanLuecken } = await import("../../modules/ln/components/LnPlanLuecken.jsx");
    const { data, ziel } = mitIstKunde();
    const html = renderToStaticMarkup(createElement(LnPlanLuecken, { data }));
    expect(html).toContain('data-anker="ln-mgmt.plan-luecken"');
    expect(html).toContain(ziel.baustelle);
    expect(html).toContain("wartet auf Ist-Zeiten");
    expect(renderToStaticMarkup(createElement(LnPlanLuecken, { data: demoData() }))).toBe("");
    const VIEW = SRC("src/modules/ln/components/LnManagementView.jsx");
    expect(VIEW).toContain("<LnPlanLuecken data={data} />");
  });

  it("le toast du planFolger nomme les sautés et les refus, même sans naissance (Nachtrag ③ : planFolgerMeldung)", async () => {
    const { planFolgerMeldung } = await import("../dokument/planFolger.js");
    const leer = { ln: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] }, checkliste: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] }, uebersprungen: [] };
    expect(planFolgerMeldung(leer)).toBe(null);
    expect(planFolgerMeldung({ ...leer, uebersprungen: ["Baustelle A: lnw_mit_istzeiten", "Baustelle B: checkliste_anr_0"] }))
      .toBe("Ohne Leistungsnachweis: 1 Baustelle(n)");
    expect(planFolgerMeldung({ ...leer, ln: { ...leer.ln, angelegt: ["d1"], refus: [{ was: "C", code: "fehler" }] } }))
      .toBe("Aus dem Wochenplan abgeleitet: 1 Leistungsnachweis(e) — Nicht gespeichert: 1");
  });
});
