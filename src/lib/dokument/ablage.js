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
import { zeitManquesSchliessen } from "./zeitNachtrag1224.js";
import { bueroFreigabeRefus } from "../../modules/ln/projektBuero.js"; /* OF-1 (03.12) : la garde de la Freigabe Büro (AUS : jamais) */ import { sGet, sSet, sSeriell, seriellesRepository, gelesenVersion, sKopf, frischGelesen, ausstehendeSchreibungen } from "../storage.js"; import { kettenDerIdsLesen, dokumentMaSetzen } from "./dokumentKetten.js"; import { uebernahmePruefen } from "./unterschriftUebernommen.js"; import { nachpruefenVormerken } from "./unterschriftNachpruefen.js";   // K4-SIGNATUR (r363.1) · r363.8 dokumentKetten : MA-Türen ohne die ganze Liste
import { torWache } from "../torwache.js"; import { c9Fremd, c9Sitzung } from "./kontrolleVorbereitenTuer.js"; import { serverZaehlen } from "./serverZaehler.js"; import { kontrolleErfassenTuer } from "./kontrolleErfassenTuer.js"; // R34 : la saisie de la Kontrolle, sous dateien || qm_freigabe
// n°159 — QUI A FAIT QUOI EST UNE PERSONNE, PAS UN LIBELLÉ DE PROFIL. Chaque
// champ rangé par ce fichier qui nomme quelqu'un — qui a libéré, qui a signé,
// qui a demandé une correction, qui a ouvert, qui a rendu — passe par
// `akteurPerson`, exactement comme `modules/projekte/repository.js` depuis le
// 01.10 : « Nachtrag décidé par Frida » n'est pas « décidé par la Disposition ».
import { logEreignis, akteurPerson, verlaufAkteur } from "../verlauf.js";
import { saveFile, dateiEntfernen } from "../files.js";
import { clean, uid, gleicherName } from "../format.js";
import { queryClient } from "../../data/queryClient.js";
import {
  normDokument, neuesDokument, neueVersion, zustandSetzen,
  rueckgabeHinterlegen as rueckgabeAufObjekt, rapprochungPasst,
  versionsKette, aktuelleVersion, offenePflicht, refus, versionsOrdnung, geltendeFassung,
  feldSetzen, zelleSetzen, entscheidungEintrag,
  D_ZUORDNUNG, D_FREIGABE, D_ANGENOMMEN, D_KORREKTUR,
  Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT,
} from "./objekt.js"; import { quittungenUebernehmen } from "./quittung.js"; import { fassungKandidatGleich } from "./fassungInhalt.js"; import { zeitraumKetteGleich, zeitraumSpur } from "./zeitraumKette.js";
import { dokumentPdfDatei, messeDokumentPdf, normGabarit } from "./pdf.js"; import { gedruckterPlan } from "./ueberlaufSatz.js";
import { versandSperre, appMeldungen, managerMeldungen, unterschriftMeldungen } from "./teilen.js";
// K3-DOKUMENT-VERSIONEN · DOK-SCHLANK A (#43 6533064417) — la RÈGLE de « qui
// peut quitter la clé chaude » et les deux portes serveur vivent dans
// versionenArchiv.js ; ce fichier ne fait que les appeler, derrière
// read_from["dokumente:archiv"] (Standard AUS : rien ne change).
import { archivAktiv, archivKette, ketteVereinen, haltegrundVon, auslagerPlan, archivFehlerSpur, archivNachholen, ARCHIV_NACHHOLEN_GRUENDE, ARCHIV_NACHHOLEN_SCHALTER } from "./versionenArchiv.js"; import { schalterAn } from "../schalterKarte.js"; import { auslagernHinten } from "./archivHinten1216.js";   /* FIX-VITESSE 1216 */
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
  freigabePruefen, freigabeStand, freigabeZuruecknehmen,
  verteiltEintrag, istVerteilt, istUnterwegs, umlaufHinzufuegen, UMLAUF_ART, VERTEIL_WEG,
  korrekturAnfrageAusEntscheidung, KORREKTUR_ANFRAGE_ART, BEREIT_ZUR_UNTERSCHRIFT,
  sammelKandidaten, sammelverantwortlicherPruefen,
} from "./vertrauen.js";
// §6.2, nachtrag 3 — l'empreinte du contenu PRÉSENTÉ est celle du PDF tiré,
// pesée UNE fois au moment où on le range, jamais un second hachage ailleurs.
import { sha256VonDatenUrl, sha256Hex } from "./empreinte.js"; import { berlinTag } from "../dates.js"; import { ereignisKennungNeu } from "./kundenmodus.js"; import { mitKonto } from "./signaturKonto.js";   // T41 (12.11) : person.konto depuis la session, AN seulement
// 01.10.2026 — LE GABARIT SE RECONSTRUIT DEPUIS LE DOCUMENT, et c est ce qui
// permet à `freigeben` de garder la signature que l agent L3 lui avait donnée
// (`freigeben(id, { von, grund })`) tout en MESURANT le PDF : l appelant n a pas
// à porter le gabarit pour que les quatre vérifications du §3.3 aient lieu.
// Aucun cycle : `gabarite.js` ne lit ni cette porte ni le magasin.
import { dokumentBaustellenAn } from "./vitesseServeurFix1222.js"; import { gabaritFuerDokument } from "./gabarite.js"; import { kopfStattDokument } from "./kopfWache.js"; import { folgeLnPlan, ganzeKette } from "./folgeLn.js"; import { lnFolgeLnAn } from "./lnL1Schalter.js"; import { lnAnnehmenNachZuordnungAn, dokFreigabeJeFassungAn } from "./lnL2Schalter.js";   // P75 · QCM D4 (30.10.2026), sous ln:folge_ln ; P76 (T41)
import { ketteMitVordruck } from "./vorlaeufigerVordruck1224.js"; import { istLnwVorlage, istLeistungsnachweisVorlage, LNW_PAPIER_VORLAGE, LNW_VORLAGE_ID, LNW_TYPEN } from "../lnwVordruck.js";
import { profileMitAnsicht, istProfil } from "../roles.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { istAbgeleiteteSid } from "../schichtId.js";   // AUD-D08-407 (04.11.2026)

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
// R3.5.5 · EXT-27 (28.10.2026, Befund EXT-25 #34 6479351448) — UNE invalidation
// par passage du planFolger, pas une par naissance (mesuré : 23 sur le plan de
// démonstration ; chacune refaisait le badge et les têtes du menu, ≈ 8,5 Mo sur
// la bank). Seules les écritures DU passage (`nachfuehren(…, { gebuendelt:
// true })`, planFolger.js) sont notées ; elles partent UNE fois à la fin
// (succès ou erreur). Toute autre écriture invalide aussitôt, comme avant.
// Bank : src/lib/dokument/__tests__/r355-geburten-eine-invalidierung.test.js
let buendelTiefe = 0, buendelOffen = false;
function invalidierenOderMerken(gebuendelt) {
  if (gebuendelt && buendelTiefe > 0) { buendelOffen = true; return; }
  invalidateDokumente();
}
export async function dokumenteInvalidierungBuendeln(fn) {
  buendelTiefe += 1;
  try { return await fn(); }
  finally { buendelTiefe -= 1; if (buendelTiefe === 0 && buendelOffen) { buendelOffen = false; invalidateDokumente(); } }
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
    "unterschreiben", "anManagerZurueck", "geoeffnet", "heruntergeladen", "korrekturAnfordern", "kontrolleErfassen"],
  // 01.10.2026 . décision n°26 : `archivieren` a SON domaine, étroit, parce
  // que retirer une pièce de la circulation n est pas la même chose que la
  // corriger ou l envoyer. « dateien » ouvre à neuf profils ; celui-ci à deux.
  je: { versenden: VERSAND_BEREICH, geteilt: VERSAND_BEREICH, archivieren: "dokument_archivieren" }, auch: { nachfuehren: c9Sitzung },
});
// La demande de correction du MANAGER (art « manager ») : même domaine, sans
// l'exemption des destinataires (voir `korrekturAnfordern`).
const wacheManager = torWache(DOKUMENTE_BEREICH);

// ------------------------------------------------------------
//  04.11.2026 · AUD-D08-407 (Business-Audit) — 64 Schichten « couvertes » par
//  2 à 7 LNW. La chaîne d'un LN se reconnaissait par la clé du Kasten
//  (`<semaine>|<index du bloc>`), une POSITION ; quand un bloc changeait
//  d'index, une nouvelle racine naissait à côté de l'ancienne. Le concept
//  (§6.1) : « la position d'une ligne du plan ne devient pas un identifiant de
//  document » ; le LN garde « les identifiants persistants des Schichten ».
//  Deux pièces de même modèle et même Leistungszeitraum qui portent au moins
//  une même Schicht PERSISTANTE (sid `s1-…`, jamais le pont positionnel
//  `s0-…`, schichtId.js) sont la même chaîne.
// ------------------------------------------------------------
export function gleicheSchichten(a, b, zrA = undefined, zrB = undefined) {
  if (!Array.isArray(a) || !Array.isArray(b) || !a.length || !b.length) return false;
  // Deux périodes qui ne se recouvrent pas sont deux Nachweise, même si une Schicht y figurait par erreur.
  const spanne = (z) => {
    const von = z && typeof z === "object" ? String(z.von || "").slice(0, 10) : "";
    return von ? { von, bis: String(z.bis || "").slice(0, 10) || von } : null;
  };
  const sa = spanne(zrA), sb = spanne(zrB);
  if (sa && sb && (sa.bis < sb.von || sb.bis < sa.von)) return false;
  const echt = new Set(a.map((x) => String(x || "").trim()).filter((x) => x && !istAbgeleiteteSid(x)));
  return b.some((x) => echt.has(String(x || "").trim()));
}

/** La liste du magasin, toujours une LISTE (le magasin est un tableau de
 *  fiches). Un magasin jamais écrit rend `[]` — et c'est la vérité : il n'y a
 *  aucun document, pas « on ne sait pas ». */
const lies = async () => {
  const roh = await sGet(DOKUMENTE_KEY, []);
  const liste = Array.isArray(roh) ? roh.map(normDokument).filter(Boolean) : [];
  schnappMerken(liste);
  return liste;
};
// R3.5.5 · EXT-27 (28.10.2026, Koordinator #20 6480827831) — LE CLICHÉ DU TAB, POUR LE PASSAGE DU planFolger.
// `nachfuehren(…, { gebuendelt: true })` reprend la liste que CE tab vient de lire ou d'écrire, tant que la
// version connue de la clé est EXACTEMENT celle du cliché (toute autre lecture ou écriture la déplace) ; sinon
// `lies()`. L'écriture reste CAS (dokument_setzen, p_version) : si quelqu'un est passé entre-temps, elle
// collisionne, `mitWiederholung` oublie la version et rejoue — le cliché ne vaut plus, `lies()` relit, une fois.
// Bank : src/__tests__/w4/r355-nachfuehren-schnappschuss-pglite.test.js
let schnapp = null;   // { liste, v }
function schnappMerken(liste) {
  const gv = gelesenVersion(DOKUMENTE_KEY);
  schnapp = gv && gv.da && gv.v != null ? { liste, v: gv.v } : null;
}
const liesSchnappschuss = () => {
  if (!schnapp || ausstehendeSchreibungen().some((x) => x && x.key === DOKUMENTE_KEY)) return null;
  const gv = gelesenVersion(DOKUMENTE_KEY);
  return gv && gv.da && gv.v === schnapp.v ? schnapp.liste.slice() : null;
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
};  /* R3.3 P3 : le document seul pour dokument_setzen (storage → setTeil), un seul point */ const nurDok = (dok, ohneGeste = false) => (ohneGeste ? { dok, ohneGeste: true } : { dok }); /* P75 · QCM D4 ③ (AN ln:folge_ln) : « Archivieren » nimmt beim LN die ganze Kette (alle Fassungen, Folge-LN) aus dem Umlauf — eine Fassung, die den Übergang nicht erlaubt, bleibt */ const ketteArchivieren = async (liste, alt, { von = null, grund = "" } = {}) => { if (!lnFolgeLnAn() || !istLnwVorlage(alt && alt.vorlage)) return liste; for (const d of ganzeKette(liste, alt)) { const r = zustandSetzen(d, Z_ARCHIVIERT, { jetzt: new Date().toISOString(), von, grund }); if (r.refus) continue; const neu = r.dokument; await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu)); liste = setze(liste, neu); dokumentSpur("ausgangsdokument_archiviert", neu, { von: d.zustand, grund: grund || null, version: d.version, mitKetteVon: alt.id }); } return liste; };   /* R3.5.5 (EXT-25 Nachtrag2) : `ohneGeste` — la naissance du planFolger, refusée, ne va pas en file (storage.js sSet) */

