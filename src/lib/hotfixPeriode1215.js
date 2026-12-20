// ============================================================
//  HOTFIX 15.12.2026 (REPRISE, correction 14, repère R28 du concept V2 ch. 18) — clé client `hotfix:periode_jeton_1215`.
//  Fiche : docs/schalter/hotfix-periode-jeton-1215.md.
//  « Quitter une période pendant son calcul puis ouvrir une autre semaine : aucun résultat tardif de l'ancienne période
//  affiché sous la nouvelle date. »
//   · Un JETON DE REQUÊTE par lecture : { nr, periode }. Seul le dernier jeton tiré peut poser son résultat ; une réponse
//     qui revient avec un jeton plus ancien (l'ancienne période, ou une relecture dépassée) est ignorée.
//   · Le résultat posé GARDE sa période. On le rend seulement pour la période affichée : pendant qu'une autre période se
//     lit, l'écran attend (« wird gelesen ») au lieu de montrer l'ancienne valeur sous la nouvelle date.
//   · Une lecture partagée par période (le plan du concept, conceptReste/laden.js) : une lecture en vol pour une autre
//     période n'est plus rendue à la nouvelle ; la plus récente demandée seule écrit le cache.
//  AUS (absente, « aus », autre valeur, carte illisible) : aucune lecture ne passe par un jeton, aucune valeur n'est
//  retenue pour sa période — l'app d'aujourd'hui, à l'octet.
//  Pur : aucun React, aucun DOM, jamais d'exception.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const PERIODE_JETON_SCHALTER = "hotfix:periode_jeton_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function periodeJetonAn() {
  try { return schalterAn(PERIODE_JETON_SCHALTER) === true; } catch { return false; }
}

const txt = (p) => (p == null ? "" : String(p));

/** La semaine d'un jour « YYYY-MM-DD » : son lundi (ISO). Illisible : le texte tel quel (jamais d'exception). */
export function wocheVon(tag) {
  const t = txt(tag).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return txt(tag);
  const d = new Date(`${t}T12:00:00Z`);
  if (!Number.isFinite(d.getTime())) return txt(tag);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/**
 * La caisse des jetons d'UN lecteur (un écran, un crochet). `ziehen(periode)` : le jeton de la lecture qui part ;
 * `gilt(jeton, periode?)` : vrai seulement pour le DERNIER jeton tiré (et, si `periode` est donnée, de cette période).
 */
export function jetonKasse() {
  let nr = 0;
  let letzter = null;
  return {
    ziehen(periode) { nr += 1; letzter = Object.freeze({ nr, periode: txt(periode) }); return letzter; },
    gilt(j, periode) {
      if (!j || j !== letzter) return false;
      return periode === undefined || j.periode === txt(periode);
    },
    letzter: () => letzter,
  };
}

const MARKE = "__periode_1215";
/** Le résultat d'une lecture, avec sa période (celle du jeton). */
export function periodeStand(j, wert) { return { [MARKE]: true, periode: j ? j.periode : "", wert }; }
export const istPeriodeStand = (x) => !!x && typeof x === "object" && x[MARKE] === true;

/**
 * Ce que l'écran montre pour la période affichée : la valeur si elle est de cette période ; null (« wird gelesen »)
 * si elle est d'une autre. Une valeur sans période (posée clé AUS, ou par un banc) passe telle quelle.
 */
export function periodeWert(stand, periode) {
  if (!istPeriodeStand(stand)) return stand;
  return stand.periode === txt(periode) ? stand.wert : null;
}

/**
 * Une lecture PARTAGÉE par période (un cache de module, plusieurs écrans). Remplace, sous la clé, le cache sans période :
 *   holen(periode, lesen, { frischMs, melden }) → la promesse du résultat de CETTE période ;
 *   wert(periode) → le résultat posé s'il est de cette période (ou posé sans période par une scène), sinon null ;
 *   setzen(daten, periode = null) → bancs et scènes.
 * Une lecture en vol pour une autre période n'est jamais rendue à la nouvelle ; elle revient à son appelant, mais
 * n'écrit le cache que si elle porte encore le dernier jeton.
 */
export function periodeSpeicher() {
  const kasse = jetonKasse();
  let stand = { periode: null, zeit: 0, daten: null };
  let laeuft = null;   // { jeton, p }
  return {
    holen(periode, lesen, { frischMs = 0, melden = () => {}, jetzt = () => Date.now() } = {}) {
      const p = txt(periode);
      if (laeuft && laeuft.jeton.periode === p && kasse.gilt(laeuft.jeton)) return laeuft.p;
      if (stand.daten && (stand.periode === p || stand.periode == null) && jetzt() - stand.zeit < frischMs) return Promise.resolve(stand.daten);   // posé sans période (scène) : valable comme hier
      const j = kasse.ziehen(p);
      const prom = Promise.resolve().then(() => lesen()).then((d) => {
        if (kasse.gilt(j)) { stand = { periode: p, zeit: jetzt(), daten: d }; laeuft = null; try { melden(); } catch { /* rien */ } }
        return d;
      }, () => { if (kasse.gilt(j)) laeuft = null; return null; });
      laeuft = { jeton: j, p: prom };
      return prom;
    },
    wert(periode) {
      if (!stand.daten) return null;
      return stand.periode == null || stand.periode === txt(periode) ? stand.daten : null;
    },
    setzen(daten, periode = null) { stand = { periode: periode == null ? null : txt(periode), zeit: daten ? Date.now() : 0, daten }; laeuft = null; kasse.ziehen("__setzen"); },
  };
}
