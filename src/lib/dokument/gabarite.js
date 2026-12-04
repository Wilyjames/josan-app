// ============================================================
//  LE GABARIT D'UN DOCUMENT RANGÉ — une seule table, par modèle.
//  29.09.2026 · Wortlaut 248 (« tout les documents … doivent pouvoir être
//  téléchargés par pdf … ou envoyés par whatsapp ou par app aux concernées »).
//
//  LE FAIT, mesuré sur 405f0c07. La branche DOKUMENT de PhaseCSchirme passait
//  `dokument.gabarit` à DokumentAnsicht et à `exportieren` — un champ que
//  `normDokument` ne NOMME PAS, donc qui n'existe sur aucun document rangé.
//  Le gabarit valait toujours `null` : DokumentAnsicht rendait `null` (un
//  panneau vide à l'ouverture d'une version de Checkliste), et le PDF n'avait
//  rien à imprimer. Aucune erreur ne le disait.
//
//  POURQUOI UNE TABLE ET PAS UN CHAMP. Ranger le gabarit DANS chaque document
//  aurait gonflé `state:dokumente` de quelques kilo-octets par version, pour
//  une donnée que le code sait refaire. Le gabarit se RECONSTRUIT donc depuis
//  ce que le document porte : son modèle (`vorlage`), sa version de modèle,
//  son année, et, pour le Leistungsnachweis, ses feuilles.
//
//  CE QUE CETTE TABLE NE FAIT PAS. Elle ne devine aucun modèle : un modèle
//  inconnu rend `null`, et l'écran dit pourquoi (« Für dieses Dokument ist
//  keine Vorlage hinterlegt ») au lieu de peindre un document vide.
//
//  FICHIER PUR : aucune I/O, aucun repository. Il importe des LOGIQUES.
// ============================================================
import { CHECKLISTE_VORLAGE, checklisteGabarit } from "../checkliste.js";
import { KONTROLLE_VORLAGE_ID, kontrolleGabarit } from "../kontrolle.js";
import { lnwGabarit } from "../lnwVordruck.js";
import { LNW_FWD, LNW_FSG, LNW_INFRAGO } from "../kunden.js";
import { lnwGabaritVariante } from "../lnwInfragoBuero.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les identifiants de gabarit que `lnwGabarit` pose (`LNW-FWD`, `LNW-FSG`,
 *  `LNW-INFRAGO`), rendus à leur type de Kunde.
 *
 *  30.09.2026 — LE FSG MANQUAIT. Cette table ne connaissait que deux des trois
 *  gabarits (clause 230 : le FSG est un gabarit à part entière ; clause 257 :
 *  « on doit pouvoir choisir entre 3 »). Un Leistungsnachweis FSG rangé portait
 *  bien « LNW-FSG », mais ne se rouvrait plus : `null`, donc « Für dieses
 *  Dokument ist keine Vorlage hinterlegt », sans autre explication. Le banc
 *  wortlaut-260-zonen-lnw-und-kontrolle le nomme. */
const LNW_TYP_VON_ID = Object.freeze({ "LNW-FWD": LNW_FWD, "LNW-FSG": LNW_FSG, "LNW-INFRAGO": LNW_INFRAGO });

/** L'année de l'annexe Personal : celle du Zeitraum quand il tient dans une
 *  seule année — deux années n'en fabriquent pas une (checklisteGabarit). */
function jahrDesZeitraums(dok) {
  const z = dok && dok.zeitraum;
  const von = z && z.von ? new Date(z.von) : null;
  const bis = z && z.bis ? new Date(z.bis) : null;
  if (!von || isNaN(von)) return null;
  const j = von.getFullYear();
  return !bis || isNaN(bis) || bis.getFullYear() === j ? j : null;
}

/**
 *  LES FEUILLES D'UN LEISTUNGSNACHWEIS RANGÉ. Le gabarit du LNW est une
 *  donnée qui dépend du nombre de feuilles (une table `blatt<n>` chacune) et,
 *  pour le FWD, de la date de chaque feuille (champ `b<n>_datum`). Le document
 *  porte les deux : on les relit, on n'en invente aucune.
 */
