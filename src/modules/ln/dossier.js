// ============================================================
//  E3 · UPDATE 11 — LE MODULE LN UNIFIÉ : LE DOSSIER D'UN LEISTUNGSNACHWEIS.
//  (Wortlaut 219, clause 237 ; concept docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md
//   section 4 « Update 11 ».)
//
//  CE QUE CE FICHIER EST. Des fonctions PURES : rien n'y lit l'horloge, rien
//  n'y écrit un magasin, rien n'y fabrique un statut. Le dossier se calcule
//  à partir de ce que la maison tient déjà — la semaine legacy (`blocks/days`),
//  la map `state:ln` (rec v1), les Rechnungen, les décisions posées — et il
//  NOMME ce qu'il ne sait pas plutôt que d'écrire un zéro.
//
//  LES QUATRE ÉTATS AJOUTÉS, ET L'ORDRE DES CHOSES. Le concept l'écrit :
//  « États ajoutés `entwurf`, `rueckgabe_erhalten`, `in_korrektur`,
//  `archiviert`, RECONNUS par repositories et consommateurs AVANT d'être
//  écrits. » C'est la règle du [[declencheur-manquant]] retournée : ici la
//  règle arrive d'abord, l'écriture ensuite. Tant qu'aucune porte ne les
//  pose, aucun dossier ne les porte — mais aucun lecteur ne tombe non plus
//  le jour où la porte s'ouvrira. `statusBekannt()` est cette promesse, et
//  son banc la tient.
//
//  LES TROIS MENSONGES QUE CE FICHIER REFUSE (Proprietaire, update 11) :
//    · « un brouillon jamais envoyé n'est pas `eingereicht` » ;
//    · « un document envoyé n'est pas `akzeptiert` » — et donc `planX` ne
//      fabrique plus d'`akzeptiert` : la croix du plan dit « le bureau a vu
//      passer quelque chose », elle ne dit pas « le client a signé » ;
//    · « une photo reçue non lue n'est pas `geprueft` » — la garde
//      `entscheidungGesperrt` de management.js reste l'autorité, ce fichier
//      la cite, il ne la réécrit pas.
//
//  CLAUSE 237 (29.09) — UN LEISTUNGSNACHWEIS PAR BAUSTELLE, POUR TOUT SON
//  LEISTUNGSZEITRAUM. Le dossier ne suit donc NI le jour NI la semaine ISO :
//  il suit la Baustelle et sa période de prestation, telle que le moteur L1
//  (`lib/lnw.js`, `lnwPerioden`) la rend — une entrée, toujours. Les clés
//  journalières `week.tag|bi|d` restent LUES, sans être écrasées : elles sont
//  les PIÈCES du dossier, plus son identité.
// ============================================================
import { tagNachweisbar } from "../../lib/tagMarken.js";
import { clean, isX, slug } from "../../lib/format.js";
import { dayDate, isoDay, revDate } from "../../lib/dates.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { abgeleiteteLnIndex, abgeleiteterLn } from "../../lib/dokument/abgeleitet.js";   // REV-LN 1111 · P032-4
import { isSakraFn } from "../../lib/lohn.js";
import { lnwPerioden, datumDeutsch } from "../../lib/lnw.js";
// `mapStatus` n'est PAS importé ici, et c'est délibéré : le dossier a sa
// propre lecture (`dossierStatusVonRec`, plus stricte sur `planX`). Le banc
// UNIT, lui, importe les deux et prouve que l'ancien lecteur ne bouge pas.
import { lnKey, LN_AKZEPTIERT_ST, lnRecMitInhalt } from "./logic.js"; import { lnRecZaehltNicht } from "./digitalOhneDokument.js";   // M3 08.12
import { boxKey } from "./management.js";

const txt = (v) => String(v == null ? "" : v).trim();

// ------------------------------------------------------------
//  ① LA TABLE ÉTAPES UTILISATEUR → STATUTS.
//
//  Le concept demande qu'elle soit RENDUE. La voici comme donnée, et non
//  comme paragraphe d'un document : l'écran la montre, le banc la lit, le
//  rapport de phase la recopie. Un tableau qu'un banc parcourt ne vieillit
//  pas en silence.
// ------------------------------------------------------------
/** Les huit états du cycle, dans l'ordre où la maison les traverse. */
export const LN_DOSSIER_STATUS = [
  "entwurf", "angefordert", "eingereicht", "rueckgabe_erhalten",
  "in_korrektur", "abgelehnt", "akzeptiert", "archiviert",
];

/** Les QUATRE états neufs de l'update 11, nommés à part : ce sont eux que
 *  les lecteurs doivent reconnaître AVANT qu'une porte ne les écrive. */
export const LN_STATUS_NEU = ["entwurf", "rueckgabe_erhalten", "in_korrektur", "archiviert"];

/** Les quatre états du cycle v1/v2, hérités — jamais renommés (n°60). */
export const LN_STATUS_ALT = ["angefordert", "eingereicht", "abgelehnt", "akzeptiert"];

/**
 *  Libellé allemand, couleur de la maison, pictogramme, et la PHRASE qui dit
 *  ce que l'état affirme. La phrase n'est pas décorative : c'est elle qui
 *  empêche le contresens que Proprietaire nomme (« envoyé » lu comme « accepté »).
 *  `endgueltig` : l'état ne se quitte plus sans une reprise motivée.
 *  `zaehltAlsErledigt` : le Nachweis n'est plus dû (la bannière se tait).
 */
