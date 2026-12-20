// ============================================================
//  P-INNEN-MA-LN · 20.12.2026 (ordre COORD2 n°102) — LES LEISTUNGSNACHWEISE D'UN MITARBEITER, passés à l'intérieur Mitarbeiter
//  (lesen/innen/mitarbeiter.js : ln [{ ma, datum, status }]). Clé PROPRE, AUS : fix:planspiel_innen_ma_ln_1220
//  (fiche docs/schalter/fix-planspiel-innen-ma-ln-1220.md ; clé fix: → aucune ligne dans plan.js, comme fix:planspiel_innen_bau_ln_1220).
//  LE LIEN PAR ID (aucun nom) : la CLÉ d'une fiche de state:ln est « <woche>|<bi>|<tag> » = le Kasten n° bi de la semaine, jour tag.
//  La semaine de l'hôte (weeks[].tag → monday) donne la date ; les Schichten de l'hôte (kasten = bi, datum, ma = l'id de la FICHE
//  Stammdaten) donnent les Mitarbeiter de ce Kasten ce jour-là. = la règle de l'app (ln/logic.js#lnEintraege → sakraSchichten(…, maId) :
//  le LN d'un Mitarbeiter est celui du Kasten de sa Schicht). Le nom `wer` du déposant n'est JAMAIS lu (un nom n'est pas une identité).
//  Seulement st (l'état) sort : ni montant, ni taux, ni heures, ni motif, ni fichier, ni nom. Une Schicht « abwesend » ne reçoit rien.
//  Lecture : sGet("state:ln") (ln/repository.js n'est PAS importé : il tire la paie). Tombée, refusée ou illisible → null → « ln: nicht gelesen ».
//  Clé AUS : jeMaLn1220 rend l'objet reçu lui-même (le même objet) → le point d'accroche de af681c95c5.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { kwGrenzen } from "../lesen/innen/kw.js";
import { LN_KEY } from "./innenBauLesen1220.js";

export const MA_LN_SCHALTER = "fix:planspiel_innen_ma_ln_1220";   // littérale : scripts/messung-schalter-manifest.mjs la lit

export function maLnAn(an = schalterAn) {
  try { return an(MA_LN_SCHALTER) === true; } catch { return false; }
}

const t = (v) => (v == null ? "" : String(v).trim());
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const tagVon = (v) => (/^\d{4}-\d{2}-\d{2}/.test(t(v)) ? t(v).slice(0, 10) : null);

/** state:ln ({ « woche|bi|tag »: { st, … } }) × weeks de l'hôte ([{ tag, monday }]) × schichten ([{ kasten, datum, ma, abwesend }])
 *  → [{ ma, datum, status }] (un par Mitarbeiter présent dans ce Kasten ce jour-là). JAMAIS repris : wer, baustelle (texte), motiv,
 *  fileId, fname, dateien, zeitraum, ni aucun autre champ du rec. null si illisible. */
export function lnMitarbeiterFlach(ln, weeks, schichten) {
  if (!istObj(ln) || !Array.isArray(weeks) || !Array.isArray(schichten)) return null;
  const montagVon = new Map();
  for (const w of weeks) if (istObj(w) && t(w.tag) && tagVon(w.monday)) montagVon.set(t(w.tag), tagVon(w.monday));
  const kastenMa = new Map();
  for (const s of schichten) {
    if (!istObj(s) || !t(s.ma) || s.abwesend === true || !tagVon(s.datum) || s.kasten == null || !Number.isInteger(Number(s.kasten))) continue;
    const k = `${Number(s.kasten)}|${tagVon(s.datum)}`;
    if (!kastenMa.has(k)) kastenMa.set(k, new Set());
    kastenMa.get(k).add(t(s.ma));
  }
  const aus = [];
  for (const [key, rec] of Object.entries(ln)) {
    if (!istObj(rec)) continue;
    const teile = String(key).split("|");
    if (teile.length < 3) continue;
    const d = Number(teile.pop()), bi = Number(teile.pop());
    if (!Number.isInteger(d) || d < 0 || d > 6 || !Number.isInteger(bi)) continue;
    const g = kwGrenzen(montagVon.get(teile.join("|")) || null);
    const datum = g ? g.tage[d] : null;
    const mas = datum ? kastenMa.get(`${bi}|${datum}`) : null;
    if (!mas) continue;
    for (const ma of mas) aus.push({ ma, datum, status: t(rec.st) || null });
  }
  return aus.sort((x, y) => x.ma.localeCompare(y.ma) || x.datum.localeCompare(y.datum));
}

/** Une lecture du magasin : null si la lecture de `key` est tombée (lib/leseFehler.js, la règle de l'écran). */
async function ohneLeseFehler(key, wert) {
  try { const m = await import("../../../lib/leseFehler.js"); return m.leseFehlerFuer(key) ? null : wert; } catch { return null; }
}

export const JE_MA_LN_1220 = Object.freeze({
  // = state:ln par sGet (la clé de l'écran LN-Management) ; vue « ln » ; seulement st sort
  ln: async ({ rechte = null, basis = null } = {}) => {
    if (!Array.isArray(rechte) || !rechte.includes("ln")) return null;
    const weeks = istObj(basis) && Array.isArray(basis.weeks) ? basis.weeks : null;
    const sch = istObj(basis) && Array.isArray(basis.schichten) ? basis.schichten : null;
    if (!weeks || !sch) return null;
    const S = await import("../../../lib/storage.js");
    const roh = await S.sGet(LN_KEY, null);
    return ohneLeseFehler(LN_KEY, lnMitarbeiterFlach(roh, weeks, sch));
  },
});

/** Le point d'accroche + l'entrée Mitarbeiter « ln » sous clé AN. AUS → `je` lui-même (le même objet). */
export function jeMaLn1220(je, an = schalterAn) {
  if (!maLnAn(an) || !istObj(je)) return je;
  return Object.freeze({ ...je, mitarbeiter: Object.freeze({ ...(istObj(je.mitarbeiter) ? je.mitarbeiter : {}), ...JE_MA_LN_1220 }) });
}
