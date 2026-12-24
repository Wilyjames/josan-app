// ============================================================
//  22.11.2026 · M3.w11, LOT PAIE — lohn:gruppe_maid_1122 : LohnBereich, reste b.
//  La pré-sperre de la Freigabe, la date de sortie et le Verlauf lisaient le NOM de la ligne : deux homonymes
//  recevaient le départ de l'autre (ou « en poste » parce qu'un vivant porte le nom), et le Verlauf ne savait
//  choisir que le premier. Sous AN : la FICHE de la ligne ; la ligne sans fiche (« ?nom ») ne devine rien.
//  AUS, nom non partagé : le chemin d'aujourd'hui, octet pour octet.
//  Module à part : lohnGruppeMaId.js et LohnBereich.jsx sont travaillés en parallèle (w10).
// ============================================================
import { tt } from "../../i18n.js";
import { clean, gleicherName } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";
import { austrittsDatum } from "../../lib/stammdaten.js";
import { freigabeVorabSperre, lohnMonatZuText } from "./freigabeVorab.js";
import { lohnGruppeMaIdAn, lohnGruppeResolver, fichenMitNamen, lohnStammZeile, lohnZeileSchluessel, lohnZeileFreigabeId, trenntVonAusgetretenen } from "./lohnGruppeMaId.js";

const ohneFiche = (sd, A) => String(lohnZeileSchluessel(sd, A))[0] === "?";

/** La date de sortie d'une LIGNE. AUS → `austrittsDatum(sd, A.name)`. AN → celle de la fiche de la ligne : une
 *  fiche vivante n'est pas partie, une fiche du registre a SA date ; la ligne sans fiche : `null`. */
export function lohnZeileAustritt(sd, A) {
  const name = A && A.name;
  if (!A || !sd || !lohnGruppeMaIdAn()) return austrittsDatum(sd, name);
  if (ohneFiche(sd, A)) return null;
  const st = lohnStammZeile(sd, A);
  const id = clean(st && st.ma && st.ma.id);
  if (!id) return austrittsDatum(sd, name);
  if ((sd.mitarbeiter || []).some((m) => m && clean(m.id) === id)) return null;
  const e = sd.austritte && sd.austritte[id];
  return e && e.datum ? e.datum : austrittsDatum(sd, name);
}

/** La pré-sperre de la Freigabe d'une LIGNE. AUS (et toute ligne d'une fiche) → `freigabeVorabSperre` d'aujourd'hui
 *  avec `A.name` (la porte lit ce même nom). AN, ligne sans fiche : le mois clos d'abord (l'ordre de la porte),
 *  sinon « Kein Stammdatensatz » — la phrase de LohnMonatView ; jamais la porte de l'homonyme. */
export function lohnZeileVorab(sd, A, args = {}) {
  const name = A && A.name;
  if (A && sd && lohnGruppeMaIdAn() && ohneFiche(sd, A))
    return args.monatZu ? lohnMonatZuText(args.monat) : tt("Kein Stammdatensatz — Lohn nicht freigebbar");
  return freigabeVorabSperre({ ...args, name, maId: A && sd ? A.maId || lohnZeileFreigabeId(sd, name, A) : "" });
}

/** Le sélecteur du Verlauf : un choix par fiche. AUS → la valeur EST le nom (aujourd'hui), `maId` nul. AN → le nom
 *  tant qu'il ne désigne que cette fiche, « #id » pour un homonyme ; `maId` = la fiche. */
export function lohnVerlaufOptionen(sd, liste) {
  const an = lohnGruppeMaIdAn();
  return (liste || []).filter(Boolean).map((m) => {
    if (!an || !clean(m.id)) return { wert: m.name, name: m.name, maId: null };
    return { wert: fichenMitNamen(sd || {}, m.name).length > 1 ? "#" + clean(m.id) : m.name, name: m.name, maId: clean(m.id) };
  });
}

/** L'id de Freigabe de la fiche choisie au Verlauf (`istFreiMonat`). AUS ou sans fiche → par le nom, aujourd'hui. */
export function lohnVerlaufFreigabeId(sd, wahl) {
  const name = (wahl && wahl.name) || "";
  return lohnZeileFreigabeId(sd, name, wahl && wahl.maId ? { name, maId: wahl.maId } : null);
}

// ============================================================
//  M3.w11b · le Mitarbeiter-Verlauf suit la FICHE choisie (maVerlauf, maMonatDetail, catégories, Abzüge).
// ============================================================
/** La vue du Verlauf pour la fiche choisie. AUS, fiche absente, nom non partagé → `{ sd, einsaetze, ma: maByName }`,
 *  les MÊMES objets qu'aujourd'hui. AN, homonyme : `sd` sans les autres vivants de ce nom (les lectures par nom
 *  trouvent CETTE fiche), et les Einsätze de ce nom réduits à ceux que `lohnGruppeResolver` range chez elle — une
 *  cellule sans maId au nom partagé n'est à personne. `fiche` = son id (pour les Abzüge). */
export function lohnVerlaufSicht({ sd, einsaetze, wahl } = {}) {
  const name = (wahl && wahl.name) || "";
  const heute = { sd, einsaetze, ma: maByName(sd, name), fiche: null, name };
  if (!sd || !wahl || !wahl.maId || !lohnGruppeMaIdAn()) return heute;
  if (fichenMitNamen(sd, name).length <= 1) { const trennt = trenntVonAusgetretenen(sd, heute.ma); return trennt ? { ...heute, trennt, einsaetze: (einsaetze || []).filter((e) => !e || !gleicherName(e.name, name) || trennt(e)) } : heute; }   // MA-2 24.12 : eine Ausgetretene mit gleichem Namen
  const id = clean(wahl.maId);
  const ma = (sd.mitarbeiter || []).find((m) => m && clean(m.id) === id);
  const G = lohnGruppeResolver(sd);
  if (!ma || !G) return heute;
  const eigen = G.name("#" + id).key;
  const eigene = [];
  for (const e of einsaetze || []) {
    const r = G.einsatz(e);
    if (r.key === eigen) eigene.push(r.e);
    else if (!(e && gleicherName(e.name, name))) eigene.push(e);
  }
  const sdV = { ...sd, mitarbeiter: (sd.mitarbeiter || []).filter((m) => !m || !gleicherName(m.name, name) || clean(m.id) === id) };
  return { sd: sdV, einsaetze: eigene, ma, fiche: id, name };
}

/** Une retenue (Vorschuss : `name` ; carburant : `maName`) parle-t-elle de la fiche du Verlauf ? AUS / nom non
 *  partagé : `gleicherName(rec[feld], name)`, aujourd'hui. AN, homonyme : son `maId` est celui de la fiche ; sans
 *  maId, à personne (jamais devinée). */
export function lohnVerlaufTrifft(sicht, rec, feld = "name") {
  const name = (sicht && sicht.name) || "";
  const maId = clean(rec && (rec.maId || rec.mitarbeiterId));   // MA-2 24.12 : der Vorschuss nennt seine Person `mitarbeiterId`
  if (!sicht || !sicht.fiche) return gleicherName(rec && rec[feld], name) && !(sicht && sicht.trennt && !sicht.trennt({ maId }));
  return !!rec && maId === sicht.fiche;
}
