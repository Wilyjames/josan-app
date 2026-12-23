// ============================================================
//  07.10.2026 · Wortlaut 374 et 375 — CE QUI MANQUE À UNE SCHICHT.
//
//  « L orsque un baustelle n est pas completement remplie..genre on a mis une
//  fonction sans nom ou il ya des details qui manquent , il doit avoir une
//  couleur forte qui caracterise et localise ces chantiers la a premiere vue
//  d oeil..peut etre rouge foncé » (374), et la réponse du lendemain à la
//  question des champs obligatoires : « toutes les infos » (375).
//
//  UNE SCHICHT est une case d'un Kasten : un jour planifié (`tagGeplant`).
//  Elle est COMPLÈTE quand elle porte tout ce que le Kasten sait demander :
//    · le nom de la Baustelle, l'Uhrzeit au format « 06:00-14:00 » ;
//    · le Kunde, l'A-Nummer, l'Ansprechpartner, le Treffpunkt ;
//    · au moins une personne ; sur chaque ligne de personnel, une Funktion ET
//      le nom de l'homme qui part (« abgerechnet als », sinon « gemeldet
//      als », Wortlaut 376) ;
//    · le matériel du jour, ou la marque « Kein Material nötig » ;
//    · l'Anfahrt : au moins une personne « mit Auto », ou la marque « Ohne
//      Fahrzeug ».
//  Cocher l'une des deux marques EST l'information. Le vide n'en est jamais
//  une : un Kasten qui n'a rien dit du matériel reste rouge.
//
//  Le rendu est une LISTE NOMMÉE (code + libellé + où le trouver), jamais un
//  booléen : l'écran doit dire ce qui manque, à sa place, et pas seulement
//  que quelque chose manque.
// ============================================================
import { clean, isX, splitUhrzeit } from "./format.js";
import { tagGeplant, markenVon, tagNurMitPersonen } from "./tagMarken.js";
import { sollAbgleich } from "./sollBesetzung.js";
import { istStorniert } from "./istStorniert.js";

/** Les manques, dans l'ordre où l'œil les cherche dans le Kasten. Les
 *  libellés sont des clés que `tt()` traduit. */
export const LUECKE = Object.freeze({
  NAME: { code: "name", text: "Name der Baustelle" },
  UHRZEIT: { code: "uhrzeit", text: "Uhrzeit" },
  UHRZEIT_FORMAT: { code: "uhrzeit_format", text: "Uhrzeit im Format 06:00-14:00" },
  KUNDE: { code: "kunde", text: "Kunde" },
  ANR: { code: "anr", text: "A-Nummer" },
  ANSPRECHPARTNER: { code: "ap", text: "Ansprechpartner" },
  TREFFPUNKT: { code: "tp", text: "Treffpunkt" },
  PERSONAL: { code: "personal", text: "Personal" },
  NAME_ZUR_FUNKTION: { code: "name_zur_funktion", text: "Name zur Funktion" },
  FUNKTION_ZUM_NAMEN: { code: "funktion_zum_namen", text: "Funktion zum Namen" },
  MATERIAL: { code: "material", text: "Material (oder „Kein Material nötig“)" },
  FAHRZEUG: { code: "fahrzeug", text: "Fahrzeug (oder „Ohne Fahrzeug“)" },
  // Concept §8.1 : une fonction de la Sollbesetzung qui manque ce jour-là.
  SOLL: { code: "soll", text: "Sollbesetzung" },
});

const effektiverName = (pd) => clean(pd && pd.abgerechnet) || clean(pd && pd.gemeldet);

/**
 * Ce qui manque à la Schicht (bloc `b`, jour `d`).
 * @returns {Array<{code:string,text:string,pi?:number,funktion?:string,name?:string}>}
 *   vide quand la Schicht est complète, ou quand le jour n'est pas planifié
 *   (un jour libre n'a rien à compléter).
 */
export function schichtLuecken(b, d) {
  const out = [];
  if (!b || !Array.isArray(b.days)) return out;
  const D = b.days[d];
  // HOTFIX 1119 : sous AN, le jour qui ne porte que des personnes est une Schicht montrée — donc incomplète (« Uhrzeit » manque…).
  if (!tagGeplant(D) && !tagNurMitPersonen(b, d)) return out;
  if (istStorniert(D && D.status)) return out;   // A1 23.12 : une Schicht annulée n'a rien à compléter
  const titel = clean((b.titles || [])[d]) || clean((b.titles || []).find(Boolean));
  if (!titel) out.push({ ...LUECKE.NAME });
  const uz = clean(D.uhrzeit);
  if (!uz) out.push({ ...LUECKE.UHRZEIT });
  else if (!splitUhrzeit(uz)[0] || splitUhrzeit(uz).some((t) => { const [h, m] = t.split(":").map(Number); return h > 24 || m > 59 || (h === 24 && m > 0); })) out.push({ ...LUECKE.UHRZEIT_FORMAT });   // audit 11.11 (mod-lib M4) : « 25:00-99:99 » n'est pas une heure
  if (!clean(D.kunde)) out.push({ ...LUECKE.KUNDE });
  if (!clean(D.anr)) out.push({ ...LUECKE.ANR });
  if (!clean(D.ap)) out.push({ ...LUECKE.ANSPRECHPARTNER });
  if (!clean(D.tp)) out.push({ ...LUECKE.TREFFPUNKT });

  let personen = 0;
  let mitAuto = false;
  (b.pers || []).forEach((p, pi) => {
    const pd = p && p.perDay && p.perDay[d];
    if (!pd) return;
    const fn = clean(pd.funktion);
    const nm = effektiverName(pd);
    if (nm) personen++;
    if (nm && isX(pd.auto)) mitAuto = true;
    if (fn && !nm) out.push({ ...LUECKE.NAME_ZUR_FUNKTION, pi, funktion: fn });
    if (nm && !fn) out.push({ ...LUECKE.FUNKTION_ZUM_NAMEN, pi, name: nm });
  });
  if (!personen) out.push({ ...LUECKE.PERSONAL });
  for (const m of sollAbgleich(b, d)) out.push({ ...LUECKE.SOLL, funktion: m.funktion, fehlt: m.fehlt });

  const marken = markenVon(D);
  const material = (b.mat || []).some((m) => m && Number(m.tag) === Number(d) && clean(m.name));
  if (!material && !marken.ohneMaterial) out.push({ ...LUECKE.MATERIAL });
  if (!mitAuto && !marken.ohneFahrzeug) out.push({ ...LUECKE.FAHRZEUG });
  return out;
}

/** Toutes les Schichten incomplètes de la semaine, dans l'ordre des lignes
 *  puis des jours : `[{ bi, d, luecken }]`. */
export function wocheLuecken(week) {
  const out = [];
  ((week && week.blocks) || []).forEach((b, bi) => {
    for (let d = 0; d < 7; d++) {
      const luecken = schichtLuecken(b, d);
      if (luecken.length) out.push({ bi, d, luecken });
    }
  });
  return out;
}

/** Le texte court d'un manque, pour une liste : « SIPO · Name fehlt ». */
export function lueckeKurz(l, tt = (x) => x) {
  if (l.code === LUECKE.NAME_ZUR_FUNKTION.code) return `${l.funktion} · ${tt("Name fehlt")}`;
  if (l.code === LUECKE.FUNKTION_ZUM_NAMEN.code) return `${l.name} · ${tt("Funktion fehlt")}`;
  if (l.code === LUECKE.SOLL.code) return `${l.funktion} · ${l.fehlt} × ${tt("laut Sollbesetzung fehlt")}`;
  return tt(l.text);
}