export const LN_DOSSIER_META = {
  entwurf: {
    label: "Entwurf", farbe: "grau", ic: "✎", endgueltig: false, zaehltAlsErledigt: false,
    satz: "Vorbereitet, noch nicht verschickt — ein Entwurf ist kein eingereichter Nachweis.",
  },
  angefordert: {
    label: "Angefordert", farbe: "orange", ic: "📄", endgueltig: false, zaehltAlsErledigt: false,
    satz: "Das Haus wartet auf den Nachweis — es liegt nichts vor.",
  },
  eingereicht: {
    label: "Eingereicht", farbe: "blau", ic: "⏳", endgueltig: false, zaehltAlsErledigt: false,
    satz: "Eingegangen und noch ungeprüft — ein verschicktes Dokument ist nicht akzeptiert.",
  },
  rueckgabe_erhalten: {
    label: "Rückgabe erhalten", farbe: "blau", ic: "📨", endgueltig: false, zaehltAlsErledigt: false,
    satz: "Der unterschriebene Rücklauf ist da und noch nicht gelesen — ein empfangenes Foto ist nicht geprüft.",
  },
  in_korrektur: {
    label: "In Korrektur", farbe: "orange", ic: "✎", endgueltig: false, zaehltAlsErledigt: false,
    satz: "Zur Korrektur zurückgegeben — das Haus wartet auf die neue Fassung.",
  },
  abgelehnt: {
    label: "Abgelehnt", farbe: "rot", ic: "✕", endgueltig: false, zaehltAlsErledigt: false,
    satz: "Mit Grund zurückgewiesen — der Nachweis bleibt geschuldet.",
  },
  akzeptiert: {
    label: "Akzeptiert", farbe: "gruen", ic: "✓", endgueltig: true, zaehltAlsErledigt: true,
    satz: "Geprüft und angenommen — diese Baustelle ist nachgewiesen.",
  },
  archiviert: {
    label: "Archiviert", farbe: "grau", ic: "🗄", endgueltig: true, zaehltAlsErledigt: true,
    satz: "Abgeschlossen und abgelegt — nur noch lesbar.",
  },
};

/** L'état est-il connu de cette version ? La question que TOUT lecteur doit
 *  poser avant de croire ce qu'il lit — et la raison d'être de ce module :
 *  les quatre neufs répondent `true` avant qu'une seule porte ne les pose. */
export const statusBekannt = (s) => LN_DOSSIER_STATUS.includes(txt(s));

/** Les phases qui decrivent un travail EN COURS, donc d'avant l'acceptation.
 *  `archiviert` n'en fait pas partie : il vient apres (BUGS-947 S157-8). */
export const PHASE_VOR_ANNAHME = ["entwurf", "in_korrektur", "rueckgabe_erhalten"];

/** Le méta d'un état. Un état INCONNU ne retombe PAS sur « angefordert » :
 *  il se nomme comme inconnu. Un repli muet ferait passer un état futur pour
 *  un Nachweis réclamé, et la bannière relancerait le Sakra pour rien. */
export function dossierMeta(s) {
  const k = txt(s);
  if (LN_DOSSIER_META[k]) return { status: k, unbekannt: false, ...LN_DOSSIER_META[k] };
  return {
    status: k || "unbekannt", unbekannt: true, label: "Unbekannter Status", farbe: "grau",
    ic: "?", endgueltig: false, zaehltAlsErledigt: false,
    satz: "Diese Fassung kennt diesen Status nicht — es wird nichts daraus geschlossen.",
  };
}

/**
 *  LA TABLE ÉTAPES ↔ STATUTS, telle que le concept la réclame. Chaque ligne :
 *    schritt   — l'étape telle que l'utilisateur la vit et la nomme ;
 *    von / nach— l'état d'où l'on part et celui où l'on arrive ;
 *    tor       — la porte qui l'écrit, ou `null` quand AUCUNE porte ne
 *                l'écrit encore (les quatre neufs : reconnus, pas écrits) ;
 *    beweis    — ce que le geste laisse derrière lui.
 *  `tor: null` est un ÉTAT, pas un trou : l'écran le dit, le banc le compte.
 */
export const SCHRITT_STATUS = [
  { schritt: "Nachweis vorbereiten", von: null, nach: "entwurf",
    tor: "lnDossierRepository.phaseSetzen", beweis: "Entwurf im Dossier, nichts verschickt" },
  { schritt: "Nachweis anfordern", von: "entwurf", nach: "angefordert",
    tor: "lnAnfrageRepository.anfordern", beweis: "Glocke beim Sakra" },
  { schritt: "Nachweis hochladen", von: "angefordert", nach: "eingereicht",
    tor: "lnRepository.einreichen", beweis: "Datei + Verlauf + Glocke ans LN-Management" },
  { schritt: "Unterschriebenen Rücklauf empfangen", von: "eingereicht", nach: "rueckgabe_erhalten",
    tor: "lnDossierRepository.phaseSetzen", beweis: "Datei im Dossier, noch ungelesen" },
  { schritt: "Prüfen und akzeptieren", von: "rueckgabe_erhalten", nach: "akzeptiert",
    tor: "lnManagementRepository.akzeptieren", beweis: "Verlauf + Glocke an den Einreicher" },
  { schritt: "Prüfen und ablehnen", von: "rueckgabe_erhalten", nach: "abgelehnt",
    tor: "lnManagementRepository.ablehnen", beweis: "Grund pflicht + Verlauf + Glocke" },
  { schritt: "Zur Korrektur zurückgeben", von: "abgelehnt", nach: "in_korrektur",
    tor: "lnDossierRepository.phaseSetzen", beweis: "Grund pflicht + Frist im Dossier, Nachweis bleibt geschuldet" },
  { schritt: "Korrigierte Fassung hochladen", von: "in_korrektur", nach: "eingereicht",
    tor: "lnRepository.einreichen", beweis: "Neue Datei, Zähler der Ablehnungen bleibt" },
  { schritt: "Entscheidung zurücknehmen", von: "akzeptiert", nach: "eingereicht",
    tor: "lnManagementRepository.akzeptanzZuruecknehmen", beweis: "Grund pflicht + Verlauf" },
  { schritt: "Dossier archivieren", von: "akzeptiert", nach: "archiviert",
    tor: "lnDossierRepository.phaseSetzen", beweis: "Grund pflicht + nur noch lesbar" },
  { schritt: "Phase zurücknehmen", von: "archiviert", nach: "akzeptiert",
    tor: "lnDossierRepository.phaseZuruecknehmen", beweis: "Grund pflicht + Verlauf + Glocke zurückgezogen" },
];

