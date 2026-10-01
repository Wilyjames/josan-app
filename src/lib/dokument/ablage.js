// ============================================================
//  F4 · 29.09.2026 — OÙ VIT LE DOKUMENT, ET PAR QUELLE PORTE.
//  (Concept du 28.09, clause 219, F4 : « Il vit dans le Baustellen-Postfach et
//  le Datencenter, jamais dans un stockage parallèle. »)
//
//  ============================================================
//  LE MAGASIN, ET POURQUOI UNE CLÉ NEUVE ÉTAIT INDISPENSABLE.
//
//  La consigne était de ranger l'objet dans les clés EXISTANTES du Postfach ou
//  du Datencenter. Les deux ont été lues avant d'écrire une ligne :
//
//   · `state:baustellenfotos` (dateien/repository.js) est indexé par Kasten et
//     porte des PHOTOS — `{ id, fileId, name, note, ts, von }`. Il n'a ni
//     version, ni état, ni prédécesseur, ni couche F2 ; et `postfachBaustellen`
//     comme `sammleDokumente` (catégorie « foto ») le rendent aux écrans
//     COMME des photos. Y ranger un document sortant, ce serait appeler photo
//     ce qui n'en est pas une, et le faire compter dans le volet Fotos.
//   · `state:datencenter` ne porte QUE des réglages : le Datencenter est une
//     PROJECTION (`sammleDokumente` relit les sidecars des autres modules).
//     Il n'a pas de place où ranger quoi que ce soit.
//   · `state:dokumentationen` est le carnet de la CHRONIQUE (livre de bord,
//     décision ⑮ du 12.09), avec son propre cycle. Ses compteurs accueillent
//     déjà l'AKTE ; ses ENTRÉES, non : une chronique n'est pas un document qui
//     part chez un tiers et revient signé.
//
//  Donc une clé neuve, et les trois obligations qui vont avec sont tenues :
//  `state:dokumente` est nommée dans `lib/backup.js` (la sauvegarde la prend),
//  dans `modules/demo/global.js` (la sortie d'usine la vide : c'est de la
//  SAISIE, classe `betrieb`) et par une migration `tabellen_klassen`
//  (`20260929010000_dokumente_tabelle_und_klasse.sql`).
//
//  AUCUNE CLÉ DE BLOB NEUVE POUR LES OCTETS. Le PDF tiré et la pièce de retour
//  déposée vont dans le magasin d'octets EXISTANT — `file:<id>`, par
//  `lib/files.js#saveFile`, avec son index de sauvegarde. `state:dokumente` ne
//  porte que des FICHES, jamais un data-URL.
//
//  ============================================================
//  LES DROITS SUIVENT LA MATRICE EXISTANTE, sans en inventer une seconde.
//  Le domaine est `dateien` (« Dateien & Postfach », lib/roles.js) : c'est déjà
//  celui du Postfach où le document vit, et il couvre master, chefin,
//  teamleiter, einsatzleiter, lnb, kraftstoff, fuhrpark, verwaltung, lohn.
//  `torWache` juge chaque porte d'écriture, exactement comme pour `dateien`.
//
//  EXPORT ET ENVOI SONT AUDITABLES (F4). Cinq codes d'action neufs entrent au
//  Verlauf, chacun avec son libellé allemand dans `verlauf/aktionen.js` et ses
//  cinq traductions (banc k1676).
// ============================================================
import { sGet, sSet, seriellesRepository, gelesenVersion } from "../storage.js";
import { torWache } from "../torwache.js";
// n°159 — QUI A FAIT QUOI EST UNE PERSONNE, PAS UN LIBELLÉ DE PROFIL. Chaque
// champ rangé par ce fichier qui nomme quelqu'un — qui a libéré, qui a signé,
// qui a demandé une correction, qui a ouvert, qui a rendu — passe par
// `akteurPerson`, exactement comme `modules/projekte/repository.js` depuis le
// 01.10 : « Nachtrag décidé par Frida » n'est pas « décidé par la Disposition ».
import { logEreignis, akteurPerson } from "../verlauf.js";
import { saveFile } from "../files.js";
import { uid } from "../format.js";
import { queryClient } from "../../data/queryClient.js";
import {
  normDokument, neuesDokument, neueVersion, zustandSetzen,
  rueckgabeHinterlegen as rueckgabeAufObjekt, rapprochungPasst,
  versionsKette, aktuelleVersion, offenePflicht, refus,
  feldSetzen, zelleSetzen,
  Z_GESENDET, Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT,
} from "./objekt.js";
import { dokumentPdfDatenUrl, messeDokumentPdf, normGabarit } from "./pdf.js";
import { versandSperre, appMeldungen, managerMeldungen } from "./teilen.js";
import {
  zonenVon, papierPflichten,
  unterschreiben as unterschreibenAufObjekt,
  unterschriftenStand as unterschriftenStandRein,
} from "./unterschrift.js";
import { korrekturPruefenAlle, korrekturHerkunft, KORREKTUR_ART } from "./korrektur.js";
// 01.10.2026 — LE DOSSIER DE CONFIANCE (palier 2 du concept LN digital). La
// RÈGLE est pure et vit dans `vertrauen.js` ; ce fichier ne fait que l'appeler,
// ranger ce qu'elle décide et tracer. Aucune de ces décisions n'est recopiée
// ici : l'écran, le Postfach et la Mappe lisent le même fichier.
import {
  freigabePruefen, freigabeEintrag, freigabeStand, freigabeZuruecknehmen,
  verteiltEintrag, istVerteilt, umlaufHinzufuegen, UMLAUF_ART, VERTEIL_WEG,
  korrekturAnfrageEintrag, KORREKTUR_ANFRAGE_ART, BEREIT_ZUR_UNTERSCHRIFT,
  sammelKandidaten, sammelverantwortlicherPruefen,
} from "./vertrauen.js";
// §6.2, nachtrag 3 — l'empreinte du contenu PRÉSENTÉ est celle du PDF tiré,
// pesée UNE fois au moment où on le range, jamais un second hachage ailleurs.
import { sha256VonDatenUrl } from "./empreinte.js";
import { istLnwVorlage } from "../lnwVordruck.js";
import { profileMitAnsicht } from "../roles.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

/** Wortlaut 263 ⑥ : le « Leistungsnachweis-Manager » n'est pas un profil —
 *  ce sont les comptes dont le MENU porte cette vue. Le nom de la vue est
 *  écrit ici, une fois, et la liste se lit à la matrice. */
export const LN_ANSICHT = "ln";

export const DOKUMENTE_KEY = "state:dokumente";
export const DOKUMENTE_QK = ["dokumente"];
export const DOKUMENTE_BEREICH = "dateien";
/** Wortlaut 251 : l'envoi dans l'app a SON domaine, ouvert aux quatorze. */
export const VERSAND_BEREICH = "dokument-senden";

// n°250 — la clé d'invalidation est écrite EN TOUTES LETTRES ici, jamais par
// variable : le garde-fou `interaktion.invalidation-clefs` lit les sources.
function invalidateDokumente() {
  try { queryClient.invalidateQueries({ queryKey: ["dokumente"] }); } catch { /* hors React */ }
}

// Toutes les portes sont jugées sous « dateien », SAUF l'envoi — dans l'app
// (Wortlaut 251) et par la fenêtre de partage (Wortlaut 252) —, jugé sous le
// sien seul : un profil sans « dateien » peut envoyer un document, il ne peut
// ni le ranger, ni le versionner, ni changer son état à la main.
// Wortlaut 260 — LA SIGNATURE N'A PAS DE DOMAINE : son droit suit la ZONE
// (`darfZoneUnterschreiben`, unterschrift.js), accord avec la fenêtre
// voisine. La SA de ces Schichten signe la zone SA, le compte Material la zone
// Lagerist ; un domaine de la matrice ouvrirait toutes les zones à un profil.
// La porte ne passe donc pas par la garde de domaine : elle juge elle-même.
// Wortlaut 263 ⑥ — `anManagerZurueck` N'A PAS DE DOMAINE NON PLUS, pour la
// même raison que la signature : celui qui rend le Leistungsnachweis signé
// est celui qui l'a reçu — la Sakra, un Mitarbeiter. Aucun domaine de la
// Disposition ne la couvre, et lui en imposer un rendrait le geste
// impossible à la seule personne à qui la clause l'adresse. Le fait tient
// lieu de droit, et il est vérifié : sans signature, la porte refuse.
// 01.10.2026 · concept LN digital §3.4 et §3.5 — TROIS PORTES NEUVES SANS
// DOMAINE, ET POUR LA MÊME RAISON QUE LA SIGNATURE : celui qui ouvre le
// document, qui en télécharge le PDF ou qui demande une correction est celui
// qui l'a REÇU — la Sakra, un Mitarbeiter, le client sur l'appareil de la
// Sakra. Aucun domaine de la Disposition ne les couvre, et leur en imposer un
// rendrait le geste impossible aux seules personnes à qui la clause l'adresse.
// Deux de ces portes ne font d'ailleurs que CONSTATER un fait déjà arrivé
// (l'écran s'est ouvert, le PDF est descendu) : les refuser ferait mentir la
// fiche sur ce qui est sorti de la maison.
// `freigeben`, elle, est le geste du MANAGER sur le document qu'il tient : elle
// reste sous « dateien », comme `korrigieren`.
const wache = torWache(DOKUMENTE_BEREICH, {
  ohneWache: ["liste", "kette", "aktuell", "fuerBaustelle", "fuerAkte", "revision",
    "unterschreiben", "anManagerZurueck", "geoeffnet", "heruntergeladen", "korrekturAnfordern"],
  je: { versenden: VERSAND_BEREICH, geteilt: VERSAND_BEREICH },
});

