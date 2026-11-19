// ============================================================
//  HOTFIX PLANSPERRE (11.11.2026) — DIE SPERRE, FUNKTION FÜR FUNKTION.
//
//  Demande du propriétaire, mot pour mot : « Hotfix pour le plansperre.. la
//  fonction helfer n a pas de vorausetzung..elle nepasse pas par un filtre. il
//  doit avoir un ecran oú on peut einstellen les paramettre du sperre fonction
//  par fonctions. »
//
//  DIAGNOSTIC (docs/hotfix/plansperre-1111.md) : la Plansperre (`maPlanbar`,
//  verwaltung/logic.js) ne connaît qu'un réglage PAR TYPE de document
//  (`pflicht`, `voraussetzungFuerFunktionen`) et un régime GLOBAL
//  (`dokumentRegel` : « nur_abgelaufen » par défaut). Pour 200 Helfer :
//   · le seul type qui le vise est le « Prüfungsschein 200 HELFER » — et sous
//     « nur_abgelaufen » une pièce MANQUANTE ne bloque personne : un Helfer
//     sans papier passe toujours ;
//   · Bahnarzt et Psycho (Pflicht) ne le ferment pas (hotfix du 10.11).
//  Aucun réglage ne permettait de dire « pour le Helfer, telle pièce est
//  exigée, même absente », sans durcir toute la maison d'un coup.
//
//  CE QUE CE FICHIER AJOUTE — une case par (Funktion × Dokumenttyp), quatre
//  niveaux :
//    aus      la pièce n'est pas exigée pour cette fonction ;
//    hinweis  elle est attendue, son manque se SIGNALE, il ne bloque pas ;
//    sperrt   elle est exigée : périmée / non contrôlée → gesperrt (et absente
//             aussi si le régime de la maison est « auch_fehlend ») ;
//    streng   elle est exigée, et son ABSENCE bloque aussi — pour cette
//             fonction seulement, quel que soit le régime de la maison.
//  Le réglage vit SUR LE TYPE, dans le magasin existant (`state:verwaltung`,
//  `dokumentTypen[]`) : `sperrt` est l'ancienne liste
//  `voraussetzungFuerFunktionen` (lue par la porte client ET par le miroir
//  serveur, sans migration) ; `streng` et `hinweis` sont deux listes neuves
//  (`fehltSperrtFuerFunktionen`, `hinweisFuerFunktionen`), absentes partout
//  tant que personne ne règle rien.
//
//  INTERRUPTEUR AUS : `app_config.read_from["plansperre.je_funktion"] = "ein"`.
//  AUS (absent ou toute autre valeur) : l'écran se lit, ne s'écrit pas, et les
//  deux listes neuves ne sont PAS lues — la porte juge exactement comme avant.
//  Fiche : docs/schalter/plansperre-je-funktion.md.
//
//  Les types que le serveur juge pour un profil sans droit médical
//  (`serverTyp` : catégorie « medizinisch » ou vide) n'acceptent que aus /
//  sperrt : le serveur ne connaît pas les deux niveaux neufs, et deux profils
//  ne doivent pas lire deux règles. Les Pflicht se lisent, ne se règlent pas
//  ici (« Pflicht » ferme toutes les fonctions ; Bahnarzt / Psycho exemptent
//  Helfer, BAE, SAS — décision du 10.11, pflichtAusnahme.js).
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js";   // T40 B : lecteur pur, posé par backendFlag
import { funktionsCode } from "../../lib/funktionen.js";
import { istPflichtAusnahmeTyp, istAusgenommeneFunktion } from "./pflichtAusnahme.js";
import { serverTyp } from "./medizinUrteil.js"; import { entmaskiert } from "./medizinOriginal.js";   // AV-08

export const PLANSPERRE_SCHALTER = "plansperre.je_funktion";

/** L'interrupteur. Une carte illisible = AUS (jamais un blocage par accident). */
export function plansperreJeFunktionAn() {
  try { return readFromKarte()[PLANSPERRE_SCHALTER] === "ein"; } catch { return false; }
}

export const STUFE = Object.freeze({ AUS: "aus", HINWEIS: "hinweis", SPERRT: "sperrt", STRENG: "streng",
  PFLICHT: "pflicht", AUSGENOMMEN: "ausgenommen" });