/** Les étapes qu'aucune porte n'écrit encore — nommées, jamais tues. */
export const schritteOhneTor = () => SCHRITT_STATUS.filter((s) => !s.tor);

/**
 *  La transition est-elle prévue par la table ? Rend `{ erlaubt, grund }`.
 *  Un refus DIT pourquoi (règle de la maison) et distingue trois causes :
 *  état de départ inconnu, état d'arrivée inconnu, chemin non prévu.
 */
export function uebergangErlaubt(von, nach) {
  const a = txt(von), b = txt(nach);
  if (a && !statusBekannt(a)) return { erlaubt: false, grund: `Unbekannter Ausgangsstatus: ${a}` };
  if (!statusBekannt(b)) return { erlaubt: false, grund: `Unbekannter Zielstatus: ${b}` };
  const treffer = SCHRITT_STATUS.some((s) => (s.von || "") === a && s.nach === b);
  if (treffer) return { erlaubt: true, grund: "" };
  return { erlaubt: false, grund: `Kein Schritt führt von „${a || "—"}“ nach „${b}“` };
}

// ------------------------------------------------------------
//  ② LE STATUT D'UN REC — SANS LE MENSONGE DE `planX`.
// ------------------------------------------------------------
/**
 *  L'état v2 étendu d'un rec, pour le DOSSIER. Trois différences avec
 *  `mapStatus` (logic.js), et chacune répond à une phrase de Proprietaire :
 *
 *   ① `planX` NE FABRIQUE PLUS D'`akzeptiert`. `mapStatus` rend
 *      « akzeptiert » dès que la croix du plan est posée et qu'aucun rec
 *      n'existe (`logic.js:126`). La croix dit qu'un justificatif est passé
 *      quelque part — par Excel, par WhatsApp, par un classeur — elle ne dit
 *      NI qui l'a contrôlé NI qu'un client l'a accepté. Le dossier rend donc
 *      `eingereicht` : il y a matière, elle n'est pas jugée. `mapStatus`
 *      reste INTACT pour tous ses lecteurs (aucun droit affaibli, aucun
 *      écran d'avant ne change) ; c'est le dossier qui est plus strict.
 *   ② `rueckgabe_erhalten` : un rec marqué `rueckgabe` (ou porteur d'une
 *      pièce de retour non lue) n'est pas `geprueft`.
 *   ③ `entwurf`, `in_korrektur`, `archiviert` : lus depuis `rec.phase`,
 *      le champ que la porte future écrira. Absent aujourd'hui — donc sans
 *      effet ; reconnu, donc sans surprise demain.
 */
export function dossierStatusVonRec(rec, { planX = false } = {}) {
  const r = rec && typeof rec === "object" ? rec : null;
  // La phase explicite gagne : c'est le champ que la porte future pose.
  // 16.10.2026 (BUGS-947 S157-8) — SAUF UNE PHASE PERIMEE CONTRE UNE
  // ACCEPTATION. `phase` et `st` habitent le MEME rec de `state:ln`, et
  // aucune porte d'ecriture n'efface `phase` : un `in_korrektur` pose avant
  // la correction gagnait encore apres que le LN ait ete accepte. Le dossier
  // n'etait alors jamais `akzeptiert`, et le pas suivant — akzeptiert vers
  // archiviert — etait refuse par `uebergangErlaubt`. Les trois phases
  // d'AVANT l'acceptation cedent donc devant un `st` accepte ; `archiviert`,
  // qui vient APRES, garde la main.
  const rohPhase = txt(r && r.phase);
  const angenommen = !!r && (LN_AKZEPTIERT_ST.includes(r.st) || (r.st === "abgelehnt" && rohPhase !== "in_korrektur"));   // MOD-LN 1111 · 21 : un REFUS postérieur cède aussi devant la phase d'avant (« Rückgabe erhalten » masquait le refus)
  const phase = angenommen && PHASE_VOR_ANNAHME.includes(rohPhase) ? "" : rohPhase;
  if (phase && statusBekannt(phase)) return phase;
  if (phase) return phase; // inconnu : rendu tel quel, `dossierMeta` le nomme
  if (!r || r.st == null || r.st === "" || lnRecZaehltNicht(r)) return planX ? "eingereicht" : "angefordert";   // M3 08.12 : « digital » sans document = rien de remis
  if (r.st === "rueckgabe") return "rueckgabe_erhalten";
  if (r.st === "abgelehnt") return r.korrekturFrist ? "in_korrektur" : "abgelehnt";
  if (LN_AKZEPTIERT_ST.includes(r.st)) return "akzeptiert";
  if (r.st === "hochgeladen" || r.st === "digital") return "eingereicht";
  return "eingereicht";
}

/**
 *  L'état du DOSSIER à partir des états de ses journées. La règle est celle
 *  d'un chantier, pas d'une case : le Nachweis d'une Baustelle n'est acquis
 *  que lorsque TOUTES ses journées le sont, et il porte le pire état
 *  restant — c'est ce que le LN-Manager doit traiter en premier.
 *  Un dossier SANS journée ne rend pas « angefordert » (ce serait réclamer
 *  un justificatif pour rien) : il rend `null`, et l'écran dit pourquoi.
 */
