// ============================================================
//  25.12.2026 (COORD, 03:34) — DER VMA IN DEN KOSTEN : EINMAL JE PERSON UND TAG, WIE IM LOHN-MONAT.
//  Der Lohn-Monat addiert die Schichten eines Tages und zahlt dann höchstens EINEN VMA (modules/lohn/logic.js, Audit L-M4). buildGeld rechnete je Schicht :
//  zwei Schichten zu 5 h : Lohn 8 €, Kosten 0 € ; zwei zu 8 h : Lohn 8 €, Kosten 16 €. Auch der Außendienst-Satz und wer ausgeschieden ist, folgen jetzt derselben Regel.
//  Arbeitet jemand an einem Tag auf zwei Baustellen, trägt jede ihren Teil nach Minuten, in ganzen Cent : sonst rundete jede Baustelle für sich, und die Statistik nannte einen Cent mehr als der Lohn-Monat. Rein.
// ============================================================
import { clean, namensSchluessel } from "./format.js"; import { isoDay } from "./dates.js";
import { lohnStamm, vmaTagesSatz } from "./lohn.js"; import { vmaVertragErlaubt } from "./vertrag.js";
import { vmaMinVon } from "./ausfallVorOrt1224.js"; import { vmaAussendienstSatz } from "./lnOptimierung.js";

export function vmaJeTagSammler(sd) {
  const tage = new Map(), stamm = new Map();
  const maVon = (name) => { if (!stamm.has(name)) stamm.set(name, (lohnStamm(sd, name) || {}).ma || null); return stamm.get(name); };
  return {
    /** Eine bezahlte Schicht : `netMin` wie im Lohn, `regel` : vmaRegelAm ihres Tages. */
    dazu(e, netMin, regel) {
      const ma = maVon(e.name); if (!vmaVertragErlaubt(ma, sd, e.date)) return;   // nur Vollzeit und Werkstudent
      const tag = e.date instanceof Date ? isoDay(e.date) : String(e.date || "").slice(0, 10), k = `${clean(e.maId) || (ma && ma.id) || namensSchluessel(e.name)}|${tag}`;
      const t = tage.get(k) || { regel, min: 0, aussen: 0, teile: [] }, min = +vmaMinVon(e, netMin) || 0; tage.set(k, t);
      t.min += min; t.teile.push({ id: e.id, min });
      if (!(e.ausfallOrt && e.ausfallOrt.st === "nein")) t.aussen = Math.max(t.aussen, vmaAussendienstSatz(sd, ma, e, tag) || 0);
    },
    /** [[Id der Schicht, Euro]] : zusammen genau der eine VMA des Tages. */
    fertig() {
      return [...tage.values()].flatMap((t) => { const satz = t.aussen || vmaTagesSatz(t.min, t.regel); if (!satz) return []; const ganz = Math.round(satz * 100); let min = 0, bis = 0;
        return t.teile.map((x, i) => { min += x.min; const soll = t.min > 0 ? Math.round((ganz * min) / t.min) : ganz, c = t.min > 0 || !i ? soll - bis : 0; bis = soll; return [x.id, c / 100]; }); });
    },
  };
}
