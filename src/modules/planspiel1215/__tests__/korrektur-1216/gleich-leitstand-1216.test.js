// ============================================================
//  PLANSPIEL 1215 · KORREKTUR 16.12 — BANC D'ÉGALITÉ « PLANSPIEL = LEITSTAND » (audit 1 B2 et B3).
//   ① pour la même semaine, chaque Bahnhof : l'Ist du Planspiel est celui que le Leitstand affiche (gliedAnzeige : la part
//      prouvée quand des heures sont offen), l'offen est dit à part, jamais additionné ; un maillon non mesuré reste
//      « nicht gemessen » (jamais un faux 0) ;
//   ② le goulot du Planspiel est celui du Leitstand (leitstandRechnen, goulot par le Soll sous la clé Q1) ;
//   ③ la clé Q1 éteinte : le goulot d'hier du Leitstand, toujours le même des deux côtés ;
//   ④ « was von allein läuft » : la phrase de l'écran Regler (vorschauSatz), sans double compte sous hotfix:chiffres_regler_1215,
//      et la phrase d'hier clé éteinte — la même des deux côtés dans les deux cas.
//  DONNÉES INVENTÉES (zwillingRegler/__tests__/hotfix-kette-1213.welt.js, kette-im-leitstand-1214.welt.js) : aucun nom réel.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import * as W from "../../../zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import { PROJEKTE, daten } from "../../../zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const BASIS = { "zwilling:leitstand_voll_1213": "an", "zwilling:leitstand_premium_1213": "an", "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an", "zwilling:q3_konzept_1213": "an" };
const Q1 = { "zwilling:q1_konzept_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  (await import("../../../zwillingRegler/q3/SchichtLv.jsx")).schichtLvLeserSetzen(async () => ({ projekte: PROJEKTE(), sd: null }));
}
/** Les deux côtés sur la même lecture : le Leitstand (son modèle et son texte de maillon) et le Planspiel (hôte + lecteur). */
async function beide(karte) {
  await lade(karte);
  const { leitstandRechnen } = await import("../../../zwillingRegler/leitstandPremium/modell.js");
  const { gliedAnzeige } = await import("../../../zwillingRegler/leitstand/kette.js");
  const { quellenFuer } = await import("../../host/quellenLeser.js");
  const { lesenRegelkreis, zahlText } = await import("../../lesen/regelkreis.js");
  const d = daten();
  const ls = leitstandRechnen(d, [], W.HEUTE, "woche");
  const q = quellenFuer({ leitstand: d }, { heute: W.HEUTE, karte, profil: "chefin" });
  const ps = lesenRegelkreis(q.regelkreis, { profil: "chefin", heute: W.HEUTE });
  return { ls, ps, gliedAnzeige, zahlText, eintrag: (id) => ps.eintraege.find((e) => e.id === id) };
}
const std = (zahlText) => (n) => `${zahlText(n)} Std.`;

describe("① ② l'Ist et le goulot de chaque Bahnhof : ceux du Leitstand (clé Q1 AN)", () => {
  it("chaque maillon : même Ist prouvé, l'offen à part, « nicht gemessen » si non mesuré", async () => {
    const { ls, eintrag, gliedAnzeige, zahlText } = await beide({ ...BASIS, ...Q1 });
    expect(ls && ls.kette && ls.kette.glieder.length).toBe(7);
    let mitOffen = 0;
    for (const g of ls.kette.glieder) {
      const e = eintrag(`rk.ist.glied.${g.nr}`); expect(e).toBeTruthy();
      const a = gliedAnzeige(g, std(zahlText));
      if (!a) { expect(e.wert).toBe("nicht gemessen"); expect(e.gemessen).toBe(false); continue; }
      expect(e.wert).toBe(std(zahlText)(a.wert));
      if (g.offen > 0) { mitOffen += 1; expect(e.offen).toBe(std(zahlText)(g.offen)); expect(e.text).toContain("noch offen"); expect(e.wert).not.toBe(std(zahlText)(g.stunden)); }
      else expect(e.offen).toBe(null);
    }
    expect(mitOffen).toBeGreaterThan(0);   // le cas de l'audit (heures encore offen) est bien joué
  });
  it("le goulot est celui du Leitstand", async () => {
    const { ls, eintrag } = await beide({ ...BASIS, ...Q1 });
    const e = eintrag("rk.engpass");
    if (ls.kette.engpass) { expect(e.gemessen).toBe(true); expect(e.text).toContain(`„${ls.kette.glieder[ls.kette.engpass - 1].label}“`); }
    else expect(e.wert).toBe("nicht gemessen");
  });
  it("la semaine est nommée (KW du Leitstand)", async () => {
    const { ls, eintrag } = await beide({ ...BASIS, ...Q1 });
    const { kwText } = await import("../../../../lib/hotfixLesbar1215.js");
    const kw = kwText(ls.fenster.montag);
    expect(kw).toMatch(/^KW \d+$/);
    const g = ls.kette.glieder.find((x) => x.gemessen && x.nr > 1); expect(eintrag(`rk.ist.glied.${g.nr}`).text).toContain(kw);
  });
});

