// ============================================================
//  A6 (24.12.2026) — KRANK UND SCHICHT AM SELBEN TAG: EINE ANTWORT, EIN LOHN.
//  Hier la journée Krank était payée EN PLUS des heures de la Schicht, jusqu'à ce que quelqu'un corrige l'Antrag ou le constat. Décision COORD4 du 24.12 (proposition
//  d'A2-TERRAIN) : au constat, l'app demande ce qui est vrai. La réponse vit sur le constat de la Schicht (`tagAntwort`, mots neutres : d'autres écrans lisent cet objet) :
//   · « gearbeitet »      : la Schicht est payée, Krank ne compte pas ce jour-là ;
//   · « frueher_weg »     : partie malade pendant la Schicht : les heures faites sont payées comme travail, le RESTE de la Schicht prévue comme Krank (décision COORD4, 24.12) ;
//                           ensemble les heures qu'aurait données le jour fait en entier, minimum du jour compris (lohn/krankTagBoden1224.js). Vaut seulement avec une Ist-Zeit freigegeben : sans elle, la paie compterait la Schicht entière ;
//   · pas travaillé       : le constat « nicht durchgeführt », comme toujours : Krank est payé, la Schicht non.
//  Sans réponse (décision COORD4, 24.12 : une journée n'est jamais payée deux fois) : la Schicht que la paie compte est payée, Krank ne compte pas ce jour-là, et le Prüfassistent garde son
//  alerte, qui empêche de clore le mois. Pareil quand « krank gegangen » attend son Ist-Zeit : la Schicht entière compte. La Krankmeldung n'est jamais réécrite.
//  Schalter lohn:krank_tag_antwort_1224 (read_from = "an") ; AUS = la paie d'aujourd'hui. Fiche : docs/schalter/lohn-krank-tag-antwort-1224.md
// ============================================================
import { lohnEntscheidAn } from "./lohnEntscheide1111.js";
import { durchfuehrungEintrag, durchfuehrungTag } from "./woche.js";
import { istEinsatz, konstatOffen, statusWirkung } from "./lohn.js";
import { dayDate, isoDay } from "./dates.js";
import { gleicherName, namensSchluessel } from "./format.js";

export const KRANK_TAG_SCHALTER = "lohn:krank_tag_antwort_1224";
export const krankTagAn = () => lohnEntscheidAn(KRANK_TAG_SCHALTER);
export const TAG_ANTWORTEN = Object.freeze(["gearbeitet", "frueher_weg"]);

/** La paie compte-t-elle l'heure réelle de cette Schicht ? (Ist freigegeben, ou décompte du Lohn-Manager : la question de la paie elle-même) */
export const istGiltFuerLohn = (e, ist, tag) => istEinsatz(e, ist, tag).ist === true;

/** UN JOUR (relecture Z4) : `schichten` = les Schichten PAYÉES de ce jour, [{ antwort, istGilt, minuten }]. `weg` : Krank ne compte pas ce jour-là.
 *  `offen` : personne n'a encore répondu. `wartet` : une Schicht « krank gegangen » n'a pas encore son heure réelle, la paie la compte entière. Les deux : Krank ne compte pas, l'alerte reste.
 *  `null` : les Schichten répondues donnent 0 minute à la paie (décompte à 0) : Krank reste, sinon il ne resterait rien. */
export function krankTagUrteil(schichten = []) {
  const mit = schichten.filter((x) => TAG_ANTWORTEN.includes(x.antwort)), da = schichten.some((x) => x.minuten > 0); if (!mit.length) return da ? { weg: true, offen: true } : { weg: false };
  if (!da) return { weg: false, null: true };
  return mit.some((x) => x.antwort === "frueher_weg" && !x.istGilt) ? { weg: true, wartet: true } : { weg: true };
}
/** Ce que la paie sait d'une Schicht, pour `krankTagUrteil`. `geplant` : les minutes nettes prévues. */
export const krankTagSchicht = (e, antwort, ist, tag) => { const g = istEinsatz(e, ist, tag); return { e, antwort, istGilt: g.ist === true, minuten: +(g.e && g.e.net) || 0, geplant: +(e && e.net) || 0 }; };

/** LE RESTE EN KRANK, en minutes, d'un jour jugé `weg` : ce qui manque des Schichten « krank gegangen » jusqu'à leur plan, plus `ausgefallen` = les minutes prévues des
 *  autres Schichten du jour constatées « nicht durchgeführt, krank ». Le minimum du jour s'y ajoute à part (krankTagVoll) ; une Schicht dépassée (Ist plus long) ne donne rien. */
