// ============================================================
//  30.10.2026 · QCM B5 (Inhaber) — « Absence non payée ; maladie de plus de
//  6 semaines : a) Réduction au prorata pour l'absence non payée ; alerte à la
//  Paie dès la 7e semaine, sans réduction automatique ».
//
//  DEUX FAITS, DEUX LECTEURS PURS (aucune écriture, aucune horloge devinée :
//  `heute` est fourni) :
//
//   ① `krankAbSiebterWoche` — une maladie CONTINUE (Krankmeldungen en vigueur
//     qui se touchent ; un week-end entre deux ne coupe pas la chaîne) qui
//     atteint sa 7e semaine (> 42 jours calendaires, § 3 EFZG) dans le mois
//     regardé. La Paie reçoit l'ALERTE ; rien n'est réduit : les journées
//     Krank se paient comme aujourd'hui, la décision reste humaine.
//
//   ② `urlaubKuerzungUnbezahlt` — la part du droit annuel qui tombe au
//     prorata des jours ouvrés (lun–ven) d'absence NON PAYÉE de l'année
//     (« Unbezahlt frei », `urlaubUnbezahlt`). Arrondi au centième de jour :
//     le chiffre se lit, l'arrondi au demi-jour reste au Lohnmanager.
//     Le droit lui-même (`verwaltung/logic.js#urlaubRest`) n'est pas touché
//     ici : deux zweige en cours le réécrivent (Jahreswechsel U1–U3, Panel
//     B4 1/12). Le Lohn-Monat MONTRE la réduction par personne ; l'inscription
//     au compte suit après leur fusion (voir le RENDU LOS-B1).
// ============================================================
import { abwesenheitInKraft, urlaubUnbezahlt, ausfallMotiv } from "../abwesenheit/regeln.js";
import { namensSchluessel } from "../../lib/format.js"; import { antragGehoertZu } from "../verwaltung/antragZuordnung.js"; import { schalterAn } from "../../data/backendFlag.js"; import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js"; import { feiertageFuerJahr } from "../../lib/lohn.js";
// 13.11.2026 · HOTFIX B5 — règle du propriétaire (11.11) : « l'app ne réduit rien ». Clé `lohn:urlaub_kuerzung_ausblenden` :
// AUS (défaut) = la réduction au prorata ② s'affiche comme avant ; AN = le Lohn-Monat ne la montre plus. Rien n'est écrit.
export const URLAUB_KUERZUNG_AUSBLENDEN_SCHALTER = "lohn:urlaub_kuerzung_ausblenden";
export function urlaubKuerzungAusgeblendet() { try { return schalterAn(URLAUB_KUERZUNG_AUSBLENDEN_SCHALTER) === true; } catch { return false; } }

/** Gehört die Abwesenheit `a` zu dieser Person ? Die maId zuerst, der Name nur wo eine fehlt (dieselbe Regel wie verwaltung/antragZuordnung.js). */ const seine = (a, name, maId) => antragGehoertZu(a, { id: maId || null, name }); const TAG_MS = 86400000; let ketteSd = null; /** B4 : reicht die Stammdaten (Feiertage) an krankAbSiebterWoche, ohne dessen Aufruf umzuschreiben (Wortlaut-Garde qcm-los-b1). */ export function mitKrankKetteSd(sd, fn) { ketteSd = sd || null; try { return fn(); } finally { ketteSd = null; } } export const KRANK_KETTE_FEIERTAG_SCHALTER = "lohn:krank_kette_feiertag_1117"; export function krankKetteFrei(sd, jahr) { if (!sd || !jahr || !lohnEntscheidAn(KRANK_KETTE_FEIERTAG_SCHALTER)) return null; const eigene = (sd.zuschlaege && sd.zuschlaege.feiertage) || [], tage = new Set(); for (const j of [jahr - 1, jahr, jahr + 1]) for (const f of feiertageFuerJahr(eigene, j, sd)) tage.add(String(f).slice(0, 10)); return (ms) => tage.has(new Date(ms).toISOString().slice(0, 10)); }   // B4 : Feiertage (Vorjahr bis Folgejahr) als Prüfung frei(ms) — null, wenn der Schalter AUS ist oder sd fehlt
const tagMs = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").slice(0, 10)); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN; };
const isoVon = (ms) => new Date(ms).toISOString().slice(0, 10);
const R2 = (x) => Math.round(x * 100) / 100;

/** Le week-end seul entre deux arrêts ne coupe pas la maladie : le lendemain
 *  de `bis` est-il, en sautant samedi et dimanche, au plus `von` ? */
function schliesstAn(bisMs, vonMs, frei = null) {   // B4 (17.11.2026) : `frei(ms)` — unter lohn:krank_kette_feiertag_1117 schneidet auch ein Feiertag die Kette nicht
  let n = bisMs + TAG_MS;
  while (([0, 6].includes(new Date(n).getUTCDay()) || (frei && frei(n))) && n < vonMs) n += TAG_MS;
  return vonMs <= n;
}