const RANG = {
  abgelehnt: 0, in_korrektur: 1, angefordert: 2, rueckgabe_erhalten: 3,
  eingereicht: 4, entwurf: 5, akzeptiert: 6, archiviert: 7,
};
export function dossierGesamtStatus(tage = []) {
  const liste = (Array.isArray(tage) ? tage : []).filter((t) => t && t.pflichtig !== false);
  if (!liste.length) return null;
  let schlimmster = null, rang = Infinity;
  for (const t of liste) {
    const s = txt(t.status);
    const r = Object.prototype.hasOwnProperty.call(RANG, s) ? RANG[s] : -1; // inconnu = en tête
    if (r < rang) { rang = r; schlimmster = s; }
  }
  return schlimmster;
}

// ------------------------------------------------------------
//  ③ LE DOSSIER — UNE BAUSTELLE, UN LEISTUNGSZEITRAUM (clause 237).
// ------------------------------------------------------------
/** L'identité stable d'un dossier : la Baustelle et sa période, jamais le
 *  jour. `semaine|bloc` reste dans la clé parce que c'est l'adresse que la
 *  maison sait encore relire — la période la QUALIFIE, elle ne la remplace
 *  pas tant qu'un identifiant de Baustelle n'existe pas côté serveur. */
export const dossierId = ({ weekTag, bi, anr, von, bis } = {}) =>
  [`d`, slug(txt(anr) || txt(weekTag)), bi == null ? "x" : String(bi),
    txt(von) || "ohne", txt(bis) || "ohne"].join(":");

/** Les jours ACTIFS d'un bloc — la même garde que partout (`uhrzeit|kunde|anr`). */
function tageDesBlocks(week, bi) {
  const b = (week && week.blocks && week.blocks[bi]) || null;
  const out = [];
  if (!b) return out;
  for (let d = 0; d < 7; d += 1) {
    const D = (b.days && b.days[d]) || {};
    if (!(tagNachweisbar(b, d))) continue;
    out.push({ d, D, datum: isoDay(dayDate(week.monday, d)) });
  }
  return out;
}

/**
 *  LE DOSSIER D'UNE BAUSTELLE. Rend tout ce que le concept énumère :
 *  « période, chantier, Kunde, modèle, destinataire, état, date limite,
 *  pièces et versions, checklist d'erreurs, décision, rapprochement facture ».
 *
 *  Rien n'est inventé. Ce que la maison ne tient pas se nomme :
 *    · `kunde: ""`            → la Baustelle n'a pas de client au plan ;
 *    · `muster: null`         → aucun modèle réglé chez ce Kunde ;
 *    · `frist: null`          → « unbekannt », pas « aujourd'hui » ;
 *    · `rechnung.stand: "offen"` → aucune facture rapprochée, ce n'est pas
 *      la preuve qu'il n'y en aura pas.
 *
 *  @param week       semaine legacy (blocks/days/monday/tag)
 *  @param bi         index du bloc = la Baustelle
 *  @param lnState    map `state:ln` (recs v1 + rec de box)
 *  @param opt.kunden map Kunde → { lnwTyp, periodizitaet } (facultative)
 *  @param opt.rechnungen  lignes de facture déjà rapprochées (facultatif)
 *  @param opt.fristTage   délai contractuel en jours, si la maison le tient
 */
/** 28.10.2026 · R3.4 S5 — la Wochenbilanz listait ECRAN-TEST (KW 45) « ohne
 *  LN » alors que le LN-Büro avait ACCEPTÉ le LN papier : la liste ne lisait
 *  que la croix du plan. Un jour a son LN quand la croix est posée, OU quand
 *  son rec est accepté (`akzeptiert`/`archiviert`), OU quand une acceptation
 *  de Leistungszeitraum (box) couvre ce jour. Lecture pure, aucune écriture. */
/** REV-LN 1111 · P032-4 — Wortlaut 516 (`lnVorhanden`, logic.js) : « Ohne LN » ne compte plus une Schicht dont
 *  le document est né. Qui donne la Dokumentenablage (`dokumente`) et la `sid` du jour obtient la même lecture
 *  que l'écran Leistungsnachweise ; qui ne les donne pas (Mappe d'audit, G19) garde la règle d'hier. */
export function lnTagGedeckt(lnState, weekTag, bi, d, { planX = false, dokumente = null, sid = null } = {}) {
  if (planX || (sid && dokumente && abgeleiteterLn(abgeleiteteLnIndex(dokumente), sid))) return true;
  const st = lnState || {};
  const box = st[boxKey(weekTag, bi)];
  if (box && box.bestaetigt && (!Array.isArray(box.tage) || box.tage.includes(d))) return true;
  const rec = st[lnKey(weekTag, bi, d)] || null;
  return !!rec && ["akzeptiert", "archiviert"].includes(dossierStatusVonRec(rec));
} /** MOD-LN 1111 · 22 — le statut d'un jour, acceptation du Leistungszeitraum (box) comprise : la MÊME règle que `lnTagGedeckt` et que la liste du LN-Management (la dernière décision fait foi ; un refus plus récent que la box n'est jamais masqué). */ export function dossierStatusMitBox(rec, boxRec, d, opt = {}) { const s0 = dossierStatusVonRec(rec, opt); if (!(boxRec && boxRec.bestaetigt && (!Array.isArray(boxRec.tage) || boxRec.tage.includes(d))) || s0 === "archiviert") return s0; if (["abgelehnt", "in_korrektur"].includes(s0) && String((rec && (rec.pruefTs || rec.ts)) || "") >= String(boxRec.ts || "")) return s0; return "akzeptiert"; }

