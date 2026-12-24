// WAS EIN MANGEL AUS DEM KONTROLLBOGEN SAGT (Z3, 24.12.2026). PUR. Le registre garde la phrase, puis « Abschnitt 8 », « Bogen dok-… (Version 1) », « Fotos: … » (kontrolleErfassung.js) :
// ces références restent dans la donnée ; à l'écran on lit la phrase, l'Abschnitt, et on voit les photos.
const txt = (v) => (v == null ? "" : String(v)).trim();
/** → { text, abschnitt, fotos } ; un texte d'une autre origine revient tel quel. */
export function nkBeschreibungLesen(roh, titel = "") {
  const alt = txt(roh), m = /^([\s\S]*?)\s*\bAbschnitt (\d+)\s+Bogen \S+ \(Version \d+\)(?:\s+Fotos: ([\s\S]+))?$/u.exec(alt); if (!m) return { text: alt, abschnitt: "", fotos: [] };   // le registre range la phrase sur une seule ligne
  const text = txt(m[1]); return { text: txt(titel).replace(/^Kontrolle:\s*/u, "") === text ? "" : text, abschnitt: m[2], fotos: txt(m[3]).split(",").map(txt).filter(Boolean) };
}
/** Eine Bitte je Schicht : zwei Drucke machen keine zwei Glocken. */
export const bitteId = (kennung) => `kontrollbogen-bitte:${kennung}`;
