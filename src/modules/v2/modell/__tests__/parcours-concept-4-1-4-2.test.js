// concept 4.1 — « Évolution entre les deux revues » ; concept 4.2 — « Parcours à conserver et à prolonger ».
// Ce banc ne réécrit et ne relance AUCUN banc de ces parcours : il prouve qu'ils sont CONSERVÉS dans la version à livrer
// (concept 4.4 : « rejouer les contre-exemples sur la version réellement destinée à être livrée »).
// Pour chaque ligne des deux tableaux : la fiche de la clé est là, le code qui porte le parcours est là et nomme encore
// sa clé ; et les deux garde-fous que 4.1 cite comme acquis (échange jamais inscrit seul ; justificatifs carburant
// jamais transmis sans validation humaine) tiennent toujours. Lecture de texte seulement : aucun fichier de paie,
// aucune écriture. Les fichiers lus sont ceux que le concept cite (T01–T16, N19–N29, S03, S58), sans ancre #L.
// Doc : docs/v2-1216/reprise/concept-4-1.md.
import { describe, it, expect, afterAll, vi } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { zielMitZeitbefund, ZEITBEFUND_LN_REGEL, ZEITBEFUND_LN_SCHALTER } from "../../../ln/zeitbefundLnRegel1214.js";

// C2-BANCS-PAIE-COUPE (I63, 19.12.2026) — le banc ne charge plus la paie : zeitbefundLnRegel1214.js → data/backendFlag.js
// → lib/lohnEntscheide1111.js (et lib/roles.js → lib/lohnKontoProfile.js). Coupe du maillon qui précède la paie,
// backendFlag.js : seul `schalterAn` est lu ; le banc passe toujours la clé (3e argument), la valeur mockée n'y entre pas.
vi.mock("../../../../data/backendFlag.js", () => ({ schalterAn: () => undefined }));
const geladen = () => { const m = globalThis.__vitest_worker__?.evaluatedModules?.fileToModulesMap; return m && typeof m.keys === "function" ? [...m.keys()].map(String) : []; };
afterAll(() => { const l = geladen(); expect(l.length).toBeGreaterThan(3); expect(l.filter((f) => /lohn/i.test(f))).toEqual([]); });

const R = resolve(__dirname, "../../../../..");
const da = (p) => existsSync(join(R, p));
const text = (p) => readFileSync(join(R, p), "utf8");
const fiche = (k) => `docs/schalter/${k.replace(/[:_]/g, "-")}.md`;

// concept 4.1 : les « points d'appui » du tableau (T01–T07, T15, T16), présents dans la version livrée
const APPUI_4_1 = [
  ["Coordination et Netz", "docs/schalter/zwilling-autopilot-1214.md"],
  ["Planning", "docs/schalter/autopilot-planung-1214.md"],
  ["Ressources", "docs/schalter/autopilot-res-1214.md"],
  ["Argent hors paie", "docs/schalter/autopilot-geld-1214.md"],
  ["Administration et conformité", "docs/schalter/autopilot-verw-1214.md"],
  ["LN et leviers", "docs/schalter/concept-ziel-hebel-klick-1214.md"],
  ["Communication", "docs/schalter/autopilot-komm-1214.md"],
  ["Terrain (T15)", "supabase/migrations/20261214140000_autopilot_terrain.sql"],
  ["Terrain (T16)", "supabase/migrations/20261214140100_autopilot_terrain_lot2.sql"],
];

describe("concept 4.1 · les points d'appui de la fusion sont dans la version livrée", () => {
  for (const [domaine, p] of APPUI_4_1) it(`${domaine} : ${p}`, () => expect(da(p)).toBe(true));

  it("Planning : l'accord n'inscrit pas l'échange seul — TAUSCH_AUTO_FREIGEGEBEN reste false (S58, N19)", () => {
    expect(text("src/modules/autopilotPlanung/tauschAuto.js")).toMatch(/export const TAUSCH_AUTO_FREIGEGEBEN = false;/);
  });

  it("Argent hors paie : la DERNIÈRE définition de geld_lexoffice_auto_freigeben propose seulement, rien ne part (N20)", () => {
    const def = readdirSync(join(R, "supabase/migrations")).filter((n) => n.endsWith(".sql")).sort()
      .filter((n) => /function public\.geld_lexoffice_auto_freigeben\b/.test(text(`supabase/migrations/${n}`)));
    expect(def.length).toBeGreaterThan(0);
    const letzte = text(`supabase/migrations/${def[def.length - 1]}`);
    expect(letzte).toMatch(/'modus', 'vorschlag'/);
    expect(letzte).toMatch(/'freigegeben', 0/);
  });
});

