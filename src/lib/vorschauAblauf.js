// ============================================================
//  S2 · VORSCHAU — UNE PIÈCE QUI ARRIVE À ÉCHÉANCE, ET LES VACATIONS QU'ELLE
//  TOUCHE.
//
//  CE QUE LE CONCEPT DEMANDE (30.09.2026, Wortlaut 268 et Wortlaut 274 —
//  « c est uniquement l version 1 de chaque md document que u vas executer » ;
//  `docs/KONZEPT-SMART-MITDENKEN-CONCRET-FR-2026-09-30.md` version 1, §2, et
//  `docs/KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md` version 1, §8) :
//
//    « Une pièce obligatoire expire le 11 octobre. La personne est déjà prévue
//      comme SA sur cinq vacations entre le 12 et le 16 octobre. Dans
//      Verwaltung, on voit l'échéance. Avec Vorschau, Josan en montre
//      immédiatement la conséquence … Cinq vacations SA en KW 42 sont
//      concernées. Le renouvellement n'est pas documenté. Responsable :
//      Verwaltung. L'Einsatzleiter doit préparer une solution de remplacement
//      si le renouvellement ne couvre pas ces dates. »
//
//    §8 : « Une affectation prévue dans dix jours est contrôlée à cette date
//      future, y compris les qualifications qui expireront entre-temps … Elle
//      ne présente pas automatiquement une personne comme disponible parce que
//      son planning n'a pas été lu … Une simulation ne modifie pas le réel. »
//
//  ────────────────────────────────────────────────────────────────────
//  CE FICHIER NE JUGE PAS UNE SECONDE FOIS LA VALIDITÉ D'UNE PIÈCE.
//
//  La maison porte DEUX juges, et ils restent les seuls :
//   · `maPlanbar(maDokumente, dokumentTypen, [funktion], DATE, einstellungen)`
//     (`modules/verwaltung/logic.js`) juge les documents du dossier personnel
//     À UNE DATE, par TYPE (« ce qui compte est de posséder un exemplaire
//     ENCORE VALABLE, l'historique n'a pas à punir ») ;
//   · `qualifikationFuer(qualis, nom, funktion, DATE, maId)`
//     (`lib/planungsAssistent.js`) juge le titre d'une fonction à une date,
//     avec ses quatre mots (`ja`, `fehlt`, `abgelaufen`, `unbekannt`).
//
//  La Vorschau les APPELLE, à la date de chaque Schicht future. Un troisième
//  juge aurait divergé des deux premiers au premier correctif — c'est la leçon
//  que `KOORD_ROLLEN` et « en formation en deux implémentations » ont déjà
//  coûtée à cette maison. Ce fichier LIT, RELIE et NOMME ; il ne décide rien.
//
//  ────────────────────────────────────────────────────────────────────
//  TROIS ÉTATS, JAMAIS DEUX.
//
//  « Une pièce dont la validité est inconnue n'est PAS valable, et elle n'est
//  pas non plus échue : elle est inconnue, et la Vorschau l'écrit ainsi. »
//  `ABLAUF_STAND` porte donc les trois mots, et `unbekannt` n'est jamais
//  rabattu sur l'un des deux autres. C'est le n°450 (« un inconnu montré comme
//  un fait ») appliqué à l'échéance, et la règle 4 du concept « entreprise
//  vivante » (« une ignorance visible … ne produit ni zéro, ni preuve de
//  conformité, ni absence supposée »).
//
//  Et `null` N'EST PAS `[]` : quand aucune source de pièces n'a été lue, ou
//  quand le plan n'a pas été lu, `dossiers` vaut `null` — on ne sait rien, et
//  la file écrit « nicht gemessen » plutôt que « rien n'arrive à échéance ».
//  Une lecture partielle, elle, rend ce qu'elle sait ET nomme ce qui manque
//  (`stand.fehlendeQuellen`), comme `zaehlerUnvollstaendig` le fait des
//  compteurs de menu.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUI N'ENTRE PAS DANS LA VORSCHAU, ET POURQUOI.
//
//   · UNE PIÈCE JAMAIS DÉPOSÉE (`fehlt`). Ce n'est pas une pièce qui arrive à
//     échéance : c'est une obligation sans preuve, et son registre est celui
//     des obligations (mission S1, concept « entreprise vivante » §5). La
//     Vorschau ne le double pas.
//   · UNE PIÈCE VALABLE MAIS NON CONTRÔLÉE (`pruef`). Un contrôle ouvert n'est
//     pas une échéance ; la règle `kontrolle_offen` de la file le dit déjà.
//   · UNE PIÈCE SANS DATE DE FIN. Le juge existant tient un document sans
//     `ablaufAm` pour valable (« `!d.ablaufAm || tageBis(...) >= 0` ») ; la
//     Vorschau ne retourne pas cette décision en « inconnu ». Elle marque la
//     pièce `befristet: false` et passe. Ce qui devient `unbekannt`, c'est une
//     date ILLISIBLE, une personne que l'effectif ne porte pas, ou une source
//     qui n'a pas répondu — trois ignorances réelles, pas une décision prise.
//
//  ────────────────────────────────────────────────────────────────────
//  LA VORSCHAU PRÉVIENT ; ELLE NE BLOQUE PAS.
//
//  Aucune écriture, aucune réaffectation, aucun retrait de droit : « une
//  simulation ne modifie pas le réel » (§8). Les trois actions du §2 sont des
//  OUVERTURES d'écrans existants, et le dossier dit la conséquence pour
//  l'Einsatzleitung au lieu de la trancher à sa place.
//
//  ────────────────────────────────────────────────────────────────────
//  L'HORIZON EST UN PARAMÈTRE, PAS UN NOMBRE ÉCRIT DANS LE CODE.
//
//  Trente jours est la valeur DE DÉPART (§7 du concept Smart : « l'horizon par
//  défaut (trente jours ?) » — la question est posée à Proprietaire, pas tranchée
//  ici). Elle se lit par `vorschauHorizont(sd)` exactement comme la maison lit
//  déjà `dokumentRegel(sd)` : la valeur réglée si elle est connue, sinon le
//  défaut nommé. Un appelant peut passer `horizontTage` à la main (un banc
//  fixe ainsi son horizon sans toucher aux réglages).
//
//  ────────────────────────────────────────────────────────────────────
//  CE FICHIER EST PUR. Aucune I/O, aucun React, aucun `Date.now()` implicite :
//  l'instant arrive par `jetzt`, et un banc peut donc le fixer. Aucun `|| {}`
//  sur un champ absent.
// ============================================================
import { isoDay, dayDate, isoWeek, revDate } from "./dates.js";
import { geplanteSchicht } from "./woche.js"; import { weekEinsaetzeGemerkt as weekEinsaetze } from "./weekEinsaetzeCache.js"; import { wocheBeruehrt } from "./start1223/istWoche.js";   // VITESSE 1218 : une fois par semaine et par état du monde (copies), même résultat
import { clean, slug, namensSchluessel } from "./format.js"; import { nichtAntretenPruefer, personenLage } from "../modules/abwesenheit/trittAn1224.js";
import { funktionsCode, funktionsKuerzel, mitStandardFunktion } from "./funktionen.js";
import { maByName } from "./lohn.js";
import { qualifikationFuer, scheineFuer, qualisMitDokumenten } from "./planungsAssistent.js";
import { maPlanbar, funktionenVon, dokumentPruefung } from "../modules/verwaltung/logic.js";

