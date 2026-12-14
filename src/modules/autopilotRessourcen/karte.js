// ============================================================
//  Z1 / AUTO-RES (14.12.2026) — LA CARTE DU DOMAINE, EN LOGIQUE PURE.
//  Entrée : compteurs du jour (erledigt, je_modul, einspruch_laeuft) — aucun nom, aucun montant. Source prévue :
//  netz_automatik_heute filtré sur le domaine ressourcen, quand AUTO l'expose (le journal 20261214170000 est retiré).
//  Sortie : « Heute automatisch erledigt: n » (et par module), « Wartet auf dich » = seulement les gestes dont le délai
//  d'opposition court (annulables), avec les heures restantes en « Std. ». Le reste humain est dit en une phrase.
// ============================================================

export const MODUL_NAME = Object.freeze({
  fuhrpark: "Fuhrpark", material: "Material", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", psa: "PSA",
});

export const BLEIBT_BEI_DIR = "Bleibt bei dir: Unterschriften, Reparatur-Freigaben, Wareneingang, Rückgabe-Prüfung. Lohnabzüge entscheidet nur die Lohnbuchhaltung.";

const STUNDE_MS = 3600000;

/** Heures restantes (arrondies vers le haut, au moins 1) avant l'échéance. */
export function restStunden(faelligAb, jetzt = Date.now()) {
  const t = Date.parse(faelligAb || "");
  if (!Number.isFinite(t)) return null;
  return Math.max(1, Math.ceil((t - jetzt) / STUNDE_MS));
}

export function ressourcenKarte(heute, jetzt = Date.now()) {
  if (!heute || typeof heute !== "object") return null;
  const erledigt = Math.max(0, Number(heute.erledigt) || 0);
  const je = heute.je_modul && typeof heute.je_modul === "object" ? heute.je_modul : {};
  const jeModul = Object.keys(MODUL_NAME).filter((m) => Number(je[m]) > 0).map((m) => ({ modul: m, name: MODUL_NAME[m], n: Number(je[m]) }));
  const laeuft = Array.isArray(heute.einspruch_laeuft) ? heute.einspruch_laeuft : [];
  const wartet = laeuft.map((x) => ({
    id: x && x.id, modul: x && x.modul, name: MODUL_NAME[x && x.modul] || "", grund: String((x && x.grund) || ""),
    std: restStunden(x && x.faellig_ab, jetzt),
  })).filter((x) => x.id);
  const naechste = wartet.reduce((m, x) => (x.std != null && (m == null || x.std < m) ? x.std : m), null);
  const satz = wartet.length
    ? `Einspruch möglich: ${wartet.length} ${wartet.length === 1 ? "Schritt läuft" : "Schritte laufen"} von allein, der nächste in ${naechste} Std.`
    : "Nichts wartet auf dich — alles Weitere läuft von allein.";
  return { erledigt, jeModul, wartet, satz, bleibt: BLEIBT_BEI_DIR };
}