// concept 4.2 : une ligne par parcours — [libellé, clé, fichiers qui portent le parcours]
const PARCOURS_4_2 = [
  ["T08 compléments de la bande premium", "concept:band_premium_reste_1214", ["src/modules/zwillingRegler/premium/bandPremiumReste.jsx"]],
  ["T09 avertissement de logement au geste Plan senden", "concept:plan_unterkunft_1214",
    ["src/modules/einsatzsteuerung/planUnterkunft1214.js", "src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx", "src/modules/einsatzsteuerung/components/PlanUnterkunftHinweis.jsx"]],
  ["T10 Zeitbefund offen dans la boucle LN", "concept:zeitbefund_ln_1214", ["src/modules/ln/zeitbefundLnRegel1214.js"]],
  ["T11 chaîne dans le Leitstand", "concept:kette_im_leitstand_1214",
    ["src/modules/zwillingRegler/leitstandPremium/ketteImLeitstand.js", "src/modules/zwillingRegler/leitstandPremium/KetteImLeitstand.jsx"]],
  ["T12 surveillance des positions LV", "concept:lv_waechter_1214", ["src/modules/projekte/components/LvWaechter.jsx"]],
  ["T14 effets du planning avant sauvegarde", "concept:impakt_vor_speichern_1214", ["src/modules/zwillingRegler/vorSpeichern/WirkungVorab.jsx"]],
  ["N24 accès du salarié à Mein digitaler Zwilling", "ma:mein_zwilling_sichtbar_1214", ["src/modules/maHeute/components/DeinStand.jsx"]],
  ["N25 décisions et processus réunis", "zwilling:ablaeufe_neu_1214", ["src/modules/zwillingRegler/ablaeufeNeu/schalter.js"]],
  ["N26 cinq réglages du réseau dans le cockpit", "zwilling:cockpit_fuenf_offen_1214", ["src/modules/zwillingRegler/cockpitFuenf/CockpitFuenf.jsx"]],
  ["N27 tendance et détails du Leitstand", "zwilling:leitstand_reste_1214", ["src/modules/zwillingRegler/leitstandPremium/resteSchalter.js"]],
  ["N28 dépôts de documents reliés à l'état partagé", "zwilling:uploads_verbunden_1214", ["src/modules/audit/components/NkFoto1214.jsx"]],
  ["S03 état partagé (clé dont N28 dépend)", "zwilling:ein_zustand_1213", ["src/lib/entscheidungen.js"]],
];

describe("concept 4.2 · chaque parcours documenté est conservé (fiche + code qui nomme sa clé)", () => {
  for (const [nom, k, dateien] of PARCOURS_4_2) {
    it(`${nom} — ${k}`, () => {
      expect(da(fiche(k))).toBe(true);
      for (const p of dateien) {
        expect(da(p)).toBe(true);
        expect(text(p).includes(k) || /_SCHALTER\b/.test(text(p))).toBe(true);
      }
      expect(dateien.some((p) => text(p).includes(k))).toBe(true);
    });
  }
  it("N24 + N14/N29 : la migration du Mein-Zwilling est toujours là", () => {
    expect(da("supabase/migrations/20261214120300_autopilot_mein_zwilling.sql")).toBe(true);
  });
});

describe("concept 4.2 · T10 prolongé sans changer l'existant : clé AUS = l'objectif tel quel (le même objet)", () => {
  const zl = Object.freeze({ id: "ln_3t", regeln: Object.freeze(["a", "b"]) });
  it("AUS : même objet, deux règles d'hier", () => {
    expect(zielMitZeitbefund("lnb", zl, false)).toBe(zl);
  });
  it("AN : la règle « Zeitbefund offen » s'ajoute avant envoi, une seule fois, pour lnb / ln_3t seulement", () => {
    const an = zielMitZeitbefund("lnb", zl, true);
    expect(an.regeln).toEqual(["a", "b", ZEITBEFUND_LN_REGEL]);
    expect(zielMitZeitbefund("lnb", an, true)).toBe(an);
    expect(zielMitZeitbefund("dispo", zl, true)).toBe(zl);
    expect(ZEITBEFUND_LN_SCHALTER).toBe("concept:zeitbefund_ln_1214");
  });
});

describe("C2-BANCS-PAIE-COUPE · le banc ne charge pas la paie", () => {
  it("registre des modules chargés : la règle est là, aucun chemin « lohn »", () => {
    const l = geladen();
    expect(l.some((f) => f.endsWith("/ln/zeitbefundLnRegel1214.js"))).toBe(true);
    expect(l.filter((f) => /lohn/i.test(f))).toEqual([]);
  });
});
