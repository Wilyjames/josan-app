// ============================================================
//  UPDATE 3 · 29.09.2026 — LA BAUSTELLEN-CHECKLISTE VIVANTE.
//  (Concept du 28.09, clause 219 du Wortlaut, phase C ; relevé D3 =
//   docs/UPDATES-13/D2-D4-checkliste-matrice.md ; F1, F2, F4.)
//
//  ============================================================
//  UN BROUILLON PAR AKTE, JAMAIS UN PAR SEMAINE.
//
//  Le fait mesuré, D3 §2.1 : « Main KORIDOR » couvre du 01.08 au 10.09, soit
//  six semaines calendaires, et c'est UNE SEULE fiche — une page de checklist,
//  une page d'annexe. L'application, elle, range le dossier d'un chantier à la
//  SEMAINE : `postfachBaustellen` a pour clé `${week.tag}|${bi}`, et ses
//  quatre volets (`postfachLn`, `postfachMaterial`, `postfachEreignisse`,
//  `postfachTeam`) prennent tous `(week, bi)`. Six semaines donnaient donc six
//  dossiers et auraient donné six checklistes.
//
//  D3 §5 le dit mot pour mot : « Il manque une fonction qui, à partir d'une
//  grappe de `baustellenRegister`, rassemble les volets de toutes les semaines
//  concernées. Elle n'existe pas aujourd'hui. » C'est `postfachDerGruppe`,
//  plus bas. Elle n'écrit pas un cinquième volet : elle APPELLE les quatre qui
//  existent, semaine par semaine, et les recoud. Deux assemblages séparés
//  auraient divergé au premier champ ajouté — c'est le motif de `leererTag` et
//  de `matNormalisieren`.
//
//  ============================================================
//  CE FICHIER EST PUR. Aucune I/O, aucun repository, aucune horloge cachée :
//  `jetzt` entre par l'appelant (« bancs figés par la date », 16.09). Il
//  importe des LOGIQUES (woche, funktionen, psa, dateien/logic,
//  projekte/logic, material/logic), jamais une porte.
//
//  ============================================================
//  LES SIX RÈGLES QU'IL REND IMPOSSIBLES À OUBLIER.
//
//  ① AUCUNE CASE « OK » N'EST COCHÉE, JAMAIS. Sur les 38 fiches réelles,
//     0 case sur 1 102 était cochée et 0 signature déposée (D3 §2.2) : ce
//     n'est pas un retard à rattraper, c'est un geste humain que
//     l'application n'usurpe pas (clause 223, réponse 29). La colonne `OK`
//     est une COLONNE DE CASES dans le gabarit — `art: "kasten"` — et le
//     moteur la dessine vide.
//
//  ② `IST` RESTE VIDE, ET L'ÉCRAN DIT POURQUOI. L'`IST` vient des
//     consommations confirmées, donc de l'update 12, qui n'existe pas. Une
//     sortie de stock n'est pas une consommation (F2). Les cellules `IST`
//     valent donc `null` — le PDF imprime « zu ergänzen » — et une entrée
//     nommée entre dans la liste « à compléter » avec son motif.
//
//  ③ UNE CASE VIDE N'EST PAS UN ZÉRO, ET UN INCONNU N'EST PAS UNE VALEUR.
//     Un `SOLL` sans ligne de plan reste `null`, jamais `0` : zéro dirait
//     « rien de prévu », le vide dit « non renseigné » (D3 §3.2). Aucun
//     garde-fou `x || {}` : un champ absent se lit absent.
//
//  ④ LA PROPRIÉTÉ DE LA MESURE ORIENTE, ELLE NE DÉCIDE PAS SEULE. Le Zusatz
//     de la cellule (`z.eigentum`, update 2) porte `massnahme`, `personal`,
//     `material`, `leistung` et le nom de la `firma`. Il ORIENTE le rangement
//     en section A ou B. Le seul FAIT dur au niveau d'un objet est le
//     rattachement d'une ligne de matériel au catalogue de la maison
//     (`artikelId` / nom du catalogue) : un article de la maison reste de la
//     maison, même un jour marqué « fremd ». Le reste est dit inconnu —
//     jamais « Josan » par déduction (`eigentumWert` retombe sur `unbekannt`,
//     jamais sur `josan`).
//
//  ⑤ UNE ENTREPRISE ÉTRANGÈRE INCONNUE EST À RENSEIGNER. `z.eigentum.firma`
//     vide et une mesure « fremd » ne donnent pas « Josan » : `B.2.1` reste
//     « zu ergänzen » et la liste le nomme.
//
//  ⑥ `FUNKTION & ANZAHL (MAX.)` EST UN MAXIMUM D'UN JOUR, PAS UN TOTAL DE
//     PÉRIODE, et une personne à deux fonctions compte UNE FOIS — le gabarit
//     écrit « (MAX.) » et la Zweitfunktion voyage jusqu'à l'annexe, pas
//     jusqu'au compte (17.09 : « la première seule pour le Lohn »).
//
//  ============================================================
//  QUEL GABARIT FAIT FOI. Deux pièces portent `JOS-QM-CL-BAU-001 | V1.0` et
//  ne portent pas les mêmes champs (D3 §0). Le concept tranche :
//  « Le PDF TEMPLATE_LEER fait foi sur le DOCX, et l'écran affiche quelle
//  version il suit. » `CHECKLISTE_VORLAGE_VERSION` et `CHECKLISTE_QUELLE`
//  portent cette réponse ; l'écran les montre, le PDF les imprime.
// ============================================================
import { clean } from "./format.js";
import { dayDate } from "./dates.js";
import { weekEinsaetze, zusatzNormalisieren } from "./woche.js";
import { funktionAnzeige } from "./funktionen.js";
import { psaFuer } from "./psa.js";
import { akteSchluessel, akteKandidaten } from "./akte.js";
import { baustellenRegister } from "../modules/projekte/logic.js";
import {
  postfachBaustellen, postfachLn, postfachMaterial, postfachEreignisse, postfachTeam,
} from "../modules/dateien/logic.js";
import { MATERIAL_STAMMDATEN } from "../modules/material/logic.js";

const txt = (v) => clean(v);
const norm = (v) => txt(v).toLowerCase();

// ------------------------------------------------------------
//  LE MODÈLE, SA VERSION, SA SOURCE.
// ------------------------------------------------------------
export const CHECKLISTE_VORLAGE = "baustellen-checkliste";
/** La version SUIVIE, et elle est dite : le PDF vierge, pas le DOCX. */
export const CHECKLISTE_VORLAGE_VERSION = "V1.0 · TEMPLATE_LEER";
export const CHECKLISTE_QUELLE = "Josan_Baustellen_Checkliste_TEMPLATE_LEER.pdf";
/** Le conflit de version, écrit une fois et montré par l'écran — il ne se
 *  tait pas, et il ne se tranche pas ici (D3 §6, point 8). */
export const CHECKLISTE_VERSIONSKONFLIKT =
  "Zwei Vorlagen tragen JOS-QM-CL-BAU-001 V1.0 mit verschiedenen Feldern. "
  + "Maßgeblich ist das leere PDF (zwei Seiten, Personal-Anlage); das DOCX (eine Seite) wird nicht gefolgt.";

/** Les numéros de ligne officiels. Le PDF ne les imprime pas, le DOCX les
 *  confirme (D3 §0) : ils sont l'ADRESSE d'une ligne, et ils ne bougent pas. */
