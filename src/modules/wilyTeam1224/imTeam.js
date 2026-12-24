// ============================================================
//  24.12.2026 · « FRAG WILY » — CE QUE TEAM EN SAIT (clé team:wily_faden_1224, schalter.js). Petit : il voyage avec Team ; le chat, sa ville,
//  sa sphère et son style (WilyFaden.jsx) ne se téléchargent qu'à l'ouverture.
//   · mitWilyZeile : la ligne « Frag Wily » en tête des Chats, une ligne comme les autres (même forme que chatsZeilen.js) ;
//   · mitWilyFuerDich : l'ordre que Wily a préparé et qui attend un « Ja », dans « Für dich » ; un toucher mène au chat ;
//   · clé éteinte : la liste, l'objet reçus, les mêmes, rien d'autre.
// ============================================================
import { faul } from "../../components/FaulerBildschirm.jsx";
import { tt } from "../../i18n.js";
import { wilyFadenAn } from "./schalter.js";
import { letzteAntwort, wartetAufJa } from "./vorschau.js";
import rund from "./bilder/wily-rund.webp";

export { wilyFadenAn, WILY_FADEN_SCHALTER } from "./schalter.js";
export const WilyFaden = faul(() => import("./WilyFaden.jsx"));

/** La ligne. `vorschau` : sa dernière réponse sur cet appareil ; en vue empruntée (Nur-Ansicht) la mémoire est celle du bureau qui regarde : la phrase seule. */
export function wilyZeile({ nurLesen = false, letzte = nurLesen ? null : letzteAntwort() } = {}) {
  return { id: "wily", art: "wily", titel: tt("Frag Wily"), bild: rund, farbe: "var(--mx-gold)", vorschau: (letzte && letzte.text) || tt("Dein Assistent aus dem Cockpit"),
    ts: null, zeit: "", ungelesen: 0, dringend: false, archiviert: false, team: ["Assistent", "Cockpit", "Wily"] };   // `team` : les mots que la recherche trouve aussi
}
/** Les lignes à montrer : Wily d'abord, sous la recherche, avant les Baustellen. Il n'entre dans aucun compteur. */
export const mitWilyZeile = (zeilen, wahl) => (wilyFadenAn() ? [wilyZeile(wahl), ...zeilen] : zeilen);

/** Le menu de l'avatar est une feuille : en se fermant, elle retire son entrée d'historique au tour suivant (maB3/rueckTaste.js). Team déjà ouvert sur sa liste, le chat
 *  posait la sienne avant ce retour, et le retour refermait le chat aussitôt. Il s'ouvre donc après lui ; aucune feuille au sommet : tout de suite. */
export function nachDerFeuille(tun, win = typeof window === "undefined" ? null : window, ms = 400) {
  let st = null; try { st = win && win.history ? win.history.state : null; } catch { /* historique refusé : tout de suite */ }
  if (!st || !st.maB3Vue || !win.addEventListener) { tun(); return; }
  let fertig = false; const los = () => { if (fertig) return; fertig = true; clearTimeout(t); win.removeEventListener("popstate", los); tun(); };
  const t = setTimeout(los, ms); win.addEventListener("popstate", los);
}

/** « Für dich » : le modèle de useTeamFuerDich, plus le groupe « Wartet auf dein Ja » en tête. Pas encore lu, Nur-Ansicht, ou rien qui attende : l'objet reçu. */
export function mitWilyFuerDich(daten, { name = null, nurLesen = false, warten = null } = {}) {
  if (!wilyFadenAn() || nurLesen || !daten || daten.laedt) return daten;
  const l = warten || wartetAufJa(undefined, name); if (!l.length) return daten;
  const karten = l.map((a) => ({ id: `wily:${a.id}`, typ: "wily", titel: a.titel, von: tt("Wily"), text: a.frage, etikett: "", punkte: [], erledigtePunkte: [], ziel: { wily: true, frage: a.frage, auftrag: a.id } }));
  return { ...daten, gruppen: [{ gruppe: "wily", label: tt("Wartet auf dein Ja"), karten }, ...daten.gruppen], n: daten.n + karten.length };
}