/** Les chaînes de maladie d'UNE personne : [{ von, bis, tage }] (calendaires). */
export function krankKetten(antraege = [], name, frei = null, maId = null) {
  const st = (antraege || [])
    .filter((a) => a && a.typ === "krank" && abwesenheitInKraft(a) && seine(a, name, maId))
    .map((a) => ({ v: tagMs(a.von), b: tagMs(a.bis || a.von) }))
    .filter((x) => Number.isFinite(x.v) && Number.isFinite(x.b) && x.b >= x.v)
    .sort((x, y) => x.v - y.v);
  const out = [];
  for (const x of st) {
    const l = out[out.length - 1];
    if (l && (x.v <= l.b || schliesstAn(l.b, x.v, frei))) l.b = Math.max(l.b, x.b);
    else out.push({ v: x.v, b: x.b });
  }
  return out.map((k) => ({ von: isoVon(k.v), bis: isoVon(k.b), tage: Math.round((k.b - k.v) / TAG_MS) + 1 }));
}

/** ① L'alerte de la Paie : qui entre (ou est) dans sa 7e semaine de maladie
 *  pendant `monat` (« AAAA-MM »), au plus tard `heute`. */
export function krankAbSiebterWoche({ antraege = [], monat, heute, sd = ketteSd } = {}) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(monat || "")), frei = m ? krankKetteFrei(sd, +m[1]) : null;
  const hMs = tagMs(heute);
  if (!m || !Number.isFinite(hMs)) return [];
  const anfang = Date.UTC(+m[1], +m[2] - 1, 1), ende = Math.min(Date.UTC(+m[1], +m[2], 0), hMs);
  const namen = new Map();
  for (const a of antraege || []) if (a && a.typ === "krank" && a.name) { const k = namensSchluessel(a.name), n = namen.get(k) || { name: a.name, ids: new Set() }, id = a.maId || a.mitarbeiterId; n.name = a.name; if (id) n.ids.add(id); namen.set(k, n); }
  const out = [];
  for (const { name, maId } of [...namen.values()].flatMap((n) => (n.ids.size > 1 ? [...n.ids].map((maId) => ({ name: n.name, maId })) : [{ name: n.name, maId: null }]))) {   // zwei Personen mit demselben Namen : zwei Ketten
    for (const k of krankKetten(antraege, name, frei, maId)) {
      const ab = tagMs(k.von) + 42 * TAG_MS;              // premier jour de la 7e semaine
      if (ab > tagMs(k.bis) || ab > ende || tagMs(k.bis) < anfang) continue;
      out.push({ name, ...(maId ? { maId } : {}), seit: k.von, bis: k.bis, siebteWocheAb: isoVon(ab), tage: k.tage });
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

const werktage = (vMs, bMs) => { let n = 0; for (let d = vMs; d <= bMs; d += TAG_MS) if (![0, 6].includes(new Date(d).getUTCDay())) n++; return n; };

/** ② La part du droit annuel qui tombe pour l'absence non payée de `jahr`.
 *  `{ tage, werktageJahr, kuerzung, anspruch, anspruchNachher }` ; `kuerzung` = 0 sans
 *  absence non payée ou sans droit connu. */
export function urlaubKuerzungUnbezahlt({ antraege = [], name, maId = null, jahr, anspruch } = {}) {
  const j = +jahr;
  if (!Number.isInteger(j)) return { tage: 0, werktageJahr: 0, kuerzung: 0, anspruch: anspruch ?? null, anspruchNachher: anspruch ?? null };
  const jv = Date.UTC(j, 0, 1), jb = Date.UTC(j, 11, 31);
  const wj = werktage(jv, jb);
  const gesehen = new Set();
  for (const a of antraege || []) {
    if (!a || !abwesenheitInKraft(a) || !urlaubUnbezahlt(a) || ausfallMotiv(a) || !seine(a, name, maId)) continue;
    const v = Math.max(tagMs(a.von), jv), b = Math.min(tagMs(a.bis || a.von), jb);
    if (!Number.isFinite(v) || !Number.isFinite(b)) continue;
    for (let d = v; d <= b; d += TAG_MS) if (![0, 6].includes(new Date(d).getUTCDay())) gesehen.add(d);
  }
  const tage = gesehen.size;
  const A = Number.isFinite(+anspruch) && anspruch !== null && anspruch !== "" ? +anspruch : null;
  const kuerzung = A == null || !tage ? 0 : R2(A * tage / wj);
  return { tage, werktageJahr: wj, kuerzung, anspruch: A, anspruchNachher: A == null ? null : R2(A - kuerzung) };
}