const text = (v) => String(v == null ? "" : v).trim();

// ------------------------------------------------------------
//  LES TROIS ÉTATS, ET LE VOCABULAIRE FERMÉ.
// ------------------------------------------------------------
/** Les trois états d'une pièce face à une date. Les deux premiers mots sont
 *  ceux de `qualifikationFuer` (`ja`, `abgelaufen`) : la Vorschau ne crée pas
 *  un troisième vocabulaire pour la même question. `unbekannt` est son mot,
 *  et il ne se rabat sur aucun des deux autres. */
export const ABLAUF_STAND = Object.freeze({
  GUELTIG: "ja",
  ABGELAUFEN: "abgelaufen",
  UNBEKANNT: "unbekannt",
});
export const ABLAUF_STAENDE = Object.freeze([
  ABLAUF_STAND.GUELTIG, ABLAUF_STAND.ABGELAUFEN, ABLAUF_STAND.UNBEKANNT,
]);

/** D'où vient la pièce. Deux autorités, nommées : le dossier personnel
 *  (`maDokumente` + `dokumentTypen`) et le registre des titres (`qualis`). */
export const STUECK_QUELLE = Object.freeze({
  DOKUMENT: "maDokument",
  SCHEIN: "qualifikation",
});

/** Pourquoi la validité est inconnue. Un motif, jamais un silence (décision du
 *  09.08 : « un refus exige son motif »). */
export const UNBEKANNT_GRUND = Object.freeze({
  QUELLE_NICHT_GELESEN: "quelle_nicht_gelesen",
  PERSON_NICHT_IM_STAMM: "person_nicht_im_stamm",
  DATUM_UNLESBAR: "datum_unlesbar",
});

/** L'état du renouvellement. Trois valeurs, comme partout : documenté, pas
 *  documenté, inconnu. L'AUTORITÉ est la source des pièces — c'est elle qui
 *  sait si un exemplaire encore valable existe. Le Datencenter ne peut
 *  qu'ouvrir un DOUTE (une fassung plus récente qu'il porte et que la source
 *  ne connaît pas) ; il ne ferme jamais un manque, et une pièce reçue mais non
 *  contrôlée ne devient pas une preuve (§5 du concept « entreprise
 *  vivante » : « elle ne transforme jamais une preuve absente en preuve
 *  reçue »). */
export const ERNEUERUNG = Object.freeze({
  DOKUMENTIERT: "dokumentiert",
  NICHT_DOKUMENTIERT: "nicht_dokumentiert",
  UNBEKANNT: "unbekannt",
});

/** Le responsable que le concept nomme, au mot près : « Responsable :
 *  Verwaltung ». Ce n'est pas un profil inventé ici — c'est une clé de la
 *  matrice des droits (`roles.js`). */
export const VORSCHAU_VERANTWORTLICH = "verwaltung";

// ------------------------------------------------------------
//  L'HORIZON — PARAMÈTRE, AVEC SON DÉFAUT NOMMÉ.
// ------------------------------------------------------------
export const VORSCHAU_HORIZONT_STANDARD = 30;
export const VORSCHAU_HORIZONT_MIN = 1;
export const VORSCHAU_HORIZONT_MAX = 365;

/** L'horizon effectif, en jours : la valeur réglée si elle est lisible et dans
 *  les bornes, sinon le défaut. La MÊME forme que `dokumentRegel(sd)`, pour
 *  qu'un réglage se lise partout de la même façon. */
export function vorschauHorizont(einstellungen) {
  const v = einstellungen && einstellungen.vorschauHorizontTage;
  const n = Number(v);
  if (!Number.isFinite(n)) return VORSCHAU_HORIZONT_STANDARD;
  const g = Math.trunc(n);
  if (g < VORSCHAU_HORIZONT_MIN || g > VORSCHAU_HORIZONT_MAX) return VORSCHAU_HORIZONT_STANDARD;
  return g;
}

/** Le libellé du réglage, pour l'écran des paramètres. La phrase est une clé
 *  de dictionnaire : le NOMBRE voyage à côté (règle S74, et `tt()` sait garder
 *  un « (30) » en queue). */
export const VORSCHAU_HORIZONT_LABEL = "Vorschau: Horizont in Tagen";

// ------------------------------------------------------------
//  LES TROIS ACTIONS DU §2, AU MOT PRÈS.
//
//  « Examiner le renouvellement » · « Chercher des remplaçants pour ces cinq
//  vacations » · « Ouvrir les affectations concernées ».
//
//  LES PHRASES SONT NUES, LE NOMBRE VOYAGE À CÔTÉ. C'est la règle S74 du
//  05.09, et elle est mesurable : `tt()` cherche la clé entière puis garde un
//  « (5) » en queue (`i18n.js`, « TITEL (3) → TITEL traduire, Zusatz
//  behalten »). Une clé « Ersatz für diese fünf Schichten suchen » n'existerait
//  dans aucun dictionnaire et sortirait en allemand dans les cinq autres
//  langues.
//
//  CHAQUE ACTION OUVRE UN ÉCRAN QUI EXISTE (`ziel` est une vue que `goto()`
//  sait déjà ouvrir) et porte le CONTEXTE dont l'hôte a besoin pour viser le
//  bon jour et la bonne fonction. Un bouton qui n'ouvrirait rien serait un
//  bouton sans effet mesurable (S38).
// ------------------------------------------------------------
export const VORSCHAU_AKTION = Object.freeze({
  ERNEUERUNG: "erneuerung_pruefen",
  ERSATZ: "ersatz_suchen",
  EINSAETZE: "einsaetze_oeffnen",
});

