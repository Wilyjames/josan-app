// ============================================================
//  25.12.2026 — state:ln : UNE seule lecture à l'ouverture.
//
//  La vague des états (ladeplan.js#BOOT_ZUSTAND) lit déjà `state:ln`. Moins
//  d'une seconde après, l'accueil du Mitarbeiter montait la requête partagée
//  ["ln","state"] et relisait la même clef. La valeur d'ouverture remplit
//  maintenant cette requête : mêmes données, mêmes 30 s de fraîcheur, et les
//  signaux en direct l'invalident comme avant.
//
//  Rien n'est posé quand la lecture n'a pas abouti au serveur (repli, miroir
//  hors ligne) : la requête lit alors elle-même, comme avant. Une requête qui
//  a déjà sa valeur, ou qui est en train de lire, n'est jamais recouverte.
// ============================================================
export const LN_ZUSTAND_QK = ["ln", "state"];

export function lnStartWertSetzen(client, wert, frisch) {
  if (!frisch || !wert || typeof wert !== "object") return false;
  const da = client.getQueryState(LN_ZUSTAND_QK);
  if (da && (da.data !== undefined || da.fetchStatus !== "idle")) return false;
  // Copie : l'état de l'app et la requête ne partagent jamais le même objet.
  client.setQueryData(LN_ZUSTAND_QK, JSON.parse(JSON.stringify(wert)));
  return true;
}
