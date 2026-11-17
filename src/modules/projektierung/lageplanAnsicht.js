// ============================================================
//  PROJEKTIERUNG · LA VUE DU LAGEPLAN : D'ABORD À L'ENDROIT, D'ABORD AGRANDI (pur)
//
//  Le propriétaire, 17.11.2026 : « si le dessin est petit, tu dois d'abord
//  agrandir le dessin. Tu dois d'abord trouver le bon sens avant de dessiner
//  et agrandir le dessin avant de faire ta projection. »
//
//  Le plan de voies d'un Sicherungsplan est une annexe COUCHÉE sur une page en
//  hauteur, et il n'en tient qu'une part. La feuille (blattLageplan.js) le
//  savait déjà : elle découpe la page au cadre du plan et la tourne pour la
//  lire droit. La fonction Lageplan, elle, dessinait sur la page entière, non
//  tournée. Ce fichier lui donne la même vue :
//
//    vue (« Ansicht ») = { drehung, kasten }
//      drehung : de combien tourner le CONTENU, sens horaire (0, 90, 180, 270),
//                en plus de la rotation propre de la page ;
//      kasten  : le cadre gardé, en points de la page (origine en bas à gauche,
//                y vers le haut, page non tournée) ; null = la page entière.
//
//  Un dessin garde sa vue (`zeichnung.ansicht`) : ses points sont des pixels de
//  l'image de CETTE vue. Un dessin sans vue est d'avant (page entière, non
//  tournée) : `zeichnungUmsetzen` le porte dans une autre vue sans rien
//  perdre — chaque point repasse par sa place sur la page.
//
//  Aucun km, aucune donnée du dossier ne change ici : seulement où l'on regarde.
// ============================================================

const endlich = (z) => typeof z === "number" && Number.isFinite(z);
const hatMass = (b) => Boolean(b) && endlich(b.breite) && endlich(b.hoehe) && b.breite > 0 && b.hoehe > 0;
const viertel = (w) => (((Math.round((w || 0) / 90) * 90) % 360) + 360) % 360;
const kastenOk = (k) => Boolean(k) && [k.x0, k.y0, k.x1, k.y1].every(endlich) && k.x1 - k.x0 > 60 && k.y1 - k.y0 > 60;

/** La marge laissée autour du cadre du plan, en points : un symbole au bord du plan garde sa place. */
export const ANSICHT_RAND = 10;
/** La vue d'avant : la page entière, dans le sens où le lecteur de PDF la montre. */
export const GANZE_SEITE = Object.freeze({ drehung: 0, kasten: null });

/** Une vue mise en forme (toujours un objet neuf ; n'importe quoi d'autre = la page entière). */
export function ansichtOrdnen(ansicht) {
  if (!ansicht || typeof ansicht !== "object") return { drehung: 0, kasten: null };
  const k = ansicht.kasten;
  return { drehung: viertel(ansicht.drehung), kasten: kastenOk(k) ? { x0: k.x0, y0: k.y0, x1: k.x1, y1: k.y1 } : null };
}

export function ansichtGleich(a, b) {
  const x = ansichtOrdnen(a); const y = ansichtOrdnen(b);
  if (x.drehung !== y.drehung || Boolean(x.kasten) !== Boolean(y.kasten)) return false;
  return !x.kasten || ["x0", "y0", "x1", "y1"].every((f) => Math.abs(x.kasten[f] - y.kasten[f]) < 0.5);
}

/**
 * La vue que le plan lu propose pour une annexe : son sens de lecture, et le cadre du plan
 * (celui des images d'un plan collé, sinon celui de tout le dessin) — la règle de la feuille.
 * @param {object|null} anlage  une entrée de modell.anlagen
 */
export function ansichtVorschlag(anlage) {
  if (!anlage || typeof anlage !== "object") return { drehung: 0, kasten: null };
  return ansichtOrdnen({ drehung: anlage.inhaltDrehung, kasten: kastenOk(anlage.bildKasten) ? anlage.bildKasten : anlage.inhaltKasten });
}