export const VORSCHAU_AKTION_LABEL = Object.freeze({
  [VORSCHAU_AKTION.ERNEUERUNG]: "Erneuerung prüfen",
  [VORSCHAU_AKTION.ERSATZ]: "Ersatz für diese Schichten suchen",
  [VORSCHAU_AKTION.EINSAETZE]: "Betroffene Einsätze öffnen",
});

/** La vue propriétaire de chaque action. « Examiner le renouvellement » ouvre
 *  Verwaltung (`dokumente`, la vue que `ma_nicht_planbar` vise déjà) ; les deux
 *  autres ouvrent le plan — l'assistant pour la fonction et le jour, le
 *  Wochenplan pour la semaine. */
export const VORSCHAU_AKTION_ZIEL = Object.freeze({
  [VORSCHAU_AKTION.ERNEUERUNG]: "dokumente",
  [VORSCHAU_AKTION.ERSATZ]: "plan",
  [VORSCHAU_AKTION.EINSAETZE]: "plan",
});

/** La phrase d'une action, prête pour `tt()` : la clé nue, et le compte en
 *  queue quand il y en a un. */
export function aktionLabel(aktion) {
  const a = aktion && typeof aktion === "object" ? aktion : {};
  const basis = VORSCHAU_AKTION_LABEL[a.code] || "";
  if (!basis) return "";
  return a.anzahl == null ? basis : `${basis} (${a.anzahl})`;
}

// ------------------------------------------------------------
//  LES PHRASES DU DOSSIER.
//
//  Elles sont NUES — ni nombre, ni nom de personne, ni nom de chantier : la
//  phrase reste une clé de dictionnaire, et les noms voyagent dans les champs
//  (`person`, `schichten`). C'est la règle que la file applique déjà à ses
//  vingt et une règles.
// ------------------------------------------------------------
export const VORSCHAU_TEXT = Object.freeze({
  ABGELAUFEN: "Nachweis läuft vor einer geplanten Schicht ab",
  UNBEKANNT: "Gültigkeit eines Nachweises ist unbekannt — geplante Schichten betroffen",
  FOLGE: "Die Einsatzleitung muss einen Ersatz vorbereiten, falls die Erneuerung diese Tage nicht deckt.",
  ERNEUERUNG_NICHT_DOKUMENTIERT: "Die Erneuerung ist nicht dokumentiert.",
  ERNEUERUNG_UNBEKANNT: "Ob erneuert wurde, ist nicht bekannt.",
  ERNEUERUNG_DOKUMENTIERT: "Eine Erneuerung liegt vor — sie ist noch nicht geprüft.",
});

// ------------------------------------------------------------
//  LA LECTURE DU PLAN.
//
//  Ce que la Vorschau sait d'une vacation, et ce qu'elle ne sait pas. Le `sid`
//  de la cellule NE VOYAGE PAS avec l'Einsatz (`woche.js`, F1 · 29.09 : « la
//  question appartient à F1 ; elle est posée, pas tranchée ici »). La vacation
//  est donc nommée par l'identifiant de l'Einsatz (`<semaine>_<bloc>_<jour>_<ligne>`)
//  ET par ses faits : le jour, le chantier, la fonction. `sid: null` dit que
//  l'identité de Schicht n'a pas été lue — jamais une chaîne fabriquée.
// ------------------------------------------------------------
function planSchichten(weeks, { vonIso, bisIso }, jetzt, mitarbeiter) {
  const out = [];
  for (const w of weeks) {
    if (!w || typeof w !== "object" || !wocheBeruehrt(w, vonIso, bisIso)) continue;
    const weg = nichtAntretenPruefer({ monday: w.monday, jetzt, lage: { ...personenLage(), mitarbeiter } });   // 24.12 : ausgetreten, abwesend, Schicht zu Ende → kein Alarm
    for (const e of weekEinsaetze(w)) {
      // Une Schicht annulée ne concerne plus personne : la même règle que
      // `arbzgMap` et `tuerLage` appliquent déjà (n°177).
      if (!geplanteSchicht(e) || weg(e)) continue;
      const name = clean(e.name);
      if (!name) continue;
      const d = dayDate(w.monday, e.tag);
      const iso = d ? isoDay(d) : "";
      // Sans date lisible, on ne peut pas juger une pièce « à cette date » :
      // la vacation n'entre pas dans la fenêtre, et `stand` le compte.
      if (!iso) { out.push({ unlesbar: true, name, weekTag: text(w.tag) }); continue; }
      if (iso < vonIso || iso > bisIso) continue;
      out.push({
        einsatzId: text(e.id),
        sid: null,
        name,
        maId: text(e.maId),
        baustelle: text(e.baustelle),
        funktion: text(e.funktion),
        funktionKurz: funktionsKuerzel(funktionsCode(e.funktion)) || text(e.funktion),
        zweitfunktion: text(e.zweitfunktion),
        tag: iso,
        datum: d,
        kw: isoWeek(d),
        weekTag: text(w.tag),
        tagIndex: Number(e.tag),
        von: text(e.von),
        bis: text(e.bis),
      });
    }
  }
  return out;
}

/** La fenêtre de la Vorschau : d'aujourd'hui (inclus) à l'horizon (inclus).
 *  Le jour même en fait partie : une vacation de ce soir dont la pièce est
 *  tombée ce matin est précisément le cas que personne ne voit. */
function fenster(jetzt, horizontTage) {
  const d = revDate(jetzt);
  if (!d) return null;
  const von = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const bis = new Date(von);
  bis.setDate(bis.getDate() + horizontTage);
  return { von, bis, vonIso: isoDay(von), bisIso: isoDay(bis) };
}

