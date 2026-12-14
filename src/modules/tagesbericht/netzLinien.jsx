// ============================================================
//  NETZ · LES ICÔNES AU TRAIT À LA PLACE DES EMOJI (M9, 05.12, lot E de l'audit Netz ; décision M3 05.12 ; clé CLIENT
//  netz:audit_bild_1205, en plus de tagesbericht:netz).
//  Le Cockpit (NetzCockpit.jsx), ses textes (netzCockpit.js : le champ `ic`), « Einstellung testen » (NetzRegelTest.jsx) et
//  « Automatik pausieren » (NetzPauseFragtKarte.jsx) affichaient des emoji (💡 ❓ 🙋 ✅ ✋ 🔄 🚧 🎛️ …). Sous la clé AN, chacun
//  devient l'icône au trait de la maison (LinienIcon), comme les cartes premium de l'intégration 5 ; les textes restent les
//  mêmes, sans l'emoji. Les données (netzCockpit.js) ne changent pas : la traduction se fait AU RENDU, ici.
//  Seul « an » allume ; absente, « aus », « AN », carte illisible : faux — le rendu d'hier, À L'OCTET (mêmes enfants React,
//  même DOM ; les empreintes md5 des bancs AUS restent).
//  La même clé porte les graisses en ligne du Cockpit (défaut 4 de l'audit : S_AUDIT de NetzCockpit.jsx, deux graisses par carte) :
//  style en ligne = DOM, donc derrière la clé, pour que le DOM AUS reste celui de la base.
//  Fiche : docs/schalter/netz-audit-bild-1205.md. Banc : src/__tests__/m9-netz-emoji-1205/.
// ============================================================
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { schalterAn } from "../../lib/schalterKarte.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { hfTexteAn } from "../../lib/hotfixTexte1214.js";

export const NETZ_LINIEN_SCHALTER = "netz:audit_bild_1205";

/** La clé du lot (et celle du réseau). */
export function netzLinienAn() {
  try { return tagesberichtNetzAn() === true && schalterAn(NETZ_LINIEN_SCHALTER) === true; } catch { return false; }
}

/** emoji (sans sélecteur de variante) → nom LinienIcon. */
export const NETZ_EMOJI_LINIE = Object.freeze({
  "💡": "info", "❓": "info", "🙋": "person", "✅": "check", "✋": "kreuz", "🔄": "sync", "🤖": "sync", "🔎": "suche", "🔍": "suche",
  "🚧": "alert", "🎛": "einstellungen", "🏷": "liste", "⏸": "pause", "▶": "chevron", "🧱": "alert", "🔮": "ziel", "📏": "chart",
  "⚡": "sync", "💶": "euro", "🧭": "pin", "👥": "users", "⏰": "clock", "🟢": "check", "🟠": "alert", "⚪": "info",
  "🚀": "send", "🏁": "check", "✔": "check", "🔔": "glocke", "➡": "chevron", "⏳": "clock", "⚠": "alert", "🛠": "werkzeug",
  "🧪": "einstellungen", "✖": "kreuz", "↩": "zurueck",
});

const nackt = (e) => String(e == null ? "" : e).replace(/️/g, "").trim();

/** Toute la plage emoji (pictogrammes, symboles, flèches et sélecteurs) — pour retirer un emoji d'un texte. */
const EMOJI = /(?:[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{23E9}-\u{23FA}\u{2190}-\u{21FF}]️?|️)/gu;

/** Un texte sans ses emoji (espaces de bord retirés, espaces doubles réduits). */
export function ohneEmoji(t) {
  return typeof t === "string" ? t.replace(EMOJI, "").replace(/\s{2,}/g, " ").trim() : t;
}

/**
 * L'icône d'un emoji. `an` faux : l'emoji tel quel (le MÊME enfant React qu'hier, espace compris).
 * `an` vrai : l'icône au trait (`solo` : dans sa propre case, 22 px ; sinon devant un texte, 18 px).
 * @param {string} e @param {boolean} an @param {{ name?: string, size?: number, solo?: boolean }} [o]
 */
export function netzIc(e, an, o = {}) {
  if (!an && !hfTexteAn()) return e;   // hotfix 14.12 (clé hotfix:texte_1214) : l'emoji (« ■ » sans police emoji) devient l'icône au trait de la maison
  const name = o.name || NETZ_EMOJI_LINIE[nackt(e)];
  if (!name) return e;
  const ic = <LinienIcon name={name} size={o.size || (o.solo ? 22 : 18)} className="tb-netz-ic" />;
  return /\s$/.test(String(e)) ? <>{ic}{" "}</> : ic;   // « 💡 » + texte : l'espace qui suivait l'emoji suit l'icône
}
