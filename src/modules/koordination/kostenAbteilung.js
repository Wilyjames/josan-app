// ============================================================
//  22.11.2026 · ORDRE DU PROPRIÉTAIRE n°1020 — ÜBERWACHUNG : « KOSTEN JE
//  ABTEILUNG », PAR JOUR, PAR KW, PAR MOIS.
//
//  CE FICHIER NE CALCULE AUCUN COÛT. Chaque somme est celle d'une porte qui
//  existe déjà, appelée telle quelle sur la fenêtre choisie :
//   · Kraftstoff  — `kraftstoff/logic.js#berichtAggregat`, colonne
//                   `gesamtFreigegeben` (le montant GESENDET / freigegeben ;
//                   le Vorschlag n'y entre jamais), la ligne dont la clé est
//                   `periodenKey(anker, art)` : la tuile du Kraftstoff-Bericht ;
//   · Unterkunft  — `unterkunft/buchhaltung.js#unterkunftNaechte`, total
//                   `soll` (le loyer des contrats, au prorata des jours de la
//                   fenêtre, Leerstand compris) : le « Soll » de la Buchhaltung
//                   Unterkunft. Aucune retenue sur salaire, aucune part par
//                   personne ;
//   · Schulung    — `verwaltung/logic.js#kostenNachKategorie`, catégorie
//                   « ausbildung », sur les Kostenpositionen datées dans la
//                   fenêtre : le récap de l'écran « Kosten » ;
//   · Fuhrpark    — `fuhrpark/logic.js#kfzKostenSumme` sur les Kfz-Kosten
//                   datées dans la fenêtre : la somme de l'écran « Kfz-Kosten ».
//
//  AUCUNE SOMME PAR PERSONNE, AUCUN MONTANT DE PAIE : ce module ne lit aucune
//  source de la paie. Une Abteilung que le profil ne lit pas aujourd'hui (sa vue
//  n'est pas dans ses droits) rend « nicht gemessen » — jamais 0.
//
//  Clé AUS `ueberwachung:kosten_abteilung_1122` (fiche
//  docs/schalter/ueberwachung-kosten-abteilung-1122.md) : absente, le bloc
//  n'est pas rendu et rien n'est lu.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { berichtAggregat, periodenKey, periodenLabel } from "../kraftstoff/logic.js";
import { unterkunftNaechte } from "../unterkunft/buchhaltung.js";
import { kfzKostenSumme } from "../fuhrpark/logic.js";
import { kostenNachKategorie } from "../verwaltung/logic.js";
import { NICHT_GEMESSEN } from "./gfKontrolle.js";

export const UEBERWACHUNG_KOSTEN_SCHALTER = "ueberwachung:kosten_abteilung_1122";
export const ueberwachungKostenAn = () => {
  try { return schalterAn(UEBERWACHUNG_KOSTEN_SCHALTER) === true; } catch { return false; }
};
export { NICHT_GEMESSEN };

export const KOSTEN_PERIODEN = Object.freeze(["tag", "woche", "monat"]);
export const KOSTEN_PERIODE_WORT = Object.freeze({ tag: "Tag", woche: "KW", monat: "Monat" });

// ------------------------------------------------------------
//  LES FENÊTRES — jour ; KW ISO (lundi–dimanche) ; mois civil. Calcul sur la
//  DATE seule (UTC), aucun accesseur local : le jour reste le jour.
// ------------------------------------------------------------
const p2 = (x) => String(x).padStart(2, "0");
const isoAus = (d) => `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`;
const datumAus = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
};
const deTag = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

/** La fenêtre `{ art, anker, von, bis, schluessel, label }` qui contient `anker`. */
export function kostenPeriode(art, anker) {
  const a = KOSTEN_PERIODEN.includes(art) ? art : "woche";
  const d = datumAus(anker);
  if (!d) return null;
  const iso = isoAus(d);
  let von = iso, bis = iso;
  if (a === "woche") {
    const mo = new Date(d); mo.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    const so = new Date(mo); so.setUTCDate(mo.getUTCDate() + 6);
    von = isoAus(mo); bis = isoAus(so);
  } else if (a === "monat") {
    von = `${iso.slice(0, 7)}-01`;
    bis = isoAus(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)));
  }
  const schluessel = periodenKey(iso, a);
  const label = a === "tag" ? deTag(iso)
    : a === "woche" ? `${periodenLabel(schluessel, "woche")} · ${deTag(von).slice(0, 6)}–${deTag(bis)}`
      : periodenLabel(schluessel, "monat");
  return { art: a, anker: iso, von, bis, schluessel, label };
}