// ------------------------------------------------------------
//  LES PIÈCES D'UNE PERSONNE, JUGÉES À LA DATE DE CHAQUE VACATION.
// ------------------------------------------------------------
/** Une date lisible, ou `null`. Une date ILLISIBLE n'est pas une absence de
 *  date : elle rend la validité inconnue, et le dossier le dit. */
function tagIso(v) {
  const s = text(v);
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const d = revDate(s);
  return d ? isoDay(d) : "";
}

/** Les documents du dossier personnel, jugés PAR `maPlanbar` à la date de
 *  chaque vacation. On ne garde que les motifs qui portent une ÉCHÉANCE
 *  (`ablaufAm`) : un `fehlt` et un `pruef` ne sont pas des pièces qui arrivent
 *  à échéance, et leurs règles existent ailleurs. */
function dokumenteJeStueck(docs, typen, einstellungen, schichten, maId = null, eigene = []) {
  const stuecke = new Map();
  for (const s of schichten) {
    const lage = maPlanbar(docs, typen, s.funktion ? [s.funktion] : mitStandardFunktion(eigene), s.datum, einstellungen, { maId });   // DROITS-FUITES B2 : la personne · LOT I (11.11.2026) : Schicht sans fonction = les fonctions inscrites de l'homme, Helfer à défaut — comme la porte (darfEingeplantWerden)
    for (const g of lage.gruende) {
      if (!g || !g.ablaufAm) continue;             // ni « fehlt », ni « pruef »
      const key = `${STUECK_QUELLE.DOKUMENT}|${text(g.dokumentId) || text(g.typName)}`;
      const vorher = stuecke.get(key);
      if (vorher) { vorher.schichten.push(s); continue; }
      stuecke.set(key, {
        key,
        quelle: STUECK_QUELLE.DOKUMENT,
        dokumentId: text(g.dokumentId) || null,
        name: text(g.typName), ...medizinFeld(typen, g.typId, g.typName),
        gueltigBis: tagIso(g.ablaufAm) || null,
        stand: tagIso(g.ablaufAm) ? ABLAUF_STAND.ABGELAUFEN : ABLAUF_STAND.UNBEKANNT,
        grund: tagIso(g.ablaufAm) ? null : UNBEKANNT_GRUND.DATUM_UNLESBAR,
        funktionen: Array.isArray(g.funktionen) ? g.funktionen.slice() : [],
        schichten: [s],
      });
    }
  }
  return [...stuecke.values()];
}

/** Les titres (Scheine) de la personne, jugés par `qualifikationFuer` à la
 *  date de chaque vacation. `fehlt` et `unbekannt` ne sont PAS notre sujet :
 *  le premier est une obligation sans preuve, le second une fonction sans
 *  exigence répertoriée. Seul `abgelaufen` ouvre un dossier — et un titre dont
 *  la date de fin est illisible le rend `unbekannt`. */
function scheineJeStueck(qualis, name, maId, schichten, gedeckt = qualis) {
  // C2-BAUSTELLE-GANZ 23.12.2026 : `gedeckt` = die Scheine UND die geprüften Dokumente (`qualisMitDokumenten`, wie die Tür
  // des Wochenplans). Sonst blieb ein alter Schein « nicht erneuert », obwohl sein neues Dokument geprüft im Kasten liegt.
  const stuecke = new Map();
  for (const s of schichten) {
    if (!s.funktion) continue;
    const stand = qualifikationFuer(gedeckt, name, s.funktion, s.datum, maId);
    if (stand !== ABLAUF_STAND.ABGELAUFEN) continue;
    const treffer = scheineFuer(qualis, name, s.funktion, maId);
    // `abgelaufen` implique que `passt` n'est pas vide : la branche vide
    // rendrait `fehlt`. On garde la garde quand même — elle ne coûte rien et
    // un appelant futur pourrait appeler les deux fonctions séparément.
    const passt = (treffer && treffer.passt) || [];
    if (!passt.length) continue;
    // Le titre le PLUS RÉCENT fait foi : c'est celui que la Verwaltung
    // renouvelle, et `qualifikationFuer` juge déjà sur « un seul titre valable
    // suffit ».
    const neueste = passt.slice().sort(
      (a, b) => String(a.ablauf || "") < String(b.ablauf || "") ? -1 : 1).slice(-1)[0];
    const key = `${STUECK_QUELLE.SCHEIN}|${text(neueste.id) || text(neueste.name)}`;
    const vorher = stuecke.get(key);
    if (vorher) {
      if (!vorher.schichten.some((x) => x.einsatzId === s.einsatzId)) vorher.schichten.push(s);
      continue;
    }
    const iso = tagIso(neueste.ablauf);
    stuecke.set(key, {
      key,
      quelle: STUECK_QUELLE.SCHEIN,
      dokumentId: text(neueste.id) || null,
      name: text(neueste.name),
      gueltigBis: iso || null,
      stand: iso ? ABLAUF_STAND.ABGELAUFEN : ABLAUF_STAND.UNBEKANNT,
      grund: iso ? null : UNBEKANNT_GRUND.DATUM_UNLESBAR,
      funktionen: [funktionsCode(s.funktion) || text(s.funktion)],
      schichten: [s],
    });
  }
  return [...stuecke.values()];
}

// ------------------------------------------------------------
//  LE DOUTE QUE LE DATENCENTER PEUT OUVRIR.
//
//  Le lecteur pur du Datencenter (`lib/dokument/leser.js`) porte, pour chaque
//  pièce, sa période de validité (`gueltig.bis`) et sa RÉCEPTION
//  (`eingangAm`, `null` quand elle est inconnue). Si une fassung plus récente
//  y figure pour cette personne et couvre la première vacation concernée,
//  alors « le renouvellement n'est pas documenté » devient une phrase qu'on ne
//  peut plus écrire : on ne sait pas. Le dossier passe à `unbekannt` et nomme
//  la pièce du Datencenter.
//
//  L'INVERSE N'EST JAMAIS VRAI : une pièce au Datencenter ne FERME pas le
//  manque. La source des pièces reste l'autorité, et une réception sans
//  contrôle n'est pas une preuve.
// ------------------------------------------------------------
function datencenterZweifel(eintraege, maId, stueck, erstesIso) {
  if (!Array.isArray(eintraege) || !maId || !erstesIso) return null;
  const grenze = stueck.gueltigBis || "";
  for (const e of eintraege) {
    if (!e || e.geloescht) continue;
    const trifft = (e.zeiger || []).some((z) => z && !z.geschlossenAm
      && z.ziel && z.ziel.art === "person" && text(z.ziel.id) === maId);
    if (!trifft) continue;
    const bis = e.gueltig ? tagIso(e.gueltig.bis) : "";
    if (!bis || bis < erstesIso) continue;
    if (grenze && bis <= grenze) continue;     // pas plus récente que la pièce jugée
    return {
      wurzel: text(e.wurzel) || null,
      name: text(e.name) || null,
      gueltigBis: bis,
      // `null` = la réception n'est pas connue (le lecteur le dit ainsi pour
      // les pièces dont la source ne porte qu'une date d'émission).
      eingangAm: e.eingangAm || null,
      bearbeitung: (e.zustand && text(e.zustand.bearbeitung)) || null,
    };
  }
  return null;
}

