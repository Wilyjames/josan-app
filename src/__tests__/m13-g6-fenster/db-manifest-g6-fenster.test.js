// M13, 04.12 — scripts/db-manifest.mjs reconnaît la fenêtre glissante g6.
// Le cron g6-event-log-pflege (20261104030600) crée en prod les partitions
// event_log_AAAA_MM jusqu'au mois de Berlin + 7 ; les migrations s'arrêtent à
// 2027_06. Une partition de la fenêtre, d'un seul côté, aux policies
// IDENTIQUES à event_log_2027_06, n'est pas un écart. Tout le reste en est un.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { vergleichen, g6ImFenster } from "../../../scripts/db-manifest.mjs";

const prod = JSON.parse(readFileSync(new URL("../../../supabase/baseline/manifest-produktion.json", import.meta.url), "utf8"));
const MUSTER = Object.fromEntries(
  Object.entries(prod.schema.policy).filter(([k]) => k.startsWith("event_log_2027_06.")).map(([k, v]) => [k.slice("event_log_2027_06.".length), v]),
);
// 04.12.2026 23:30 UTC = 05.12 à Berlin : mois de Berlin 2026_12, fenêtre jusqu'à 2027_07.
const JETZT = new Date("2026-12-04T23:30:00Z");

function manifest(quelle, extra = {}) {
  const policy = {};
  for (const [n, v] of Object.entries(MUSTER)) policy[`event_log_2027_06.${n}`] = v;
  Object.assign(policy, extra);
  return { quelle, migrationen: ["1"], schema: { policy } };
}
const partition = (p, werte = MUSTER) => Object.fromEntries(Object.entries(werte).map(([n, v]) => [`${p}.${n}`, v]));

describe("db-manifest — fenêtre g6 (mois de Berlin + 7)", () => {
  it("le modèle 2027_06 de la baseline a ses deux policies", () => {
    expect(Object.keys(MUSTER).sort()).toEqual(["event_log_select", "konto_gueltig_sperre"]);
  });

  it("fenêtre : après 2027_06, jusqu'au mois de Berlin + 7 (Berlin, pas UTC)", () => {
    expect(g6ImFenster("event_log_2027_06", JETZT)).toBe(false);
    expect(g6ImFenster("event_log_2027_07", JETZT)).toBe(true);
    expect(g6ImFenster("event_log_2027_08", JETZT)).toBe(false);
    // Fin novembre 23:30 UTC = déjà décembre à Berlin.
    expect(g6ImFenster("event_log_2027_07", new Date("2026-11-30T23:30:00Z"))).toBe(true);
    expect(g6ImFenster("event_log_2027_07", new Date("2026-11-30T22:30:00Z"))).toBe(false);
  });

  it("cas 1 — partition de la fenêtre aux policies identiques à 2027_06 : aucun écart", () => {
    const ist = manifest("pglite");
    const soll = manifest("prod", partition("event_log_2027_07"));
    expect(vergleichen(ist, soll, {}, { jetzt: JETZT }).diff).toEqual([]);
    expect(vergleichen(soll, ist, {}, { jetzt: JETZT }).diff).toEqual([]);
  });

  it("cas 2 — policy différente de 2027_06 : écart nommé", () => {
    const anders = { ...MUSTER, event_log_select: "SELECT PERMISSIVE anon using=true check=" };
    const soll = manifest("prod", partition("event_log_2027_07", anders));
    const { diff } = vergleichen(manifest("pglite"), soll, {}, { jetzt: JETZT });
    expect(diff.map((d) => d.id)).toEqual(["policy:event_log_2027_07.event_log_select"]);
    // Une policy du modèle qui manque à la partition est aussi un écart.
    const { event_log_select, ...ohne } = MUSTER;
    void event_log_select;
    const soll2 = manifest("prod", partition("event_log_2027_07", ohne));
    expect(vergleichen(manifest("pglite"), soll2, {}, { jetzt: JETZT }).diff.map((d) => d.id))
      .toEqual(["policy:event_log_2027_07.event_log_select"]);
  });

  it("cas 3 — mois hors fenêtre (2027_08 au 04.12.2026) : écart, même aux policies identiques", () => {
    const soll = manifest("prod", partition("event_log_2027_08"));
    const { diff } = vergleichen(manifest("pglite"), soll, {}, { jetzt: JETZT });
    expect(diff.map((d) => d.id)).toEqual([
      "policy:event_log_2027_08.event_log_select",
      "policy:event_log_2027_08.konto_gueltig_sperre",
    ]);
  });
});