function lnwBlaetterAusDokument(dok) {
  const tabellen = (dok && dok.tabellen) || {};
  const felder = (dok && dok.felder) || {};
  const nummern = Object.keys(tabellen)
    .map((k) => /^blatt(\d+)$/.exec(k))
    .filter(Boolean)
    .map((m) => Number(m[1]))
    .sort((a, b) => a - b);
  return nummern.map((n) => {
    const f = felder[`b${n}_datum`];
    return { datum: f && typeof f === "object" ? txt(f.wert) || null : txt(f) || null, zeilen: [] };
  });
}

/**
 *  30.09.2026 · Wortlaut 270 ④ — LA QM-FREIGABE TELLE QUE LA FEUILLE L'A
 *  PRÉPARÉE. Un Kontrollbogen préparé sous une libération porte le champ
 *  `qm_freigabe` (« Version 2.0 · 30.09.2026 · Name », lib/kontrolle.js) ;
 *  préparé sans elle, il porte le manque du même nom. On relit LE DOCUMENT,
 *  jamais le magasin d'aujourd'hui : une feuille réimprimée demain dit ce qui
 *  était vrai quand elle a été préparée. Ce gabarit valait toujours
 *  `kontrolleGabarit(null)` : chaque Kontrollbogen rangé se serait imprimé
 *  « QM-Freigabe offen », libération ou non.
 */
function kontrolleFreigabeAusDokument(dok) {
  const f = dok && dok.felder ? dok.felder.qm_freigabe : null;
  const wert = f && typeof f === "object" ? txt(f.wert) : txt(f);
  const m = /^Version\s+(\S+)/.exec(wert);
  return m ? { version: m[1] } : null;
}

/**
 *  Le gabarit d'un document rangé, ou `null` quand son modèle n'est pas
 *  connu ici. `null` n'est jamais remplacé par un gabarit « générique » :
 *  un papier imprimé sur le mauvais modèle serait un autre document.
 */
export function gabaritFuerDokument(dok, { variante = null } = {}) {
  const v = txt(dok && dok.vorlage);
  if (!v) return null;
  if (v === CHECKLISTE_VORLAGE) return checklisteGabarit(jahrDesZeitraums(dok));
  if (v === KONTROLLE_VORLAGE_ID) return kontrolleGabarit(kontrolleFreigabeAusDokument(dok));
  const typ = LNW_TYP_VON_ID[v];
  if (typ) {
    const blaetter = lnwBlaetterAusDokument(dok);
    if (!blaetter.length) return null;
    const tabellen = (dok && dok.tabellen) || {};
    const r = lnwGabarit(typ, {
      blaetter,
      vorlageVersion: txt(dok.vorlageVersion) || null,
      // 30.09.2026 · P5 — LE NOM DE LA TABLE N'ÉTAIT PAS CELUI QUE LE
      // DOCUMENT PORTE. Cette ligne cherchait `material_geplant` : un nom qui
      // n'existe nulle part dans un Leistungsnachweis (c'est le type d'une
      // CLOCHE du module Material). `lnw.js` écrit `material_bestellt`, et
      // lui seul. La table était donc TOUJOURS absente à la relecture : un
      // LNW rangé avec son matériel se réimprimait sans sa dernière section,
      // et rien ne le disait — un format qui ne colle pas se lit comme une
      // absence. Le banc f1 l'a nommé dès que L1 a été fusionné.
      material: Object.prototype.hasOwnProperty.call(tabellen, "material_bestellt") ? [] : null,
      // Les dates des feuilles sont DÉJÀ écrites à l'allemande dans le
      // document : les réécrire ferait deux formats pour une seule feuille.
      datumText: (x) => txt(x),
    });
    // OF-1 (03.12) : `variante` est une ENTRÉE (recalculée en amont tant que le LN n'est pas signé,
    // projektBuero.js#lnwVarianteFuer) ; absente des deux côtés, le gabarit d'aujourd'hui, objet pour objet.
    // La variante FIGÉE sur le document (posée à la signature bureau) passe avant le recalcul.
    return r && r.gabarit ? lnwGabaritVariante(r.gabarit, txt(dok.variante) || variante) : null;
  }
  return null;
}

/** Les modèles que cette table sait reconstruire — pour le banc et l'écran. */
export const GABARIT_VORLAGEN = Object.freeze([
  CHECKLISTE_VORLAGE, KONTROLLE_VORLAGE_ID, ...Object.keys(LNW_TYP_VON_ID),
]);