/** Liegt für DIESES Papier schon ein neueres im Kasten, das die erste Schicht deckt und nur noch auf die Prüfung wartet ?
 *  Ein geprüftes schliesst das Dossier ganz (oben, `gedeckt`) ; ein « ungültig » zählt nicht. Der Satz
 *  ERNEUERUNG_DOKUMENTIERT stand seit S2 bereit, wurde aber nie gesagt. */
function erneuerungLiegtVor(maDokumente, dokumentTypen, maId, stueck, erstesIso) {
  if (!maId || !erstesIso || stueck.stand !== ABLAUF_STAND.ABGELAUFEN) return false;
  const altesDok = maDokumente.find((d) => d && text(d.id) === stueck.dokumentId);
  const name = namensSchluessel(stueck.name);
  const typIds = new Set(dokumentTypen.filter((t) => t && (altesDok ? t.id === altesDok.typId : (name && namensSchluessel(t.name) === name))).map((t) => t.id));
  return maDokumente.some((d) => {
    if (!d || d.deletedAt || text(d.mitarbeiterId) !== maId || !typIds.has(d.typId) || text(d.id) === stueck.dokumentId) return false;
    if (dokumentPruefung(d) !== "ungeprueft") return false;
    const bis = tagIso(d.ablaufAm);
    return text(d.ablaufAm) ? (!!bis && bis >= erstesIso) : true;
  });
}

// ------------------------------------------------------------
//  LE DOSSIER — UN PAR PERSONNE ET PAR PIÈCE.
// ------------------------------------------------------------
function dossierBauen({ person, stueck, horizont, zweifel, liegtVor = false }) {
  const schichten = stueck.schichten.slice().sort(
    (a, b) => (a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : a.einsatzId < b.einsatzId ? -1 : 1));
  const erste = schichten[0] || null;
  const kws = [...new Set(schichten.map((s) => s.kw))];   // Zeitfolge der Schichten : KW 53 steht vor KW 1 (C2 23.12)
  const funktionen = [...new Set(schichten.map((s) => s.funktionKurz).filter(Boolean))];
  const erneuerung = liegtVor ? ERNEUERUNG.DOKUMENTIERT : zweifel
    ? ERNEUERUNG.UNBEKANNT
    : (stueck.stand === ABLAUF_STAND.UNBEKANNT ? ERNEUERUNG.UNBEKANNT : ERNEUERUNG.NICHT_DOKUMENTIERT);
  return {
    // L'identifiant est DÉTERMINISTE et ne bouge pas quand l'écran change :
    // la personne (son identifiant d'abord, son nom à défaut — doctrine U0.1)
    // et la pièce.
    id: `${person.schluessel}|${stueck.key}`,
    person: { name: person.name, maId: person.maId || null },
    stueck: {
      quelle: stueck.quelle,
      dokumentId: stueck.dokumentId,
      name: stueck.name, ...typMarke(stueck),
      gueltigBis: stueck.gueltigBis,
      befristet: !!stueck.gueltigBis,
      stand: stueck.stand,
      grund: stueck.grund,
      funktionen: stueck.funktionen,
    },
    erneuerung: {
      stand: erneuerung,
      // Ce que le Datencenter montre, quand il montre quelque chose. `null`
      // veut dire « il n'a rien montré », jamais « il n'y a rien ».
      datencenter: zweifel,
    },
    verantwortlich: VORSCHAU_VERANTWORTLICH,
    folge: VORSCHAU_TEXT.FOLGE,
    schichten,
    anzahl: schichten.length,
    kws,
    funktionen,
    erste: erste ? { tag: erste.tag, baustelle: erste.baustelle, weekTag: erste.weekTag } : null,
    horizont,
    aktionen: [
      { code: VORSCHAU_AKTION.ERNEUERUNG, ziel: VORSCHAU_AKTION_ZIEL[VORSCHAU_AKTION.ERNEUERUNG],
        anzahl: null,
        kontext: { maId: person.maId || null, name: person.name, dokumentId: stueck.dokumentId } },
      { code: VORSCHAU_AKTION.ERSATZ, ziel: VORSCHAU_AKTION_ZIEL[VORSCHAU_AKTION.ERSATZ],
        anzahl: schichten.length,
        kontext: erste
          ? { weekTag: erste.weekTag, tag: erste.tagIndex, datum: erste.tag, funktion: erste.funktion }
          : null },
      { code: VORSCHAU_AKTION.EINSAETZE, ziel: VORSCHAU_AKTION_ZIEL[VORSCHAU_AKTION.EINSAETZE],
        anzahl: schichten.length,
        kontext: erste ? { weekTag: erste.weekTag } : null },
    ],
  };
}

// ------------------------------------------------------------
//  LA VORSCHAU.
// ------------------------------------------------------------
/**
 *  @param {object} arg
 *  @param {Array|null} arg.weeks         `state:weeks` — `null` = non lu.
 *  @param {object|null} arg.sd           Stammdaten : l'effectif et le réglage.
 *  @param {Array|null} arg.maDokumente   le dossier personnel — `null` = non lu.
 *  @param {Array|null} arg.dokumentTypen les types et leur régime — `null` = non lu.
 *  @param {Array|null} arg.qualis        `state:qualis` — `null` = non lu.
 *  @param {Array|null} arg.dokumente     les entrées du Datencenter (`dokumentLeser`) — facultatif.
 *  @param {object|null} arg.pflichten    l'API du registre des obligations (S1) — facultatif.
 *  @param {string|Date} arg.jetzt        l'instant. Sans lui, rien n'est jugeable.
 *  @param {number|null} arg.horizontTage l'horizon, en jours. Absent : le réglage, puis le défaut.
 *  @returns {{dossiers:Array|null, stand:object, horizont:object|null}}
 */
