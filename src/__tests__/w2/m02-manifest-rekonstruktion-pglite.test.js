// ============================================================
//  M01/M02/M04 (audit Welle 2, 26.10.2026) — LA BASE SE RECONSTRUIT DEPUIS
//  LE DÉPÔT, ET SES DROITS EFFECTIFS SONT CEUX DE LA PRODUCTION.
//
//  scripts/db-manifest.mjs reconstruit une base PGlite depuis
//  supabase/migrations (procédure officielle scripts/lib/migrations-bootstrap.mjs,
//  droits par défaut de Supabase compris), en tire le manifeste — tables,
//  colonnes, RLS, policies, vues, index, triggers, contraintes, GRANTs par rôle,
//  et pour chaque fonction : signature, SECURITY DEFINER, search_path, EXECUTE
//  par rôle, empreinte du corps — et le compare à supabase/baseline/
//  manifest-produktion.json, mesuré sur la Production (lecture seule). Un EXECUTE rouvert (A01), une
//  policy changée, une migration qui ne se rejoue plus : une ligne nommée ici.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { rekonstruktionPruefen, vergleichen } from "../../../scripts/db-manifest.mjs";

describe("M02 — manifeste reconstruit = manifeste Production", () => {
  it("aucun écart hors ceux nommés dans manifest-abweichungen.json", async () => {
    //  INDÉPENDANT DE LA DATE DU JOUR (bancs datés, A.q-waechter) : les migrations préparent les partitions de
    //  event_log selon now() ; le dépôt est donc rebâti AU JOUR où la Production a été lue (gelesen_am de la
    //  référence). Sans cela : écart « policy:event_log_2027_07… » dès le 01.12.2026.
    const ref = JSON.parse(readFileSync(new URL("../../../supabase/baseline/manifest-produktion.json", import.meta.url), "utf8"));
    expect(Number.isNaN(Date.parse(ref.gelesen_am)), "la référence porte sa date de lecture").toBe(false);
    vi.useFakeTimers({ now: new Date(ref.gelesen_am), toFake: ["Date"] });
    let diff;
    try { ({ diff } = await rekonstruktionPruefen()); } finally { vi.useRealTimers(); }
    expect(diff.map((d) => d.id)).toEqual([]);
  }, 240_000);

  it("la comparaison NOMME un EXECUTE rouvert (le cas A01)", () => {
    const sig = "log_event(p_typ text)";
    const a = { quelle: "a", migrationen: [], schema: { funktion: { [sig]: "f definer=true exec=authenticated,service_role" } } };
    const b = { quelle: "b", migrationen: [], schema: { funktion: { [sig]: "f definer=true exec=service_role" } } };
    expect(vergleichen(a, b).diff.map((d) => d.id)).toEqual([`funktion:${sig}`]);
  });
});