export const SEKTION_A = Object.freeze({
  a1: ["A.1.1", "A.1.2"],
  a2: ["A.2.1", "A.2.2", "A.2.3"],
  a3: ["A.3.1", "A.3.2", "A.3.3"],
  a4: ["A.4.1", "A.4.2", "A.4.3", "A.4.4", "A.4.5"],
});
export const SEKTION_B = Object.freeze({
  b1: ["B.1.1", "B.1.2"],
  b2: ["B.2.1", "B.2.2", "B.2.3"],
  b3: ["B.3.1", "B.3.2", "B.3.3"],
  b4: ["B.4.1", "B.4.2", "B.4.3", "B.4.4", "B.4.5", "B.4.6", "B.4.7", "B.4.8"],
});
/** 13 lignes en A, 16 en B : les 29 cases `OK` du gabarit, comptées. */
export const OK_KAESTEN_ANZAHL =
  Object.values(SEKTION_A).reduce((s, l) => s + l.length, 0)
  + Object.values(SEKTION_B).reduce((s, l) => s + l.length, 0);

/** Le libellé PSA, mot pour mot celui du gabarit — et il n'est PAS celui de
 *  `psa.js` : `GSM-R` n'existe pas dans le catalogue de consignes, et
 *  `Funkgerät` n'est pas `GSM-R` (D3 §3.2). L'écart est signalé, pas fondu. */
export const PSA_ZEILE_LABEL =
  "PSA / Ausrüstung Warnkleidung Kl. 3 | Sicherheitsschuhe | Schutzhelm | Schutzhandschuhe | GSM-R";
export const PSA_ABWEICHUNG =
  "GSM-R steht nicht im PSA-Katalog der App; Funkgerät wird nicht damit gleichgesetzt.";

/** La phrase que le PDF imprime sous les deux sections — la règle ① et la
 *  règle ② dites à celui qui reçoit la feuille, sur la feuille elle-même. */
export const CHECKLISTE_KASTEN_HINWEIS =
  "Ein leeres Kästchen ist kein OK. Die Spalte IST bleibt leer, solange der bestätigte Verbrauch nicht erfasst wird; eine Lagerausgabe ist kein Verbrauch.";

/** Les intitulés du gabarit, section par section. */
const A_LABEL = { "A.1.1": "FA", "A.1.2": "LA",
  "A.2.1": "Personal / Funktion", "A.2.2": "Baustelle / Standort", "A.2.3": "Ansprechpartner",
  "A.3.1": "Betra", "A.3.2": "Sipla", "A.3.3": "LN",
  "A.4.1": "FA", "A.4.2": "LA", "A.4.3": PSA_ZEILE_LABEL,
  "A.4.4": "Weiteres Material", "A.4.5": "Weiteres Material" };
const B_LABEL = { "B.1.1": "Tätigkeit / Leistung", "B.1.2": "Weitere Leistung",
  "B.2.1": "Disposition", "B.2.2": "Baustelle / Standort", "B.2.3": "Ansprechpartner",
  "B.3.1": "Betra", "B.3.2": "Sipla", "B.3.3": "LN",
  "B.4.1": "FA", "B.4.2": "LA", "B.4.3": "ATWS", "B.4.4": "TD", "B.4.5": "Sh 2",
  "B.4.6": "El 6", "B.4.7": "Erdungsgarnitur", "B.4.8": PSA_ZEILE_LABEL };

/** Les états de l'annexe Personal. CODES ici, phrases allemandes à côté :
 *  `lib/` ne tire pas `i18n.js` (le démarrage est mesuré), et le document,
 *  lui, sort en allemand. L'écran fait passer ces libellés par `tt()`. */
export const PERSONAL_STATUS = Object.freeze({
  DURCHGEFUEHRT: "durchgefuehrt",
  NICHT_DURCHGEFUEHRT: "nicht_durchgefuehrt",
  GEPLANT_UNBESTAETIGT: "geplant_unbestaetigt",
  OFFEN: "offen",
});
export const PERSONAL_STATUS_LABEL = Object.freeze({
  durchgefuehrt: "durchgeführt",
  nicht_durchgefuehrt: "nicht durchgeführt",
  // « une ligne planifiée et non confirmée reste marquée comme telle »
  geplant_unbestaetigt: "geplant · nicht bestätigt",
  offen: "offen",
});

// ------------------------------------------------------------
//  ① LES KÄSTEN D'UNE GRAPPE.
//
//  `baustellenRegister` rend des grappes avec leurs `wochen[]`, mais pas
//  l'index de bloc : il fusionne à travers les semaines et perd volontairement
//  la position. `postfachBaustellen` rend des Kästen avec leur clé
//  `${tag}|${bi}` mais ne fusionne rien. On recoud les deux par les MÊMES clés
//  que le registre — nom, A-Nummer, Projekt-Nr, jamais le Kunde (F1 : « deux
//  chantiers du même Kunde ne fusionnent pas »).
// ------------------------------------------------------------

/** Les clés d'identité d'un Kasten du Postfach, dans l'alphabet de `akte.js`.
 *
 *  ATTENTION : le TITRE se relit ici du bloc et non de `kasten.title`.
 *  `postfachBaustellen` se rabat sur « Baustelle 3 » quand un bloc n'a aucun
 *  titre — un nom FABRIQUÉ, bon pour une liste, mortel pour une clé : deux
 *  chantiers anonymes de deux semaines tomberaient dans la même grappe. */
export function kastenSchluessel(kasten, week) {
  const keys = new Set();
  const b = week && week.blocks && week.blocks[kasten && kasten.bi];
  for (const t of (b && b.titles) || []) if (norm(t) && norm(t) !== "—") keys.add("n:" + norm(t));
  for (const a of (kasten && kasten.anrs) || []) if (norm(a)) keys.add("a:" + norm(a));
  for (const p of (kasten && kasten.pnrs) || []) if (norm(p)) keys.add("p:" + norm(p));
  return [...keys].sort();
}

/** Les Kästen (semaine + bloc) qui appartiennent à la grappe, dans l'ordre du
 *  temps. Une grappe sans clé ne rend RIEN — pas « tous les Kästen ». */
export function gruppenKaesten(weeks, gruppe) {
  const gesucht = new Set(akteSchluessel(gruppe));
  if (!gesucht.size) return [];
  const proTag = new Map();
  for (const w of weeks || []) if (w && w.tag) proTag.set(w.tag, w);
  return postfachBaustellen(weeks)
    .map((k) => ({ kasten: k, week: proTag.get(k.weekTag) || null }))
    .filter(({ kasten, week }) => week && kastenSchluessel(kasten, week).some((s) => gesucht.has(s)));
}

// ------------------------------------------------------------
//  ② LA FONCTION QUI MANQUAIT : LES VOLETS DE TOUTES LES SEMAINES.
// ------------------------------------------------------------
/**
 *  Le dossier d'une GRAPPE, recousu des dossiers hebdomadaires.
 *
 *  `quellen` porte les sidecars que les volets existants demandent déjà :
 *  `{ lnState, inventar, bewegungen, rueckgaben, stellungnahmen, durchStatus }`.
 *  Tous facultatifs ; `durchStatus(einsatz, week)` rend un code de
 *  `PERSONAL_STATUS` et remplace la lecture par défaut (plus bas).
 *
 *  Rend, et JAMAIS un `{}` de repli :
 *    kaesten[]      les Kästen de la grappe, semaine et bloc
 *    wochen[]       les tags de semaine, triés comme les Kästen
 *    zeitraum       { von, bis } — les jours réellement travaillés, ou null
 *    namen[]        les graphies du nom, la dominante en tête, jamais fondues
 *    kunde, anrs[], pnrs[], shareIds[], saps[]
 *    ln             { tage[], ohneLn, ohneRe, komplett } consolidé
 *    material[]     les lignes de plan de tous les Kästen, datées
 *    ereignisse[]   la timeline, la plus récente en tête
 *    team[]         les personnes, dédupliquées sur toute la grappe
 *    einsaetze[]    les Einsätze non annulés, avec leur semaine
 *    eigentum       { massnahme, personal, material, leistung, firmen[], tage[] }
 *    adressen[]     les adresses de Kasten, dédupliquées
 *    ansprech[]     les interlocuteurs de chantier vus au plan
 *    siplas[]       les références SiPla vues au Zusatz (update 2)
 */
