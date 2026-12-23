// Z4 · 23.12.2026 — la carte des interrupteurs vient d'arriver : le téléphone du Mitarbeiter lance ses lectures (lib/vorLesen1223.js) ; clé éteinte : la liste retenue s'efface.
import { MA_VORLESEN_SCHALTER, vorLesenStarten, vorLesenVergessen } from "../lib/vorLesen1223.js";

export function vorLesenNachKarte(client, karte) {
  if (!karte) return null;   // carte illisible : on ne sait pas, on ne touche à rien
  if (karte[MA_VORLESEN_SCHALTER] !== "an") { vorLesenVergessen(); return null; }
  return Promise.resolve().then(() => client.auth.getSession()).then(({ data }) => vorLesenStarten(client, data && data.session && data.session.user && data.session.user.id, { hoeren: (f) => window.storage.subscribe(f) })).catch(() => null);
}
