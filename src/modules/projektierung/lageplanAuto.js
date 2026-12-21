// ============================================================
//  PROJEKTIERUNG · LA POSE AUTOMATIQUE SUR LE LAGEPLAN (calcul pur)
//
//  Ordre du propriétaire (16.11.2026) : « … puis faire une Projektierung et
//  placer les Handschalter sur le Lageplan. » Et la feuille de la maison :
//  un poste avec HFE (« ZFS ») à chaque Beginn der AS, la Zentrale (« ZP »)
//  au milieu près des Versicherten, les Warngeber.
//
//  Entrée : le résultat de handschalterPlan() (les km viennent de là, rien
//  n'est recalculé ici) et le dessin (lageplan.js : points de référence).
//
//  AVEC CALAGE (deux points « km connu ») : chaque objet au km exact ; s'il
//  tombe hors de l'image — le cas courant, l'AS dépasse le plan de gare — il
//  est posé au bord, là où la voie sort, avec une flèche et son km.
//  SANS CALAGE : RIEN N'EST POSÉ, et un Hinweis dit de caler d'abord. Jusqu'au
//  17.11.2026 une pose « schématique » alignait les postes aux deux bords, la
//  Zentrale et les Warngeber en rangée au milieu de l'image. Le propriétaire,
//  devant cette rangée de 14 Warngeber posée en travers d'un plan dont la voie
//  monte : « c'est quoi ça ? ». Des symboles à des places inventées se lisent
//  comme des places réelles ; sans calage, l'app ne sait pas où est la voie.
//  Tout ce qui sort d'ici est `auto: true`.
//
//  Warngeber et Zentrale : avec calage, la couche calculée de lageplan.js les
//  dessine déjà (limites et milieu) ; ici ils ne sont posés que si leurs km
//  sont DONNÉS (Aufbauort der Zentrale saisi, km de Warngeber du plan).
// ============================================================
import { OBJEKT_ART, autoObjekteErsetzen, eichung, einheit as einheitVon, freieObjekte, linieKappen } from "./lageplan.js";
import { HS_KUERZEL } from "./handschalter.js";

const endlich = (z) => typeof z === "number" && Number.isFinite(z);
const kmWort = (km) => km.toFixed(3).replace(".", ",");
/** Écart latéral, en unités du dessin (négatif = sous la voie : la couche calculée occupe le dessus). */
// Avec les images de la maison (17.11.2026) le poste est haut de 2,5 unités : le Handschalter s'en écarte
// assez pour que l'étiquette du poste tienne entre les deux, quel que soit le côté où la voie les met.
export const AUTO_SEITLICH = Object.freeze({ posten_hfe: -2.6, handschalter: -6.4, einschaltpunkt: 0, warnbereich_grenze: 0, warngeber: 4.4, zentrale: 4.4 });

/**
 * Les objets automatiques d'UNE feuille.
 * @param {object} hs         résultat de handschalterPlan()
 * @param {object} zeichnung  le dessin (referenzen)
 * @param {{breite:number,hoehe:number}} bild
 * @param {{blatt?:number, referenzen?:Array}} [opt]  `referenzen` : un calage propre à la voie, s'il en faut un
 * @returns {{objekte:Array, hinweise:Array, schematisch:boolean}}
 */