export function postfachDerGruppe(weeks, gruppe, quellen = null) {
  const q = quellen && typeof quellen === "object" ? quellen : {};
  const paare = gruppenKaesten(weeks, gruppe);
  const leer = {
    gruppe: gruppe || null, kaesten: [], wochen: [], zeitraum: null,
    namen: [], kunde: "", anrs: [], pnrs: [], shareIds: [], saps: [],
    ln: null, material: [], ereignisse: [], team: [], einsaetze: [],
    eigentum: null, adressen: [], ansprech: [], siplas: [],
  };
  if (!paare.length) return leer;

  const namen = new Map(), anrs = new Set(), pnrs = new Set(), shareIds = new Set(), saps = new Set();
  const adressen = new Set(), ansprech = new Set(), siplas = new Set(), firmen = new Set();
  const kunden = new Map();
  const lnTage = [], material = [], ereignisse = [], einsaetze = [];
  const eigTage = [];
  const team = new Map();
  let ohneLn = 0, ohneRe = 0, gearbeitet = 0;
  let von = null, bis = null;

  for (const { kasten, week } of paare) {
    const bi = kasten.bi;
    const b = week.blocks[bi];
    for (const t of (b && b.titles) || []) if (txt(t) && txt(t) !== "—") namen.set(txt(t), (namen.get(txt(t)) || 0) + 1);
    for (const a of kasten.anrs || []) if (txt(a)) anrs.add(txt(a));
    for (const p of kasten.pnrs || []) if (txt(p)) pnrs.add(txt(p));
    for (const s of kasten.shareIds || []) if (txt(s)) shareIds.add(txt(s));
    for (const s of kasten.saps || []) if (txt(s)) saps.add(txt(s));
    if (txt(kasten.kunde)) kunden.set(txt(kasten.kunde), (kunden.get(txt(kasten.kunde)) || 0) + 1);
    if (txt(kasten.addr)) adressen.add(txt(kasten.addr));

    // --- volet LN, jour par jour, avec sa semaine en plus ---
    const ln = postfachLn(week, bi, q.lnState || {});
    for (const t of ln.tage) {
      lnTage.push({ ...t, weekTag: week.tag, bi });
      if (t.storniert) continue;
      gearbeitet += 1;
      if (!t.ln) ohneLn += 1;
      if (!t.re) ohneRe += 1;
      if (t.dd instanceof Date && !isNaN(t.dd)) {
        if (!von || t.dd < von) von = t.dd;
        if (!bis || t.dd > bis) bis = t.dd;
      }
    }

    // --- volet matériel : les lignes de plan du Kasten ---
    for (const m of postfachMaterial(week, bi, {
      inventar: q.inventar || [], bewegungen: q.bewegungen || [], rueckgaben: q.rueckgaben || [],
    })) material.push({ ...m, weekTag: week.tag, bi });

    // --- volet événements ---
    for (const e of postfachEreignisse(week, bi, q.stellungnahmen || [])) {
      ereignisse.push({ ...e, weekTag: week.tag, bi });
    }

    // --- Einsätze et équipe ---
    const alle = weekEinsaetze(week);
    for (const e of alle) {
      if (e.block !== bi) continue;
      if (txt(e.status) === "Storniert") continue;   // n°116
      einsaetze.push({ ...e, week, monday: week.monday, datum: dayDate(week.monday, e.tag) });
      if (txt(e.ap)) ansprech.add(txt(e.ap));
    }
    for (const p of postfachTeam(week, bi, alle)) if (!team.has(p.name)) team.set(p.name, p);

    // --- le Zusatz de chaque jour : propriété de la mesure et SiPla ---
    for (let d = 0; d < 7; d++) {
      const D = (b && b.days && b.days[d]) || {};
      const z = zusatzNormalisieren(D.z);
      if (!z) continue;
      if (txt(z.sipla)) siplas.add(txt(z.sipla));
      if (z.eigentum) {
        if (txt(z.eigentum.firma)) firmen.add(txt(z.eigentum.firma));
        eigTage.push({ weekTag: week.tag, bi, tag: d, datum: dayDate(week.monday, d), ...z.eigentum });
      }
    }
  }

  const namenSortiert = [...namen.entries()].sort((a, c) => (c[1] - a[1]) || a[0].localeCompare(c[0])).map((x) => x[0]);
  const kunde = [...kunden.entries()].sort((a, c) => c[1] - a[1]).map((x) => x[0])[0] || "";

  return {
    gruppe: gruppe || null,
    kaesten: paare.map(({ kasten }) => kasten),
    wochen: [...new Set(paare.map(({ kasten }) => kasten.weekTag))],
    zeitraum: von ? { von, bis: bis || von } : null,
    namen: namenSortiert, kunde,
    anrs: [...anrs].sort(), pnrs: [...pnrs].sort(), shareIds: [...shareIds].sort(), saps: [...saps].sort(),
    // Le volet LN reste UN objet, comme celui de la semaine : le recoudre en
    // liste ferait deux formes pour un seul volet.
    ln: { tage: lnTage, ohneLn, ohneRe, komplett: gearbeitet > 0 && ohneLn === 0 && ohneRe === 0 },
    material, ereignisse: ereignisse.sort((a, c) => ((c.dd && c.dd.getTime()) || 0) - ((a.dd && a.dd.getTime()) || 0)),
    team: [...team.values()].sort((a, c) => a.name.localeCompare(c.name)),
    einsaetze, adressen: [...adressen], ansprech: [...ansprech], siplas: [...siplas],
    eigentum: eigTage.length ? eigentumBuendeln(eigTage, [...firmen]) : null,
    durchStatus: typeof q.durchStatus === "function" ? q.durchStatus : null,
  };
}

/** La propriété de la mesure, consolidée sur la grappe. Une valeur ne
 *  l'emporte que si elle est UNANIME parmi les jours qui se prononcent ;
 *  sinon la grappe est « gemischt », ce qui est un fait, pas un inconnu. */
export function eigentumBuendeln(tage, firmen = []) {
  const out = { firmen: [...new Set(firmen.filter(Boolean))], tage: tage.slice() };
  for (const f of ["massnahme", "personal", "material", "leistung"]) {
    const werte = new Set(tage.map((t) => txt(t[f])).filter((v) => v && v !== "unbekannt"));
    out[f] = werte.size === 0 ? "unbekannt" : werte.size === 1 ? [...werte][0] : "gemischt";
  }
  return out;
}

/** Y a-t-il quelque chose de FREMD dans cette grappe ? C'est ce qui rend la
 *  section B pertinente — et rien d'autre ne la rend pertinente. */
export const hatFremdes = (eig) => !!eig && ["massnahme", "personal", "material", "leistung"]
  .some((f) => eig[f] === "fremd" || eig[f] === "gemischt");

// ------------------------------------------------------------
//  ③ FUNKTION & ANZAHL (MAX.)
// ------------------------------------------------------------
/** La fonction affichable d'un Einsatz, ou le sigle BRUT de la Dispo quand
 *  aucun code ne se reconnaît. `weekEinsaetze` normalise (`normFunktion`) et
 *  rend « » pour un sigle inconnu : le sigle se relit donc de la cellule. Le
 *  faire disparaître serait faire disparaître le problème avec lui — D3 §3.1 :
 *  « écrire le sigle brut de la Dispo et le signaler ». */
export function rohFunktion(week, e) {
  const p = week && week.blocks && week.blocks[e.block] && week.blocks[e.block].pers
    && week.blocks[e.block].pers[e.pi];
  const pd = (p && p.perDay && p.perDay[e.tag]) || {};
  return txt(pd.funktion);
}

