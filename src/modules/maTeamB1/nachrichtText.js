// ============================================================
//  MA-13 · 09.11.2026 — LE RENDU DES MESSAGES « STYLE WHATSAPP » DE TEAM MA (ordre de Proprietaire :
//  « ça a l'air vraiment très très touffu »). La Disposition envoie son plan de semaine en TEXTE BRUT,
//  comme sur un téléphone : *gras*, _italique_, ~barré~, des liens Google Maps entiers, quarante lignes
//  d'un bloc. L'écran le montrait tel quel : astérisques visibles, URL de 140 signes, pavé sans air.
//
//  Ce module ne rend RIEN : il DÉCOUPE un texte en jetons. Le rendu est du React (NachrichtText.jsx),
//  donc aucun HTML n'est injecté — pas de dangerouslySetInnerHTML, jamais (le texte vient d'un autre
//  utilisateur). Les règles, dans l'ordre où WhatsApp les applique :
//   · *gras*, _italique_, ~barré~, `code` — un seul niveau, bornes collées au mot (pas « 5 * 3 ») ;
//   · une URL http(s) ou www. devient un lien, au libellé COURT : « Route öffnen » pour une carte
//     (maps.google, google.*/maps, goo.gl/maps, maps.app.goo.gl, openstreetmap), sinon le domaine ;
//   · le texte garde ses lignes (les blancs de plus de deux lignes se resserrent à un).
//  `kurzFassung` dit s'il faut replier : au-delà de PLI_ZEILEN lignes ou PLI_ZEICHEN signes, le fil
//  montre le début et « Mehr anzeigen » (NachrichtText.jsx), jamais un pavé de quarante lignes.
// ============================================================

export const PLI_ZEILEN = 9;
export const PLI_ZEICHEN = 620;

// Un astérisque de liste (« * Punkt ») ou une multiplication (« 5 * 3 ») n'est pas du gras :
// la borne ouvrante colle à son contenu, la fermante aussi, et le contenu n'est pas vide.
const MARKEN = [["*", "stark"], ["_", "kursiv"], ["~", "durch"], ["`", "code"]];
const WORTGRENZE = /[\s([{"'¿¡]/;

/** Vrai si le signe en `i` peut OUVRIR une marque : début de texte ou précédé d'un blanc / d'une ouvrante. */
const darfOeffnen = (s, i) => i === 0 || WORTGRENZE.test(s[i - 1]);
/** Vrai si le signe en `i` peut FERMER : fin de texte ou suivi d'un blanc / d'une ponctuation. */
const darfSchliessen = (s, i) => i === s.length - 1 || /[\s)\]}.,;:!?"'…]/.test(s[i + 1]);

const URL_RE = /(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/gi;
const KARTE = /(^|\.)((google\.[a-z.]+\/maps)|(maps\.google\.[a-z.]+)|(maps\.app\.goo\.gl)|(goo\.gl\/maps)|(openstreetmap\.org)|(osm\.org))/i;

/** Le mot qui remplace une URL : « Route öffnen » pour une carte, sinon le domaine sans www. */
export function linkWort(url) {
  const ohne = String(url || "").replace(/^https?:\/\//i, "");
  const wirt = ohne.split(/[/?#]/)[0] || ohne;
  const weg = ohne.slice(wirt.length);
  if (KARTE.test(wirt + weg)) return { wort: "Route öffnen", karte: true };
  return { wort: wirt.replace(/^www\./i, ""), karte: false };
}

/** L'adresse complète, prête pour href (www.x → https://www.x). */
export const linkZiel = (url) => (/^https?:\/\//i.test(url) ? url : "https://" + url);

/** Les lignes blanches en série se resserrent à une seule ; les blancs de fin de ligne tombent. */
export const normalisieren = (text) => String(text == null ? "" : text)
  .replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/^\n+|\n+$/g, "");

/** Un texte sans marques ni URL, pour mesurer et pour l'aperçu replié. */
export const nurText = (text) => normalisieren(text).replace(URL_RE, (u) => linkWort(u).wort)
  .replace(/(?:\*|_|~|`)(?=\S)([^*_~`\n]*[^*_~`\n\s])(?:\*|_|~|`)/g, "$1");   // HF-IOS 30.11 : le lookbehind positif « \S » (iOS 16.4) devient « dernier caractère non blanc » — même texte rendu, banc hf-ios

/**
 * Faut-il replier ce message ? (Seuls les longs : le plan de semaine de la Dispo, pas un « ok ».)
 * @returns {{lang:boolean, zeilen:number, zeichen:number, anfang:string}}
 */
export function kurzFassung(text, { zeilen: maxZ = PLI_ZEILEN, zeichen: maxC = PLI_ZEICHEN } = {}) {
  const t = normalisieren(text);
  const alle = t.split("\n");
  const zeichen = nurText(t).length;
  const lang = alle.length > maxZ || zeichen > maxC;
  let anfang = t;
  if (lang) {
    const kopf = alle.slice(0, maxZ).join("\n");
    anfang = kopf.length > maxC ? kopf.slice(0, maxC).replace(/\s+\S*$/, "") : kopf;
  }
  return { lang, zeilen: alle.length, zeichen, anfang };
}

/**
 * Découpe un texte en jetons de rendu, dans l'ordre du texte.
 * @returns {Array<{art:"text"|"umbruch"|"link", wert?:string, ziel?:string, karte?:boolean, stil?:string[]}>}
 */
export function teile(text) {
  const t = normalisieren(text);
  const aus = [];
  const stil = [];
  let puffer = "";
  const spuelen = () => { if (puffer) { aus.push({ art: "text", wert: puffer, stil: stil.slice() }); puffer = ""; } };
  // On avance signe par signe : les marques sont des bascules, les URL se prennent d'un bloc.
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === "\n") { spuelen(); stil.length = 0; aus.push({ art: "umbruch" }); continue; }   // mod-mateam 1 : une marque ne passe jamais à la ligne suivante
    // une URL : elle ne contient aucune marque de style, on la sort entière
    if (c === "h" || c === "H" || c === "w" || c === "W") {
      URL_RE.lastIndex = i;
      const m = URL_RE.exec(t);
      if (m && m.index === i) {
        const brut = m[0].replace(/[.,;:!?)\]}]+$/, "");
        if (brut.length > 6) {
          spuelen();
          const { wort, karte } = linkWort(brut);
          aus.push({ art: "link", wert: wort, ziel: linkZiel(brut), karte, stil: stil.slice() });
          i += brut.length - 1;
          continue;
        }
      }
    }
    const marke = MARKEN.find(([z]) => z === c);
    if (marke) {
      const [, nom] = marke;
      const offen = stil.indexOf(nom);
      if (offen >= 0 && darfSchliessen(t, i)) { spuelen(); stil.splice(offen, 1); continue; }
      // ouvrir : seulement si une fermante existe sur la même ligne, sinon l'astérisque est un vrai signe
      if (offen < 0 && darfOeffnen(t, i)) {
        const rest = t.slice(i + 1, t.indexOf("\n", i + 1) < 0 ? undefined : t.indexOf("\n", i + 1));
        const j = rest.split("").findIndex((x, k) => k > 0 && x === c && !/\s/.test(rest[k - 1]) && darfSchliessen(t, i + 1 + k));   // mod-mateam 1 : une VRAIE fermante (« *5*3 » n'en a pas)
        if (j >= 0 && rest[0] && !/\s/.test(rest[0])) { spuelen(); stil.push(nom); continue; }
      }
    }
    puffer += c;
  }
  spuelen();
  return aus;
}
