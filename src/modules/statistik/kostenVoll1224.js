// ============================================================
//  STATISTIK · LES COÛTS QUI N'ARRIVAIENT PAS, OU COMPTAIENT DEUX FOIS (A4, 24.12.2026 ; question du Chef : « est-ce que
//  tous les coûts réels remontent réellement aux statistiques ? »). Clé `statistik:kosten_voll_1224` ; éteinte : les chiffres d'hier.
//
//  Mesuré par les vraies portes, un coût connu par champ (src/__tests__/kosten-voll-1224) :
//   · un Verlust constaté après coup (`verlusteNachtraeglich`) : 0 € au lieu de 100 € ;
//   · une pièce defekt puis réparée : 100 € pour toujours, alors qu'elle est de nouveau au Lager ;
//   · une pièce defekt déplacée d'une Baustelle à l'autre : 200 € au lieu de 100 € ;
//   · une Kfz-Versicherung sans date : la prime entière dans CHAQUE mois (hooks.js).
//
//  Comme la Belegdifferenz du Kraftstoff (décision 33) : la réparation est une position à elle, négative, datée de SON jour ;
//  le mois où la pièce a cassé ne bouge plus.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { clean } from "../../lib/format.js";

export const KOSTEN_VOLL_SCHALTER = "statistik:kosten_voll_1224";
export function kostenVollAn() { try { return schalterAn(KOSTEN_VOLL_SCHALTER) === true; } catch { return false; } }

const zahl = (x) => (x == null || x === "" || isNaN(+x) ? 0 : +x), r2 = (x) => Math.round((+x || 0) * 100) / 100;
const nachZeit = (l) => [...l].sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));

/** `h` : les outils de kostenAusMaterial (sammler.js) : le prix figé ou actuel, le nom, le jour de Berlin. */
export function materialNachtraege(material, h) {
  const bewegungen = (material.bewegungen || []).filter(Boolean), out = [];
  const zeile = (x, preis, menge, was, quelle, vor) => { if (!(menge > 0) || (h.nurMitPreis && !(preis > 0))) return;
    out.push({ id: `material:${vor}:${x.id}`, kategorie: "material", bezeichnung: `${h.nameVon.get(x.artikelId) || clean(x.artikel) || "Material"} ×${menge}, ${was}${h.marke(x)}`, betrag: r2((vor === "repariert" ? -1 : 1) * menge * preis),
      datum: h.tag(x.ts), baustelle: clean(x.baustelle) || null, quelle, quelleId: x.id, erstelltRolle: "material", eigen: false, abgeleitet: true }); };
  for (const v of material.verlusteNachtraeglich || []) if (v && !v.storniert) zeile(v, h.preisDer(v), zahl(v.menge), "Verlust später festgestellt", "material_verlust_nachtraeglich", "nachtraeglich");
  // Was defekt ins Lager kam, in der Reihe der Zeit ; Reparatur und Verschrottung nehmen das Älteste zuerst.
  const offen = new Map();
  for (const b of nachZeit(bewegungen)) {
    const l = offen.get(b.artikelId) || offen.set(b.artikelId, []).get(b.artikelId);
    if ((b.typ === "rueckgabe" || b.typ === "schaden") && clean(b.zustand).toLowerCase() === "defekt" && b.quelle !== "transfer") {
      // Ein Schaden auf der Baustelle kostet den Preis SEINER Ausgabe (der letzten davor an diesem Ort).
      const aus = b.typ === "schaden" ? nachZeit(bewegungen.filter((x) => x.typ === "ausgabe" && x.artikelId === b.artikelId && clean(x.baustelle).toLowerCase() === clean(b.baustelle).toLowerCase() && String(x.ts || "") <= String(b.ts || ""))).pop() : null;
      l.push({ rest: zahl(b.menge), preis: h.preisDer(aus || b), baustelle: b.baustelle }); continue;
    }
    if (b.typ !== "defekt_erledigt") continue;
    let m = zahl(b.menge); const jeOrt = new Map();
    while (m > 0 && l.length) { const d = l[0], n = Math.min(m, d.rest); m = r2(m - n); d.rest = r2(d.rest - n); if (!(d.rest > 0)) l.shift(); if (n > 0) { const k = `${clean(d.baustelle)}|${d.preis}`, x = jeOrt.get(k) || { ...d, n: 0 }; x.n = r2(x.n + n); jeOrt.set(k, x); } }
    if (b.art === "repariert") [...jeOrt.values()].forEach((x, i) => zeile({ ...b, id: i ? `${b.id}#${i}` : b.id, baustelle: x.baustelle }, x.preis, x.n, "repariert, wieder im Lager", "material_repariert", "repariert"));
  }
  return out;
}