export function autoObjekte(hs, zeichnung, bild, opt = {}) {
  const hinweise = [];
  if (!bild || !endlich(bild.breite) || !endlich(bild.hoehe) || bild.breite <= 0 || bild.hoehe <= 0) return { objekte: [], hinweise: [{ code: "auto_bild_fehlt" }], schematisch: false };
  const blatt = opt.blatt ?? 0;
  // Un point par itinéraire (weichen.js) ; un itinéraire couvert par le point de la voie n'a pas le sien.
  const zeilen = (hs && Array.isArray(hs.zeilen) ? hs.zeilen : []).filter((z) => z.blatt === blatt && !z.gemeinsam);
  const info = (hs && Array.isArray(hs.blaetter) ? hs.blaetter : []).find((b) => b.blatt === blatt) || null;
  if (!zeilen.length) return { objekte: [], hinweise: [{ code: "auto_nichts_zu_zeichnen", blatt }], schematisch: false };
  const e = einheitVon(bild);
  const referenzen = Array.isArray(opt.referenzen) ? opt.referenzen : (zeichnung && Array.isArray(zeichnung.referenzen) ? zeichnung.referenzen : []);
  const eich = eichung(referenzen, bild);
  const objekte = [];

  // ── SANS CALAGE : rien. Où est la voie sur l'image, l'app ne le sait pas ──
  if (eich.fehler) return { objekte: [], hinweise: [{ code: "auto_eichung_fehlt", grund: eich.fehler }], schematisch: false };

  // ── AVEC CALAGE : au km exact, ou au bord avec flèche et km ──
  const klemmen = (p) => ({ x: Math.min(bild.breite - 2.4 * e, Math.max(2.4 * e, p.x)), y: Math.min(bild.hoehe - 1.8 * e, Math.max(1.8 * e, p.y)) });
  /** `vonKm` : d'où l'on remonte la voie pour trouver l'endroit où elle sort de l'image. */
  function setzen(id, art, km, vonKm, mehr) {
    const abstand = AUTO_SEITLICH[art] * e;
    const p = eich.kmZuPunkt(km);
    const basis = { id, art, auto: true, km, ...mehr };
    if (p.imBild) {
      const n = eich.normaleBei(km);
      objekte.push({ ...basis, anker: { x: p.x, y: p.y }, ...klemmen({ x: p.x + n.nx * abstand, y: p.y + n.ny * abstand }), ausserhalb: false, extrapoliert: p.extrapoliert });
      return;
    }
    const stuecke = vonKm === km ? [] : linieKappen(eich.pfad(vonKm, km), bild);
    const letztes = stuecke[stuecke.length - 1];
    if (!letztes || !letztes.endeGekappt) { hinweise.push({ code: "auto_objekt_nicht_im_bild", id, km }); return; }
    const pkt = letztes.punkte;
    const aus = pkt[pkt.length - 1];
    const vor = pkt[pkt.length - 2];
    const n = eich.normaleBei(aus.km);
    objekte.push({
      ...basis, anker: { x: aus.x, y: aus.y }, ...klemmen({ x: aus.x + n.nx * abstand, y: aus.y + n.ny * abstand }),
      ausserhalb: true, pfeil: { winkel: Math.atan2(aus.y - vor.y, aus.x - vor.x) }, randKm: aus.km,
      ausserhalbM: Math.round(Math.abs(km - aus.km) * 100) * 10, extrapoliert: aus.km < eich.kmVon || aus.km > eich.kmBis,
    });
    hinweise.push({ code: "auto_objekt_am_bildrand", id, km });
  }

  const mitte = info ? (info.kmKlein + info.kmGross) / 2 : zeilen[0].grenzeKm;
  for (const z of zeilen) {
    setzen(`wb_${blatt}_${z.seite}`, OBJEKT_ART.WARNBEREICH_GRENZE, z.grenzeKm, mitte, { seite: z.seite, etikett: `km ${kmWort(z.grenzeKm)}` });
    setzen(`ep_${z.id}`, OBJEKT_ART.EINSCHALTPUNKT, z.einschaltKm, z.grenzeKm, { seite: z.seite, richtung: z.richtung, etikett: `km ${kmWort(z.einschaltKm)}` });
    if (!endlich(z.einschaltKm)) continue;
    for (const o of punktObjekte(z)) setzen(o.id, o.art, z.einschaltKm, z.grenzeKm, o.mehr);
  }
  if (info && !info.zentraleAngenommen) setzen(`zentrale_${blatt}`, OBJEKT_ART.ZENTRALE, info.zentraleKm, mitte, { kuerzel: HS_KUERZEL.zentrale, etikett: `${HS_KUERZEL.zentrale} km ${kmWort(info.zentraleKm)}` });
  if (info && info.warngeberKm && info.warngeberKm.length) info.warngeberKm.forEach((km, i) => setzen(`wg_${blatt}_${i + 1}`, OBJEKT_ART.WARNGEBER, km, mitte, { kuerzel: HS_KUERZEL.warngeber, etikett: `${HS_KUERZEL.warngeber} km ${kmWort(km)}` }));
  else if (info && info.warngeber && info.warngeber.gesamt > 2) hinweise.push({ code: "auto_warngeber_km_fehlen", blatt, gesamt: info.warngeber.gesamt });
  if (objekte.some((o) => o.extrapoliert)) hinweise.push({ code: "auto_extrapoliert" });
  return { objekte, hinweise, schematisch: false };
}

