// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — L'ÉTAT DU CADRE, pur (Plattform.jsx le tient par useReducer ; le banc l'appelle
//  sans navigateur). Trois choses, rien d'autre :
//   · `reiter`  : l'onglet ouvert — un des onglets de reiter.js qui ont un contenu (« Stadt » est une porte, jamais un état) ;
//   · `frage`   : { text, t, entwurfId? } — la question que le cadre envoie à Wily (`startFrage` d'AssistentFrage) ; un autre `t` = une
//                 nouvelle question, même avec le même texte ; `entwurfId` : le brouillon qui attend revient avec son « Ja », pas un second ;
//   · `antwort` : la dernière réponse dite par Wily (`onAntwort`) : { id, frage, art, text, befehl } ou null.
//  Dessous, deux petites choses entre la plateforme et la fenêtre « Wily » des autres écrans (Lade.jsx), en mémoire seulement : la plateforme
//  est-elle à l'écran, et le Brief que la fenêtre lui laisse en partant.
// ============================================================
import { REITER, START, GESPRAECH } from "./reiter.js";

const MIT_INHALT = new Set(REITER.filter((x) => !x.tuer).map((x) => x.id));

/** L'état de départ : « Start » ; l'Unterhaltung si l'hôte arrive avec une question (`startText`) ; l'onglet que la personne a quitté
 *  (`zuletzt`) quand elle revient — la feuille « Übernehmen », un module ouvert depuis une ligne, le Zwilling.
 *  Un `brief` de la fenêtre passe avant : sa question est posée dans l'Unterhaltung, ou l'onglet qu'il nomme s'ouvre. */
export function anfang(startText, zuletzt = START, brief = null) {
  const auf = (id) => (MIT_INHALT.has(id) ? id : START);
  if (brief && brief.text) return { reiter: GESPRAECH, frage: { text: brief.text, t: 1, ...(brief.entwurfId ? { entwurfId: brief.entwurfId } : {}) }, antwort: null };
  return { reiter: brief ? auf(brief.reiter) : startText ? GESPRAECH : auf(zuletzt), frage: null, antwort: null };
}

const gleich = (a, b) => !!a && !!b && a.id === b.id && a.art === b.art && a.text === b.text && a.befehl === b.befehl;

/** Un pas. Rend le MÊME objet quand rien ne change (aucun rendu de plus). */
export function schritt(z, e) {
  if (!e) return z;
  if (e.art === "reiter") return MIT_INHALT.has(e.id) && e.id !== z.reiter ? { ...z, reiter: e.id } : z;
  if (e.art === "frage") {
    const text = String(e.satz == null ? "" : e.satz).trim();
    return text ? { ...z, reiter: GESPRAECH, frage: { text, t: (z.frage ? z.frage.t : 0) + 1, ...(e.entwurfId ? { entwurfId: e.entwurfId } : {}) } } : z;
  }
  if (e.art === "antwort") return !e.x || gleich(z.antwort, e.x) ? z : { ...z, antwort: e.x };
  return z;
}

// ---------- la plateforme et la fenêtre « Wily » des autres écrans (Lade.jsx) ----------
/* Un seul champ de Wily à la fois (il a un `id`, et le micro) : la fenêtre n'existe pas tant que la plateforme est à l'écran. Forme de useSyncExternalStore. */
let da = 0; const hoerer = new Set(), ruf = () => { for (const f of [...hoerer]) f(); };
export const plattformDa = () => da > 0;
export const plattformAbonnieren = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
/** La plateforme est là ; rend le geste qui dit qu'elle est partie. */
export function plattformMelden() { let hier = true; da += 1; ruf(); return () => { if (hier) { hier = false; da -= 1; ruf(); } }; }

/* Le Brief : { reiter } ou { text, entwurfId? }. Il se lit au premier dessin de la plateforme (lire ne change rien : React dessine parfois deux fois) et part
   aussitôt après. Un clic qui n'a mené nulle part ne laisse rien derrière lui : passé une minute, il ne vaut plus. */
const BRIEF_MS = 60000; let brief = null;
export const briefLegen = (b, jetzt = Date.now()) => { brief = b ? { ...b, um: jetzt } : null; };
export const briefLesen = (jetzt = Date.now()) => (brief && jetzt - brief.um < BRIEF_MS ? brief : null);
export const briefWeg = () => { brief = null; };