/** La fenêtre précédente (−1) ou suivante (+1). */
export function kostenPeriodeSchritt(art, anker, richtung) {
  const d = datumAus(anker);
  if (!d) return anker;
  const r = richtung < 0 ? -1 : 1;
  if (art === "monat") return isoAus(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + r, 1)));
  d.setUTCDate(d.getUTCDate() + (art === "tag" ? r : 7 * r));
  return isoAus(d);
}

const imFenster = (datum, p) => {
  const t = String(datum || "").slice(0, 10);
  return !!t && t >= p.von && t <= p.bis;
};
const rund = (x) => Math.round((+x || 0) * 100) / 100;

// ------------------------------------------------------------
//  LES SOMMES — une porte existante chacune, rien d'autre.
// ------------------------------------------------------------
/** Kraftstoff : la ligne de la période dans le Bericht, colonne GESENDET. */
export function kraftstoffKosten(anfragen, p) {
  const z = berichtAggregat(anfragen || [], p.art).zeilen.find((x) => x.key === p.schluessel);
  return z ? rund(z.gesamtFreigegeben) : 0;
}
/** Unterkunft : le Soll des contrats sur la fenêtre (Buchhaltung Unterkunft). */
export function unterkunftKosten({ unterkuenfte = [], vertraege = [], zahlungen = [] } = {}, p) {
  const r = unterkunftNaechte({ von: p.von, bis: p.bis, unterkuenfte, vertraege, zahlungen });
  return rund(Object.values(r.soll).reduce((s, x) => s + Math.round((+x || 0) * 100), 0) / 100);
}
/** Schulung : la catégorie « ausbildung » des Kostenpositionen de la fenêtre. */
export function schulungKosten(kostenPositionen, p) {
  return rund(kostenNachKategorie((kostenPositionen || []).filter((k) => k && imFenster(k.datum, p))).ausbildung);
}
/** Fuhrpark : les Kfz-Kosten de la fenêtre. */
export function fuhrparkKosten(kfzKosten, p) {
  return rund(kfzKostenSumme((kfzKosten || []).filter((k) => k && imFenster(k.datum, p))));
}

// ------------------------------------------------------------
//  LES ABTEILUNGEN — la vue qui ouvre leur écran (et dont le DROIT décide si
//  le profil les lit), la porte de la somme, la source citée.
// ------------------------------------------------------------
export const KOSTEN_ABTEILUNGEN = Object.freeze([
  { rolle: "kraftstoff", titel: "Kraftstoff", ic: "⛽", view: "fuel", rechne: (q, p) => kraftstoffKosten(q.anfragen, p),
    quelle: "kraftstoff/logic.js#berichtAggregat · gesendet (freigegeben)" },
  { rolle: "unterkunft", titel: "Unterkunft", ic: "🏠", view: "unterkunft", rechne: (q, p) => unterkunftKosten(q, p),
    quelle: "unterkunft/buchhaltung.js#unterkunftNaechte · Soll (Verträge)" },
  { rolle: "schulung", titel: "Schulung", ic: "🎓", view: "kosten", rechne: (q, p) => schulungKosten(q.kostenPositionen, p),
    quelle: "verwaltung/logic.js#kostenNachKategorie · ausbildung" },
  { rolle: "fuhrpark", titel: "Fuhrpark", ic: "🚐", view: "fzkosten", rechne: (q, p) => fuhrparkKosten(q.kfzKosten, p),
    quelle: "fuhrpark/logic.js#kfzKostenSumme · Kfz-Kosten" },
]);

/**
 * Le tableau de la fenêtre. `lesbar(view)` : le droit de lecture existant du
 * profil. `quellen[rolle]` : les données déjà lues, `undefined` tant que la
 * lecture n'a pas abouti (ligne « nicht gemessen », jamais 0).
 */
export function kostenJeAbteilung({ periode, lesbar = () => false, quellen = {} } = {}) {
  const zeilen = KOSTEN_ABTEILUNGEN.map((a) => {
    const basis = { rolle: a.rolle, titel: a.titel, ic: a.ic, view: a.view, quelle: a.quelle };
    if (!lesbar(a.view)) return { ...basis, gemessen: false, grund: "kein_recht", betrag: null };
    const q = quellen[a.rolle];
    if (!q || !periode) return { ...basis, gemessen: false, grund: "nicht_gelesen", betrag: null };
    return { ...basis, gemessen: true, grund: null, betrag: a.rechne(q, periode) };
  });
  const gemessen = zeilen.filter((z) => z.gemessen);
  const summeCt = gemessen.reduce((s, z) => s + Math.round(z.betrag * 100), 0);
  return {
    zeilen,
    gesamt: gemessen.length ? summeCt / 100 : null,
    vollstaendig: gemessen.length === zeilen.length,
    fehlend: zeilen.filter((z) => !z.gemessen).map((z) => z.titel),
  };
}
