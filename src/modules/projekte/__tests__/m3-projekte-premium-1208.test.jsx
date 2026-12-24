// ============================================================
//  M3 HOTFIX 08.12 · PROJEKTE PREMIUM — banc de read_from["projekte:premium_1208"].
//  ① AUS : la liste rend, octet pour octet, l'écran de 4e584ef31b (md5 du balisage, monde inventé) ;
//  ② (1) Auftragswert = Σ Preis × Menge LV quand un LV existe (un LV à 732.600,00 €, un à 732.900,00 €),
//      le champ Budget saisi (732.600,00 € partout) n'est plus lu pour un projet à LV ;
//  ③ (2) aucune « Abweichung » négative avant le travail : Ist / Soll · % · Rest ; écart seulement si Ist > Soll
//      ou si la prévision au prorata du Zeitraum dépasse ;
//  ④ (3) « 22.500,0 h » (séparateur de milliers) ;
//  ⑤ AN : la liste en cartes, les tuiles du détail.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { PROJEKTE_QK } from "../repository.js";
import ProjekteBereich from "../components/ProjekteBereich.jsx";
import { PjpKacheln } from "../projektPremiumKarten.jsx";
import { premiumAn, stundenDe, mengeDe, lvAuftragswert, mitLvBudget, stundenStand, zeitAnteil, nachtragSummen, pjpZahlen, LV_QK } from "../projektPremium.js";

const S = "projekte:premium_1208";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); _readFromFuerBank({}); });
afterEach(() => { _readFromFuerBank({}); setDemo(false); });

/** 17 positions inventées ; la dernière porte le reste → 732.600,00 € (ou 732.900,00 € avec `plus300`). */
function positionen(plus300 = false) {
  const roh = [[31.5, 8000], [38, 2500], [4.2, 3000], [6.5, 800], [9.8, 200], [145, 300], [420, 40], [6.5, 900], [12.4, 2000], [0.35, 30000], [85, 60], [70, 120], [1.2, 4000], [58, 1500], [380, 60], [25, 400]];
  const pos = roh.map(([preis, mengeLV], i) => ({ nr: `01.01.${String(10 * (i + 1)).padStart(4, "0")}`, kurztext: `Position ${i + 1} (erfunden)`, einheit: "h", preis, mengeLV, mengeNT: 0 }));
  const summeCt = roh.reduce((s, [p, m]) => s + Math.round(p * m * 100), 0);
  pos.push({ nr: "05.01.0020", kurztext: "Rest (erfunden)", einheit: "€", preis: 1, mengeLV: (73260000 - summeCt) / 100 + (plus300 ? 300 : 0), mengeNT: 0 });
  return pos;
}
const projekt = (id, titel, plus300, extra = {}) => ({ id, titel, kunde: "Kunde Erfunden", pnr: `G00000010${id.slice(1)}`, anrs: [], baustellen: [],
  budget: { gesamt: 732600 }, sollStunden: { 100: 22500 }, zeitraum: { von: "2026-11-01", bis: "2027-10-31" },
  lose: [{ id: "los_" + id, projektNr: `G00000010${id.slice(1)}`, titel, positionen: positionen(plus300), abrufe: [], rechnungsSchluessel: [] }], ...extra });
const WELT = () => ({
  projekte: [projekt("p1", "Maßnahme Nord (erfunden)", false), projekt("p2", "Maßnahme Ost (erfunden)", true),
    { id: "p5", titel: "Ohne LV (erfunden)", kunde: "Kunde Zwei", pnr: "PN-1", anrs: [], baustellen: [], budget: { gesamt: 18000 }, sollStunden: { 100: 320 }, preise: { 100: 42 }, istKorrektur: { 100: 365.5 } }],
  nachtraege: [{ id: "n1", projektId: "p2", nr: "N-001", status: "genehmigt", betreff: "x", betrag: 4380 }, { id: "n2", projektId: "p2", nr: "N-002", status: "eingereicht", betreff: "y", betrag: 2030 }],
  kataloge: { "Kunde Erfunden": { 100: 36.5 } },
});
const liste = () => {
  queryClient.setQueryData(PROJEKTE_QK, WELT());
  queryClient.setQueryData(LV_QK, { reg: [], zuordnung: {}, nachtraege: [] });
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><ProjekteBereich data={{ weeks: [] }} drole="master" toast={() => {}} /></QueryClientProvider>);
};
const md5 = (s) => createHash("md5").update(s).digest("hex");

