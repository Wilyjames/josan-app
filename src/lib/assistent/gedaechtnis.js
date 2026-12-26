// ============================================================
//  S9 · 01.10.2026 — LA MÉMOIRE DE L'ASSISTANT SUR L'APPAREIL (Wortlaut 319).
//
//  Historique et favoris des questions, sur CET appareil seulement, comme
//  `josan:anzeige` (lib/geraete-schluessel.js) : une décision de la personne,
//  jamais envoyée, jamais lue par un autre appareil. Rien ici ne touche le
//  réseau ni le magasin de la maison : le stockage est INJECTÉ (`speicher`),
//  ce qui rend ces fonctions pures et jouables sans navigateur.
//
//  Trois états : `null` = le stockage n'a pas répondu (absent, refusé, cassé),
//  `[]` = lu et vide, liste = lu. Un historique illisible ne se dit jamais
//  vide (ein-unbekanntes-als-tatsache-zeigen).
// ============================================================
export const VERLAUF_KEY = "josan:assistent:verlauf";
export const FAVORITEN_KEY = "josan:assistent:favoriten";
export const VERLAUF_MAX = 50;
export const FAVORITEN_MAX = 20;

const txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();

/** Lit une liste JSON ; `null` quand le stockage ne répond pas ou que ce
 *  qu'il rend n'est pas une liste. */
function listeLesen(speicher, key) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  let roh;
  try { roh = speicher.getItem(key); } catch { return null; }
  if (roh == null || roh === "") return [];
  try {
    const v = JSON.parse(roh);
    return Array.isArray(v) ? v : null;
  } catch { return null; }
}

function listeSchreiben(speicher, key, liste) {
  if (!speicher || typeof speicher.setItem !== "function") return false;
  try { speicher.setItem(key, JSON.stringify(liste)); return true; } catch { return false; }
}

/** L'historique, le plus récent d'abord. */
export const verlaufLesen = (speicher) => listeLesen(speicher, VERLAUF_KEY);

/** Une entrée d'historique : la question, la langue, l'instant, et les
 *  phrases de la réponse telles qu'elles ont été rendues (texte seul : la
 *  réponse d'hier ne se recalcule pas, elle se relit). */
export function verlaufEintrag({ text, sprache = "de", art = "antwort", saetze = [], zeit = null } = {}) {
  const t = txt(text);
  if (!t) return null;
  return {
    text: t, sprache: txt(sprache) || "de", art: txt(art) || "antwort",
    saetze: (Array.isArray(saetze) ? saetze : []).map((s) => txt(typeof s === "string" ? s : s && s.text)).filter(Boolean),
    zeit: zeit || new Date().toISOString(),
  };
}

/** Qui montre la dernière réponse ailleurs (la ligne « Frag Wily » de Team) l'apprend : sans cela elle gardait une réponse, donc un nombre, d'avant (26.12.2026). */
const hoerer = new Set(); let stand = 0;
export const verlaufAbo = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
export const verlaufStand = () => stand;
const melden = (l) => { stand++; for (const f of [...hoerer]) f(); return l; };

/** Ajoute en tête, retire le doublon exact (même texte), coupe à VERLAUF_MAX.
 *  Rend la liste neuve, ou `null` si l'historique n'a pas pu être lu : on
 *  n'écrase pas ce qu'on n'a pas lu. */
export function verlaufMerken(speicher, eintrag) {
  const alt = verlaufLesen(speicher);
  if (alt === null || !eintrag) return null;
  const neu = [eintrag, ...alt.filter((e) => e && txt(e.text) !== eintrag.text)].slice(0, VERLAUF_MAX);
  return listeSchreiben(speicher, VERLAUF_KEY, neu) ? melden(neu) : null;
}

export function verlaufLeeren(speicher) {
  return listeSchreiben(speicher, VERLAUF_KEY, []) ? melden([]) : null;
}

/** Les favoris : une liste de textes de question, sans doublon. */
export const favoritenLesen = (speicher) => {
  const l = listeLesen(speicher, FAVORITEN_KEY);
  return l === null ? null : l.map(txt).filter(Boolean);
};

export function favoritUmschalten(speicher, text) {
  const t = txt(text);
  const alt = favoritenLesen(speicher);
  if (alt === null || !t) return null;
  const drin = alt.includes(t);
  const neu = drin ? alt.filter((x) => x !== t) : [t, ...alt].slice(0, FAVORITEN_MAX);
  return listeSchreiben(speicher, FAVORITEN_KEY, neu) ? neu : null;
}

export const istFavorit = (favoriten, text) => Array.isArray(favoriten) && favoriten.includes(txt(text));