export function ablaufVorschau({
  weeks = null, sd = null, maDokumente = null, dokumentTypen = null,
  qualis = null, dokumente = null, pflichten = null,
  jetzt = null, horizontTage = null, maFunktionen = null,
} = {}) {
  // `Number(null)` VAUT ZÉRO, ET C'EST UN PIÈGE MESURÉ : un appelant qui ne
  // passe pas d'horizon recevait une fenêtre de zéro jour, donc « rien
  // n'arrive à échéance » — un faux vert parfait. L'absence se teste avant la
  // conversion, jamais après.
  const horizontJe = (horizontTage === null || horizontTage === undefined || horizontTage === "")
    ? Math.min(VORSCHAU_HORIZONT_MAX, Math.max(VORSCHAU_HORIZONT_MIN, Math.trunc(q1FristWirkt("vorwarnung", "nachweis", vorschauHorizont(sd), { einheit: "tage", profil: "verwaltung" }))))   // Q1 #70 (zwilling:q1_konzept_1213) : la Frist du Regler, sinon les Stammdaten ; AUS : vorschauHorizont(sd)
    : (Number.isFinite(Number(horizontTage))
      // S088-2 — LE PLAFOND NE GARDAIT QUE LE REGLAGE, PAS L'APPEL. Le MIN
      // s'appliquait aux deux, le MAX a la seule valeur rangee : un appelant
      // pouvait demander dix mille jours et faire parcourir a la maison une
      // fenetre que le reglage interdit. Meme borne des deux cotes.
      ? Math.min(VORSCHAU_HORIZONT_MAX,
        Math.max(VORSCHAU_HORIZONT_MIN, Math.trunc(Number(horizontTage))))
      : vorschauHorizont(sd));
  const f = fenster(jetzt, horizontJe);
  const fehlendeQuellen = [];
  if (!Array.isArray(weeks)) fehlendeQuellen.push("weeks");
  if (!Array.isArray(maDokumente) || !Array.isArray(dokumentTypen)) fehlendeQuellen.push("maDokumente");
  if (!Array.isArray(qualis)) fehlendeQuellen.push("qualis");

  const stand = {
    quelle: "ablaufVorschau",
    jetzt: jetzt ? text(jetzt) : null,
    // `null` = on ne sait pas quelles sources manquent (pas de fenêtre, donc
    // pas de lecture) ; `[]` = toutes ont répondu. Ce n'est pas la même chose.
    fehlendeQuellen: f ? fehlendeQuellen : null,
    // Le registre des obligations (S1) : son API quand elle existe, les
    // sources sinon — et la Vorschau le DIT au lieu de laisser croire qu'elle
    // a interrogé un registre.
    pflichtenQuelle: pflichten && typeof pflichten === "object" ? "pflichten-api" : "quellen",
    schichtenImFenster: 0,
    unlesbareTage: 0,
    personenOhneStamm: 0,
  };

  // Sans instant lisible, sans plan, ou sans AUCUNE source de pièces : on ne
  // sait rien. `null` traverse jusqu'à la file, qui écrit « nicht gemessen ».
  if (!f || !Array.isArray(weeks)) return { dossiers: null, stand, horizont: null };
  const keineStueckQuelle = (!Array.isArray(maDokumente) || !Array.isArray(dokumentTypen))
    && !Array.isArray(qualis);
  const horizont = { tage: horizontJe, von: f.vonIso, bis: f.bisIso,
    standard: horizontJe === VORSCHAU_HORIZONT_STANDARD };
  if (keineStueckQuelle) return { dossiers: null, stand, horizont };

  const alle = planSchichten(weeks, f, revDate(jetzt), sd && sd.mitarbeiter);
  const schichten = alle.filter((s) => !s.unlesbar);
  stand.unlesbareTage = alle.length - schichten.length;
  stand.schichtenImFenster = schichten.length;

  // Les vacations par personne. L'identifiant d'abord, le nom à défaut
  // (doctrine U0.1) : deux homonymes ne partagent pas leurs pièces.
  const jePerson = new Map();
  for (const s of schichten) {
    const ma = maByName(sd, s.name) || null;
    const maId = s.maId || (ma && text(ma.id)) || "";
    const schluessel = maId || `name:${namensSchluessel(s.name)}`;
    let p = jePerson.get(schluessel);
    if (!p) {
      p = { schluessel, name: s.name, maId, ma, schichten: [] };
      jePerson.set(schluessel, p);
    }
    // Un nom qui change de casse d'une cellule à l'autre reste UNE personne.
    p.schichten.push(s);
  }

  const dossiers = [];
  const dokGelesen = Array.isArray(maDokumente) && Array.isArray(dokumentTypen);
  const gedeckt = dokGelesen ? qualisMitDokumenten(qualis, maDokumente, dokumentTypen) : qualis;
  // ------------------------------------------------------------
  //  UNE SOURCE NON LUE EST UN SEUL FAIT, PAS SOIXANTE-NEUF.
  //
  //  Première écriture de ce fichier : chaque personne du plan recevait un
  //  dossier « validité inconnue » quand le dossier personnel n'avait pas été
  //  lu. Mesuré sur un effectif réel, cela ferait soixante-neuf entrées dans la
  //  file pour UN seul fait — « cette source n'a pas répondu » — et personne ne
  //  lirait la soixante-dixième ligne. Pire : dire « cette personne a une pièce
  //  de validité inconnue » quand on ne sait même pas quelles pièces existent
  //  serait inventer la pièce.
  //
  //  Les deux sources muettes produisent donc UN dossier chacune, qui nomme
  //  toutes les vacations qu'il couvre. Les deux autres ignorances restent
  //  PERSONNELLES, parce qu'elles le sont vraiment : une personne que l'effectif
  //  ne porte pas, et une date d'échéance illisible sur une pièce précise.
  // ------------------------------------------------------------
  const stummeQuellen = new Map();
  const stummMerken = (quelle, person) => {
    let s = stummeQuellen.get(quelle);
    if (!s) {
      s = {
        key: `${quelle}|quelle-stumm`, quelle, dokumentId: null, name: "",
        gueltigBis: null, stand: ABLAUF_STAND.UNBEKANNT,
        grund: UNBEKANNT_GRUND.QUELLE_NICHT_GELESEN, funktionen: [], schichten: [],
      };
      stummeQuellen.set(quelle, s);
    }
    s.schichten.push(...person.schichten);
  };

  for (const person of jePerson.values()) {
    // ① LA PERSONNE QUE L'EFFECTIF NE PORTE PAS. On ne peut juger aucune de
    //    ses pièces : c'est une ignorance, et elle se montre. Le même choix
    //    que la porte du planning a fait (n°343 : « entre un oui muet et un
    //    refus qui se nomme, la maison prend le refus qui se nomme »).
    if (!person.ma && !person.maId) {
      stand.personenOhneStamm++;
      dossiers.push(dossierBauen({
        person,
        stueck: {
          key: `${STUECK_QUELLE.DOKUMENT}|person-unbekannt`,
          quelle: STUECK_QUELLE.DOKUMENT, dokumentId: null,
          name: "", gueltigBis: null,
          stand: ABLAUF_STAND.UNBEKANNT, grund: UNBEKANNT_GRUND.PERSON_NICHT_IM_STAMM,
          funktionen: [], schichten: person.schichten,
        },
        horizont, zweifel: null,
      }));
      continue;
    }

    const stuecke = [];
    // ② LES DOCUMENTS DU DOSSIER PERSONNEL.
    //    LA SÉLECTION SE FAIT PAR L'IDENTIFIANT, ET PAR LUI SEUL. Le dossier
    //    personnel porte `mitarbeiterId` (`verwaltung/repository.js`) et rien
    //    d'autre qui désigne la personne ; rapprocher un document par un nom
    //    rendrait les papiers d'un homonyme (le défaut que `abwesenheitAm` a
    //    payé). Passé la branche ①, `person.maId` est toujours renseignée :
    //    soit la cellule la porte, soit l'effectif l'a donnée.
    if (Array.isArray(maDokumente) && Array.isArray(dokumentTypen)) {
      const meine = maDokumente.filter((d) => d && !d.deletedAt
        && text(d.mitarbeiterId) === person.maId);
      stuecke.push(...dokumenteJeStueck(meine, dokumentTypen, sd, person.schichten, person.maId, funktionenVon({ id: person.maId, funktionen: person.ma && person.ma.funktionen }, maFunktionen)));
    } else {
      // La source n'a pas répondu : on ne dit pas « aucune pièce n'expire »,
      // et on ne le dit qu'UNE fois pour tout le monde.
      stummMerken(STUECK_QUELLE.DOKUMENT, person);
    }
    // ③ LES TITRES.
    if (Array.isArray(qualis)) {
      // A3 23.12.2026 : le même papier vit aux deux endroits (Dokumente et `state:qualis`,
      // `nachweisSicht`). Un papier = UN dossier : le document fait foi, ses Schichten s'unissent.
      for (const schein of scheineJeStueck(qualis, person.name, person.maId, person.schichten, gedeckt)) {
        const quelle = qualis.find((q) => q && text(q.id) === schein.dokumentId);
        const gleich = stuecke.find((d) => d.quelle === STUECK_QUELLE.DOKUMENT
          && ((quelle && quelle.ausDokument && text(quelle.ausDokument) === d.dokumentId)
            || (d.gueltigBis === schein.gueltigBis && namensSchluessel(d.name) === namensSchluessel(schein.name))));
        if (!gleich) { stuecke.push(schein); continue; }
        for (const s of schein.schichten) if (!gleich.schichten.some((x) => x.einsatzId === s.einsatzId)) gleich.schichten.push(s);
      }
    } else {
      stummMerken(STUECK_QUELLE.SCHEIN, person);
    }

    for (const stueck of stuecke) {
      const erstesIso = stueck.schichten.map((s) => s.tag).sort()[0] || "";
      const zweifel = stueck.stand === ABLAUF_STAND.ABGELAUFEN
        ? datencenterZweifel(dokumente, person.maId, stueck, erstesIso)
        : null;
      dossiers.push(dossierBauen({ person, stueck, horizont, zweifel,
        liegtVor: dokGelesen && erneuerungLiegtVor(maDokumente, dokumentTypen, person.maId, stueck, erstesIso) }));
    }
  }

  // LES SOURCES MUETTES, UN DOSSIER CHACUNE. Elles ne portent pas de personne :
  // leur sujet est la source, et les vacations qu'elles couvrent sont nommées
  // comme partout ailleurs.
  for (const s of stummeQuellen.values()) {
    dossiers.push(dossierBauen({
      person: { schluessel: `quelle:${s.quelle}`, name: "", maId: "" },
      stueck: s, horizont, zweifel: null,
    }));
  }

  // L'ordre est DÉTERMINISTE : la première vacation concernée d'abord (« avant
  // la première vacation concernée » est le but du parcours), puis
  // l'identifiant. Un tri instable ferait danser l'écran d'un rendu à l'autre.
  dossiers.sort((a, b) => {
    const at = (a.erste && a.erste.tag) || "9999-12-31";
    const bt = (b.erste && b.erste.tag) || "9999-12-31";
    return at < bt ? -1 : at > bt ? 1 : a.id.localeCompare(b.id);
  });
  return { dossiers, stand, horizont };
}