describe("① AUS : l'écran d'hier, octet pour octet", () => {
  it("la clé est éteinte par défaut ; la liste ne porte ni `pjp` ni feuille premium", () => {
    expect(premiumAn()).toBe(false);
    const html = liste();
    expect(html).not.toMatch(/pjp/);
    expect(html).toContain("von 732.600,00 €");   // le défaut d'hier, gardé tel quel sous AUS (bouton de retour)
    expect(html).toContain("-22500,0 h");
  });
  it("md5 du balisage = celui de 4e584ef31b (même monde, même rendu)", () => {
    // 24.12 (Chef) : « Std. », jamais « h ». Ces mots remis comme avant, le balisage est celui de 4e584ef31b.
    const vorher = liste().replaceAll("Soll (Std.)", "Soll (h)").replaceAll("Ist (Std.)", "Ist (h)").replaceAll("Preis €/Std.", "Preis €/h").replaceAll("(€/Std. Verkauf)", "(€/h Verkauf)");
    expect(md5(vorher)).toBe(AUS_MD5_4E584EF31B);
  });
});

describe("② (1) l'Auftragswert vient du LV", () => {
  it("Σ Preis × Menge LV au centime : 732.600,00 € et 732.900,00 €", () => {
    const [p1, p2, p5] = WELT().projekte;
    expect(lvAuftragswert(p1)).toEqual({ summe: 732600, positionen: 17, lose: 1 });
    expect(lvAuftragswert(p2).summe).toBe(732900);
    expect(lvAuftragswert(p5).summe).toBeNull();
    expect(mitLvBudget(p2).budget.gesamt).toBe(732900);
    expect(mitLvBudget(p5)).toBe(p5);   // sans LV : le champ Budget, l'objet tel quel
    expect(p2.budget.gesamt).toBe(732600);   // rien n'est écrit
  });
  it("AN : chaque carte dit SON Auftragswert (le genehmigte Nachtrag s'ajoute au cadre, comme hier)", () => {
    _readFromFuerBank({ [S]: "an" });
    const html = liste();
    const karte = (id) => html.slice(html.indexOf(`data-testid="pjp-karte-${id}"`), html.indexOf("</li>", html.indexOf(`data-testid="pjp-karte-${id}"`)));
    expect(karte("p1")).toContain("732.600,00 €");
    expect(karte("p1")).not.toContain("732.900,00 €");
    expect(karte("p2")).toContain("737.280,00 €");   // 732.900 + 4.380 genehmigt
    expect(karte("p2")).toContain("Rest 737.280,00 €");
    expect(karte("p5")).toContain("18.000,00 €");
    expect(karte("p5")).toContain("Budget (manuell)");
  });
});

