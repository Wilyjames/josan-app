// ============================================================
//  07.10.2026 · Wortlaut 410 ① à ③ — LA VORBEREITUNG PREND LE DERNIER ÉTAT
//  MODIFIÉ, ET ELLE DIT LEQUEL.
//
//  CE QUE LE PROPRIÉTAIRE A DIT : « le leistungsnachweisvorbereitung doit prendre le
//  dernier etat modifier...(que ca soit modifier par le leistungsnachweis
//  manager ou par un changement dans le wochenplannung)..c est le dernier etat
//  modifier qui prime..et meme lorsqu on modifie un materiel..la ligne dans
//  bemerkung doit suivre...le remplissage du leistungsnachweis doit etre
//  interconnecter avec lesmodifications...si on change une info tout doit se
//  recalculer selon les anforderungen » (07.10.2026, le propriétaire, CEO).
//
//  CE QUE « LE DERNIER ÉTAT MODIFIÉ » VEUT DIRE ICI, EXACTEMENT.
//  Deux sources écrivent le contenu d'un Leistungsnachweis, et deux seulement :
//   · le WOCHENPLAN (heures, personnes, fonctions, matériel et ses statuts,
//     Baustelle), daté Schicht par Schicht à l'écriture de la semaine
//     (`day.stand`, lib/planStand.js) ;
//   · la CORRECTION À LA MAIN du Leistungsnachweis-Manager, datée case par
//     case à la porte `dokumentAblage.korrigieren` (`quellen[feld].am`,
//     `felder[n].am`).
//  La Vorbereitung déposée elle-même porte l'heure où elle a été tirée du
//  plan (`erstelltAm`). Pour chaque case, la plus récente des deux sources
//  l'emporte : une correction faite APRÈS le dernier changement du plan pour
//  ce jour est gardée ; un changement du plan fait APRÈS la correction la
//  remplace, et la remarque (« Bemerkung ») du jour suit donc le matériel.
//
//  CE QUI N'EST PAS DEVINÉ. Une date absente se dit absente :
//   · une Schicht écrite avant cette clause n'a pas de date : « inconnu », et
//     le plan ne passe ni pour plus ancien ni pour plus récent ;
//   · une correction faite avant cette clause n'a pas de date : elle est
//     GARDÉE (c'est un geste humain que rien ne prouve dépassé) et comptée à
//     part, pour que l'écran le dise.
//
//  FICHIER PUR : aucune horloge, aucun magasin, aucun React. L'écran appelle,
//  la porte écrit (`dokumentAblage.nachfuehren`), ce fichier tranche.
// ============================================================
import { amNormalisieren, amVergleich, standNormalisieren } from "./schichtStand.js";
import { istLnwVorlage } from "./lnwVordruck.js";
import { inhaltGesperrt, istEingefroren, Z_ENTWURF, Z_ZU_ERGAENZEN } from "./dokument/objekt.js";
import { originalSchluessel, ORIGINAL_LNW_FWD, ORIGINAL_LNW_INFRAGO } from "./dokument/original/tabelle.js";

// ============================================================
//  08.10.2026 · Wortlaut 449 — SEUL L'ORIGINAL DE LE PROPRIÉTAIRE COMPTE.
//  « la version du leistungsnachweis est uniquement celui du template que j
//  ai donné...les template du leistungnacweis fait par le systeme lui meme
//  dit etre ignorer » (le propriétaire, 08.10.2026, 0 h 26).
//  Une Vorbereitung ne se prépare, ne se dépose et ne se rattrape que sur un
//  gabarit qui sort sur un formulaire ORIGINAL remis par le propriétaire
//  (`lib/dokument/original/tabelle.js`). Un Leistungsnachweis dont le modèle
//  n'a pas d'original n'est jamais une source du dernier état, ni une cible.
// ============================================================
const LNW_ORIGINALE = Object.freeze([ORIGINAL_LNW_FWD, ORIGINAL_LNW_INFRAGO]);

