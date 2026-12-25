// MA-TELEFON · 25.12.2026 (ordre du Chef : les écrans cachés reviennent) — ouvrir l'écran « Anträge » du Mitarbeiter
// (/ma/antr), qui avait son onglet le 02.11. et n'avait plus de porte visible. Même geste que la barre : l'adresse, puis popstate.
export function zuAntraege() {
  try {
    window.history.pushState(null, "", "/ma/antr");
    window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
    window.scrollTo(0, 0);
  } catch { /* Adresse gesperrt : der Schirm bleibt, wo er ist */ }
}