// L'ENVELOPPE PORTE LE CODE AU PREMIER RANG, ET ELLE EST NOMMÉE AU BALAYAGE.
// Leçon de `klaerungSpur` (05.09, écart Abbildung) : une enveloppe que le
// balayage de K-1676 ne connaît pas rend ses codes INVISIBLES au banc — ils
// n'entrent donc jamais dans `AKTION_LABEL`, et l'écran Verlauf les rend en
// allemand bricolé, hors tt(), pour les cinq langues. Le nom `dokumentSpur`
// est inscrit dans `verlauf/__tests__/aktionen-balayage.js` (rang 0) ; il ne
// s'appelle surtout PAS `spure`, que le balayage lirait comme un émetteur à
// objet et sur lequel il ne récolterait rien, en silence.
const dokumentSpur = (aktion, dok, extra, wer = null) => {
  try {
    logEreignis({
      aktion, domaene: "dateien",
      ref: dok ? { typ: "dokument", id: dok.id, version: dok.version, vorlage: dok.vorlage } : null,
      // 18.10.2026 · train 4 — le motif d'un geste (archivieren l'exige,
      // korrekturAnfordern aussi) voyage au premier étage de la ligne, là où
      // la colonne Grund du Verlauf le relit ; il reste dans details pour les
      // lecteurs d'hier. L'enveloppe le hisse pour TOUS ses appelants.
      ...(extra && extra.grund ? { grund: extra.grund } : {}),
      details: extra || null,
      // L5, §3.5 et §6.2 — `wer` : le client qui signe sur l'appareil du Sakra
      // est l'acteur, sous le rôle « Kunde » ; le Sakra est nommé dans les détails.
      ...(wer && wer.akteur ? { akteur: wer.akteur, rolle: wer.rolle || null } : {}),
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
async function pdfAblegen(gabarit, dok, { von = null, plan = null, pruefungen = null } = {}) {   // CORR-LIB 1 (L4, 11.11.2026) : les coches de la Checkliste (Note 29) voyagent jusqu'à la pièce RANGÉE
  const mass = plan || await messeDokumentPdf(gabarit, dok);
  // 02.10.2026 · Wortlaut 336 et 337 — la pièce sort sur le formulaire
  // original : ses pages sont celles de la pièce RÉELLE (le formulaire, puis
  // la feuille annexe), pas celles de la mesure. Le nombre rangé est le vrai.
  const { datei, seiten, original, beiblattSeiten, gekuerzt } = await dokumentPdfDatei(gabarit, dok, { plan: mass, pruefungen: pruefungen && typeof pruefungen === "object" ? pruefungen : null });
  const gemessen = { ...gedruckterPlan(mass, { original, gekuerzt }), seiten };
  const dateiId = "dokp-" + uid();
  await saveFile(dateiId, datei);
  const empreinte = await sha256VonDatenUrl(datei && datei.data);
  return {
    dateiId, datei, plan: gemessen, empreinte,
    ausgabe: {
      dateiId, name: datei.name, am: new Date().toISOString(), von: akteurPerson(von),
      seiten: gemessen.seiten, ueberlaeufe: gemessen.ueberlaeufe.length,
      empreinte: empreinte || null,
      // 08.10.2026 · Wortlaut 451 : sur quel papier la pièce est sortie. Sans
      // ces deux champs, une pièce rangée ne dit pas si elle est l'original de
      // Proprietaire seul (`nurOriginal.js#ausgabeStand`).
      original: original || null, beiblattSeiten: Number(beiblattSeiten || 0),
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

/** L'adresse d'un destinataire de l'envoi : celle-là même qui fait l'id de sa
 *  cloche (`dokument-<id>-<maId || an>`, teilen.js). */
const empfaengerAdresse = (p) => String((p && (p.maId || p.an)) || "").trim();

/** 01.10.2026 · Q-B1 ⑥ — QUI CETTE VERSION A DÉJÀ ATTEINT PAR L'APP. Lu des
 *  faits de circulation `app_gesendet` de la version, qui portent depuis ce
 *  jour l'adresse de chaque cloche partie. Un fait plus ancien, sans adresses
 *  (`an: null`), ne dit pas qui l'a reçu : il n'ajoute personne, et ses
 *  destinataires seront donc sonnés de nouveau plutôt que présumés atteints. */
function schonErreicht(dok) {
  const raus = new Set();
  for (const e of (dok && Array.isArray(dok.umlauf) ? dok.umlauf : [])) {
    if (!e || e.art !== UMLAUF_ART.GESENDET || Number(e.version) !== Number(dok.version)) continue;
    if (Array.isArray(e.an)) e.an.forEach((a) => raus.add(String(a)));
  }
  return raus;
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
// L6 · 01.10.2026 — exportée telle quelle : la synchronisation hors ligne
// compare l'empreinte présentée au moment du geste et au retour du réseau, et
// une seconde copie de cette règle finirait par en dire une autre.
export function praesentierteEmpreinte(dok) {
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
 *
 *  l-revue-b (11.11.2026) · `laeuten: false` — ET UN APPELANT QUI DOIT D'ABORD
 *  FAIRE CONFIRMER LA SIGNATURE SONNE LUI-MÊME, APRÈS.
 *  La dernière signature d'un LN est écrite par un appareil dont la garde
 *  (trg_15) peut recoudre la liste SANS elle en répondant « ok » : le manager
 *  recevait alors « Unterschrieben von … » pour une signature que le serveur
 *  n'a pas prise. L'en-tête du hotfix r363.1 NOMME ce défaut (« Das Gerät sagte
 *  « gespeichert », DIE GLOCKE GING AN DEN LN-MANAGER, der Server behielt
 *  « gesendet » », unterschriftUebernommen.js) : il a corrigé la phrase de
 *  l'appareil, pas la cloche.
 *  Avec `laeuten: false`, les cloches sont PRÉPARÉES et rendues (`meldungen`),
 *  pas envoyées ; `gemeldet` vaut alors 0 — rien n'a sonné. La RÈGLE reste ici,
 *  en un seul endroit : seul le MOMENT de la sonnerie appartient à l'appelant.
 *  La fiche, elle, continue de partir en UNE écriture avec la signature : la
 *  garde du compte Mitarbeiter n'accepte le retour qu'avec elle (mesuré au
 *  serveur réel, src/__tests__/k4/signatur-speichern-pglite.test.js ①).
 */
async function rueckmeldungVorbereiten(dok, gabarit, { von = null, laeuten = true } = {}) {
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
    ...rueckmeldungUrheber(alt, d, von), // n°50 : l'attribution du PREMIER retour de cette version (fin de fichier)
    dateiId: tirage.dateiId, version: d.version,
    unterschriften: d.unterschriften.length,
    // `null` = on n'a pas lu le modèle, et le retour le dit ; `[]` = lu, rien
    // n'est ouvert. Les deux ne se lisent pas pareil, surtout dans un retour.
    papierOffen,
    empreinte: tirage.empreinte || null,
    // Wortlaut 451 : le retour porte la marque de sa pièce, comme `ausgabe`.
    original: tirage.ausgabe.original, beiblattSeiten: tirage.ausgabe.beiblattSeiten,
  };
  const neu = { ...d, ausgabe: tirage.ausgabe, rueckmeldung };
  const meldungen = managerMeldungen(neu, gabarit, drolen, {
    dateiId: tirage.dateiId, von, unterzeichner: d.unterschriften.map((u) => u.name),
    papierOffen,
  });
  if (laeuten) await notificationsRepository.sendeAlle(meldungen);
  return {
    dokument: neu, datei: tirage.datei, plan: tirage.plan, dateiId: tirage.dateiId,
    drolen, gemeldet: laeuten ? meldungen.length : 0, wiederholung: false, rueckmeldung, papierOffen,
    // `laeuten: false` : ce qui reste à sonner, à l'appelant de le faire une
    // fois la signature confirmée. `null` quand la porte a déjà sonné.
    meldungen: laeuten ? null : meldungen,
  };
}

/** L'état des signatures de ce document, obligations papier comprises. Une
 *  ligne, pour que les portes ne recopient pas le croisement gabarit + modèle. */
function unterschriftenStandVon(dok, gabarit, pflichten = undefined) {
  const p = pflichten === undefined ? papierPflichten(gabarit, dok) : pflichten;
  return unterschriftenStandRein(dok, zonenVon(gabarit, dok), { papier: p });
}

// ============================================================
//  K3-DOKUMENT-VERSIONEN · DOK-SCHLANK A — LA VERSION QUE LA NEUVE VIENT DE
//  DÉPASSER S'EN VA, SI ELLE LE PEUT. UNE SEULE FOIS, ICI.
//
//  POURQUOI ici et pas dans chaque porte : `nachfuehren` et `versionAnlegen`
//  créent toutes deux une version neuve, et deux copies d'une règle finissent
//  par différer — alors deux chemins ne rangeraient plus pareil. La règle
//  elle-même (signature, sortie, état) est dans versionenArchiv.js, et le
//  SERVEUR la rejuge avant de déplacer quoi que ce soit : ce qui suit n'est
//  qu'une demande, jamais une autorisation.
//
//  CE N'EST PAS UNE CONDITION DU GESTE. La version neuve est déjà rangée
//  quand on arrive ici. Un départ qui n'a pas lieu — interrupteur éteint,
//  porte absente, droit manquant, version déplacée entre-temps — laisse la
//  fiche dans la clé, exactement comme aujourd'hui, et le geste reste bon.
//  C'est pourquoi rien n'est jeté et pourquoi le retour n'est pas attendu par
//  l'appelant : l'écran ne doit pas clignoter pour un ménage.
//
//  Elle ne part JAMAIS si elle porte une signature ou une sortie : le plan
//  (`auslagerPlan`) la juge sur la liste TELLE QU'ELLE EST APRÈS l'écriture,
//  donc en sachant que la neuve la dépasse.
// ============================================================
async function vorgaengerAuslagern(vorgaenger, listeNachher) {
  const alt = normDokument(vorgaenger);
  if (!alt || !alt.id) return { ok: false, grund: "ohne_id" };
  if (!(await archivAktiv())) return { ok: false, grund: "schalter_aus" };
  // Le verdict se prend sur la liste d'APRÈS : c'est là que la neuve dépasse
  // l'ancienne. Sur la liste d'avant, l'ancienne faisait encore foi.
  const eintrag = auslagerPlan(listeNachher).find((x) => x.id === alt.id);
  if (!eintrag || eintrag.haltegrund !== null) {
    return { ok: false, grund: "gehalten", haltegrund: (eintrag && eintrag.haltegrund) || haltegrundVon(alt) };
  }
  const gv = gelesenVersion(DOKUMENTE_KEY);
  if (!gv || !gv.da || gv.v == null) { if (schalterAn(ARCHIV_NACHHOLEN_SCHALTER)) archivNachholen({ key: DOKUMENTE_KEY, alt }).then((n) => { if (n && n.ok) dokumentSpur("ausgangsdokument_version_archiviert", alt, { wurzel: alt.wurzel || alt.id, version: alt.version }); }, () => {}); return { ok: false, grund: "ohne_version" }; }   /* HF13 · R9 staging 17.11 (M6.DIAG) : la version de la clé inconnue de l'onglet — même rattrapage, qui RELIT la version (sKopf) */
  const { versionArchivieren } = await import("./versionenArchiv.js");
  const r = await versionArchivieren(DOKUMENTE_KEY, alt.id, gv.v);
  if (r && r.ok) dokumentSpur("ausgangsdokument_version_archiviert", alt, { wurzel: alt.wurzel || alt.id, version: alt.version });
  // r3638 : une porte qui jette (droit, réseau) entre au Verlauf, nommée — elle ne se tait plus.
  else { const fehler = archivFehlerSpur(r, alt); if (fehler) dokumentSpur("ausgangsdokument_version_archiv_fehler", alt, fehler); }
  if (r && !r.ok && ARCHIV_NACHHOLEN_GRUENDE.includes(r.grund) && schalterAn(ARCHIV_NACHHOLEN_SCHALTER)) archivNachholen({ key: DOKUMENTE_KEY, alt }).then((n) => { if (n && n.ok) dokumentSpur("ausgangsdokument_version_archiviert", alt, { wurzel: alt.wurzel || alt.id, version: alt.version }); }, () => {});   /* HF13 : un refus doux se rattrape plus tard, sans faire attendre le geste */ return r;
}

const _ablageRoh = {
  // ---------------- lecture ----------------
  async liste() { return lies(); },

  /** La chaîne complète d'un document (version 1 → dernière).
   *  DOK-SCHLANK A : ce qui a quitté la clé est RECHARGÉ ici — c'est par cette
   *  porte que « Versionen anzeigen » retrouve la chaîne entière. R3 (#36) :
   *  SANS regarder l'interrupteur, parce que le passage du script n'en dépend
   *  pas et qu'éteint, l'archive peut être pleine. L'archive ne remplace
   *  jamais une fiche de la clé (ketteVereinen : la clé est la source). */
  async kette(wurzel) {
    const kv = versionsKette(await lies(), wurzel);
    // Pas de garde d'interrupteur ICI : lire ne perd jamais une fassung.
    const aus = await archivKette(wurzel);
    return aus.length ? ketteVereinen(kv, aus) : kv;
  },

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
   *
   *  Q-B1 — LE RETOUR D'UNE CRÉATION EST L'ARCHIVAGE (décision 26) : une fiche
   *  posée ne s'efface pas, elle se range hors de la circulation.
   *  @rueckweg archivieren
   */
  async entwurfAnlegen({ vorlage, vorlageVersion, akte = null, baustelle = null, sids = null,
    zeitraum = null, felder = null, tabellen = null, zuErgaenzen = null, von = null, kennung = null } = {}) {
    const nein = wache("entwurfAnlegen");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    if (!vorlage) return { refus: refus("kein_feldname") };
    // ------------------------------------------------------------
    //  01.10.2026 · Q-B1 ⑥ — LA CLÉ D'IDEMPOTENCE.
    //
    //  Un double clic, un nouvel essai réseau, une file qui rejoue : sans clé,
    //  chacun posait un SECOND brouillon, d'identifiant neuf, que rien ne
    //  distinguait du premier. L'appelant donne donc une clé PAR GESTE
    //  (`kennung`), et elle devient l'identifiant de la fiche : rejouer le
    //  même geste retrouve la fiche posée, et la rend en le disant
    //  (`wiederholung: true`) — rien n'est écrit, rien n'entre au journal.
    //
    //  Sans clé, la porte ne peut pas reconnaître un rejeu, et elle ne le cache
    //  pas : `ohneKennung: true` voyage avec le résultat, comme
    //  `ohneEreignisKennung` pour la signature.
    // ------------------------------------------------------------
    const k = clean(kennung);
    const id = k ? "dok-" + k : "dok-" + uid();
    const liste = await lies();
    const schon = k ? liste.find((d) => d.id === id) || null : null;
    if (schon) return { dokument: schon, wiederholung: true };
    const jetzt = new Date().toISOString();
    const dok = neuesDokument({
      id, vorlage, vorlageVersion, akte, baustelle, sids,
      zeitraum, felder, tabellen, zuErgaenzen, jetzt, erstelltVon: von,
    });
    await sSet(DOKUMENTE_KEY, setze(liste, dok), nurDok(dok));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_erzeugt", dok, { vorlage: dok.vorlage, akte: dok.akte, zustand: dok.zustand });
    return { dokument: dok, wiederholung: false, ...(k ? {} : { ohneKennung: true }) };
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
   *  @rueckweg archivieren  (Q-B1 : le retour d'une création est l'archivage)
   */
  async nachfuehren({ vorlage, vorlageVersion = null, akte = null, anr = null, baustelle = null, baustellen = [], sids = null, zeitraum = null, felder = null, tabellen = null, zuErgaenzen = null, von = null, grund = "", id = null, am = null, nurGeburt = false, ohneGeste = false } = {}, { gebuendelt = false } = {}) { // R3.5.5 : `ohneGeste` (planFolger, Koordinator #34 18:50Z) ; R3.4 · 27.10.2026 : `id`, `am` — le planFolger (planFolger.js) nomme une id déterministe et l'heure du changement du plan
    const nein = wache("nachfuehren"); const c1Args = arguments[0] || {}; const c1Nach = async (dok, antwort) => { const mit = await lnNummerNachzug(dok, c1Args.lnNummerHolen); if (!mit) return antwort; await sSet(DOKUMENTE_KEY, setze(liste, mit), nurDok(mit, ohneGeste)); schnappMerken(setze(liste, mit)); invalidierenOderMerken(gebuendelt); dokumentSpur("ln_nummer_nachgezogen", mit, { nummer: mit.lnNummer, projekt: mit.lnProjekt || null }, ohneGeste ? { akteur: "Wochenplan (automatisch)", rolle: null } : null); if (typeof c1Args.lnNummerZuordnen === "function") { const z = c1Args.lnNummerZuordnen; void Promise.resolve().then(() => z(mit)).catch(() => {}); } return { ...antwort, dokument: mit, lnNummerNachgezogen: mit.lnNummer }; };   // M3 AUDIT C1 (08.12) : un LN Büro né SANS numéro le tire au prochain passage (chaîne inchangée : la fiche reçoit son numéro sur place ; version neuve : plus bas) — jamais un second
    if (nein || c9Fremd(vorlage)) return { refus: refus("keine_berechtigung", { grund: nein || "Dieses Recht gilt nur für den Kontrollbogen." }) };   // C9 (sonder.kontrolle_vorbereiten), clé dokumente:kontrolle_vorbereiten
    if (!vorlage) return { refus: refus("kein_feldname") };
    const liste = (gebuendelt && liesSchnappschuss()) || await lies();   // R3.5.5 : im Durchgang der Schnappschuss (CAS schützt)
    const nummer = String(akte || "").trim();
    // Wortlaut 246 : une Checkliste PAR A-NUMMER. Quand l'appelant nomme son
    // A-Nummer, seule la chaîne de CETTE A-Nummer est la sienne — l'AKTE et les
    // Kästen, communs aux A-Nummern d'une grappe, ne suffisent plus à la dire.
    const nr = String(anr || "").trim().toLowerCase();
    const kaesten = new Set([baustelle, ...(Array.isArray(baustellen) ? baustellen : [])]
      .map((k) => String(k || "").trim()).filter(Boolean));
    const kandidaten = ketteMitVordruck(liste, vorlage,
      (d) => (((nummer && d.akte === nummer) || kaesten.has(d.baustelle)) || gleicheSchichten(d.sids, sids, d.zeitraum, zeitraum))   // AUD-D08-407 (04.11.2026) : l'identité suit les Schichten, pas la position du Kasten
        && (!nr || String(d.anr || "").trim().toLowerCase() === nr) && zeitraumKetteGleich(d.zeitraum, zeitraum)) // R35 : une chaîne par Zeitraum choisi (zeitraumKette.js)
      .sort(versionsOrdnung), hoechste = kandidaten[kandidaten.length - 1], kette = hoechste ? (hoechste.wurzel || hoechste.id) : null;   // 29.10.2026 (Koordinator #36 6497736891) : la chaîne = celle de la plus haute, comme avant ;
    const letzte0 = kette ? geltendeFassung(kandidaten.filter((d) => (d.wurzel || d.id) === kette && (d.version || 1) === (hoechste.version || 1))) : null; const d4 = lnFolgeLnAn() && istLnwVorlage(vorlage) ? folgeLnPlan(kandidaten, { tabellen, sids, ohneGeste }) : { art: "normal" }; if (d4.art === "archiviert" || d4.art === "eingefroren") return c1Nach(d4.dokument, { art: "unveraendert", dokument: d4.dokument, [d4.art]: true }); if (d4.art === "folge") { tabellen = d4.tabellen; sids = d4.sids; } const letzte = d4.art === "folge" ? d4.basis : letzte0;   // P75 · QCM D4 (folgeLn.js, AN ln:folge_ln ; AUS : d4 = normal, la base d'hier) : signierte Fassung eingefroren, neue Tage in den Folge-LN, archivierte Kette ohne Geste nicht nachgeführt   // dans CETTE chaîne, la base = la plus haute version, comme avant ; seulement si PLUSIEURS fassungen la portent, celle qui FAIT FOI (objekt.js#geltendeFassung) — Koordinator #36 6498153114 (a)
    const jetzt = String(am || "").trim() || new Date().toISOString(); if (!letzte && arguments[0] && arguments[0].keineGeburt === true) return { art: "unveraendert", gehalten: true, keineGeburt: true, dokument: null };   /* HOTFIX LN-ZEITRAUM 11.11 · P3 P74 : sur la même ligne (ablage.js est cité par numéro de ligne) */ // : interrupteur « sur commande » EIN — le Wochenplan ne fait rien naître (planFolger.js#planFolgerAufKommando)
    if (!letzte) {
      const dok = neuesDokument({
        id: String(id || "").trim() || "dok-" + uid(), vorlage, vorlageVersion, akte: nummer || null, anr: String(anr || "").trim() || null, baustelle, sids,
        zeitraum, felder, tabellen, zuErgaenzen, jetzt, erstelltVon: von, ...(dokumentBaustellenAn() && kaesten.size ? { baustellen: [...kaesten].sort() } : {}),   // C2-ROUGES p15 (fix:dokument_baustellen_1222)
      }); if (d4.art === "folge") dok.folgeVon = d4.folgeVon; if (arguments[0] && String(arguments[0].lnProjekt || "").trim()) { dok.lnProjekt = String(arguments[0].lnProjekt).trim(); if (typeof arguments[0].lnSchicht === "string") dok.lnSchicht = arguments[0].lnSchicht.trim(); } if (arguments[0] && typeof arguments[0].lnNummerHolen === "function") { const n = String((await arguments[0].lnNummerHolen()) || "").trim(); if (n) dok.lnNummer = n; } bueroKopfAmDokument(dok);   /* 12.12 (ln:buero_kopf_1212, AUS = rien) : le LN Büro naît avec sa tête — LN-Nr et Projekt-Nr sur chaque Blatt */   /* OF-1 (ln:projekt_buero_1203) : le numéro du LN Büro, attribué au serveur à la NAISSANCE seule ; absent = aujourd'hui */   // P75 · QCM D4 : ein neuer Folge-LN zeigt auf die signierte Fassung (AUS : d4 = normal, rien)
      await sSet(DOKUMENTE_KEY, setze(liste, dok), nurDok(dok, ohneGeste)); if (dok.lnNummer && arguments[0] && typeof arguments[0].lnNummerZuordnen === "function") { const zuordnen = arguments[0].lnNummerZuordnen; void Promise.resolve().then(() => zuordnen(dok)).catch(() => { /* jamais bloquant : le numéro reste « perdu » au journal */ }); }   /* OF-1 (04.12, trous acceptés) : la naissance RÉUSSIE inscrit son LN au journal du numéro — sans l attendre (revue M3 train2 : un RPC lent ne retarde ni le cliché, ni l invalidation, ni la trace) */
      schnappMerken(setze(liste, dok));   // R3.5.5 : le cliché suit l'écriture de ce tab (version neuve)
      invalidierenOderMerken(gebuendelt);
      dokumentSpur("ausgangsdokument_erzeugt", dok, { vorlage: dok.vorlage, akte: dok.akte, zustand: dok.zustand, ...zeitraumSpur(zeitraum) }, ohneGeste ? { akteur: "Wochenplan (automatisch)", rolle: null } : null);   // P020-F2 (11.11.2026) : une naissance SANS geste est signée de la machine, pas de l'homme connecté
      return { art: "angelegt", dokument: dok };
    }
    // Le contenu se compare sous la MÊME forme normale des deux côtés : un
    // champ que `normDokument` complète ne doit pas passer pour un changement.
    zuErgaenzen = quittungenUebernehmen(letzte.zuErgaenzen, zuErgaenzen); ({ felder, zuErgaenzen } = bueroKopfUebernehmen(letzte, { felder, tabellen, zuErgaenzen }));   /* 12.12 (ln:buero_kopf_1212, AUS = les mêmes objets) : la tête du LN Büro (numéro, corrections à la main) passe sur la fassung recomposée */ // W2 · 26.10.2026 : la quittance du LN-Manager passe sur la fassung recomposée (dokument/quittung.js)
    // R35 · 27.10.2026 : le comparatif vit dans fassungInhalt.js — la signature (fassungStand.js) juge par LE MÊME.
    if (letzte.vorlage === vorlage && fassungKandidatGleich(letzte, { akte: nummer, zeitraum, felder, tabellen, zuErgaenzen }) === true) return c1Nach(letzte, { art: "unveraendert", dokument: letzte }); if (nurGeburt) return c1Nach(letzte, { art: "unveraendert", gehalten: true, dokument: letzte });   // K4-PLANFOLGER-TIEFE · 30.10.2026 (PRÜFER-25 Auflage (b)) : `nurGeburt` — der Lade-Durchgang des planFolgers (`anlass: "laden"`) legt nur Geburten an ; eine bestehende Kette wird gehalten, nie versioniert, auch wenn seine Köpfe sie nicht sahen. Gesten (LnwTab, PhaseCSchirme, ketten/repository) rufen ohne die Marke (docs/PLANFOLGER-FRISCHE.md).
    const r = neueVersion(letzte, { id: String(id || "").trim() || "dok-" + uid(), jetzt, von, grund, felder, tabellen, zuErgaenzen, freigabeMitnehmen: !dokFreigabeJeFassungAn() && !(lnAuditFixAn() && String(letzte.lnProjekt || "").trim()),   /* M3 AUDIT C17 (clé ln:audit_fix_1208) : AN, un LN Büro (lnProjekt) ne reprend pas la Freigabe de vN — elle porte le PDF de vN (nachher.dateiId), que ln_mail_lns enverrait pour vN+1 */
      nurBeiAenderung: { akte: nummer, zeitraum } });   // DOK-SCHLANK B : la seconde serrure (objekt.js#neueVersion) — le contenu doit AVOIR changé
    // La seconde serrure dit la MÊME chose que la première, et de la même
    // façon : « unveraendert », pas un refus. Deux serrures qui donneraient
    // deux réponses différentes seraient un changement de comportement
    // déguisé en garde — et le planFolger, qui lit `art`, verrait passer un
    // refus là où il attend un non-événement. Retirer l'une OU l'autre laisse
    // donc le comportement intact ; il faut retirer les DEUX pour refaire
    // naître les 674 versions vides.
    if (r.refus && r.refus.code === "inhalt_unveraendert") return c1Nach(letzte, { art: "unveraendert", dokument: letzte });
    if (r.refus) return r;
    // Le numéro d'AKTE a pu naître après la version précédente : la version
    // neuve le porte, et la période suit le plan.
    const neu = { ...r.dokument, ...(letzte.vorlage !== vorlage ? { vorlage, vorlageVersion, ...(String(c1Args.lnProjekt || "").trim() ? { lnProjekt: String(c1Args.lnProjekt).trim() } : {}) } : {}), akte: nummer || r.dokument.akte || null, zeitraum: zeitraum || r.dokument.zeitraum || null, ...(d4.art === "folge" && Array.isArray(sids) ? { sids } : {}),
      ...(baustelle && !kaesten.has(r.dokument.baustelle) ? { baustelle, sids: sids || r.dokument.sids } : {}), ...(dokumentBaustellenAn() && kaesten.size ? { baustellen: [...kaesten].sort() } : {}) };   /* C2-ROUGES p15 (fix:dokument_baustellen_1222) : la version neuve porte les Kästen de la grappe d'aujourd'hui */ const c1Neu = await lnNummerNachzug(neu, c1Args.lnNummerHolen); if (c1Neu) { neu.lnNummer = c1Neu.lnNummer; bueroKopfAmDokument(neu); }   /* 12.12 (ln:buero_kopf_1212) */   // M3 AUDIT C1 : la version neuve d'un LN Büro sans numéro le tire (jamais un second : lnNummerNoetig)   // AUD-D08-407 : le Kasten a changé de place — la version neuve range sous la clé d'aujourd'hui
    await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu, ohneGeste));
    schnappMerken(setze(liste, neu));
    invalidierenOderMerken(gebuendelt);
    dokumentSpur("ausgangsdokument_version", neu, { vorgaenger: letzte.id, vorgaengerVersion: letzte.version, grund: grund || null, ...zeitraumSpur(zeitraum) }, ohneGeste ? { akteur: "Wochenplan (automatisch)", rolle: null } : null);   // l-revue-b (11.11.2026), sœur de P020-F2 : une VERSION née sans geste est signée de la machine, pas de la personne connectée
    await auslagernHinten(() => vorgaengerAuslagern(letzte, setze(liste, neu)));   // FIX-VITESSE 1216 (perf:dokumente_archiv_hinten_1216 ; AUS : attendu comme hier) · DOK-SCHLANK A : la dépassée s'en va si elle le peut (schalter AUS = rien)
    if (c1Neu && typeof c1Args.lnNummerZuordnen === "function") { const z = c1Args.lnNummerZuordnen; void Promise.resolve().then(() => z(neu)).catch(() => {}); } return { art: "neue_version", dokument: neu };   // M3 AUDIT C1 : le numéro tiré s'inscrit au journal, sans l'attendre
  },

  /** Range une fiche déjà composée (mise à jour d'un brouillon vivant). Refuse
   *  un document FIGÉ : après signature, on relie une version, on ne réécrit
   *  pas (F4). */
  async speichern(dokument, { von = null } = {}) {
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
    } if (kopfStattDokument(d, altNorm)) return { refus: refus("nur_kopf") };   // K3-SCHALTER-D2 : une tête (tables, listenLeser.js) n'écrase jamais la fiche — kopfWache.js
    // 01.10.2026 · §3.3 — `speichern` REMPLACE la fiche entière : c'est bien
    // « une modification ultérieure du brouillon », et elle retire donc la
    // libération comme `korrigieren` le fait. Ne le faire que dans
    // `korrigieren` aurait laissé une porte par laquelle un contenu modifié
    // repart sous une libération qui portait sur l'autre.
    const jetzt = new Date().toISOString();
    // `von` est FACULTATIF, et c'est un vrai manque qu'il faut dire : un
    // appelant qui ne nomme personne ne retire PAS la libération en silence
    // — `freigabeZuruecknehmen` rend `null` sans auteur, parce qu'une
    // décision sans auteur n'est pas une décision. L'écran qui enregistre
    // passe donc son acteur ; celui qui ne le passe pas laisse la libération
    // en place, et le dossier ne prétend pas qu'elle a été reprise.
    const zurueck = freigabeZuruecknehmen(d, {
      am: jetzt, von: akteurPerson(von),
      grund: "Freigabe zurückgenommen: der Entwurf wurde nach der Freigabe geändert",
    });
    const neu = { ...(zurueck ? zurueck.dokument : d), geaendertAm: jetzt };
    await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu));
    invalidateDokumente();
    if (zurueck) {
      dokumentSpur("ausgangsdokument_freigabe_zurueck", neu, {
        freigabeVon: zurueck.freigabe.von, freigabeAm: zurueck.freigabe.am,
        grund: "Freigabe zurückgenommen: der Entwurf wurde nach der Freigabe geändert",
      });
    }
    return { dokument: neu, freigabeZurueckgenommen: zurueck ? zurueck.freigabe : null };
  }, /** R34 · 27.10.2026 (Koordinator, Variante a) — la saisie « In der App ausfüllen » de la Kontrolle : SEULS ses champs, droit dateien || qm_freigabe jugé dans la porte (kontrolleErfassenTuer.js). */ async kontrolleErfassen(dokument, opt = {}) { return kontrolleErfassenTuer(dokument, opt, { lies, schreibe: async (liste, neu) => { await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu)); }, invalidate: invalidateDokumente }); },

  /**
   *  30.09.2026 · Wortlaut 263 ② — LA CORRECTION À LA MAIN DU
   *  LEISTUNGSNACHWEIS-MANAGER. UNE porte, un lot, une écriture.
   *
   *  « le Leistungsnachweismanager avant l'envoi au Sakra ( ou a qui de
   *  droit ) peut le modifier manuellement ou l'ajuster selon la realite sur
   *  le terrain … il peut modifier manuellement toutes les infos » (Proprietaire).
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
  async korrigieren(id, gabarit, { aenderungen = [], von = null, grund = "", schalter = null } = {}) {
    const nein = wache("korrigieren");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const geprueft = korrekturPruefenAlle(gabarit, dok, aenderungen);
    if (geprueft.refus) return geprueft;

    // 07.10.2026 · Wortlaut 410 ① — CHAQUE CASE CORRIGÉE PORTE SA DATE ET
    // SON AUTEUR (`quellen[feld].am`, `felder[n].am`). Sans elles, la
    // Vorbereitung ne pourrait pas dire si le Wochenplan a bougé APRÈS la
    // correction, et « le dernier état modifié prime » se devinerait.
    const stempelAm = new Date().toISOString();
    const stempelVon = akteurPerson(von) || akteurPerson(verlaufAkteur() && verlaufAkteur().name);
    const stempel = { am: stempelAm, von: stempelVon };
    let arbeit = dok;
    for (const a of geprueft.aenderungen) {
      const r = a.art === KORREKTUR_ART.ZELLE
        ? zelleSetzen(arbeit, a.tabelle, a.zeile, a.feld, a.wert, korrekturHerkunft.schicht, korrekturHerkunft.herkunft, stempel)
        : feldSetzen(arbeit, a.feld, a.wert, korrekturHerkunft.schicht, korrekturHerkunft.herkunft, stempel);
      // Une seule case refusée arrête TOUT : rien n'a encore été rangé, donc
      // le document du magasin est exactement celui d'avant le geste.
      if (r.refus) return r;
      arbeit = r.dokument;
    }
    arbeit = zeitManquesSchliessen(arbeit);   // 24.12 : l'heure écrite à la main ferme « Arbeitszeit » (zeitNachtrag1224.js)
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
    // ------------------------------------------------------------
    //  l-revue-b (11.11.2026) — « ALS GESENDET MARKIEREN » NE FIGEAIT PAS.
    //
    //  Cette branche ne regardait que la marque de distribution. Or le geste
    //  « Als gesendet markieren » passe par `zustand(id, Z_GESENDET)`, et
    //  `zustandSetzen` ne pose AUCUNE marque `verteilt` : la correction
    //  tombait donc dans la branche d'en bas et réécrivait EN PLACE une pièce
    //  que le manager venait de déclarer partie. La feuille que le
    //  destinataire a en main et la version rangée différaient alors **sous le
    //  même numéro de version** — ce que §6.1 interdit mot pour mot.
    //
    //  Et ce bouton ne dit rien d'autre que cela : son infobulle est « Für ein
    //  Dokument, das außerhalb der App verschickt wurde (E-Mail, Papier) »
    //  (`DokumentAnsicht.jsx` l.1153). C'est le critère que la maison écrit
    //  elle-même plus bas dans ce fichier (l.1222) : « `versenden` et `teilen`
    //  figent, eux : la pièce a quitté la maison ». Une pièce partie par
    //  courriel ou sur papier l'a quittée tout autant.
    //
    //  Les trois états qui SUIVENT l'envoi (`DOKUMENT_UEBERGAENGE` : zurück,
    //  unterschrieben, abgelehnt) ne s'atteignent que depuis « gesendet » : ils
    //  disent la même chose. La question n'a plus qu'UN corps —
    //  `vertrauen.js#istUnterwegs` — parce qu'elle était écrite deux fois et
    //  que les deux copies avaient déjà divergé. Les lectures de l.1830 et
    //  l.1981 restent les leurs : elles demandent autre chose (« faut-il
    //  garder la feuille rangée ? »), et `archiviert` y compte aussi.
    //
    //  CE QUI NE CHANGE PAS : un BROUILLON se corrige toujours en place, avec
    //  le retrait de la libération. Ce qui n'est pas parti n'est pas figé.
    // ------------------------------------------------------------
    if ((await strengAktiv({ schalter })) ? istUnterwegs(dok) : istVerteilt(dok)) { // A.chef-lib : sous schon_unterwegs_streng (fin de fichier)
      //  BUGS-947/S051-2 — UNE FASSUNG N'A QU'UNE SUITE, ICI AUSSI. La garde
      //  `schon_nachfolger` ne vivait que dans `versionAnlegen` (l.1429) ;
      //  cette branche appelle `neueVersion` en direct, et ni l'une ni l'autre
      //  ne regarde si la piece a deja un successeur. Deux corrections sur une
      //  v1 distribuee rangeaient donc DEUX v2 ayant le meme vorgaenger : la
      //  chaine bifurquait, et `aktuelleVersion` choisissait l'une des deux
      //  sans que personne l'ait decide — exactement ce que Q-B1 ⑥ a deja
      //  coute une fois.
      const nachfolger = liste.find((x) => x && x.vorgaenger === dok.id) || null;
      if (nachfolger) {
        return { refus: refus("schon_nachfolger", { id: dok.id, nachfolger: nachfolger.id, version: nachfolger.version }) };
      }
      const r = neueVersion(dok, { freigabeMitnehmen: !dokFreigabeJeFassungAn(),   // P76 · QCM K10.16b
        id: "dok-" + uid(), jetzt, von: person,
        grund: grund || "Korrektur nach dem Versand",
        felder: arbeit.felder, tabellen: arbeit.tabellen, zuErgaenzen: arbeit.zuErgaenzen,
      });
      if (r.refus) return r;
      await sSet(DOKUMENTE_KEY, setze(liste, r.dokument), nurDok(r.dokument));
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
    await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu));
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
   *
   *  ============================================================
   *  CONVERGENCE DU 01.10 — UNE SEULE PORTE, CELLE DE WORTLAUT 266, ENRICHIE.
   *
   *  L'agent L3 avait déjà posé `freigeben` : « la libération est une DÉCISION
   *  posée sur la version, avec son auteur, sa date et son motif — un fait que
   *  le Postfach lit, et que le jour où Proprietaire tranchera un mot d'état on
   *  pourra traduire sans rien perdre ». Tout cela reste, mot pour mot : AUCUN
   *  huitième état n'entre dans `DOKUMENT_ZUSTAENDE`, la décision va dans
   *  `entscheidungen`, et un second appel sur la même version rend
   *  `unveraendert` au lieu d'écrire deux fois.
   *
   *  CE QUE LE PALIER 2 AJOUTE, et qui n'y était pas : les QUATRE vérifications
   *  du §3.3 (dont trois étaient absentes), le PDF tiré, rangé et pesé, et les
   *  quatre codes de vérification inscrits comme PREUVES EXAMINÉES. Avant, la
   *  libération disait « un manager a cliqué » ; maintenant elle dit « un
   *  manager a vu CE PDF-là, et voici ce qui a été vérifié ».
   *
   *  Q-B1 — AUCUNE CLOCHE, ET QUI LIT. La libération est lue là où l'on
   *  travaille le document : le Postfach du LN et l'écran du document lisent
   *  `freigabeStand`. Mesuré le 01.10 : la Sakra-Mappe (`sakra-mappe.js`) ne
   *  le lit PAS, elle n'est donc pas nommée ici.
   *  @leser freigabeStand src/modules/ln/postfach.js src/modules/dateien/components/DokumentAnsicht.jsx
   *  ============================================================
   */
  async freigeben(id, { von = null, grund = "", gabarit = null, einsaetze = null, empfaenger = null, profile = null, bueroProjekt = null } = {}) {   // OF-1 : `bueroProjekt` (optionnel) = le projet Büro du LN, s'il lève l'obligation de signature
    const nein = wache("freigeben");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (!istLnwVorlage(dok.vorlage)) {
      return { refus: refus("kein_leistungsnachweis", { vorlage: dok.vorlage || null }) };
    }
    if (dok.zustand === Z_ARCHIVIERT || dok.zustand === Z_ABGELEHNT) {
      return { refus: refus("endzustand", { zustand: dok.zustand }) };
    }
    // L'IDEMPOTENCE DE L3, GARDÉE TELLE QUELLE : un second clic ne libère pas
    // deux fois, et il ne refuse pas non plus — il rend la décision qui existe.
    const schon = freigabeStand(dok);
    if (schon) return { dokument: dok, unveraendert: true, freigabe: schon, label: BEREIT_ZUR_UNTERSCHRIFT };
    // LA MESURE D'ABORD, et un moteur qui tombe est un refus NOMMÉ : sans
    // mesure, pas de libération (« Le manager voit le PDF complet avant de
    // confirmer »). Un `catch` muet rendrait la vérification ② inerte.
    // LE GABARIT : celui que l appelant donne, sinon celui que le DOCUMENT
    // dicte. Les deux voies mènent à la même feuille (`gabaritFuerDokument` le
    // reconstruit de `vorlage`, `vorlageVersion` et des tables) ; ce qui compte,
    // c est qu il y en ait un — sans lui, rien ne se mesure, et sans mesure rien
    // ne se libère.
    const G = gabarit || gabaritFuerDokument(dok);
    /* OF-1 (03.12, ln:projekt_buero_1203 ; AUS : null) — un LN Büro ne se libère qu'après la signature du bureau. */ const bueroNein = bueroFreigabeRefus({ dokument: dok, gabarit: G, projekt: bueroProjekt }); if (bueroNein) return { refus: refus(bueroNein.code, { text: bueroNein.text }) }; let plan;
    try { plan = await messeDokumentPdf(G, dok); if (plan.ueberlaeufe.length) plan = gedruckterPlan(plan, await dokumentPdfDatei(G, dok, { plan })); }   // un débordement se juge sur la feuille imprimée
    catch (e) {
      return { refus: refus("freigabe_ohne_pdf_mass", { grund: (e && e.message) || String(e) }) };
    }
    const geprueft = freigabePruefen(dok, G, { plan, einsaetze, empfaenger, profile });
    if (geprueft.refus) return geprueft;

    const tirage = await pdfAblegen(G, dok, { von, plan });
    const person = akteurPerson(von);
    const eintrag = entscheidungEintrag({
      art: D_FREIGABE, am: new Date().toISOString(), von: person || "", version: dok.version, grund,
      // LES PREUVES EXAMINÉES sont les quatre vérifications réellement passées.
      // Ce n'est pas un ornement : c'est ce qui distingue « un manager a
      // cliqué » de « un manager a vu, et voici quoi ».
      beweise: geprueft.pruefungen,
      // Le PDF CONTRÔLÉ et son empreinte : l'état de la version APRÈS la
      // décision, qui est exactement le sens de `nachher`.
      nachher: { dateiId: tirage.dateiId, empreinte: tirage.empreinte || null },
    });
    if (!eintrag) {
      // `entscheidungEintrag` refuse une décision incomplète — et la cause la
      // plus probable est un auteur qui n'est pas quelqu'un (n°159 : un libellé
      // de profil n'a pas de nom). Le dire vaut mieux que ranger une libération
      // que personne n'a signée.
      return { refus: refus("ohne_person", { von: von == null ? null : String(von) }) };
    }
    const neu = normDokument({
      ...dok, ausgabe: tirage.ausgabe, geaendertAm: eintrag.am,
      entscheidungen: [...dok.entscheidungen, eintrag],
    });
    await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_freigegeben", neu, {
      wer: person, grund: grund || null, version: neu.version,
      datei: tirage.datei.name, seiten: tirage.plan.seiten,
      ueberlaeufe: tirage.plan.ueberlaeufe.length,
      empreinte: tirage.empreinte || null,
      pruefungen: geprueft.pruefungen.join(", "),
      // CE QUI N'A PAS PU ÊTRE VÉRIFIÉ entre au journal AUSSI. Une libération
      // faite sans le plan en main a trois preuves examinées, pas quatre, et le
      // dossier ne doit pas laisser croire le contraire.
      nichtGemessen: geprueft.nichtGemessen.length ? geprueft.nichtGemessen.join(", ") : null,
    });
    return {
      dokument: neu, freigabe: freigabeStand(neu), label: BEREIT_ZUR_UNTERSCHRIFT,
      datei: tirage.datei, plan: tirage.plan,
      pruefungen: geprueft.pruefungen, nichtGemessen: geprueft.nichtGemessen,
    };
  },

  /**
   *  ============================================================
   *  LA CORRECTION DEMANDÉE — Wortlaut 266 (§4 et §8) ET concept LN digital
   *  (§3.2, §3.5). UNE porte, UNE liste, et un art qui dit LA DIRECTION.
   *
   *  Wortlaut 266 : « Demander précisément la zone ou la pièce. » Le manque est
   *  donc OBLIGATOIRE : une correction sans manque nommé est un refus muet, et
   *  la maison n'en pose plus depuis le 09.08. La décision est datée, signée, et
   *  elle rouvre le contrôle — y compris après une acceptation.
   *
   *  CE QUE LE 01.10 A AJOUTÉ, ET POURQUOI CE N'EST PAS UNE SECONDE PORTE.
   *  L3 avait écrit la demande du MANAGER : il demande au terrain la zone ou la
   *  pièce. Le concept LN digital en pose trois autres, et elles vont dans
   *  l'AUTRE sens :
   *   · `feld`   le terrain dit « Angaben stimmen nicht » et NOMME les cellules
   *              (§3.2). « Le manager tranche la correction ; le receveur
   *              conserve ses droits de réception et de signature » — cette
   *              porte ne touche donc NI les cellules NI les droits ;
   *   · `kunde`  le client, depuis le mode client, sous le nom qu'il DÉCLARE
   *              (§3.5, décision 3) ;
   *   · `papier` « Auf Papier unterschreiben ». Un choix de canal, tracé, qui
   *              n'est PAS un refus de la prestation (§3.5) et qui n'ouvre
   *              aucune tâche de correction : il n'y a rien à corriger.
   *  Quatre arts, une seule porte, une seule liste : deux portes auraient fait
   *  deux files pour un même besoin de décision (nachtrag 4), et la file unique
   *  (`entscheidungen.js`, règle `ln_korrektur_angefordert`) les lit toutes.
   *
   *  LE DOMAINE SUIT L'ACTEUR, ET IL NE S'AFFAIBLIT PAS. La demande du MANAGER
   *  reste jugée sous « dateien », exactement comme L3 l'avait posée. Les trois
   *  autres n'en ont pas, pour la raison qui vaut déjà pour `unterschreiben` et
   *  `anManagerZurueck` : celui qui demande est celui qui a REÇU le document —
   *  la Sakra, un Mitarbeiter, le client sur l'appareil de la Sakra —, et aucun
   *  domaine de la Disposition ne le couvre. Le fait tient lieu de droit, et il
   *  est vérifié : une personne nommée, un motif nommé, un document qui existe.
   *
   *  Les cellules nommées sont vérifiées CONTRE LE GABARIT, mais sans la règle
   *  de `korrigieren` : le terrain peut très bien pointer une colonne du bureau
   *  du donneur d'ordre pour dire qu'elle est fausse. Ce qui est refusé, c'est
   *  une cellule qui n'existe pas — un renvoi vers rien n'aide personne. Sans
   *  gabarit, on ne peut rien vérifier : des cellules nommées sont alors
   *  refusées, plutôt qu'acceptées sans contrôle.
   *
   *  Q-B1 — LE RETOUR D'UNE DEMANDE EST LA DÉCISION QUI LA TRANCHE. Une
   *  décision ne s'efface pas (Wortlaut 266) : la demande se ferme par
   *  l'acceptation du manager, qui la lit comme la dernière décision de la
   *  version (`akzeptieren`). Son lecteur est l'écran du document, qui montre
   *  chaque demande de la version (`korrekturAnfragen`).
   *  @rueckweg akzeptieren
   *  @leser korrekturAnfragen src/modules/dateien/components/DokumentAnsicht.jsx
   *  ============================================================
   */
  async korrekturAnfordern(id, { von = null, art = KORREKTUR_ANFRAGE_ART.MANAGER, zellen = null, grund = "", gabarit = null, imAuftragVon = null, grundCode = null, schalter = null } = {}) {   // B-06 (K1E-08) : `grundCode` = le code du motif choisi dans la liste du LN (facultatif ; le texte reste la demande)
    const a = String(art || "").trim();
    if (!Object.values(KORREKTUR_ANFRAGE_ART).includes(a)) {
      return { refus: refus("korrektur_unbekannte_art", { art: a || null }) };
    }
    if (a === KORREKTUR_ANFRAGE_ART.MANAGER) {
      // 05.11.2026 — `wache("korrekturAnfordern")` rendait TOUJOURS null : la porte
      // est dans `ohneWache` (pour les demandes « feld », « kunde », « papier » de
      // ceux qui ont REÇU le document). La demande du MANAGER est jugée sous
      // « dateien », comme `korrigieren` : la garde sans exemption la juge.
      const nein = wacheManager("korrekturAnfordern");
      if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    }
    const liste = await liesFuer(id);   // r363.8
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (!istLeistungsnachweisVorlage(dok.vorlage)) {
      return { refus: refus("kein_leistungsnachweis", { vorlage: dok.vorlage }) };
    }
    const person = akteurPerson(von);
    if (!person) return { refus: refus("ohne_person", { von: von == null ? null : String(von) }) };
    // ------------------------------------------------------------
    //  14.11.2026 · P52(2) = A18 (décision M4, variante A) — LA DEMANDE « feld »
    //  EST JUGÉE SOUS « dateien », AVEC UNE EXEMPTION NOMMÉE : celui qui a REÇU
    //  le document peut signaler un écart (§3.2), même sans ce droit.
    //
    //  Jugée ICI et non à la l.1140 : l'exemption se lit sur le DOCUMENT, qui
    //  n'existe qu'après `liesFuer`. Le bloc du MANAGER ne bouge donc pas d'une
    //  ligne, et la clause ⑤ de gs0-la-garde-ecartee-ne-juge-rien, qui mesure
    //  le PREMIER appel de `wacheManager`, le trouve inchangé.
    //
    //  CE QUI SE FERME : un PROFIL de la matrice sans « dateien » (un
    //  `statistiker`) écrivait une demande sur n'importe quel Nachweis de la
    //  maison, sans l'avoir jamais reçu. CE QUI NE BOUGE PAS : le terrain. Deux
    //  raisons, toutes deux mesurées — `torwache.js:78` se tait devant tout mot
    //  hors matrice (« mitarbeiter » compris), et l'exemption nommée couvre le
    //  profil qui a reçu la pièce. Interrupteur AUS (fin de fichier) : éteint,
    //  rien ne change.
    // ------------------------------------------------------------
    if (a === KORREKTUR_ANFRAGE_ART.FELD && (await feldRechtAktiv({ schalter }))) {
      const nein = wacheManager("korrekturAnfordern");
      if (nein && !istEmpfaengerDesDokuments(dok, person)) {
        return { refus: refus("keine_berechtigung", { grund: nein }) };
      }
    }
    if (!String(grund || "").trim()) return { refus: refus("ohne_genannten_mangel", { art: a }) };
    if (Array.isArray(zellen) && zellen.length) {
      const G = normGabaritFuerAnfrage(gabarit || gabaritFuerDokument(dok));
      if (!G.length) return { refus: refus("unbekannte_tabelle", { tabelle: null, gelesen: null }) };
      for (const z of zellen) {
        const t = String((z && z.tabelle) || "").trim();
        const f = String((z && z.feld) || "").trim();
        const abschnitt = G.find((x) => x.tabelle === t) || null;
        if (!abschnitt) return { refus: refus("unbekannte_tabelle", { tabelle: t || null }) };
        if (!abschnitt.spalten.includes(f)) return { refus: refus("unbekannte_spalte", { tabelle: t, feld: f || null }) };
      }
    }
    const jetzt = new Date().toISOString();
    const eintrag = entscheidungEintrag({
      art: D_KORREKTUR, am: jetzt, von: person, version: dok.version, grund, grundCode,
      anfrageArt: a, zellen,
    });
    if (!eintrag) return { refus: refus("ohne_person") };
    // ------------------------------------------------------------
    //  01.10.2026 · Q-B1 ⑥ — UNE DEMANDE IDENTIQUE ENCORE OUVERTE N'EN FAIT
    //  PAS UNE SECONDE.
    //
    //  Même version, même art, même personne, même motif, mêmes cellules : le
    //  double clic et le nouvel essai réseau empilaient une seconde demande, et
    //  le manager lisait deux fois la même question. Elle est retrouvée et
    //  rendue, nommée (`wiederholung: true`) : rien n'est écrit, rien n'entre
    //  au journal. « Ouverte » se lit comme `akzeptieren` la lit : aucune
    //  acceptation de cette version n'est venue APRÈS elle. Une demande que
    //  l'acceptation a fermée peut être reposée — c'est une demande neuve.
    // ------------------------------------------------------------
    const gleicheOffen = dok.entscheidungen.find((e, i) => e.art === D_KORREKTUR
      && e.version === eintrag.version && e.anfrageArt === eintrag.anfrageArt
      && e.von === eintrag.von && e.grund === eintrag.grund
      && JSON.stringify(e.zellen) === JSON.stringify(eintrag.zellen)
      && !dok.entscheidungen.slice(i + 1).some((s) => s.art === D_ANGENOMMEN && s.version === e.version)) || null;
    if (gleicheOffen) {
      const schon = korrekturAnfrageAusEntscheidung(gleicheOffen);
      return { dokument: dok, korrektur: gleicheOffen, anfrage: schon, aufgabe: schon ? schon.aufgabe : null, wiederholung: true };
    }
    const neu = normDokument({ ...dok, geaendertAm: jetzt, entscheidungen: [...dok.entscheidungen, eintrag] });
    if (kettenStaende.has(liste)) await schreibeFuer(liste, neu); else await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu));   // r363.8
    invalidateDokumente();
    const gelesen = korrekturAnfrageAusEntscheidung(eintrag);
    dokumentSpur("ausgangsdokument_korrektur_angefordert", neu, {
      art: a, wer: person, grund: eintrag.grund, version: neu.version,
      zellen: eintrag.zellen === null ? null : eintrag.zellen.length,
      // Le choix du papier n'ouvre AUCUNE tâche, et le journal le dit : un
      // lecteur du Verlauf ne doit pas avoir à le redéduire.
      aufgabe: gelesen ? gelesen.aufgabe : null,
      // L5, §3.5 — seulement pour les deux arts du client (correction, papier).
      imAuftragVon: (a === KORREKTUR_ANFRAGE_ART.KUNDE || a === KORREKTUR_ANFRAGE_ART.PAPIER) ? akteurPerson(imAuftragVon) : null,
    }, (a === KORREKTUR_ANFRAGE_ART.KUNDE || a === KORREKTUR_ANFRAGE_ART.PAPIER) && akteurPerson(imAuftragVon)
      ? { akteur: person, rolle: "Kunde" } : null);
    return { dokument: neu, korrektur: eintrag, anfrage: gelesen, aufgabe: gelesen ? gelesen.aufgabe : null, wiederholung: false };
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
   *
   *  Q-B1 ① — UN CONSTAT : l'écran s'est ouvert, ce fait est sorti de la
   *  maison et n'a pas de chemin de retour ; le refuser ferait mentir la fiche.
   *  @feststellung
   */
  async geoeffnet(id, { von = null, maId = null } = {}) {
    const liste = await liesFuer(id);   // r363.8
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const person = akteurPerson(von);
    const r = umlaufHinzufuegen(dok, {
      art: UMLAUF_ART.GEOEFFNET, am: new Date().toISOString(),
      von: person, maId, version: dok.version,
    });
    if (r.refus) return r;
    if (r.wiederholung) return { dokument: dok, eintrag: r.eintrag, wiederholung: true };
    if (kettenStaende.has(liste)) await schreibeFuer(liste, r.dokument); else await sSet(DOKUMENTE_KEY, setze(liste, r.dokument), nurDok(r.dokument));   // r363.8
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_geoeffnet", r.dokument, { wer: person, maId: maId || null });
    return { dokument: r.dokument, eintrag: r.eintrag, wiederholung: false };
  },

  /**
   *  01.10.2026 · concept LN digital §3.3 et §3.4 — « TÉLÉCHARGEMENT EFFECTUÉ »,
   *  ET LA DÉCISION 21-57 n°22 QUI LE CORRIGE.
   *
   *  CE QUI ÉTAIT ÉCRIT ICI, et qui vient d'être tranché autrement : le concept
   *  range `herunterladen` avec `versenden` et `teilen` sous « tout artefact
   *  parti », et cette porte posait donc la marque de distribution avec le fait.
   *
   *  « C'est plus dur que l'intention : un manager qui descend la feuille pour
   *  la RELIRE ne pourrait plus la corriger, et sa correction ferait une v2 pour
   *  rien. Un fichier descendu sur son propre appareil n'est pas un artefact
   *  parti. » La marque est donc RETIRÉE d'ici. Elle n'est pas décorative : plus
   *  haut dans ce fichier, `istVerteilt(dok)` fait qu'une correction se pose sur
   *  une version NEUVE, et c'est ce figement là que le téléchargement déclenchait.
   *
   *  CE QUI RESTE, ET QUI EST L'ESSENTIEL : le fait lui-même. L'entrée de
   *  circulation (`UMLAUF_ART.HERUNTERGELADEN`) et la trace au Verlauf sont
   *  écrites comme avant, avec la personne, l'instant, la version et la pièce.
   *  « heruntergeladen reste donc une trace au Verlauf, et ne fige pas. »
   *  `versenden` et `teilen` figent, eux : la pièce a quitté la maison.
   *
   *  UN DOCUMENT DÉJÀ DISTRIBUÉ LE RESTE. Ce geste ne retire aucune marque : il
   *  n'en pose plus. Le retour dit l'état réel, qui ne vient pas de lui.
   *
   *  ELLE NE TIRE PAS LE PDF : l'écran l'a déjà fait descendre (c'est lui qui a
   *  la fenêtre du navigateur). Elle constate, et elle rattache le fait à la
   *  pièce que le magasin porte déjà (`ausgabe.dateiId`). Sans pièce rangée, le
   *  fait se note quand même : le PDF est parti, et le taire serait pire.
   *
   *  Q-B1 ① et ③ — UN CONSTAT, ET DEPUIS LA DÉCISION 22 UNE TRACE SEULE :
   *  aucune marque `verteilt` n'est posée ici, rien ne se fige, et une trace
   *  n'a pas besoin de garde.
   *  @feststellung
   */
  async heruntergeladen(id, { von = null } = {}) {
    const liste = await liesFuer(id);   // r363.8
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const person = akteurPerson(von);
    const jetzt = new Date().toISOString();
    const dateiId = dok.ausgabe && dok.ausgabe.dateiId ? String(dok.ausgabe.dateiId) : null;
    const r = umlaufHinzufuegen(dok, {
      art: UMLAUF_ART.HERUNTERGELADEN, am: jetzt, von: person, version: dok.version, dateiId,
    });
    if (r.refus) return r;
    // 18.10.2026 · train 4 — le double clic reconnu (même personne, même
    // version, moins d'une minute : la borne d'umlaufHinzufuegen) ne réécrit
    // ni ne retrace : le fait est déjà écrit, la pièce se rend telle quelle.
    if (r.wiederholung)
      return { dokument: r.dokument, eintrag: r.eintrag, verteilt: !!r.dokument.verteilt, wiederholung: true };
    // Décision n°22 : AUCUNE marque de distribution ici. La version reste
    // corrigeable en place tant que rien n'est parti par `versenden` ou
    // `teilen`, et le fait du téléchargement est déjà écrit par la ligne
    // ci-dessus. `verteilt` rend l'état du document, pas l'effet de ce geste.
    const neu = r.dokument;
    if (kettenStaende.has(liste)) await schreibeFuer(liste, neu); else await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu));   // r363.8
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_heruntergeladen", neu, { wer: person, datei: dateiId });
    return { dokument: neu, eintrag: r.eintrag, verteilt: !!neu.verteilt };
  },

  /**
   *  30.09.2026 · Wortlaut 263 ⑥ — LE LN SIGNÉ REVIENT AU MANAGER.
   *
   *  « Ensuite le ln signer doit pouvoir etre tellecharger en pdf, et
   *  egalement renvoyer par pdf au leistungsnachweis manager » (Proprietaire).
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
   *  Q-B1 — LE DROIT SUIT LE FAIT, et l'instrument le lit comme tel : la
   *  porte refuse tant que le document ne porte aucune signature
   *  (`rueckmeldungVorbereiten`).
   *
   *  01.10.2026 · Wortlaut 312 — QUI PEUT RENDRE. Proprietaire a tranché (« fait
   *  selon ton vorschlag ») : celui qui a REÇU le document (il l'a ouvert, la
   *  circulation le nomme), celui qui l'a SIGNÉ, ou un profil qui tient les
   *  documents de la maison (la garde du domaine, celle de `freigeben`).
   *  Tout autre porteur de l'app est refusé avec son motif, et un geste sans
   *  personne nommée aussi : un retour anonyme n'est le retour de personne.
   *  @recht-folgt-tatsache unterschriften
   */
  async anManagerZurueck(id, gabarit, { von = null } = {}) {
    const liste = await liesFuer(id);   // r363.8
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    {
      const wer = akteurPerson(von);
      const d0 = normDokument(dok);
      const gleich = (n) => !!wer && typeof n === "string" && n.trim().toLowerCase() === wer.trim().toLowerCase();
      const signiert = !!d0 && d0.unterschriften.some((u) => gleich(u.name) || gleich(u.von));
      const erhalten = !!d0 && Array.isArray(d0.umlauf) && d0.umlauf.some((e) => gleich(e.von));
      // La garde se TAIT devant une session de Mitarbeiter et hors session
      // (torwache.js) : « elle ne refuse pas » ne veut donc pas dire « il
      // tient le domaine ». On exige un PROFIL de la Disposition, et que ce
      // profil passe la garde du domaine.
      const sitzung = verlaufAkteur();
      const drole = sitzung && sitzung.drole ? String(sitzung.drole).trim() : "";
      const haelt = !!drole && istProfil(drole) && !wache("freigeben");
      // Sans aucune signature, le refus appartient à la règle d'en dessous
      // (« ohne_unterschrift_kein_rueckweg ») : elle dit la vraie raison.
      const signe = !!d0 && d0.unterschriften.length > 0;
      if (signe && !haelt && !signiert && !erhalten) return { refus: refus("rueckweg_nur_beteiligte") };
    }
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
    if (kettenStaende.has(liste)) await schreibeFuer(liste, r.dokument); else await sSet(DOKUMENTE_KEY, setze(liste, r.dokument), nurDok(r.dokument));   // r363.8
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

  /**
   *  30.09.2026 · Wortlaut 266 (§5) — LA ZUORDNUNG, UNE SEULE PORTE POUR LES
   *  DEUX POSTFÄCHER.
   *
   *  « si le zuordnung est fait ds l un des 2 module..le sortierung se fait
   *  automatiquement dans lautre » (Proprietaire). C'est possible d'UNE façon :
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
    //  BUGS-947/S050-5 — PAS DE RANGEMENT SANS SA DECISION. `entscheidungEintrag`
    //  rend `null` quand `von` est vide, et le rangement s'ecrivait quand meme :
    //  baustelle, zeitraum et kunde changeaient SANS qu'aucune D_ZUORDNUNG ne
    //  dise qui l'avait decide ni quand. Un changement sans auteur, dans la
    //  piece meme qui sert de preuve. `akzeptieren` refuse dans ce cas (l.1415,
    //  `ohne_person`) ; cette porte-la le fait maintenant aussi.
    if (!entscheidung) return { refus: refus("ohne_person", { von: von == null ? null : String(von) }) };
    const neu = normDokument({
      ...dok, ...ziel, geaendertAm: jetzt,
      entscheidungen: [...dok.entscheidungen, entscheidung],
    });
    await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu));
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
   *  @rueckweg archivieren  (Q-B1 : le retour d'une création est l'archivage)
   */
  async papierLnAnlegen({ datei, herkunft = "", empfangAm = null, modell = null,
    zuordnung = null, grund = "", von = null, [ABSICHT]: absicht = null } = {}) {
    const nein = wache("papierLnAnlegen");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    if (!datei || !datei.data) return { refus: refus("keine_datei") };
    const z = zuordnung && typeof zuordnung === "object" ? zuordnung : null;
    const zeitraum = z ? zeitraumNorm(z.zeitraum) : null;
    if (zeitraum && String(zeitraum.bis) < String(zeitraum.von)) {
      return { refus: refus("zeitraum_unschluessig", { von: zeitraum.von, bis: zeitraum.bis }) };
    }
    const typ = String(modell || "").trim();
    // ------------------------------------------------------------
    //  01.10.2026 · Q-B1 ⑥ — LE MÊME SCAN NE FAIT PAS DEUX PAPIER-LN.
    //
    //  Le double clic, le nouvel essai, le même fichier choisi deux fois :
    //  chacun déposait l'octet une seconde fois et posait un second Papier-LN,
    //  et le Postfach comptait deux arrivées pour un seul papier. L'empreinte
    //  SHA-256 des octets est donc pesée AVANT le dépôt, et comparée à celle de
    //  chaque arrivée papier encore en circulation (une fiche archivée a quitté
    //  la circulation, la ressaisir est un geste neuf). Le dossier qui la porte
    //  déjà est rendu, nommé (`wiederholung: true`) : rien n'est déposé, rien
    //  n'est écrit.
    //
    //  Sans WebCrypto, l'empreinte est `null`, et `null` ne se compare à rien :
    //  la porte dépose comme avant et le dit (`ohneEmpreinte: true`).
    // ------------------------------------------------------------
    const empreinte = await sha256VonDatenUrl(datei.data);
    const liste = await lies();
    const schon = empreinte
      ? liste.filter((d) => d.zustand !== Z_ARCHIVIERT && d.eingang && d.eingang.art === "papier"
        && d.eingang.empreinte === empreinte).sort((a, b) => b.version - a.version)[0] || null
      : null;
    if (schon) {
      // 05.11.2026 — LE DÉPÔT D'UNE TENTATIVE PERDUE NE RESTE PAS ORPHELIN. Deux
      // onglets déposent le même scan : celui-ci a déjà rangé son fichier
      // (tentative 1), puis l'écriture de la fiche tombe en collision ; la
      // reprise relit la liste et y trouve la fiche de l'autre onglet. Le
      // fichier de la tentative 1 restait alors dans le fileindex, sans fiche
      // (mesuré au banc, STALE VERSION/CAS, 28.11). On le retire.
      const eigen = absicht && absicht.depot && absicht.dateiId;
      const fremd = schon.rueckgabe ? schon.rueckgabe.dateiId : null;
      if (eigen && eigen !== fremd) { try { await dateiEntfernen(eigen); } catch (e) { console.warn("[dokumentAblage] verwaister Upload bleibt", eigen, e); } }
      return { dokument: schon, dateiId: fremd, wiederholung: true };
    }
    const jetzt = new Date().toISOString();
    const dateiId = absicht ? (absicht.dateiId = absicht.dateiId || "dokr-" + uid()) : "dokr-" + uid();   // W2 P07 : une id par GESTE, pas par reprise
    await einmalAblegen(absicht, dateiId, datei);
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
        woche: "", version: 1, am: empfangAm || jetzt, von: von || null, empreinte: empreinte || null },
      eingang: { art: "papier", am: empfangAm || jetzt, von: von || null,
        quelle: String(herkunft || "").trim() || null, empreinte: empreinte || null },
      verlauf: [{ von: null, nach: Z_ZURUECK, am: jetzt, wer: von || null,
        grund: grund || "Papier-Leistungsnachweis erfasst" }],
    });
    await sSet(DOKUMENTE_KEY, setze(liste, fertig), nurDok(fertig));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_papier_erfasst", fertig, {
      datei: fertig.rueckgabe.name || null, herkunft: fertig.eingang.quelle,
      empfangAm: fertig.eingang.am, zugeordnet: !!(fertig.baustelle && fertig.zeitraum),
      vorlage: fertig.vorlage, wer: von || null, grund: grund || null,
    });
    return { dokument: fertig, dateiId, wiederholung: false, ...(empreinte ? {} : { ohneEmpreinte: true }) };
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
   *
   *  Q-B1 — LE RETOUR D'UNE ACCEPTATION : la demande de correction, qui
   *  « rouvre le contrôle, y compris après une acceptation » (Wortlaut 266).
   *  L'acceptation reste inscrite ; la demande qui la suit la rend caduque, et
   *  cette porte le lit en prenant la DERNIÈRE des deux décisions.
   *  @rueckweg korrekturAnfordern
   */
  async akzeptieren(id, { von = null, beweise = null, grund = "" } = {}) {
    const nein = wache("akzeptieren");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (!istLeistungsnachweisVorlage(dok.vorlage)) {
      return { refus: refus("kein_leistungsnachweis", { vorlage: dok.vorlage }) };
    } if (lnAnnehmenNachZuordnungAn() && (!String(dok.baustelle || "").trim() || !(dok.zeitraum && String(dok.zeitraum.von || "").trim() && String(dok.zeitraum.bis || "").trim()))) return { refus: refus("ohne_zuordnung") };   // P76 · QCM K10.3b (AN ln:annehmen_nach_zuordnung) : erst zuordnen, dann annehmen — dieselbe Regel wie postfach.js#naechsteAktion (ZUORDNEN)
    const hatPapier = !!(dok.rueckgabe && String(dok.rueckgabe.dateiId || "").trim());
    if (!dok.unterschriften.length && !hatPapier) return { refus: refus("nichts_zu_pruefen") };
    // 04.11.2026 · AUD-D08-402 (Business-Audit) — UN LN SANS BAUSTELLE NI
    // LEISTUNGSZEITRAUM S'ACCEPTAIT. Mesuré sur Staging : un Papier-LN déposé
    // sans Zuordnung (baustelle, zeitraum, sids nuls) portait « angenommen ».
    // Le concept (§3, §5) : un scan déposé = « reçu, à vérifier » ; le manager
    // contrôle avant d'accepter, et un scan sans Zuordnung « bleibt nicht
    // zugeordnet ». On n'accepte pas pour la suite du traitement (facturation,
    // couverture) une pièce qu'aucun chantier ni aucune période ne porte.
    if (!String(dok.baustelle || "").trim() || !(dok.zeitraum && String(dok.zeitraum.von || "").trim())) {
      return { refus: refus("zuordnung_fehlt", { baustelle: dok.baustelle || null, zeitraum: dok.zeitraum || null }) };
    }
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
    await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_angenommen", neu, {
      wer: von || null, grund: grund || null, version: neu.version,
      beweise: eintrag.beweise.join(", "),
    });
    return { dokument: neu, annahme: eintrag };
  },


  /**
   *  04.11.2026 · AUD-D08-403 (Business-Audit) — « ANNAHME ZURÜCKNEHMEN ».
   *  L'acceptation se reprend avec un motif (LnManagementView : « Die
   *  Entscheidung kann später mit einem Grund zurückgenommen werden ») ; dans
   *  le flux document le seul chemin était « Korrektur anfordern », qui dit
   *  autre chose. Cette porte écrit la MÊME décision (D_KORREKTUR, qui rouvre
   *  le contrôle, Q-B1), sous son propre code de motif
   *  (`annahme_zurueckgenommen`) : aucun lecteur nouveau, et le Verlauf dit
   *  « Annahme zurückgenommen ». Refusée sans acceptation en vigueur.
   *  @rueckweg akzeptieren
   */
  async akzeptanzZuruecknehmen(id, { von = null, grund = "" } = {}) {
    const nein = wache("akzeptanzZuruecknehmen");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    if (!String(grund || "").trim()) return { refus: refus("ohne_genannten_mangel", { art: "annahme_zurueck" }) };
    const liste = await liesFuer(id);
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const letzte = (dok.entscheidungen || []).filter((e) => e.art === D_ANGENOMMEN || e.art === D_KORREKTUR)
      .sort((a, b) => String(a.am).localeCompare(String(b.am))).pop() || null;
    if (!letzte || letzte.art !== D_ANGENOMMEN || letzte.version !== dok.version) return { refus: refus("nicht_angenommen", { id: dok.id }) };
    return this.korrekturAnfordern(id, { von, grund: `Annahme zurückgenommen: ${String(grund).trim()}`, grundCode: "annahme_zurueckgenommen" });
  },


  /** Une VERSION NEUVE, reliée. Le prédécesseur n'est pas touché.
   *  @rueckweg archivieren  (Q-B1 : le retour d'une création est l'archivage) */
  async versionAnlegen(id, { felder = null, tabellen = null, zuErgaenzen = null, grund = "", von = null, lnNummerHolen = null } = {}) {   // M3 AUDIT C1 : `lnNummerHolen` (facultatif) — la version neuve d'un LN Büro sans numéro le tire
    const nein = wache("versionAnlegen");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const alt = liste.find((d) => d.id === String(id || "").trim());
    if (!alt) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    // 01.10.2026 · Q-B1 ⑥ — UNE FASSUNG N'A QU'UNE SUITE. Le second clic sur
    // « Neue Version » tirait une seconde v2 de la même v1 : la chaîne
    // bifurquait, et `aktuelleVersion` choisissait l'une des deux sans que
    // personne l'ait décidé. La suite qui existe est nommée dans le refus.
    const nachfolger = liste.find((d) => d.vorgaenger === alt.id) || null;
    if (nachfolger) {
      return { refus: refus("schon_nachfolger", { id: alt.id, nachfolger: nachfolger.id, version: nachfolger.version }) };
    }
    const jetzt = new Date().toISOString();
    const r = neueVersion(alt, { id: "dok-" + uid(), jetzt, von, grund, felder, tabellen, zuErgaenzen, freigabeMitnehmen: !dokFreigabeJeFassungAn() && !(lnAuditFixAn() && String(alt.lnProjekt || "").trim()) });   /* M3 AUDIT C17 (clé ln:audit_fix_1208) */   // P76 · QCM K10.16b (AUS : la reprise d'hier)
    if (r.refus) return r; { const m = await lnNummerNachzug(r.dokument, lnNummerHolen); if (m) r.dokument.lnNummer = m.lnNummer; }   // M3 AUDIT C1
    await sSet(DOKUMENTE_KEY, setze(liste, r.dokument), nurDok(r.dokument));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_version", r.dokument, { vorgaenger: alt.id, vorgaengerVersion: alt.version, grund: grund || null });
    await auslagernHinten(() => vorgaengerAuslagern(alt, setze(liste, r.dokument)));   // FIX-VITESSE 1216 (AUS : attendu) · DOK-SCHLANK A : idem, par le MÊME chemin
    return r;
  },

  /** Change l'état. Le refus remonte NOMMÉ jusqu'à l'écran.
   *  Q-B1 — LE RETOUR D'UN ÉTAT EST LA VERSION SUIVANTE. Les transitions vont
   *  dans un seul sens (`DOKUMENT_UEBERGAENGE`, objekt.js : « Le corriger,
   *  c'est produire une version NEUVE reliée ») ; seuls « Entwurf » et « zu
   *  ergänzen » se rendent l'un à l'autre par cette même porte.
   *  @rueckweg versionAnlegen */
  async zustand(id, nach, { grund = "", von = null } = {}) {
    const nein = wache("zustand");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const alt = liste.find((d) => d.id === String(id || "").trim());
    if (!alt) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const r = zustandSetzen(alt, nach, { jetzt: new Date().toISOString(), von, grund });
    if (r.refus) return r;
    await sSet(DOKUMENTE_KEY, setze(liste, r.dokument), nurDok(r.dokument)); if (nach === Z_ARCHIVIERT) await ketteArchivieren(setze(liste, r.dokument), alt, { von, grund });   // P75 · QCM D4 ③ (AUS ln:folge_ln : rien)
    invalidateDokumente();
    if (nach === Z_GESENDET) dokumentSpur("ausgangsdokument_gesendet", r.dokument, { grund: grund || null });
    else if (nach === Z_ABGELEHNT) dokumentSpur("ausgangsdokument_abgelehnt", r.dokument, { grund: grund || null });
    else dokumentSpur("ausgangsdokument_zustand", r.dokument, { von: alt.zustand, nach, grund: grund || null });
    return r;
  },

  /**
   *  01.10.2026 · décision 21-57 n°26 (DROIT) — RETIRER UN LEISTUNGSNACHWEIS DE
   *  LA CIRCULATION, PAR ARCHIVAGE ET JAMAIS PAR EFFACEMENT.
   *
   *  « L'état „archivé“ existe déjà dans le modèle et aucun écran ne le posait :
   *  la règle était juste et rien ne l'appelait. » C'est le déclencheur qui
   *  manquait, et le voici. Trois choses le distinguent de la porte générique
   *  `zustand`, qui pouvait techniquement poser le même état :
   *
   *    ① LE DROIT EST ÉTROIT. `zustand` vit sous « dateien », ouvert à neuf
   *      profils ; celle-ci sous `dokument_archivieren`, où la matrice ne nomme
   *      que la Geschäftsführung et l'Administrator.
   *    ② LE MOTIF EST OBLIGATOIRE, et refusé nommément quand il manque. Il
   *      n'est pas décoratif : c'est ce que le Verlauf gardera quand quelqu'un
   *      demandera, dans six mois, pourquoi cette feuille a quitté la liste.
   *    ③ AUCUNE PORTE D'EFFACEMENT N'EST OUVERTE. La fiche reste au magasin,
   *      entière, avec ses versions et son PDF : elle quitte la Mappe et la
   *      liste courante parce que `ENDZUSTAENDE` contient `archiviert`, et elle
   *      reste retrouvable par son numéro comme par sa chaîne.
   *
   *  Rend `{ refus }` ou `{ dokument }`.
   */
  async archivieren(id, { grund = "", von = null, nurDiese = false } = {}) {
    const nein = wache("archivieren");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    if (!clean(grund)) return { refus: refus("archiv_ohne_grund", { id: String(id || "").trim() }) };
    const liste = await lies();
    const alt = liste.find((d) => d.id === String(id || "").trim());
    if (!alt) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (alt.zustand === Z_ARCHIVIERT) return { refus: refus("schon_archiviert", { id: alt.id }) };
    const person = akteurPerson(von);
    const r = zustandSetzen(alt, Z_ARCHIVIERT, { jetzt: new Date().toISOString(), von: person, grund: clean(grund) });
    if (r.refus) return r;
    await sSet(DOKUMENTE_KEY, setze(liste, r.dokument), nurDok(r.dokument)); if (!nurDiese) await ketteArchivieren(setze(liste, r.dokument), alt, { von: person, grund: clean(grund) });   // P75 · QCM D4 ③ (AUS ln:folge_ln : rien)
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_archiviert", r.dokument, {
      von: alt.zustand, wer: person, grund: clean(grund), version: alt.version,
    });
    return r;
  },

  /**
   *  LE RETOUR SIGNÉ. Une pièce DÉPOSÉE, rapprochée au triplet (document,
   *  semaine, version). Elle ne fait PAS passer l'état à « unterschrieben » :
   *  c'est un humain qui lit la pièce et décide — l'application ne fabrique
   *  jamais une signature.
   */
  async rueckgabe(id, { datei, woche = "", version = null, von = null, [ABSICHT]: absicht = null } = {}) {
    const nein = wache("rueckgabe");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const alt = liste.find((d) => d.id === String(id || "").trim());
    if (!alt) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    if (!datei || !datei.data) return { refus: refus("keine_unterschrift_ohne_rueckgabe") };
    // ------------------------------------------------------------
    //  01.10.2026 · Q-B1 ⑥ — LA MÊME PIÈCE NE SE DÉPOSE PAS DEUX FOIS.
    //
    //  Le second clic déposait l'octet une seconde fois (un orphelin de plus au
    //  magasin d'octets), réécrivait la fiche et ajoutait une ligne au journal :
    //  deux retours pour un papier. L'empreinte des octets est pesée AVANT le
    //  dépôt ; si la fiche porte déjà CETTE pièce pour la même version et la
    //  même semaine, elle est rendue telle quelle (`wiederholung: true`).
    //  Une AUTRE pièce, elle, remplace la précédente, comme avant : c'est ainsi
    //  qu'un scan raté se corrige. Sans empreinte (`null`), rien ne se compare.
    // ------------------------------------------------------------
    const empreinte = await sha256VonDatenUrl(datei.data);
    const vorhanden = alt.rueckgabe;
    if (empreinte && vorhanden && vorhanden.empreinte === empreinte
      && Number(vorhanden.version) === Number(version) && String(vorhanden.woche || "") === String(woche || "")) {
      return { dokument: alt, wiederholung: true };
    }
    const eintrag = { dateiId: absicht ? (absicht.dateiId = absicht.dateiId || "dokr-" + uid()) : "dokr-" + uid(), name: datei.name || "", woche, version, von, empreinte: empreinte || null };   // W2 P07 : une id par geste
    // Le rapprochement est jugé AVANT que l'octet parte au magasin : un
    // fichier déposé sur une version qui ne circule plus resterait orphelin.
    const passt = rapprochungPasst(alt, eintrag);
    if (passt) return { refus: passt };
    await einmalAblegen(absicht, eintrag.dateiId, datei);
    const jetzt = new Date().toISOString();
    const r = rueckgabeAufObjekt(alt, eintrag, { jetzt });
    if (r.refus) return r;
    // La pièce est là : l'état peut maintenant dire « zurück erhalten ».
    const z = zustandSetzen(r.dokument, "zurück erhalten", { jetzt, von, grund: "Rückgabe hinterlegt" });
    const fertig = z.refus ? r.dokument : z.dokument;
    await sSet(DOKUMENTE_KEY, setze(liste, fertig), nurDok(fertig));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_rueckgabe", fertig, { woche: woche || null, version, datei: eintrag.name || null });
    return { dokument: fertig, wiederholung: false, ...(z.refus ? { hinweis: z.refus } : {}) };
  },

  /**
   *  L'EXPORT. Mesure d'abord, écrit ensuite, journalise toujours. Le PDF part
   *  dans le magasin d'octets existant (`file:<id>`) et sa fiche garde le
   *  `dateiId` : la même pièce voyage au Postfach, au Datencenter et à la
   *  cloche sans être rendue deux fois par deux moteurs.
   *  Q-B1 ① — un constat : la pièce tirée est sortie, elle n'a pas de retour.
   *  @feststellung
   */
  async exportieren(id, gabarit, { von = null, pruefungen = null } = {}) {   // CORR-LIB 1 (L4) : même option facultative que `versenden`
    const nein = wache("exportieren");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    //  BUGS-947/S050-6 — UN EXPORT NE REECRIT PAS L'EMPREINTE D'UNE PIECE
    //  DEJA PARTIE. `exportieren` remplaçait `ausgabe` sans regarder l'etat, et
    //  `praesentierteEmpreinte` (l.313) retombe sur `ausgabe.empreinte` quand
    //  il n'y a pas de freigabe : l'empreinte presentee s'ecartait donc du PDF
    //  reellement envoye, sur une piece deja distribuee ou signee. Un export
    //  reste permis — c'est une lecture — mais il ne touche plus l'`ausgabe`
    //  rangee : la feuille partie garde la sienne.
    const tirage = await pdfAblegen(gabarit, dok, { von, pruefungen });
    const { datei, plan } = tirage;
    const schonUnterwegs = istVerteilt(dok)
      || [Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT].includes(dok.zustand);
    const neu = schonUnterwegs ? dok : { ...dok, ausgabe: tirage.ausgabe };
    // 17.10.2026 (BUGS-947 · train 4, D1) — LA FICHE D'UNE PIECE PARTIE NE SE
    // REECRIT PAS : S050-6 gardait deja l'ausgabe, mais la porte reposait la
    // fiche INCHANGEE au magasin (une ecriture pour rien, a chaque export
    // d'une piece distribuee). L'export reste un geste reel et JOURNALISE a
    // chaque tirage (@feststellung, D5 : une seconde remise est une seconde
    // remise) ; seul le magasin ne bouge plus quand rien n'y change.
    if (schonUnterwegs) {
      // rien a ranger : la feuille partie garde sa fiche telle quelle
    } else {
      await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu));
      invalidateDokumente();
    }
    dokumentSpur("ausgangsdokument_exportiert", neu, {
      datei: datei.name, seiten: plan.seiten,
      empreinte: tirage.empreinte || null,
      // Un débordement MESURÉ s'écrit au journal : une feuille partie avec un
      // texte tronqué doit pouvoir se retrouver, et personne ne le verra si
      // seul l'écran l'a dit (n°452).
      ueberlaeufe: plan.ueberlaeufe.length,
      offenePflicht: offenePflicht(neu).length,
      //  BUGS-947/S050-6 — le journal dit que l'ausgabe rangee n'a pas bouge.
      ausgabeUnveraendert: schonUnterwegs || undefined,
    });
    return { dokument: neu, datei, plan, ausgabeUnveraendert: schonUnterwegs };
  },

  /**
   *  30.09.2026 · Wortlaut 248 et 251 — L'ENVOI DANS L'APP : UN ACTE, UN DROIT.
   *
   *  « oui pour tous les profils, continue » (Proprietaire). La porte fait l'acte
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
   *  Q-B1 ① — un constat : la pièce envoyée est sortie, elle n'a pas de retour.
   *  @feststellung
   */
  async versenden(id, gabarit, { empfaenger = [], von = null, sammelverantwortlicher = null, einsaetze = null, profile = null, pruefungen = null } = {}) {   // CORR-LIB 1 (L4) : `pruefungen` facultatif — les coches que l'hôte passe déjà à « PDF ansehen » ; sans lui, rien ne change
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
        || (kandidaten || []).find((k) => gleicherName(k.name, String(gewaehltName || "").trim())) // n°49 : le juge de la maison (fin de fichier)
        || null;
      sammel = treffer
        ? { name: treffer.name, maId: treffer.maId, drole: treffer.drole, grund: treffer.grund }
        : { name: akteurPerson(gewaehltName), maId: null, drole: null, grund: null };
    }

    // ------------------------------------------------------------
    //  01.10.2026 · Q-B1 ⑥ — LE SECOND CLIC NE RESONNE PAS.
    //
    //  Chaque clic tirait un PDF neuf et resonnait chez chacun : la cloche,
    //  d'id stable, était remplacée — donc rallumée, avec un autre `dateiId` —
    //  et la circulation notait un second envoi que personne n'avait voulu.
    //  La porte relit qui CETTE version a déjà atteint, et ne sonne que chez
    //  les autres. La personne oubliée (le cas que ce commentaire nommait plus
    //  haut) reçoit donc sa cloche ; celles qui l'ont déjà ne la reçoivent pas
    //  deux fois. Si tous l'ont déjà, et que le responsable de collecte ne
    //  change pas, rien n'est tiré, rien ne sonne, rien n'est écrit : le
    //  résultat le dit (`wiederholung: true`).
    // ------------------------------------------------------------
    const erreicht = schonErreicht(dok);
    const neueLeute = leute.filter((p) => !erreicht.has(empfaengerAdresse(p)));
    const sammelGleich = sammel === null
      || (dok.sammelverantwortlicher !== null && gleicherName(dok.sammelverantwortlicher.name, sammel.name)); // n°49 (fin de fichier)
    if (!neueLeute.length && sammelGleich) {
      return {
        dokument: dok, gesendet: 0, datei: null, plan: null, wiederholung: true,
        sammelverantwortlicher: dok.sammelverantwortlicher,
      };
    }

    const tirage = await pdfAblegen(gabarit, dok, { von, pruefungen });
    const { datei, plan } = tirage;
    // ------------------------------------------------------------
    //  l-revue-b (11.11.2026) — UN SECOND ENVOI NE REMPLACE PAS LA FEUILLE
    //  DÉJÀ PARTIE. C'est le motif de BUGS-947/S050-6, qui a été corrigé dans
    //  `exportieren` et pas ici : `versenden` remplaçait `ausgabe` sans
    //  regarder l'état. Or ajouter UN destinataire oublié à une pièce déjà
    //  distribuée ou signée est le geste normal de cette porte (Q-B1 ⑥), et il
    //  tirait un PDF neuf — jsPDF date chaque fabrication, donc d'autres
    //  octets et une autre empreinte. `praesentierteEmpreinte` retombe sur
    //  `ausgabe.empreinte` quand il n'y a pas de freigabe : une signature prise
    //  HORS LIGNE sur le terrain revenait alors en réexamen
    //  (« freigabe_geaendert ») parce que le bureau avait ajouté un lecteur,
    //  alors que rien du contenu n'avait changé. §3.3 le dit : « la version est
    //  PARTIE : son contenu est arrêté ici », et une correction fait la version
    //  suivante.
    //  Le destinataire oublié reçoit donc LA MÊME feuille que les autres
    //  (l'`ausgabe` rangée), et non une refabrication. Si son binaire a
    //  disparu, le tirage de secours sert — mieux une feuille qu'un lien mort.
    // ------------------------------------------------------------
    const schonUnterwegs = istVerteilt(dok)
      || [Z_ZURUECK, Z_UNTERSCHRIEBEN, Z_ABGELEHNT].includes(dok.zustand);
    const alteAusgabe = schonUnterwegs && dok.ausgabe && String((dok.ausgabe.dateiId) || "").trim() ? dok.ausgabe : null;
    const dateiId = alteAusgabe ? String(alteAusgabe.dateiId).trim() : tirage.dateiId;
    const jetzt = new Date().toISOString();
    let neu = { ...dok, ...(alteAusgabe ? {} : { ausgabe: tirage.ausgabe }), ...(sammel ? { sammelverantwortlicher: sammel } : {}) };
    const meldungen = appMeldungen(neu, gabarit, neueLeute, { dateiId, von });
    await notificationsRepository.sendeAlle(meldungen);

    const namen = neueLeute.map((x) => x.name).join(", ");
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
      // Les adresses des cloches parties : c'est ce que le clic suivant relit.
      an: meldungen.length ? neueLeute.map(empfaengerAdresse) : [],
    });
    if (!u.refus) neu = u.dokument;
    // §3.3 — la version est PARTIE : son contenu est arrêté ici, sans attendre
    // une signature. Une correction ultérieure fera la version suivante.
    neu = verteiltMarkieren(neu, { am: jetzt, von, dateiId, weg: VERTEIL_WEG.APP,
      empreinte: alteAusgabe ? (alteAusgabe.empreinte || null) : tirage.empreinte });
    await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu));
    invalidateDokumente();
    dokumentSpur("ausgangsdokument_exportiert", neu, {
      datei: datei.name, seiten: plan.seiten, ueberlaeufe: plan.ueberlaeufe.length, offenePflicht: 0,
      empreinte: (alteAusgabe ? alteAusgabe.empreinte : tirage.empreinte) || null,
      //  l-revue-b — comme `exportieren` (S050-6) : le journal dit que l'ausgabe
      //  rangée n'a pas bougé, pour qu'un lecteur ne cherche pas une feuille neuve.
      ausgabeUnveraendert: alteAusgabe ? true : undefined,
    });
    dokumentSpur("ausgangsdokument_gesendet", neu, {
      weg: "app", an: namen, meldungen: meldungen.length, grund,
      sammelverantwortlicher: sammel ? sammel.name : null,
      // Une version partie SANS libération explicite n'est pas refusée (la
      // route du palier 1 reste ouverte), mais elle ne passe pas inaperçue : le
      // journal le dit, et les dimensions le lisent.
      freigegeben: !!freigabeStand(dok),
    });
    return { dokument: neu, gesendet: meldungen.length, datei, plan, sammelverantwortlicher: sammel, wiederholung: false };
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
   *  Q-B1 ① — un constat : la pièce partagée est sortie, elle n'a pas de retour.
   *  @feststellung
   */
  async geteilt(id, { von = null } = {}) {
    const nein = wache("geteilt");
    if (nein) return { refus: refus("keine_berechtigung", { grund: nein }) };
    const liste = await lies();
    const dok = liste.find((d) => d.id === String(id || "").trim());
    if (!dok) return { refus: refus("unbekanntes_dokument", { id: String(id || "").trim() }) };
    const sperre = versandSperre(dok);
    if (sperre) return { refus: refus("pflichtfelder_offen", { felder: sperre.felder }) };
    // 01.10.2026 . décision 21-57 n°28 . LA TRACE DIT CE QU ELLE SAIT, ET PAS
    // PLUS. Le partage laissait déjà sa trace avec la personne et l instant ;
    // ce qui manquait est le DESTINATAIRE, que l app ne connaît pas puisque
    // c est le système d exploitation qui ouvre la fenêtre de partage. Le
    // motif le NOMME donc, au lieu de laisser un lecteur supposer qu une
    // trace de partage désigne quelqu un. Un inconnu ne se montre pas comme
    // un fait.
    const grund = "Über einen externen Kanal geteilt — Empfänger der App nicht bekannt";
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
      await sSet(DOKUMENTE_KEY, setze(liste, neu), nurDok(neu));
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
   *  Q-B1 — LE RETOUR D'UNE SIGNATURE EST LA VERSION SUIVANTE (F4 : « après
   *  signature, on relie une version, on ne réécrit pas »). La signature reste
   *  sur la version qu'elle atteste ; la version neuve repart sans elle.
   *  @rueckweg versionAnlegen
   */
  async unterschreiben(id, gabarit, {
    zone, bild, person = null, kundenName = "", einsaetze = [],
    // 01.10.2026 · concept LN digital §6.2 et §6.3 — les preuves du geste et la
    // révision sur laquelle l'écran travaille.
    ereignisId = "", zeit = "", angaben = null, revision = null,
    // L5, §3.5 — la session du mode client (`kundenModusSitzung`), ou `null`.
    kundenModus = null,
  } = {}) {
    const liste = await liesFuer(id);   // r363.8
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
        return { refus: refus("revision_kollision", { erwartet: Number(erwartet), aktuell: Number(jetztRev.v) }) };
      }
    }
    // §6.2 — L'HEURE DE L'APPAREIL ET L'HEURE DE RÉCEPTION SONT DEUX CHOSES.
    // `zeit` est l'instant du geste, celui où la personne a validé son trait —
    // l'écran le passe. `empfangAm` est l'instant où la PORTE a reçu le geste.
    // Les deux diffèrent d'un réseau, d'une file d'attente, d'un onglet
    // endormi ; les confondre ferait d'une heure de confort une preuve. Aucune
    // des deux n'est présentée comme un horodatage certifié.
    const empfangAm = new Date().toISOString();
    // ------------------------------------------------------------
    //  04.11.2026 · AUD-D08-420 (Business-Audit) — DES SIGNATURES SANS PREUVE.
    //  Mesuré sur Staging : deux signatures LNW sans `ereignisId` ni
    //  `inhaltEmpreinte`, et une signée sept jours AVANT le premier jour du
    //  Leistungszeitraum. Le concept §6.2 : chaque signature garde l'heure de
    //  réception, l'identifiant de l'événement et l'empreinte du contenu
    //  présenté. Trois règles de la porte :
    //   ① sans PDF libéré ni tirage, l'empreinte est celle du CONTENU de la
    //     version (`inhalt-sha256:` + felder/tabellen/zeitraum/version), nommée
    //     comme telle — jamais confondue avec celle d'un PDF ;
    //   ② un appelant sans identifiant d'événement (hors mode client, qui
    //     l'exige lui-même) reçoit un identifiant de la porte (`srv-…`) : la
    //     trace existe, l'idempotence reste celle des appelants qui en passent ;
    //   ③ un Leistungsnachweis ne se signe pas avant le premier jour de sa
    //     prestation (refus « vor_der_leistung »).
    // ------------------------------------------------------------
    const gesteZeit = String(zeit || "").trim() || empfangAm;
    const ab = dok.zeitraum && typeof dok.zeitraum === "object" ? String(dok.zeitraum.von || "").slice(0, 10) : "";
    if (istLeistungsnachweisVorlage(dok.vorlage) && /^\d{4}-\d{2}-\d{2}$/.test(ab) && berlinTag(gesteZeit) && berlinTag(gesteZeit) < ab) {
      return { refus: refus("vor_der_leistung", { ab, am: gesteZeit }) };
    }
    const kennungDerPorte = String(ereignisId || "").trim() || (kundenModus ? "" : "srv-" + String(ereignisKennungNeu()).replace(/^kmo-/, ""));
    let empreinteDesInhalts = praesentierteEmpreinte(dok);
    if (!empreinteDesInhalts) {
      try {
        empreinteDesInhalts = "inhalt-sha256:" + await sha256Hex(new TextEncoder().encode(JSON.stringify([dok.id, dok.version || 1, dok.zeitraum || null, dok.felder || null, dok.tabellen || null])));
      } catch { empreinteDesInhalts = null; }
    }
    // Wortlaut 510 : les zones de ligne du document, avec celles du gabarit.
    const r = unterschreibenAufObjekt(dok, zonenVon(gabarit, dok), {
      zone, person: await mitKonto(person), bild, kundenName, einsaetze,   // T41 : AUS = la même personne
      zeit: gesteZeit,
      ereignisId: kennungDerPorte, empfangAm, angaben, kundenModus,
      // §6.2, nachtrag 3 — l'empreinte du contenu PRÉSENTÉ : celle du PDF
      // libéré, à défaut celle du dernier tirage rangé ; à défaut (AUD-D08-420), celle du contenu.
      inhaltEmpreinte: empreinteDesInhalts,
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
    // ------------------------------------------------------------
    //  l-revue-b (11.11.2026) — LA CLOCHE DU RETOUR NE PART PLUS AVANT QUE LE
    //  SERVEUR PORTE LA SIGNATURE.
    //
    //  CE QUI SE PASSAIT. Sur la DERNIÈRE signature d'un Leistungsnachweis, le
    //  retour au LN-Manager (PDF tiré et déposé, cloches, trace au Verlauf)
    //  partait AVANT l'écriture et AVANT `uebernahmePruefen`. Quand la garde du
    //  compte Mitarbeiter (trg_15) recousait la liste sans la signature —
    //  `dokument_setzen` répond « ok » —, le manager avait déjà reçu
    //  « Unterschrieben von … » et le serveur gardait « gesendet ». L'en-tête du
    //  hotfix r363.1 NOMME ce défaut (unterschriftUebernommen.js) ; il a corrigé
    //  la phrase de l'appareil, pas la cloche.
    //
    //  CE QUI CHANGE, ET CE QUI NE CHANGE PAS. Le retour est PRÉPARÉ ici sans
    //  sonner (`laeuten: false`) ; la fiche part en UNE écriture avec la
    //  signature, comme avant — la garde du compte Mitarbeiter n'accepte le
    //  retour qu'avec elle (mesuré au serveur réel, k4 ① : scindée en deux
    //  écritures, la fiche du retour est recousue et le serveur n'en garde
    //  rien). Les cloches et la trace partent APRÈS `uebernahmePruefen`, comme
    //  la cloche de Wortlaut 526 ② trente lignes plus bas (« après l'écriture :
    //  une cloche ne raconte pas un geste que la fiche ne porte pas »).
    //
    //  CE QUI RESTE IMPARFAIT, ET DIT. Le PDF du retour est tiré et déposé
    //  avant la confirmation : si le serveur ne prend pas la signature, il
    //  reste au magasin sans fiche qui le porte. Il est alors NOMMÉ dans la
    //  trace du refus (`rueckwegDatei`), au lieu de disparaître sans témoin —
    //  on n'efface rien ici (règle : on archive, on ne supprime pas).
    //  La règle « les cloches AVANT la fiche » de `rueckmeldungVorbereiten`
    //  garde son sens : la fiche n'est lue comme « rendu » par personne tant
    //  que la porte n'a pas rendu `rueckmeldung`, et une sonnerie qui échoue
    //  sort en `rueckweg_fehlgeschlagen` — jamais en silence.
    // ------------------------------------------------------------
    let rueckweg = null;   // le retour PRÉPARÉ : ni sonné, ni tracé
    if (r.vollstaendig && istLnwVorlage(fertig.vorlage)) {
      try {
        // l-revue-b (11.11.2026) — LE RETOUR EST LE GESTE DE LA MAISON, PAS
        // DU CLIENT. En mode client, `u.name` est le nom TAPÉ par le client et
        // `u.von` le compte sur l'appareil duquel il a signé. La cloche du
        // manager dit « Unterschrieben von: … » (les signataires, le client
        // compris) PUIS « Zurückgemeldet von … » : y mettre le nom du client
        // attribuait à quelqu'un d'EXTÉRIEUR une action qu'il n'a pas faite.
        // L5, §3.5 : « deux personnes restent distinguées ». Hors mode client,
        // `u.von` est nul et rien ne change : c'est le signataire.
        const z = await rueckmeldungVorbereiten(fertig, gabarit, { von: u.von || u.name, laeuten: false });
        if (z.refus) rueck = { refus: z.refus };
        else if (z.wiederholung) {
          // §3.6 — le retour existe déjà pour cette version et ces preuves : il
          // se retrouve, il ne se refait pas.
          rueck = { dateiId: z.dateiId, gemeldet: 0, an: z.drolen, wiederholung: true };
        } else {
          fertig = z.dokument;
          rueckweg = z;
        }
      } catch (e) {
        //  BUGS-947/S050-8 — LE MOTIF DISAIT LE CONTRAIRE DE CE QUI S'ETAIT
        //  PASSE. Toute panne du chemin de retour (le tirage du PDF, la
        //  cloche) sortait sous « Ohne Unterschrift geht nichts zurueck »,
        //  alors que la signature venait d'etre enregistree : le lecteur
        //  partait chercher une signature qui etait la. Son propre motif.
        rueck = { refus: refus("rueckweg_fehlgeschlagen", {
          grund: (e && e.message) || String(e),
          //  Ce qui EST vrai, dit avec le refus : la signature est rangee.
          unterschrift: "gespeichert",
        }) };
      }
    }
    if (kettenStaende.has(liste)) await schreibeFuer(liste, fertig); else await sSet(DOKUMENTE_KEY, setze(liste, fertig), nurDok(fertig)); { const nein = await uebernahmePruefen({ id: fertig.id, u, person, kundenModus, lies: kettenStaende.has(liste) ? () => liesFuer(fertig.id) : lies, wartet: () => ausstehendeSchreibungen().some((x) => x && typeof x.key === "string" && x.key.endsWith(DOKUMENTE_KEY)), vormerken: () => nachpruefenVormerken({ id: fertig.id, u, person, kundenModus }) }); if (nein) { invalidateDokumente(); dokumentSpur("ausgangsdokument_unterschrift_nicht_uebernommen", fertig, { zone: u.zone, name: u.name, ereignisId: u.ereignisId || null, imAuftragVon: u.von || null, rueckwegDatei: rueckweg ? rueckweg.dateiId : null }); return nein; } }   // K4-SIGNATUR (r363.1) : erst « gespeichert », wenn der Server die Unterschrift trägt — die MA-Wache näht still um (unterschriftUebernommen.js)
    // l-revue-b — LES CLOCHES DU RETOUR, MAINTENANT QUE LE SERVEUR PORTE LA
    // SIGNATURE. §3.6 — « LE RETOUR AUTOMATIQUE DÉCLARE LES OBLIGATIONS PAPIER
    // ENCORE OUVERTES. » Le digital complet le déclenche (c'est bien
    // `vollstaendig`, le total des zones signables), et ce qui reste à signer
    // de la main part AVEC lui : la cloche le dit, la fiche le garde, et
    // personne ne lit « rendu » comme « clos ».
    if (rueckweg) {
      try {
        await notificationsRepository.sendeAlle(rueckweg.meldungen);
        rueck = {
          dateiId: rueckweg.dateiId, gemeldet: rueckweg.meldungen.length, an: rueckweg.drolen,
          wiederholung: false, papierOffen: rueckweg.papierOffen,
        };
        dokumentSpur("ausgangsdokument_zurueck_an_manager", fertig, {
          datei: rueckweg.datei.name, seiten: rueckweg.plan.seiten, ueberlaeufe: rueckweg.plan.ueberlaeufe.length,
          an: rueckweg.drolen.join(", "), meldungen: rueckweg.meldungen.length, wer: u.name, automatisch: true,
          papierOffen: rueckweg.papierOffen === null ? null : rueckweg.papierOffen.join("; "),
        });
      } catch (e) {
        // BUGS-947/S050-8, même motif : la signature EST rangée, c'est le
        // chemin de retour qui a lâché — et la fiche porte déjà le retour, que
        // `anManagerZurueck` retrouvera sans tirer un second PDF (§3.6).
        rueck = { refus: refus("rueckweg_fehlgeschlagen", {
          grund: (e && e.message) || String(e), unterschrift: "gespeichert",
        }) };
      }
    }
    invalidateDokumente();
    // Wortlaut 526 ② — une signature qui ne clôt pas le LN sonne aussi chez
    // le manager (`unterschriftMeldungen`). Après l'écriture : une cloche ne
    // raconte pas un geste que la fiche ne porte pas. Une cloche qui échoue
    // n'efface pas la signature.
    if (!r.vollstaendig && istLnwVorlage(fertig.vorlage)) {
      try {
        const offen = r.stand && Array.isArray(r.stand.zonen)
          ? r.stand.zonen.filter((z) => !z.papier && !z.unterschrift).length : null;
        await notificationsRepository.sendeAlle(unterschriftMeldungen(fertig, gabarit,
          profileMitAnsicht(LN_ANSICHT), { name: u.name, offen }));
      } catch (e) { console.warn("[dokument] Glocke der Unterschrift", e); }
    }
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
      // L5, §3.5 — « deux personnes restent distinguées » : le client sous le
      // nom qu'il a déclaré est l'acteur, le Sakra est nommé à part.
      imAuftragVon: u.von || null,
      modus: u.modus || null,
    }, u.von ? { akteur: u.name, rolle: "Kunde" } : null);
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

