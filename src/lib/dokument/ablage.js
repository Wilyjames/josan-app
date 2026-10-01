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
import { sGet, sSet, seriellesRepository } from "../storage.js";
import { torWache } from "../torwache.js";
import { logEreignis } from "../verlauf.js";
import { saveFile } from "../files.js";
import { uid } from "../format.js";
import { queryClient } from "../../data/queryClient.js";
import {
  normDokument, neuesDokument, neueVersion, zustandSetzen,
  rueckgabeHinterlegen as rueckgabeAufObjekt, rapprochungPasst,
  versionsKette, aktuelleVersion, offenePflicht, refus,
  feldSetzen, zelleSetzen, entscheidungEintrag,
  D_ZUORDNUNG, D_FREIGABE, D_ANGENOMMEN, D_KORREKTUR,
  Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT,
} from "./objekt.js";
import { dokumentPdfDatenUrl, messeDokumentPdf } from "./pdf.js";
import { versandSperre, appMeldungen, managerMeldungen } from "./teilen.js";
import { zonenVon, unterschreiben as unterschreibenAufObjekt } from "./unterschrift.js";
import { korrekturPruefenAlle, korrekturHerkunft, KORREKTUR_ART } from "./korrektur.js";
import { istLnwVorlage, istLeistungsnachweisVorlage, LNW_PAPIER_VORLAGE, LNW_VORLAGE_ID, LNW_TYPEN } from "../lnwVordruck.js";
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
const wache = torWache(DOKUMENTE_BEREICH, {
  ohneWache: ["liste", "kette", "aktuell", "fuerBaustelle", "fuerAkte", "unterschreiben", "anManagerZurueck"],
  je: { versenden: VERSAND_BEREICH, geteilt: VERSAND_BEREICH },
});

/** La liste du magasin, toujours une LISTE (le magasin est un tableau de
 *  fiches). Un magasin jamais écrit rend `[]` — et c'est la vérité : il n'y a
 *  aucun document, pas « on ne sait pas ». */
const lies = async () => {
  const roh = await sGet(DOKUMENTE_KEY, []);
  return Array.isArray(roh) ? roh.map(normDokument).filter(Boolean) : [];
};

/** 30.09.2026 · Wortlaut 266 — LA PÉRIODE, SOUS SA SEULE FORME ADMISE.
 *  `{ von, bis }` en dates ISO, et rien d'autre ne passe : une période à
 *  moitié dite (`von` sans `bis`) n'est pas une période, et la laisser
 *  entrer ferait un rangement que personne ne peut lire. Les clés
 *  supplémentaires du plan (`art`, `label`) suivent quand elles sont là :
 *  elles décrivent la même période, elles ne la remplacent pas. */