export function lnDossier(week, bi, lnState = {}, opt = {}) {
  if (!week || !week.blocks || !week.blocks[bi]) return null;
  const b = week.blocks[bi];
  const tage = tageDesBlocks(week, bi);
  const titel = (b.titles || []).find(Boolean) || `Baustelle ${bi + 1}`;
  const erster = tage[0] || null;
  const letzter = tage.length ? tage[tage.length - 1] : null;
  // Le Leistungszeitraum vient du moteur L1 — UNE entrée, clause 237.
  const perioden = erster && letzter
    ? lnwPerioden({ von: erster.datum, bis: letzter.datum })
    : [];
  const zeitraum = perioden[0] || null;

  const boxRec = (lnState && lnState[boxKey(week.tag, bi)]) || null;
  const kundeAmTag = tage.map((t) => clean(t.D.kunde)).filter(Boolean);
  const anrAmTag = tage.map((t) => clean(t.D.anr)).filter(Boolean);

  const tageStatus = tage.map((t) => {
    const key = lnKey(week.tag, bi, t.d);
    const rec = lnRecMitInhalt(lnState && lnState[key]);   // la coquille vide se lit comme pas de rec
    const planX = isX(t.D.ln);
    const pflichtig = clean(t.D.status) !== "Storniert";
    return {
      d: t.d, datum: t.datum, key, rec, planX, pflichtig,
      status: dossierStatusMitBox(rec, boxRec, t.d, { planX }),
      // La règle du concept, dite ici comme donnée : la croix du plan est
      // une TRACE, pas une décision. L'écran la montre, il ne la compte pas.
      planXOhneEntscheidung: planX && !rec,
      dateien: dateienVonRec(rec),
      motiv: rec && rec.st === "abgelehnt" ? clean(rec.motiv) : "",
      ablehnungen: (rec && +rec.anzahlAblehnungen) || 0,
    };
  });

  const gesamt = dossierGesamtStatus(tageStatus);
  const kunde = kundeAmTag[0] || "";
  const kundenSatz = (opt.kunden && typeof opt.kunden === "object" && kunde)
    ? opt.kunden[kunde] || null : null;

  return {
    id: dossierId({ weekTag: week.tag, bi, anr: anrAmTag[0], von: zeitraum && zeitraum.von,
      bis: zeitraum && zeitraum.bis }),
    weekTag: week.tag, bi, titel, kunde,
    anr: anrAmTag[0] || "",
    // Un chantier qui change de client en cours de période : ce n'est pas au
    // dossier d'en choisir un. Il les nomme tous les deux.
    kundenAbweichung: [...new Set(kundenAmTagSauber(kundeAmTag))].length > 1
      ? [...new Set(kundenAmTagSauber(kundeAmTag))] : null,
    zeitraum,
    // `null`, pas `[]` : « la maison n'a pas de modèle réglé » n'est pas
    // « la maison a réglé la liste vide ».
    muster: kundenSatz && kundenSatz.lnwTyp ? clean(kundenSatz.lnwTyp) : null,
    empfaenger: empfaengerDesDossiers(week, bi, opt.stammdaten),
    status: gesamt,
    statusMeta: gesamt ? dossierMeta(gesamt) : null,
    frist: fristVon(zeitraum, opt.fristTage),
    tage: tageStatus,
    tageGesamt: tageStatus.length,
    tagePflichtig: tageStatus.filter((t) => t.pflichtig).length,
    dateien: tageStatus.flatMap((t) => t.dateien),
    versionen: versionenVon(tageStatus, boxRec),
    boxRec,
    checkliste: fehlerCheckliste({ titel, kunde, zeitraum, tage: tageStatus,
      muster: kundenSatz && kundenSatz.lnwTyp ? clean(kundenSatz.lnwTyp) : null }),
    rechnung: rechnungAbgleich({ anr: anrAmTag[0] || "", zeitraum }, opt.rechnungen),
  };
}

const kundenAmTagSauber = (liste) => liste.map((k) => k.toLowerCase()).filter(Boolean);

/** Les pièces d'un rec — un seul fichier (v1) ou la liste (Wortlaut 57). */
export function dateienVonRec(rec) {
  if (!rec) return [];
  if (Array.isArray(rec.dateien) && rec.dateien.length) {
    return rec.dateien.filter((d) => d && d.fileId)
      .map((d) => ({ fileId: d.fileId, fname: clean(d.fname), ts: rec.ts || null }));
  }
  return rec.fileId ? [{ fileId: rec.fileId, fname: clean(rec.fname), ts: rec.ts || null }] : [];
}

/** Les VERSIONS du dossier : chaque dépôt, chaque refus, chaque acceptation
 *  laisse une marque datée. Ce n'est pas le Verlauf (qui vit ailleurs et dit
 *  QUI) : c'est la pile des fassungen, qui dit COMBIEN de fois. */
export function versionenVon(tage = [], boxRec = null) {
  const out = [];
  for (const t of (Array.isArray(tage) ? tage : [])) {
    if (!t || !t.rec) continue;
    out.push({ d: t.d, datum: t.datum, ts: t.rec.ts || null, st: clean(t.rec.st),
      anzahlDateien: t.dateien.length, ablehnungen: t.ablehnungen });
  }
  if (boxRec && boxRec.ts) out.push({ d: null, datum: null, ts: boxRec.ts,
    st: boxRec.bestaetigt ? "zeitraum_bestaetigt" : "zeitraum_vorschlag",
    anzahlDateien: 0, ablehnungen: 0 });
  return out.sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
}

/** La date limite. `fristTage` absent → `null` : « unbekannt » est un état,
 *  et une échéance inventée ferait rougir un dossier qui n'est pas en retard. */