// 01.10.2026 · clause 301 — LA GARDE DÉCLARÉE LÀ OÙ LE BALAYAGE LA LIT. La même
// garde que `const wache` plus haut, recopiée À LA LETTRE (domaine et domaines
// particuliers en littéraux, les cinq portes sans domaine nommées) : le
// balayage ne lit qu'un `torWache("…")` littéral posé dans l'appel. Les quinze
// gardes internes RESTENT, en doublon assumé ; le banc
// `dokument.ablage-wache-doublon` compare les deux, porte par porte et profil
// par profil, et rougit dès qu'elles divergent. `verweigert` garde la FORME du
// refus de ce magasin : un objet rendu, jamais une exception.
export const dokumentAblage = seriellesRepository(DOKUMENTE_KEY, _ablageRoh, {
  nurLesen: ["liste", "kette", "aktuell", "fuerBaustelle", "fuerAkte", "revision"],
  wache: torWache("dateien", {
    ohneWache: ["unterschreiben", "anManagerZurueck", "geoeffnet", "heruntergeladen", "korrekturAnfordern", "kontrolleErfassen"],
    // Décision Q-B1, ordre de fusion : `archivieren` a ici le même domaine
    // étroit que dans la garde interne (décision 26). Sans lui, l'export
    // jugeait l'archivage sous « dateien », et les deux gardes divergeaient.
    je: { versenden: "dokument-senden", geteilt: "dokument-senden", archivieren: "dokument_archivieren" }, auch: { nachfuehren: c9Sitzung },
  }),
  verweigert: (grund) => ({ refus: refus("keine_berechtigung", { grund }) }),
});

