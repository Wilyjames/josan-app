/** P1 24.12 — une ligne s'AJOUTE à une liste connue. Jamais lue sur cet appareil et le serveur ne répond pas : la liste écrite serait la
 *  saisie seule, le serveur la refuse au retour et elle reste bloquée. Mieux : le dire tout de suite, le formulaire garde ce qui est tapé. */
export const NICHT_GELESEN_1224 = "Keine Verbindung zum Server: die Liste ist auf diesem Gerät noch nicht geladen. Es wurde nichts gespeichert, bitte gleich noch einmal.";
/** `liste` : lue avec le repli `null`. `lage.gefallen` : posé par sGet quand la lecture au serveur est tombée. Une liste vide mais connue reste une liste. */
export function nurBekannt(lage, liste) {
  if (Array.isArray(liste)) return liste;
  if (lage.gefallen) throw new Error(NICHT_GELESEN_1224);
  return [];
}
