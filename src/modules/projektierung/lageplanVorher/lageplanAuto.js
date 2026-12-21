// GELÉ (17.11.2026) · le Lageplan d'AVANT la clé projektierung:lageplan_haus_1117 : copie mot pour mot de lageplanAuto.js @ 789f4219fb
// (seuls les chemins d'import changent). NE RIEN CORRIGER ICI : ce dossier part quand la clé reste allumée.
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
//  SANS CALAGE : pose SCHÉMATIQUE comme sur la feuille de la maison — poste
//  de gauche au bord gauche, poste de droite au bord droit, à hauteur de la
//  voie si un point de référence la donne, sinon à mi-hauteur ; un Hinweis
//  dit de caler. Tout ce qui sort d'ici est `auto: true`.
//
//  Warngeber et Zentrale : avec calage, la couche calculée de lageplan.js les
//  dessine déjà (limites et milieu) ; ici ils ne sont posés que si leurs km
//  sont DONNÉS (Aufbauort der Zentrale saisi, km de Warngeber du plan).
// ============================================================
import { OBJEKT_ART, autoObjekteErsetzen, eichung, einheit as einheitVon, freieObjekte, linieKappen } from "./lageplan.js";
import { HS_KUERZEL } from "../handschalter.js";

const endlich = (z) => typeof z === "number" && Number.isFinite(z);
const kmWort = (km) => km.toFixed(3).replace(".", ",");
/** Écart latéral, en unités du dessin (négatif = sous la voie : la couche calculée occupe le dessus). */
export const AUTO_SEITLICH = Object.freeze({ posten_hfe: -2.6, handschalter: -4.8, einschaltpunkt: 0, warnbereich_grenze: 0, warngeber: 4.4, zentrale: 4.4 });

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
  const klemmen = (p) => ({ x: Math.min(bild.breite - 2.4 * e, Math.max(2.4 * e, p.x)), y: Math.min(bild.hoehe - 1.8 * e, Math.max(1.8 * e, p.y)) });
  const objekte = [];

  // ── SANS CALAGE : la pose schématique de la feuille de la maison ──
  if (eich.fehler) {
    const mitOrt = referenzen.filter((r) => r && endlich(r.x) && endlich(r.y));
    const y = mitOrt.length ? mitOrt.reduce((s, r) => s + r.y, 0) / mitOrt.length : bild.hoehe / 2;
    const schema = (id, art, x, dy, mehr) => objekte.push({ id, art, auto: true, schematisch: true, anker: { x, y }, ...klemmen({ x, y: y + dy * e }), ...mehr });
    const reihe = { links: 0, rechts: 0 };
    for (const z of zeilen) {
      const x = z.seite === "links" ? 2.4 * e : bild.breite - 2.4 * e;
      // Plusieurs itinéraires du même côté : l'un sous l'autre, comme sur la feuille de la maison.
      const dy = 6 * (reihe[z.seite]++);
      for (const o of punktObjekte(z)) schema(o.id, o.art, x, o.dy + dy, { km: z.einschaltKm, ...o.mehr });
    }
    if (info) {
      if (info.warngeber && endlich(info.warngeber.gesamt) && info.warngeber.gesamt > 2) hinweise.push({ code: "auto_warngeber_verteilt", blatt, gesamt: info.warngeber.gesamt, abstandM: info.warngeber.abstandM ?? null });
      schema(`zentrale_${blatt}`, OBJEKT_ART.ZENTRALE, bild.breite / 2, -4.4, { km: info.zentraleKm, kuerzel: HS_KUERZEL.zentrale, etikett: `${HS_KUERZEL.zentrale} km ${kmWort(info.zentraleKm)}`, angenommen: info.zentraleAngenommen });
      // Warngeber : le compte de la feuille (blatt.warngeber.gesamt), répartis à l'écart de la feuille autour de la Zentrale.
      const n = info.warngeber && endlich(info.warngeber.gesamt) && info.warngeber.gesamt > 0 ? Math.min(info.warngeber.gesamt, 60) : 2;
      const schritt = Math.min(2 * e, (bild.breite - 12 * e) / Math.max(1, n));
      for (let i = 0; i < n; i++) {
        const x = bild.breite / 2 + (i - (n - 1) / 2) * schritt;
        const seite = x < bild.breite / 2 ? "links" : "rechts";
        const id = n === 2 ? `wg_${blatt}_${i === 0 ? "links" : "rechts"}` : `wg_${blatt}_${i + 1}`;
        schema(id, OBJEKT_ART.WARNGEBER, n === 2 ? bild.breite / 2 + (i === 0 ? -4 : 4) * e : x, -2.2, { km: null, kuerzel: HS_KUERZEL.warngeber, etikett: n > 2 ? `${HS_KUERZEL.warngeber} ${i + 1}` : HS_KUERZEL.warngeber, seite });
      }
    }
    hinweise.push({ code: "auto_eichung_fehlt", grund: eich.fehler });
    return { objekte, hinweise, schematisch: true };
  }

  // ── AVEC CALAGE : au km exact, ou au bord avec flèche et km ──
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
    return [{ id: `td_${z.id}`, art: OBJEKT_ART.EINSCHALTPUNKT, dy: 2.6, mehr: { ...basis, kuerzel: HS_KUERZEL.detektion, etikett: `${HS_KUERZEL.detektion} ${marke}${km}`.replace(/\s+/g, " ") } }];
  }
  return [
    { id: `posten_${z.id}`, art: OBJEKT_ART.POSTEN_HFE, dy: 2.6, mehr: { ...basis, kuerzel: HS_KUERZEL.posten, etikett: `${HS_KUERZEL.posten} ${marke}${km}`.replace(/\s+/g, " ") } },
    { id: `hs_${z.id}`, art: OBJEKT_ART.HANDSCHALTER, dy: 4.8, mehr: { ...basis, kuerzel: HS_KUERZEL.handschalter, etikett: z.etikett } },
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
  if (!r.objekte.length) return { zeichnung, gesetzt: 0, schematisch: r.schematisch, hinweise: r.hinweise };
  const neu = autoObjekteErsetzen(zeichnung, r.objekte);
  if (neu.fehler) return { zeichnung, gesetzt: 0, schematisch: r.schematisch, hinweise: [...r.hinweise, { code: neu.fehler }] };
  return { zeichnung: neu, gesetzt: freieObjekte(neu).filter((o) => o.auto).length, schematisch: r.schematisch, hinweise: r.hinweise };
}