// ============================================================
//  26.10.2026 · perf WP2 — LE PLAN SE COMPARE AU CATALOGUE LU UNE FOIS.
//  Mesuré au staging (Disposition, 240 s sans un geste) : 104 lectures de
//  `state:dokumente`, 36,5 Mo, dont 100 par `nachfuehren` appelée depuis
//  `planFolgen` — tout le catalogue lu et normalisé PAR brouillon, pour
//  répondre presque toujours « unveraendert ».
//  Le comparatif ci-dessous est celui de `nachfuehren`, à la lettre (le banc
//  `perf-wp2-planfolger-liest-einmal` les confronte) ; il ne décide QUE
//  « rien à écrire ». Tout autre cas repasse par la porte, qui relit, juge,
//  versionne et écrit comme avant. La garde juge AVANT la lecture : refus →
//  `null`, et l'appelant passe par la porte, qui refuse sans lire.
//  Clés `Symbol.for` : hors `Object.keys(dokumentAblage)`, donc hors des
//  bancs qui énumèrent les portes ; `planFolger.js` les retrouve sans import.
// ============================================================
export const NACHFUEHREN_ABGLEICH = Symbol.for("josan.dokumentAblage.nachfuehrenAbgleich");
export const KATALOG_STAND = Symbol.for("josan.dokumentAblage.katalogStand");