export const STUFEN_WAEHLBAR = Object.freeze([STUFE.AUS, STUFE.HINWEIS, STUFE.SPERRT, STUFE.STRENG]);
export const STUFE_LABEL = Object.freeze({
  aus: "nicht verlangt",
  hinweis: "Hinweis (sperrt nicht)",
  sperrt: "sperrt (abgelaufen / ungeprüft)",
  streng: "sperrt auch wenn fehlt",
  pflicht: "Pflicht — sperrt alle Funktionen",
  ausgenommen: "Pflicht — für diese Funktion ausgenommen",
});

const code = (x) => funktionsCode(x) || String(x == null ? "" : x).trim().toUpperCase().replace(/\s+/g, " ");
const liste = (typ, feld) => (typ && Array.isArray(typ[feld]) ? typ[feld] : []);
const hat = (typ, feld, c) => liste(typ, feld).some((x) => code(x) === c);

/** Les niveaux qu'une case de ce type peut prendre (Pflicht : aucun). */
export function waehlbareStufen(typ) {
  if (!typ || typ.pflicht) return [];
  return serverTyp(typ) ? [STUFE.AUS, STUFE.SPERRT] : [...STUFEN_WAEHLBAR];
}

/** Le niveau ÉCRIT d'une case (Funktion `fn`, type `typ`). */
export function stufeVon(typ, fn) {
  const c = code(fn);
  if (!typ || !c) return STUFE.AUS;
  if (typ.pflicht) return istPflichtAusnahmeTyp(typ) && istAusgenommeneFunktion(c) ? STUFE.AUSGENOMMEN : STUFE.PFLICHT;
  if (hat(typ, "voraussetzungFuerFunktionen", c)) return hat(typ, "fehltSperrtFuerFunktionen", c) && !serverTyp(typ) ? STUFE.STRENG : STUFE.SPERRT;
  if (hat(typ, "hinweisFuerFunktionen", c) && !serverTyp(typ)) return STUFE.HINWEIS;
  return STUFE.AUS;
}

/** Le type après avoir posé `stufe` sur la case `fn`. Les trois listes restent
 *  disjointes comme il faut : `streng` ⊂ `sperrt`, `hinweis` hors de `sperrt`.
 *  Une liste neuve vide n'est pas écrite si elle n'existait pas (le type d'un
 *  monde qui n'a rien réglé reste octet pour octet le même). */
export function typMitStufe(typ, fn, stufe) {
  const c = code(fn);
  if (!typ || typ.pflicht || !c) throw new Error("Diese Zelle ist nicht einstellbar");
  if (!waehlbareStufen(typ).includes(stufe)) throw new Error("Stufe nicht erlaubt: " + stufe);
  const ohne = (feld) => liste(typ, feld).filter((x) => code(x) !== c);
  const v = ohne("voraussetzungFuerFunktionen"), s = ohne("fehltSperrtFuerFunktionen"), h = ohne("hinweisFuerFunktionen");
  if (stufe === STUFE.SPERRT || stufe === STUFE.STRENG) v.push(c);
  if (stufe === STUFE.STRENG) s.push(c);
  if (stufe === STUFE.HINWEIS) h.push(c);
  const neu = { ...entmaskiert(typ), voraussetzungFuerFunktionen: v };   // AV-08 : jamais le nom masque vers le registre
  for (const [feld, l] of [["fehltSperrtFuerFunktionen", s], ["hinweisFuerFunktionen", h]]) {
    if (l.length || Array.isArray(typ[feld])) neu[feld] = l; else delete neu[feld];
  }
  return neu;
}

/** F-PLAN-01 (reprise 19.11, audit M6 : livré au train 41, jamais posé) — interrupteur NEUF, ÉTEINT.
 *  `read_from["verwaltung:plansperre_zelle_auf_stand_1119"] = "an"` : le magasin pose la case sur le type
 *  ÉCRIT (zelleAufStand). AUS (absent, autre valeur, carte illisible) : exactement comme aujourd'hui.
 *  Fiche : docs/schalter/verwaltung-plansperre-zelle-auf-stand-1119.md */
export const ZELLE_AUF_STAND_SCHALTER = "verwaltung:plansperre_zelle_auf_stand_1119";
export function zelleAufStandAn() {
  try { return readFromKarte()[ZELLE_AUF_STAND_SCHALTER] === "an"; } catch { return false; }
}