describe("③ (2) pas d'écart avant le travail", () => {
  it("0 h sur 22.500 h : « 0,0 / 22.500,0 h », 0 %, Rest — aucune valeur négative", () => {
    _readFromFuerBank({ [S]: "an" });
    const html = liste();
    expect(html).not.toMatch(/-22[.]?500/);
    expect(html).not.toContain("Abweichung</span>");
    expect(html).toMatch(/0,0 <span class="pjp-von">\/ 22\.500,0 h<\/span>/);
    expect(html).toContain("0 % · Rest 22.500,0 h");
  });
  it("Ist > Soll : signalé (+45,5 h) ; prévision au prorata seulement une fois la période entamée", () => {
    expect(stundenStand({ ist: 365.5, soll: 320 })).toMatchObject({ ueber: true, mehr: 45.5, stufe: "ueber" });
    expect(stundenStand({ ist: 0, soll: 22500, zeitraum: { von: "2026-11-01", bis: "2027-10-31" }, heute: "2026-12-08" }).stufe).toBe("offen");
    // 30 % du temps écoulé, 9.000 h faites → prévision 30.000 h > 22.500 h
    const z = { von: "2026-01-01", bis: "2026-12-31" };
    const a = zeitAnteil(z, "2026-04-20");
    expect(a).toBeGreaterThan(0.29); expect(a).toBeLessThan(0.31);
    const s = stundenStand({ ist: 9000, soll: 22500, zeitraum: z, heute: "2026-04-20" });
    expect(s.stufe).toBe("prognose"); expect(s.prognoseUeber).toBe(true); expect(s.ueber).toBe(false);
    expect(stundenStand({ ist: 1840, soll: 22500, zeitraum: { von: "2026-11-01", bis: "2027-10-31" }, heute: "2026-12-08" }).stufe).toBe("ok");
    expect(stundenStand({ ist: 5, soll: null }).stufe).toBe("ohne_soll");
    _readFromFuerBank({ [S]: "an" });
    expect(liste()).toContain("über Soll +45,5 h");
  });
});

describe("④ (3) le format allemand", () => {
  it("heures et quantités groupées", () => {
    expect(stundenDe(22500)).toBe("22.500,0 h");
    expect(stundenDe(1234567.25)).toBe("1.234.567,3 h");
    expect(stundenDe(-0.01)).toBe("0,0 h");
    expect(stundenDe(-1500)).toBe("-1.500,0 h");
    expect(mengeDe(30000)).toBe("30.000");
    expect(mengeDe(126590.5)).toBe("126.590,5");
    expect(mengeDe(0.125)).toBe("0,125");
  });
});

describe("⑤ AN : cartes et tuiles", () => {
  it("la liste : une carte par projet, ancres d'hier gardées, feuille posée", () => {
    _readFromFuerBank({ [S]: "an" });
    const html = liste();
    expect(html).toContain('class="pjp-raster"');
    expect((html.match(/class="pjp-karte"/g) || []).length).toBe(3);
    expect((html.match(/data-anker="projekte.projekt"/g) || []).length).toBe(3);
    expect(html).toContain("kf-lt stk rf-qm-projekte pjp");
    expect(html).toContain(".pjp-raster{");
  });
  it("les tuiles du détail : Auftragswert du LV, Nachträge genehmigt / offen, Stunden, le champ Budget remplacé dit", () => {
    const w = WELT(); const p = w.projekte[1];
    const z = pjpZahlen({ p, ist: { gesamtStunden: 1840, verbraucht: 67160 }, nachtraege: w.nachtraege, lvDaten: { reg: [], zuordnung: {} }, heute: "2026-12-08" });
    expect(z.nt).toEqual(nachtragSummen(w.nachtraege, "p2"));
    expect(z.nt).toMatchObject({ genehmigt: 4380, offen: 2030, nOffen: 1 });
    const html = renderToStaticMarkup(<PjpKacheln projekt={p} stand={z.stand} lv={z.lv} abgerufen={z.abgerufen} nt={z.nt} h={z.h} verbraucht={67160} ohnePreis={false} />);
    expect(html).toContain("737.280,00 €");
    expect(html).toContain("aus dem LV · 1 Los · 17 Positionen");
    expect(html).toContain("1 offen: 2.030,00 €");
    expect(html).toMatch(/1\.840,0 <span class="pjp-von">\/ 22\.500,0 h<\/span>/);
    expect(html).toContain("8,2 % · Rest 20.660,0 h");
    expect(html).toContain('data-testid="pjp-budgetfeld"');
    expect(html).toContain("732.600,00 €");
  });
});

// Le md5 du balisage AUS de la liste, mesuré à 4e584ef31b avec ce même monde (scratchpad M3, banc jumeau).
const AUS_MD5_4E584EF31B = "a40cdcea0a150670a00a8ea675239615";
