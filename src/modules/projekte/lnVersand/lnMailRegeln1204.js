// ============================================================
//  M10-C5 (04.12.2026, équipe C Offenbach) — réponses de la propriétaire aux défauts D-C3-5, D-C3-6, D-C3-8, D-C3-10
//  (rapports/C/DEFAUTS.md), chacune sous SA clé `read_from`, AUS par défaut (absente ou autre valeur que « an ») =
//  le comportement d'hier à l'octet. Règles PURES, partagées par l'edge ln-mail (via kern.js) et l'écran.
//   · ln:mail_nummer_pflicht_1204 (D-C3-5) : un LN sans numéro F/K/L/M-AAAA-NNNN ne part pas ; l'envoi est refusé
//     (message dit à l'écran) et le LN-Management est sonné (« poser la lettre F/K/L/M du projet »).
//   · ln:mail_baustelle_1204 (D-C3-6) : {Baustelle} = Baustellen du projet, sinon la Baustelle saisie par
//     l'Einsatzleiter sur les LN de l'envoi ; vide → la variable emporte son séparateur (« (, G0115…) » → « (G0115…) »).
//   · ln:mail_verlauf_1204 (D-C3-10) : un envoi réussi entre au Verlauf de l'app (event_log, domaine ln) ET au Verlauf
//     de chaque document LN envoyé (fonction SQL ln_mail_verlauf_eintragen, migration 20261204202010).
//   · ln:mail_signatur_pflicht_1204 (C1-D2, décision M10 pt 8) : un LN Büro sans signature bureau (zone ln_management)
//     ne part pas quand le projet l'exige (« Unterschrift vor Freigabe ») ; refus dit + cloche, comme D-C3-5.
//   · ln:mail_regeln_1204 (M40-CB, décision M10 109 = R2 de la relecture C) : les 5 corrections C3 de l'edge, livrées d'abord
//     sans clé, passent sous cette clé : D-C3-1 (projet sans zuständige / Vertretung → celles de « Standard »), D-C3-2 (Termin
//     bloqué kein_absender / keine_empfaenger → cloche), D-C3-3 (jeton Microsoft en échec → cloche), D-C3-4 (le tic ne reprend
//     pas un envoi dont chaque LN est reparti par « Erneut senden » réussi), D-C3-7 (Testmail en panne passagère ne change pas
//     l'état de l'adresse). AUS = l'edge d'hier à l'octet de comportement. Fiche docs/schalter/ln-mail-regeln-1204.md.
//   · ln:versand_spur_1204 (D-C3-8, clé CLIENT) : l'onglet Verlauf du LN-Versand montre l'adresse d'envoi et le
//     message-id de chaque envoi.
//  Fiches : docs/schalter/ln-mail-nummer-pflicht-1204.md, ln-mail-baustelle-1204.md, ln-mail-verlauf-1204.md,
//  ln-versand-spur-1204.md.
// ============================================================
import { VARIABLEN } from "./lnMailRegeln.js";

export const NUMMER_PFLICHT_SCHALTER = "ln:mail_nummer_pflicht_1204";
export const BAUSTELLE_SCHALTER = "ln:mail_baustelle_1204";
export const VERLAUF_SCHALTER = "ln:mail_verlauf_1204";
export const SPUR_SCHALTER = "ln:versand_spur_1204";
export const SIGNATUR_PFLICHT_SCHALTER = "ln:mail_signatur_pflicht_1204";
/** Décidé le 23.12.2026 : les LN en ordre partent, même si un autre de la même semaine n'a pas de numéro ou pas de signature. AUS : toute la semaine attend, comme hier. */
export const EINZELN_SCHALTER = "ln:mail_einzeln_1223";
export const REGELN_SCHALTER = "ln:mail_regeln_1204";   // M40-CB, décision M10 109 : D-C3-1, -2, -3, -4, -7