/** L'original remis par le propriétaire pour ce modèle de Leistungsnachweis, ou
 *  `null` : ce modèle a été fait par le système, il est ignoré. */
export function lnwOriginal(vorlage) {
  const id = txt(vorlage && typeof vorlage === "object" ? vorlage.id : vorlage);
  if (!id || !istLnwVorlage(id)) return null;
  const o = originalSchluessel({ id });
  return LNW_ORIGINALE.includes(o) ? o : null;
}

const txt = (v) => String(v == null ? "" : v).trim();

export const STAND_QUELLE = Object.freeze({
  PLAN: "plan", KORREKTUR: "korrektur", VORBEREITUNG: "vorbereitung",
});

/** Les phrases de l'écran, en allemand ; l'écran les passe à `tt()`. Aucune
 *  ne porte de nombre ni de date : ils se posent à côté. */
export const STAND_TEXT = Object.freeze({
  titel: "Letzter Stand",
  plan: "Wochenplan",
  korrektur: "Korrektur des Leistungsnachweis-Managers",
  vorbereitung: "Abgelegte Vorbereitung",
  // 26.10.2026 · Wortlaut 449 LEVÉ — la phrase disait le contraire de ce que
  // l'écran fait désormais : la Vorbereitung se fait, l'original se réclame.
  vorlageFehlt: "Für diesen Kunden liegt kein Original-Formular des Leistungsnachweises vor. Die Vorbereitung wird trotzdem erstellt; das Original ist vor der Unterschrift nachzureichen.",
  geaendertAm: "geändert am",
  von: "von",
  unbekannt: "Änderungszeit unbekannt",
  // 08.10.2026 · Wortlaut 514 ③ — une date inconnue se dit en quelques mots,
  // à l'encre atténuée ; l'ancienne phrase longue et rouge alarmait sans rien
  // demander. Le rouge reste à `veraltet`, où le plan a VRAIMENT changé.
  planOhneDatum: "Änderungsdatum der Schichten unbekannt.",
  veraltet: "Der Wochenplan wurde nach der abgelegten Vorbereitung geändert.",
  nachziehen: "Auf den letzten Stand bringen",
  korrekturenOhneDatum: "Korrekturen ohne Datum werden behalten",
  korrekturenOhneZeile: "Korrekturen ohne passende Zeile im Wochenplan",
  keineQuelle: "Keine Quelle mit Datum: weder der Wochenplan noch eine Korrektur trägt ein Änderungsdatum.",
});

const spaeter = (a, b) => {
  const v = amVergleich(a, b);
  return v != null && v > 0;
};

// ============================================================
//  R3638 · 01.11.2026 — UNE DATE DU PLAN DANS LE FUTUR NE PROUVE RIEN.
//  Mesuré sur Staging (LN VT2609-B01, KW43) : « geändert am 26.11.2026 06:02 »,
//  25 jours devant l'heure réelle (l'horloge de l'appareil d'un planificateur).
//  Comparée telle quelle, elle était plus récente que TOUTE version tirée
//  ensuite : chaque signature se refusait, même juste après « Auf den letzten
//  Stand bringen ». Une date postérieure à `jetzt` (+ tolérance) ne dit donc ni
//  « plus ancien » ni « plus récent » : elle compte comme une Schicht sans date
//  (la règle déjà écrite plus haut : on ne bloque pas sur une inconnue). Les
//  données ne sont pas touchées ; seule la lecture la tient pour inconnue.
//  `jetzt` vient de l'appelant (ce fichier ne lit aucune horloge) ; absent, la
//  comparaison reste celle d'avant.
// ============================================================
export const PLAN_ZUKUNFT_TOLERANZ_MS = 5 * 60_000;
const alsMs = (x) => (x instanceof Date ? x.getTime() : typeof x === "number" ? x : (typeof x === "string" && x.trim() ? Date.parse(x) : NaN));
/** La date `am` est-elle postérieure à `jetzt` + la tolérance ? `false` sans `jetzt`. */
export function standInDerZukunft(am, jetzt, toleranzMs = PLAN_ZUKUNFT_TOLERANZ_MS) {
  const j = alsMs(jetzt);
  const a = amNormalisieren(am) ? Date.parse(am) : NaN;
  return Number.isFinite(j) && Number.isFinite(a) && a > j + toleranzMs;
}
const neuester = (liste) => liste.reduce((best, x) => (!best || spaeter(x.am, best.am) ? x : best), null);

