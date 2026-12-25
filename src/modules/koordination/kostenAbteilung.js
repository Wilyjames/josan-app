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
//
//  23.11.2026 · ORDRE n°1065 — CINQUIÈME LIGNE « MATERIAL » (Mietmaterial),
//  derrière la clé AUS `ueberwachung:kosten_material_1123` (fiche
//  docs/schalter/ueberwachung-kosten-material-1123.md). Absente : les quatre
//  lignes d'avant, les mêmes totaux, aucune requête de plus.
//   · Material    — `material/materialWoche.js#mieteKostenInTagen`, appelée
//                   pour chaque location NON archivée avec l'ensemble des jours
//                   de la fenêtre. C'est la seule porte qui découpe le coût
//                   d'une location sur un ensemble de jours LIBRE : `mietKosten`
//                   (miete.js) rend le total de la location sans fenêtre,
//                   `kostenImMonat` / `mieteSummen(…, monat)` ne savent que le
//                   mois civil (ni le jour, ni la KW à cheval). Mêmes règles que
//                   `kostenImMonat` : le loyer au jour tombe le jour même, une
//                   semaine de location commencée sur son premier jour, le
//                   forfait et les frais annexes au jour du Beginn ; la Kaution
//                   n'en fait PAS partie (hinterlegt, pas dépensée). Les
//                   archivées (storniert / archiviert) sont écartées, comme dans
//                   le Wochen-Recap (`mieteLaufendInWoche`) et la vue active de
//                   la Buchhaltung (`mieteFiltern`, archiv=false).
//   · L'ARGENT : la ligne n'a un montant que si le profil lit les montants du
//     Mietmaterial — la même règle que l'écran Mietmaterial,
//     `miete.js#mieteGeldSicht` (droit `material.miete_geld`). Sinon
//     « nicht gemessen », grund `geld_verborgen`, jamais 0. (`geld_sicht.material`
//     est l'interrupteur SERVEUR qui retire ces champs des lignes livrées aux
//     profils sans ce droit — src/lib/geldSicht.js : le client n'a rien d'autre
//     à lire que ce droit.)
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { berichtAggregat, periodenKey, periodenLabel } from "../kraftstoff/logic.js";
import { unterkunftNaechte } from "../unterkunft/buchhaltung.js";
import { kfzKostenSumme } from "../fuhrpark/logic.js";
import { kostenNachKategorie } from "../verwaltung/logic.js";
import { mieteKostenInTagen } from "../material/materialWoche.js";
import { istArchiviert } from "../material/miete.js";
import { NICHT_GEMESSEN } from "./gfKontrolle.js";
import { kostenVollAn, fuhrparkVoll, materialVerbrauchVoll, kraftstoffVoll, unterkunftVoll, schulungVoll } from "./kostenAbteilungVoll1224.js";

export const UEBERWACHUNG_KOSTEN_SCHALTER = "ueberwachung:kosten_abteilung_1122";
export const ueberwachungKostenAn = () => {
  try { return schalterAn(UEBERWACHUNG_KOSTEN_SCHALTER) === true; } catch { return false; }
};
export { NICHT_GEMESSEN };
/** n°1065 — la ligne « Material » (Mietmaterial). AUS : absente. */
export const UEBERWACHUNG_KOSTEN_MATERIAL_SCHALTER = "ueberwachung:kosten_material_1123";
export const kostenMaterialAn = () => {
  try { return schalterAn(UEBERWACHUNG_KOSTEN_MATERIAL_SCHALTER) === true; } catch { return false; }
};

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
/** Les jours « JJJJ-MM-TT » de la fenêtre, bornes comprises. */
export function fensterTage(p) {
  const von = datumAus(p && p.von), bis = datumAus(p && p.bis);
  if (!von || !bis || von > bis) return [];
  const out = [];
  for (const d = new Date(von); d <= bis && out.length < 400; d.setUTCDate(d.getUTCDate() + 1)) out.push(isoAus(d));
  return out;
}
/** Material (n°1065) : la part du loyer des locations non archivées qui tombe
 *  dans la fenêtre — `mieteKostenInTagen`, location par location, sans Kaution.
 *  `heute` : le jour où une location encore dehors cesse d'être comptée. */