/** La liste du magasin, toujours une LISTE (le magasin est un tableau de
 *  fiches). Un magasin jamais écrit rend `[]` — et c'est la vérité : il n'y a
 *  aucun document, pas « on ne sait pas ». */
const lies = async () => {
  const roh = await sGet(DOKUMENTE_KEY, []);
  return Array.isArray(roh) ? roh.map(normDokument).filter(Boolean) : [];
};

/** Remplace une fiche par son id, ou l'ajoute. Jamais deux fois le même id. */
const setze = (liste, dok) => {
  const i = liste.findIndex((d) => d.id === dok.id);
  if (i < 0) return [...liste, dok];
  const kopie = liste.slice();
  kopie[i] = dok;
  return kopie;
};

// L'ENVELOPPE PORTE LE CODE AU PREMIER RANG, ET ELLE EST NOMMÉE AU BALAYAGE.
// Leçon de `klaerungSpur` (05.09, écart Abbildung) : une enveloppe que le
// balayage de K-1676 ne connaît pas rend ses codes INVISIBLES au banc — ils
// n'entrent donc jamais dans `AKTION_LABEL`, et l'écran Verlauf les rend en
// allemand bricolé, hors tt(), pour les cinq langues. Le nom `dokumentSpur`
// est inscrit dans `verlauf/__tests__/aktionen-balayage.js` (rang 0) ; il ne
// s'appelle surtout PAS `spure`, que le balayage lirait comme un émetteur à
// objet et sur lequel il ne récolterait rien, en silence.
const dokumentSpur = (aktion, dok, extra) => {
  try {
    logEreignis({
      aktion, domaene: "dateien",
      ref: dok ? { typ: "dokument", id: dok.id, version: dok.version, vorlage: dok.vorlage } : null,
      details: extra || null,
    });
  } catch { /* une trace qui échoue ne change pas le fait */ }
};

/**
 *  01.10.2026 · concept LN digital §6.1 et §6.2 — UN ARTEFACT PDF, TIRÉ, RANGÉ
 *  ET PESÉ, EN UN SEUL ENDROIT.
 *
 *  Quatre portes tiraient le PDF avec quatre copies des quatre mêmes lignes
 *  (`exportieren`, `versenden`, `freigeben`, le retour au manager) : « les
 *  artefacts PDF successifs sont conservés et identifiés, jamais régénérés en
 *  silence » (§6.1) ne tient que si un seul code les identifie.
 *
 *  Elle PÈSE aussi la pièce. L'empreinte entre dans `ausgabe` — c'est elle que
 *  la libération reprend, et c'est elle que chaque signature porte sous
 *  `inhaltEmpreinte` : « une empreinte sert à détecter une différence de
 *  contenu ; elle n'authentifie pas à elle seule une personne » (§6.2). Sans
 *  WebCrypto, `sha256VonDatenUrl` rend `null`, et `null` reste `null` : on ne
 *  se replie pas sur un hachage court qu'on appellerait SHA-256.
 *
 *  Rend `{ dateiId, datei, plan, empreinte, ausgabe }`. Elle N'ÉCRIT PAS la
 *  fiche : c'est l'appelant qui range, une fois.
 */
async function pdfAblegen(gabarit, dok, { von = null, plan = null } = {}) {
  const gemessen = plan || await messeDokumentPdf(gabarit, dok);
  const datei = await dokumentPdfDatenUrl(gabarit, dok, { plan: gemessen });
  const dateiId = "dokp-" + uid();
  await saveFile(dateiId, datei);
  const empreinte = await sha256VonDatenUrl(datei && datei.data);
  return {
    dateiId, datei, plan: gemessen, empreinte,
    ausgabe: {
      dateiId, name: datei.name, am: new Date().toISOString(), von: akteurPerson(von),
      seiten: gemessen.seiten, ueberlaeufe: gemessen.ueberlaeufe.length,
      empreinte: empreinte || null,
    },
  };
}

/**
 *  01.10.2026 · concept LN digital §3.3 et §6.1 — LA MARQUE DE DISTRIBUTION,
 *  POSÉE UNE SEULE FOIS.
 *
 *  « Dès qu'une version est envoyée, son contenu distribué est conservé. » La
 *  PREMIÈRE sortie fait foi : un second envoi de la même version ajoute un fait
 *  de circulation, il ne réécrit pas la pièce qui est déjà chez quelqu'un. Le
 *  jour où elle serait réécrite, la pièce « telle qu'elle est partie » (§3.3)
 *  cesserait d'être retrouvable.
 *
 *  Sans `dateiId`, la marque n'est PAS posée : on ne sait pas nommer l'artefact
 *  qui a quitté la maison, et une marque qui ne désigne aucune pièce ferait
 *  croire qu'on peut la retrouver. Le fait de circulation, lui, est noté quoi
 *  qu'il arrive.
 */
function verteiltMarkieren(dok, { am = null, von = null, dateiId = null, weg = null, empreinte = null } = {}) {
  if (istVerteilt(dok)) return dok;
  const e = verteiltEintrag({
    am, von: akteurPerson(von), dateiId, weg,
    empreinte: empreinte || (dok && dok.ausgabe && typeof dok.ausgabe.empreinte === "string" ? dok.ausgabe.empreinte : null),
  });
  return e ? { ...dok, verteilt: e } : dok;
}

/** Les tables du gabarit et leurs colonnes, à plat — pour juger qu'une cellule
 *  NOMMÉE dans une demande de correction existe. On ne demande pas ici si elle
 *  se corrige : le terrain a le droit de pointer une colonne du bureau du
 *  donneur d'ordre pour dire qu'elle est fausse. Ce qui est refusé, c'est un
 *  renvoi vers une case qui n'existe pas. */
function normGabaritFuerAnfrage(gabarit) {
  const G = normGabarit(gabarit);
  const abschnitte = G && G.abschnitte ? G.abschnitte : [];
  return abschnitte
    .filter((a) => String((a && a.art) || "").trim() === "tabelle" && String((a && a.tabelle) || "").trim())
    .map((a) => ({
      tabelle: String(a.tabelle).trim(),
      spalten: (Array.isArray(a.spalten) ? a.spalten : [])
        .map((c) => String((c && c.feld) || "").trim()).filter(Boolean),
    }));
}

/** L'empreinte du contenu que la personne a VU avant de signer : celle du PDF
 *  libéré, à défaut celle du dernier tirage rangé. `null` quand on ne l'a pas
 *  pesée — jamais une chaîne vide qui passerait pour une empreinte. */
function praesentierteEmpreinte(dok) {
  const f = freigabeStand(dok);
  if (f && f.empreinte) return f.empreinte;
  const a = dok && dok.ausgabe && typeof dok.ausgabe === "object" ? dok.ausgabe : null;
  return a && typeof a.empreinte === "string" && a.empreinte ? a.empreinte : null;
}

/**
 *  30.09.2026 · Wortlaut 263 ⑥ — LE RETOUR AU LEISTUNGSNACHWEIS-MANAGER,
 *  PRÉPARÉ UNE FOIS POUR LES DEUX CHEMINS.
 *
 *  Deux appelants : la dernière signature (`unterschreiben`, automatiquement)
 *  et le geste explicite du receveur (`anManagerZurueck`, que la Sakra-Mappe
 *  câble). Une seule règle, donc une seule fonction — deux copies finiraient
 *  par tirer deux PDF différents du même document.
 *
 *  ELLE NE RANGE PAS LA FICHE : elle tire le PDF, le dépose au magasin
 *  d'octets, SONNE, et rend le document prêt. C'est l'appelant qui écrit, une
 *  fois. L'ordre est celui de `versenden` — les cloches AVANT la fiche : une
 *  fiche qui dirait « rendu » sans qu'aucune cloche n'ait sonné serait un
 *  retour raconté, pas un retour.
 */
async function rueckmeldungVorbereiten(dok, gabarit, { von = null } = {}) {
  if (!istLnwVorlage(dok && dok.vorlage)) {
    return { refus: refus("kein_leistungsnachweis", { vorlage: (dok && dok.vorlage) || null }) };
  }
  const d = normDokument(dok);
  // « le LN SIGNÉ … revient au manager » : sans signature, il n'y a rien à
  // rendre, et l'inventer serait fabriquer un fait.
  if (!d || !d.unterschriften.length) return { refus: refus("ohne_unterschrift_kein_rueckweg") };
  const drolen = profileMitAnsicht(LN_ANSICHT);
  if (!drolen.length) return { refus: refus("keine_manager_empfaenger", { ansicht: LN_ANSICHT }) };

  // ------------------------------------------------------------
  //  01.10.2026 · concept LN digital §3.6 — UN SEUL RETOUR PAR LN ET PAR
  //  VERSION, ET UNE RÉVISION QUAND LES PREUVES CHANGENT.
  //
  //  « Le retour devient un événement unique par LN/version et révision des
  //  preuves. Un nouvel essai réseau ou l'emploi du bouton après le retour
  //  automatique retrouve ce retour ; il ne crée pas une seconde réception.
  //  Une preuve supplémentaire met à jour le dossier commun. »
  //
  //  Le compte des signatures EST la révision des preuves : tant qu'il n'a pas
  //  bougé, rien de neuf n'est arrivé, et un second appel ne tire pas un second
  //  PDF, ne sonne pas une seconde fois et ne réécrit pas la fiche. Dès qu'une
  //  preuve s'ajoute, le retour se met à jour — et les cloches, d'id
  //  déterministe par document et par profil, REMPLACENT les précédentes au
  //  lieu de s'empiler.
  // ------------------------------------------------------------
  const alt = d.rueckmeldung && typeof d.rueckmeldung === "object" ? d.rueckmeldung : null;
  if (alt && String(alt.dateiId || "") && Number(alt.version) === d.version
    && Number(alt.unterschriften) === d.unterschriften.length) {
    return {
      dokument: d, datei: null, plan: null, dateiId: String(alt.dateiId),
      drolen, gemeldet: 0, wiederholung: true, rueckmeldung: alt,
    };
  }

  // §3.6 — « Le retour reste distinct de la complétude totale : les obligations
  // papier encore ouvertes sont indiquées dans ce retour. » Elles sont donc
  // MESURÉES avant d'envoyer, rangées sur la fiche et dites dans la cloche.
  const pflichten = papierPflichten(gabarit, d);
  const stand = unterschriftenStandVon(d, gabarit, pflichten);
  const papierOffen = stand && stand.papierOffen ? stand.papierOffen.map((p) => p.label) : null;

  const tirage = await pdfAblegen(gabarit, d, { von });
  const rueckmeldung = {
    am: new Date().toISOString(), von: akteurPerson(von),
    dateiId: tirage.dateiId, version: d.version,
    unterschriften: d.unterschriften.length,
    // `null` = on n'a pas lu le modèle, et le retour le dit ; `[]` = lu, rien
    // n'est ouvert. Les deux ne se lisent pas pareil, surtout dans un retour.
    papierOffen,
    empreinte: tirage.empreinte || null,
  };
  const neu = { ...d, ausgabe: tirage.ausgabe, rueckmeldung };
  const meldungen = managerMeldungen(neu, gabarit, drolen, {
    dateiId: tirage.dateiId, von, unterzeichner: d.unterschriften.map((u) => u.name),
    papierOffen,
  });
  await notificationsRepository.sendeAlle(meldungen);
  return {
    dokument: neu, datei: tirage.datei, plan: tirage.plan, dateiId: tirage.dateiId,
    drolen, gemeldet: meldungen.length, wiederholung: false, rueckmeldung, papierOffen,
  };
}