/** `{ art: "unveraendert", dokument }` quand `nachfuehren` ne changerait
 *  rien sur `liste` (liste NORMALISÉE, celle de `lies`), sinon `null`. Pur. */
export function nachfuehrenUnveraendert(liste, { vorlage, akte = null, anr = null, baustelle = null, baustellen = [], sids = null, zeitraum = null, felder = null, tabellen = null, zuErgaenzen = null } = {}) {
  if (!vorlage || !Array.isArray(liste)) return null;
  const nummer = String(akte || "").trim();
  const nr = String(anr || "").trim().toLowerCase();
  const kaesten = new Set([baustelle, ...(Array.isArray(baustellen) ? baustellen : [])]
    .map((k) => String(k || "").trim()).filter(Boolean));
  const letzte = ketteMitVordruck(liste, vorlage,
    (d) => (((nummer && d.akte === nummer) || kaesten.has(d.baustelle)) || gleicheSchichten(d.sids, sids, d.zeitraum, zeitraum))   // AUD-D08-407
      && (!nr || String(d.anr || "").trim().toLowerCase() === nr) && zeitraumKetteGleich(d.zeitraum, zeitraum))
    .sort((a, b) => (a.version || 1) - (b.version || 1) || String(a.erstelltAm || "").localeCompare(String(b.erstelltAm || "")))
    .pop() || null;
  if (!letzte || letzte.vorlage !== vorlage) return null;
  zuErgaenzen = quittungenUebernehmen(letzte.zuErgaenzen, zuErgaenzen); ({ felder, zuErgaenzen } = bueroKopfUebernehmen(letzte, { felder, tabellen, zuErgaenzen }));   /* 12.12 (ln:buero_kopf_1212, AUS = les mêmes objets) : la tête du LN Büro (numéro, corrections à la main) passe sur la fassung recomposée */ // W2 · 26.10.2026 : la quittance du LN-Manager passe sur la fassung recomposée (dokument/quittung.js)
  // R35 : même comparatif que la porte et que la signature (fassungInhalt.js#fassungKandidatGleich).
  return fassungKandidatGleich(letzte, { akte: nummer, zeitraum, felder, tabellen, zuErgaenzen }) ? { art: "unveraendert", dokument: letzte } : null;
}

