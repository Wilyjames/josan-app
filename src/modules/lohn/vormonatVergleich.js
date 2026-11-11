// ============================================================
//  HOTFIX 11.11.2026 · LOHN-PA ① — L'ÉCART AU MOIS PRÉCÉDENT, À L'ÉCRAN.
//  Lecture pure, à côté de lohnSimulation (qu'on ne touche pas) : un mois EN
//  COURS (ou à venir) n'a pas encore toutes ses Schichten constatées ; le
//  comparer au mois précédent COMPLET donnait « −74 % », lu comme une vraie
//  baisse. Tant que le mois court, pas de chiffre : « Vergleich am Monatsende ».
//  Mois clos : l'écart tel que lohnSimulation le calcule.
// ============================================================
export function vormonatVergleich({ monat, heute, veraenderung, veraenderungProzent = null } = {}) {
  if (veraenderung == null) return null;
  const laeuft = !!monat && !!heute && String(monat).slice(0, 7) >= String(heute).slice(0, 7);
  if (laeuft) return { laeuft: true };
  return { laeuft: false, wert: veraenderung, prozent: veraenderungProzent };
}
