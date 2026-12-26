// K7 25.12.2026 : dasselbe wie ein Blick zurück im Muster, ohne ihn : ein altes iPhone lädt sonst die ganze App nicht (kein-lookbehind-1225.test.js).
/** Ein Muster, dessen Treffer nur zählt, wenn direkt davor nichts von `vor` steht (Standard : ein Buchstabe). Geht mit test, exec, replace und matchAll. */
class WortAnfang extends RegExp {
  constructor(muster, zeichen, vor) { super(muster, zeichen); this.vor = vor || muster.vor; this.innen = new RegExp(this.source, this.flags.includes("g") ? this.flags : `${this.flags}g`); }
  exec(satz) {
    const s = String(satz), r = this.innen; r.lastIndex = this.global ? this.lastIndex : 0; let m = r.exec(s);
    while (m && this.vor.test(s.slice(Math.max(0, m.index - 8), m.index))) { r.lastIndex = m.index + 1; m = r.exec(s); }
    if (this.global) this.lastIndex = m ? m.index + m[0].length : 0; return m;
  }
}
export const ab = (muster, vor = /\p{L}$/u) => new WortAnfang(muster, muster.flags, vor);
