// ============================================================
//  24.12.2026 · PFÄNDUNG, LA RÈGLE (clé AUS `lohn:pfaendung_1224`, fiche docs/schalter/lohn-pfaendung-1224.md). PUR.
//  Décision du Chef (24.12., 20:12) : le Lohn saisit la personne, le créancier, le numéro de dossier, un montant fixe par
//  mois ou ce qui reste dû, le début et la fin. Le montant sort de l'Auszahlung, après Brutto + VMA et après les autres
//  retenues. L'app ne calcule jamais la part saisissable : elle prend le montant donné par le Steuerberater.
//   · `stufen` [{ ab, betrag }] : le montant par mois et ses changements, chacun à partir d'un mois ;
//   · `monate` { "2027-01": 180 } : le montant du Steuerberater pour UN mois, il passe devant ;
//   · `restschuld` : ce qui était dû au début ; la retenue s'arrête quand tout est pris ; sans elle, la Pfändung court ;
//   · `gebucht` { "2026-12": 150 } : ce que l'Abschluss d'un mois a vraiment retenu ; il fait foi pour le reste dû.
//  Jamais plus que ce que le mois verse : sans argent ce mois-là, rien n'est retenu et l'écran le dit.
// ============================================================
import { clean, gleicherName, rund2 } from "../../lib/format.js";

export const PFAENDUNG_LOHNART = 2002;
export const PFAENDUNG_WORT = "Pfändung";
export const WEITERER_ABZUG = "Weiterer Abzug";   // le mot pour qui n'est pas la Lohnbuchhaltung
const MONAT = /^\d{4}-(0[1-9]|1[0-2])$/;
export const istMonat = (m) => MONAT.test(m || "");
export const folgeMonat = (m) => { const [j, k] = m.split("-").map(Number); return k === 12 ? `${j + 1}-01` : `${j}-${String(k + 1).padStart(2, "0")}`; };
const liste = (x) => (Array.isArray(x) ? x : []);

export const pfaendungNorm = (x) => ({ pfaendungen: liste(x && x.pfaendungen).filter((p) => p && p.id && p.maId && istMonat(p.von)), lohnart: +(x && x.lohnart) > 0 ? Math.trunc(+x.lohnart) : PFAENDUNG_LOHNART });
const laeuft = (p, m) => m >= p.von && !(p.bis && m > p.bis);

/** Le montant prévu ce mois : celui du mois, sinon la dernière étape. `null` : le Steuerberater doit encore le donner. */
export function vorgesehen(p, m) {
  if (p.monate && p.monate[m] != null) return +p.monate[m];
  const s = liste(p.stufen).filter((x) => x.ab <= m).sort((a, b) => a.ab.localeCompare(b.ab)).pop();
  return s && s.betrag != null ? +s.betrag : null;
}
/** Ce qui reste dû au début du mois `m`, ou `null` sans Restschuld. */
export function restVor(p, m) {
  if (p.restschuld == null) return null;
  let rest = +p.restschuld;
  for (let k = p.von, i = 0; k < m && rest > 0 && i < 1200; k = folgeMonat(k), i++) {
    const g = p.gebucht && p.gebucht[k];
    rest = rund2(rest - (g != null ? +g : laeuft(p, k) ? Math.min(rest, vorgesehen(p, k) || 0) : 0));
  }
  return Math.max(0, rest);
}
/** Les Pfändungen d'une personne qui touchent ce mois, dans l'ordre d'arrivée : `{ p, betrag, fehlt, rest }`. */
export function pfaendungenImMonat(stand, m, { maId, name } = {}) {
  if (!stand || !istMonat(m)) return [];
  const seine = (p) => (clean(maId) ? p.maId === clean(maId) : gleicherName(p.maName, name));
  return stand.pfaendungen.filter((p) => seine(p) && laeuft(p, m)).sort((a, b) => (a.von + (a.erfasstAm || "")).localeCompare(b.von + (b.erfasstAm || "")))
    .map((p) => { const soll = vorgesehen(p, m), rest = restVor(p, m); return { p, rest, fehlt: soll == null && rest !== 0, betrag: rest != null ? Math.min(rest, soll || 0) : soll || 0 }; })
    .filter((x) => x.fehlt || x.betrag > 0);
}
/** Ce que le mois retient : `verfuegbar` = Brutto + VMA − les autres retenues. */
export function pfaendungAbzug(stand, m, person, verfuegbar) {
  let frei = Math.max(0, rund2(verfuegbar)); const je = [];
  for (const x of pfaendungenImMonat(stand, m, person)) {
    const b = rund2(Math.min(frei, x.betrag)); frei = rund2(frei - b);
    je.push({ id: x.p.id, betrag: b, vorgesehen: rund2(x.betrag), fehlt: x.fehlt, lohnart: stand.lohnart, aktenzeichen: x.p.aktenzeichen || "" });
  }
  return { summe: rund2(je.reduce((s, z) => s + z.betrag, 0)), je };
}
/** Les Pfändungen de ce mois qu'aucune ligne de paie ne porte (la personne ne touche rien) : dites, jamais perdues. */
export const ohneZeile = (stand, m, rows) => (stand ? stand.pfaendungen : []).filter((p) => laeuft(p, m) && !liste(rows).some((A) => (A.maId ? A.maId === p.maId : gleicherName(A.name, p.maName))));