describe("③ clé Q1 éteinte : le goulot d'hier, le même des deux côtés", () => {
  it("même goulot, même Ist", async () => {
    const { ls, eintrag, gliedAnzeige, zahlText } = await beide({ ...BASIS });
    const e = eintrag("rk.engpass");
    if (ls.kette.engpass) expect(e.text).toContain(`„${ls.kette.glieder[ls.kette.engpass - 1].label}“`); else expect(e.wert).toBe("nicht gemessen");
    for (const g of ls.kette.glieder) { const a = gliedAnzeige(g, std(zahlText)); expect(eintrag(`rk.ist.glied.${g.nr}`).wert).toBe(a ? std(zahlText)(a.wert) : "nicht gemessen"); }
  });
});

describe("⑤ le lundi (hotfix:anzeige_1214) : la semaine de départ du Leitstand, la même des deux côtés", () => {
  it("lundi → « vorwoche » pour les deux ; Ist et KW identiques", async () => {
    const karte = { ...BASIS, ...Q1, "hotfix:anzeige_1214": "an" }, MONTAG = "2026-12-14";
    await lade(karte);
    const { leitstandRechnen } = await import("../../../zwillingRegler/leitstandPremium/modell.js");
    const { gliedAnzeige } = await import("../../../zwillingRegler/leitstand/kette.js");
    const { zeitraumHotfix } = await import("../../../../lib/hotfixAnzeige1214.js");
    const { kwText } = await import("../../../../lib/hotfixLesbar1215.js");
    const { quellenFuer } = await import("../../host/quellenLeser.js");
    const { lesenRegelkreis, zahlText } = await import("../../lesen/regelkreis.js");
    expect(zeitraumHotfix("woche", MONTAG)).toBe("vorwoche");
    const d = daten(), ls = leitstandRechnen(d, [], MONTAG, zeitraumHotfix("woche", MONTAG));
    const ps = lesenRegelkreis(quellenFuer({ leitstand: d }, { heute: MONTAG, karte, profil: "chefin" }).regelkreis, { profil: "chefin", heute: MONTAG });
    for (const g of ls.kette.glieder) { const a = gliedAnzeige(g, std(zahlText)); expect(ps.eintraege.find((e) => e.id === `rk.ist.glied.${g.nr}`).wert).toBe(a ? std(zahlText)(a.wert) : "nicht gemessen"); }
    const g = ls.kette.glieder.find((x) => x.gemessen && x.nr > 1);
    if (g) expect(ps.eintraege.find((e) => e.id === `rk.ist.glied.${g.nr}`).text).toContain(kwText(ls.fenster.montag));
  });
});

describe("④ « was von allein läuft » = la phrase de l'écran Regler", () => {
  const JETZT = { allein: 3, nach_ja: 2, bleiben: 6, aktionen: 9, warum: { stufe: 4, lohn: 2 } };
  const lesen = async (karte) => {
    await lade(karte);
    const { vorschauSatz } = await import("../../../zwillingRegler/selbst/selbst.js");
    const { quellenFuer } = await import("../../host/quellenLeser.js");
    const { lesenRegelkreis } = await import("../../lesen/regelkreis.js");
    const q = quellenFuer({ selbst: { global: 2, bereiche: [], jetzt: JETZT, darf: true } }, { heute: W.HEUTE, karte, profil: "chefin" });
    const e = lesenRegelkreis(q.regelkreis, { profil: "chefin", heute: W.HEUTE }).eintraege.find((x) => x.id === "selbst.vorschau");
    return { e, regler: vorschauSatz(JETZT) };
  };
  it("hotfix:chiffres_regler_1215 AN : sans double compte, mot pour mot", async () => {
    const { e, regler } = await lesen({ "hotfix:chiffres_regler_1215": "an" });
    expect(e.wert).toBe(regler);
    expect(e.wert).toContain("4 bleiben bei dir");   // 6 − 2 « nach deinem Ja »
    expect(e.zahlen.bleiben).toBe(4);
  });
  it("clé éteinte : la phrase d'hier, la même des deux côtés", async () => {
    const { e, regler } = await lesen({});
    expect(e.wert).toBe(regler);
  });
});

describe("⑥ hotfix:eine_quelle_1216 AN : Planspiel = la source unique (zahlenQuelle1216.wocheQuelle)", () => {
  for (const [titel, extra] of [["clé Q1 AN", Q1], ["clé Q1 éteinte", {}]]) {
    it(`${titel} : chaque Ist et le goulot sont ceux de wocheQuelle`, async () => {
      const karte = { ...BASIS, ...extra, "hotfix:eine_quelle_1216": "an" };
      const { eintrag, zahlText } = await beide(karte);
      const { wocheQuelle } = await import("../../../zwillingRegler/quelle/zahlenQuelle1216.js");
      const { zeitraumHotfix } = await import("../../../../lib/hotfixAnzeige1214.js");
      const w = wocheQuelle(daten(), [], W.HEUTE, zeitraumHotfix("woche", W.HEUTE));
      expect(w && w.glieder.length).toBe(7);
      for (const g of w.glieder) expect(eintrag(`rk.ist.glied.${g.nr}`).wert).toBe(g.ist == null ? "nicht gemessen" : std(zahlText)(g.ist));
      const e = eintrag("rk.engpass");
      if (w.engpass) { expect(e.nr).toBe(w.engpass.nr); expect(e.text).toContain(`„${w.engpass.label}“`); expect(e.text).toContain(w.engpass.regel === "unter_soll" ? "unter seinem Ziel" : "am stärksten"); }
      else expect(e.wert).toBe("nicht gemessen");
    });
  }
});