/**
 *  LE DERNIER CHANGEMENT DU PLAN pour un Zeitraum. `planStaende` :
 *  `[{ sid, datum, stand, inhalt }]`, une entrée par case de la grappe
 *  (même vide : vider une Schicht est un changement du plan).
 *  Rend `{ bekannt, am, von, datum, sid, undatiert, proTag }`.
 */
export function planStand(planStaende, periode = null, { jetzt = null } = {}) {
  const von = txt(periode && periode.von);
  const bis = txt(periode && periode.bis);
  const drin = (Array.isArray(planStaende) ? planStaende : []).filter((p) => {
    const d = txt(p && p.datum);
    return d && (!von || d >= von) && (!bis || d <= bis);
  });
  const proTag = {};
  const datiert = [];
  let undatiert = 0;
  let zukunft = 0;
  for (const p of drin) {
    const st = standNormalisieren(p.stand);
    if (st && standInDerZukunft(st.am, jetzt)) { zukunft += 1; if (p.inhalt) undatiert += 1; continue; }
    if (!st) { if (p.inhalt) undatiert += 1; continue; }
    const e = { am: st.am, von: st.von, datum: txt(p.datum), sid: txt(p.sid) || null };
    datiert.push(e);
    if (!proTag[e.datum] || spaeter(e.am, proTag[e.datum].am)) proTag[e.datum] = e;
  }
  const n = neuester(datiert);
  return n
    ? { bekannt: true, am: n.am, von: n.von, datum: n.datum, sid: n.sid, undatiert, zukunft, proTag }
    : { bekannt: false, am: null, von: null, datum: null, sid: null, undatiert, zukunft, proTag };
}

/** Toutes les cases corrigées à la main d'un document, avec leur date.
 *  `{ art: "feld"|"zelle", feld, tabelle, zeile, am, von }`, `am` = `null`
 *  pour une correction d'avant la clause. */
export function korrekturen(dokument, herkunft = "ln-manager") {
  const out = [];
  if (!dokument || typeof dokument !== "object") return out;
  const F = dokument.felder && typeof dokument.felder === "object" ? dokument.felder : {};
  for (const [feld, f] of Object.entries(F)) {
    if (!f || typeof f !== "object" || f.herkunft !== herkunft) continue;
    out.push({ art: "feld", feld, tabelle: null, zeile: null, am: amNormalisieren(f.am), von: txt(f.von) || null });
  }
  const T = dokument.tabellen && typeof dokument.tabellen === "object" ? dokument.tabellen : {};
  for (const [tabelle, zeilen] of Object.entries(T)) {
    if (!Array.isArray(zeilen)) continue;
    zeilen.forEach((r, zeile) => {
      const q = r && typeof r === "object" && r.quellen && typeof r.quellen === "object" ? r.quellen : null;
      if (!q) return;
      for (const [feld, x] of Object.entries(q)) {
        if (!x || typeof x !== "object" || x.herkunft !== herkunft) continue;
        out.push({ art: "zelle", feld, tabelle, zeile, am: amNormalisieren(x.am), von: txt(x.von) || null });
      }
    });
  }
  return out;
}

/** La dernière correction datée : `{ bekannt, am, von, datiert, undatiert }`. */
export function korrekturStand(dokument) {
  const alle = korrekturen(dokument);
  const datiert = alle.filter((k) => k.am);
  const n = neuester(datiert);
  return {
    bekannt: !!n, am: n ? n.am : null, von: n ? n.von : null,
    datiert: datiert.length, undatiert: alle.length - datiert.length,
  };
}