const txt = (v) => (v == null ? "" : String(v).trim());
const NUMMER_RE = /^[A-Z]-\d{4}-\d{4,}$/;

/** Les règles serveur d'après la carte `read_from` (valeur exacte « an » seulement). */
export function regeln1204(readFrom) {
  const v = readFrom && typeof readFrom === "object" ? readFrom : {};
  return { nummerPflicht: v[NUMMER_PFLICHT_SCHALTER] === "an", baustelle: v[BAUSTELLE_SCHALTER] === "an",
    verlauf: v[VERLAUF_SCHALTER] === "an", signaturPflicht: v[SIGNATUR_PFLICHT_SCHALTER] === "an",
    mailRegeln: v[REGELN_SCHALTER] === "an", ...(v[EINZELN_SCHALTER] === "an" ? { einzeln: true } : {}) };
}

/** D-C3-5 : les LN d'un envoi qui n'ont pas de numéro F/K/L/M-AAAA-NNNN. */
export function lnsOhneNummer(lns) {
  return (Array.isArray(lns) ? lns : []).filter((l) => !NUMMER_RE.test(txt(l && l.nummer)));
}

/** C1-D2 : les LN d'un envoi sans signature bureau (zone ln_management), quand le projet l'exige
 *  (`unterschrift_vor_freigabe` ≠ false, comme projektBuero.js#unterschriftVorFreigabe). `signiert` = ids signés (serveur). */
export function lnsOhneSignatur(lns, signiert, { pflicht = true } = {}) {
  if (!pflicht) return [];
  const ok = new Set(Array.isArray(signiert) ? signiert.map(String) : []);
  return (Array.isArray(lns) ? lns : []).filter((l) => !ok.has(String(l && l.id)));
}

/** Un lot sans ses LN en défaut : { gut, halt } ; tous en défaut → `gut` vide, et l'envoi refuse comme hier. */
export const einzelnTeilen = (lns, schlecht) => { const h = new Set((schlecht || []).map((l) => String(l && l.id))); return { gut: (lns || []).filter((l) => !h.has(String(l && l.id))), halt: [...h] }; };

/** D-C3-6 : la Baustelle saisie par l'Einsatzleiter sur les LN de l'envoi (distinctes, dans l'ordre). */
export function baustelleAusLns(lns) {
  const seen = [];
  for (const l of Array.isArray(lns) ? lns : []) {
    const b = txt(l && l.baustelle);
    if (b && !seen.includes(b)) seen.push(b);
  }
  return seen.join(", ");
}

/** D-C3-6 : comme variablenFuellen, mais une variable VIDE emporte son séparateur dans la parenthèse
 *  (« (, G0115…) » → « (G0115…) », « (X, ) » → « (X) », « ( ) » disparaît). Rempli = même texte que variablenFuellen. */
export function variablenFuellenOhneLuecke(vorlage, werte, { einzeilig = false } = {}) {
  const w = werte && typeof werte === "object" ? werte : {};
  const LEER = "\uE000";
  const s = String(vorlage == null ? "" : vorlage).replace(/\{([A-Za-z-]+)\}/g, (m, k) =>
    VARIABLEN.includes(k) ? (txt(w[k]) || LEER) : m)
    .replace(/\(\s*\uE000\s*,\s*/g, "(").replace(/\s*,\s*\uE000\s*\)/g, ")").replace(/\s*\(\s*\uE000\s*\)/g, "").split(LEER).join("");
  return einzeilig ? s.replace(/[\r\n]+/g, " ").replace(/\s{2,}/g, " ").trim() : s;
}

/** D-C3-8 : le complément d'une ligne d'envoi (adresse d'envoi, message-id) ; "" si rien à dire. */
export function versandSpur(v) {
  const teile = [];
  if (txt(v && v.absender)) teile.push(`von ${txt(v.absender)}`);
  if (txt(v && v.internet_message_id)) teile.push(`Message-ID ${txt(v.internet_message_id)}`);
  return teile.join(" · ");
}