/** Les objets d'UN point d'enclenchement : poste ZFS + Handschalter (HFE), ou le point TD. */
function punktObjekte(z) {
  const km = endlich(z.einschaltKm) ? ` km ${kmWort(z.einschaltKm)}` : "";
  const marke = z.vonNach || z.fahrwegName || "";
  const basis = { seite: z.seite, richtung: z.richtung, vonNach: z.vonNach ?? null, fahrweg: z.fahrweg ?? null };
  if (z.einschaltung === "technisch") {
    return [{ id: `td_${z.id}`, art: OBJEKT_ART.EINSCHALTPUNKT, mehr: { ...basis, kuerzel: HS_KUERZEL.detektion, etikett: `${HS_KUERZEL.detektion} ${marke}${km}`.replace(/\s+/g, " ") } }];
  }
  return [
    { id: `posten_${z.id}`, art: OBJEKT_ART.POSTEN_HFE, mehr: { ...basis, kuerzel: HS_KUERZEL.posten, etikett: `${HS_KUERZEL.posten} ${marke}${km}`.replace(/\s+/g, " ") } },
    { id: `hs_${z.id}`, art: OBJEKT_ART.HANDSCHALTER, mehr: { ...basis, kuerzel: HS_KUERZEL.handschalter, etikett: z.etikett } },
  ];
}

/**
 * Le bouton « automatisch einzeichnen » : régénère les objets `auto` de la
 * feuille dans le dessin, sans toucher aux objets manuels ni aux objets
 * automatiques d'une AUTRE feuille… qui n'existent pas : un dessin = une feuille.
 * Un objet auto déplacé à la main garde son écart (autoObjekteErsetzen).
 * @returns {{zeichnung:object, gesetzt:number, schematisch:boolean, hinweise:Array}} — `zeichnung` inchangé si rien n'est posé
 */
export function automatischEinzeichnen(zeichnung, hs, bild, opt = {}) {
  const r = autoObjekte(hs, zeichnung, bild, opt);
  if (!r.objekte.length) {
    // Les symboles d'une ancienne pose schématique (avant le 17.11.2026) ne restent pas : leurs places étaient inventées.
    const alt = freieObjekte(zeichnung);
    const bleibt = alt.filter((o) => !(o.auto === true && o.schematisch === true));
    if (bleibt.length === alt.length) return { zeichnung, gesetzt: 0, schematisch: false, hinweise: r.hinweise };
    return { zeichnung: { ...zeichnung, objekte: bleibt }, gesetzt: 0, schematisch: false, hinweise: [...r.hinweise, { code: "auto_schematisch_entfernt", anzahl: alt.length - bleibt.length }] };
  }
  const neu = autoObjekteErsetzen(zeichnung, r.objekte);
  if (neu.fehler) return { zeichnung, gesetzt: 0, schematisch: r.schematisch, hinweise: [...r.hinweise, { code: neu.fehler }] };
  return { zeichnung: neu, gesetzt: freieObjekte(neu).filter((o) => o.auto).length, schematisch: r.schematisch, hinweise: r.hinweise };
}