// ------------------------------------------------------------
//  LA SOURCE DE LA FILE.
//
//  La file unique lit des OBJETS NOMMÉS (`objektLesen`, `entscheidungen.js`) :
//  un nom, un identifiant, un chantier, un jour, une date limite, et — depuis
//  S2 — la liste `betroffen` des objets précis que le fait touche. C'est cette
//  liste qui empêche « 3 vacations concernées » d'être un compte muet.
//
//  `undefined` QUAND ON NE SAIT RIEN. `dossiers === null` veut dire que les
//  sources n'ont pas répondu : on rend `undefined`, et la file écrit
//  « nicht gemessen » au lieu de « aucune pièce n'arrive à échéance ». C'est la
//  seule façon correcte de se taire.
// ------------------------------------------------------------
export function vorschauQuelle(vorschau) {
  const v = vorschau && typeof vorschau === "object" ? vorschau : null;
  if (!v || !Array.isArray(v.dossiers)) return undefined;
  return v.dossiers.map((d) => ({
    // LE NOM AFFICHÉ VA DANS `title`, ET CE N'EST PAS UN CAPRICE. `objektLesen`
    // lit les noms dans un ordre FIXE — `title`, `baustelle`, `name`, `titel` —
    // et s'arrête au premier rempli. Un nom posé dans `name` à côté d'un
    // `baustelle` rempli ne serait JAMAIS affiché : la pastille de l'écran
    // montrerait le chantier à la place de la pièce. L'ordre du lecteur est
    // l'autorité ; on s'y plie, on ne le change pas (vingt et une règles en
    // dépendent).
    title: d.stueck.name || d.person.name,
    id: d.id,
    baustelle: (d.erste && d.erste.baustelle) || "",
    tag: (d.erste && d.erste.tag) || "",
    // La date limite UTILE est l'échéance de la pièce quand on la connaît :
    // agir après elle ne sert plus à rien. Sinon la première vacation.
    frist: d.stueck.gueltigBis || (d.erste && d.erste.tag) || "",
    person: d.person.name,
    // L'ÉTAT, pour que la file choisisse la bonne phrase : une validité
    // inconnue ne s'annonce pas comme une échéance constatée (`textJeStand`).
    stand: d.stueck.stand,
    // Le motif de l'inconnu, en clair, quand il y en a un.
    grund: d.stueck.grund || "", ...typMarke(d.stueck),
    // LES VACATIONS, NOMMÉES : qui, quand, quel chantier, quelle fonction.
    betroffen: d.schichten.map((s) => ({
      id: s.einsatzId,
      sid: s.sid,
      name: s.name,
      tag: s.tag,
      baustelle: s.baustelle,
      funktion: s.funktionKurz || s.funktion,
      kw: s.kw,
    })),
  }));
}