export function fristVon(zeitraum, fristTage) {
  // `Number(null)` vaut 0, et 0 est fini : sans ce refus explicite, un délai
  // ABSENT fabriquait une échéance « le dernier jour du chantier » et le
  // dossier passait en retard tout seul. Mesuré au banc UNIT — c'est
  // exactement le zéro muet que le concept interdit.
  if (fristTage == null || fristTage === "") return null;
  const n = Number(fristTage);
  if (!zeitraum || !zeitraum.bis || !Number.isFinite(n)) return null;
  const d = revDate(zeitraum.bis);
  if (!d) return null;
  const f = new Date(d); f.setDate(f.getDate() + n);
  return { iso: isoDay(f), label: datumDeutsch(isoDay(f)), tage: n };
}

/**
 *  Le destinataire : le Sakra de la Baustelle, ou à défaut la première
 *  personne du plan. Ni l'un ni l'autre → `null`, et le refus de l'écran le
 *  dira (« kein Sakra, keine benannte Verantwortung »).
 *
 *  LES NOMS NE VIVENT PAS DANS `days[d].pers`. La semaine legacy les range
 *  dans `block.pers[i].perDay[d].gemeldet` — un premier jet lisait la
 *  mauvaise adresse et rendait donc TOUJOURS « aucun destinataire », sans que
 *  rien ne rougisse : un inconnu fabriqué, exactement ce que ce module
 *  interdit. On passe par `weekEinsaetze`, la même porte que
 *  `lnManagementListe` : une seule lecture du plan pour toute la maison.
 */
function empfaengerDesDossiers(week, bi, stammdaten) {
  if (!week || !week.blocks || !week.blocks[bi]) return null;
  let team;
  try { team = weekEinsaetze(week).filter((e) => e && e.block === bi); }
  catch { return null; }
  if (!team || !team.length) return null;
  const sak = team.find((e) => isSakraFn(e && e.funktion)) || team[0];
  const name = clean(sak && sak.name);
  if (!name) return null;
  const sd = stammdaten && Array.isArray(stammdaten.mitarbeiter) ? stammdaten.mitarbeiter : [];
  const treffer = sd.find((m) => m && clean(m.name) === name) || null;
  return {
    name,
    istSakra: isSakraFn(sak && sak.funktion),
    mail: (treffer && clean(treffer.email)) || "",
    tel: (treffer && clean(treffer.tel)) || (sak && clean(sak.tel)) || "",
  };
}

// ------------------------------------------------------------
//  ④ LA CHECKLIST D'ERREURS — ce qui empêche d'envoyer, et pourquoi.
// ------------------------------------------------------------
/**
 *  Rend une liste de `{ code, schwere, text }`. `schwere` : "sperrt" (le
 *  dossier ne part pas) ou "hinweis" (il part, le lecteur sait).
 *  Aucun contrôle ne conclut d'une absence : « la maison ne sait pas » et
 *  « la maison sait que c'est vide » sont deux lignes différentes.
 */
//  UNE PHRASE FIXE, UN NOMBRE À CÔTÉ. `text` ne porte JAMAIS le compte : une
//  chaîne fabriquée à l'exécution ne peut pas être une clé de traduction :
//  passer « 3 Tage ohne Datei … » à la fonction de traduction la ferait
//  retomber en allemand pour cinq langues sur six (le défaut k1676, en plus
//  discret, parce que rien ne rougit). Le compte vit dans `anzahl`, et
//  l'écran l'écrit à côté de la phrase traduite.
export function fehlerCheckliste({ titel, kunde, zeitraum, tage = [], muster = null } = {}) {
  const out = [];
  if (!clean(titel)) out.push({ code: "ohne_baustelle", schwere: "sperrt", anzahl: null,
    text: "Diese Baustelle hat keinen Namen — ein Nachweis ohne Baustelle lässt sich nicht zuordnen." });
  if (!clean(kunde)) out.push({ code: "ohne_kunde", schwere: "sperrt", anzahl: null,
    text: "Kein Kunde am Plan — ohne Empfänger geht kein Nachweis hinaus." });
  if (!zeitraum) out.push({ code: "ohne_zeitraum", schwere: "sperrt", anzahl: null,
    text: "Kein Leistungszeitraum — ohne Datum gibt es keine Zeile (Klausel 237)." });
  if (muster == null) out.push({ code: "muster_unbekannt", schwere: "hinweis", anzahl: null,
    text: "Für diesen Kunden ist kein LNW-Muster hinterlegt — unbekannt, nicht leer." });
  const liste = Array.isArray(tage) ? tage : [];
  const ohneDatei = liste.filter((t) => t && t.pflichtig && !(t.dateien || []).length);
  if (ohneDatei.length) out.push({ code: "tage_ohne_datei", schwere: "hinweis",
    anzahl: ohneDatei.length,
    text: "Tage ohne Datei — ein Leistungsnachweis IST sein Beleg." });
  const nurPlanX = liste.filter((t) => t && t.planXOhneEntscheidung);
  if (nurPlanX.length) out.push({ code: "nur_plan_haken", schwere: "hinweis",
    anzahl: nurPlanX.length,
    text: "Tage tragen nur den Plan-Haken — das ist eine Spur, keine Entscheidung." });
  const unbekannt = liste.filter((t) => t && !statusBekannt(t.status));
  if (unbekannt.length) out.push({ code: "status_unbekannt", schwere: "sperrt",
    anzahl: unbekannt.length,
    text: "Tage tragen einen Status, den diese Fassung nicht kennt — es wird nichts daraus geschlossen." });
  return out;
}

/** Le dossier peut-il partir ? Un refus DIT pourquoi, en une phrase — et le
 *  compte s'écrit devant la phrase, jamais dedans. */
export function dossierDarfRaus(dossier) {
  const liste = (dossier && dossier.checkliste) || [];
  const sperren = liste.filter((c) => c && c.schwere === "sperrt");
  if (sperren.length) {
    return { darf: false,
      grund: sperren.map((s) => (s.anzahl == null ? s.text : `${s.anzahl} ${s.text}`)).join(" · ") };
  }
  return { darf: true, grund: "" };
}

