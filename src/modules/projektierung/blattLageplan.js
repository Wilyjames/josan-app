// ============================================================
//  PROJEKTIERUNG · LE PLAN DE VOIES SUR LE PROJEKTIERUNGSBLATT
//
//  La feuille de la maison porte, dans sa zone de dessin, le plan de voies du
//  Sicherungsplan (la « Lageplanskizze », Anlage zu Abschnitt 1) avec les
//  postes (« ZFS ») et la Zentrale (« ZP ») posés dessus. Ce fichier donne au
//  module le même dessin, sans geste du planificateur :
//    · `lageplanAnlage()` (pur) : quelle page du plan lu est le plan de voies,
//      où il se trouve sur sa page (siplaLesen.js : `inhaltKasten`) et de
//      combien le tourner pour le lire droit (`inhaltDrehung`) ;
//    · `lageplanEinbetten()` : la page d'origine, découpée à ce cadre et
//      incrustée dans le PDF de la feuille (pdf-lib), jamais redessinée.
//    · `lageplanOrte()` (pur) : quand le planificateur a calé le plan dans la
//      fonction Lageplan (lageplan.js), ses symboles se posent sur la feuille
//      là où il les a mis, et non plus à des places schématiques.
//  Le PDF du Sicherungsplan n'est pas gardé : sans lui (dossier rouvert un
//  autre jour), la feuille garde son schéma seul, comme avant.
// ============================================================
import { OBJEKT_ART, OBJEKT_ID, freieObjekte, zeichnen } from "./lageplan.js";
import { ansichtFeld, bildZuSeite } from "./lageplanAnsicht.js";

const endlich = (z) => typeof z === "number" && Number.isFinite(z);
const kastenOk = (k) => Boolean(k) && [k.x0, k.y0, k.x1, k.y1].every(endlich) && k.x1 - k.x0 > 60 && k.y1 - k.y0 > 60;
const drehungVon = (winkel) => (((Math.round((winkel || 0) / 90) * 90) % 360) + 360) % 360;

/**
 * La page du plan de voies d'un Sicherungsplan lu.
 * @param {object} modell              siplaModell : `anlagen` [{ seite, zu, bilder, pfade, drehung, inhaltDrehung?, inhaltKasten? }]
 * @param {object} [zeichnung]         le dessin du planificateur pour cette feuille : sa page, s'il en a choisi une
 * @returns {{seite:number, drehung:number, inhaltDrehung:number, kasten:object|null}|null}
 */
export function lageplanAnlage(modell, zeichnung = null) {
  const anlagen = ((modell && modell.anlagen) || []).filter((a) => a && Number.isInteger(a.seite));
  // Le cadre des images du plan (un plan collé) est plus juste que celui de tout le dessin : il prime.
  const von = (a) => ({ seite: a.seite, drehung: drehungVon(a.drehung), inhaltDrehung: drehungVon(a.inhaltDrehung), kasten: kastenOk(a.bildKasten) ? a.bildKasten : kastenOk(a.inhaltKasten) ? a.inhaltKasten : null });
  // La page que le planificateur a choisie prime.
  if (zeichnung && Number.isInteger(zeichnung.seite)) {
    const a = anlagen.find((x) => x.seite === zeichnung.seite);
    return a ? von(a) : { seite: zeichnung.seite, drehung: 0, inhaltDrehung: 0, kasten: null };
  }
  // Sinon : l'annexe de l'Abschnitt 1 (« 1.3 Lage der Arbeitsstelle siehe bemaßte Skizze ») au plus grand dessin.
  const flaeche = (a) => (kastenOk(a.inhaltKasten) ? (a.inhaltKasten.x1 - a.inhaltKasten.x0) * (a.inhaltKasten.y1 - a.inhaltKasten.y0) : 0);
  const skizzen = anlagen.filter((a) => a.zu === "Abschnitt 1" && flaeche(a) > 0).sort((a, b) => flaeche(b) - flaeche(a) || a.seite - b.seite);
  return skizzen.length ? von(skizzen[0]) : null;
}

