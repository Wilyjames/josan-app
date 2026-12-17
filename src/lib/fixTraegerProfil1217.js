// ============================================================
//  REPRISE C7 17.12.2026 — FIX-PROFILS LOT 3 · clé `fix:traeger_profil_1217` (AUS par défaut ; serveur).
//  Fiche : docs/schalter/fix-traeger-profil-1217.md. Audit 2 (16.12), G4 : n'importe quel compte du bureau pouvait être
//  choisi Träger de n'importe quel profil, paie comprise.
//  Le client ne lit pas la clé : il suit la réponse du serveur (zwilling_traeger_lesen). Clé AN : la réponse porte
//  `nur_eigene: true` et, par compte, `profile` (les profils portés). Clé AUS : ni l'un ni l'autre — chaque fonction rend
//  ce que l'écran fait aujourd'hui (la même liste, le même objet).
//  Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================

export const TRAEGER_LOHN_HINWEIS = "Für die Lohnbuchhaltung wird kein Träger gewählt.";
export const TRAEGER_KEIN_KONTO = "Kein Konto trägt dieses Profil.";

const nurEigene = (daten) => !!daten && daten.nur_eigene === true;

/** Les comptes proposés comme Träger du profil `profil`. AUS : `daten.konten`, le même tableau. */
export function traegerKonten(daten, profil) {
  const l = daten && Array.isArray(daten.konten) ? daten.konten : [];
  if (!nurEigene(daten)) return l;
  try { return l.filter((k) => k && Array.isArray(k.profile) && k.profile.includes(profil)); } catch { return []; }
}

/** Le choix d'un Träger est-il fermé pour ce profil (paie) ? AUS : jamais. */
export function traegerWahlGesperrt(daten, profil) {
  return nurEigene(daten) && profil === "lohn";
}