/**
 * Ce que la vue montre de la page.
 * @param {{breite:number, hoehe:number, drehung?:number}} seite  la page en points, NON tournée, et sa rotation propre
 * @returns {{links:number, unten:number, rechts:number, oben:number, drehung:number, breite:number, hoehe:number}|null}
 *          le cadre gardé (points), la rotation totale, et la taille de la vue une fois droite (points)
 */
export function ansichtFeld(seite, ansicht) {
  if (!hatMass(seite)) return null;
  const a = ansichtOrdnen(ansicht);
  let links = 0; let unten = 0; let rechts = seite.breite; let oben = seite.hoehe;
  if (a.kasten) {
    const l = Math.max(0, a.kasten.x0 - ANSICHT_RAND); const r = Math.min(seite.breite, a.kasten.x1 + ANSICHT_RAND);
    const u = Math.max(0, a.kasten.y0 - ANSICHT_RAND); const o = Math.min(seite.hoehe, a.kasten.y1 + ANSICHT_RAND);
    if (r - l >= 40 && o - u >= 40) { links = l; rechts = r; unten = u; oben = o; }
  }
  const drehung = viertel((seite.drehung || 0) + a.drehung);
  const quer = drehung % 180 === 90;
  return { links, unten, rechts, oben, drehung, breite: quer ? oben - unten : rechts - links, hoehe: quer ? rechts - links : oben - unten };
}

/** Les pixels de l'image d'une vue rendue à `zielBreite`. */
export function ansichtMass(seite, ansicht, zielBreite) {
  const feld = ansichtFeld(seite, ansicht);
  if (!feld || !endlich(zielBreite) || zielBreite < 1) return null;
  const massstab = zielBreite / feld.breite;
  return { breite: Math.round(zielBreite), hoehe: Math.round(feld.hoehe * massstab), massstab, drehung: feld.drehung, feld };
}

/** Un point de la page (points, y vers le haut) → un pixel de l'image de la vue. */
export function seiteZuBild(punkt, feld, bild) {
  const u = (punkt.x - feld.links) / (feld.rechts - feld.links);
  const hoch = (punkt.y - feld.unten) / (feld.oben - feld.unten);
  const f = { 0: { x: u, y: 1 - hoch }, 90: { x: hoch, y: u }, 180: { x: 1 - u, y: hoch }, 270: { x: 1 - hoch, y: 1 - u } }[feld.drehung];
  return { x: f.x * bild.breite, y: f.y * bild.hoehe };
}

/** Un pixel de l'image de la vue → sa place sur la page (points, y vers le haut). */
export function bildZuSeite(punkt, feld, bild) {
  const fx = punkt.x / bild.breite; const fy = punkt.y / bild.hoehe;
  const { u, hoch } = { 0: { u: fx, hoch: 1 - fy }, 90: { u: fy, hoch: fx }, 180: { u: 1 - fx, hoch: fy }, 270: { u: 1 - fy, hoch: 1 - fx } }[feld.drehung];
  return { x: feld.links + u * (feld.rechts - feld.links), y: feld.unten + hoch * (feld.oben - feld.unten) };
}

const hatInhalt = (z) => Boolean(z) && ((Array.isArray(z.referenzen) && z.referenzen.length > 0) || (Array.isArray(z.objekte) && z.objekte.length > 0)
  || (z.versatz && typeof z.versatz === "object" && Object.keys(z.versatz).length > 0));

/**
 * Porte un dessin dans une autre vue de la MÊME page : points de référence, décalages, symboles posés.
 * Sans rien à porter, le dessin prend seulement la vue. La même vue et la même image : le dessin tel quel.
 * @param {object} zeichnung   le dessin gardé (sa vue : zeichnung.ansicht ; absente = la page entière)
 * @param {{breite:number, hoehe:number, drehung?:number}} seite
 * @param {object} zu          la vue voulue
 * @param {{breite:number, hoehe:number}} zielBild  les pixels de l'image de la vue voulue
 * @returns {object} un dessin neuf, `ansicht` et `bild` à jour
 */