/** La taille du plan une fois droit, dans les unités de sa page. */
export function lageplanMass(anlage) {
  if (!anlage || !anlage.kasten) return null;
  const b = anlage.kasten.x1 - anlage.kasten.x0; const h = anlage.kasten.y1 - anlage.kasten.y0;
  const quer = drehungVon(anlage.drehung + anlage.inhaltDrehung) % 180 === 90;
  return quer ? { breite: h, hoehe: b } : { breite: b, hoehe: h };
}

/**
 * Le plan de voies incrusté dans `doc`, découpé à son cadre.
 * @param {object} pdfLib
 * @param {object} doc      le PDFDocument de la feuille
 * @param {{planBytes?:Uint8Array|ArrayBuffer|null, anlage?:object|null}} lageplan
 * @returns {Promise<{seite:object, drehung:number, breite:number, hoehe:number, nr:number}|null>}  null : pas de plan, la feuille garde son schéma
 */
export async function lageplanEinbetten(pdfLib, doc, lageplan) {
  const { planBytes, anlage } = lageplan || {};
  const bytes = planBytes instanceof ArrayBuffer ? new Uint8Array(planBytes) : ArrayBuffer.isView(planBytes) ? new Uint8Array(planBytes.buffer, planBytes.byteOffset, planBytes.byteLength) : null;
  if (!bytes || !bytes.length || !anlage || !anlage.kasten) return null;
  try {
    const quelle = await pdfLib.PDFDocument.load(bytes, { updateMetadata: false });
    if (anlage.seite < 1 || anlage.seite > quelle.getPageCount()) return null;
    const page = quelle.getPage(anlage.seite - 1);
    const box = page.getCropBox();
    if (drehungVon(page.getRotation().angle) !== 0) return null;      // une page elle-même tournée : son cadre n'est pas lu, le schéma reste
    const k = anlage.kasten;
    const rand = 4;
    const links = Math.max(box.x, box.x + k.x0 - rand); const rechts = Math.min(box.x + box.width, box.x + k.x1 + rand);
    const unten = Math.max(box.y, box.y + k.y0 - rand); const oben = Math.min(box.y + box.height, box.y + k.y1 + rand);
    if (rechts - links < 40 || oben - unten < 40) return null;
    const seite = await doc.embedPage(page, { left: links, bottom: unten, right: rechts, top: oben });
    const drehung = drehungVon(anlage.inhaltDrehung);
    const quer = drehung % 180 === 90;
    return {
      seite, drehung, breite: quer ? oben - unten : rechts - links, hoehe: quer ? rechts - links : oben - unten, nr: anlage.seite,
      // Où la découpe se trouve sur sa page (points de la page, y vers le haut) : pour y rapporter les points du dessin.
      feld: { links, unten, rechts, oben, seiteX: box.x, seiteY: box.y, seiteBreite: box.width, seiteHoehe: box.height },
    };
  } catch { return null; }
}

/** Le symbole de la feuille que porte chaque objet du dessin du planificateur. */
export const ORT_VON_OBJEKT = Object.freeze({
  zfs_links: OBJEKT_ID.BEGINN_LINKS, zfs_rechts: OBJEKT_ID.BEGINN_RECHTS,
  wg_links: OBJEKT_ID.WARNGEBER_LINKS, wg_rechts: OBJEKT_ID.WARNGEBER_RECHTS, zp: OBJEKT_ID.ZENTRALE,
});

/**
 * Les places des symboles de la feuille, prises au dessin du planificateur (fonction Lageplan).
 * Le dessin est saisi sur l'image de la page entière ; la feuille montre la découpe du plan, tournée
 * pour se lire droit : chaque point passe de l'un à l'autre. Un symbole hors de la découpe, ou un
 * dessin non calé, ne donne rien — la feuille garde alors sa place schématique pour ce symbole.
 * @param {object} blatt       une feuille de planen()
 * @param {object} zeichnung   le dessin de CETTE feuille (dossier.zeichnungen[i])
 * @param {{nr:number, drehung:number, feld:object}} lp  rendu par lageplanEinbetten()
 * @returns {Object<string,{x:number,y:number}>|null}  fractions 0..1 du plan tel que la feuille le montre
 */