export const krankTagRest = (schichten = [], ausgefallen = 0) => schichten.reduce((n, x) => n + (x.antwort === "frueher_weg" && x.istGilt ? Math.max(0, x.geplant - x.minuten) : 0), 0) + Math.max(0, ausgefallen);
/** Le jour comme s'il avait été fait en entier : [{ e, netMin }]. `ausgefallen` : les autres Schichten du jour « nicht durchgeführt, krank ». */
export const krankTagVoll = (schichten = [], ausgefallen = []) => [...schichten.map((x) => ({ e: x.e, netMin: x.antwort === "frueher_weg" ? Math.max(x.geplant, x.minuten) : x.minuten })), ...ausgefallen.map((e) => ({ e, netMin: +e.net || 0 }))];
export const summeNet = (l) => l.reduce((n, e) => n + (+e.net || 0), 0);
/** Une Nachtschicht finit le lendemain de son jour. */
export const ueberMitternacht = (e) => !!(e && e.von && e.bis) && String(e.bis).padStart(5, "0") <= String(e.von).padStart(5, "0");
export const krankAusgefallen = (r) => !!r && r.st === "nicht_durchgefuehrt" && r.grundId === "krank";
/** Cette ligne de paie (`minuten` : ce que la paie en compte) est-elle d'un jour dont un reste est payé en Krank ? Alors l'Aufstockung auf 8 h ne s'ajoute pas (elle paierait le même reste une seconde fois). */
export function krankRestZeile(e, minuten, istGilt = true) {
  if (!e || !e.weekTag || !krankTagAn()) return false;
  const r = durchfuehrungEintrag(e.weekTag, e.name, e.block, e.tag, e.pi); if (!r || r.st !== "durchgefuehrt") return false;
  return r.tagAntwort === "frueher_weg" ? istGilt === true && (+e.net || 0) > (+minuten || 0) : r.tagAntwort === "gearbeitet" && durchfuehrungTag(e.weekTag, e.name, e.tag).some(krankAusgefallen);
}

/** Pour qui juge les conflits plan × absence : cette Schicht porte-t-elle « a travaillé » ou « parti malade » ? `state` : state:durchfuehrung relu à l'instant. */
export const krankTagBeantwortet = (state, weekTag) => (e) => { const r = (((state || {})[`${weekTag}_${namensSchluessel(e.name)}`] || {}).schichten || {})[`b${e.block}:t${e.tag}:p${e.pi}`]; return !!r && r.st === "durchgefuehrt" && TAG_ANTWORTEN.includes(r.tagAntwort); };

/** Les jours du mois où cette personne a une Schicht payée malgré un Krank, réponse donnée ou non : Map jour → { frage : la réponse (ou l'Ist-Zeit) manque encore, min : le reste jusqu'au plan (0 : aucun), voll : le jour fait en entier, nacht : parti pendant une Nachtschicht }. `istFuer(e)` : la case Ist de la Schicht.
 *  Une Schicht que la paie ne paie pas (pas confirmée, storniert) ne retire jamais le jour Krank : il ne resterait rien. */
export function krankTageGearbeitet({ einsaetze = [], name, monat = "", heute = "", istFuer = null } = {}) {
  const jeTag = new Map(), ausgefallen = new Map(); if (!krankTagAn()) return new Map();
  for (const e of einsaetze || []) {
    if (!e || !gleicherName(e.name, name)) continue;
    const r = durchfuehrungEintrag(e.weekTag, e.name, e.block, e.tag, e.pi);
    if (krankAusgefallen(r) && (statusWirkung(e.status) || {}).lohn) { const t = e.date instanceof Date ? e.date : dayDate(e.monday, e.tag); if (t && !isNaN(t)) ausgefallen.set(isoDay(t), [...(ausgefallen.get(isoDay(t)) || []), e]); continue; }
    if (e.lohnZaehltNicht || !(e.wirk || statusWirkung(e.status) || {}).lohn) continue;
    if (r && r.st === "nicht_durchgefuehrt") continue;
    const d = e.date instanceof Date ? e.date : dayDate(e.monday, e.tag); if (!d || isNaN(d)) continue;
    const iso = isoDay(d), ist = istFuer ? istFuer(e) : null;
    if ((monat && iso.slice(0, 7) !== monat) || (heute && iso > heute) || konstatOffen(e, ist, d)) continue;
    if (!jeTag.has(iso)) jeTag.set(iso, []);
    jeTag.get(iso).push(krankTagSchicht(e, (r && r.st === "durchgefuehrt" && r.tagAntwort) || "", ist, iso));
  }
  return new Map([...jeTag].filter(([, l]) => krankTagUrteil(l).weg).map(([iso, l]) => { const u = krankTagUrteil(l), aus = u.offen ? [] : ausgefallen.get(iso) || []; return [iso, { frage: !!(u.offen || u.wartet), min: krankTagRest(l, summeNet(aus)), voll: krankTagVoll(l, aus), nacht: l.some((x) => x.antwort === "frueher_weg" && ueberMitternacht(x.e)) }]; }));
}