export function zeichnungUmsetzen(zeichnung, seite, zu, zielBild) {
  const z = zeichnung && typeof zeichnung === "object" ? zeichnung : {};
  const ziel = ansichtOrdnen(zu);
  if (!hatMass(seite) || !hatMass(zielBild)) return z;
  const bild = { breite: zielBild.breite, hoehe: zielBild.hoehe };
  const gleicheSicht = ansichtGleich(z.ansicht, ziel);
  if (gleicheSicht && z.ansicht && hatMass(z.bild) && z.bild.breite === bild.breite && z.bild.hoehe === bild.hoehe) return z;
  // La même vue à une autre largeur est l'affaire de zeichnungAnpassen (lageplan.js) : ici, seule la vue se note.
  if (!hatInhalt(z) || gleicheSicht) return { ...z, ansicht: ziel, ...(hatInhalt(z) ? {} : { bild }) };
  const von = ansichtFeld(seite, z.ansicht);
  const nach = ansichtFeld(seite, ziel);
  // Sans dimensions gardées, les points sont des pixels de l'image d'avant à la même largeur (la règle de zeichnungAnpassen).
  const alt = hatMass(z.bild) ? z.bild : { breite: bild.breite, hoehe: (bild.breite * von.hoehe) / von.breite };
  const punkt = (p) => seiteZuBild(bildZuSeite(p, von, alt), nach, bild);
  const null0 = punkt({ x: 0, y: 0 });
  const vektor = (dx, dy) => { const q = punkt({ x: dx, y: dy }); return { dx: q.x - null0.x, dy: q.y - null0.y }; };
  const versatz = {};
  for (const [id, v] of Object.entries(z.versatz || {})) if (v && endlich(v.dx) && endlich(v.dy)) versatz[id] = vektor(v.dx, v.dy);
  const objekt = (o) => {
    if (!o || !endlich(o.x) || !endlich(o.y)) return o;
    const neu = { ...o, ...punkt(o) };
    if (o.anker && endlich(o.anker.x) && endlich(o.anker.y)) neu.anker = punkt(o.anker);
    if (o.pfeil && endlich(o.pfeil.winkel)) { const v = vektor(Math.cos(o.pfeil.winkel), Math.sin(o.pfeil.winkel)); neu.pfeil = { ...o.pfeil, winkel: Math.atan2(v.dy, v.dx) }; }
    return neu;
  };
  return {
    ...z, ansicht: ziel, bild,
    referenzen: (Array.isArray(z.referenzen) ? z.referenzen : []).map((r) => (r && endlich(r.x) && endlich(r.y) ? { ...r, ...punkt(r) } : r)),
    versatz,
    ...(Array.isArray(z.objekte) ? { objekte: z.objekte.map(objekt) } : {}),
  };
}

/** Tout ce que le dessin porte tient-il dans l'image ? (une tolérance d'un pixel aux bords) */
function allesImBild(z, bild) {
  const drin = (p) => !p || !endlich(p.x) || !endlich(p.y) || (p.x >= -1 && p.y >= -1 && p.x <= bild.breite + 1 && p.y <= bild.hoehe + 1);
  return (z.referenzen || []).every(drin) && (Array.isArray(z.objekte) ? z.objekte : []).every(drin);
}

/**
 * La vue dans laquelle montrer un dessin.
 *   · le dessin a sa vue : celle-là ;
 *   · le dessin est vide : la vue proposée (à l'endroit, agrandie au plan) ;
 *   · le dessin est d'avant (page entière) : la vue proposée si tout ce qu'il porte y tient,
 *     sinon la page entière, seulement tournée — rien de posé ne sort jamais de l'image.
 * @param {object} zeichnung
 * @param {{breite:number, hoehe:number, drehung?:number}} seite
 * @param {object} vorschlag  rendu par ansichtVorschlag()
 */
export function ansichtWahl(zeichnung, seite, vorschlag) {
  const v = ansichtOrdnen(vorschlag);
  if (zeichnung && zeichnung.ansicht) return ansichtOrdnen(zeichnung.ansicht);
  if (!hatInhalt(zeichnung) || !v.kasten || !hatMass(seite)) return v;
  const mass = ansichtMass(seite, v, 1600);
  const probe = zeichnungUmsetzen(zeichnung, seite, v, { breite: mass.breite, hoehe: mass.hoehe });
  return allesImBild(probe, mass) ? v : { drehung: v.drehung, kasten: null };
}
