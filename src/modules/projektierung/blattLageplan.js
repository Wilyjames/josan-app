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
//  Le PDF du Sicherungsplan n'est pas gardé : sans lui (dossier rouvert un
//  autre jour), la feuille garde son schéma seul, comme avant.
// ============================================================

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
    return { seite, drehung, breite: quer ? oben - unten : rechts - links, hoehe: quer ? rechts - links : oben - unten, nr: anlage.seite };
  } catch { return null; }
}
