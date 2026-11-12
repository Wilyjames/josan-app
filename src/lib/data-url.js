// ============================================================
//  LES OCTETS D'UNE DATA-URL, DECODES SUR PLACE.
//
//  24.09.2026 — CETTE FONCTION VIVAIT DANS `components/DateiVorschau.jsx`,
//  a cote du composant. Un fichier qui exporte A LA FOIS un composant et
//  une fonction casse le rafraichissement a chaud de Vite, et la regle
//  `react-refresh/only-export-components` le disait. Elle demenage donc
//  ici, sans changer d'une ligne : le composant l'importe, et le banc
//  n°441 la mesure au meme endroit qu'avant.
// ============================================================
// ---------------------------------------------------------------------------
//  12.09.2026 — « corrige » (le propriétaire) : L'APERÇU DEMANDAIT AU RÉSEAU CE QU'IL
//  AVAIT DÉJÀ EN MAIN.
//
//  MESURÉ EN PRODUCTION (build CGclL3Mh, recette rz-fixed-im-rahmen) :
//    « Fetch API cannot load data:application/pdf;… » @ DateiVorschau
//  `fetch(file.data)` sur une data-URL est une requête RÉSEAU aux yeux du
//  navigateur, et notre `connect-src` (public/_headers) ne permet pas `data:`.
//  Quand elle est refusée, le composant posait `url: ""` et l'écran restait sur
//  « PDF wird geladen … » : la pièce arrivée dans la cloche ne s'ouvrait pas.
//  Le geste réussissait ailleurs — une page servie par le Service Worker depuis
//  son cache ne porte pas l'en-tête — donc le même clic marchait ou non selon
//  d'où venait la page. C'est le pire des défauts : intermittent et invisible.
//
//  LE REMÈDE SUPPRIME LA QUESTION AU LIEU D'OUVRIR UNE PERMISSION. Une data-URL
//  porte ses octets : on les DÉCODE, ici, sans réseau. Rien à demander au CSP,
//  rien qui dépende du cache, et le même chemin pour tout le monde.
// ============================================================
/** Les octets d'une data-URL, décodés sur place. `null` si ce n'en est pas une
 *  ou si elle est illisible — l'appelant retombe alors sur son message d'attente
 *  plutôt que de monter un aperçu vide. */
export function dataUrlZuBlob(dataUrl, erzwungenerTyp = "") {   // LOT L 11.11.2026 : `erzwungenerTyp` — der Aufrufer, der ein PDF zeigt, bekommt ein PDF, was auch immer die data-URL von sich behauptet
  const s = String(dataUrl || "");
  const komma = s.indexOf(",");
  if (!/^data:/i.test(s) || komma < 0) return null;
  const kopf = s.slice(5, komma);
  const typ = String(erzwungenerTyp || "").trim() || (kopf.split(";")[0] || "application/octet-stream").trim() || "application/octet-stream";
  const roh = s.slice(komma + 1);
  try {
    if (/;base64/i.test(kopf)) {
      const bin = atob(roh);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      return new Blob([bytes], { type: typ });
    }
    // data-URL non encodée (rare, mais légale) : le texte est pourcent-encodé.
    return new Blob([decodeURIComponent(roh)], { type: typ });
  } catch { return null; }
}