/**
 *  LA DÉCISION, au niveau du document : quelle source porte le dernier état,
 *  et quand. Rend :
 *    { quelle, am, von, plan, korrektur, vorbereitung, veraltet }
 *  `quelle` : "plan" | "korrektur" | "vorbereitung" | null (aucune date).
 *  `veraltet` : `true` quand le plan a changé APRÈS la Vorbereitung déposée et
 *  sa dernière correction ; `false` quand non ; `null` quand on ne sait pas
 *  (le plan ne porte pas encore de date, ou rien n'est déposé).
 */
export function letzterStand({ planStaende = [], periode = null, dokument = null, jetzt = null } = {}) {
  const plan = planStand(planStaende, periode, { jetzt });
  const korrektur = korrekturStand(dokument);
  const vAm = dokument ? amNormalisieren(dokument.erstelltAm) : null;
  const vorbereitung = dokument
    ? { bekannt: !!vAm, am: vAm, von: txt(dokument.erstelltVon) || null }
    : null;

  if (!dokument) {
    return plan.bekannt
      ? { quelle: STAND_QUELLE.PLAN, am: plan.am, von: plan.von, plan, korrektur, vorbereitung, veraltet: null }
      : { quelle: null, am: null, von: null, plan, korrektur, vorbereitung, veraltet: null };
  }
  const dok = neuester([
    ...(vorbereitung && vorbereitung.bekannt ? [{ am: vorbereitung.am, von: vorbereitung.von, q: STAND_QUELLE.VORBEREITUNG }] : []),
    ...(korrektur.bekannt ? [{ am: korrektur.am, von: korrektur.von, q: STAND_QUELLE.KORREKTUR }] : []),
  ]);
  if (plan.bekannt && (!dok || spaeter(plan.am, dok.am))) {
    return { quelle: STAND_QUELLE.PLAN, am: plan.am, von: plan.von, plan, korrektur, vorbereitung, veraltet: !!dok };
  }
  if (!dok) return { quelle: null, am: null, von: null, plan, korrektur, vorbereitung, veraltet: null };
  return {
    quelle: dok.q, am: dok.am, von: dok.von, plan, korrektur, vorbereitung,
    veraltet: plan.bekannt ? false : null,
  };
}

// ------------------------------------------------------------
//  ② ET ③ — LE CONTENU DU DERNIER ÉTAT, CASE PAR CASE.
// ------------------------------------------------------------

/** La clé d'une ligne d'une feuille : le jour imprimé et le nom. La position
 *  ne vaut rien : une personne ajoutée au plan décale toutes les lignes. */
export function zeilenSchluessel(r) {
  if (!r || typeof r !== "object" || r.leer === true) return null;
  const tag = txt(r.tagFwd) || txt(r.datumLang);
  const name = txt(r.name).toLowerCase();
  return tag && name ? `${tag}|${name}` : null;
}

/** Le jour (ISO) d'une ligne, lu dans la matrice que le moteur a produite. */
function tagVonZeile(zeilen) {
  const m = new Map();
  for (const z of (Array.isArray(zeilen) ? zeilen : [])) {
    if (!z || !z.datum) continue;
    for (const t of [z.tagFwd, z.tagInfrago, z.datumLang]) if (txt(t)) m.set(txt(t), z.datum);
  }
  return (r) => m.get(txt(r && r.tagFwd)) || m.get(txt(r && r.datumLang)) || null;
}

const istBlatt = (t) => /^blatt\d+$/.test(t);

/**
 *  LE CONTENU À DÉPOSER : le brouillon tiré du plan, sur lequel chaque
 *  correction PLUS RÉCENTE que le dernier changement du plan pour sa case est
 *  reposée telle quelle (valeur, provenance, date).
 *
 *  Entrées : `entwurf` (`lnwVorbereiten(...).vorbereitungen[i].entwurf`),
 *  `zeilen` (la matrice de la même préparation), `dokument` (la Vorbereitung
 *  déposée), `planStaende`.
 *  Rend `{ felder, tabellen, zuErgaenzen, behalten, ueberholt, ohneZeile,
 *  ohneDatum }`, les quatre listes en `{ art, tabelle, zeile, feld, am }`.
 */