/** Le dossier qui porte CET identifiant de fait. L'écran de Verwaltung et
 *  celui du plan montrent le MÊME dossier : ils le retrouvent par l'id que la
 *  file porte (`<règle>:<clé>`), jamais par une seconde recherche par nom. */
export function dossierZuId(vorschau, id) {
  const v = vorschau && typeof vorschau === "object" ? vorschau : null;
  if (!v || !Array.isArray(v.dossiers)) return null;
  const ziel = text(id);
  if (!ziel) return null;
  // La file préfixe l'identifiant de la règle : on accepte les deux écritures.
  const nackt = ziel.includes(":") ? ziel.slice(ziel.indexOf(":") + 1) : ziel;
  return v.dossiers.find((d) => d.id === ziel || d.id === nackt) || null;
}

/** Les dossiers qui touchent CETTE vacation — ce que le Wochenplan et le
 *  détail d'une Schicht demandent. `null` quand la Vorschau n'a rien lu : une
 *  liste vide dirait « cette vacation n'est touchée par rien », et ce serait un
 *  inconnu montré comme un fait. */
export function dossiersFuerEinsatz(vorschau, einsatzId) {
  const v = vorschau && typeof vorschau === "object" ? vorschau : null;
  if (!v || !Array.isArray(v.dossiers)) return null;
  const ziel = text(einsatzId);
  if (!ziel) return [];
  return v.dossiers.filter((d) => d.schichten.some((s) => s.einsatzId === ziel));
}

/** Les dossiers d'UNE personne. Même précaution : `null` = rien n'a été lu. */
export function dossiersFuerPerson(vorschau, { maId = "", name = "" } = {}) {
  const v = vorschau && typeof vorschau === "object" ? vorschau : null;
  if (!v || !Array.isArray(v.dossiers)) return null;
  const id = text(maId);
  const nk = namensSchluessel(name);
  if (!id && !nk) return [];
  return v.dossiers.filter((d) => (id && d.person.maId === id)
    || (!!nk && namensSchluessel(d.person.name) === nk));
}

/** Le mot que l'écran pose sur un dossier : la phrase du fait, nue. */
export function dossierText(dossier) {
  const d = dossier && typeof dossier === "object" ? dossier : null;
  if (!d) return "";
  return d.stueck.stand === ABLAUF_STAND.UNBEKANNT
    ? VORSCHAU_TEXT.UNBEKANNT : VORSCHAU_TEXT.ABGELAUFEN;
}

/** La phrase du renouvellement. Trois états, trois phrases. */
export function erneuerungText(dossier) {
  const d = dossier && typeof dossier === "object" ? dossier : null;
  if (!d) return "";
  if (d.erneuerung.stand === ERNEUERUNG.DOKUMENTIERT) return VORSCHAU_TEXT.ERNEUERUNG_DOKUMENTIERT;
  if (d.erneuerung.stand === ERNEUERUNG.UNBEKANNT) return VORSCHAU_TEXT.ERNEUERUNG_UNBEKANNT;
  return VORSCHAU_TEXT.ERNEUERUNG_NICHT_DOKUMENTIERT;
}

/** Les motifs d'inconnu, en phrases de dictionnaire. Un code nu à l'écran
 *  serait un code déguisé en libellé (K-1676). */
export const UNBEKANNT_GRUND_TEXT = Object.freeze({
  [UNBEKANNT_GRUND.QUELLE_NICHT_GELESEN]: "Die Quelle dieser Nachweise wurde nicht gelesen.",
  [UNBEKANNT_GRUND.PERSON_NICHT_IM_STAMM]: "Kein Mitarbeiter mit diesem Namen",
  [UNBEKANNT_GRUND.DATUM_UNLESBAR]: "Das Ablaufdatum ist nicht lesbar.",
});

/** Le slug d'une personne, pour une ancre d'écran. Exporté parce que l'écran
 *  et le banc doivent viser la même chaîne. */
export const personAnker = (name) => slug(name);
import { medizinFeld, typMarke } from "../modules/zwillingNeu/kern/nachweisName.js"; import { q1FristWirkt } from "../modules/zwillingRegler/leitstand/fristenWirken.js";   // Z1 HF2 Q1 ② (zwilling:q1_konzept_1213) — import en bas (aucune ligne décalée)