/**
 *  L'effectif MAXIMAL par fonction sur un même jour.
 *
 *  Une personne compte UNE FOIS par jour, sous sa PREMIÈRE fonction : la
 *  Zweitfunktion voyage jusqu'à l'annexe Personal, pas jusqu'à ce compte
 *  (« sans doubler les doubles fonctions »).
 *
 *  Rend `{ zeilen: [{ funktion, max, roh, unbekannt }], text, unbekannte[] }`.
 *  `text` est la chaîne du gabarit : « BED (1), HFE (2), Helfer (9) ».
 */
export function funktionAnzahlMax(bund) {
  const proTagFn = new Map();   // "wtag|d|fn" -> Set(noms)
  const rohFuer = new Map();    // fn -> sigle brut
  const unbekannte = new Set();
  for (const e of (bund && bund.einsaetze) || []) {
    const roh = rohFunktion(e.week, e);
    const fn = txt(e.funktion) || roh;
    if (!fn) continue;
    if (!txt(e.funktion) && roh) unbekannte.add(roh);
    rohFuer.set(fn, roh);
    const k = `${e.weekTag}|${e.tag}|${fn}`;
    if (!proTagFn.has(k)) proTagFn.set(k, new Set());
    proTagFn.get(k).add(e.name);
  }
  const max = new Map();
  for (const [k, namen] of proTagFn) {
    const fn = k.slice(k.indexOf("|", k.indexOf("|") + 1) + 1);
    max.set(fn, Math.max(max.get(fn) || 0, namen.size));
  }
  const zeilen = [...max.entries()]
    .map(([funktion, m]) => ({ funktion, max: m, roh: rohFuer.get(funktion) || "", unbekannt: unbekannte.has(funktion) }))
    .sort((a, b) => (b.max - a.max) || a.funktion.localeCompare(b.funktion));
  return {
    zeilen,
    text: zeilen.map((z) => `${z.funktion} (${z.max})`).join(", "),
    unbekannte: [...unbekannte],
  };
}

// ------------------------------------------------------------
//  ④ LES DATES DU GABARIT, ET LES INTERVALLES COMPRESSÉS.
// ------------------------------------------------------------
const zwei = (n) => String(n).padStart(2, "0");
/** « 13.08.2026 » — la forme longue de l'en-tête du gabarit. */
export const gabaritDatum = (d) =>
  d instanceof Date && !isNaN(d) ? `${zwei(d.getDate())}.${zwei(d.getMonth() + 1)}.${d.getFullYear()}` : "";
/** « 13.08. » — la forme courte de l'annexe, point final compris. */
export const gabaritTag = (d) =>
  d instanceof Date && !isNaN(d) ? `${zwei(d.getDate())}.${zwei(d.getMonth() + 1)}.` : "";

/**
 *  Les intervalles COMPRESSÉS d'une liste de dates : « 13.08. - 30.08.,
 *  07.09. - 10.09. ». C'est la forme que les 38 fiches emploient (D3 §2.1) :
 *  une seule cellule, plusieurs plages, les jours consécutifs regroupés.
 *  Un jour isolé s'écrit seul, jamais « 13.08. - 13.08. ».
 */
