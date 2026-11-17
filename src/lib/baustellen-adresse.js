// ============================================================
//  UN NOM DE CHANTIER N'EST PAS UNE ADRESSE.
//
//  Le carnet d'adresses est incomplet — en production il est même VIDE.
//  Quatre endroits comblaient ce trou par `baustellenAdr[b] || b`, c'est-à-
//  dire en envoyant le NOM du chantier (« T12-C », « FINALTEST-BAU-002 ») au
//  géocodeur. Or un géocodeur rend presque toujours « quelque chose », et le
//  repli Photon n'a même pas de filtre pays : le nom devenait un lieu, et le
//  lieu devenait des kilomètres, des litres, des euros.
//
//  Cette fonction est le seul point de passage autorisé. Elle rend "" quand
//  l'adresse manque — et "" est une réponse que tous les calculs en aval
//  savent déjà traiter : `maBedarfStufe` rend « pruefen », `fgAnalyse` rend
//  une économie nulle, la matrice affiche « OHNE STARTADRESSE ».
//
//  Ne jamais rétablir de repli ici. L'absence d'adresse est une information ;
//  la remplacer par une devinette la détruit.
// ============================================================

// 02.09.2026, agents — « la porte des adresses ne normalise pas comme le reste
// de la maison (Unicode NFC/NFD) ». Le carnet est saisi au clavier Windows
// (« Höchst », ö PRÉCOMPOSÉ) et le nom du chantier arrive du plan par un
// copier-coller Excel/macOS (o + U+0308) : les deux s'affichent IDENTIQUES et
// ne se reconnaissaient pas — la matrice disait « OHNE STARTADRESSE » alors
// que l'adresse était enregistrée. C'est la MÊME question que pose déjà
// `baustelleCascade.js#norm`, la norme de la maison pour un nom de chantier :
// une seule autorité pour « ce nom désigne-t-il le même chantier ».
const norm = (v) => String(v ?? "").replace(/\s+/g, " ").trim().toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** L'adresse ENREGISTRÉE d'un chantier, ou "" — jamais son nom.
 *  @param {Record<string,string>} buch le carnet (stammdaten.baustellenAdr)
 *  @param {string} baustelle le nom du chantier
 *  @returns {string} l'adresse, ou "" si aucune n'est enregistrée */
export function baustellenAdresse(buch, baustelle) {
  if (!buch || !baustelle) return "";
  const adr = buch[baustelle];
  if (typeof adr === "string" && adr.trim()) return adr.trim();
  // n°399 (K-0263, reproduit trois fois en production) : le carnet PORTAIT
  // l'adresse (« Hauptstrasse 1, 69117 Heidelberg » pour P-R08-BAUSTELLE,
  // confirmée depuis Kraftstoff → Adressen), et l'Unterkunft répondait
  // « keine Adresse hinterlegt » — le nom lui arrivait par un champ libre,
  // et une clef se cherchait au caractère près. Le NOM se reconnaît sans
  // égard à la casse ni aux blancs ; l'ADRESSE, elle, reste ce qu'elle est :
  // "" quand elle manque — ce n'est pas un repli sur le nom.
  const gesucht = norm(baustelle);
  if (!gesucht) return "";
  for (const [name, wert] of Object.entries(buch)) {
    if (norm(name) === gesucht && typeof wert === "string" && wert.trim()) return wert.trim();
  }
  return "";
}

export default baustellenAdresse;

// ============================================================
//  30.10.2026 · K1-UNTERKUNFT-ADRESSEN — L'ADRESSE EN CHAMPS, À UNE SEULE PLACE.
//
//  Inhaber, 30.10 ~22:55 : « il doit aussi pouvoir de son module mettre les
//  adresses des Baustellen pour que ça marche et cela doit être mis dans un
//  panel central pour toute l'app ».
//
//  BESTANDSAUFNAHME (mesurée) : UNE seule source existe déjà, le carnet
//  `stammdaten.baustellenAdr` (nom → texte), écrit par Kraftstoff › Adressen et
//  par la cascade des Baustellen (renommer, supprimer). La Kasten-Adresse d'une
//  semaine (`week.blocks[].addr`) n'est pas une copie : elle prime pour SA
//  semaine, par décision. Deux lecteurs indexaient le carnet à la main, sans la
//  norme du nom : `zielAdresseVon` (kraftstoff/hooks.js) et la fusion des
//  chantiers proches (fahrgemeinschaft/logic.js) — ils passent désormais ici.
//
//  ADDITIF : le texte reste la vérité que TOUS lisent (`baustellenAdresse`). Les
//  champs (Straße, PLZ, Ort, Land, coordonnées facultatives) vivent à côté dans
//  `stammdaten.baustellenAdrFelder` ; une adresse ancienne, texte seul, se lit
//  en champs par `adresseZerlegen` sans être réécrite. Rien n'est supprimé.
// ============================================================

/** Le pays par défaut : le géocodeur de la maison ne cherche qu'en Allemagne
 *  (`geocodeMitGrund`, countrycodes=de). */
