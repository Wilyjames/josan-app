// ============================================================
//  22.11.2026 · M3.w11, LOT PAIE — lohn:gruppe_maid_1122 : LohnBereich, reste b.
//  La pré-sperre de la Freigabe, la date de sortie et le Verlauf lisaient le NOM de la ligne : deux homonymes
//  recevaient le départ de l'autre (ou « en poste » parce qu'un vivant porte le nom), et le Verlauf ne savait
//  choisir que le premier. Sous AN : la FICHE de la ligne ; la ligne sans fiche (« ?nom ») ne devine rien.
//  AUS, nom non partagé : le chemin d'aujourd'hui, octet pour octet.
//  Module à part : lohnGruppeMaId.js et LohnBereich.jsx sont travaillés en parallèle (w10).
// ============================================================
import { tt } from "../../i18n.js";
import { clean } from "../../lib/format.js";
import { austrittsDatum } from "../../lib/stammdaten.js";
import { freigabeVorabSperre, lohnMonatZuText } from "./freigabeVorab.js";
import { lohnGruppeMaIdAn, fichenMitNamen, lohnStammZeile, lohnZeileSchluessel, lohnZeileFreigabeId } from "./lohnGruppeMaId.js";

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
  return freigabeVorabSperre({ ...args, name });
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