/** F-PLAN-01 (audit plan 11.11) — une case se pose sur le type ÉCRIT, pas sur
 *  celui que l'écran a rendu. Deux postes ouverts sur le même type : le second
 *  geste rejouait les listes de son écran périmé et effaçait la case du
 *  premier (faute n°402 refaite). Le magasin relit donc son propre type et y
 *  pose la case nommée par `plansperreZelle`.
 *  - `nurZelle` (l'écran PLANSPERRE — JE FUNKTION) : la case seule, rien d'autre.
 *  - sans lui (un appelant qui envoie le type entier) : les cases du magasin
 *    restent ; une case que l'envoi pose et que le magasin n'a pas s'ajoute.
 *  Sans case, ou type neuf : le type tel quel. */
export function zelleAufStand(typ, dokumentTypen) {
  const z = typ && typ.plansperreZelle;
  if (!z || !typ.id) return typ;
  const alt = (Array.isArray(dokumentTypen) ? dokumentTypen : []).find((t) => t && t.id === typ.id);
  if (!alt) return typ;
  const zc = code(z.funktion);
  let basis = alt;
  if (!z.nurZelle) {
    const codes = new Set(["voraussetzungFuerFunktionen", "fehltSperrtFuerFunktionen", "hinweisFuerFunktionen"].flatMap((f) => liste(typ, f).map(code)));
    for (const c of codes) {
      const s = stufeVon(typ, c);
      if (c && c !== zc && s !== STUFE.AUS && stufeVon(basis, c) === STUFE.AUS && waehlbareStufen(basis).includes(s)) basis = typMitStufe(basis, c, s);
    }
  }
  return { ...typMitStufe(basis, z.funktion, z.stufe), ...(typ.akteur !== undefined ? { akteur: typ.akteur } : {}),
    plansperreZelle: { funktion: z.funktion, stufe: z.stufe } };
}

/** Pour la porte (`maPlanbar`) : les fonctions de `schluessel` (clés déjà
 *  normalisées) pour lesquelles l'ABSENCE de ce type bloque. AUS : []. */
export function strengFuer(typ, schluessel) {
  if (!plansperreJeFunktionAn() || !typ || typ.pflicht || serverTyp(typ) || !Array.isArray(schluessel)) return [];
  return schluessel.filter((k) => hat(typ, "fehltSperrtFuerFunktionen", k) && hat(typ, "voraussetzungFuerFunktionen", k));
}

/** Pour la porte : les fonctions de `schluessel` pour lesquelles ce type est un
 *  simple Hinweis (jamais une sperre). AUS : []. */
export function hinweisFuer(typ, schluessel) {
  if (!plansperreJeFunktionAn() || !typ || typ.pflicht || serverTyp(typ) || !Array.isArray(schluessel)) return [];
  return schluessel.filter((k) => hat(typ, "hinweisFuerFunktionen", k) && !hat(typ, "voraussetzungFuerFunktionen", k));
}

/** Les Hinweise d'un homme (niveau `hinweis`) : pour chaque type dont la case
 *  est « Hinweis » sur une de ses fonctions, et qu'aucun exemplaire valable ET
 *  contrôlé ne couvre, une ligne de la forme d'un motif de `maPlanbar`
 *  (`hinweis: true`). Elle ne ferme rien. Les règles de date et de contrôle
 *  sont celles de la porte, passées par l'appelant (`tageBis`,
 *  `dokumentPruefung`) pour ne pas les recopier. AUS : []. */
export function hinweiseBerechnen(maDokumente, dokumentTypen, schluessel, now, { tageBis, dokumentPruefung }) {
  if (!plansperreJeFunktionAn() || !Array.isArray(schluessel) || !schluessel.length) return [];
  const aus = [];
  for (const t of dokumentTypen || []) {
    const fn = hinweisFuer(t, schluessel);
    if (!fn.length) continue;
    let best = null;
    for (const d of maDokumente || []) {
      if (!d || d.deletedAt || d.typId !== t.id) continue;
      const gueltig = !d.ablaufAm || tageBis(d.ablaufAm, now) >= 0;
      const pruef = dokumentPruefung(d);
      const zaehlt = gueltig && pruef === "geprueft";
      if (!best || (zaehlt && !best.zaehlt)
        || (zaehlt === best.zaehlt && String(d.ablaufAm || "") > String(best.d.ablaufAm || ""))) best = { d, gueltig, pruef, zaehlt };
    }
    if (best && best.zaehlt) continue;
    aus.push({ dokumentId: best ? best.d.id : null, typId: t.id, typName: t.name, funktionen: fn, hinweis: true,
      ...(!best ? { fehlt: true } : best.gueltig ? { pruef: best.pruef } : best.d.ablaufAm ? { ablaufAm: best.d.ablaufAm } : {}) });
  }
  return aus;
}
