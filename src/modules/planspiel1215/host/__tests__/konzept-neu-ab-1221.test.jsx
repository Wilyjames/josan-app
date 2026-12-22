// ============================================================
//  C2-PS-KONZEPT-KRISE P4 · 21.12.2026 — banc de planspiel:konzept_neu_ab_1221 (concept §7.7 dans le Planspiel).
//   ① la clé : littérale, exactement « an » ; plan.js ; fiche Empfehlung: an avec Rückweg ;
//   ② AUS : la section d'avant à l'octet (aucune partie 8) ; AN : la partie 8 et son geste, la carte pas chargée avant ;
//   ③ le lecteur de clés de la carte : ses deux clés d'écran « an », le reste tel quel (echte_daten reste exigée) ;
//   ④ deux cartes « Neue Baustelle » A et B sur la semaine INVENTÉE (welt4Wochen) ; sans plan : « nicht gelesen ».
//  DONNÉES INVENTÉES. Rien n'est lu au serveur, rien n'est écrit.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as SK from "../../../../lib/schalterKarte.js";
import { NEU_AB_SCHALTER, neuAbAn, kartenLeser, KARTE_SCHALTER } from "../konzeptNeuAB1221.js";
import { KONZEPT_KRISE_SCHALTER } from "../konzeptKrise1221.js";
import { KonzeptKrise, NeuAB } from "../KonzeptKrise1221.jsx";
import NeuAB1221 from "../NeuAB1221.jsx";
import { ohneBetrag, PREIS_TEXT } from "../konzeptNeuAB1221.js";
import { PREIS_TEXT as MODELL_PREIS } from "../../../v2/ansicht/teamEcran1219/modell.js";
import { SCHLUESSEL } from "../../../v2/pilot/plan.js";
import { welt4Wochen } from "../../../v2/ziel/__tests__/_welt4wochen.js";

const RACINE = resolve(__dirname, "../../../../..");
afterEach(() => { SK.schalterLeserSetzen(null); });

describe("① la clé", () => {
  it("littérale ; exactement « an » ; illisible = AUS", () => {
    expect(NEU_AB_SCHALTER).toBe("planspiel:konzept_neu_ab_1221");
    expect(neuAbAn((k) => k === NEU_AB_SCHALTER)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(neuAbAn(an)).toBe(false);
  });
  it("plan.js ; fiche avec Rückweg et Empfehlung: an", () => {
    expect(SCHLUESSEL.filter((s) => s.key === NEU_AB_SCHALTER)).toHaveLength(1);
    const f = readFileSync(resolve(RACINE, "docs/schalter/planspiel-konzept-neu-ab-1221.md"), "utf8");
    expect(f.split("\n")[0].startsWith(`# ${NEU_AB_SCHALTER} — `)).toBe(true);
    expect(f).toContain(`read_from["${NEU_AB_SCHALTER}"]`);
    expect(f).toMatch(/## Rückweg/);
    expect(f).toMatch(/\*\*Empfehlung: an\*\*/);
  });
});

describe("② AUS à l'octet · AN : la partie 8", () => {
  it("AUS (absente ou « aus ») : même HTML, aucune partie 8", () => {
    SK.schalterLeserSetzen(() => ({ [KONZEPT_KRISE_SCHALTER]: "an" }));
    const ohne = renderToStaticMarkup(<KonzeptKrise stand={null} heute="2026-12-14" rolle="chefin" />);
    SK.schalterLeserSetzen(() => ({ [KONZEPT_KRISE_SCHALTER]: "an", [NEU_AB_SCHALTER]: "aus" }));
    expect(renderToStaticMarkup(<KonzeptKrise stand={null} heute="2026-12-14" rolle="chefin" />)).toBe(ohne);
    expect(ohne).not.toContain("data-neu-ab-1221");
  });
  it("AN : la partie 8 avec son geste ; rien chargé avant le geste", () => {
    // 22.12 (C2-GARDES-RETRAIT-4, point 5) : règles d'écran du Planspiel retirées (select, px, tailles, #000, heures).
    SK.schalterLeserSetzen(() => ({ [KONZEPT_KRISE_SCHALTER]: "an", [NEU_AB_SCHALTER]: "an" }));
    const h = renderToStaticMarkup(<KonzeptKrise stand={null} heute="2026-12-14" rolle="chefin" />);
    expect(h).toContain("8 · Neuer Auftrag: Variante A und B");
    expect(h).toContain('data-geste="neu-ab"');
    let n = 0;
    renderToStaticMarkup(<NeuAB laden={() => { n += 1; return Promise.resolve([]); }} />);
    expect(n).toBe(0);
  });
});

describe("③ le lecteur de clés de la carte", () => {
  it("ses deux clés d'écran « an » ; le reste suit la carte ; une erreur = AUS", () => {
    const l = kartenLeser((k) => k === "concept:v2_echte_daten_1217");
    for (const k of KARTE_SCHALTER) expect(l(k)).toBe(true);
    expect(l("concept:v2_echte_daten_1217")).toBe(true);
    expect(l("concept:autre")).toBe(false);
    expect(kartenLeser(() => { throw new Error("x"); })("concept:v2_echte_daten_1217")).toBe(false);
  });
});

describe("④ deux variantes A et B sur la semaine inventée", () => {
  const L = { profil: "chefin", darf: { plan: true, antraege: false, unterkunft: false } };
  it("echte_daten AN : deux variantes, gestes d'équipe et de date, AUCUN montant (le prix « simuliert » du moteur est retiré)", () => {
    SK.schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an" }));
    const w = welt4Wochen({ wochen: 1 });
    const h = renderToStaticMarkup(<NeuAB1221 stand={{ weeks: w.wochen, week: w.wochen[0], sd: w.stammdaten }} L={L} an={kartenLeser()} />);
    expect(h).toContain('data-variante="A"');
    expect(h).toContain('data-variante="B"');
    expect((h.match(/data-geste="neu-ab-team"/g) || []).length).toBeGreaterThan(1);
    expect(h).toContain('data-geste="neu-ab-termin"');
    expect(h).not.toMatch(/€/);
    expect(h).toContain("Preis je Nacht: nicht festgelegt");
    expect(h).not.toMatch(/<select/);
  });
  it("ohneBetrag : tout texte avec un montant devient « nicht festgelegt », une seule fois", () => {
    expect(ohneBetrag(["Preis je Nacht: 55 € (simuliert)", "Kosten offen (simuliert): 110 € bei 55 € je Nacht.", "Team frei"])).toEqual(["Preis je Nacht: nicht festgelegt", "Team frei"]);
    expect(ohneBetrag([])).toEqual(["Preis je Nacht: nicht festgelegt"]);
    expect(PREIS_TEXT).toBe(MODELL_PREIS);
  });
  it("sans plan lu : « nicht gelesen » ; sans droit Plan : « nicht gelesen »", () => {
    expect(renderToStaticMarkup(<NeuAB1221 stand={null} L={L} />)).toContain("nicht gelesen: der Wochenplan ist nicht geladen.");
    SK.schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an" }));
    const w = welt4Wochen({ wochen: 1 });
    expect(renderToStaticMarkup(<NeuAB1221 stand={{ weeks: w.wochen, sd: w.stammdaten }} L={{ profil: "mitarbeiter", darf: { plan: false } }} an={kartenLeser()} />)).toContain("kein Recht auf den Plan");
  });
});