/** Lit le catalogue UNE fois (dans la file de la clé, derrière les écritures
 *  en attente) et rend le comparatif sur ce cliché, ou `null` sans lire
 *  quand la garde de `nachfuehren` refuse :
 *    pruefe(auftrag)   → `{ art: "unveraendert", dokument }` | null
 *    gesehen(dokument) → la fiche que la porte vient d'écrire entre au cliché
 *                        (sous la forme relue : JSON puis `normDokument`). */
async function nachfuehrenAbgleich() {
  if (wache.still("nachfuehren")) return null;   // W4 · 27.10.2026 : jugé sans trace (voir NACHFUEHREN_STILL)
  let liste = await sSeriell(DOKUMENTE_KEY, () => lies());
  return {
    pruefe: (auftrag) => nachfuehrenUnveraendert(liste, auftrag), letzte: (auftrag) => nachfuehrenLetzte(liste, auftrag), // R3.4 · 27.10.2026 : la dernière version de la chaîne, sur le même cliché (planFolger : le plan a-t-il changé depuis ?)
    gesehen: (dok) => {
      const d = dok && dok.id ? normDokument(JSON.parse(JSON.stringify(dok))) : null;
      if (d) liste = setze(liste, d);
    },
  };
}
Object.defineProperty(dokumentAblage, NACHFUEHREN_ABGLEICH, { value: nachfuehrenAbgleich }); /** R3.4 · 27.10.2026 — la chaîne de `nachfuehren`, à la lettre (même filtre, même tri). */ export function nachfuehrenLetzte(liste, { vorlage, akte = null, anr = null, baustelle = null, baustellen = [], sids = null, zeitraum = null } = {}) { /* train-r35 · 28.10.2026 : même filtre que `nachfuehren`, Zeitraum compris (R35, une chaîne par Zeitraum) */ if (!vorlage || !Array.isArray(liste)) return null; const nummer = String(akte || "").trim(), nr = String(anr || "").trim().toLowerCase(), kaesten = new Set([baustelle, ...(Array.isArray(baustellen) ? baustellen : [])].map((k) => String(k || "").trim()).filter(Boolean)); return ketteMitVordruck(liste, vorlage, (d) => (((nummer && d.akte === nummer) || kaesten.has(d.baustelle)) || gleicheSchichten(d.sids, sids, d.zeitraum, zeitraum)) && (!nr || String(d.anr || "").trim().toLowerCase() === nr) && zeitraumKetteGleich(d.zeitraum, zeitraum)).sort((a, b) => (a.version || 1) - (b.version || 1) || String(a.erstelltAm || "").localeCompare(String(b.erstelltAm || ""))).pop() || null; }
// W4 · 27.10.2026 — smoke Staging des 16 rôles : le planFolger tourne pour
// chaque session ; chez un lecteur, chaque brouillon frappait la porte, qui
// refusait ET inscrivait « zugriff_verweigert » au Verlauf (Postfach). Le
// planFolger demande ici, sans trace, si la porte refuserait.
export const NACHFUEHREN_STILL = Symbol.for("josan.dokumentAblage.nachfuehrenStill");
Object.defineProperty(dokumentAblage, NACHFUEHREN_STILL, { value: () => wache.still("nachfuehren") });
// La révision que CETTE page a lue, sans lecture (`revision()` relit) : la
// signature de `planFolger` s'en sert pour savoir si le catalogue a bougé.
Object.defineProperty(dokumentAblage, KATALOG_STAND, { value: () => gelesenVersion(DOKUMENTE_KEY) });