export function letzterStandInhalt({ entwurf, zeilen = [], dokument = null, planStaende = [], schluessel = null, tagVon: tagVonRoh = null, jetzt = null } = {}) {
  const e = entwurf && typeof entwurf === "object" ? entwurf : {};
  const felder = { ...(e.felder || {}) };
  const tabellen = {};
  for (const [t, liste] of Object.entries(e.tabellen || {})) {
    tabellen[t] = Array.isArray(liste) ? liste.map((r) => (r && typeof r === "object" ? { ...r } : r)) : liste;
  }
  let zuErgaenzen = Array.isArray(e.zuErgaenzen) ? e.zuErgaenzen.slice() : [];
  const behalten = [];
  const ueberholt = [];
  const ohneZeile = [];
  let ohneDatum = 0;
  if (!dokument || typeof dokument !== "object") {
    return { felder, tabellen, zuErgaenzen, behalten, ueberholt, ohneZeile, ohneDatum };
  }

  const plan = planStand(planStaende, e.zeitraum || null, { jetzt });
  // Wortlaut 452 : la même règle pour les trois documents. Par défaut, celle
  // du Leistungsnachweis (feuilles `blatt<n>`, ligne = jour imprimé + nom) ;
  // la Checkliste et la Kontrolle passent leur propre clé de ligne et leur
  // propre lecture du jour, ou rien : leurs lignes se retrouvent alors par
  // la position, comparées au dernier changement du Zeitraum entier.
  const schl = typeof schluessel === "function"
    ? schluessel : (t, r) => (istBlatt(t) ? zeilenSchluessel(r) : null);
  const tagVonLnw = tagVonZeile(zeilen);
  const tagVon = typeof tagVonRoh === "function"
    ? tagVonRoh : (t, r) => (istBlatt(t) ? tagVonLnw(r) : null);
  /** La correction l'emporte-t-elle sur le plan de CE jour (ou du Zeitraum) ? */
  const gewinnt = (k, datum) => {
    if (!k.am) { ohneDatum += 1; return true; }
    const p = datum ? plan.proTag[datum] : (plan.bekannt ? { am: plan.am } : null);
    if (!p) return true;
    return spaeter(k.am, p.am);
  };

  // L'index des lignes neuves, par clé, toutes feuilles confondues : une
  // ligne peut changer de feuille quand le plan ajoute un jour.
  const neueZeilen = new Map();
  for (const [t, liste] of Object.entries(tabellen)) {
    if (!Array.isArray(liste)) continue;
    liste.forEach((r, i) => { const s = schl(t, r); if (s && !neueZeilen.has(s)) neueZeilen.set(s, { t, i }); });
  }

  for (const k of korrekturen(dokument)) {
    const eintrag = { art: k.art, tabelle: k.tabelle, zeile: k.zeile, feld: k.feld, am: k.am };
    if (k.art === "feld") {
      if (!gewinnt(k, null)) { ueberholt.push(eintrag); continue; }
      felder[k.feld] = dokument.felder[k.feld];
      zuErgaenzen = zuErgaenzen.filter((z) => txt(z && z.feld) !== k.feld);
      behalten.push(eintrag);
      continue;
    }
    const alt = dokument.tabellen[k.tabelle][k.zeile];
    let ziel = null;
    const s = schl(k.tabelle, alt);
    if (s) {
      ziel = neueZeilen.get(s) || null;
    } else if (!istBlatt(k.tabelle)
      && Array.isArray(tabellen[k.tabelle]) && tabellen[k.tabelle][k.zeile]) {
      // DEFAUT S072-6 — UNE LIGNE DE FEUILLE SANS CLE NE SE RETROUVE PAS PAR
      // SA POSITION. Les lignes d une feuille (`blatt1`, `blatt2`…) sont des
      // PERSONNES a des JOURS, et leur clé vient de la ligne elle-meme. Quand
      // elle manque — un nom vide, un jour vide, une ligne corrigee a la main
      // — le code retombait sur le MEME INDEX dans le brouillon neuf. Or le
      // plan deplace les lignes : un jour ajoute, une personne retiree, et la
      // correction se reposait sur la ligne D UNE AUTRE PERSONNE, avec sa
      // provenance et sa date. Une correction perdue se voit ; une correction
      // posee chez le voisin se signe. Sans cle, la correction part donc dans
      // `ohneZeile`, ou la coordination la retrouve. Les autres tables, qui
      // n ont pas de clé par nature, gardent le repli par position.
      ziel = { t: k.tabelle, i: k.zeile };
    }
    const datum = tagVon(k.tabelle, alt) || null;
    if (!gewinnt(k, datum)) { ueberholt.push(eintrag); continue; }
    if (!ziel) { ohneZeile.push(eintrag); continue; }
    const r = { ...tabellen[ziel.t][ziel.i] };
    const v = alt[k.feld];
    r[k.feld] = v;
    r.quellen = { ...(r.quellen || {}), [k.feld]: alt.quellen[k.feld] };
    const frei = (Array.isArray(r.frei) ? r.frei : []).filter((f) => f !== k.feld);
    const altFrei = Array.isArray(alt.frei) && alt.frei.includes(k.feld);
    r.frei = altFrei ? [...frei, k.feld] : frei;
    tabellen[ziel.t] = tabellen[ziel.t].slice();
    tabellen[ziel.t][ziel.i] = r;
    behalten.push({ ...eintrag, tabelle: ziel.t, zeile: ziel.i });
  }
  return { felder, tabellen, zuErgaenzen, behalten, ueberholt, ohneZeile, ohneDatum };
}

