// ZWILLING NEU — « 4 neue seit 15:12: Schichten ohne Besetzung » : un nombre qui monte se dit (COORD4, 23.12.2026).
// Ouvrir le Wochenplan compare les absences au plan et peut ajouter des faits ; au retour, la liste passait de 99 à 103 sans un mot.
// La base est la première liste ENTIÈRE de la session (rien en route) ; ce qui s'y ajoute reste nommé RUHE_MS après la dernière arrivée, tant que c'est encore ouvert. PUR, sauf la mémoire.
import { berlinJetzt } from "./zeit.js";
import { wortZu } from "./worte.js";

export const RUHE_MS = 30 * 60 * 1000;
const klein = (e) => e.ids.map((i) => i.toLowerCase());
const ganz = (l) => !!l && !l.laedt.length && !(l.stand && l.stand.rechnet) && l.zahlen.offen !== null && !l.nichtGelesen.includes("Berechnete Fälle der Woche");

export function zuwachsNeu() {
  const M = new Map();   // profil → { da: numéros connus, neu: Map(numéro → instant) }
  return {
    vergessen() { M.clear(); },
    /** → { anzahl, text } ou null. Un cas calculé qui reprend un fait connu partage un de ses numéros : il n'est pas neuf. */
    sieh(wer, liste, jetzt = Date.now()) {
      if (!ganz(liste)) return null;
      const alle = [...liste.eintraege, ...liste.danach, ...liste.vertagt], m = M.get(wer);
      if (!m) { M.set(wer, { da: new Set(alle.flatMap(klein)), neu: new Map() }); return null; }
      for (const e of alle) { const n = klein(e); if (!n.some((i) => m.da.has(i))) m.neu.set(n[0], jetzt); for (const i of n) m.da.add(i); }
      const letzte = Math.max(0, ...m.neu.values()); if (letzte && jetzt - letzte > RUHE_MS) m.neu.clear();
      const da = liste.eintraege.filter((e) => klein(e).some((i) => m.neu.has(i))); if (!da.length) return null;
      const n = da.reduce((a, e) => a + (e.art === "fall" ? 1 : e.anzahl), 0), seit = Math.min(...da.flatMap((e) => klein(e).map((i) => m.neu.get(i)).filter(Boolean)));
      const themen = [...new Set(da.map((e) => (e.art === "fall" ? e.was : wortZu(e).thema || e.was)))];
      return { anzahl: n, text: `${n} neue seit ${berlinJetzt(seit).uhr} Uhr: ${themen.slice(0, 2).join(", ")}${themen.length > 2 ? ` und ${themen.length - 2} weitere Themen` : ""}` };
    },
  };
}
export const zuwachs = zuwachsNeu();
