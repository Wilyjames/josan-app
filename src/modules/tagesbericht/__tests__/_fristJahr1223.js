// C2-JAHRESWECHSEL (23.12, 8dbed0ad4d3) : au Cockpit, une échéance dépassée dit aussi son année. Seul écart avec le rendu d'hier :
// « ist überfällig (seit 30.11.2026) » redevient « ist überfällig (seit 30.11.) » avant la comparaison ; tout autre écart reste rouge.
export const ohneFristJahr = (s) => String(s).replace(/(ist überfällig \(seit \d\d\.\d\d\.)2026(?=\))/g, "$1");
