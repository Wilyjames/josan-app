// ============================================================
//  08.10.2026 · Wortlaut 452 et 448 — ON NE SIGNE QUE LE DERNIER ÉTAT.
//
//  452 : « tout ces document doivent etre connecter et update en echtzeit
//  avec tout modifcation dans le wochenplan..ou par celui qui fait la derniere
//  modification..c est le dernier etat de modification qui est reel »
//  (le propriétaire, CEO, 08.10.2026).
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
import { fassungInhaltlichVeraltet } from "./fassungInhalt.js";
import { lnwPlanFassung } from "../lnwPlanEingaben.js";

const txt = (v) => String(v == null ? "" : v).trim();
const istLnwVorlageId = (v) => /^LNW-/i.test(txt(v));

/** La grappe du registre (`checklisteGrappen`) qui porte le Kasten du
 *  document, ou `null`. */
export function gruppeDesDokuments(weeks, dok) {
  const key = txt(dok && dok.baustelle);
  if (!key || !Array.isArray(weeks)) return null;
  for (const g of checklisteGrappen({ weeks })) {
    if (gruppenKaesten(weeks, g).some((x) => x && x.kasten && txt(x.kasten.key) === key)) return g;
  }
  return null;
}

/** Les Kästen que le document couvre : la grappe de son Kasten (un LN couvre
 *  toute sa Baustelle), sinon le Kasten seul. */
function kaestenDesDokuments(weeks, dok) {
  const key = txt(dok && dok.baustelle);
  if (!key || !Array.isArray(weeks)) return [];
  const g = gruppeDesDokuments(weeks, dok);
  if (g) return gruppenKaesten(weeks, g);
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
 *  `null`. Seul le Leistungsnachweis est jugé ici (le périmètre de ce lot).
 *
 *  R35 · 27.10.2026 — INHABER-ENTSCHEID : on ne refuse que si le CONTENU a
 *  changé, par le MÊME comparatif que « Auf den letzten Stand bringen »
 *  (`fassungInhalt.js#fassungInhaltlichVeraltet`). La fassung du plan se
 *  calcule comme le planFolger et l'écran la calculent (`lnwPlanFassung`,
 *  avec les Stammdaten). Un plan enregistré plus tard SANS changement du LN
 *  ne bloque plus : c'était l'impasse mesurée sur Staging (B01, version 43).
 *  Quand la fassung ne se calcule pas (Kunde aux Istzeiten, période absente
 *  du plan), rien n'est bloqué sur une inconnue — la règle de ce fichier.
 *  Sans `stammdaten` (appel à deux arguments), la fassung ne se calcule pas :
 *  la date seule tranche, comme avant (repli des anciens appelants).
 *
 *  R3638 · 01.11.2026 — LA DATE DU PLAN DANS LE FUTUR. Staging, LN VT2609-B01 :
 *  un plan daté du 26.11.2026 (horloge d'appareil en avance) refusait TOUTE
 *  version tirée ensuite, même après « Auf den letzten Stand bringen ». Une
 *  date du plan postérieure à `jetzt` + 5 min compte comme inconnue
 *  (`lnwStand.js#standInDerZukunft`) : elle ne bloque pas ; un plan VRAIMENT
 *  changé après la version (date passée) bloque comme avant. `jetzt` : pas de
 *  référence d'heure serveur dans le client (cherchée : aucune), donc l'heure
 *  de l'appareil qui juge, passée en option ; ce fichier n'écrit toujours rien. */
export function fassungUeberholt(dok, weeks, stammdaten = undefined, { jetzt = Date.now() } = {}) {
  if (!dok || !istLnwVorlageId(dok.vorlage)) return null;
  const planStaende = planStaendeDesDokuments(weeks, dok);
  if (!planStaende) return null;
  const periode = dok.zeitraum || null;
  const r = dokumentLetzterStand({ dokument: dok, planStaende, periode, jetzt });
  // R3638 : des dates futures (heure inconnue) ne bloquent pas par la date ; avec les Stammdaten,
  // le contenu tranche (fassungInhalt.js), sans elles rien n'est bloqué sur une inconnue.
  const zukunft = !!(r && r.stand && r.stand.plan && r.stand.plan.zukunft > 0);
  if (!r || !r.stand || (r.stand.veraltet !== true && !zukunft)) return null;
  const nein = refus("fassung_vom_plan_ueberholt", {
    version: dok.version || null, planAm: (r.stand.veraltet === true && r.stand.am) || null, planVon: (r.stand.veraltet === true && r.stand.von) || null,
  });
  if (stammdaten === undefined) return r.stand.veraltet === true ? nein : null;
  const g = gruppeDesDokuments(weeks, dok);
  const fassung = g ? lnwPlanFassung({ weeks, stammdaten }, g) : null;
  const v = fassung && periode
    ? fassung.vorbereitungen.find((x) => x && x.periode && x.periode.von === periode.von && x.periode.bis === periode.bis)
    : null;
  if (!v) return null;
  const urteil = fassungInhaltlichVeraltet({ dokument: dok, entwurf: v.entwurf, zeilen: v.zeilen || [], planStaende, periode, ohneSpalten: ["personalnr"], jetzt });
  return urteil.veraltet === true ? nein : null;
}
