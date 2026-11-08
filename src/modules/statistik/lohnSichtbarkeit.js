// ============================================================
//  QCM LOS-R1 · 30.10.2026 — was die Rentabilität über den Lohn SAGT.
//
//  C4 (Inhaber : « c) Laisser, avec le message « salaire non visible » ») :
//  ein Profil ohne Lohndaten sah in der Spalte „Lohn“ ein „?“, das wie eine
//  Panne aussah. Es bleibt ohne Lohn — die Zelle sagt jetzt, warum.
//
//  C7 (Inhaber : « a) Avertissement « petit groupe : on peut reconnaître une
//  personne » ») : arbeiten auf einer Baustelle weniger als drei Personen,
//  verrät die Lohnsumme den Verdienst eines Einzelnen. Die Zahl bleibt
//  stehen (nichts wird verborgen) ; die Zeile trägt den Hinweis.
// ============================================================

export const LOHN_NICHT_SICHTBAR = "Lohn nicht sichtbar";
export const KLEINE_GRUPPE_AB = 3;
export const KLEINE_GRUPPE_HINWEIS = "Kleine Gruppe: man kann eine Person erkennen";

/** Wahr, wenn eine Lohnsumme > 0 auf weniger als KLEINE_GRUPPE_AB Personen ruht. */
export function istKleineGruppe(personen, lohnCt) {
  const n = +personen || 0;
  return n > 0 && n < KLEINE_GRUPPE_AB && (+lohnCt || 0) > 0;
}
