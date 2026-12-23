// Une borne de mot à gauche, sans « lookbehind » : Safari d'avant iOS 16.4 refuse tout le fichier dès qu'il en voit un (banc src/__tests__/hf-ios/).
// Le caractère d'avant est pris, puis rendu : `index`, `[0]` et les groupes sont ceux qu'aurait donnés le lookbehind négatif sur la même classe.
export const WORT = "\\p{L}\\d";
const rein = (m) => { if (!m) return null; const [ganz, davor, ...g] = m, a = [ganz.slice(davor.length), ...g]; a.index = m.index + davor.length; a.input = m.input; return a; };
/** `quelle` précédée de rien, ou d'un caractère hors de `klasse` (contenu d'un [...]). Sans drapeau « g » : `alle` rend toutes les places. */
export function mitGrenze(quelle, flags = "iu", klasse = WORT) {
  const eins = new RegExp(`(^|[^${klasse}])(?:${quelle})`, flags);
  const alle = (roh) => {
    const t = String(roh), viele = new RegExp(`([^${klasse}])(?:${quelle})`, `${flags}g`), aus = [];
    for (let m = rein(eins.exec(t)); m; m = rein(viele.exec(t))) {
      aus.push(m); const ende = m.index + m[0].length;
      // le dernier caractère pris peut être celui « d'avant » de la place suivante : on repart sur lui (une paire Unicode compte pour deux)
      viele.lastIndex = m[0] ? ende - (/[\uDC00-\uDFFF]/.test(t[ende - 1]) ? 2 : 1) : ende;
    }
    return aus;
  };
  return { exec: (t) => rein(eins.exec(t)), test: (t) => eins.test(t), alle };
}
