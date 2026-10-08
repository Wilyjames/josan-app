// ============================================================
//  08.10.2026 · Wortlaut 452 et 448 — ON NE SIGNE QUE LE DERNIER ÉTAT.
//
//  452 : « tout ces document doivent etre connecter et update en echtzeit
//  avec tout modifcation dans le wochenplan..ou par celui qui fait la derniere
//  modification..c est le dernier etat de modification qui est reel »
//  (Wilfrid, CEO, 08.10.2026).
//
//  CE QUE CE FICHIER DIT, ET RIEN DE PLUS. Pour un Leistungsnachweis, la
//  fonction commune du lot 410 (`lnwStand.js#dokumentLetzterStand`) tranche
//  si le Wochenplan a changé APRÈS cette version. Si oui, signer cette
//  version ferait signer un état que le plan a dépassé : la zone se refuse,
//  et le refus nomme quand et par qui le plan a changé. La version signée
//  avant le changement reste telle qu'elle est ; la suite passe par une
//  version neuve, non signée (`dokumentAblage.nachfuehren`).
//
//  CE QUI N'EST PAS DEVINÉ. Un plan sans date (une Schicht écrite avant la
//  clause 410) ne dit ni plus ancien ni plus récent : `veraltet` vaut `null`,
//  et la signature n'est pas bloquée sur une inconnue (elle le serait sinon
//  sur tout le plan d'avant le 07.10).
//
//  FICHIER PUR : il lit le plan qu'on lui passe, il n'écrit rien.
// ============================================================
import { dayDate, isoDay } from "../dates.js";
import { checklisteGrappen, gruppenKaesten } from "../checkliste.js";
import { dokumentLetzterStand } from "../lnwStand.js";
import { schichtInhalt, schichtHatInhalt } from "../planStand.js";
import { refus } from "./objekt.js";

const txt = (v) => String(v == null ? "" : v).trim();
const istLnwVorlageId = (v) => /^LNW-/i.test(txt(v));

/** Les Kästen que le document couvre : la grappe de son Kasten (un LN couvre
 *  toute sa Baustelle), sinon le Kasten seul. */
function kaestenDesDokuments(weeks, dok) {
  const key = txt(dok && dok.baustelle);
  if (!key || !Array.isArray(weeks)) return [];
  for (const g of checklisteGrappen({ weeks })) {
    const ks = gruppenKaesten(weeks, g);
    if (ks.some((x) => x && x.kasten && txt(x.kasten.key) === key)) return ks;
  }
  const [wtag, bi] = key.split("|");
  const week = weeks.find((w) => w && w.tag === wtag);
  return week ? [{ kasten: { key, bi }, week }] : [];
}

/** La date de chaque case du plan que le document couvre, telle que le plan
 *  la porte (`day.stand`), même vide : la forme que `lnwStand.js` attend.
 *  `null` quand le plan n'est pas lu. */
export function planStaendeDesDokuments(weeks, dok) {
  if (!Array.isArray(weeks)) return null;
  const out = [];
  for (const { kasten, week: w } of kaestenDesDokuments(weeks, dok)) {
    const b = w && Array.isArray(w.blocks) ? w.blocks[Number(kasten.bi)] : null;
    if (!b) continue;
    const tage = Array.isArray(b.days) ? b.days : [];
    for (let d = 0; d < tage.length; d += 1) {
      const iso = isoDay(dayDate(w.monday, d));
      if (!iso || !tage[d]) continue;
      out.push({ sid: tage[d].sid || null, datum: iso, stand: tage[d].stand || null,
        inhalt: schichtHatInhalt(schichtInhalt(b, d)) });
    }
  }
  return out;
}

/** Le refus d'une signature sur une version que le plan a dépassée, ou
 *  `null`. Seul le Leistungsnachweis est jugé ici (le périmètre de ce lot). */
export function fassungUeberholt(dok, weeks) {
  if (!dok || !istLnwVorlageId(dok.vorlage)) return null;
  const planStaende = planStaendeDesDokuments(weeks, dok);
  if (!planStaende) return null;
  const r = dokumentLetzterStand({ dokument: dok, planStaende, periode: dok.zeitraum || null });
  if (!r || !r.stand || r.stand.veraltet !== true) return null;
  return refus("fassung_vom_plan_ueberholt", {
    version: dok.version || null, planAm: r.stand.am || null, planVon: r.stand.von || null,
  });
}
