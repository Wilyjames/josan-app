// Z4 · 23.12.2026 — la carte des interrupteurs vient d'arriver : le téléphone du Mitarbeiter lance ses lectures (lib/vorLesen1223.js) ; clé éteinte : la liste retenue s'efface.
// Z1 · 24.12.2026 — vorLesenVorKarte : la même chose AVANT que la carte arrive, quand cet appareil l'a lue « an » la dernière fois (GEMERKTE_SCHALTER). La carte dit ensuite « an » (rien de plus)
// ou autre chose : tout s'arrête et la liste s'efface, comme hier.
import { BUERO_VORLESEN_SCHALTER, MA_VORLESEN_SCHALTER, vorLesenSchalter, vorLesenStarten, vorLesenVergessen } from "../lib/vorLesen1223.js";
import { letzteRolleLesen } from "../lib/letzteRolle.js";

export const ROLLE_MS = 200, ROLLE_MAL = 100;
let lauf = null;   // ce qui est parti avant la carte
const starten = (client) => Promise.resolve().then(() => client.auth.getSession()).then(({ data }) => vorLesenStarten(client, data && data.session && data.session.user && data.session.user.id, { hoeren: (f) => window.storage.subscribe(f) })).catch(() => null);

export function vorLesenVorKarte(client, gemerkt) { if (gemerkt !== "an" || lauf) return null; lauf = starten(client); return lauf; }
export function vorLesenNachKarte(client, karte) {
  if (!karte) return null;   // carte illisible : on ne sait pas, on ne touche à rien
  // A5 26.12 : tout premier démarrage : le profil arrive juste après la carte. On l'attend un peu ; sinon la première ouverture ne retient rien, et la deuxième se lit encore en vagues.
  if (!lauf && !letzteRolleLesen() && (karte[MA_VORLESEN_SCHALTER] === "an" || karte[BUERO_VORLESEN_SCHALTER] === "an")) return new Promise((r) => { let n = 0; const schau = () => (letzteRolleLesen() ? r(vorLesenNachKarte(client, karte)) : ++n > ROLLE_MAL ? r(null) : setTimeout(schau, ROLLE_MS)); setTimeout(schau, ROLLE_MS); });
  if (karte[vorLesenSchalter()] !== "an") { if (lauf) { const l = lauf; lauf = null; l.then((v) => { if (v) v.aus(); vorLesenVergessen(); }); } vorLesenVergessen(); return null; }
  return lauf ? lauf.then((v) => v || starten(client)) : starten(client);   // une session arrivée entre-temps ; vorLesenStarten ne part qu'une fois par page
}
/** Pour les bancs. */
export function _vorKarteNeu() { lauf = null; }
