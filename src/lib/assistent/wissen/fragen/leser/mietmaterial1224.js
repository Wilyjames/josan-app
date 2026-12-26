// JOSAN · « Was kostet das Mietmaterial? » (Z0, 24.12.2026 ; Recht 9 des Chefs, 18:44 : der Statistiker sieht die Preise des Mietmaterials). PUR.
//  Die Rechnung ist die des Materials (material/miete.js#mietKosten, kostenImMonat). Die Kaution ist keine Kosten und wird nie genannt.
//  Eine Miete, deren Preis der Server nicht gibt oder die keinen hat, wird gezählt und gesagt, nie als 0 € gerechnet.
import { satz, liste, txt, zahlWort, zeitraum, datum, monatWort } from "../werkzeug.js";
import { berlinTag } from "../../../../dates.js";
import { mietKosten, kostenImMonat, mieteTag, istArchiviert } from "../../../../../modules/material/miete.js";

const euro = (n) => `${Number(n).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const DARF = new Set(["statistiker", "chefin", "master", "material", "lohn", "einsatzleiter"]);   // material.miete_geld, und für den Statistiker material.miete_preis_lesen ; der Server hält die Grenze

export const MIETMATERIAL = {
  "wi-f17": {
    titel: "Kosten des Mietmaterials", quelle: "Material (Mietmaterial: Preis und Nebenkosten, ohne Kaution)", braucht: ["mietmaterial"], darf: (d) => DARF.has(d), ansichtFrei: [...DARF],
    leser(x) {
      const ziel = x.menu.includes("material") ? { view: "material", matSeg: "miete" } : x.menu.includes("rentab") ? { view: "rentab" } : undefined;
      const alle = liste(x.q.mietmaterial).filter((m) => !m.deletedAt && !(istArchiviert(m) && m.archiv.art === "storniert"));
      if (!alle.length) return satz("Es ist kein Mietmaterial eingetragen.", [], { ziel });
      const g = x.f.zeit.genannt, monat = g ? txt(zeitraum(x.f).von).slice(0, 7) : "", mitPreis = alle.filter((m) => Number(m.preis) > 0), ohne = alle.length - mitPreis.length;
      const bis = (m) => { const t = istArchiviert(m) && m.archiv.am ? berlinTag(m.archiv.am) : ""; return t && t < x.heute ? t : x.heute; };   // wie die Statistik (sammler.js#kostenAusMietmaterial) : abgelegt zählt bis zum Ablegen
      const l = mitPreis.map((m) => { const k = mietKosten(m, bis(m)); return { m, k, n: monat ? kostenImMonat(m, monat, bis(m)) : k.gesamt }; }).filter((y) => y.n > 0).sort((a, b) => b.n - a.n), summe = l.reduce((s, y) => s + y.n, 0);
      const grenze = [ohne ? `Bei ${zahlWort(ohne, "Miete", "Mieten")} kenne ich keinen Preis, sie ${ohne === 1 ? "fehlt" : "fehlen"} in der Summe.` : "", "Die Kaution zählt nicht als Kosten.", g && monat ? `Gerechnet ist der ganze ${monatWort(monat)}, bis heute.` : ""].filter(Boolean).join(" ");
      if (!mitPreis.length) return { ...satz("Was das Mietmaterial kostet, weiß ich nicht: Es ist kein Preis da.", [], { ziel, grenze }), leer: true };
      return satz(l.length ? `Das Mietmaterial kostet ${monat ? `im ${monatWort(monat)}` : "bis heute"} ${euro(summe)}.` : `${monat ? `Im ${monatWort(monat)}` : "Bis heute"} hat das Mietmaterial nichts gekostet.`,
        l.map(({ m, k, n }) => ({ text: `${txt(m.bezeichnung) || "Mietmaterial"}: ${euro(n)}, ${mieteTag(m.rueckgabeIst) ? `zurück am ${datum(m.rueckgabeIst)}` : istArchiviert(m) ? "abgelegt" : `läuft seit ${datum(m.beginn)}`}${k.neben > 0 && !monat ? `, davon ${euro(k.neben)} Nebenkosten` : ""}`, ziel })), { ziel, max: 30, grenze });
    },
  },
};
