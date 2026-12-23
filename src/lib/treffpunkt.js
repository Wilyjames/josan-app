// ------------------------------------------------------------
//  Test final 11.08 · DÉFAUT n°64 — LE LIEN DE TREFFPUNKT DÉBORDAIT PARTOUT.
//
//  Proprietaire : « quand le Einsatzleiter met le lien pour le Treffpunkt, comme
//  c'est très long, ça se montre partout de façon disharmonieuse ».
//
//  Le Treffpunkt est un champ LIBRE, affiché tel quel à six endroits (carte du
//  Mitarbeiter, prochaine Schicht, covoiturage côté MA et côté Dispo, WhatsApp,
//  PDF). Une URL de carte n'a aucune espace : elle ne peut pas se couper, donc
//  elle sort de son cadre et pousse tout le reste. Et `.mc-line` / `.next-psa`
//  n'avaient aucune règle de césure.
//
//  Le remède n'est pas de couper l'URL au milieu — un lien tronqué se lit mal
//  et se copie faux. On SÉPARE : le texte reste du texte, l'adresse devient un
//  lien court et cliquable. Rien n'est perdu — le lien complet reste dans le
//  `title` et dans le href.
//
//  Règle EXPORTÉE : un test doit pouvoir la lire.
// ------------------------------------------------------------

/** Première URL http(s) du texte — la ponctuation collée est rendue au texte. */
const URL_RE = /https?:\/\/[^\s]+/i;

/** Découpe un Treffpunkt libre en { text, url, host }.
 *  · aucun lien   → { text, url: null }
 *  · lien seul    → { text: "", url, host }
 *  · texte + lien → les deux, dans leur ordre d'origine pour le texte.
 *  @returns {{text:string, url:string|null, host:string}} */
export function treffpunktTeile(tp) {
  const roh = String(tp == null ? "" : tp).trim();
  if (!roh) return { text: "", url: null, host: "" };
  const m = roh.match(URL_RE);
  if (!m) return { text: roh, url: null, host: "" };
  // Une parenthèse ou une ponctuation finale appartient à la phrase, pas au lien.
  // revue 11.11 (l-revue-d R1) : la ponctuation de la PHRASE tombe, la parenthèse qui appartient à l'adresse
  // (« …/Hbf_(Koeln) ») reste — une « ) » finale ne tombe que si l'adresse en ferme plus qu'elle n'en ouvre.
  let url = m[0], zu = false;
  for (;;) {
    const kurz = url.replace(/[,.;!?:»"'”’>]+$/, "");   // A3-lib-15 (13.11) : un guillemet ou un « » » final appartient à la phrase, pas à l'adresse
    if (kurz.endsWith(")") && (kurz.match(/\)/g) || []).length > (kurz.match(/\(/g) || []).length) { url = kurz.slice(0, -1); zu = true; continue; }
    if (kurz === url) break;
    url = kurz;
  }
  // revue 11.11 (l-revue-d R2) : le lien était ENTRE parenthèses → la « ( » qui l'ouvrait part avec lui, où qu'il soit dans le texte
  const davor = roh.slice(0, m.index), klammer = zu && /\(\s*$/.test(davor), links = klammer ? davor.replace(/\(\s*$/, "") : davor; let rest = roh.slice(m.index + url.length); if (klammer) rest = rest.replace(/^\)/, ""); if (/^[,.;!?:»"'”’>]*\s*$/.test(rest)) rest = "";   // A3-lib-14 (13.11) : le reste se lit après l'ADRESSE (plus après le motif brut) — la « ) » et la virgule de la phrase restent ; seule la « ) » du lien entre parenthèses part avec sa « ( », et une ponctuation seule en fin tombe comme avant
  const text = ((/^[),.;!?:]/.test(rest) ? links.replace(/\s+$/, "") : links) + rest)
    .replace(/\s{2,}/g, " ").replace(/^[\s,;·-]+|[\s,;·(-]+$/g, "").trim();   // audit 11.11 (mod-lib T10) : « Tor (https://…). » ne laisse pas une parenthèse orpheline
  // Pas d'initialisation morte : le catch sort, donc `host` est
  // toujours affecté quand on le lit.
  let host;
  try { host = new URL(url).hostname.replace(/^www\./i, ""); }
  catch { return { text: roh, url: null, host: "" } // pas une URL exploitable : on n'invente rien
    ; }
  return { text, url, host };
}

/** Le lien de navigation à proposer.
 *
 *  LE DÉFAUT FONCTIONNEL, pas seulement cosmétique : quand le Treffpunkt est
 *  DÉJÀ un lien de carte, l'app l'encodait à l'intérieur d'une autre URL —
 *  `maps/dir/?api=1&destination=https%3A%2F%2Fmaps.app.goo.gl%2F…`. Illisible
 *  dans le message WhatsApp, et **mort** : Google ne sait pas router vers une
 *  URL. Le bouton « 🗺 Route » du compte Mitarbeiter avait la même faute.
 *
 *  Un lien de carte se suit tel quel. On n'enveloppe que ce qui est une
 *  ADRESSE. @returns {string|null} */
export function treffpunktRoute(tp, adresse = "") {
  const t = treffpunktTeile(tp);
  if (t.url) return t.url;
  const ziel = t.text || String(adresse || "").trim();
  return ziel ? "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(ziel) : null;
}

/** Ce qu'on ÉCRIT sur le lien — jamais l'URL entière.
 *  Les raccourcisseurs de cartes ne disent rien d'utile dans leur hostname :
 *  on nomme alors la chose (« Karte ») plutôt que « maps.app.goo.gl ». */
export function treffpunktLinkLabel(host) {
  const h = String(host || "").toLowerCase();
  if (!h) return "Karte";
  if (/goo\.gl|google\.|maps\./.test(h)) return "Karte";
  if (/openstreetmap|osm\./.test(h)) return "Karte";
  if (/apple\.com/.test(h)) return "Karte";
  return h.length > 24 ? "Karte" : h;
}

/** MA-1 (23.12.2026) — derrière dem Wort « Treffpunkt: » steht es nicht ein zweites Mal (« Treffpunkt: Treffpunkt Bahnhof »). */
export const treffpunktOhneWort = (text) => { const t = String(text == null ? "" : text).trim(); return t.replace(/^Treffpunkt(?:\s*:\s*|\s+)(?=\S)/i, "") || t; };
