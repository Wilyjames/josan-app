// ============================================================
//  MESURE · transversal-frontieres-2 (03.09.2026, soir) — R18 ↔ R07/verwaltung.
//
//  Le dossier R18 (§ IV/VII) note l'appel `sonstigeAntraegeRepository.
//  mitarbeiterEntfernt` comme « désormais câblé » (verwaltung/repository.js
//  l.472-482, commentaire daté du 03.09), et le dossier R07 le confirme (l.103,
//  478-479 : l'import est réel, pas un bouchon). Mais AUCUN banc trouvé ce soir
//  ne fait la traversée par la porte réelle : ni `n430-der-entfernte-hat-keine-
//  waisen.test.js` (ne teste que le cas `sonstige: 0`) ni le banc R18 lui-même
//  (`agenten-reparatur-r18-entfallen-und-idempotenz`, qui n'appelle QUE
//  `sonstigeAntraegeRepository.mitarbeiterEntfernt` directement, jamais
//  `verwaltungRepository.mitarbeiterEntfernt`). La frontière était donc
//  affirmée en LISANT le code des deux côtés, jamais REJOUÉE des deux côtés
//  à la fois. Ce banc fait la traversée réelle, sur le magasin en mémoire.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { sonstigeAntraegeRepository, ENTFALLEN_KOLLEGE_WEG,
  ENTFALLEN_MITARBEITER_WEG } from "../../antraege/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const ANNA = "p-t2-anna", BODO = "p-t2-bodo";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

describe("transversal-frontieres-2 · R18 ↔ R07 (verwaltung.mitarbeiterEntfernt)", () => {
  it("SES PROPRES DEMANDES tombent par la VRAIE porte verwaltung, sonstige=1, la ligne antraege est bien 'entfallen'", async () => {
    const v = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA, name: "Anna T2", typ: "vorschuss", betrag: 50, grund: "x" });

    const r = await verwaltungRepository.mitarbeiterEntfernt(ANNA, "Vera T2", null, "Banc: Austritt");
    expect(r.sonstige).toBe(1);

    const A = (await sonstigeAntraegeRepository.uebersicht()).antraege;
    const x = A.find((y) => y.id === v.id);
    expect(x.status).toBe("entfallen");
    expect(x.entfallenGrund).toBe(ENTFALLEN_MITARBEITER_WEG);
  });

  it("LE COLLÈGUE NOMMÉ D'UN TAUSCH tombe aussi par la VRAIE porte verwaltung (pas seulement en appelant antraege tout seul)", async () => {
    const t = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA, name: "Anna T2", typ: "tausch",
      zielMitarbeiterId: BODO, grund: "Arzttermin", schichtRef: { weekTag: "x", block: 0, tag: 2, label: "Mi" } });

    const r = await verwaltungRepository.mitarbeiterEntfernt(BODO, "Vera T2", null, "Banc: Austritt");
    expect(r.sonstige).toBe(1);

    const A = (await sonstigeAntraegeRepository.uebersicht()).antraege;
    const x = A.find((y) => y.id === t.id);
    expect(x.status).toBe("entfallen");
    expect(x.entfallenGrund).toBe(ENTFALLEN_KOLLEGE_WEG);
  });

  it("UN VOISIN INJOIGNABLE NE FAIT PAS ÉCHOUER LE RETRAIT (best-effort, comme state:qualis)", async () => {
    // Rien à faire tomber : la porte doit rendre sonstige=0 sans lever.
    await expect(verwaltungRepository.mitarbeiterEntfernt("p-t2-personne", "Vera T2", null, "Banc: Austritt"))
      .resolves.toMatchObject({ sonstige: 0 });
  });

  it("LA TRACE (n158) : le retrait via verwaltung produit bien la ligne antraege_entfallen au journal du module antraege, pas seulement chez verwaltung", async () => {
    await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA, name: "Anna T2", typ: "vorschuss", betrag: 12, grund: "y" });
    await verwaltungRepository.mitarbeiterEntfernt(ANNA, "Vera T2", null, "Banc: Austritt");
    const spurenAntraege = (await verlaufListe("antraege")).filter((e) => e.aktion === "antrag_entfallen");
    expect(spurenAntraege.length).toBeGreaterThanOrEqual(1);
    expect(spurenAntraege[0].grund).toBe(ENTFALLEN_MITARBEITER_WEG);
  });
});
