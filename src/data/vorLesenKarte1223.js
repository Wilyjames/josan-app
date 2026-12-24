// Z4 · 23.12.2026 — la carte des interrupteurs vient d'arriver : le téléphone du Mitarbeiter lance ses lectures (lib/vorLesen1223.js) ; clé éteinte : la liste retenue s'efface.
// Z1 · 24.12.2026 — vorLesenVorKarte : la même chose AVANT que la carte arrive, quand cet appareil l'a lue « an » la dernière fois (GEMERKTE_SCHALTER). La carte dit ensuite « an » (rien de plus)
// ou autre chose : tout s'arrête et la liste s'efface, comme hier.
import { MA_VORLESEN_SCHALTER, vorLesenStarten, vorLesenVergessen } from "../lib/vorLesen1223.js";

let lauf = null;   // ce qui est parti avant la carte
const starten = (client) => Promise.resolve().then(() => client.auth.getSession()).then(({ data }) => vorLesenStarten(client, data && data.session && data.session.user && data.session.user.id, { hoeren: (f) => window.storage.subscribe(f) })).catch(() => null);

export function vorLesenVorKarte(client, gemerkt) { if (gemerkt !== "an" || lauf) return null; lauf = starten(client); return lauf; }
export function vorLesenNachKarte(client, karte) {
  if (!karte) return null;   // carte illisible : on ne sait pas, on ne touche à rien
  if (karte[MA_VORLESEN_SCHALTER] !== "an") { if (lauf) { const l = lauf; lauf = null; l.then((v) => { if (v) v.aus(); vorLesenVergessen(); }); } vorLesenVergessen(); return null; }
  return lauf ? lauf.then((v) => v || starten(client)) : starten(client);   // une session arrivée entre-temps ; vorLesenStarten ne part qu'une fois par page
}
/** Pour les bancs. */
export function _vorKarteNeu() { lauf = null; }
