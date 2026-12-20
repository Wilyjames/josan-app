// ============================================================
//  V2 · L7 AUTONOMIE · katalog.js (T-D, 16.12.2026) — RÉGLAGE ≠ GESTE ≠ RÉSULTAT (concept §14.5, recette R56).
//  « 661 Aktionen laut Einstellung automatisch · 104 bleiben bei dir » décrit la POLITIQUE du catalogue (765 entrées,
//  docs/autopilot/AUTO-1214-INVENTAR.md:58), pas l'activité du jour. L'activité se lit dans les traces des opérations
//  (ex. autopilot_planung_heute, migration 20261214130000:80-86) : sans trace lue, « nicht gelesen », jamais un faux 0.
//  Entrée : la lecture déjà faite (zwilling_selbst_vorschau / netz_automatik_heute) ; ce module ne lit rien. PUR.
// ============================================================

/** Répartition de référence, **Stand 14.12.2026** (AUTO-1214-INVENTAR.md:58) : TÉMOIN D'ARCHIVE des bancs, jamais affiché.
 *  Depuis AUTO-MAX (20261217202000 / 202100, 17.12) le catalogue de prod a changé : l'écran lit le VRAI catalogue
 *  (zwilling_selbst_vorschau, passé à katalogStand) ; ces chiffres ne décrivent plus la prod. */
export const INVENTAR_STAND = "14.12.2026";
export const INVENTAR_1214 = Object.freeze({
  stand: INVENTAR_STAND,
  eintraege: 765, allein: 661, bleiben: 104,
  jeBereich: Object.freeze({ ablaeufe: 121, geld: 27, kommunikation: 161, konformitaet: 90, leistung: 41, planung: 42, ressourcen: 72, terrain: 58, zentral: 49 }),
  bleibenWarum: Object.freeze({ projekte: 52, eigene: 38, lohn: 14 }),
});

/**
 * vorschau : { eintraege, allein, bleiben, warum? } (réglage) ; heute : { ausgefuehrt: n } | null (trace du jour, null = nicht gelesen).
 * → { eintraege, laut_einstellung, bleiben, heute: n|"nicht gelesen", stimmig, text }
 */
export function katalogStand(vorschau = {}, heute = null) {
  const v = vorschau && typeof vorschau === "object" ? vorschau : {};
  const n = (x) => (Number.isInteger(x) && x >= 0 ? x : null);
  const eintraege = n(v.eintraege), allein = n(v.allein), bleiben = n(v.bleiben);
  const h = heute && Number.isInteger(heute.ausgefuehrt) && heute.ausgefuehrt >= 0 ? heute.ausgefuehrt : "nicht gelesen";
  const stimmig = eintraege != null && allein != null && bleiben != null ? allein + bleiben === eintraege : null;
  const teile = [];
  teile.push(allein != null ? `${allein} Aktionen laut Einstellung automatisch` : "Einstellung nicht gelesen");
  if (bleiben != null) teile.push(`${bleiben} bleiben bei dir`);
  if (eintraege != null) teile.push(`${eintraege} Katalogeinträge`);
  teile.push(h === "nicht gelesen" ? "heute ausgeführt: nicht gelesen" : `heute ${h} ausgeführt`);
  return { eintraege, laut_einstellung: allein, bleiben, heute: h, stimmig, text: teile.join(" · ") };
}