export const LAND_STANDARD = "Deutschland";
const IST_DE = (land) => !String(land ?? "").trim() || /^(de|deu|deutschland|germany|allemagne)$/i.test(String(land).trim());
const sauber = (v) => String(v ?? "").replace(/\s+/g, " ").trim();

/** Un texte « Straße Nr, PLZ Ort[, Land] » → ses champs. Ce qui ne se reconnaît
 *  pas reste dans `strasse` : on ne jette jamais un mot saisi. */
export function adresseZerlegen(text) {
  const t = sauber(text);
  const leer = { strasse: "", plz: "", ort: "", land: "" };
  if (!t) return leer;
  const teile = t.split(",").map(sauber).filter(Boolean);
  let land = "";
  if (teile.length > 1 && !/\d/.test(teile[teile.length - 1]) && teile.length >= 3 && !/^\d{4,5}$/.test(teile[teile.length - 2]) && plzDrin(teile.slice(0, -1))) land = teile.pop();   // audit 11.11 (mod-lib T9) : « Straße, 69117, Heidelberg » — après une PLZ seule vient la VILLE, pas le pays ; aup-pj-02 : un pays seulement après une PLZ (fin de fichier)
  const idx = teile.findIndex((x) => /^\d{4,5}\b/.test(x));
  if (idx >= 0) {
    const m = /^(\d{4,5})\s*(.*)$/.exec(teile[idx]);
    return { strasse: teile.slice(0, idx).join(", "), plz: m[1], ort: sauber(m[2]) || teile.slice(idx + 1).join(", "), land };
  }
  // « Straße 1 67655 Kaiserslautern » sans virgule
  const m = /^(.*?)[\s,]+(\d{5})\s+(.+)$/.exec(t);
  if (m) return { strasse: sauber(m[1]), plz: m[2], ort: sauber(m[3]), land };
  return { ...leer, strasse: teile.join(", "), land };
}

/** Les champs → le texte que tous les lecteurs lisent. Le pays ne s'écrit que
 *  s'il n'est pas l'Allemagne, pour que le texte d'hier reste le texte d'aujourd'hui. */
export function adresseZusammensetzen(felder) {
  const f = felder || {};
  const strasse = sauber(f.strasse), plz = sauber(f.plz), ort = sauber(f.ort), land = sauber(f.land);
  const ortTeil = sauber(`${plz} ${ort}`);
  return [strasse, ortTeil, IST_DE(land) ? "" : land].filter(Boolean).join(", ");
}

/** La clé du carnet sous laquelle ce chantier est DÉJÀ écrit (même norme que
 *  la lecture), sinon le nom tel quel : une écriture ne crée pas de doublon. */
export function adressSchluessel(sd, baustelle) {
  const name = sauber(baustelle);
  if (!name) return "";
  const buch = (sd && sd.baustellenAdr) || {};
  const felder = (sd && sd.baustellenAdrFelder) || {};
  if (Object.prototype.hasOwnProperty.call(buch, name)) return name;
  const g = norm(name);
  for (const k of [...Object.keys(buch), ...Object.keys(felder)]) if (norm(k) === g) return k;
  return name;
}

/** L'adresse d'un chantier EN CHAMPS, lue dans les Stammdaten.
 *  `quelle` : « felder » (saisie en champs), « text » (adresse ancienne, texte
 *  seul, lue sans la réécrire) ou « leer ».
 *  @returns {{text:string, strasse:string, plz:string, ort:string, land:string, lat:number|null, lon:number|null, geprueft:string, quelle:string}} */
export function baustellenAdresseFelder(sd, baustelle) {
  const text = baustellenAdresse((sd && sd.baustellenAdr) || {}, baustelle);
  const k = adressSchluessel(sd, baustelle);
  const f = (sd && sd.baustellenAdrFelder && sd.baustellenAdrFelder[k]) || null;
  const koord = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
  if (f && text && adresseZusammensetzen(f) === text)
    return { text, strasse: sauber(f.strasse), plz: sauber(f.plz), ort: sauber(f.ort), land: sauber(f.land) || LAND_STANDARD,
      lat: koord(f.lat), lon: koord(f.lon), geprueft: sauber(f.geprueft), quelle: "felder" };
  if (!text) return { text: "", strasse: "", plz: "", ort: "", land: LAND_STANDARD, lat: null, lon: null, geprueft: "", quelle: "leer" };  if (!f) { const g = felderGleicherAdresse(sd, text); if (g) return g; }   // aup-pj-01 (fin de fichier)
  // Le texte a changé ailleurs (Kraftstoff d'hier, import) : le TEXTE gagne,
  // les champs se relisent depuis lui, et des coordonnées d'un autre texte ne valent plus.
  const z = adresseZerlegen(text);
  return { text, ...z, land: z.land || LAND_STANDARD, lat: null, lon: null, geprueft: "", quelle: "text" };
}