// ------------------------------------------------------------
//  ⑤ LE RAPPROCHEMENT FACTURE.
// ------------------------------------------------------------
const hatBetragWert = (v) => v != null && String(v).trim() !== "" && Number.isFinite(Number(v));

/**
 *  Rend `{ stand, nummern, betrag, gutschriften, hinweis }`.
 *  `stand` vaut « offen » (rien de rapproché), « teilweise » (une facture
 *  couvre une partie de la période) ou « zugeordnet ». `betrag: null` quand
 *  la maison ne tient pas le montant — jamais `0`, qui se lirait comme
 *  « facturé zéro euro » (le défaut nommé au §3 du concept).
 */
export function rechnungAbgleich({ anr, zeitraum } = {}, rechnungen) {
  if (!Array.isArray(rechnungen)) {
    return { stand: "unbekannt", nummern: [], betrag: null, gutschriften: [],
      hinweis: "Rechnungsdaten nicht geladen — nicht gemessen." };
  }
  const a = clean(anr).toLowerCase();
  const von = zeitraum && zeitraum.von, bis = zeitraum && zeitraum.bis;
  const treffer = rechnungen.filter((r) => {
    if (!r) return false;
    // Une Sammelrechnung porte plusieurs A-Nummern : on compare chacune.
    const anrs = String(r.anr || "").split(/[,;/\s]+/).map((x) => clean(x).toLowerCase())
      .filter(Boolean);
    // 16.10.2026 (BUGS-947 S158-1) — UNE FACTURE SANS A-NUMMER NE SE COLLE
    // PLUS A TOUT LE MONDE. `anrs.length` dans la condition faisait sauter la
    // verification quand la ligne de registre n'en portait aucune : avec un
    // Zeitraum pose, elle devenait alors la facture de CHAQUE dossier dont la
    // periode chevauche la sienne. Une A-Nummer demandee et absente est une
    // non-correspondance, pas un laissez-passer.
    if (a && !anrs.includes(a)) return false;
    if (!von || !bis) return !!a && anrs.includes(a);
    const rv = clean(r.von) || clean(r.leistungVon);
    const rb = clean(r.bis) || clean(r.leistungBis);
    if (!rv || !rb) return !!a && anrs.includes(a);
    return !(rb < von || rv > bis);
  });
  // R3.3 · Koordinator-Entscheid — EINE GUTSCHRIFT BLEIBT SICHTBAR, ABER ALS
  // GUTSCHRIFT. Sie gehört zur Geschichte des LN (anders als ein Storno-Paar,
  // das sich aufhebt), ist aber keine Rechnung : sie zählt weder für den
  // Stand noch für den Rechnungsbetrag und trägt ihren Bezug zur Ursprungsrechnung.
  const gutschriften = treffer.filter((r) => r.gutschrift === true).map((r) => ({
    nummer: clean(r.nummer), betrag: hatBetragWert(r.betrag) ? Number(r.betrag) : null,
    bezug: Array.isArray(r.bezug) ? r.bezug.map(clean).filter(Boolean) : [] }));
  const rechnungsTreffer = treffer.filter((r) => r.gutschrift !== true);
  if (!rechnungsTreffer.length) {
    return { stand: "offen", nummern: [], betrag: null, gutschriften,
      hinweis: "Keine Rechnung zugeordnet — Rechnung ausstehend, nicht 0 €." };
  }
  const nummern = [...new Set(rechnungsTreffer.map((r) => clean(r.nummer)).filter(Boolean))];
  // 16.10.2026 · BUGS-947 / partie C JOSAN-V2-L13 — UNE SOMME ABSENTE N'EST
  // PAS ZERO EURO. `Number(null)` et `Number("")` valent 0, et 0 est fini :
  // une facture sans montant passait donc pour une facture a 0 euro, le total
  // s'affichait comme mesure, et l'avertissement « Betrag unbekannt » ne
  // sortait jamais. Le fichier le dit lui-meme deux lignes plus haut :
  // « jamais 0, qui se lirait comme une mesure ».
  const hatBetrag = (r) => {
    const v = r && r.betrag;
    if (v == null || String(v).trim() === "") return false;
    return Number.isFinite(Number(v));
  };
  const mitBetrag = rechnungsTreffer.filter(hatBetrag);
  // 28.10.2026 · EXT-05b — LE CENT : 1000,10 + 500,20 rendait 1500,3000000000002.
  const betrag = mitBetrag.length === rechnungsTreffer.length
    ? mitBetrag.reduce((s, r) => s + Math.round(Number(r.betrag) * 100), 0) / 100 : null;
  // 28.10.2026 · EXT-05b — DEUX TEILRECHNUNGEN QUI COUVRENT ENSEMBLE. La
  // période était dite couverte seulement si UNE facture la couvrait seule :
  // deux Teilrechnungen bout à bout (21.09 puis 22.09) laissaient le dossier
  // « teilweise ». On réunit les périodes (jours contigus inclus) avant de juger.
  const deckt = !!(von && bis) && (() => {
    const tagNach = (iso) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
    const spannen = rechnungsTreffer.map((r) => [clean(r.von) || clean(r.leistungVon), clean(r.bis) || clean(r.leistungBis)])
      .filter(([rv, rb]) => rv && rb && rv <= rb && rb >= von).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    let bisHier = null;
    for (const [rv, rb] of spannen) {
      if (bisHier == null) { if (rv > von) return false; bisHier = rb; }
      else if (rv <= tagNach(bisHier)) { if (rb > bisHier) bisHier = rb; }
      else break;
      if (bisHier >= bis) return true;
    }
    return bisHier != null && bisHier >= bis;
  })();
  return {
    stand: deckt ? "zugeordnet" : "teilweise", nummern, betrag, gutschriften,
    hinweis: betrag == null
      ? "Betrag unbekannt — mindestens eine Rechnung trägt keine Summe."
      : (deckt ? "" : "Die Rechnung deckt nicht den ganzen Leistungszeitraum."),
  };
}