/** La Vorbereitung déposée pour ce Zeitraum et cette Baustelle : la DERNIÈRE
 *  version de la chaîne, pas la première trouvée. `null` quand la liste n'est
 *  pas lue ou ne la porte pas. */
export function abgelegteVorbereitung(dokumente, periode, baustelleKey = null) {
  const liste = Array.isArray(dokumente) ? dokumente : [];
  // Une Checkliste du même Zeitraum n'est pas une Vorbereitung, et un
  // Leistungsnachweis sur un modèle du système non plus (Wortlaut 449) :
  // seul un modèle qui sort sur l'original de le propriétaire concourt.
  // DEFAUTS S072-7 et S072-8 — « PAS DE LISTE » N EST PAS « TOUTES LES
  // BAUSTELLEN ». Le filtre tenait `!Array.isArray(d.baustellen)` pour un
  // accord : un document ancien, sans tableau `baustellen`, concourait donc
  // pour N IMPORTE QUELLE Baustelle, et avec une version plus haute il
  // GAGNAIT. L etat depose d un chantier se lisait alors sur le document d un
  // autre. Quand une Baustelle est demandee, le document doit la NOMMER.
  const passt = liste.filter((d) => d && d.zeitraum && periode
    && lnwOriginal(d.vorlage)
    && d.zeitraum.von === periode.von && d.zeitraum.bis === periode.bis
    && (!baustelleKey
      || (Array.isArray(baustelleKey) ? (baustelleKey.includes(d.baustelle) || (Array.isArray(d.baustellen) && d.baustellen.some((k) => baustelleKey.includes(k)))) : ((Array.isArray(d.baustellen) && d.baustellen.includes(baustelleKey)) || d.baustelle === baustelleKey))));/* 26.10.2026 — W2 : `normDokument` ne garde pas `baustellen`, la pièce que `nachfuehren` range NOMME son chantier par `baustelle` ; sans ce terme la carte ne retrouvait jamais sa Vorbereitung et « Vorbereitung anlegen » restait un clic mort (rendu « unveraendert »). */ /* W2 (bis) : `baustelleKey` peut être la LISTE des Kästen de la grappe — une pièce nommée par n'importe lequel d'entre eux est la sienne (le planFolger nomme la pièce par le premier, l'écran choisissait un Kasten de la semaine). */
  if (!passt.length) return null;
  return passt.reduce((best, d) => {
    const v = Number(d.version) || 1;
    const bv = Number(best.version) || 1;
    if (v !== bv) return v > bv ? d : best;
    return spaeter(d.erstelltAm, best.erstelltAm) ? d : best;
  });
}