/** ÉCRIRE une adresse, à un seul endroit. Pur : rend les Stammdaten nouvelles.
 *  Le texte (`baustellenAdr`) ET les champs (`baustellenAdrFelder`) changent
 *  ensemble ; des coordonnées ne survivent qu'au même texte.
 *  @param {object} sd les Stammdaten
 *  @param {string} baustelle le nom du chantier
 *  @param {{strasse?:string, plz?:string, ort?:string, land?:string, lat?:number, lon?:number, geprueft?:string}|string} eingabe */
export function mitBaustellenAdresse(sd, baustelle, eingabe) {
  const k = adressSchluessel(sd, baustelle);
  if (!k) return sd;
  const alt = baustellenAdresseFelder(sd, k);
  const roh = typeof eingabe === "string" ? adresseZerlegen(eingabe) : (eingabe || {});
  const felder = { strasse: sauber(roh.strasse), plz: sauber(roh.plz), ort: sauber(roh.ort), land: sauber(roh.land) };
  const text = typeof eingabe === "string" ? sauber(eingabe) : adresseZusammensetzen(felder);
  const gleich = text === alt.text;
  const lat = typeof roh.lat === "number" ? roh.lat : (gleich ? alt.lat : null);
  const lon = typeof roh.lon === "number" ? roh.lon : (gleich ? alt.lon : null);
  const geprueft = sauber(roh.geprueft) || (gleich ? alt.geprueft : "");
  const buch = { ...((sd && sd.baustellenAdr) || {}), [k]: text };
  const fb = { ...((sd && sd.baustellenAdrFelder) || {}) };
  const bl = fb[k] && (fb[k].bundesland || fb[k].bundeslandVerlauf) ? { ...(fb[k].bundesland ? { bundesland: fb[k].bundesland } : {}), ...(fb[k].bundeslandVerlauf ? { bundeslandVerlauf: fb[k].bundeslandVerlauf } : {}) } : null; if (!text) { if (bl) fb[k] = bl; else delete fb[k]; }   // T44 (16.11) : le Bundesland du chantier (lib/feiertageLand.js) survit à la réécriture de l'adresse
  else fb[k] = { ...felder, land: felder.land || LAND_STANDARD,
    ...(lat != null && lon != null ? { lat, lon } : {}), ...(geprueft ? { geprueft } : {}), ...(bl || {}) };
  return { ...(sd || {}), baustellenAdr: buch, baustellenAdrFelder: fb };
}

// ------------------------------------------------------------
//  Écrit EN FIN DE MODULE (règle src/lib : on remplace en place, le neuf va à
//  la fin ; aucune ligne citée ne se décale).
//
//  aup-pj-02 · UNE VILLE N'EST PAS UN PAYS (`adresseZerlegen`). Toute dernière
//  partie sans chiffre était prise pour le pays dès qu'il y avait trois
//  morceaux : « Industriestraße 5a, Werk 2, Mannheim » donnait land:
//  « Mannheim », que `adresseZusammensetzen` réécrivait ensuite comme un pays
//  étranger. Un pays ne se croit que s'il SUIT une ligne de ville reconnue —
//  c'est-à-dire si une PLZ se trouve dans ce qui reste. Sinon le mot n'est pas
//  jeté : il reste dans `strasse`, comme tout ce que ce module ne reconnaît pas.
//
//  aup-pj-01 · LES COORDONNÉES VÉRIFIÉES APPARTIENNENT À L'ADRESSE, PAS AU NOM
//  (`baustellenAdresseFelder`). Au renommage d'une Baustelle, seul
//  `baustellenAdr` suit ; les champs vérifiés (lat/lon/geprueft) restent écrits
//  sous l'ANCIEN nom, et sous le nouveau l'adresse retombait en « quelle:
//  text », sans coordonnées — une vérification humaine perdue par un simple
//  changement de titre. Quand la clé n'a pas de champs, on accepte donc ceux
//  d'une autre clé dont l'adresse composée est IDENTIQUE au texte : c'est la
//  même adresse, donc les mêmes coordonnées. Le texte reste le maître : rien
//  n'est accepté d'un texte différent. (Déplacer l'entrée au renommage reste à
//  faire du côté appelant, App.jsx:8772 — ici, elle n'est au moins plus perdue.)
// ------------------------------------------------------------
function plzDrin(liste) {
  return liste.some((x) => /^\d{4,5}\b/.test(x));
}
function felderGleicherAdresse(sd, text) {
  const koord = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
  const alle = (sd && sd.baustellenAdrFelder) || {};
  for (const key of Object.keys(alle)) {
    const g = alle[key];
    if (!g || adresseZusammensetzen(g) !== text) continue;
    return { text, strasse: sauber(g.strasse), plz: sauber(g.plz), ort: sauber(g.ort), land: sauber(g.land) || LAND_STANDARD,
      lat: koord(g.lat), lon: koord(g.lon), geprueft: sauber(g.geprueft), quelle: "felder" };
  }
  return null;
}