// ------------------------------------------------------------
//  ⑥ LA FILE — tous les dossiers d'une semaine, à traiter d'abord.
// ------------------------------------------------------------
/**
 *  Rend la liste des dossiers, ordonnée comme le LN-Manager travaille :
 *  ce qui bloque d'abord (abgelehnt, in_korrektur), ce qui attend ensuite,
 *  ce qui est fini à la fin. Un bloc SANS journée active n'entre pas : il
 *  n'y a pas de chantier à prouver.
 */
export function lnWarteschlange(weeks = [], lnState = {}, opt = {}) {
  const out = [];
  for (const w of (Array.isArray(weeks) ? weeks : [])) {
    if (!w || !Array.isArray(w.blocks)) continue;
    w.blocks.forEach((b, bi) => {
      if (!b) return;
      const d = lnDossier(w, bi, lnState, opt);
      if (!d || !d.tageGesamt) return;
      out.push(d);
    });
  }
  return out.sort((a, b) => {
    const ra = a.status ? (Object.prototype.hasOwnProperty.call(RANG, a.status) ? RANG[a.status] : -1) : 9;
    const rb = b.status ? (Object.prototype.hasOwnProperty.call(RANG, b.status) ? RANG[b.status] : -1) : 9;
    if (ra !== rb) return ra - rb;
    const va = (a.zeitraum && a.zeitraum.von) || "";
    const vb = (b.zeitraum && b.zeitraum.von) || "";
    return va.localeCompare(vb) || a.titel.localeCompare(b.titel);
  });
}

/** Le compte de la file, par état. Un état inconnu se compte à part : il ne
 *  se range pas dans « angefordert » pour faire joli. */
export function warteschlangeBilanz(liste = []) {
  const z = { gesamt: 0, unbekannt: 0, ohneStatus: 0 };
  for (const s of LN_DOSSIER_STATUS) z[s] = 0;
  for (const d of (Array.isArray(liste) ? liste : [])) {
    z.gesamt += 1;
    if (!d || !d.status) { z.ohneStatus += 1; continue; }
    if (statusBekannt(d.status)) z[d.status] += 1; else z.unbekannt += 1;
  }
  z.offen = z.angefordert + z.abgelehnt + z.in_korrektur + z.rueckgabe_erhalten;
  return z;
}

// ------------------------------------------------------------
//  ⑦ KLASSISCH — LECTURE SEULE, ET LE LIEN VERS LE DOSSIER.
//  Décision 15 du concept : « Lecture seule de l'historique avec lien vers
//  le dossier. » La règle vit ICI, pure, pour que l'écran legacy n'ait plus
//  qu'à la citer — et pour qu'un banc puisse la tenir sans monter React.
// ------------------------------------------------------------
/**
 *  Ce que l'onglet Klassisch a le droit de faire sur une ligne.
 *  Rend `{ nurLesen, grund, ziel }` :
 *    nurLesen — toujours `true` : plus AUCUNE écriture depuis Klassisch ;
 *    grund    — la phrase que le bouton désactivé porte en `title` (un refus
 *               dit pourquoi) ;
 *    ziel     — l'adresse du dossier, pour le lien « im Dossier öffnen ».
 *  Le paramètre `gelesen` n'est pas oublié : même en lecture seule, la
 *  raison affichée nomme le verrou qui s'appliquerait
 *  (`entscheidungGesperrt`), pour que l'utilisateur comprenne où décider.
 */
export function klassischNurLesen({ weekTag, bi, d, ungelesen = 0 } = {}) {
  const grund = ungelesen > 0
    ? "Klassisch ist nur noch Lesesicht. Entschieden wird im LN-Dossier — und dort erst, wenn alle Dateien geöffnet sind."
    : "Klassisch ist nur noch Lesesicht. Entschieden wird im LN-Dossier.";
  return {
    nurLesen: true, grund,
    ziel: { view: "ln", unteransicht: "dossier", weekTag: txt(weekTag),
      bi: bi == null ? null : +bi, tag: d == null ? null : +d,
      lnKey: (weekTag != null && bi != null && d != null) ? lnKey(weekTag, bi, d) : null },
  };
}

/** Les trois vues doivent dire la MÊME chose (recette du concept : « statut
 *  et nombre de pièces identiques dans file, Postfach et Klassisch »).
 *  Rend `{ gleich, abweichungen }` — un banc s'en sert, l'écran aussi. */
export function sichtenVergleich({ file, postfach, klassisch } = {}) {
  const lies = (x) => ({
    status: txt(x && x.status) || null,
    dateien: Array.isArray(x && x.dateien) ? x.dateien.length
      : (x && Number.isFinite(+x.dateien) ? +x.dateien : null),
  });
  const a = lies(file), b = lies(postfach), c = lies(klassisch);
  const ab = [];
  const nenn = (feld, x, y, wo) => {
    if (x == null || y == null) { ab.push({ feld, wo, art: "nicht gemessen" }); return; }
    if (x !== y) ab.push({ feld, wo, art: "abweichung", file: x, andere: y });
  };
  nenn("status", a.status, b.status, "postfach");
  nenn("status", a.status, c.status, "klassisch");
  nenn("dateien", a.dateien, b.dateien, "postfach");
  nenn("dateien", a.dateien, c.dateien, "klassisch");
  return { gleich: ab.filter((x) => x.art === "abweichung").length === 0, abweichungen: ab };
}