// ============================================================
//  26.10.2026 · W2 P07 — UNE COLLISION REJOUE LE CATALOGUE, PAS LE DÉPÔT.
//
//  `seriellesRepository` rejoue la porte ENTIÈRE sur collision de
//  `state:dokumente` (`sSeriell`, dix essais : un autre onglet, un autre
//  appareil). `papierLnAnlegen` et `rueckgabe` tiraient à chaque essai une
//  id neuve ET redéposaient l'octet (`saveFile`, jusqu'à 3,4 Mo, plus une
//  ligne d'index) AVANT le compare-and-swap du catalogue : neuf reprises,
//  neuf binaires, dont huit orphelins indexés que plus aucune fiche ne cite.
//  Les octets d'un scan ne dépendent pas du catalogue : l'INTENTION
//  (`ABSICHT`) naît une fois par appel, hors de la file de reprise, et porte
//  l'id et le dépôt. La reprise relit le catalogue, rejuge le doublon et
//  le rapprochement, et ne refait que le compare-and-swap. Un dépôt qui a
//  ÉCHOUÉ n'est pas retenu : la reprise suivante le retente. Les PDF tirés
//  (`pdfAblegen`) ne sont PAS concernés : ils dépendent de la fiche relue.
// ============================================================
const ABSICHT = Symbol("dokumentAblage.absicht");
function einmalAblegen(absicht, dateiId, datei) {
  if (!absicht) return saveFile(dateiId, datei);
  if (!absicht.depot) absicht.depot = saveFile(dateiId, datei).catch((e) => { absicht.depot = null; throw e; });
  return absicht.depot;
}
for (const [name, stelle] of [["papierLnAnlegen", 0], ["rueckgabe", 1]]) {
  const tor = dokumentAblage[name];
  dokumentAblage[name] = (...a) => {
    const o = a[stelle];
    if (o !== undefined && (!o || typeof o !== "object")) return tor(...a);
    const b = a.slice();
    b[stelle] = { ...(o || {}), [ABSICHT]: {} };
    return tor(...b);
  };
}

