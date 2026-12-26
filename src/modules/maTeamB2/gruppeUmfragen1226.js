// ============================================================
//  LES SONDAGES D'UN GROUPE, VUS PAR L'ÉQUIPE (Z4, 26.12.2026) — sous la clé echtzeit:tabellen_1226 (AUS : rien n'est lu, rien ne s'affiche).
//  Le bureau crée un sondage dans un groupe (« Umfrage erstellen »), le serveur laisse chaque membre le lire et voter
//  (dispo_chat_umfragen_lesen / _abstimmen, _dispo_chat_faden_mitglied) — mais l'écran du groupe au téléphone ne le montrait jamais.
//  Ici : le même crochet que le fil du chat (useUmfragen), sur les portes du groupe ; la carte est la même (UmfrageKarte).
// ============================================================
import { useUmfragen } from "../chat/useUmfragen.js";
import { kommServer } from "../dispoteam/kommServer.js";
import { tabellenKlingelAn } from "../../data/tabellenKlingel1226.js";
import { paletteAktiv } from "../ma-design/seedPalette.js";

export const gruppenFaden = (id) => "team:gruppe:" + String(id || "").toLowerCase();
export const gruppenUmfragenRepository = Object.freeze({
  lesen: (faden) => kommServer.umfragenLesen(faden),
  abstimmen: (id, wahl) => kommServer.umfrageAbstimmen(id, wahl),
  schliessen: (id) => kommServer.umfrageSchliessen(id),
  anlegen: () => Promise.reject(new Error("In der Gruppe legt die Disposition die Umfrage an")),
});
export function useGruppenUmfragen(gruppeId, { nurLesen = false, stand = 0, onFehler = null } = {}) {
  const aus = !gruppeId || nurLesen || paletteAktiv() || !tabellenKlingelAn();
  return useUmfragen(gruppeId ? gruppenFaden(gruppeId) : null, { aus, nurLesen, stand, onFehler, repo: gruppenUmfragenRepository });
}
const zeit = (x) => { const t = Date.parse(x || ""); return Number.isFinite(t) ? t : Infinity; };
/** Le fil dans l'ordre du temps : chaque sondage AVANT le premier message plus récent que lui → { vor: Map(id du message → sondages), ende: sondages après le dernier message }. */
export function umfragenEinordnen(nachrichten, karte) {
  const vor = new Map(), ende = [];
  const alle = karte instanceof Map ? [...karte.values()].sort((a, b) => zeit(a.am) - zeit(b.am)) : [];
  for (const u of alle) {
    const n = (nachrichten || []).find((m) => zeit(m.am) !== Infinity && zeit(m.am) > zeit(u.am));
    if (n) vor.set(n.id, [...(vor.get(n.id) || []), u]); else ende.push(u);
  }
  return { vor, ende };
}