// ============================================================
//  08.10.2026 · Wortlaut 452 — LA FONCTION UNIQUE DES TROIS DOCUMENTS.
//
//  « tout ces document doivent etre connecter et update en echtzeit avec tout
//  modifcation dans le wochenplan..ou par celui qui fait la derniere
//  modification..c est le dernier etat de modification qui est reel et tout
//  doit se recalculer » (le propriétaire, 08.10.2026, 0 h 34).
//
//  `dokumentLetzterStand` est LA porte pure que le Leistungsnachweis, la
//  Checkliste et la Baustellenkontrolle appellent. Elle reçoit le brouillon
//  que le moteur du document vient de tirer du plan (`entwurf`, recalculé à
//  chaque rendu par son propre moteur, selon les manuels de la clause 230),
//  la pièce déposée (`dokument`) et les dates du plan (`planStaende`), et
//  rend :
//    { stand, aktion, inhalt, neueVersion }
//  · `stand` : `letzterStand` (quelle source, quand, par qui, dépassée ?) ;
//  · `aktion` : "anlegen" (rien n'est déposé), "nachziehen" (le plan a
//    changé après la pièce : `inhalt` est à déposer), "aktuell" (la pièce
//    porte le dernier état), "unbekannt" (le plan n'a pas encore de date :
//    on ne sait pas, et on le dit) ;
//  · `inhalt` : `{ felder, tabellen, zuErgaenzen, behalten, ueberholt,
//    ohneZeile, ohneDatum }`, le brouillon du plan sur lequel les
//    corrections plus récentes restent posées, ou `null` ;
//  · `neueVersion` : `true` quand la pièce est signée, figée ou déjà partie :
//    elle reste telle quelle, et la suite se fait sur une version neuve
//    (`dokumentAblage.nachfuehren` le fait déjà).
//  Options : `zeilen` (la matrice du LN, pour lire le jour d'une ligne),
//  `schluessel(tabelle, ligne)` et `tagVon(tabelle, ligne)` pour les
//  documents dont les lignes ne sont pas celles du LN.
// ============================================================
export const STAND_AKTION = Object.freeze({
  ANLEGEN: "anlegen", NACHZIEHEN: "nachziehen", AKTUELL: "aktuell", UNBEKANNT: "unbekannt",
});

export function dokumentLetzterStand({
  entwurf = null, dokument = null, planStaende = [], periode = null,
  zeilen = [], schluessel = null, tagVon = null, jetzt = null,
} = {}) {
  const zeitraum = periode || (entwurf && entwurf.zeitraum) || (dokument && dokument.zeitraum) || null;
  const stand = letzterStand({ planStaende, periode: zeitraum, dokument, jetzt });
  if (!dokument) {
    return { stand, aktion: STAND_AKTION.ANLEGEN, inhalt: null, neueVersion: false };
  }
  const neueVersion = !!(inhaltGesperrt(dokument) || istEingefroren(dokument)
    || (dokument.zustand && dokument.zustand !== Z_ENTWURF && dokument.zustand !== Z_ZU_ERGAENZEN));
  if (stand.veraltet === true && entwurf) {
    return {
      stand, aktion: STAND_AKTION.NACHZIEHEN, neueVersion,
      inhalt: letzterStandInhalt({ entwurf, zeilen, dokument, planStaende, schluessel, tagVon, jetzt }),
    };
  }
  return {
    stand, aktion: stand.veraltet === false ? STAND_AKTION.AKTUELL : STAND_AKTION.UNBEKANNT,
    inhalt: null, neueVersion,
  };
}