export function materialKosten(miete, p, heute) {
  const satz = new Set(fensterTage(p));
  if (!satz.size) return 0;
  const ct = (miete || []).filter((m) => m && !istArchiviert(m))
    .reduce((s, m) => s + Math.round(mieteKostenInTagen(m, satz, heute || undefined) * 100), 0);
  return rund(ct / 100);
}

// ------------------------------------------------------------
//  LES ABTEILUNGEN — la vue qui ouvre leur écran (et dont le DROIT décide si
//  le profil les lit), la porte de la somme, la source citée.
// ------------------------------------------------------------
export const KOSTEN_ABTEILUNGEN = Object.freeze([
  { rolle: "kraftstoff", titel: "Kraftstoff", ic: "⛽", view: "fuel", rechne: (q, p) => (kostenVollAn() && q.voll ? kraftstoffVoll(q.voll, p) : kraftstoffKosten(q.anfragen, p)),
    quelle: "Kraftstoff, gesendet (freigegeben)", quelleVoll: "Kraftstoff: ausgezahlt, nach Beleg, ohne zurückgezahltes Geld" },
  { rolle: "unterkunft", titel: "Unterkunft", ic: "🏠", view: "unterkunft", rechne: (q, p) => (kostenVollAn() && q.voll ? unterkunftVoll(q, p) : unterkunftKosten(q, p)),
    quelle: "Unterkunft, Soll (Verträge)", quelleVoll: "Unterkunft: Miete nach Vertrag, sonst das Bezahlte" },
  { rolle: "schulung", titel: "Schulung", ic: "🎓", view: "kosten", rechne: (q, p) => (kostenVollAn() && q.voll ? schulungVoll(q.voll, p) : schulungKosten(q.kostenPositionen, p)),
    quelle: "Verwaltung, Kosten der Kategorie Ausbildung", quelleVoll: "Schulungen und Kosten der Kategorie Ausbildung" },
  { rolle: "fuhrpark", titel: "Fuhrpark", ic: "🚐", view: "fzkosten", rechne: (q, p) => (kostenVollAn() && q.voll ? fuhrparkVoll(q.voll, p) : fuhrparkKosten(q.kfzKosten, p)),
    quelle: "Fuhrpark, Kfz-Kosten", quelleVoll: "Fuhrpark: Kfz-Kosten, Versicherungen, Pannen und Ereignisse, vor dem Lohnabzug" },
]);
/** n°1065 — la cinquième ligne, sous `ueberwachung:kosten_material_1123`.
 *  `geld: true` : elle ne porte un montant que si le profil lit les montants
 *  du Mietmaterial (`geldSichtbar`). */
export const KOSTEN_MATERIAL = Object.freeze({ rolle: "material", titel: "Material", ic: "🧰", view: "material", geld: true,
  rechne: (q, p) => rund(materialKosten(q.miete, p, q.heute) + (kostenVollAn() && q.voll ? materialVerbrauchVoll(q.voll, p) : 0)),
  quelle: "Material, Mietmaterial (ohne Kaution)", quelleVoll: "Material: verbraucht, verloren, defekt und gemietet (ohne Kaution)" });

/**
 * Le tableau de la fenêtre. `lesbar(view)` : le droit de lecture existant du
 * profil. `quellen[rolle]` : les données déjà lues, `undefined` tant que la
 * lecture n'a pas abouti (ligne « nicht gemessen », jamais 0).
 */
/**
 * n°1065 : `material` (vrai seulement sous la clé `ueberwachung:kosten_material_1123`)
 * ajoute la ligne « Material » ; `geldSichtbar` : le profil lit-il les montants
 * du Mietmaterial (`mieteGeldSicht`) — sinon « nicht gemessen » (`geld_verborgen`).
 */
export function kostenJeAbteilung({ periode, lesbar = () => false, quellen = {}, material = false, geldSichtbar = false } = {}) {
  const liste = material === true ? [...KOSTEN_ABTEILUNGEN, KOSTEN_MATERIAL] : KOSTEN_ABTEILUNGEN;
  const zeilen = liste.map((a) => {
    const basis = { rolle: a.rolle, titel: a.titel, ic: a.ic, view: a.view, quelle: kostenVollAn() && a.quelleVoll ? a.quelleVoll : a.quelle };
    if (!lesbar(a.view)) return { ...basis, gemessen: false, grund: "kein_recht", betrag: null };
    if (a.geld && geldSichtbar !== true) return { ...basis, gemessen: false, grund: "geld_verborgen", betrag: null };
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