export function lageplanOrte(blatt, zeichnung, lp) {
  if (!blatt || !zeichnung || typeof zeichnung !== "object" || !lp || !lp.feld) return null;
  if (!Number.isInteger(zeichnung.seite) || zeichnung.seite !== lp.nr) return null;
  const bild = zeichnung.bild;
  if (!bild || !endlich(bild.breite) || !endlich(bild.hoehe) || bild.breite <= 0 || bild.hoehe <= 0) return null;
  let r;
  try { r = zeichnen(blatt, zeichnung, bild); } catch { return null; }
  if (!r || r.fehler) return null;
  const orte = {};
  const frei = freieObjekte(r.zeichnung);
  const setzen = (ort, o) => {
    const p = o && o.sichtbar !== false ? bildPunktZuOrt(o, bild, lp, zeichnung.ansicht) : null;
    if (p) orte[ort] = p;
  };
  const posten = (o) => o.art === OBJEKT_ART.POSTEN_HFE || (o.art === OBJEKT_ART.EINSCHALTPUNKT && blatt.einschaltArt === "technisch");
  for (const [ort, id] of Object.entries(ORT_VON_OBJEKT)) {
    // Un symbole que le planificateur a posé ou déplacé passe devant la place calculée.
    const seite = ort.endsWith("_links") ? "links" : "rechts";
    const eigen = ort === "zp" ? frei.find((o) => o.art === OBJEKT_ART.ZENTRALE)
      : ort.startsWith("zfs") ? frei.find((o) => posten(o) && o.seite === seite && !o.fahrweg) : null;
    if (eigen) { setzen(ort, eigen); continue; }
    const o = r.objekte.find((x) => x.id === id);
    // Au bord de l'image, le symbole n'est pas à son km : la feuille ne le dit pas « eingezeichnet ».
    if (o && !o.ausserhalb) setzen(ort, o);
  }
  for (const f of blatt.fahrwegPunkte || []) {
    const eigen = frei.find((o) => posten(o) && o.fahrweg === f.fahrweg);
    const p = eigen || (typeof f.beginnKm === "number" ? r.eichung.kmZuPunkt(f.beginnKm) : null);
    if (eigen ? !eigen.ausserhalb : p && p.imBild) setzen(`fahrweg_${f.fahrweg}`, p);
  }
  return Object.keys(orte).length ? orte : null;
}

/**
 * Un point de l'image du dessin → sa place sur le plan tel que la feuille le montre.
 * Image (y vers le bas) → page (y vers le haut) → découpe → plan tourné pour se lire droit
 * (la même pose que blatt.js : 90 = un quart de tour dans le sens des aiguilles).
 * @param {object|null} [ansicht]  la vue du dessin (lageplanAnsicht.js) ; absente : l'image est la page entière
 * @returns {{x:number, y:number}|null}  fractions 0..1 ; null hors de la découpe
 */
export function bildPunktZuOrt(punkt, bild, lp, ansicht = null) {
  const f = lp && lp.feld;
  if (!f || !punkt || !endlich(punkt.x) || !endlich(punkt.y) || !bild || !(bild.breite > 0) || !(bild.hoehe > 0)) return null;
  // La page incrustée n'est jamais tournée d'elle-même (lageplanEinbetten la refuse sinon).
  const sicht = ansichtFeld({ breite: f.seiteBreite, hoehe: f.seiteHoehe, drehung: 0 }, ansicht);
  if (!sicht) return null;
  const aufSeite = bildZuSeite(punkt, sicht, bild);
  const px = f.seiteX + aufSeite.x;
  const py = f.seiteY + aufSeite.y;
  const u = (px - f.links) / (f.rechts - f.links);
  const hoch = (py - f.unten) / (f.oben - f.unten);
  if (u < 0 || u > 1 || hoch < 0 || hoch > 1) return null;
  return { 0: { x: u, y: 1 - hoch }, 90: { x: hoch, y: u }, 180: { x: 1 - u, y: hoch }, 270: { x: 1 - hoch, y: 1 - u } }[drehungVon(lp.drehung)];
}