/** L'état des signatures de ce document, obligations papier comprises. Une
 *  ligne, pour que les portes ne recopient pas le croisement gabarit + modèle. */
function unterschriftenStandVon(dok, gabarit, pflichten = undefined) {
  const p = pflichten === undefined ? papierPflichten(gabarit, dok) : pflichten;
  return unterschriftenStandRein(dok, zonenVon(gabarit), { papier: p });
}

const _ablageRoh = {
  // ---------------- lecture ----------------
  async liste() { return lies(); },

  /** La chaîne complète d'un document (version 1 → dernière). */
  async kette(wurzel) { return versionsKette(await lies(), wurzel); },

  /** La version qui fait foi aujourd'hui. */
  async aktuell(wurzel) { return aktuelleVersion(await lies(), wurzel); },

  /** Le volet « Dokumente » du Baustellen-Postfach : les documents d'UN Kasten.
   *  `baustelle` est la clé `${week.tag}|${bi}` que le Postfach emploie déjà
   *  partout (LN-Management, Kraftstoff, photos) — aucune seconde identité. */
  async fuerBaustelle(baustelleKey) {
    const k = String(baustelleKey || "").trim();
    if (!k) return [];
    return (await lies()).filter((d) => d.baustelle === k);
  },

  /** Le dossier d'un chantier : tout ce qui est sorti sous ce numéro d'AKTE. */
  async fuerAkte(nummer) {
    const n = String(nummer || "").trim();
    if (!n) return [];
    return (await lies()).filter((d) => d.akte === n);
  },

  /**
   *  01.10.2026 · concept LN digital §6.3 — LA RÉVISION SUR LAQUELLE UN ÉCRAN
   *  TRAVAILLE.
   *
   *  « Une collision de version affiche le changement et exige une nouvelle
   *  lecture avant un nouveau geste. » L'écran lit la révision en même temps
   *  que le document, et la rend au geste ; la porte compare. Ce n'est PAS un
   *  compteur neuf (nachtrag 1) : c'est celui du compare-and-swap du magasin
   *  (n°428), lu tel qu'il est. `null` = cette page n'a pas de lecture fraîche,
   *  et la porte ne jugera alors aucune collision — « je ne sais pas » ne se
   *  transforme pas en « c'est à jour ».
   */
  async revision() {
    await lies();
    return gelesenVersion(DOKUMENTE_KEY);
  },

  // ---------------- écriture ----------------
  /**
   *  Pose un BROUILLON. Rien n'est déduit : le contenu (`felder`, `tabellen`,
   *  `zuErgaenzen`) est composé par le module qui connaît le métier — la
   *  Checkliste, la Kontrolle, le LNW — et cette porte ne fait que le ranger.
   */
  async entwurfAnlegen({ vorlage, vorlageVersion, akte = null, baustelle = null, sids = null,
    zeitraum = null, felder = null, tabellen = null, zuErgaenzen = null, von = null } = {}) {
    const nein = wache("entwurfAnlegen");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    if (!vorlage) return { refus: refus("kein_feldname") };
    const jetzt = new Date().toISOString();
    const dok = neuesDokument({
      id: "dok-" + uid(), vorlage, vorlageVersion, akte, baustelle, sids,
      zeitraum, felder, tabellen, zuErgaenzen, jetzt, erstelltVon: von,
    });
    await sSet(DOKUMENTE_KEY, setze(await lies(), dok));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_erzeugt", dok, { vorlage: dok.vorlage, akte: dok.akte, zustand: dok.zustand });
    return { dokument: dok };
  },

  /**
   *  29.09.2026 — LA PIÈCE UNIQUE D'UN DOSSIER, TENUE À JOUR. Une Baustelle a
   *  UNE Checkliste, une seule pour tous ses jours (Wortlaut 235) : poser un
   *  brouillon à chaque geste en ouvrirait une seconde. Cette porte cherche
   *  donc d'abord la chaîne du dossier, par le modèle et par le numéro d'AKTE
   *  ou par l'une des clés de Kasten de la grappe (un brouillon posé avant
   *  que le dossier n'ait son numéro porte la clé du Kasten), puis :
   *    · aucune chaîne : le brouillon est posé, version 1 (`angelegt`) ;
   *    · la dernière version porte déjà ce contenu : RIEN n'est écrit
   *      (`unveraendert`), un second clic ou un second appel ne change rien ;
   *    · sinon une version neuve se relie à la chaîne (`neue_version`), et la
   *      précédente reste telle qu'elle était, sortie ou non.
   *  La lecture de la chaîne et l'écriture tiennent dans la MÊME file de la
   *  clé (seriellesRepository) : deux appels simultanés ne posent jamais deux
   *  chaînes. Elle n'appelle aucune autre méthode de cette porte, qui
   *  attendrait la file qu'elle tient déjà. C'est la porte que l'automatisme
   *  de la clause 235 appellera à la naissance d'un chantier.
   */
  async nachfuehren({ vorlage, vorlageVersion = null, akte = null, anr = null, baustelle = null, baustellen = [], sids = null, zeitraum = null, felder = null, tabellen = null, zuErgaenzen = null, von = null, grund = "" } = {}) {
    const nein = wache("nachfuehren");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    if (!vorlage) return { refus: refus("kein_feldname") };
    const liste = await lies();
    const nummer = String(akte || "").trim();
    // Wortlaut 246 : une Checkliste PAR A-NUMMER. Quand l'appelant nomme son
    // A-Nummer, seule la chaîne de CETTE A-Nummer est la sienne — l'AKTE et les
    // Kästen, communs aux A-Nummern d'une grappe, ne suffisent plus à la dire.
    const nr = String(anr || "").trim().toLowerCase();
    const kaesten = new Set([baustelle, ...(Array.isArray(baustellen) ? baustellen : [])]
      .map((k) => String(k || "").trim()).filter(Boolean));
    const letzte = liste
      .filter((d) => d.vorlage === vorlage && ((nummer && d.akte === nummer) || kaesten.has(d.baustelle))
        && (!nr || String(d.anr || "").trim().toLowerCase() === nr))
      .sort((a, b) => (a.version || 1) - (b.version || 1) || String(a.erstelltAm || "").localeCompare(String(b.erstelltAm || "")))
      .pop() || null;
    const jetzt = new Date().toISOString();
    if (!letzte) {
      const dok = neuesDokument({
        id: "dok-" + uid(), vorlage, vorlageVersion, akte: nummer || null, anr: String(anr || "").trim() || null, baustelle, sids,
        zeitraum, felder, tabellen, zuErgaenzen, jetzt, erstelltVon: von,
      });
      await sSet(DOKUMENTE_KEY, setze(liste, dok));
      invalidateDokumente();
      dokumentSpur("ausgangsdokument_erzeugt", dok, { vorlage: dok.vorlage, akte: dok.akte, zustand: dok.zustand });
      return { art: "angelegt", dokument: dok };
    }
    // Le contenu se compare sous la MÊME forme normale des deux côtés : un
    // champ que `normDokument` complète ne doit pas passer pour un changement.
    const inhalt = (d) => JSON.stringify([d.akte || null, d.zeitraum || null, d.felder, d.tabellen, d.zuErgaenzen]);
    const kandidat = normDokument({ ...letzte, akte: nummer || letzte.akte || null, zeitraum, felder, tabellen, zuErgaenzen });
    if (kandidat && inhalt(kandidat) === inhalt(letzte)) return { art: "unveraendert", dokument: letzte };
    const r = neueVersion(letzte, { id: "dok-" + uid(), jetzt, von, grund, felder, tabellen, zuErgaenzen });
    if (r.refus) return r;
    // Le numéro d'AKTE a pu naître après la version précédente : la version
    // neuve le porte, et la période suit le plan.
    const neu = { ...r.dokument, akte: nummer || r.dokument.akte || null, zeitraum: zeitraum || r.dokument.zeitraum || null };
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_version", neu, { vorgaenger: letzte.id, vorgaengerVersion: letzte.version, grund: grund || null });
    return { art: "neue_version", dokument: neu };
  },

  /** Range une fiche déjà composée (mise à jour d'un brouillon vivant). Refuse
   *  un document FIGÉ : après signature, on relie une version, on ne réécrit
   *  pas (F4). */
  async speichern(dokument) {
    const nein = wache("speichern");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const d = normDokument(dokument);
    if (!d || !d.id) return { refus: refus("kein_feldname") };
    const liste = await lies();
    const alt = liste.find((x) => x.id === d.id);
    if (alt && (alt.zustand === Z_UNTERSCHRIEBEN || alt.zustand === Z_ARCHIVIERT)) {
      return { refus: refus("eingefroren", { zustand: alt.zustand }) };
    }
    // Wortlaut 260 : une zone signée atteste CE contenu — il ne se réécrit pas.
    const altNorm = alt ? normDokument(alt) : null;
    if (altNorm && altNorm.unterschriften.length) {
      return { refus: refus("inhalt_unterschrieben", { unterschriften: altNorm.unterschriften.length }) };
    }
    // 01.10.2026 · §3.3 — `speichern` REMPLACE la fiche entière : c'est bien
    // « une modification ultérieure du brouillon », et elle retire donc la
    // libération comme `korrigieren` le fait. Ne le faire que dans
    // `korrigieren` aurait laissé une porte par laquelle un contenu modifié
    // repart sous une libération qui portait sur l'autre.
    const jetzt = new Date().toISOString();
    const zurueck = freigabeZuruecknehmen(d, {
      am: jetzt, von: akteurPerson(d.geaendertVon),
      grund: "Freigabe zurückgenommen: der Entwurf wurde nach der Freigabe geändert",
    });
    const neu = { ...(zurueck ? zurueck.dokument : d), geaendertAm: jetzt };
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    if (zurueck) {
      dokumentSpur("ausgangsdokument_freigabe_zurueck", neu, {
        freigabeVon: zurueck.freigabe.von, freigabeAm: zurueck.freigabe.am,
        grund: "Freigabe zurückgenommen: der Entwurf wurde nach der Freigabe geändert",
      });
    }
    return { dokument: neu, freigabeZurueckgenommen: zurueck ? zurueck.freigabe : null };
  },

  /**
   *  30.09.2026 · Wortlaut 263 ② — LA CORRECTION À LA MAIN DU
   *  LEISTUNGSNACHWEIS-MANAGER. UNE porte, un lot, une écriture.
   *
   *  « le Leistungsnachweismanager avant l'envoi au Sakra ( ou a qui de
   *  droit ) peut le modifier manuellement ou l'ajuster selon la realite sur
   *  le terrain … il peut modifier manuellement toutes les infos » (Wilfrid).
   *
   *  POURQUOI UN LOT ET PAS UNE CASE À LA FOIS. Un écran de correction change
   *  vingt cases avant d'enregistrer. Vingt appels feraient vingt versions du
   *  magasin, vingt lignes au Verlauf, et surtout : si le dixième échouait,
   *  le document resterait à moitié corrigé sans que personne le sache. Le lot
   *  est jugé ENTIER avant la première écriture (`korrekturPruefenAlle`), puis
   *  appliqué en mémoire, puis rangé une fois.
   *
   *  CE QUI EST JUGÉ, ET DANS CET ORDRE : le droit (domaine « dateien », celui
   *  du Postfach où le document vit), l'existence du document, puis les règles
   *  pures — modèle (un Leistungsnachweis, pas une Checkliste), état (figé,
   *  signé), colonnes du bureau, ligne vide du vordruck. Un lot qui ne change
   *  rien ne s'écrit pas et le dit (`keine_aenderung`) : un second clic sur
   *  « Speichern » ne fabrique pas une écriture.
   *
   *  CHAQUE VALEUR POSÉE PORTE SA COUCHE ET SON ORIGINE : « befund » (le
   *  manager CONSTATE le terrain, il ne planifie pas) et « ln-manager ».
   *  Rien n'est deviné : ce qui n'est pas dit reste ce qu'il était.
   *
   *  HORS DU CHAMP DU GATE SWEEP, comme `versenden`, `geteilt` et
   *  `nachfuehren` : le balayage n'énumère que les objets `…Repository`.
   */
  async korrigieren(id, gabarit, { aenderungen = [], von = null, grund = "" } = {}) {
    const nein = wache("korrigieren");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const geprueft = korrekturPruefenAlle(gabarit, dok, aenderungen);
    if (geprueft.refus) return geprueft;

    let arbeit = dok;
    for (const a of geprueft.aenderungen) {
      const r = a.art === KORREKTUR_ART.ZELLE
        ? zelleSetzen(arbeit, a.tabelle, a.zeile, a.feld, a.wert, korrekturHerkunft.schicht, korrekturHerkunft.herkunft)
        : feldSetzen(arbeit, a.feld, a.wert, korrekturHerkunft.schicht, korrekturHerkunft.herkunft);
      // Une seule case refusée arrête TOUT : rien n'a encore été rangé, donc
      // le document du magasin est exactement celui d'avant le geste.
      if (r.refus) return r;
      arbeit = r.dokument;
    }
    // `feldSetzen(…, null)` pose la valeur `null` : le champ redevient inconnu
    // pour `dokumentFeld` (il ne lit qu'une valeur non vide), et la liste « zu
    // ergänzen » n'invente rien de plus qu'avant le geste.
    const jetzt = new Date().toISOString();
    const person = akteurPerson(von);

    // ============================================================
    //  01.10.2026 · concept LN digital §3.3 et §6.1 — UNE CORRECTION APRÈS
    //  L'ENVOI PRODUIT LA VERSION SUIVANTE, MÊME SANS SIGNATURE.
    //
    //  « Toute correction après cet envoi produit une version suivante, même
    //  sans signature. Les destinataires voient quelle version remplace
    //  laquelle ; un PDF déjà transmis reste retrouvable tel qu'il est parti. »
    //
    //  `inhaltGesperrt` n'arrêtait le contenu qu'à la PREMIÈRE SIGNATURE. Entre
    //  l'envoi et la première signature, le manager pouvait donc réécrire les
    //  cellules du papier que la Sakra avait déjà sur son téléphone : deux
    //  feuilles différentes portaient le même numéro de version chez deux
    //  lecteurs — exactement ce que `DOKUMENT_UEBERGAENGE` refuse pour
    //  « abgelehnt ».
    //
    //  La correction n'est PAS refusée pour autant (ce serait enfermer le
    //  manager) : elle se pose sur une version NEUVE, chaînée, vierge de
    //  signatures, de libération, de distribution et de circulation — c'est
    //  `neueVersion` (objekt.js) qui garantit chacun de ces vides. La version
    //  partie n'est pas touchée, et son PDF reste rangé sous son `dateiId`.
    // ============================================================
    if (istVerteilt(dok)) {
      const r = neueVersion(dok, {
        id: "dok-" + uid(), jetzt, von: person,
        grund: grund || "Korrektur nach dem Versand",
        felder: arbeit.felder, tabellen: arbeit.tabellen, zuErgaenzen: arbeit.zuErgaenzen,
      });
      if (r.refus) return r;
      await sSet(DOKUMENTE_KEY, setze(liste, r.dokument));
      invalidateDokumente();
      dokumentSpur("ausgangsdokument_version", r.dokument, {
        vorgaenger: dok.id, vorgaengerVersion: dok.version,
        grund: grund || "Korrektur nach dem Versand", wer: person,
        weil: "verteilte Fassung wird nicht überschrieben",
      });
      dokumentSpur("ausgangsdokument_korrigiert", r.dokument, {
        felder: geprueft.aenderungen.filter((a) => a.art === KORREKTUR_ART.FELD).length,
        zellen: geprueft.aenderungen.filter((a) => a.art === KORREKTUR_ART.ZELLE).length,
        herkunft: korrekturHerkunft.herkunft, schicht: korrekturHerkunft.schicht,
        wer: person, grund: grund || null, neueVersion: r.dokument.version,
      });
      return {
        dokument: r.dokument, geaendert: geprueft.aenderungen.length,
        neueVersion: true, vorgaenger: dok.id, vorgaengerVersion: dok.version,
      };
    }

    // §3.3 — « Une modification ultérieure du brouillon RETIRE cette
    // libération. » Le retrait est un fait tracé : le manager qui rouvre son
    // écran doit voir que « Bereit zur Unterschrift » a disparu, et savoir
    // pourquoi. Le taire laisserait partir à la signature un contenu que
    // personne n'a plus contrôlé.
    const zurueck = freigabeZuruecknehmen(arbeit, {
      am: jetzt, von: person,
      grund: "Freigabe zurückgenommen: der Entwurf wurde nach der Freigabe geändert",
    });
    const neu = { ...(zurueck ? zurueck.dokument : arbeit), geaendertAm: jetzt };
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_korrigiert", neu, {
      felder: geprueft.aenderungen.filter((a) => a.art === KORREKTUR_ART.FELD).length,
      zellen: geprueft.aenderungen.filter((a) => a.art === KORREKTUR_ART.ZELLE).length,
      herkunft: korrekturHerkunft.herkunft, schicht: korrekturHerkunft.schicht,
      wer: person, grund: grund || null,
    });
    if (zurueck) {
      dokumentSpur("ausgangsdokument_freigabe_zurueck", neu, {
        wer: person, freigabeVon: zurueck.freigabe.von, freigabeAm: zurueck.freigabe.am,
        grund: "Freigabe zurückgenommen: der Entwurf wurde nach der Freigabe geändert",
      });
    }
    return {
      dokument: neu, geaendert: geprueft.aenderungen.length,
      freigabeZurueckgenommen: zurueck ? zurueck.freigabe : null,
    };
  },

  /**
   *  ============================================================
   *  01.10.2026 · concept LN digital §3.3 — « ZUR UNTERSCHRIFT FREIGEBEN ».
   *
   *  LA LIBÉRATION EXPLICITE DU MANAGER, ET CE QU'ELLE N'EST PAS.
   *
   *  Ce n'est PAS un huitième état : les sept de F4 restent les sept, et le
   *  concept le dit en toutes lettres (« il n'ajoute pas encore un état à la
   *  base existante »). C'est une DÉCISION, rangée sur la version, que le
   *  libellé « Bereit zur Unterschrift » se contente de LIRE.
   *
   *  Ce n'est pas non plus la « Freigabe » de la fenêtre voisine : la QM-Freigabe
   *  de la Kontrolle a son domaine (`qm_freigabe`) et son propre acte. Celle-ci
   *  est celle du LEISTUNGSNACHWEIS, et elle ne s'applique qu'à lui — une
   *  Checkliste ou une Baustellenkontrolle est refusée, nommément.
   *
   *  QUATRE VÉRIFICATIONS, DANS L'ORDRE DU §3.3, et la première qui refuse
   *  arrête tout : les champs obligatoires et les correspondances de fonctions,
   *  la MESURE du PDF (pages, débordements, emplacements des signatures), les
   *  destinataires et les personnes autorisées par zone, le parcours papier des
   *  obligations manuscrites. La règle est pure (`vertrauen.js`) : l'écran
   *  l'appelle AVANT le clic pour porter le motif sur son bouton (S38), et la
   *  porte la rejoue — « Les contrôles de l'interface sont reproduits côté
   *  serveur » (§6.3).
   *
   *  L'ORDRE EST VOULU : MESURER, JUGER, PUIS TIRER. Le PDF n'est rendu et rangé
   *  qu'une fois les quatre vérifications passées — un refus ne doit pas laisser
   *  un artefact orphelin dans le magasin d'octets.
   *
   *  Ce que la libération identifie (§3.3) : l'auteur, la date, la version et le
   *  PDF CONTRÔLÉ — celui que le manager a vu, avec son `dateiId` et son
   *  empreinte. C'est sur CE contenu que les signatures porteront.
   *
   *  HORS DU CHAMP DU GATE SWEEP, comme `korrigieren` et `versenden` : le
   *  balayage n'énumère que les objets `…Repository`. Sa garde est celle de
   *  `torWache`, jugée ici à chaque appel.
   *  ============================================================
   */
  async freigeben(id, gabarit, { von = null, einsaetze = null, empfaenger = null, profile = null } = {}) {
    const nein = wache("freigeben");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (!istLnwVorlage(dok.vorlage)) {
      return { refus: refus("kein_leistungsnachweis", { vorlage: dok.vorlage || null }) };
    }
    // LA MESURE D'ABORD, et un moteur qui tombe est un refus NOMMÉ : sans
    // mesure, pas de libération (« Le manager voit le PDF complet avant de
    // confirmer »). Un `catch` muet rendrait la vérification ② inerte.
    let plan;
    try { plan = await messeDokumentPdf(gabarit, dok); }
    catch (e) {
      return { refus: refus("freigabe_ohne_pdf_mass", { grund: (e && e.message) || String(e) }) };
    }
    const geprueft = freigabePruefen(dok, gabarit, { plan, einsaetze, empfaenger, profile });
    if (geprueft.refus) return geprueft;

    const tirage = await pdfAblegen(gabarit, dok, { von, plan });
    const person = akteurPerson(von);
    const freigabe = freigabeEintrag({
      von: person, am: new Date().toISOString(), version: dok.version,
      dateiId: tirage.dateiId, empreinte: tirage.empreinte, pruefungen: geprueft.pruefungen,
    });
    if (!freigabe) {
      // `freigabeEintrag` refuse une décision incomplète — et la cause la plus
      // probable est un auteur qui n'est pas quelqu'un (n°159 : un libellé de
      // profil n'a pas de nom). Le dire vaut mieux que ranger une libération
      // que personne n'a signée.
      return { refus: refus("ohne_person", { von: von == null ? null : String(von) }) };
    }
    const neu = { ...dok, ausgabe: tirage.ausgabe, freigabe };
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_freigegeben", neu, {
      wer: person, datei: tirage.datei.name, seiten: tirage.plan.seiten,
      ueberlaeufe: tirage.plan.ueberlaeufe.length,
      empreinte: tirage.empreinte || null,
      pruefungen: geprueft.pruefungen.join(", "),
    });
    return { dokument: neu, freigabe, label: BEREIT_ZUR_UNTERSCHRIFT, datei: tirage.datei, plan: tirage.plan };
  },

  /**
   *  ============================================================
   *  01.10.2026 · concept LN digital §3.2 et §3.5 — LES DEUX DEMANDES DE
   *  CORRECTION, ET LE CHOIX DU PAPIER.
   *
   *  TROIS MOTIFS, ET ILS NE DISENT PAS LA MÊME CHOSE (§5) :
   *   · `feld`   le terrain : « Angaben stimmen nicht », cellules nommées
   *              (§3.2). « Le manager tranche la correction ; le receveur
   *              conserve ses droits de réception et de signature » — cette
   *              porte ne touche donc NI les cellules NI les droits ;
   *   · `kunde`  le client, depuis le mode client, sous le nom qu'il DÉCLARE
   *              (§3.5, décision 3) ;
   *   · `papier` « Auf Papier unterschreiben ». Un choix de canal, tracé, qui
   *              n'est PAS un refus de la prestation (§3.5) et qui n'ouvre
   *              aucune tâche de correction : il n'y a rien à corriger.
   *
   *  ELLE NE RÉÉCRIT AUCUNE CELLULE. C'est un FAIT ajouté à la version, et une
   *  tâche pour le manager dans la file UNIQUE de décision (`entscheidungen.js`,
   *  règle `ln_korrektur_angefordert`) : pas une seconde file, pas un second
   *  écran (nachtrag 4).
   *
   *  Les cellules nommées sont vérifiées CONTRE LE GABARIT, mais sans la règle
   *  de `korrigieren` : le terrain peut très bien pointer une colonne du bureau
   *  du donneur d'ordre pour dire qu'elle est fausse. Ce qui est refusé, c'est
   *  une cellule qui n'existe pas — un renvoi vers rien n'aide personne.
   *
   *  HORS DU CHAMP DU GATE SWEEP, comme `unterschreiben`.
   *  ============================================================
   */
  async korrekturAnfordern(id, gabarit, { von = null, art = KORREKTUR_ANFRAGE_ART.FELD, zellen = null, grund = "" } = {}) {
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (!istLnwVorlage(dok.vorlage)) {
      return { refus: refus("kein_leistungsnachweis", { vorlage: dok.vorlage || null }) };
    }
    const person = akteurPerson(von);
    if (!person) return { refus: refus("ohne_person", { von: von == null ? null : String(von) }) };
    if (!String(grund || "").trim()) return { refus: refus("korrektur_ohne_grund", { art: String(art || "") || null }) };
    const G = normGabaritFuerAnfrage(gabarit);
    if (Array.isArray(zellen)) {
      for (const z of zellen) {
        const t = String((z && z.tabelle) || "").trim();
        const f = String((z && z.feld) || "").trim();
        const a = G.find((x) => x.tabelle === t) || null;
        if (!a) return { refus: refus("unbekannte_tabelle", { tabelle: t || null }) };
        if (!a.spalten.includes(f)) return { refus: refus("unbekannte_spalte", { tabelle: t, feld: f || null }) };
      }
    }
    const anfrage = korrekturAnfrageEintrag({
      art, von: person, am: new Date().toISOString(), version: dok.version, zellen, grund,
    });
    if (!anfrage) return { refus: refus("korrektur_unbekannte_art", { art: String(art || "") || null }) };
    const alt = Array.isArray(dok.korrekturAnfragen) ? dok.korrekturAnfragen : [];
    const neu = { ...dok, korrekturAnfragen: [...alt, anfrage], geaendertAm: anfrage.am };
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_korrektur_angefordert", neu, {
      art: anfrage.art, wer: person, grund: anfrage.grund,
      zellen: anfrage.zellen === null ? null : anfrage.zellen.length,
      aufgabe: anfrage.aufgabe,
    });
    return { dokument: neu, anfrage, aufgabe: anfrage.aufgabe };
  },

  /**
   *  01.10.2026 · concept LN digital §3.4 — « OUVERTURE CONSTATÉE DANS L'APP ».
   *
   *  L'écran du document s'est ouvert depuis la cloche. Ce fait n'est PAS une
   *  lecture, et surtout il ne se DÉDUIT de rien : « Le Cockpit ne déduit ni
   *  réception ni lecture WhatsApp de l'ouverture du partage. »
   *
   *  IDEMPOTENTE PAR PERSONNE ET PAR VERSION. La même personne qui rouvre dix
   *  fois le même document ne l'a pas ouvert dix fois : elle l'a ouvert. Un
   *  nouvel essai ne réécrit donc RIEN — ni la fiche, ni le journal.
   */
  async geoeffnet(id, { von = null, maId = null } = {}) {
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const person = akteurPerson(von);
    const r = umlaufHinzufuegen(dok, {
      art: UMLAUF_ART.GEOEFFNET, am: new Date().toISOString(),
      von: person, maId, version: dok.version,
    });
    if (r.refus) return r;
    if (r.wiederholung) return { dokument: dok, eintrag: r.eintrag, wiederholung: true };
    await sSet(DOKUMENTE_KEY, setze(liste, r.dokument));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_geoeffnet", r.dokument, { wer: person, maId: maId || null });
    return { dokument: r.dokument, eintrag: r.eintrag, wiederholung: false };
  },

  /**
   *  01.10.2026 · concept LN digital §3.3 et §3.4 — « TÉLÉCHARGEMENT EFFECTUÉ ».
   *
   *  Le PDF est descendu sur un appareil : c'est un ARTEFACT PARTI. Le concept
   *  range donc `herunterladen` avec `versenden` et `teilen` — « dès qu'une
   *  version est envoyée … son contenu distribué est conservé » —, et cette
   *  porte pose la marque de distribution en même temps que le fait.
   *
   *  ELLE NE TIRE PAS LE PDF : l'écran l'a déjà fait descendre (c'est lui qui a
   *  la fenêtre du navigateur). Elle constate, et elle rattache le fait à la
   *  pièce que le magasin porte déjà (`ausgabe.dateiId`). Sans pièce rangée, le
   *  fait se note quand même : le PDF est parti, et le taire serait pire.
   */
  async heruntergeladen(id, { von = null } = {}) {
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const person = akteurPerson(von);
    const jetzt = new Date().toISOString();
    const dateiId = dok.ausgabe && dok.ausgabe.dateiId ? String(dok.ausgabe.dateiId) : null;
    const r = umlaufHinzufuegen(dok, {
      art: UMLAUF_ART.HERUNTERGELADEN, am: jetzt, von: person, version: dok.version, dateiId,
    });
    if (r.refus) return r;
    const neu = verteiltMarkieren(r.dokument, {
      am: jetzt, von: person, dateiId, weg: VERTEIL_WEG.HERUNTERLADEN,
    });
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_heruntergeladen", neu, { wer: person, datei: dateiId });
    return { dokument: neu, eintrag: r.eintrag, verteilt: !!neu.verteilt };
  },

  /**
   *  30.09.2026 · Wortlaut 263 ⑥ — LE LN SIGNÉ REVIENT AU MANAGER.
   *
   *  « Ensuite le ln signer doit pouvoir etre tellecharger en pdf, et
   *  egalement renvoyer par pdf au leistungsnachweis manager » (Wilfrid).
   *
   *  Rend `{ refus }` ou `{ dateiId, gemeldet, dokument, datei, plan }`.
   *
   *  ELLE N'A PAS DE DOMAINE DE LA MATRICE, et c'est voulu : celui qui rend le
   *  document est celui qui l'a reçu — la Sakra, un Mitarbeiter, qui ne porte
   *  aucun domaine de la Disposition. Un domaine ici rendrait le geste
   *  impossible à la seule personne à qui la clause l'adresse. Le droit suit
   *  donc le FAIT, et le fait est vérifié : sans une signature sur ce
   *  document, il n'y a rien à rendre, et la porte refuse en le disant.
   *
   *  HORS DU CHAMP DU GATE SWEEP, comme `unterschreiben`.
   */
  async anManagerZurueck(id, gabarit, { von = null } = {}) {
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const r = await rueckmeldungVorbereiten(dok, gabarit, { von });
    if (r.refus) return r;
    // §3.6 — « Un nouvel essai réseau ou l'emploi du bouton après le retour
    // automatique RETROUVE ce retour ; il ne crée pas une seconde réception. »
    // Rien n'est rangé, rien ne sonne, rien n'entre au journal : l'écran reçoit
    // le retour qui existe, avec sa pièce, et le dit.
    if (r.wiederholung) {
      return {
        dokument: r.dokument, dateiId: r.dateiId, gemeldet: 0, wiederholung: true,
        rueckmeldung: r.rueckmeldung, datei: null, plan: null,
      };
    }
    await sSet(DOKUMENTE_KEY, setze(liste, r.dokument));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_zurueck_an_manager", r.dokument, {
      datei: r.datei.name, seiten: r.plan.seiten, ueberlaeufe: r.plan.ueberlaeufe.length,
      an: r.drolen.join(", "), meldungen: r.gemeldet, wer: akteurPerson(von),
      // §3.6 — « Le retour reste distinct de la complétude totale. » Ce qui
      // reste à signer de la main entre au journal AVEC le retour : un dossier
      // rendu n'est pas un dossier clos, et le journal ne doit pas le laisser
      // croire.
      papierOffen: r.papierOffen === null ? null : r.papierOffen.join("; "),
    });
    return {
      dokument: r.dokument, dateiId: r.dateiId, gemeldet: r.gemeldet, datei: r.datei, plan: r.plan,
      wiederholung: false, rueckmeldung: r.rueckmeldung, papierOffen: r.papierOffen,
    };
  },

  /** Une VERSION NEUVE, reliée. Le prédécesseur n'est pas touché. */
  async versionAnlegen(id, { felder = null, tabellen = null, zuErgaenzen = null, grund = "", von = null } = {}) {
    const nein = wache("versionAnlegen");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const alt = liste.find((d) => d.id === String(id || "").trim());
    if (!alt) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const jetzt = new Date().toISOString();
    const r = neueVersion(alt, { id: "dok-" + uid(), jetzt, von, grund, felder, tabellen, zuErgaenzen });
    if (r.refus) return r;
    await sSet(DOKUMENTE_KEY, setze(liste, r.dokument));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_version", r.dokument, { vorgaenger: alt.id, vorgaengerVersion: alt.version, grund: grund || null });
    return r;
  },

  /** Change l'état. Le refus remonte NOMMÉ jusqu'à l'écran. */
  async zustand(id, nach, { grund = "", von = null } = {}) {
    const nein = wache("zustand");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const alt = liste.find((d) => d.id === String(id || "").trim());
    if (!alt) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const r = zustandSetzen(alt, nach, { jetzt: new Date().toISOString(), von, grund });
    if (r.refus) return r;
    await sSet(DOKUMENTE_KEY, setze(liste, r.dokument));
    invalidateDokumente();
    if (nach === Z_GESENDET) dokumentSpur("ausgangsdokument_gesendet", r.dokument, { grund: grund || null });
    else if (nach === Z_ABGELEHNT) dokumentSpur("ausgangsdokument_abgelehnt", r.dokument, { grund: grund || null });
    else dokumentSpur("ausgangsdokument_zustand", r.dokument, { von: alt.zustand, nach, grund: grund || null });
    return r;
  },

  /**
   *  LE RETOUR SIGNÉ. Une pièce DÉPOSÉE, rapprochée au triplet (document,
   *  semaine, version). Elle ne fait PAS passer l'état à « unterschrieben » :
   *  c'est un humain qui lit la pièce et décide — l'application ne fabrique
   *  jamais une signature.
   */
  async rueckgabe(id, { datei, woche = "", version = null, von = null } = {}) {
    const nein = wache("rueckgabe");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const alt = liste.find((d) => d.id === String(id || "").trim());
    if (!alt) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (!datei || !datei.data) return { refus: refus("keine_unterschrift_ohne_rueckgabe") };
    const eintrag = { dateiId: "dokr-" + uid(), name: datei.name || "", woche, version, von };
    // Le rapprochement est jugé AVANT que l'octet parte au magasin : un
    // fichier déposé sur une version qui ne circule plus resterait orphelin.
    const passt = rapprochungPasst(alt, eintrag);
    if (passt) return { refus: passt };
    await saveFile(eintrag.dateiId, datei);
    const jetzt = new Date().toISOString();
    const r = rueckgabeAufObjekt(alt, eintrag, { jetzt });
    if (r.refus) return r;
    // La pièce est là : l'état peut maintenant dire « zurück erhalten ».
    const z = zustandSetzen(r.dokument, "zurück erhalten", { jetzt, von, grund: "Rückgabe hinterlegt" });
    const fertig = z.refus ? r.dokument : z.dokument;
    await sSet(DOKUMENTE_KEY, setze(liste, fertig));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_rueckgabe", fertig, { woche: woche || null, version, datei: eintrag.name || null });
    return { dokument: fertig, ...(z.refus ? { hinweis: z.refus } : {}) };
  },

  /**
   *  L'EXPORT. Mesure d'abord, écrit ensuite, journalise toujours. Le PDF part
   *  dans le magasin d'octets existant (`file:<id>`) et sa fiche garde le
   *  `dateiId` : la même pièce voyage au Postfach, au Datencenter et à la
   *  cloche sans être rendue deux fois par deux moteurs.
   */
  async exportieren(id, gabarit, { von = null } = {}) {
    const nein = wache("exportieren");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const tirage = await pdfAblegen(gabarit, dok, { von });
    const { datei, plan } = tirage;
    const neu = { ...dok, ausgabe: tirage.ausgabe };
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_exportiert", neu, {
      datei: datei.name, seiten: plan.seiten,
      empreinte: tirage.empreinte || null,
      // Un débordement MESURÉ s'écrit au journal : une feuille partie avec un
      // texte tronqué doit pouvoir se retrouver, et personne ne le verra si
      // seul l'écran l'a dit (n°452).
      ueberlaeufe: plan.ueberlaeufe.length,
      offenePflicht: offenePflicht(neu).length,
    });
    return { dokument: neu, datei, plan };
  },

  /**
   *  30.09.2026 · Wortlaut 248 et 251 — L'ENVOI DANS L'APP : UN ACTE, UN DROIT.
   *
   *  « oui pour tous les profils, continue » (Wilfrid). La porte fait l'acte
   *  entier, sous le SEUL domaine « dokument-senden » (ALLE_PROFILE, retirable
   *  par la Geschäftsführung) : juger la règle du modèle, tirer le PDF et le
   *  ranger au magasin d'octets, sonner chez chaque personne qui a accès à
   *  l'app, puis poser la fiche — avec sa pièce et, si l'état le permet,
   *  « gesendet » et les noms.
   *
   *  L'ORDRE EST VOULU : les cloches AVANT la fiche. Une fiche qui dirait
   *  « gesendet » sans qu'aucune cloche n'ait sonné serait un envoi raconté,
   *  pas un envoi. Si la fiche se heurte à une collision, la file rejoue
   *  l'acte : les cloches, d'id stable par document et par personne, se
   *  REMPLACENT au lieu de s'empiler.
   *
   *  Un document déjà « gesendet » peut repartir (une personne oubliée) : il
   *  garde son état, et le Verlauf porte le nouvel envoi. Un document dont une
   *  case obligatoire est ouverte ne part pas, ni un document archivé.
   *
   *  HORS DU CHAMP DU GATE SWEEP, comme `nachfuehren` : le balayage n'énumère
   *  que les objets `…Repository`, et `dokumentAblage` n'en est pas un. Sa
   *  garde est celle de `torWache`, jugée ici à chaque appel.
   */
  async versenden(id, gabarit, { empfaenger = [], von = null, sammelverantwortlicher = null, einsaetze = null, profile = null } = {}) {
    const nein = wache("versenden");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (dok.zustand === Z_ARCHIVIERT) return { refus: refus("endzustand", { zustand: dok.zustand }) };
    const sperre = versandSperre(dok);
    if (sperre) return { refus: refus("pflichtfelder_offen", { felder: sperre.felder }) };
    const leute = (Array.isArray(empfaenger) ? empfaenger : []).filter((x) => x && x.an);
    if (!leute.length) return { refus: refus("keine_empfaenger") };

    // ============================================================
    //  01.10.2026 · concept LN digital §3.4 — LE RESPONSABLE DE COLLECTE, ET
    //  POURQUOI RECEVOIR LE PDF NE DONNE AUCUN DROIT.
    //
    //  « Le manager choisit un responsable de collecte parmi les personnes
    //  autorisées et peut ajouter des destinataires en lecture. Recevoir le PDF
    //  ne donne aucun droit supplémentaire de signature. » La porte juge donc
    //  DEUX choses différentes : la liste des LECTEURS (celle de Wortlaut 255,
    //  inchangée) et la personne qui RÉPOND de la collecte.
    //
    //  L'admissibilité se juge sur les Einsätze du document (un code Sakra/SA)
    //  et sur les profils que le `recht` d'une zone nomme — pas d'annuaire neuf
    //  (nachtrag 5). Sans personne admissible, le refus est « Zuständige Person
    //  fehlt » et il PROPOSE LE PAPIER : « Il choisit un responsable selon les
    //  droits existants ou poursuit sur papier. »
    //
    //  QUAND LA PORTE JUGE, ET QUAND ELLE SE TAIT. Elle juge dès que l'appelant
    //  nomme un responsable OU qu'il a lu le plan (`einsaetze`). Sans l'un ni
    //  l'autre, elle ne DÉCLARE PAS que la collecte est confiée : elle range
    //  `sammelverantwortlicher: null` et le journal le dit. Un responsable
    //  inventé par défaut serait un nom que personne n'a choisi — et le choix
    //  du responsable est un geste d'écran que la fenêtre 1 câblera.
    // ============================================================
    const kandidaten = (sammelverantwortlicher != null || einsaetze != null || profile != null)
      ? sammelKandidaten(einsaetze, gabarit, { profile })
      : null;
    let sammel = null;
    if (sammelverantwortlicher != null || kandidaten !== null) {
      const neinSammel = sammelverantwortlicherPruefen(sammelverantwortlicher, kandidaten);
      if (neinSammel) return { refus: neinSammel };
      const gewaehltName = typeof sammelverantwortlicher === "object" && sammelverantwortlicher
        ? sammelverantwortlicher.name : sammelverantwortlicher;
      const treffer = (kandidaten || []).find((k) => k.name === String(gewaehltName || "").trim())
        || (kandidaten || []).find((k) => k.name.toLowerCase() === String(gewaehltName || "").trim().toLowerCase())
        || null;
      sammel = treffer
        ? { name: treffer.name, maId: treffer.maId, drole: treffer.drole, grund: treffer.grund }
        : { name: akteurPerson(gewaehltName), maId: null, drole: null, grund: null };
    }

    const tirage = await pdfAblegen(gabarit, dok, { von });
    const { datei, plan, dateiId } = tirage;
    const jetzt = new Date().toISOString();
    let neu = { ...dok, ausgabe: tirage.ausgabe, ...(sammel ? { sammelverantwortlicher: sammel } : {}) };
    const meldungen = appMeldungen(neu, gabarit, leute, { dateiId, von });
    await notificationsRepository.sendeAlle(meldungen);

    const namen = leute.map((x) => x.name).join(", ");
    const grund = `In der App gesendet an: ${namen}`;
    if (neu.zustand !== Z_GESENDET) {
      const z = zustandSetzen(neu, Z_GESENDET, { jetzt, von: akteurPerson(von), grund });
      if (!z.refus) neu = { ...z.dokument, ...(sammel ? { sammelverantwortlicher: sammel } : {}) };
    }
    // §3.4 — L'ENVOI CONFIRMÉ DANS L'APP EST UN FAIT DISTINCT, et il n'est
    // noté qu'APRÈS que les cloches sont parties : l'ordre de `versenden` ne
    // change pas (les cloches avant la fiche), et un envoi raconté n'entre
    // donc pas au journal de circulation.
    const u = umlaufHinzufuegen(neu, {
      art: UMLAUF_ART.GESENDET, am: jetzt, von: akteurPerson(von),
      version: neu.version, dateiId, anzahl: meldungen.length,
    });
    if (!u.refus) neu = u.dokument;
    // §3.3 — la version est PARTIE : son contenu est arrêté ici, sans attendre
    // une signature. Une correction ultérieure fera la version suivante.
    neu = verteiltMarkieren(neu, { am: jetzt, von, dateiId, weg: VERTEIL_WEG.APP, empreinte: tirage.empreinte });
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_exportiert", neu, {
      datei: datei.name, seiten: plan.seiten, ueberlaeufe: plan.ueberlaeufe.length, offenePflicht: 0,
      empreinte: tirage.empreinte || null,
    });
    dokumentSpur("ausgangsdokument_gesendet", neu, {
      weg: "app", an: namen, meldungen: meldungen.length, grund,
      sammelverantwortlicher: sammel ? sammel.name : null,
      // Une version partie SANS libération explicite n'est pas refusée (la
      // route du palier 1 reste ouverte), mais elle ne passe pas inaperçue : le
      // journal le dit, et les dimensions le lisent.
      freigegeben: !!freigabeStand(dok),
    });
    return { dokument: neu, gesendet: meldungen.length, datei, plan, sammelverantwortlicher: sammel };
  },

  /**
   *  30.09.2026 · Wortlaut 252 — « oui ouvre l'envoi à tout le monde ».
   *
   *  LE PARTAGE MENÉ À SON TERME SE CONSIGNE, POUR TOUS. La fenêtre de partage
   *  du téléphone a emporté le PDF (« Per WhatsApp ») : la fiche le dit —
   *  « gesendet », et le chemin au Verlauf —, sous le MÊME domaine que l'envoi
   *  dans l'app. L'hôte le faisait par `zustand`, donc sous « dateien » : un
   *  Statistiker partageait, et son document restait « Entwurf ».
   *
   *  Rien n'est tiré ni rangé ici : le partage n'a rien écrit, cette porte
   *  n'écrit que le constat. Elle ne refuse qu'à trois motifs — le droit, un
   *  document inconnu, une case obligatoire ouverte (que l'hôte a déjà jugée
   *  avant de partager). Un état qui ne peut pas devenir « gesendet » (déjà
   *  envoyé, figé) reste ce qu'il est, et le Verlauf porte le partage : la
   *  pièce est partie, le constat ne le taira pas.
   *
   *  HORS DU CHAMP DU GATE SWEEP, comme `versenden` et `nachfuehren`.
   */
  async geteilt(id, { von = null } = {}) {
    const nein = wache("geteilt");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const sperre = versandSperre(dok);
    if (sperre) return { refus: refus("pflichtfelder_offen", { felder: sperre.felder }) };
    const grund = "Über die Teilen-Funktion des Geräts geteilt";
    const jetzt = new Date().toISOString();
    const person = akteurPerson(von);
    let neu = dok;
    const z = dok.zustand === Z_GESENDET ? null
      : zustandSetzen(dok, Z_GESENDET, { jetzt, von: person, grund });
    if (z && !z.refus) neu = z.dokument;
    // ============================================================
    //  01.10.2026 · concept LN digital §3.4 — LE PARTAGE EST DEMANDÉ, JAMAIS
    //  LIVRÉ.
    //
    //  « Les événements sont séparés : envoi confirmé dans l'app, ouverture
    //  constatée dans l'app, partage WhatsApp DEMANDÉ, téléchargement
    //  effectué. » La fenêtre de partage du téléphone ne rend aucun compte :
    //  elle ne dit ni à qui la pièce est allée, ni si elle est arrivée. Le fait
    //  s'appelle donc `whatsapp_angefragt`, et aucun lecteur ne pourra le
    //  prendre pour une réception.
    //
    //  La pièce est pourtant PARTIE : la marque de distribution se pose, et le
    //  contenu de cette version est arrêté comme après un envoi dans l'app.
    // ============================================================
    const u = umlaufHinzufuegen(neu, {
      art: UMLAUF_ART.GETEILT_ANGEFRAGT, am: jetzt, von: person, version: neu.version,
      dateiId: neu.ausgabe && neu.ausgabe.dateiId ? String(neu.ausgabe.dateiId) : null,
    });
    if (!u.refus) neu = u.dokument;
    neu = verteiltMarkieren(neu, {
      am: jetzt, von: person, weg: VERTEIL_WEG.TEILEN,
      dateiId: neu.ausgabe && neu.ausgabe.dateiId ? String(neu.ausgabe.dateiId) : null,
    });
    if (neu !== dok) {
      await sSet(DOKUMENTE_KEY, setze(liste, neu));
      invalidateDokumente();
    }
    dokumentSpur("ausgangsdokument_gesendet", neu, {
      weg: "teilen", grund, zustandBleibt: z && z.refus ? z.refus.code : null,
      wer: person, zustellung: null,
    });
    return { dokument: neu };
  },

  /**
   *  30.09.2026 · Wortlaut 260 — « Oui, tous », puis « mais on doit aussi
   *  pouvoir signer sur la version papier ».
   *
   *  UNE ZONE SIGNÉE DANS L'APP, PAR SA PERSONNE. `gabarit` porte les zones
   *  (`{ id, label, recht }`) ; `person` est le compte connecté ({ name, maId,
   *  drole }) ; `einsaetze` les Einsätze des Schichten du document, pour juger
   *  une zone de fonction (la SA, la Sakra) ; `kundenName` le nom tapé du
   *  client sur l'appareil de la Sakra. Le droit, c'est `darfZoneUnterschreiben`
   *  qui le juge — il n'y a pas de domaine de la matrice pour signer.
   *
   *  Le trait vient du pad, l'heure de l'appareil AU MOMENT du geste, le nom du
   *  compte : rien n'est fabriqué. La dernière zone signée fait passer le
   *  document « unterschrieben ». Le Verlauf porte chaque signature, sans le
   *  trait (le trait vit dans la fiche, jamais dans la trace).
   *
   *  HORS DU CHAMP DU GATE SWEEP, comme `versenden`, `geteilt` et
   *  `nachfuehren` : il n'énumère que les `…Repository`.
   */
  async unterschreiben(id, gabarit, {
    zone, bild, person = null, kundenName = "", einsaetze = [],
    // 01.10.2026 · concept LN digital §6.2 et §6.3 — les preuves du geste et la
    // révision sur laquelle l'écran travaille.
    ereignisId = "", zeit = "", angaben = null, revision = null,
  } = {}) {
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    // ------------------------------------------------------------
    //  §6.3 — LA COLLISION DE VERSION DEMANDE UNE NOUVELLE LECTURE.
    //
    //  « Une collision de version affiche le changement et exige une nouvelle
    //  lecture avant un nouveau geste. » La révision est celle du MAGASIN
    //  (compare-and-swap, n°428), lue par l'écran en même temps que le
    //  document — jamais un compteur neuf (nachtrag 1).
    //
    //  Sans `revision`, la porte ne juge RIEN : un appelant qui ne sait pas sur
    //  quoi il travaille ne reçoit pas « c'est à jour ». Et si le magasin n'a
    //  pas de lecture fraîche, il ne juge rien non plus — refuser sur un
    //  inconnu bloquerait la signature hors ligne, que le §8 veut possible.
    // ------------------------------------------------------------
    if (revision != null) {
      const jetztRev = gelesenVersion(DOKUMENTE_KEY);
      const erwartet = typeof revision === "object" ? revision.v : revision;
      if (jetztRev && jetztRev.v != null && erwartet != null && Number(jetztRev.v) !== Number(erwartet)) {
        return { refus: refus("revision_veraltet", { erwartet: Number(erwartet), aktuell: Number(jetztRev.v) }) };
      }
    }
    // §6.2 — L'HEURE DE L'APPAREIL ET L'HEURE DE RÉCEPTION SONT DEUX CHOSES.
    // `zeit` est l'instant du geste, celui où la personne a validé son trait —
    // l'écran le passe. `empfangAm` est l'instant où la PORTE a reçu le geste.
    // Les deux diffèrent d'un réseau, d'une file d'attente, d'un onglet
    // endormi ; les confondre ferait d'une heure de confort une preuve. Aucune
    // des deux n'est présentée comme un horodatage certifié.
    const empfangAm = new Date().toISOString();
    const r = unterschreibenAufObjekt(dok, zonenVon(gabarit), {
      zone, person, bild, kundenName, einsaetze,
      zeit: String(zeit || "").trim() || empfangAm,
      ereignisId, empfangAm, angaben,
      // §6.2, nachtrag 3 — l'empreinte du contenu PRÉSENTÉ : celle du PDF
      // libéré, à défaut celle du dernier tirage rangé. Pas un second hachage.
      inhaltEmpreinte: praesentierteEmpreinte(dok),
      papier: papierPflichten(gabarit, dok),
    });
    if (r.refus) return r;
    // §6.3 — « Un double clic ou un nouvel essai identique reprend le même
    // événement. » Rien n'est écrit, rien ne sonne, rien n'entre au journal :
    // le geste a déjà eu lieu, et le redire deux fois ferait croire à deux.
    if (r.wiederholung) {
      return {
        dokument: r.dokument, vollstaendig: r.vollstaendig, wiederholung: true,
        unterschrift: r.unterschrift,
      };
    }
    const u = r.dokument.unterschriften[r.dokument.unterschriften.length - 1];
    // 30.09.2026 · Wortlaut 263 ⑥ — LA DERNIÈRE SIGNATURE REND LE DOCUMENT.
    // « une fois que … le ln signer doit … egalement renvoyer par pdf au
    // leistungsnachweis manager ». Le retour part donc SEUL, dès que la
    // dernière zone est signée, et seulement pour un Leistungsnachweis : ni
    // la Checkliste ni la Kontrolle ne reviennent au LN-Manager. Le geste
    // explicite (`anManagerZurueck`) reste, pour le receveur qui le redemande.
    //
    // UN RETOUR QUI ÉCHOUE N'EFFACE PAS LA SIGNATURE. Elle est un fait, et
    // elle se range quoi qu'il arrive ; le refus du retour voyage à côté,
    // dans `rueckmeldung`, et l'écran le dit.
    let fertig = r.dokument;
    let rueck = null;
    if (r.vollstaendig && istLnwVorlage(fertig.vorlage)) {
      try {
        const z = await rueckmeldungVorbereiten(fertig, gabarit, { von: u.name });
        if (z.refus) rueck = { refus: z.refus };
        else if (z.wiederholung) {
          // §3.6 — le retour existe déjà pour cette version et ces preuves : il
          // se retrouve, il ne se refait pas.
          rueck = { dateiId: z.dateiId, gemeldet: 0, an: z.drolen, wiederholung: true };
        } else {
          fertig = z.dokument;
          // §3.6 — « LE RETOUR AUTOMATIQUE DÉCLARE LES OBLIGATIONS PAPIER
          // ENCORE OUVERTES. » Le digital complet le déclenche (c'est bien
          // `vollstaendig`, le total des zones signables), et ce qui reste à
          // signer de la main part AVEC lui : la cloche le dit, la fiche le
          // garde, et personne ne lit « rendu » comme « clos ».
          rueck = {
            dateiId: z.dateiId, gemeldet: z.gemeldet, an: z.drolen,
            wiederholung: false, papierOffen: z.papierOffen,
          };
          dokumentSpur("ausgangsdokument_zurueck_an_manager", fertig, {
            datei: z.datei.name, seiten: z.plan.seiten, ueberlaeufe: z.plan.ueberlaeufe.length,
            an: z.drolen.join(", "), meldungen: z.gemeldet, wer: u.name, automatisch: true,
            papierOffen: z.papierOffen === null ? null : z.papierOffen.join("; "),
          });
        }
      } catch (e) {
        rueck = { refus: refus("ohne_unterschrift_kein_rueckweg", { grund: (e && e.message) || String(e) }) };
      }
    }
    await sSet(DOKUMENTE_KEY, setze(liste, fertig));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_unterschrieben", fertig, {
      zone: u.zone, name: u.name, geraet: u.geraet, von: u.von, vollstaendig: r.vollstaendig,
      // §6.2 — LES TROIS PREUVES ENTRENT AU JOURNAL, SANS LE TRAIT. L'heure de
      // l'appareil et l'heure de réception y sont NOMMÉES à part, et l'empreinte
      // dit sur quel contenu la personne a signé. Le trait, lui, reste dans la
      // fiche : une trace n'a pas besoin de l'image pour prouver le geste.
      zeit: u.zeit, empfangAm: u.empfangAm, ereignisId: u.ereignisId,
      inhaltEmpreinte: u.inhaltEmpreinte,
      // Le dossier n'est pas clos parce que le digital l'est : ce qui reste à
      // signer de la main est compté ici aussi.
      dossierVollstaendig: r.stand ? r.stand.dossierVollstaendig : null,
      papierOffen: r.stand && r.stand.papierOffen ? r.stand.papierOffen.length : null,
    });
    return {
      dokument: fertig, vollstaendig: r.vollstaendig, stand: r.stand,
      // Sans identifiant d'événement, la porte ne peut pas rendre un nouvel
      // essai idempotent : elle ne le CACHE PAS. Le second essai se heurtera
      // au refus `zone_schon_unterschrieben` (une seule signature par zone),
      // donc il ne fabriquera jamais une seconde signature — mais l'écran doit
      // pouvoir dire « réessayez, rien n'est perdu » plutôt que de montrer un
      // refus énigmatique. L5 (mode client) rendra l'identifiant obligatoire.
      ohneEreignisKennung: !u.ereignisId,
      ...(rueck ? { rueckmeldung: rueck } : {}),
    };
  },
};

export const dokumentAblage = seriellesRepository(DOKUMENTE_KEY, _ablageRoh, {
  nurLesen: ["liste", "kette", "aktuell", "fuerBaustelle", "fuerAkte", "revision"],
});