function zeitraumNorm(z) {
  if (!z || typeof z !== "object") return null;
  const von = String(z.von == null ? "" : z.von).trim();
  const bis = String(z.bis == null ? "" : z.bis).trim();
  if (!von || !bis) return null;
  const rest = {};
  if (String(z.art || "").trim()) rest.art = String(z.art).trim();
  if (String(z.label || "").trim()) rest.label = String(z.label).trim();
  return { von, bis, ...rest };
}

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

  const plan = await messeDokumentPdf(gabarit, d);
  const datei = await dokumentPdfDatenUrl(gabarit, d, { plan });
  const dateiId = "dokp-" + uid();
  await saveFile(dateiId, datei);
  const neu = {
    ...d,
    ausgabe: { dateiId, name: datei.name, am: new Date().toISOString(), von: von || null,
      seiten: plan.seiten, ueberlaeufe: plan.ueberlaeufe.length },
  };
  const meldungen = managerMeldungen(neu, gabarit, drolen, {
    dateiId, von, unterzeichner: d.unterschriften.map((u) => u.name),
  });
  await notificationsRepository.sendeAlle(meldungen);
  return { dokument: neu, datei, plan, dateiId, drolen, gemeldet: meldungen.length };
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
    const neu = { ...d, geaendertAm: new Date().toISOString() };
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    return { dokument: neu };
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
    const neu = { ...arbeit, geaendertAm: new Date().toISOString() };
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_korrigiert", neu, {
      felder: geprueft.aenderungen.filter((a) => a.art === KORREKTUR_ART.FELD).length,
      zellen: geprueft.aenderungen.filter((a) => a.art === KORREKTUR_ART.ZELLE).length,
      herkunft: korrekturHerkunft.herkunft, schicht: korrekturHerkunft.schicht,
      wer: von || null, grund: grund || null,
    });
    return { dokument: neu, geaendert: geprueft.aenderungen.length };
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
    await sSet(DOKUMENTE_KEY, setze(liste, r.dokument));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_zurueck_an_manager", r.dokument, {
      datei: r.datei.name, seiten: r.plan.seiten, ueberlaeufe: r.plan.ueberlaeufe.length,
      an: r.drolen.join(", "), meldungen: r.gemeldet, wer: von || null,
    });
    return { dokument: r.dokument, dateiId: r.dateiId, gemeldet: r.gemeldet, datei: r.datei, plan: r.plan };
  },

  /**
   *  30.09.2026 · Wortlaut 266 (§5) — LA ZUORDNUNG, UNE SEULE PORTE POUR LES
   *  DEUX POSTFÄCHER.
   *
   *  « si le zuordnung est fait ds l un des 2 module..le sortierung se fait
   *  automatiquement dans lautre » (Wilfrid). C'est possible d'UNE façon :
   *  qu'il n'y ait qu'un rangement. Aucun des deux écrans ne possède un champ
   *  à lui ; les deux appellent CETTE porte, et les deux relisent la même
   *  fiche. Le tri des deux côtés en découle, sans double saisie.
   *
   *  CE QUE LA PORTE FAIT, ET CE QU'ELLE NE FAIT PAS. Elle pose le RANGEMENT :
   *  le chantier, la période, les Schichten, le client. Elle ne touche NI le
   *  contenu, NI les signatures, NI la pièce de retour, NI le PDF tiré —
   *  « le rangement peut changer ; le contenu attesté reste conservé ». Un
   *  document signé ou archivé se range donc quand même : refuser ici au nom
   *  du gel ferait vivre un LN accepté sous la mauvaise Baustelle pour
   *  toujours. Ce que le gel protège, c'est le CONTENU, et le contenu ne
   *  bouge pas d'un pouce.
   *
   *  LA RÉVISION. `revision` est l'état que l'écran croit avoir sous les yeux
   *  (`geaendertAm`). S'il a changé entre-temps, la porte REFUSE en nommant
   *  la révision trouvée : « une collision demande une nouvelle lecture ».
   *  Sans `revision`, la porte écrit (un appelant qui ne sait pas ce qu'il a
   *  lu ne peut pas être protégé, et le lui cacher serait pire).
   *
   *  UN NOUVEL ESSAI IDENTIQUE NE RÉÉCRIT RIEN et rend le même résultat
   *  (`unveraendert`) : deux clics ne font pas deux lignes au journal.
   *
   *  HORS DU CHAMP DU GATE SWEEP, comme toutes les portes de cet objet :
   *  le balayage n'énumère que les objets nommés `…Repository`, et
   *  `dokumentAblage` n'en est pas un (constat de L2, non contourné ici).
   */
  async zuordnen(id, { baustelle = null, zeitraum = null, sids = null, kunde = null,
    modell = null, grund = "", revision = null, von = null, schirm = "" } = {}) {
    const nein = wache("zuordnen");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (!istLeistungsnachweisVorlage(dok.vorlage)) {
      return { refus: refus("kein_leistungsnachweis", { vorlage: dok.vorlage }) };
    }
    const stand = dok.geaendertAm || dok.erstelltAm || null;
    if (revision != null && String(revision) !== String(stand || "")) {
      return { refus: refus("revision_kollision", { erwartet: String(revision), gefunden: stand }) };
    }

    const ziel = {
      baustelle: baustelle === null ? dok.baustelle : (String(baustelle).trim() || null),
      zeitraum: zeitraum === null ? dok.zeitraum : zeitraumNorm(zeitraum),
      sids: sids === null ? dok.sids : (Array.isArray(sids) ? sids.map((s) => String(s || "").trim()).filter(Boolean) : null),
      kunde: kunde === null ? dok.kunde : (String(kunde).trim() || null),
      // Le modèle se CONFIRME ici, et seulement vers le haut : un Papier-LN
      // dont quelqu'un reconnaît le vordruck devient ce vordruck. Un LN qui
      // a déjà son modèle ne se renomme pas par un rangement — changer le
      // vordruck d'une feuille imprimée est une autre décision que la ranger.
      vorlage: dok.vorlage === LNW_PAPIER_VORLAGE && LNW_TYPEN.includes(String(modell || "").trim())
        ? LNW_VORLAGE_ID(String(modell).trim()) : dok.vorlage,
    };
    if (!ziel.baustelle && !ziel.zeitraum) return { refus: refus("keine_zuordnung") };
    if (ziel.zeitraum && String(ziel.zeitraum.bis) < String(ziel.zeitraum.von)) {
      return { refus: refus("zeitraum_unschluessig", { von: ziel.zeitraum.von, bis: ziel.zeitraum.bis }) };
    }

    const vorher = { baustelle: dok.baustelle, zeitraum: dok.zeitraum, sids: dok.sids,
      kunde: dok.kunde, vorlage: dok.vorlage };
    const gleich = JSON.stringify(vorher) === JSON.stringify({ baustelle: ziel.baustelle,
      zeitraum: ziel.zeitraum, sids: ziel.sids, kunde: ziel.kunde, vorlage: ziel.vorlage });
    if (gleich) return { dokument: dok, unveraendert: true };

    const jetzt = new Date().toISOString();
    const entscheidung = entscheidungEintrag({
      art: D_ZUORDNUNG, am: jetzt, von: von || "", version: dok.version,
      grund, vorher, nachher: { ...ziel }, schirm,
    });
    const neu = normDokument({
      ...dok, ...ziel, geaendertAm: jetzt,
      entscheidungen: [...dok.entscheidungen, ...(entscheidung ? [entscheidung] : [])],
    });
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_zugeordnet", neu, {
      vorher: vorher.baustelle, nachher: ziel.baustelle,
      zeitraumVorher: vorher.zeitraum ? `${vorher.zeitraum.von} → ${vorher.zeitraum.bis}` : null,
      zeitraumNachher: ziel.zeitraum ? `${ziel.zeitraum.von} → ${ziel.zeitraum.bis}` : null,
      kunde: ziel.kunde, wer: von || null, grund: grund || null, schirm: schirm || null,
      // L'acceptation qui précède ce rangement est À RÉEXAMINER, et le journal
      // le dit au moment où le fait se produit, pas six mois après.
      annahmeNeuZuPruefen: dok.entscheidungen.some((e) => e.art === D_ANGENOMMEN),
    });
    return { dokument: neu, vorher, nachher: { ...ziel } };
  },

  /**
   *  30.09.2026 · Wortlaut 266 (§2 point 2) — LE PAPIER-LN.
   *
   *  « Aucun document correspondant n'existe : le profil habilité crée un
   *  Papier-LN avec la pièce originale, sa provenance et sa date de
   *  réception. » Et, point 3 : « Le lien est incertain : le scan reste reçu
   *  et nicht zugeordnet … Ni numéro officiel, ni période, ni signature
   *  vérifiée ne sont inventés. »
   *
   *  IL NAÎT « ZURÜCK ERHALTEN », ET CE N'EST PAS UNE TRANSITION. Le papier
   *  est déjà revenu : son voyage s'est fait hors de l'app. L'état de départ
   *  est donc posé À LA NAISSANCE, et la grammaire des transitions n'est pas
   *  élargie d'un cran — un brouillon ordinaire ne peut toujours pas sauter à
   *  « zurück erhalten » sans être sorti.
   *
   *  LE DROIT EST CELUI DE RANGER (domaine « dateien »), comme la Zuordnung :
   *  le concept réserve « la création du document et la confirmation
   *  d'affectation au LN-Manager et aux délégataires explicitement
   *  habilités », et la matrice de la maison nomme ces profils par ce
   *  domaine. Le dépôt d'un fichier par un profil terrain reste ce qu'il est
   *  ailleurs : déposer n'est pas créer le document.
   */
  async papierLnAnlegen({ datei, herkunft = "", empfangAm = null, modell = null,
    zuordnung = null, grund = "", von = null } = {}) {
    const nein = wache("papierLnAnlegen");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    if (!datei || !datei.data) return { refus: refus("keine_datei") };
    const z = zuordnung && typeof zuordnung === "object" ? zuordnung : null;
    const zeitraum = z ? zeitraumNorm(z.zeitraum) : null;
    if (zeitraum && String(zeitraum.bis) < String(zeitraum.von)) {
      return { refus: refus("zeitraum_unschluessig", { von: zeitraum.von, bis: zeitraum.bis }) };
    }
    const typ = String(modell || "").trim();
    const jetzt = new Date().toISOString();
    const dateiId = "dokr-" + uid();
    await saveFile(dateiId, datei);
    const dok = neuesDokument({
      id: "dok-" + uid(),
      // Un modèle non confirmé RESTE inconnu : le vordruck du Papier-LN le
      // dit en toutes lettres plutôt que de choisir le plus fréquent.
      vorlage: LNW_TYPEN.includes(typ) ? LNW_VORLAGE_ID(typ) : LNW_PAPIER_VORLAGE,
      vorlageVersion: null,
      baustelle: z ? String(z.baustelle || "").trim() || null : null,
      sids: z && Array.isArray(z.sids) ? z.sids.map((s) => String(s || "").trim()).filter(Boolean) : null,
      zeitraum,
      jetzt, erstelltVon: von,
    });
    const fertig = normDokument({
      ...dok,
      kunde: z ? String(z.kunde || "").trim() || null : null,
      // L'ÉTAT DE DÉPART : le papier est revenu, et sa pièce est là.
      zustand: Z_ZURUECK,
      rueckgabe: { dateiId, name: String((datei && datei.name) || "").trim(),
        woche: "", version: 1, am: empfangAm || jetzt, von: von || null },
      eingang: { art: "papier", am: empfangAm || jetzt, von: von || null,
        quelle: String(herkunft || "").trim() || null },
      verlauf: [{ von: null, nach: Z_ZURUECK, am: jetzt, wer: von || null,
        grund: grund || "Papier-Leistungsnachweis erfasst" }],
    });
    await sSet(DOKUMENTE_KEY, setze(await lies(), fertig));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_papier_erfasst", fertig, {
      datei: fertig.rueckgabe.name || null, herkunft: fertig.eingang.quelle,
      empfangAm: fertig.eingang.am, zugeordnet: !!(fertig.baustelle && fertig.zeitraum),
      vorlage: fertig.vorlage, wer: von || null, grund: grund || null,
    });
    return { dokument: fertig, dateiId };
  },

  /**
   *  30.09.2026 · Wortlaut 266 (§4) — « BEREIT ZUR UNTERSCHRIFT ».
   *
   *  « La proposition Bereit zur Unterschrift désigne la libération explicite
   *  du manager prévue par le concept LN digital ; elle ne crée pas
   *  discrètement un nouvel état de stockage. »
   *
   *  L2 avait laissé le mot d'état ouvert (« le mot konform manque, et je ne
   *  l'ai pas inventé »). Il reste ouvert : AUCUN huitième état n'entre dans
   *  `DOKUMENT_ZUSTAENDE`. La libération est une DÉCISION posée sur la
   *  version, avec son auteur, sa date et son motif — un fait que le Postfach
   *  lit, et que le jour où Wilfrid tranchera un mot d'état on pourra
   *  traduire sans rien perdre.
   *
   *  ELLE SE REPREND : une version corrigée après coup fait une libération
   *  qui ne vaut plus, et la décision porte le numéro de version pour qu'on
   *  le voie.
   */
  async freigeben(id, { von = null, grund = "" } = {}) {
    const nein = wache("freigeben");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (!istLnwVorlage(dok.vorlage)) {
      return { refus: refus("kein_leistungsnachweis", { vorlage: dok.vorlage }) };
    }
    if (dok.zustand === Z_ARCHIVIERT || dok.zustand === Z_ABGELEHNT) {
      return { refus: refus("endzustand", { zustand: dok.zustand }) };
    }
    const offen = offenePflicht(dok);
    if (offen.length) return { refus: refus("pflichtfelder_offen", { felder: offen.map((o) => o.label) }) };
    const schon = dok.entscheidungen.filter((e) => e.art === D_FREIGABE && e.version === dok.version);
    if (schon.length) return { dokument: dok, unveraendert: true, freigabe: schon[schon.length - 1] };
    const jetzt = new Date().toISOString();
    const eintrag = entscheidungEintrag({ art: D_FREIGABE, am: jetzt, von: von || "", version: dok.version, grund });
    if (!eintrag) return { refus: refus("ohne_person") };
    const neu = normDokument({ ...dok, geaendertAm: jetzt, entscheidungen: [...dok.entscheidungen, eintrag] });
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_freigegeben", neu, { wer: von || null, grund: grund || null, version: neu.version });
    return { dokument: neu, freigabe: eintrag };
  },

  /**
   *  30.09.2026 · Wortlaut 266 (§4 et §10) — L'ACCEPTATION DU MANAGER.
   *
   *  « Contrôle manager : à contrôler, correction demandée, accepté —
   *  DÉCISION EXPLICITE AVEC AUTEUR ET DATE. » Et : « L'acceptation identifie
   *  la version et les preuves examinées. »
   *
   *  Les preuves ne sont pas déclaratives : sans rien à examiner (ni
   *  signature dans l'app, ni pièce de retour déposée), la porte refuse —
   *  accepter un dossier vide serait fabriquer un fait. Quand l'appelant ne
   *  nomme pas les preuves, la porte inscrit CELLES QU'ELLE TROUVE, jamais
   *  une liste vide qui se lirait comme « rien n'a été examiné ».
   */
  async akzeptieren(id, { von = null, beweise = null, grund = "" } = {}) {
    const nein = wache("akzeptieren");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (!istLeistungsnachweisVorlage(dok.vorlage)) {
      return { refus: refus("kein_leistungsnachweis", { vorlage: dok.vorlage }) };
    }
    const hatPapier = !!(dok.rueckgabe && String(dok.rueckgabe.dateiId || "").trim());
    if (!dok.unterschriften.length && !hatPapier) return { refus: refus("nichts_zu_pruefen") };
    const letzte = dok.entscheidungen.filter((e) => e.art === D_ANGENOMMEN || e.art === D_KORREKTUR)
      .sort((a, b) => String(a.am).localeCompare(String(b.am))).pop() || null;
    if (letzte && letzte.art === D_ANGENOMMEN && letzte.version === dok.version) {
      return { refus: refus("schon_angenommen", { am: letzte.am, von: letzte.von }) };
    }
    const gefunden = [
      ...dok.unterschriften.map((u) => `unterschrift:${u.zone}`),
      ...(hatPapier ? [`rueckgabe:${dok.rueckgabe.dateiId}`] : []),
    ];
    const jetzt = new Date().toISOString();
    const eintrag = entscheidungEintrag({
      art: D_ANGENOMMEN, am: jetzt, von: von || "", version: dok.version, grund,
      beweise: Array.isArray(beweise) && beweise.length ? beweise : gefunden,
    });
    if (!eintrag) return { refus: refus("ohne_person") };
    const neu = normDokument({ ...dok, geaendertAm: jetzt, entscheidungen: [...dok.entscheidungen, eintrag] });
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_angenommen", neu, {
      wer: von || null, grund: grund || null, version: neu.version,
      beweise: eintrag.beweise.join(", "),
    });
    return { dokument: neu, annahme: eintrag };
  },

  /**
   *  30.09.2026 · Wortlaut 266 (§4 et §8) — LA CORRECTION DEMANDÉE.
   *
   *  « Demander précisément la zone ou la pièce. » Le manque est donc
   *  OBLIGATOIRE : une correction sans manque nommé est un refus muet, et la
   *  maison n'en pose plus depuis le 09.08. La décision est datée, signée, et
   *  elle rouvre le contrôle — y compris après une acceptation.
   */
  async korrekturAnfordern(id, { von = null, grund = "" } = {}) {
    const nein = wache("korrekturAnfordern");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (!istLeistungsnachweisVorlage(dok.vorlage)) {
      return { refus: refus("kein_leistungsnachweis", { vorlage: dok.vorlage }) };
    }
    if (!String(grund || "").trim()) return { refus: refus("ohne_genannten_mangel") };
    const jetzt = new Date().toISOString();
    const eintrag = entscheidungEintrag({ art: D_KORREKTUR, am: jetzt, von: von || "", version: dok.version, grund });
    if (!eintrag) return { refus: refus("ohne_person") };
    const neu = normDokument({ ...dok, geaendertAm: jetzt, entscheidungen: [...dok.entscheidungen, eintrag] });
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_korrektur_angefordert", neu, {
      wer: von || null, grund: eintrag.grund, version: neu.version,
    });
    return { dokument: neu, korrektur: eintrag };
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
    const plan = await messeDokumentPdf(gabarit, dok);
    const datei = await dokumentPdfDatenUrl(gabarit, dok, { plan });
    const dateiId = "dokp-" + uid();
    await saveFile(dateiId, datei);
    const neu = {
      ...dok,
      ausgabe: { dateiId, name: datei.name, am: new Date().toISOString(), von: von || null,
        seiten: plan.seiten, ueberlaeufe: plan.ueberlaeufe.length },
    };
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_exportiert", neu, {
      datei: datei.name, seiten: plan.seiten,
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
  async versenden(id, gabarit, { empfaenger = [], von = null } = {}) {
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

    const plan = await messeDokumentPdf(gabarit, dok);
    const datei = await dokumentPdfDatenUrl(gabarit, dok, { plan });
    const dateiId = "dokp-" + uid();
    await saveFile(dateiId, datei);
    const jetzt = new Date().toISOString();
    let neu = {
      ...dok,
      ausgabe: { dateiId, name: datei.name, am: jetzt, von: von || null,
        seiten: plan.seiten, ueberlaeufe: plan.ueberlaeufe.length },
    };
    const meldungen = appMeldungen(neu, gabarit, leute, { dateiId, von });
    await notificationsRepository.sendeAlle(meldungen);

    const namen = leute.map((x) => x.name).join(", ");
    const grund = `In der App gesendet an: ${namen}`;
    if (neu.zustand !== Z_GESENDET) {
      const z = zustandSetzen(neu, Z_GESENDET, { jetzt, von, grund });
      if (!z.refus) neu = z.dokument;
    }
    await sSet(DOKUMENTE_KEY, setze(liste, neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_exportiert", neu, {
      datei: datei.name, seiten: plan.seiten, ueberlaeufe: plan.ueberlaeufe.length, offenePflicht: 0,
    });
    dokumentSpur("ausgangsdokument_gesendet", neu, { weg: "app", an: namen, meldungen: meldungen.length, grund });
    return { dokument: neu, gesendet: meldungen.length, datei, plan };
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
    let neu = dok;
    const z = dok.zustand === Z_GESENDET ? null
      : zustandSetzen(dok, Z_GESENDET, { jetzt: new Date().toISOString(), von, grund });
    if (z && !z.refus) {
      neu = z.dokument;
      await sSet(DOKUMENTE_KEY, setze(liste, neu));
      invalidateDokumente();
    }
    dokumentSpur("ausgangsdokument_gesendet", neu, {
      weg: "teilen", grund, zustandBleibt: z && z.refus ? z.refus.code : null,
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
  async unterschreiben(id, gabarit, { zone, bild, person = null, kundenName = "", einsaetze = [] } = {}) {
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const r = unterschreibenAufObjekt(dok, zonenVon(gabarit), {
      zone, person, bild, kundenName, einsaetze, zeit: new Date().toISOString(),
    });
    if (r.refus) return r;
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
        else {
          fertig = z.dokument;
          rueck = { dateiId: z.dateiId, gemeldet: z.gemeldet, an: z.drolen };
          dokumentSpur("ausgangsdokument_zurueck_an_manager", fertig, {
            datei: z.datei.name, seiten: z.plan.seiten, ueberlaeufe: z.plan.ueberlaeufe.length,
            an: z.drolen.join(", "), meldungen: z.gemeldet, wer: u.name, automatisch: true,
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
    });
    return { dokument: fertig, vollstaendig: r.vollstaendig, ...(rueck ? { rueckmeldung: rueck } : {}) };
  },
};

export const dokumentAblage = seriellesRepository(DOKUMENTE_KEY, _ablageRoh, {
  nurLesen: ["liste", "kette", "aktuell", "fuerBaustelle", "fuerAkte"],
});