/** Le texte du refus, ou "" : ce que la saisie doit porter. */
export function eingabeFehler({ maId, glaeubiger, betrag, restschuld, von, bis }) {
  const geld = (x) => x == null || x === "" || (Number.isFinite(+x) && +x > 0);
  if (!clean(maId)) return "Mitarbeiter wählen";
  if (!clean(glaeubiger)) return "Gläubiger eintragen";
  if (!geld(betrag) || !geld(restschuld)) return "Beträge müssen größer als 0 sein";
  if ((betrag == null || betrag === "") && (restschuld == null || restschuld === "")) return "Betrag je Monat oder Restschuld eintragen";
  if (!istMonat(von)) return "Beginn wählen";
  if (bis && !istMonat(bis)) return "Ende prüfen";
  if (bis && bis < von) return "Das Ende liegt vor dem Beginn";
  return "";
}
/** Pour un profil qui n'est pas la Lohnbuchhaltung : le même montant, sans dire ce que c'est. */
export const pfaendungNeutral = (res, darf) => (darf || !res || !res.rows || !res.rows.some((A) => A.pfaendungen) ? res
  : { ...res, rows: res.rows.map((A) => (A.pfaendungen ? { ...A, pfaendungen: A.pfaendungen.map((p) => ({ ...p, aktenzeichen: "", neutral: true })), abzugPositionen: (A.abzugPositionen || []).map((p) => (p.bezeichnung === PFAENDUNG_WORT ? { ...p, bezeichnung: WEITERER_ABZUG } : p)) } : A)) });
/** Verlauf d'une personne : les autres retenues par mois, plus la Pfändung, bornée par la ligne de paie du mois (sans ligne : rien). */
export function pfaendungProMonat(stand, ma, andere, zeile, bis) {
  const seine = stand && ma ? stand.pfaendungen.filter((p) => p.maId === ma.id) : []; if (!seine.length) return andere;
  const alle = new Map(andere);
  for (let m = seine.map((p) => p.von).sort()[0]; m <= bis; m = folgeMonat(m)) {
    const A = zeile(m); if (!A) continue;
    const { summe } = pfaendungAbzug(stand, m, { maId: ma.id }, (A.bruttoGerundet != null ? A.bruttoGerundet : A.brutto) + (+A.vma || 0) - (andere.get(m) || 0));
    if (summe) alle.set(m, rund2((alle.get(m) || 0) + summe));
  }
  return alle;
}
/** La Lohnart de la Pfändung ne doit pas être celle d'une autre ligne du fichier. */
export const lohnartBelegt = (nr, belegt) => liste(belegt).map(Number).includes(+nr);
