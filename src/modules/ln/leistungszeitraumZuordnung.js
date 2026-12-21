// ============================================================
//  HOTFIX LN-ZEITRAUM · 11.11.2026 — ZUORDNEN SUR TOUT LE LEISTUNGSZEITRAUM.
//
//  « rassure toi qu on puisse zuordnen tankbeleg , LN , Rechnungsnummer sur
//  une longue periode dependant du Leistungszeitraum du baustelle en
//  question » (propriétaire).
//
//  LE DIAGNOSTIC. Les portes d'écriture savaient déjà faire : la Zuordnung
//  multi-cibles d'un Tankbeleg (`tankbelegMehrfachZuordnen`), le lot de
//  Rechnung (`rechnungRepository.zeitraumZuordnen`) et la box LN
//  (`boxManuellZuordnen`) prennent des clés de Kasten de N'IMPORTE QUELLE
//  semaine et des bornes ISO de n'importe quel mois ou année ; leurs verrous
//  de mois demandent CHAQUE mois de la période (BUGS-947 S159-1, n°465) et
//  ne refusent plus (L-B1 : « nach Abschluss » se note). Ce qui bornait le
//  geste à UNE semaine, c'est la SÉLECTION de l'écran : `kaestenImZeitraum`
//  (management.js) et `baustellenImZeitraum` (rechnung.js) lisent des
//  indices de jour 0..6 d'une seule `week`.
//
//  CE FICHIER : la même sélection sur TOUTES les semaines de la Baustelle
//  (sa grappe), en jours ISO, puis les MÊMES portes — aucune règle neuve,
//  aucun droit retiré, aucune règle « même jour » ou « même mois ».
// ============================================================
import { gruppenKaesten } from "../../lib/checkliste.js";
import { kaestenImLeistungszeitraum, monateDerPeriode } from "../../lib/lnZeitraum.js";
import { tagGeplant } from "../../lib/tagMarken.js";
import { niemandVorOrt } from "../../lib/woche.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Une cellule de jour compte-t-elle ? La règle des cibles de Zuordnung
 *  (kraftstoff/logic.js#baustellenkaesten) : planifiée, et quelqu'un sur place. */
export const zaehlenderTag = (D) => !!D && !niemandVorOrt(D.status) && tagGeplant(D);

/** Les Kästen de la Baustelle (toutes semaines) dans [von, bis], ISO. */
export function zieleImLeistungszeitraum(weeks, gruppe, { von, bis } = {}) {
  return kaestenImLeistungszeitraum(gruppenKaesten(weeks, gruppe), { von, bis }, zaehlenderTag);
}

const pruefen = (ziele, von, bis) => {
  if (!txt(von) || !txt(bis) || txt(von) > txt(bis)) return { refus: { code: "zeitraum", text: "Bitte einen gültigen Zeitraum wählen" } };
  if (!ziele.length) return { refus: { code: "keine_baustelle", text: "Keine Baustelle in diesem Zeitraum" } };
  return null;
};

/** Tankbeleg → tous les Kästen de la Baustelle dans le Leistungszeitraum.
 *  `repo` = lnManagementRepository (injecté : le banc passe une doublure). */
export async function tankbelegImLeistungszeitraum({ repo, belegId, weeks, gruppe, von, bis, note = "", akteur = "" }) {
  const ziele = zieleImLeistungszeitraum(weeks, gruppe, { von, bis });
  const nein = pruefen(ziele, von, bis); if (nein) return nein;
  const r = await repo.tankbelegMehrfachZuordnen({
    belegId, ziele: ziele.map((z) => ({ baustelleKey: z.key, baustelle: z.title })),
    note, modus: "zeitraum", zrVon: von, zrBis: bis, akteur,
  });
  return { ...r, ziele, monate: monateDerPeriode(von, bis) };
}

/** Rechnungs-Nr. → tous les Kästen de la Baustelle dans le Leistungszeitraum ;
 *  puis la Nr. et les RE dans le plan de CHAQUE semaine (`imPlanSetzen`,
 *  rechnungInsPlan.js#rechnungImPlanSetzen), comme le geste d'une semaine. */
export async function rechnungImLeistungszeitraum({ repo, imPlanSetzen = null, nr, betrag = null, weeks, gruppe, von, bis, akteur = "" }) {
  if (!txt(nr)) return { refus: { code: "keine_nr", text: "Bitte eine Rechnung aus dem Ausgang wählen" } };
  const ziele = zieleImLeistungszeitraum(weeks, gruppe, { von, bis });
  const nein = pruefen(ziele, von, bis); if (nein) return nein;
  const r = await repo.zeitraumZuordnen({ keys: ziele.map((z) => z.key), nr: txt(nr), betrag, von, bis,
    baustellen: ziele.map((z) => z.title), akteur });
  const plan = [];
  if (typeof imPlanSetzen === "function") {
    for (const z of ziele) {
      try { await imPlanSetzen({ key: z.key, bi: z.bi, tage: z.tage }, txt(nr), true); plan.push({ key: z.key, ok: true }); }
      catch (e) { plan.push({ key: z.key, ok: false, fehler: String((e && e.message) || e) }); }
    }
  }
  return { ...r, ziele, plan, monate: monateDerPeriode(von, bis) };
}

/** LN (une pièce, papier ou vorbereitet) → la box de CHAQUE Kasten de la
 *  Baustelle dans le Leistungszeitraum, confirmée (`boxManuellZuordnen`). */
export async function lnImLeistungszeitraum({ repo, weeks, gruppe, von, bis, akteur = "", lnId = null }) {
  const ziele = zieleImLeistungszeitraum(weeks, gruppe, { von, bis });
  const nein = pruefen(ziele, von, bis); if (nein) return nein;
  const boxen = [];
  for (const z of ziele) {
    const r = await repo.boxManuellZuordnen({
      tag: z.weekTag, bi: z.bi, von, bis, vonD: Math.min(...z.tage), bisD: Math.max(...z.tage),
      tage: z.tage, baustelle: z.title, akteur, lnId,
    });
    boxen.push({ key: z.key, rec: r && r.rec ? r.rec : null });
  }
  return { ziele, boxen, monate: monateDerPeriode(von, bis) };
}
