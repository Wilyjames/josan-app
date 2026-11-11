// ============================================================
//  UNE FRAPPE ILLISIBLE NE S'ENREGISTRE PAS (11.11.2026 · revue lohn2, Z-4,
//  par analogie avec P068-F2). `ZahlFeld` n'émet que la dernière valeur
//  lisible ; l'écran tient `{ champ: onGueltig }` et grise son bouton.
// ============================================================
export const ZAHL_UNLESBAR = "Eine Zahl ist nicht lesbar — erst korrigieren, dann speichern";
export const zahlUnlesbar = (lesbar) => Object.values(lesbar || {}).includes(false);