export function datumsIntervalle(daten) {
  const tage = [...new Set((daten || [])
    .filter((d) => d instanceof Date && !isNaN(d))
    .map((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()))].sort((a, b) => a - b);
  if (!tage.length) return { spannen: [], text: "" };
  const spannen = [];
  let a = tage[0], v = tage[0];
  for (let i = 1; i < tage.length; i++) {
    if (tage[i] - v === 86400000) { v = tage[i]; continue; }
    spannen.push({ von: new Date(a), bis: new Date(v) });
    a = tage[i]; v = tage[i];
  }
  spannen.push({ von: new Date(a), bis: new Date(v) });
  return {
    spannen,
    text: spannen
      .map((s) => (s.von.getTime() === s.bis.getTime() ? gabaritTag(s.von) : `${gabaritTag(s.von)} - ${gabaritTag(s.bis)}`))
      .join(", "),
  };
}

// ------------------------------------------------------------
//  ⑤ L'ANNEXE PERSONAL (page 2).
// ------------------------------------------------------------
/** L'état d'une ligne. Lecture par défaut, remplaçable par `quellen.durchStatus` :
 *  `weekEinsaetze` porte déjà `durchgefuehrt` (constat positif) et
 *  `unbestaetigt` (promesse due et absente). */
function standardStatus(e) {
  if (e.durchgefuehrt === true) return PERSONAL_STATUS.DURCHGEFUEHRT;
  if (e.unbestaetigt === true) return PERSONAL_STATUS.GEPLANT_UNBESTAETIGT;
  return PERSONAL_STATUS.OFFEN;
}

/**
 *  Page 2 : une ligne par PERSONNE et par HORAIRE, les dates compressées.
 *  « sans coupe au nombre de lignes imprimées » — aucune limite n'est posée
 *  ici, et le moteur PDF pagine ce qui dépasse.
 *
 *  Une ligne ne mêle pas deux états : deux jours de la même personne au même
 *  horaire dont l'un est confirmé et l'autre non font DEUX lignes. Fondre les
 *  deux ferait une ligne qui ment sur la moitié de ses dates.
 */
export function personalAnlage(bund) {
  const status = (bund && bund.durchStatus) || standardStatus;
  const zeilen = new Map();
  for (const e of (bund && bund.einsaetze) || []) {
    const roh = rohFunktion(e.week, e);
    const fn = funktionAnzeige(e.funktion, e.zweitfunktion) || roh;
    const uhr = txt(e.von) && txt(e.bis) ? `${txt(e.von)} - ${txt(e.bis)}`
      : txt(e.von) ? `Ab ${txt(e.von)}` : txt(e.uhrzeit);
    const st = status(e, e.week) || PERSONAL_STATUS.OFFEN;
    const k = `${fn}|${e.name}|${uhr}|${st}`;
    if (!zeilen.has(k)) {
      zeilen.set(k, { funktion: fn, rohFunktion: roh, unbekannteFunktion: !txt(e.funktion) && !!roh,
        mitarbeiter: e.name, uhrzeit: uhr, status: st, daten: [] });
    }
    if (e.datum) zeilen.get(k).daten.push(e.datum);
  }
  return [...zeilen.values()]
    .map((z) => {
      const iv = datumsIntervalle(z.daten);
      return { ...z, spannen: iv.spannen, einsatzdatum: iv.text, anz: 1,
        statusLabel: PERSONAL_STATUS_LABEL[z.status] || z.status };
    })
    .sort((a, b) => a.mitarbeiter.localeCompare(b.mitarbeiter)
      || a.funktion.localeCompare(b.funktion) || a.uhrzeit.localeCompare(b.uhrzeit));
}

/** Le bloc `EINSATZDETAILS` : deux `BEZUG` seulement, ceux que les fiches
 *  réelles emploient (`Ansprechpartner` pré-imprimé, `Material / Leistung`
 *  ajouté à la main). On n'en invente pas un troisième (D3 §3.5). */
export function einsatzDetails(bund) {
  const out = [];
  for (const a of (bund && bund.ansprech) || []) out.push({ bezug: "Ansprechpartner", angabe: a, datum: null });
  for (const m of geplantesMaterial(bund)) {
    if (!txt(m.name)) continue;
    const menge = [txt(m.menge), txt(m.einheit)].filter(Boolean).join(" ");
    out.push({ bezug: "Material / Leistung", angabe: [menge, txt(m.name)].filter(Boolean).join(" "), datum: m.dd || null });
  }
  // La dotation PSA, par fonction. Elle n'a pas de DATE : c'est une exigence
  // permanente, pas un fait daté — et une date déduite serait un faux.
  for (const p of psaSollJeFunktion(bund)) {
    out.push({ bezug: "Material / Leistung", angabe: `PSA-Soll ${p.funktion}: ${p.stuecke.join(" | ")}`, datum: null });
  }
  return out;
}

// ------------------------------------------------------------
//  ⑥ LE MATÉRIEL : QUELLE LIGNE DU GABARIT, ET QUELLE SECTION.
// ------------------------------------------------------------
// `MATERIAL_STAMMDATEN` est une liste d'OBJETS `{ id, name, … }` — le
// littéral est écrit en tuples puis `.map()`é. Le lire comme des tuples rendait
// deux ensembles pleins d'`undefined` : aucun article n'était plus de la
// maison, et le Sh2 du chantier tombait chez l'entreprise étrangère. Mesuré
// par le banc d'unité avant d'avoir atteint un écran.
/**
 *  LES LIGNES DE PLAN QUI COMPTENT ENCORE.
 *
 *  Le volet du Postfach rend AUSSI les positions des jours où personne n'est
 *  allé : il ne cache pas la ligne, il la marque `ohneAusgang` et écrit le mot
 *  brut du jour à la place du statut (n°259 — « le dossier ne tait plus
 *  l'annulation »). C'est juste POUR UN DOSSIER, et faux pour un SOLL :
 *  personne sur le chantier, donc rien ne sort du Lager, donc rien n'était dû.
 *  Sans cette porte, 600 m de FA d'un jour annulé seraient réclamés au
 *  Lagerist sur la feuille de contrôle.
 *
 *  La règle n'est pas réécrite ici : c'est `keinMaterialAusgang(dayStatus)`
 *  que le volet a déjà appliquée, et qui gouverne déjà quatre autres lecteurs
 *  (Wochenbilanz, `stornoMaterial`, la pré-saisie d'Ausgabe, la liste de
 *  pénurie). On lit son verdict, on n'en fabrique pas un second.
 */
export const geplantesMaterial = (bund) =>
  ((bund && bund.material) || []).filter((m) => m && !m.ohneAusgang);

const KATALOG_IDS = new Set(MATERIAL_STAMMDATEN.map((a) => txt(a.id)).filter(Boolean));
const KATALOG_NAMEN = new Set(MATERIAL_STAMMDATEN.map((a) => norm(a.name)).filter(Boolean));

/** Cette ligne de plan pointe-t-elle un article DU CATALOGUE DE LA MAISON ?
 *  C'est le seul fait dur au niveau d'un objet : un article de la maison
 *  reste de la maison, même un jour marqué « fremd » (règle ④). */
export const istHausArtikel = (m) =>
  !!m && (KATALOG_IDS.has(txt(m.artikelId)) || KATALOG_NAMEN.has(norm(m.name)));

export const MAT_SORTE = Object.freeze({
  FA: "fa", LA: "la", ATWS: "atws", TD: "td", SH2: "sh2", EL6: "el6",
  ERDUNG: "erdung", PSA: "psa", WEITERES: "weiteres",
});

/**
 *  La SORTE d'une ligne de matériel, au vocabulaire du gabarit.
 *
 *  `TD` se teste AVANT `ATWS` : « ATWS Zollner TD » porte les deux mots, et le
 *  gabarit a deux lignes distinctes (B.4.3 et B.4.4). Un ordre inverse aurait
 *  rangé toutes les TD sous ATWS, en silence.
 *
 *  `LA` ne se devine PAS depuis `lf_signale` / `std-lf-set` : la clause 223 bis
 *  dit « LA = Langsamfahrstelle est cohérent avec le catalogue mais reste une
 *  lecture, à confirmer par la Dispo ». Seul le mot écrit fait foi.
 */
export function materialSorte(m) {
  const id = norm(m && m.artikelId), n = norm(m && m.name);
  if (/(^|[^a-z])psa([^a-z]|$)|warnkleidung|sicherheitsschuh|schutzhelm|schutzhandschuh|warnweste|gsm-?r|funkger/.test(n)) return MAT_SORTE.PSA;
  if (/(^|[^a-z])td([^a-z]|$)/.test(n) || /-td$/.test(id)) return MAT_SORTE.TD;
  if (id.startsWith("std-atws") || /atws/.test(n)) return MAT_SORTE.ATWS;
  if (id.startsWith("std-fa-") || /(^|[^a-z])fa([^a-z]|$)/.test(n)) return MAT_SORTE.FA;
  if (/(^|[^a-z])la([^a-z]|$)|langsamfahr/.test(n)) return MAT_SORTE.LA;
  if (id.startsWith("std-sh2") || /(^|[^a-z])sh\s*2([^a-z0-9]|$)/.test(n)) return MAT_SORTE.SH2;
  if (id.startsWith("std-el6") || /(^|[^a-z])el\s*6([^a-z0-9]|$)/.test(n)) return MAT_SORTE.EL6;
  if (id === "std-erdungsgarnitur" || /erdungsgarnitur|erdung/.test(n)) return MAT_SORTE.ERDUNG;
  return MAT_SORTE.WEITERES;
}

/**
 *  A ou B, ligne par ligne — jamais un drapeau global.
 *
 *    · un article du catalogue de la maison → A, toujours ;
 *    · sinon, le jour dit « fremd » pour le matériel → B ;
 *    · sinon, le jour dit « josan » → A ;
 *    · sinon (inconnu, ou aucun Zusatz) → A, et la ligne est SIGNALÉE :
 *      c'est le rangement qu'ont tenu les 38 fiches (« tout ce qui a été noté
 *      l'a été en section A », D3 §4.3), mais il n'est pas prouvé, et la liste
 *      « à compléter » le dit au lieu de le taire.
 */
export function materialSektion(m, eigentum) {
  if (istHausArtikel(m)) return { sektion: "A", sicher: true, grund: "katalog" };
  const tag = (eigentum && (eigentum.tage || []).find((t) => t.weekTag === m.weekTag && t.bi === m.bi && t.tag === m.d)) || null;
  const wert = txt(tag && tag.material) || txt(eigentum && eigentum.material);
  if (wert === "fremd") return { sektion: "B", sicher: true, grund: "eigentum" };
  if (wert === "josan") return { sektion: "A", sicher: true, grund: "eigentum" };
  return { sektion: "A", sicher: false, grund: "unbekannt" };
}

/** Le SOLL d'un groupe de lignes : « 600 M », « 6 Stk », ou plusieurs unités
 *  côte à côte. Aucune conversion, aucune somme entre unités différentes —
 *  additionner des mètres et des pièces fabriquerait un nombre faux. */
export function sollText(zeilen) {
  const proEinheit = new Map();
  let ohneMenge = 0;
  for (const z of zeilen || []) {
    const menge = Number(String(z.menge).replace(",", "."));
    if (!Number.isFinite(menge) || !txt(z.menge)) { ohneMenge += 1; continue; }
    const e = txt(z.einheit);
    proEinheit.set(e, (proEinheit.get(e) || 0) + menge);
  }
  const teile = [...proEinheit.entries()].map(([e, s]) => {
    const n = Number.isInteger(s) ? String(s) : String(s).replace(".", ",");
    return e ? `${n} ${e}` : n;
  });
  if (!teile.length && !ohneMenge) return null;   // rien de prévu ≠ zéro
  if (!teile.length) return null;
  return teile.join(" · ");
}

// ------------------------------------------------------------
//  ⑦ LE BROUILLON : LES CHAMPS, LES TABLES, ET CE QUI MANQUE.
// ------------------------------------------------------------
const feld = (wert, schicht, herkunft) =>
  (wert == null || wert === "" ? null : { wert: String(wert), schicht, herkunft: herkunft || null });

const manko = (f, label, pflicht, grund) => ({ feld: f, label, pflicht: !!pflicht, grund });

/** Les cinq champs d'en-tête, leur couche et leur provenance. */
function kopfFelder(bund, akte, fnMax) {
  const felder = {}, offen = [];
  const name = (bund.namen || [])[0] || "";
  if (name) felder.baustelle = feld(name, "plan", "Wochenplan · Titel des Kastens");
  else offen.push(manko("baustelle", "Baustelle / Bezeichnung", true,
    "Kein Kasten dieser Gruppe trägt einen Titel — Name bei der Disposition erfragen."));

  if (txt(akte)) felder.akte = feld(txt(akte), "beleg", "Aktenregister");
  else offen.push(manko("akte", "AKTE", true,
    "Für diese Gruppe ist noch keine Akte konsolidiert."));

  if (bund.zeitraum) {
    felder.zeitraum = feld(`${gabaritDatum(bund.zeitraum.von)} - ${gabaritDatum(bund.zeitraum.bis)}`,
      "plan", "Wochenplan · gearbeitete Tage ohne Storno");
  } else {
    offen.push(manko("zeitraum", "Zeitraum", true,
      "Keine nicht stornierten Tage gefunden — ohne Zeitraum ist die Liste nicht prüfbar."));
  }

  const auftrag = [txt(bund.kunde), (bund.anrs || []).join(", ")].filter(Boolean).join(" ");
  if (txt(bund.kunde)) felder.auftraggeber = feld(auftrag, "plan", "Wochenplan · Kunde und A-Nummer");
  else offen.push(manko("auftraggeber", "Auftraggeber / Auftrag", true,
    "Kein Kunde im Plan — er wird nicht erfunden und nicht als « ohne Kunde » gedruckt."));

  if (fnMax.text) felder.funktionAnzahl = feld(fnMax.text, "plan", "Wochenplan · Höchstzahl an einem Tag");
  else offen.push(manko("funktionAnzahl", "Funktion & Anzahl (max.)", false, "Keine Einsätze im Zeitraum."));
  for (const u of fnMax.unbekannte) {
    offen.push(manko("funktionAnzahl", `Funktion « ${u} »`, false,
      "Dieses Kürzel der Disposition lässt sich keinem Funktionscode zuordnen — es steht roh da und wird nicht geraten."));
  }
  return { felder, offen };
}

/** Section A, ligne par ligne. Les treize lignes existent TOUJOURS : une
 *  ligne absente du tableau serait un contrôle silencieusement supprimé. */
function sektionATabellen(bund, matNachSorte, offen) {
  const ap = (bund.ansprech || [])[0] || "";
  const standort = [(bund.namen || [])[0], (bund.adressen || [])[0]].filter(Boolean).join(" · ");
  const sipla = (bund.siplas || [])[0] || "";
  const ln = bund.ln;
  const lnText = !ln || !ln.tage.length ? null
    : ln.ohneLn > 0 ? `fehlt (${ln.ohneLn} von ${ln.tage.filter((t) => !t.storniert).length} Tagen)`
      : "vollständig";

  const a1 = [
    { nr: "A.1.1", position: A_LABEL["A.1.1"], angabe: null },
    { nr: "A.1.2", position: A_LABEL["A.1.2"], angabe: null },
  ];
  offen.push(manko("a1", "A.1 Leistungsumfang", false,
    "Die App führt den Leistungsumfang nicht in Metern — von Hand einzutragen, nicht aus dem Material abgeleitet."));

  const a2 = [
    { nr: "A.2.1", position: A_LABEL["A.2.1"], angabe: "Personal-Anlage" },
    { nr: "A.2.2", position: A_LABEL["A.2.2"], angabe: standort || null },
    { nr: "A.2.3", position: A_LABEL["A.2.3"], angabe: ap || null },
  ];
  if (!ap) offen.push(manko("a2", "A.2.3 Ansprechpartner", false,
    "Im Plan ist kein Ansprechpartner der Baustelle hinterlegt; der Dispo-Kontakt von JOSAN gehört nicht hierher."));

  const a3 = [
    { nr: "A.3.1", position: A_LABEL["A.3.1"], angabe: null },
    { nr: "A.3.2", position: A_LABEL["A.3.2"], angabe: sipla || null },
    { nr: "A.3.3", position: A_LABEL["A.3.3"], angabe: lnText },
  ];
  offen.push(manko("a3", "A.3.1 Betra", false, "Betra-Nummern führt die App nicht."));
  if (!sipla) offen.push(manko("a3", "A.3.2 Sipla", false,
    "Keine SiPla-Referenz im Zusatz der Schicht hinterlegt."));

  const a4zeile = (nr, label, sorte) => {
    const liste = (matNachSorte.A.get(sorte) || []);
    return { nr, material: label, soll: sollText(liste), ist: null };
  };
  const weitere = [...(matNachSorte.A.get(MAT_SORTE.WEITERES) || []),
    ...(matNachSorte.A.get(MAT_SORTE.ATWS) || []), ...(matNachSorte.A.get(MAT_SORTE.TD) || []),
    ...(matNachSorte.A.get(MAT_SORTE.SH2) || []), ...(matNachSorte.A.get(MAT_SORTE.EL6) || []),
    ...(matNachSorte.A.get(MAT_SORTE.ERDUNG) || [])];
  const gruppiert = new Map();
  for (const m of weitere) {
    const k = txt(m.name);
    if (!gruppiert.has(k)) gruppiert.set(k, []);
    gruppiert.get(k).push(m);
  }
  const frei = [...gruppiert.entries()];
  const a4 = [
    a4zeile("A.4.1", A_LABEL["A.4.1"], MAT_SORTE.FA),
    a4zeile("A.4.2", A_LABEL["A.4.2"], MAT_SORTE.LA),
    // LA PSA N'A PAS DE QUANTITÉ AU PLAN, ET SA DOTATION NE TIENT PAS DANS LA
    // COLONNE SOLL. Mesuré, pas supposé : `messeDokumentPdf` a signalé un
    // débordement de 100,8 pt dans une colonne de 83,3 — « Qualifikations-
    // nachweis » est insécable. La dotation par fonction part donc dans
    // EINSATZDETAILS, qui est large et dont le `BEZUG` « Material / Leistung »
    // est l'une des deux seules valeurs observées sur les 38 fiches (D3 §3.5).
    // Y forcer la liste aurait rejoué le n°452 : un texte posé à une place
    // fixe sans mesure.
    { nr: "A.4.3", material: A_LABEL["A.4.3"], soll: null, ist: null },
    { nr: "A.4.4", material: frei[0] ? frei[0][0] : A_LABEL["A.4.4"], soll: frei[0] ? sollText(frei[0][1]) : null, ist: null },
    { nr: "A.4.5", material: frei[1] ? frei[1][0] : A_LABEL["A.4.5"], soll: frei[1] ? sollText(frei[1][1]) : null, ist: null },
  ];
  // « Ne pas déborder sur une autre ligne » (D3 §3.2) : le gabarit n'a que
  // deux lignes libres. Ce qui ne tient pas est NOMMÉ, pas écrasé.
  for (const [name] of frei.slice(2)) {
    offen.push(manko("a4", `Weiteres Material: ${name}`, false,
      "Die Vorlage hat nur zwei freie Materialzeilen (A.4.4, A.4.5); diese Position passt nicht mehr hinein."));
  }
  if (geplantesMaterial(bund).some((m) => norm(m.artikelId).startsWith("std-lf") || /lf-signal/.test(norm(m.name)))) {
    offen.push(manko("a4", "A.4.2 LA", false,
      "Lf-Signalisierung ist im Plan vorhanden; ob « LA » dasselbe meint, ist nicht bestätigt (Disposition)."));
  }
  offen.push(manko("a4", PSA_ZEILE_LABEL, false, PSA_ABWEICHUNG));
  // UN SEUL LITTÉRAL, comme le hinweis du gabarit : une phrase coupée en deux
  // entre au dictionnaire amputée, donc fausse dans les quatre autres langues.
  offen.push(manko("a4", "A.4.3 PSA · SOLL", false,
    "Die App plant PSA nicht als Menge; psa.js ist ein Katalog von Vorgaben. Die Ausstattung je anwesender Funktion steht unter EINSATZDETAILS."));
  return { a1, a2, a3, a4 };
}

/**
 *  LE SOLL DE LA PSA, PAR FONCTION PRÉSENTE. `psaFuer` sait déjà unir les
 *  deux fonctions d'une même personne (Zweitfunktion, 17.09).
 *
 *  Rend une ligne par fonction — pas une union globale : l'équipement d'un SA
 *  n'est pas celui d'un ARB, et les fondre ferait réclamer au Lagerist un
 *  Sicherungsplan pour un aide.
 */
export function psaSollJeFunktion(bund) {
  const proFn = new Map();
  for (const e of (bund && bund.einsaetze) || []) {
    const fn = funktionAnzeige(txt(e.funktion), txt(e.zweitfunktion));
    if (!txt(e.funktion)) continue;
    if (!proFn.has(fn)) proFn.set(fn, new Set());
    for (const s of psaFuer(null, e.funktion, e.zweitfunktion)) proFn.get(fn).add(s);
  }
  return [...proFn.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([funktion, stuecke]) => ({ funktion, stuecke: [...stuecke].sort() }));
}

/** Section B. Seize lignes, une seule source possible (B.2.2), et tout le
 *  reste « zu ergänzen » — c'est le constat de D3 §3.3, pas un oubli. */
function sektionBTabellen(bund, matNachSorte, offen) {
  const eig = bund.eigentum;
  const fremd = hatFremdes(eig);
  const firma = ((eig && eig.firmen) || [])[0] || "";
  const standort = fremd ? ((bund.namen || [])[0] || "") : "";

  const b1 = SEKTION_B.b1.map((nr) => ({ nr, position: B_LABEL[nr], angabe: null }));
  const b2 = [
    { nr: "B.2.1", position: B_LABEL["B.2.1"], angabe: firma || null },
    { nr: "B.2.2", position: B_LABEL["B.2.2"], angabe: standort || null },
    { nr: "B.2.3", position: B_LABEL["B.2.3"], angabe: null },
  ];
  const b3 = SEKTION_B.b3.map((nr) => ({ nr, position: B_LABEL[nr], angabe: null }));
  const sorten = [MAT_SORTE.FA, MAT_SORTE.LA, MAT_SORTE.ATWS, MAT_SORTE.TD,
    MAT_SORTE.SH2, MAT_SORTE.EL6, MAT_SORTE.ERDUNG, MAT_SORTE.PSA];
  const b4 = SEKTION_B.b4.map((nr, i) => ({
    nr, material: B_LABEL[nr], soll: sollText(matNachSorte.B.get(sorten[i]) || []), ist: null,
  }));

  if (fremd) {
    if (!firma) {
      offen.push(manko("b2", "B.2.1 Fremdfirma", true,
        "Eine Maßnahme dieser Gruppe ist als « nicht von Josan » markiert, die Fremdfirma ist aber nicht benannt. Sie wird nicht mit « Josan » gefüllt."));
    }
    offen.push(manko("b1", "B.1 Leistungsumfang der Fremdfirma", false,
      "Die App führt keine Fremdleistung; die Leistung von A.1 wird nicht hierher kopiert."));
    offen.push(manko("b2", "B.2.3 Ansprechpartner der Fremdfirma", false,
      "Das Feld « ap » des Plans ist der Ansprechpartner des Auftraggebers von JOSAN."));
    offen.push(manko("b3", "B.3 Dokumentation der Fremdfirma", false, "Ohne Quelle in der App."));
  }
  return { b1, b2, b3, b4, fremd };
}

/**
 *  LE BROUILLON COMPLET. Rend ce que `neuesDokument` (ou `neueVersion`)
 *  attend : `{ vorlage, vorlageVersion, akte, baustelle, sids, zeitraum,
 *  felder, tabellen, zuErgaenzen }`, plus `bund` et `hinweise` pour l'écran.
 *
 *  Rien n'est écrit ici : la porte (`dokumentAblage`) en fait un document.
 */
export function checklisteEntwurf(bund, { akte = null } = {}) {
  const offen = [];
  const fnMax = funktionAnzahlMax(bund);
  const { felder, offen: kopfOffen } = kopfFelder(bund, akte, fnMax);
  offen.push(...kopfOffen);

  // Le matériel, rangé par section puis par sorte. Une ligne sans nom n'est
  // pas encore une position : elle ne se range nulle part.
  const matNachSorte = { A: new Map(), B: new Map() };
  const unsicher = [];
  for (const m of geplantesMaterial(bund)) {
    if (!txt(m.name)) continue;
    const { sektion, sicher } = materialSektion(m, bund.eigentum);
    const sorte = materialSorte(m);
    const ziel = matNachSorte[sektion];
    if (!ziel.has(sorte)) ziel.set(sorte, []);
    ziel.get(sorte).push(m);
    if (!sicher) unsicher.push(m);
  }
  for (const name of [...new Set(unsicher.map((m) => txt(m.name)))]) {
    offen.push(manko("material", `Zuordnung: ${name}`, false,
      "Diese Position gehört keinem Artikel des Hauskatalogs, und der Tag sagt nicht, wem das Material gehört. Sie steht vorläufig in Abschnitt A."));
  }

  const a = sektionATabellen(bund, matNachSorte, offen);
  const b = sektionBTabellen(bund, matNachSorte, offen);
  const personal = personalAnlage(bund);
  if (!personal.length) {
    offen.push(manko("personal", "Personal-Anlage", true,
      "Ohne Zeilen in der Anlage zeigt A.2.1 « Personal-Anlage » auf nichts — die Liste geht so nicht hinaus."));
  }
  // ② L'IST attend l'update 12, et la feuille le dit au lieu de le taire.
  offen.push(manko("ist", "Spalte IST (A.4, B.4)", false,
    "Der IST-Wert kommt aus dem bestätigten Verbrauch (Update 12). Diesen Vorgang gibt es noch nicht; eine Lagerausgabe ist kein Verbrauch."));
  // ① Les 29 cases et les trois signatures : un geste humain, nommé.
  offen.push(manko("ok", `OK-Kästchen (${OK_KAESTEN_ANZAHL})`, false,
    "Kein Kästchen wird von der App gesetzt. OK bezeugt eine menschliche Prüfung vor Ort."));
  offen.push(manko("unterschriften", "Unterschriften (Einsatzleitung, SA, Lagerist)", false,
    "Die App unterschreibt nicht. Die Felder bleiben leer, auch der Name."));
  if ((bund.wochen || []).length > 1) {
    offen.push(manko("sa", "Sicherungsaufsicht (SA)", false,
      `Die Vorlage hat eine SA-Zeile, der Zeitraum umfasst ${bund.wochen.length} Wochen — mehrere SA lösen einander ab.`));
  }

  const jahre = new Set((personal.flatMap((p) => p.spannen)).map((s) => s.von.getFullYear()));
  return {
    vorlage: CHECKLISTE_VORLAGE,
    vorlageVersion: CHECKLISTE_VORLAGE_VERSION,
    akte: txt(akte) || null,
    // La clé du Kasten sert à RETROUVER le document dans le dossier du
    // chantier ; l'identité, ce sont l'`id` et la `wurzel` (F4). On pose le
    // premier Kasten de la grappe : la fiche vit dans le dossier où elle est née.
    baustelle: (bund.kaesten || [])[0] ? bund.kaesten[0].key : null,
    sids: null,
    zeitraum: bund.zeitraum
      ? { von: bund.zeitraum.von.toISOString(), bis: bund.zeitraum.bis.toISOString() } : null,
    felder,
    tabellen: {
      a1: a.a1, a2: a.a2, a3: a.a3, a4: a.a4,
      b1: b.b1, b2: b.b2, b3: b.b3, b4: b.b4,
      personal: personal.map((p) => ({
        funktion: p.funktion, mitarbeiter: p.mitarbeiter, einsatzdatum: p.einsatzdatum,
        uhrzeit: p.uhrzeit, anz: p.anz, status: p.statusLabel,
      })),
      einsatzdetails: einsatzDetails(bund).map((d) => ({
        bezug: d.bezug, angabe: d.angabe, datum: d.datum ? gabaritDatum(d.datum) : null,
      })),
    },
    zuErgaenzen: offen,
    // Pour l'écran, jamais pour le PDF.
    bund, fnMax, personal, jahr: jahre.size === 1 ? [...jahre][0] : null, fremd: b.fremd,
  };
}

// ------------------------------------------------------------
//  ⑧ LE RAPPROCHEMENT À CONFIRMER.
// ------------------------------------------------------------
export const ABGLEICH = Object.freeze({
  OK: "ok", OHNE_AKTE: "ohne_akte", MEHRDEUTIG: "mehrdeutig", OHNE_PROJEKT: "ohne_projekt",
});

/**
 *  « Si le projet est absent ou l'identité ambiguë, le rapprochement à
 *  confirmer est affiché. » On ne tranche rien : on RAPPORTE.
 *
 *  `projekte` est facultatif ; `null` (jamais consulté) et `[]` (consulté,
 *  vide) ne disent pas la même chose, et `projektBekannt` garde la différence.
 */
export function checklisteAbgleich(register, gruppe, projekte = null) {
  const schluessel = akteSchluessel(gruppe);
  const treffer = akteKandidaten(register, schluessel);
  const pnrs = (gruppe && gruppe.pnrs) || [], anrs = (gruppe && gruppe.anrs) || [];
  let projektBekannt = null;
  if (Array.isArray(projekte)) {
    const bekanntP = new Set(projekte.map((p) => norm(p && p.pnr)).filter(Boolean));
    const bekanntA = new Set(projekte.flatMap((p) => (p && p.anrs) || []).map(norm).filter(Boolean));
    projektBekannt = pnrs.some((p) => bekanntP.has(norm(p))) || anrs.some((a) => bekanntA.has(norm(a)));
  }
  if (treffer.length > 1) {
    return { stand: ABGLEICH.MEHRDEUTIG, akte: null, nummern: treffer.map((e) => e.nummer),
      schluessel, projektBekannt };
  }
  if (!treffer.length) {
    return { stand: ABGLEICH.OHNE_AKTE, akte: null, nummern: [], schluessel, projektBekannt };
  }
  if (projektBekannt === false) {
    return { stand: ABGLEICH.OHNE_PROJEKT, akte: treffer[0], nummern: [treffer[0].nummer],
      schluessel, projektBekannt };
  }
  return { stand: ABGLEICH.OK, akte: treffer[0], nummern: [treffer[0].nummer], schluessel, projektBekannt };
}

/** Les grappes du registre, à plat — ce que l'écran liste. */
export function checklisteGrappen({ weeks = [] } = {}) {
  return baustellenRegister({ weeks }).flatMap(({ kunde, eintraege }) =>
    eintraege.map((e) => ({ ...e, kunde })));
}

// ------------------------------------------------------------
//  ⑨ LE GABARIT, DONNÉE PASSÉE AU MOTEUR PDF.
//
//  L'ordre, les titres et les colonnes sont ceux du PDF vierge, relevés
//  fragment par fragment (D3 §1). La colonne `OK` déclare `art: "kasten"` :
//  le moteur y dessine un carré VIDE au lieu d'un texte.
// ------------------------------------------------------------
const OK_SPALTE = { feld: "ok", label: "OK", art: "kasten", gewicht: 0.5 };
const posSpalten = (wertLabel) => [
  { feld: "nr", label: "Position", gewicht: 1 },
  { feld: "position", label: "", gewicht: 3.2 },
  { feld: "angabe", label: wertLabel, gewicht: 4 },
  OK_SPALTE,
];
const matSpalten = [
  { feld: "nr", label: "Material", gewicht: 1 },
  { feld: "material", label: "", gewicht: 4.4 },
  { feld: "soll", label: "SOLL", gewicht: 1.6, ausrichtung: "right" },
  { feld: "ist", label: "IST", gewicht: 1.6, ausrichtung: "right" },
  OK_SPALTE,
];

/** @param jahr l'année à imprimer dans « EINSATZDATUM » ; `null` quand la
 *  grappe en couvre plusieurs ou aucune — on n'en déduit pas une. */
export function checklisteGabarit(jahr = null) {
  return {
    id: "Baustellen-Checkliste",
    version: CHECKLISTE_VORLAGE_VERSION,
    quelle: CHECKLISTE_QUELLE,
    titel: "BAUSTELLEN-CHECKLISTE",
    untertitel: "JOS-QM-CL-BAU-001",
    kopf: [
      { feld: "baustelle", label: "Baustelle" },
      { feld: "akte", label: "AKTE" },
      { feld: "zeitraum", label: "Zeitraum" },
      { feld: "auftraggeber", label: "Auftraggeber / Auftrag" },
      { feld: "funktionAnzahl", label: "Funktion & Anzahl (max.)" },
    ],
    abschnitte: [
      { art: "tabelle", titel: "A  VON JOSAN GMBH ZU ERLEDIGEN — A.1 LEISTUNGSUMFANG",
        tabelle: "a1", spalten: posSpalten("Angabe") },
      { art: "tabelle", titel: "A.2 PERSONAL", tabelle: "a2", spalten: posSpalten("Angabe") },
      { art: "tabelle", titel: "A.3 DOKUMENTATION", tabelle: "a3", spalten: posSpalten("Nr. / Stand") },
      { art: "tabelle", titel: "A.4 MATERIAL", tabelle: "a4", spalten: matSpalten },
      { art: "tabelle", titel: "B  VON FREMDEN BAUFIRMEN — B.1 LEISTUNGSUMFANG",
        tabelle: "b1", spalten: posSpalten("Angabe") },
      { art: "tabelle", titel: "B.2 PERSONAL", tabelle: "b2", spalten: posSpalten("Angabe") },
      { art: "tabelle", titel: "B.3 DOKUMENTATION", tabelle: "b3", spalten: posSpalten("Nr. / Stand") },
      { art: "tabelle", titel: "B.4 MATERIAL", tabelle: "b4", spalten: matSpalten },
      // UN SEUL LITTÉRAL, et c'est une règle et non un goût : le garde
      // `i18n.logik` lit les sources et ne ramasse que le PREMIER morceau
      // d'une concaténation. Coupée en deux, la phrase entrait au dictionnaire
      // amputée — traduite à moitié, donc fausse dans les quatre autres
      // langues, et personne ne l'aurait vu.
      { art: "hinweis", text: CHECKLISTE_KASTEN_HINWEIS },
      { art: "tabelle", titel: "PERSONAL-ANLAGE", tabelle: "personal", spalten: [
        { feld: "funktion", label: "Funktion", gewicht: 2 },
        { feld: "mitarbeiter", label: "Mitarbeiter", gewicht: 2.6 },
        { feld: "einsatzdatum", label: jahr ? `Einsatzdatum ${jahr}` : "Einsatzdatum", gewicht: 3.4 },
        { feld: "uhrzeit", label: "Uhrzeit", gewicht: 1.8 },
        { feld: "anz", label: "Anz.", gewicht: 0.7, ausrichtung: "right" },
        { feld: "status", label: "Status", gewicht: 2.2 },
      ] },
      { art: "tabelle", titel: "EINSATZDETAILS", tabelle: "einsatzdetails", spalten: [
        { feld: "bezug", label: "Bezug", gewicht: 2 },
        { feld: "angabe", label: "Angabe", gewicht: 5 },
        { feld: "datum", label: "Datum", gewicht: 1.6 },
      ] },
    ],
    unterschriften: [
      { label: "Einsatzleitung — Name, Datum / Ort, Unterschrift" },
      { label: "Sicherungsaufsicht (SA) — Name, Datum / Ort, Unterschrift" },
      { label: "Lagerist — Name, Datum / Ort, Unterschrift" },
    ],
  };
}

export const CHECKLISTE_GABARIT = checklisteGabarit();