// ============================================================
//  26.10.2026 · W2 P05 — LE COMPTEUR DU MENU NE TIRE PLUS LE CATALOGUE ENTIER.
//
//  Le badge « Postfach » de la coque (App.jsx) lisait `liste()` — toutes les
//  fiches (604, 6 Mo au relevé du 26.10), normalisées — à chaque invalidation
//  de `["dokumente"]`, pour n'en garder qu'un NOMBRE. Ici, le nombre est
//  retenu avec l'EMPREINTE de la ligne lue juste avant (clef, `version`,
//  `updated_at` : `sKopf`, quelques octets). Tant que l'empreinte ne bouge
//  pas, la réponse est ce nombre ; dès qu'elle bouge, le catalogue est relu
//  par la porte habituelle (`lies`) et recompté. L'empreinte est prise AVANT
//  la lecture : une écriture tombée entre les deux change l'empreinte
//  suivante, le nombre retenu ne peut donc qu'être recompté, jamais servi
//  périmé. Rien n'est retenu quand on ne sait pas : démo, poste seul, hôte
//  sans `kopf`, lecture tombée (miroir), saisie de ce poste encore en file.
//  Rendu : un nombre — aucun objet partagé avec l'appelant.
// ============================================================
export const DOKUMENTE_ZAEHLEN = Symbol.for("josan.dokumentAblage.zaehlen");
const zaehlerStaende = new Map();
async function dokumenteZaehlen(name, praedikat, { nurZahl = false } = {}) {   // K3-PERF-LOHN-2 : nurZahl → serverZaehler.js
  if (typeof praedikat !== "function") throw new TypeError("dokumenteZaehlen : prédicat manquant");
  const kopf = await sKopf(DOKUMENTE_KEY);
  const marke = kopf && kopf.da && (kopf.v != null || kopf.am) ? [kopf.key, kopf.v, kopf.am].join("|") : null;
  const alt = zaehlerStaende.get(name);
  if (marke && alt && alt.marke === marke) return alt.n; if (marke && !ausstehendeSchreibungen().some((x) => x.key === kopf.key)) { const s = await serverZaehlen(name, { version: kopf.v, nurZahl }); if (s != null) { zaehlerStaende.set(name, { marke, n: s }); return s; } } // R3.4 · 28.10.2026 (perf boot) : compté au serveur (serverZaehler.js), plus le catalogue entier à chaque démarrage
  const n = (await lies()).filter((d) => praedikat(d)).length;
  if (marke && frischGelesen(DOKUMENTE_KEY) && !ausstehendeSchreibungen().some((x) => x.key === kopf.key)) zaehlerStaende.set(name, { marke, n });
  else zaehlerStaende.delete(name);
  return n;
}
Object.defineProperty(dokumentAblage, DOKUMENTE_ZAEHLEN, { value: dokumenteZaehlen });
// K1-UMZUG-U2 (31.10.2026, fin de fichier : ablage.js est cité par numéro de ligne) — la porte de la ligne de state:dokumente au KERN (schreib_zeile.dokumente, AUS par défaut).
import "./zeilenTuer.js";
// r363.8 · 01.11.2026 (Datenschutz, #20 ; fin de fichier : ablage.js est cité par numéro de ligne) — DIE TÜR EINER
// MA-GESTE OHNE DIE GANZE LISTE.
// Ist die Zeile dem Konto verborgen (Schalter e16_01 EIN, eingeschränkte MA-Sitzung : `sGet` antwortet
// vom Server « keine Zeile », da === false), liest die Tür die Kette ihrer Fiche über die Server-Tür
// (dokumentKetten.js) und schreibt die EINE Fiche über dokument_ma_setzen (CAS auf die mitgelesene
// Version, MA-Wache unverändert). Wer die Zeile sieht (heute jeder ; bei EIN Büro, LN-Manager …) : `lies()`
// und `sSet` wie bisher, byte-gleich. Bänke : src/__tests__/r3638/dokumente-ma-lesen.test.jsx
const kettenStaende = new WeakMap();   // Liste aus der Kette → { version }
const liesFuer = async (id) => {
  const roh = await sGet(DOKUMENTE_KEY, []); const liste = Array.isArray(roh) ? roh.map(normDokument).filter(Boolean) : []; schnappMerken(liste);   // = lies()
  const gv = gelesenVersion(DOKUMENTE_KEY);   // Hotfix 02.11. : ohne vorzeitiges return — die Relektüre der Tür bleibt für den Gate Sweep die einzige, ⑦ DOUBLE CLICK zitiert wieder den Refus der Tür
  const mitKette = !!gv && gv.da === false && !!String(id || "").trim();
  const k = mitKette ? await kettenDerIdsLesen([String(id).trim()]) : null;
  const aus = k ? k.liste.map(normDokument).filter(Boolean) : null;
  for (const l of aus ? [aus] : []) kettenStaende.set(l, { version: k.version });   // ohne « if » : kein bedingter Ausstieg im Leser
  return aus || liste;
  // (lies() ist oben ausgeschrieben : der Gate Sweep erkennt einen lokalen Leser an seiner eigenen Definition)
};
const schreibeFuer = async (liste, dok) => {   // nur für eine Liste aus der Kette (kettenStaende) ; sonst schreibt die Tür wie bisher
  const stand = kettenStaende.get(liste);
  let r = await dokumentMaSetzen(dok, stand.version);
  if (r && !r.ok && r.grund === "kollision") {
    // Jemand schrieb dazwischen : die Fiche frisch lesen ; unverändert → auf die neue Version, sonst Kollision.
    const k = await kettenDerIdsLesen([dok.id]);
    const vorher = liste.find((d) => d.id === dok.id);
    const jetzt = k && k.liste.map(normDokument).find((d) => d && d.id === dok.id);
    if (k && vorher && jetzt && JSON.stringify(jetzt) === JSON.stringify(vorher)) r = await dokumentMaSetzen(dok, k.version);
  }
  if (!r || !r.ok) { const e = new Error("Kollision: " + DOKUMENTE_KEY + " (" + String((r && r.grund) || "ohne_antwort") + ")"); e.kollision = r && r.grund === "kollision"; throw e; }
  stand.version = r.version;
  return r;
};

// ============================================================
//  l-revue-b (11.11.2026) — notes et code neuf REPLIÉS EN FIN DE FICHIER (règle de forme
//  s-lib37 : les lignes de la base gardent leur numéro, cités par le Gate Sweep).
// ============================================================

// rueckmeldungVorbereiten — n°50 :
// ------------------------------------------------------------
//  l-revue-b (11.11.2026) · n°50, décision d'A.chef-lib du 11.11 — LE RETOUR
//  GARDE L'ATTRIBUTION DU PREMIER RETOUR.
//
//  §3.6 : « une ligne signée après le gel met le dossier à jour ». Le
//  garde-fou du haut ne retient que « même version ET même compte de
//  signatures » : une signature de ligne arrivée APRÈS le retour le laisse
//  donc repasser ici — c'est voulu, les obligations papier et les preuves
//  se remesurent. Mais la fiche réécrivait aussi `von`, et ce `von` est
//  alors le SALARIÉ de la ligne (`u.von || u.name`, l.2304) : le dossier
//  nommait comme « Zurückgemeldet von » quelqu'un qui n'a pas rendu le
//  document — il a signé sa ligne.
//
//  Rendre, c'est UN acte, avec son auteur et son heure : les deux restent
//  ceux du premier retour de CETTE version. Ce qui se met à jour, c'est le
//  dossier — le tirage, le compte de preuves, les obligations papier, et
//  l'empreinte. Une version neuve repart sans retour du tout
//  (`neueVersion`, objekt.js), donc l'attribution ne traverse pas les
//  versions : elle ne vaut que tant que la pièce est la même.
// ------------------------------------------------------------
function rueckmeldungUrheber(alt, d, von) {
  const erstes = alt && Number(alt.version) === d.version && clean(alt.von) ? alt : null;
  return { am: erstes ? erstes.am : new Date().toISOString(), von: erstes ? erstes.von : akteurPerson(von) };
}

// korrigieren —
//  A.chef-lib, 11.11.2026 — l'élargissement de n°39 vit sous l'interrupteur
//  commun `schon_unterwegs_streng`, ÉTEINT par défaut : éteint, le critère
//  est celui d'avant (la seule marque de distribution) ; allumé, c'est la
//  question à un corps (`istUnterwegs`). La correction n'est refusée dans
//  aucun des deux cas — elle fait la version suivante.

// sammelverantwortlicher, choix du candidat — n°49 :
// ------------------------------------------------------------
//  l-revue-b (11.11.2026) · n°49 — TROIS LECTURES D'UN NOM DANS UNE
//  SEULE PORTE, et le juge de la maison n'en était aucune.
//
//  La porte VÉRIFIE le droit avec `gleicherName` (n°321/n°322 :
//  `namensSchluessel` = casse pliée ET espaces pliés) — puis elle
//  RETROUVAIT le candidat avec `===`, puis avec un `toLowerCase()` qui
//  ne plie PAS les espaces. Un nom du plan écrit « Anna  Muster » (deux
//  espaces — ça arrive, c'est tapé à la main) passait donc le droit et
//  ratait le candidat : la personne était rangée SANS son `maId`, sans
//  son `drole` et SANS SON MOTIF (`grund: null` au lieu de
//  `"schicht"`). Un refus nomme toujours son motif ; une attribution
//  aussi — c'est ce motif que l'écran et le journal montrent.
//
//  L'exactitude garde la priorité (deux candidats peuvent ne différer
//  que par leurs espaces) ; en second rang, le juge de la maison, et
//  lui seul. L'ancien `toLowerCase()` est inclus dedans.
// ------------------------------------------------------------

// sammelverantwortlicher, même personne —
//  l-revue-b (11.11.2026) · n°49 — et la MÊME personne, écrite autrement,
//  n'est pas un changement de responsable. `===` ici faisait retomber le
//  second clic dans le chemin d'envoi : un PDF tiré pour rien et une
//  ligne « gesendet » au journal de circulation avec ZÉRO cloche — un
//  envoi que personne n'avait voulu, exactement ce que Q-B1 ⑥ a fermé.
//  Le juge d'un nom est `gleicherName`, ici comme à la porte du droit.

// Import placé ici : les imports ESM sont remontés, leur place dans le fichier ne change rien.
import { strengAktiv } from "./schonUnterwegsStreng.js";
// Import placé ici, comme son frère : P52(2) = A18, la demande « feld » sous « dateien » (exemption nommée).
import { bueroKopfUebernehmen, bueroKopfAmDokument } from "./lnBueroKopf1212.js"; /* 12.12 (ln:buero_kopf_1212, AUS) */ import { feldRechtAktiv, istEmpfaengerDesDokuments } from "./korrekturFeldRecht.js"; import { lnNummerNachzug } from "./lnNummerNachzug.js"; import { lnAuditFixAn } from "../../modules/ln/auditFix1208.js";   // M3 AUDIT C17   // M3 AUDIT C1 (08.12) : le numéro d'un LN Büro né sans lui
