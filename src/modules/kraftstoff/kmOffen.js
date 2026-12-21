// BA-05 · E2E Tank (11.11) — le récap ⑤ disait « Berechnung folgt (offline
// eingereicht) » dès que la route n'était pas trouvée, MÊME EN LIGNE : le MA
// lisait qu'il était hors ligne et que la demande était déjà partie. La raison
// vraie dépend du réseau : hors ligne → calcul plus tard ; en ligne → l'adresse
// n'a pas donné de route, la Disposition recompte.
export const KM_OFFLINE = "Berechnung folgt (offline eingereicht)";
export const KM_OHNE_ROUTE = "Route nicht gefunden — die Disposition berechnet die km";
export function kmOffenText(online) { return online === false ? KM_OFFLINE : KM_OHNE_ROUTE; }
