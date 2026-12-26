/* eslint-disable react-hooks/set-state-in-effect -- search selection follows the asynchronously filtered list */
// ============================================================
//  BaustellenPostfach — dossier complet d'UNE Baustelle (P6, bonus retenu
//  Wortlaut §30/§96 : « Baustellen-Postfach — tout le dossier d'un chantier
//  (LN, Belege, photos, Ereignisse) au même endroit »). Regroupe AU MÊME
//  ENDROIT : LN, Rechnung, Tankbelege + consommation carburant, matériel,
//  photos, Ereignisse et communication (annonces + contacts de l'équipe).
//
//  LECTURE SEULE (§3.3) — réutilise les données déjà en place (ln, kraftstoff,
//  material, notation, anschläge). Accessible depuis le Baustellenkasten (modal)
//  et comme vue autonome avec sélecteur de chantier pour les profils habilités.
// ============================================================
import { QUELLE } from "../../../lib/planUngelesen.js"; import { LeereListeOderFehler } from "../../gemeinsam/LeereListeOderFehler.jsx"; import { useEffect, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import "../postfachBreite.css";   /* HOTFIX 17.11 : toute la largeur, pas de boîte de 560 px (retour au style prévu) */
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import FilterSuche from "../../suche/FilterSuche.jsx";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import DokumentWaehler from "../../datencenter/components/DokumentWaehler.jsx";
import { tt, activeLocale } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js"; import { POSTFACH_ZIEL, postfachZielNehmen } from "../postfachZiel.js"; import { postfachGesehen } from "../../notifications/erledigtSieben1223.js"; import { lnPapierMehrfachGilt, lnPapierMehrfachAblegen, lnPapierMehrfachText, lnPapierStandardZeitraum } from "../../../lib/lnPapierMehrfach.js"; import { zielBefund as zielBefundP3 } from "../logic.js";   // HOTFIX LN-PAPIER phase 3 (13.11, AN) : plusieurs LN papier par Baustelle, chacun avec sa période
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { DAYS_S, dateLabel, dayDate, isoDay, heuteIso } from "../../../lib/dates.js"; import { LnPostfachPanel } from "../../zwillingRegler/verhalten/LnZwilling.jsx";   /* Z1 F5b (13.12) : LN erwartet, Zeitpunkt zum Nachfassen, clé zwilling:modul_verhalten_1213 (AUS : rien) */
import { clean, uid, euro } from "../../../lib/format.js"; import { betragFormat, postfachBetraegeSichtbar } from "../postfachGeld.js"; import { fixGros2An } from "../../../lib/fixGros2.js"; import { oderLuecke } from "../../../lib/planUngelesen.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";   // M3 fix-gros2 (08.12)   // décision Proprietaire 10.11 (écrans M6) : les montants aux profils argent seulement
import { weekEinsaetze } from "../../../lib/woche.js";
import { maByName } from "../../../lib/lohn.js";
import { getFile, prepFile, saveFile } from "../../../lib/files.js"; import { dateiFuerAnsicht } from "../../../lib/dateiGemerkt.js";
import { sGet } from "../../../lib/storage.js";
import { herkunftFuerRechnung } from "../../../lib/herkunft.js";
import { doppelteZuordnung, doppeltMitFuer, manuelleRechnungenFuer } from "../../../lib/geld.js";
import { DROLE_LABEL, schreibRechteAktuell, darfSchreiben } from "../../../lib/roles.js"; import { schalterAn } from "../../../data/backendFlag.js"; import { lnPostfachDatei, lnPapierErhaltenDarf, lnPapierOhnePlantagGilt, lnPapierOhnePlantagAblegen, LN_PAPIER_OHNE_PLANTAG, LN_PAPIER_SCHON_ERFASST } from "../../../lib/lnPapier.js"; import { useSchreibWache } from "../../verwaltung/components/schreibWache.js"; import { darfDoppelbelegFreigeben } from "../../kraftstoff/logic.js";
import ContactActions from "../../../components/ContactActions.jsx"; import LohnSperrenBaustelle from "../../lohn/components/LohnSperrenBaustelle.jsx";   // QCM C10 (30.10.2026) : Lohnsperren je Baustelle, ohne Beträge
import LnDateiVorschau from "../../ln/components/LnDrehAnsicht.jsx";   // HF22 : outil « LN drehen » (clé ln:drehen)
import { NOTATION_KEY } from "../../notation/repository.js"; import { NK_QK } from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js";   // EXT-04 · PF2
import { stellungnahmenFuerBaustelle } from "../../notation/logic.js";
import { ANSCHLAEGE_KEY, ANSCHLAEGE_QK } from "../../anschlaege/repository.js";
// Bloc 8 — les messages du canal Sakra rattaches a cette Baustelle.
import { SAKRA_KANAL_KEY, KANAL_QK } from "../../ln/kanalRepository.js";
import { berichteFuerBaustelle } from "../../ln/kanal.js";
import { anschlaegeFuerBaustelle, leserTokens } from "../../anschlaege/logic.js";   // M3 fix-gros2 BLOQUANT 1 (08.12) : la règle du Brett (Zielgruppe) + le chantier
import { lnManagementRepository } from "../../ln/managementRepository.js";
// 30.09.2026 · Wortlaut 266 (L3) — « qui sera naturellement lier au baustelle
// postfach » : la section « Leistungsnachweise » de ce chantier lit LA MÊME
// lecture que le Leistungsnachweis-Postfach, restreinte au Kasten ouvert.
// Aucun état à elle, aucune file parallèle, aucune seconde Zuordnung.
import LnPostfach from "../../ln/components/LnPostfach.jsx";
// Wortlaut 36 (Bloc 4.6) : l'OSMOSE — les nouveaux modules rejoignent le
// dossier du chantier sans double saisie.
import { klaerungRepository, KLAERUNG_QK } from "../../ln/klaerung.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js"; import { belegungAm } from "../../unterkunft/logic.js";
import { fahrgemeinschaftRepository, FAHRG_QK } from "../../fahrgemeinschaft/repository.js";
import { rechnungRepository } from "../../ln/rechnungRepository.js"; import { postfachAufhebenArgs, RECHNUNG_AUFHEBEN_NR_SCHALTER } from "../postfachRechnungAufheben.js";   // M10-L 06.12 (B2 T1), clé ln:rechnung_aufheben_nr_1206
import { ausgangNummern } from "../../ln/rechnung.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { usePostfachSidecars } from "../hooks.js";
import { dateienRepository, FOTOS_QK } from "../repository.js";
import {
  postfachBaustellen, baustelleAusKey, postfachLn, postfachKraftstoff,
  postfachMaterial, postfachEreignisse, postfachTeam, postfachNks, gleicherTagZiele, GLEICHER_TAG_HINWEIS, fotoKorbVon, fotoKorbMischen, ablageZiele, ZEITRAUM_FEHLT, dateiLaden, lnPlanMarkeSetzen, planSchreiben, lnZieleTeilen, lnZielKey, hinzufuegenSatz, fotoBeiSichtLaden, fotoOeffnen,   // EXT-26 · Inhaber-Entscheid (a)
} from "../logic.js";
import { useMaterial } from "../../material/hooks.js";
// PHASE C · 29.09.2026 (clause 219) — la porte des quatre écrans. Le module
// ne contient AUCUN JSX : l'hôte est monté une fois par App.jsx, et ce
// fichier ne fait que demander.
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
// 04.09.2026 (14 h 30) — les props qui rendent un conteneur ouvrable au clic ET
// au clavier sont écrites UNE fois (koordination/logic.js) : une seconde copie
// aurait divergé au premier correctif.
import { klickbar } from "../../koordination/logic.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { offeneRueckgaben, normName as matNormName } from "../../material/logic.js";
// 11.09.2026 · ORDRE DE PROPRIETAIRE — « le Baustellen-Postfach doit pouvoir être
// téléchargeable ». Le bouton vit dans le module Dokumentation, avec celui du
// Fahrzeugpostfach : un seul comportement, un seul journal.
import { PostfachDownload } from "../../dokumentation/components/DokumentationBereich.jsx";
import { stilEinsetzen as postfachTelefonStil, schirmMarkieren as postfachSchirmMarkieren } from "../postfachTelefon.js";   // H-CSS-POSTFACH (12.11) : densité téléphone, posée une fois dans <head>, retirée du cadre au démontage
// 11.09.2026, seconde reprise — LA DATE D'UNE PIÈCE NE S'INVENTE PAS ICI.
// `datumVon` est la règle de la maison pour « le premier champ de date
// renseigné d'un enregistrement » (dokumentation/logic.js) : ts, datum, am,
// erstelltAm, createdAt, eingereichtAm, … Le module Dokumentation est déjà
// dans le graphe de ce fichier (le bouton juste au-dessus en vient) ; on lui
// emprunte sa règle plutôt que d'en écrire une seconde, qui divergerait.
import { datumVon } from "../../dokumentation/logic.js"; import { dialogA11y } from "../../../lib/dialogFokus.js"; import { anzeigeTag } from "../../../lib/dates.js";   // n°211
import { postfachGeordnet, postfachNachbarn, postfachStartKey } from "../postfachOrdnung.js"; /* K1-AUSGABE-RUECKGABE (31.10.2026) : Baustelle → KW */ import { rechtOderStandard } from "../../../lib/rechteSpeicher.js"; import { dokumenteListeAbfrage } from "../../../lib/dokument/listenLeser.js";   // W4 · 27.10.2026 : `sonder.postfach_*` (role_permissions)

// Profils autorisés à AJOUTER une pièce depuis le Postfach (Wortlaut 18.07).
// master = Administrator (« Dieu de l'app »), chefin = GF, teamleiter = coordination.
const DARF_LN   = ["master", "chefin", "teamleiter", "lnb"];
const DARF_RECH = ["master", "chefin", "teamleiter", "lnb"];
const DARF_TANK = ["master", "chefin", "teamleiter", "kraftstoff", "lnb"];
// n°250 — la photo du chantier. Le propriétaire n'est PAS choisi ici : le
// Datencenter le déclare déjà en toutes lettres pour cette catégorie
// (`{ id: "foto", label: "Baustellen-Fotos", rollen: ["einsatzleiter"] }`), et
// le seed du module attribue le suivi à « Einsatzleitung ». On ajoute
// seulement les trois profils universels, comme chaque liste ci-dessus.
const DARF_FOTO = ["master", "chefin", "teamleiter", "einsatzleiter"];

/** 24.12., ordre du Chef (« remets les écrans ») : chaque section est ouverte au téléphone comme au bureau. */
function Sec({ ic, t, sub, chip, children }) {
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone(ic)}</span><span className="sec-t">{tt(t)}</span>
        {chip != null && <span className="sec-act">{chip}</span>}</div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>);
}
const eur = (v) => (v == null || v === "") ? "—" : (Math.round(+v * 100) / 100).toLocaleString(activeLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

// ------------------------------------------------------------
//  11.09.2026 · ORDRE DE PROPRIETAIRE — LES PIÈCES DU DOSSIER, RASSEMBLÉES.
//
//  Elles sont déjà toutes à l'écran, chacune dans son volet ; il manquait
//  seulement la LISTE. Un Tankbeleg peut porter plusieurs pièces (`dateien`,
//  n°51 : « un Beleg, plusieurs pièces, UN SEUL montant ») — chacune entre
//  dans l'archive, et l'inventaire dit de quel Beleg elle vient.
//
//  ------------------------------------------------------------
//  11.09.2026, SECONDE REPRISE — LA DATE DU TANKBELEG CHERCHAIT UN CHAMP QUI
//  N'EXISTE PAS.
//
//  Première reprise (le matin même) : l'écran lisait `b.ts` sur la ligne
//  rendue par `postfachKraftstoff` (dateien/logic.js l.244), qui ne rend pas
//  de `ts` du tout — d'où « — » dans la colonne Datum de l'inventaire. Le
//  correctif est allé chercher l'horodatage à SA source, le magasin du
//  carburant (`fuelreq.belege`) — et il y a lu `x.ts`, c'est-à-dire le MÊME
//  champ absent, un cran plus loin. Un Beleg porte `createdAt`
//  (kraftstoff/repository.js : `belegEinreichen` l.616, `belegFreigeben`
//  l.929, `tankbelegDirektAnlegen` l.722), jamais `ts` ; les `ts` de ce
//  magasin appartiennent aux REVISIONS et aux Zuordnungen, pas à la pièce.
//  Mesuré à l'écran le 11.09 à 17 h 36 (recette rz-dok-lnb-postfach, staging) :
//  l'inventaire du Postfach VT2609-B01 Frankfurt affichait encore
//  « … Tankbeleg — M03 Camille Perrin 300,00 € ».
//
//  La règle ne se réécrit pas ici : `datumVon` (dokumentation/logic.js) est
//  déjà l'autorité de la maison pour « le premier champ de date renseigné
//  d'un enregistrement », dans l'ordre ts · datum · am · erstelltAm ·
//  createdAt · … · von. Elle couvre donc le Beleg d'une Anfrage (createdAt)
//  comme celui déposé au Postfach (von), et le jour où une pièce gagnera un
//  vrai `ts`, elle le prendra sans qu'on y revienne.
//
//  FONCTION PURE, HORS DU COMPOSANT : le dossier du chantier n'a pas de
//  rendu mesurable en banc (react-query, sidecars, binaires). Sortie d'ici,
//  la liste se prouve au banc sans navigateur — c'est ce qui manquait pour
//  que le défaut ne revienne pas une troisième fois.
// ------------------------------------------------------------
// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 S100-6 — UN MONTANT ALLEMAND MAL LU, ET AUCUN
//  CONTROLE DERRIERE.
//
//  La ligne d'avant lisait le montant du Tankbeleg ainsi :
//
//      parseFloat(String(betrag).replace(",", "."))
//
//  Mesure : « 1.234,56 » devient « 1.234.56 », que `parseFloat` tronque a
//  1.234 — mille deux cent trente-quatre euros entres comme un euro vingt-
//  trois. Et « abc » rend NaN. Dans les DEUX cas le resultat partait au
//  magasin sans aucun controle : le chantier payait un centieme de son
//  plein, ou portait un montant qui n'est pas un nombre.
//
//  CE CHAMP EST ALLEMAND (son placeholder est « 0,00 ») : le point y groupe
//  les milliers, la virgule separe les decimales. On ne devine donc rien, on
//  applique cette ecriture — avec une seule prudence, pour le doigt qui tape
//  « 12.50 » sur un pave numerique : un point SEUL suivi d'autre chose que
//  trois chiffres est lu comme une virgule, parce qu'aucun groupe de
//  milliers ne s'ecrit ainsi.
//
//  Rend `null` quand le champ est vide (c'est permis : le Beleg peut arriver
//  sans montant) et `NaN` quand le texte n'est pas un nombre — l'appelant
//  distingue les deux et REFUSE d'ecrire dans le second cas.
//
//  FONCTION PURE, HORS DU COMPOSANT, pour la meme raison que sa voisine
//  ci-dessous : le dossier du chantier n'a pas de rendu mesurable en banc.
// ------------------------------------------------------------
// eslint-disable-next-line react-refresh/only-export-components -- meme raison que `postfachStueckeBauen` juste dessous : le banc doit pouvoir mesurer cette lecture de montant sans rendre l'ecran du dossier.
export function betragAus(roh) {
  // `clean` rogne les bords et replie les blancs internes en UN seul : un
  // blanc qui reste est donc un vrai blanc au milieu des chiffres, et il
  // n'est PAS avale. « 12 34 » serait sinon lu 1234 en silence, ce qui est
  // exactement le genre de lecture muette que ce defaut sanctionne.
  const s = clean(roh).replace(/€/g, "").trim();
  if (!s) return null;                       // champ vide : montant non donne
  if (!/^[\d.,]+$/.test(s)) return NaN;     // du texte : ce n'est pas un montant · REV-DATEIEN 5 (D6 TRANCHÉ) : un signe moins non plus — un Tankbeleg ne se paie pas en négatif
  let norm;
  if (s.includes(",")) {
    // La virgule tranche : elle est la decimale, les points groupent.
    norm = s.replace(/\./g, "").replace(",", ".");
    if (norm.includes(",") || !/^-?(\d*|\d{1,3}(\.\d{3})+),\d{0,2}$/.test(s)) return NaN;      // REV-DATEIEN 5 : plus de deux chiffres après la virgule (« 1,234 ») ne se devine pas non plus · deux virgules : illisible · MOD-DATEIEN 2 : un point APRES la virgule ou hors groupe de trois (« 1,234.56 », « 1.23,45 ») n'est pas une ecriture allemande — il ne se devine pas
  } else {
    const stuecke = s.split(".");
    norm = stuecke.length === 1 ? s
      // « 1.234 » / « 1.234.567 » : des groupes de milliers.
      : /^\d{1,3}$/.test(stuecke[0]) && stuecke.slice(1).every((g) => /^\d{3}$/.test(g)) ? stuecke.join("")   // REV-DATEIEN 5 : « 1234.567 » n'est pas un groupe de milliers
      // « 12.50 » : un point seul, pas un groupe de milliers — une decimale.
      : stuecke.length === 2 && /^\d{0,2}$/.test(stuecke[1]) ? stuecke.join(".")   // REV-DATEIEN 5 : un point décimal porte des CENTIMES (deux chiffres au plus)
      : NaN;
    if (Number.isNaN(norm)) return NaN;
  }
  const n = Number(norm);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
}

// eslint-disable-next-line react-refresh/only-export-components -- le banc doit pouvoir appeler cette liste sans rendre l'écran du dossier (react-query, sidecars, binaires) ; c'est la condition pour que la colonne Datum se prouve hors navigateur.
export function postfachStueckeBauen({ ln = null, kraftstoff = null, fuelreq = null, fotos = [], betrag = eur } = {}) {   // écrans M6 : `betrag` = le formateur du profil
  const out = [];
  for (const t of ((ln && ln.tage) || [])) {
    if (!t || !t.lnDatei) continue;
    out.push({ dateiId: t.lnDatei, datei: t.lnName || `LN-${isoDay(t.dd) || t.d}.pdf`,
      art: tt("Leistungsnachweis"), datum: t.dd ? isoDay(t.dd) : null,
      wer: t.lnHerkunft || "", notiz: [t.anr ? "ANR " + t.anr : "", t.uhrzeit].filter(Boolean).join(" · ") });
  }
  // Le Beleg entier, pas un seul de ses champs : `datumVon` choisit lui-même
  // lequel de ses horodatages fait foi.
  const belegVon = new Map(((fuelreq && fuelreq.belege) || [])
    .filter((x) => x && x.id).map((x) => [x.id, x]));
  for (const b of ((kraftstoff && kraftstoff.belege) || []))
    for (const [i, id] of ((b && b.dateien) || []).entries())
      out.push({ dateiId: id, datei: "", art: tt("Tankbeleg"),
        datum: datumVon(belegVon.get(b.belegId)) || null,
        wer: b.maName || "", notiz: [betrag(b.belegBetrag), b.note, (b.dateien || []).length > 1
          ? `${tt("Teil")} ${i + 1}/${b.dateien.length}` : ""].filter(Boolean).join(" · ") });
  for (const f of (fotos || []))
    if (f) out.push({ dateiId: f.fileId, datei: f.name || "Foto.jpg", art: tt("Baustellen-Foto"),
      datum: f.ts || null, wer: f.von || f.wer || "", notiz: f.note || "" });   // MOD-DATEIEN 1 : `fotoHinzufuegen` écrit l'auteur dans `von` — `wer` n'existe sur aucune photo du magasin
  return out;
}

// Vignette d'une photo — charge le binaire à la demande (data-URL).
function FotoThumb({ fileId, name, note, onOpen, onFehler }) {
  const [datei, setDatei] = useState(null);
  const [mini, setMini] = useState(false);
  const knopf = useRef(null);
  // REV 14 : la lecture part à l'entrée en vue (corbeille repliée, bas du dossier : rien n'est lu) ; REV 3 gardé (jamais de promesse sans `catch`)
  useEffect(() => fotoBeiSichtLaden(knopf.current, fileId, dateiFuerAnsicht, setDatei), [fileId]);   // 18.11 lenteur : la vignette lit par la mémoire (perf:datei_ansicht_merken, AUS = lecture du magasin telle quelle) ; « öffnen » relit le magasin
  const oeffnen = async () => {
    const r = await fotoOeffnen(datei, fileId, getFile, typeof navigator === "undefined" ? true : navigator.onLine);
    if (!r.datei) return onFehler && onFehler(r.fehler);
    if (!datei) setDatei(r.datei);
    onOpen && onOpen(r.datei);
  };
  return (
    // 04.09 (ronde responsive) — la vignette avait sa taille écrite en px DANS
    // le JSX (120×84, trois `maxWidth:120`). Sur un téléphone de 390 px, deux
    // vignettes + les gouttières dépassaient la carte. La taille vit désormais
    // dans `.pf-foto` (classe de la maison, deux vignettes par ligne sous
    // 390 px) et le JSX ne compte plus de pixels.
    <button ref={knopf} className="pf-foto klickbar" title={name} onClick={oeffnen}>
      <span>
        {datei && datei.data && !mini
          ? <img src={datei.data} alt={name} onLoad={(e) => setMini(e.currentTarget.naturalWidth <= 2 && e.currentTarget.naturalHeight <= 2)} />
          : <span className="pf-foto-platzhalter">📷<small>{tt("Vorschau")}</small></span>}
      </span>
      <span className="fns pf-foto-n">{name}</span>
      {/* 04.09.2026, audit des cadres : on tronque, donc on donne le texte
          entier au survol — le modèle de la maison est DateiVorschau.jsx:51. */}
      {note && <span className="fns pf-foto-n" title={note}>{note}</span>}
    </button>);
}

// Les trois teintes d'un événement. Jetons de statut, définis dans les DEUX thèmes :
// la palette `C` est claire et n'en a pas de variante sombre (voir le RAPPORT du lot).
const EREIGNIS_V = { ok: "var(--st-ok)", warn: "var(--st-warn)", info: "var(--st-neutral)" };

// ============================================================
//  Panneau « Dokument hinzufügen » — Wortlaut 18.07 : « dans le baustelle
//  postfack on doit pouvoir ajouter les leistungsnachweis, les rechnung, ou
//  les tankbeleg le tout en parametrant le einsatzzeitraum ». Point d'entrée
//  unifié : la Baustelle courante (kasten) est pré-remplie, l'Einsatzzeitraum
//  (von→bis en jours actifs) se paramètre, et chaque ajout réutilise le VRAI
//  moteur de Zuordnung (LN-Management, Rechnung, Tankbeleg) — l'app reste la
//  source unique (haken LN/RE posés, Beleg zugeordnet, tout compte).
// ============================================================
// M3 fix-gros2 n°22 : la signature d'un fichier choisi (un nouvel essai rechoisit souvent le MÊME fichier, objet neuf).
const dateiSig = (f) => (f ? [f.name, f.size, f.lastModified].join("|") : "");
function AktionenPanel({ kasten, week, weeks, akteur, drole, rechnreg, updateWeek, setLnState, toast, onDone, artWahl = null, onArt = null }) { const eurG = betragFormat(drole, eur);   // écrans M6
  const qc = useQueryClient();
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — la clef du lot de dépôt, frappée
  // au premier clic et gardée tant que le dépôt n'a pas abouti (voir `addLn`).
  const lnRufRef = useRef(null);
  const fix = fixGros2An();   // M3 fix-gros2 (08.12) : read_from["doku:fix_gros2_1208"] — AUS = l'écran d'avant
  const abgelegtRef = useRef({ ln: null, tank: null });   // M3 fix-gros2 n°22 : le binaire DÉJÀ rangé pour la clef d'envoi en cours (même fichier, même lot)
  const lnFile = useRef(null);
  const tbFile = useRef(null);
  const fotoFile = useRef(null);
  const canLn = rechtOderStandard("sonder.postfach_ln", drole, DARF_LN);
  const canRech = rechtOderStandard("sonder.postfach_rechnung", drole, DARF_RECH);
  const canTank = rechtOderStandard("sonder.postfach_tankbeleg", drole, DARF_TANK);
  const canFoto = rechtOderStandard("sonder.postfach_foto", drole, DARF_FOTO);
  const tage = (kasten && kasten.tage) || [];
  const ersterTag = tage[0] != null ? tage[0] : 0;
  const letzterTag = tage.length ? tage[tage.length - 1] : 6;
  // n°251 — `toISOString()` bascule en UTC : une Date LOCALE à minuit (UTC+2 en
  // été) retombe sur la VEILLE. Mesuré à l'écran sur T11-BAU-NACHTRAG, dont le
  // seul Einsatztag est Mi 05.08.26 : le Zeitraum pré-rempli affichait
  // 04.08 → 04.08 et le panneau annonçait « 🎯 0 Baustelle ». Le dossier ouvert
  // ne se visait donc PAS lui-même, et un LN/Rechnung/Tankbeleg déposé sans
  // corriger les dates à la main ne se rattachait à rien. `isoDay` formate en
  // LOCAL — c'est la règle écrite par l'audit du 23.07 (ln/hooks.js l. 283).
  const isoOf = (d) => isoDay(dayDate(week.monday, d));

  const [typ, setTypRoh] = useState(() => { const m = artWahl, erlaubt = { ln: canLn, rechnung: canRech, tankbeleg: canTank, foto: canFoto }; return m && kasten && m.titel === kasten.title && erlaubt[m.typ] ? m.typ : canLn ? "ln" : canRech ? "rechnung" : canTank ? "tankbeleg" : "foto"; }); const setTyp = (v) => { setTypRoh(v); if (onArt) onArt({ titel: kasten && kasten.title, typ: v }); };   // 25.12.2026 (Chef) : eine andere Woche DERSELBEN Baustelle behält die Art (Rechnung, Tankbeleg, Foto) ; die Eingaben beginnen neu
  // Wortlaut 24.07 (21) : garnir la box DEPUIS le Datencenter, sans re-téléverser.
  const [dcOffen, setDcOffen] = useState(false);
  // Cible : le LN-Manager choisit AUSSI le nom de la Baustelle et l'A-Nummer
  // (Wortlaut 19.07), en plus du Leistungszeitraum. Défauts = la Baustelle
  // courante. « — alle — » = ne pas filtrer sur ce critère.
  const [zielName, setZielName] = useState((kasten && kasten.title) || "");
  const [zielAnr, setZielAnr] = useState((kasten && kasten.anrs && kasten.anrs.length === 1) ? kasten.anrs[0] : "");
  const p3Std = useMemo(() => (canLn && lnPapierMehrfachGilt(drole) && kasten && kasten.title) ? lnPapierStandardZeitraum(weeks || [], zielBefundP3(weeks || [], { name: kasten.title }).ziele) : null, []); const [von, setVon] = useState(p3Std ? p3Std.von : isoOf(ersterTag));   // eslint-disable-line react-hooks/exhaustive-deps -- HOTFIX LN-PAPIER phase 3 (AN) : défaut = les jours de la Baustelle, lu une fois (key={kasten.key})
  const [bis, setBis] = useState(p3Std ? p3Std.bis : isoOf(letzterTag));
  const [nr, setNr] = useState("");
  const [betrag, setBetrag] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  // NB : l'état se réinitialise à chaque changement de Baustelle (key={kasten.key}).

  const nummern = useMemo(() => ausgangNummern(rechnreg), [rechnreg]);
  // Domaines des sélecteurs : tous les noms de Baustelle et toutes les A-Nummern connus.
  const alleNamen = useMemo(() => [...new Set((weeks || []).flatMap((w) =>
    ((w && w.blocks) || []).map((b) => ((b && b.titles) || []).find(Boolean) || "")).filter(Boolean))].sort(), [weeks]);
  const alleAnrs = useMemo(() => [...new Set((weeks || []).flatMap((w) =>
    ((w && w.blocks) || []).flatMap((b) => ((b && b.days) || []).map((D) => clean(D && D.anr)))).filter(Boolean))].sort(), [weeks]);

  const vD_iso = von <= bis ? von : bis;
  const bD_iso = von <= bis ? bis : von;
  // Cibles = TOUTES les Baustellen qui satisfont les critères choisis (nom ET
  // A-Nummer, chacun optionnel) et dont un jour actif tombe dans le Zeitraum.
  // n°262 : un jour storniert n'est plus une cible — et le refus dit lequel.
  const befund = useMemo(() => ablageZiele(weeks || (week ? [week] : []),   // REV-DATEIEN 2 (D7 TRANCHÉ) : sans « von » ou « bis », aucune cible
    { name: zielName, anr: zielAnr, vonISO: vD_iso, bisISO: bD_iso }),
    [weeks, week, zielName, zielAnr, vD_iso, bD_iso]);
  const ziele = befund.ziele;
  const zeitraumLabel = `${dateLabel(new Date(vD_iso))} – ${dateLabel(new Date(bD_iso))}`;
  const cibleWort = (n) => ` · ${n} ${n > 1 ? tt("Baustellen") : tt("Baustelle")}`;
  // Le motif exact du refus (décision 09.08 : un refus nomme sa cause).
  const keinZielWort = () => (befund.ohneZeitraum ? tt(ZEITRAUM_FEHLT) : befund.storniert.length
    ? tt("Baustelle im Zeitraum ist storniert — keine Zuordnung möglich")
    : tt("Keine Baustelle im Zeitraum"));

  /** `file` = nouveau fichier à téléverser ; `vorhanden` = document DÉJÀ dans
   *  le Datencenter (Wortlaut 24.07, 21 : « pour remplir le baustelle box on
   *  doit pouvoir tout importer du datencenter »). Dans ce cas rien n'est
   *  recopié : on réutilise le fichier existant, on ne fait que le rattacher. */
  const addLn = async (file, vorhanden = null) => {
    if (!file && !vorhanden) return;
    if (!ziele.length) return file && !vorhanden && lnPapierOhnePlantagGilt({ befund, baustelle: zielName, drole }) ? postfachLnOhnePlantag({ file, kasten, zielName, von: vD_iso, bis: bD_iso, akteur, toast, setBusy, onDone }) : toast && toast(keinZielWort(), "warn"); if (lnPapierMehrfachGilt(drole)) return postfachLnMehrfach({ file, vorhanden, ziele, von: vD_iso, bis: bD_iso, akteur, drole, setLnState, updateWeek, toast, setBusy, onDone });   /* HOTFIX LN-PAPIER phase 3 (13.11, AN, lnb/master/chefin) : un dépôt de PLUS, jamais un remplacement (fin de fichier) */ // HOTFIX LN-PAPIER phase 2 (AN, lnb/master/chefin) : chantier sans jour au plan → Papier-LN (fin de fichier) ; sinon le refus d'aujourd'hui
    setBusy(true);
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CE DEPOT, ET
    // POURQUOI ELLE PORTE SA CIBLE. Un depot vise N cases (`ziele`) : une seule
    // clef pour tout le lot ferait passer les cases 2..N pour des doublons de
    // la premiere. Chaque case recoit donc la clef du LOT plus sa cle de case —
    // stable au rejeu, distincte dans le lot. Et la garde du `fileId` ne suffit
    // pas ici : un nouveau fichier choisi est un `uid()` neuf a chaque essai,
    // donc elle reste aveugle sur ce chemin-la. C'est ce que la clef comble.
    const lotRuf = lnRufRef.current
      || (lnRufRef.current = "r-" + Math.random().toString(36).slice(2, 12)
        + "-" + Date.now().toString(36));
    try {
      // BA-06 T1 : un jour déjà geprüft se remplace après « Ja, ersetzen » (comme
      // lnSelbstHochladen, ln/hooks.js) ; « Nein » dépose sur les jours libres seulement.
      const { geprueft, frei } = lnZieleTeilen(ziele, await sGet("state:ln", {}));
      let ersetzen = false;
      if (geprueft.length) {
        ersetzen = !!(await frage({ titel: tt("Geprüften Leistungsnachweis ersetzen?"),
          text: geprueft.map((z) => `${z.title} · ${z.tage.map((d) => tt(DAYS_S[d] || String(d))).join(", ")}`).join(" · "),
          details: tt("Der bisherige Nachweis kommt in den Papierkorb, seine Prüfung bleibt im Verlauf. Der neue muss wieder geprüft werden.")
            + (frei.length ? " " + tt("Ohne Ersetzen geht der Nachweis nur an die Tage ohne geprüften LN.") : ""),
          gefahr: true, okLabel: tt("Ja, ersetzen"), abbrechenLabel: frei.length ? tt("Nur freie Tage") : undefined }));
        if (!ersetzen && !frei.length) return;
        // M3 fix-gros2 n°7 : fermer la boîte n'est pas « Nur freie Tage » — `frage` rend `false` pour toute annulation.
        if (fix && !ersetzen && !(await frage({ titel: tt("Nur an die freien Tage hochladen?"),
          text: frei.map((z) => `${z.title} · ${z.tage.map((d) => tt(DAYS_S[d] || String(d))).join(", ")}`).join(" · "),
          gefahr: false, okLabel: tt("Nur freie Tage") }))) return;
      }
      const ersetzt = new Set(ersetzen ? geprueft.map(lnZielKey) : []);
      const zuSenden = ersetzen ? ziele : frei;   const lnPruefer = !schalterAn("ln.box_manuell_nur_ln") || darfSchreiben("ln", drole, schreibRechteAktuell());   // AUDIT ba-13 ln-08 : sous AN, le dépôt d'un profil hors « ln » reste « zu prüfen »
      let pf, fileId;
      if (vorhanden) { fileId = vorhanden.dateiId; pf = { name: vorhanden.name }; }
      else {
        const schon = fix && abgelegtRef.current.ln && abgelegtRef.current.ln.ruf === lotRuf && abgelegtRef.current.ln.sig === dateiSig(file) ? abgelegtRef.current.ln : null;   // M3 fix-gros2 n°22
        if (schon) { pf = schon.pf; fileId = schon.fileId; }
        else {
        pf = await lnPostfachDatei(file);   // HOTFIX LN-PAPIER 12.11 (AN) : photo → PDF ; AUS : comme c502 (lib/lnPapier.js, lnPostfachDatei)
        fileId = uid();
        await saveFile(fileId, pf);
        if (fix) abgelegtRef.current.ln = { ruf: lotRuf, sig: dateiSig(file), fileId, pf };
        }
      }
      for (const z of zuSenden) {
        const zKey = lnZielKey(z);
        const lnR = await lnManagementRepository.lnHochladen({
          key: zKey, fileId, fname: pf.name,
          akteur, baustelle: z.title, von: vD_iso, bis: bD_iso, tage: z.tage,
          clientRequestId: `${lotRuf}-${zKey}`, ersetzenBestaetigt: ersetzt.has(zKey),
        });
        if (lnPruefer) await lnManagementRepository.boxManuellZuordnen({
          tag: z.weekTag, bi: z.bi, von: vD_iso, bis: bD_iso,
          vonD: z.tage[0], bisD: z.tage[z.tage.length - 1], tage: z.tage, baustelle: z.title, akteur,
        });
        if (lnPruefer) lnPlanMarkeSetzen(updateWeek, z); if (lnPapierErhaltenDarf() && lnR && lnR.rec) await lnManagementRepository.alsErhalten({ key: zKey, rec: lnR.rec, akteur, baustelle: z.title, wer: akteur });   // HOTFIX LN-PAPIER 12.11 (AN) : le papier reçu est « erhalten » ; 016-F5 : la marque du plan suit la porte du plan (Teamleiter : pas d'écriture refusée, pas de toast rouge)
      }
      // La clef du lot retombe : le PROCHAIN depot est un envoi neuf.
      lnRufRef.current = null; abgelegtRef.current.ln = null;
      if (setLnState) setLnState(await sGet("state:ln", {}));
      toast && toast(tt("Leistungsnachweis hinzugefügt") + cibleWort(zuSenden.length) + (ersetzt.size ? " · " + tt("der bisherige geprüfte LN liegt im Papierkorb") : ""));
      onDone && onDone();
    } catch (e) {
      toast && toast(tt("Upload fehlgeschlagen") + (e && e.message ? `: ${e.message}` : ""), "err");
    } finally { setBusy(false); }
  };

  const addRechnung = async () => {
    const n = clean(nr);
    if (!n) return toast && toast(tt("Bitte Rechnungs-Nr. wählen"), "warn");
    if (!ziele.length) return toast && toast(keinZielWort(), "warn");
    setBusy(true);
    try {
      const row = (rechnreg && rechnreg.rows || []).find((r) => clean(r.nr) === n) || null;
      const bet = row ? (row.eingNetto != null ? row.eingNetto : (row.netto != null ? row.netto : null)) : null;
      // 16.10.2026 · BUGS-947 S100-5 — LE PLAN PORTAIT « RE ✓ » SANS AUCUNE
      // ZUORDNUNG DERRIERE. La boucle `updateWeek` posait `b.rechnr` et la
      // croix `re` sur chaque jour AVANT l'appel au registre, et le `catch`
      // (plus bas) ne revenait JAMAIS dessus : quand `zeitraumZuordnen` cedait,
      // l'ecran disait « Zuordnung fehlgeschlagen » et le plan gardait
      // pourtant la marque d'une facture rattachee. La case se lisait alors
      // facturee sans que rien ne la rattache, et plus personne ne la
      // reclamait.
      // La PORTE D'ABORD, la marque ENSUITE : un plan qui ne porte pas encore
      // une marque meritee se repare d'un second clic ; un plan qui porte une
      // marque imméritée ne se repare pas, parce que plus personne ne le
      // regarde.
      await rechnungRepository.zeitraumZuordnen({
        keys: ziele.map((z) => z.key), nr: n, betrag: bet, von: vD_iso, bis: bD_iso,
        akteur, baustellen: ziele.map((z) => z.title), anr: zielAnr || null,
      });
      for (const z of ziele) {
        planSchreiben(updateWeek, z.wi, (ww) => {   // P016-F5 (même famille)
          const b = ww.blocks[z.bi]; if (!b) return;
          b.rechnr = n;
          z.tage.forEach((d) => { if (b.days[d]) b.days[d].re = "X"; });
        });
      }
      toast && toast(tt("Rechnung zugeordnet") + cibleWort(ziele.length));
      onDone && onDone();
    } catch {
      toast && toast(tt("Zuordnung fehlgeschlagen"), "err");
    } finally { setBusy(false); }
  };

  const tankRufRef = useRef(null);
  const tankRuf = () => (tankRufRef.current = tankRufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  const addTankbeleg = async (file) => {
    if (!file) return;
    if (!ziele.length) return toast && toast(keinZielWort(), "warn");
    // S100-6 : un montant illisible NE PART PAS au magasin — et il est juge
    // ICI, avant le depot du binaire : refuser apres `saveFile` laisserait un
    // fichier orphelin derriere chaque faute de frappe. Le champ vide reste
    // permis (un Beleg peut arriver sans montant) ; un texte qui n'est pas un
    // nombre arrete le depot avec un mot, au lieu d'ecrire NaN au magasin.
    const bet = betragAus(betrag);
    // Libelle REPRIS de la maison (`i18n.js`, « Bitte Betrag angeben. »,
    // traduit dans les cinq langues) : cette campagne n'ajoute pas de clef.
    if (Number.isNaN(bet)) return toast && toast(tt("Bitte Betrag angeben."), "warn");
    setBusy(true);
    // 17.09.2026 — même grief que le ② du n°436, côté DÉPÔT cette fois : trois
    // portes jouaient sous un seul `catch`, et « Upload fehlgeschlagen » ne
    // disait pas laquelle avait cédé. Or ici la conséquence diffère du tout au
    // tout : si la Zuordnung tombe, le Beleg EXISTE (visible au Leitstand) mais
    // n'entre dans aucun dossier de chantier — il se rattache à la main depuis
    // « Zuordnung ». L'écran doit nommer le maillon pour que ce geste soit
    // possible. Le maillon en cours :
    let schritt = tt("Datei");
    try {
      const ruf = fix ? tankRuf() : null; const schon = fix && abgelegtRef.current.tank && abgelegtRef.current.tank.ruf === ruf && abgelegtRef.current.tank.sig === dateiSig(file) ? abgelegtRef.current.tank : null;   // M3 fix-gros2 n°22
      const pf = schon ? schon.pf : await prepFile(file, 1600);
      const fileId = schon ? schon.fileId : uid();
      if (!schon) { await saveFile(fileId, pf); if (fix) abgelegtRef.current.tank = { ruf, sig: dateiSig(file), fileId, pf }; }
      const noteFull = [clean(note), `${tt("Einsatzzeitraum")} ${zeitraumLabel}`].filter(Boolean).join(" · ");
      schritt = tt("Beleg");
      // 15.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CE DEPOT.
      //  LA PORTE EST DEJA GARDEE depuis le 17.09 (Gate Sweep ⑦) : meme
      // `dateiId`, elle rend le Beleg existant, « le meme justificatif, depose
      // deux fois, est un seul justificatif ». Mesure : deux appels avec le
      // meme `dateiId` → UN seul Beleg, meme id. La garde est bonne ; elle ne
      // pouvait simplement JAMAIS SE DECLENCHER DEPUIS CET ECRAN, parce que
      // `fileId` est frappe LIGNE 357, a CHAQUE essai : un nouvel essai
      // presentait une clef de fichier neuve, et le chantier payait son plein
      // deux fois dans `kraftstoffProBaustelle`.
      //  La clef de l'ENVOI, elle, est gardee tant que le depot n'a pas abouti
      // — et ce depot a trois maillons (Datei, Beleg, Zuordnung) dont le
      // dernier peut ceder seul : c'est precisement le cas ou l'on reprend, et
      // ou l'on ne doit pas poser un second Beleg.
      const { beleg } = await tankbelegAnlegenMitDoppelFrage(drole, {   // 27.10.2026 (R3.2) : un Tankbeleg déjà envoyé est refusé ; qui en a le droit le libère ici, avec motif
        dateiId: fileId, belegBetrag: bet, note: clean(note), akteur, von: vD_iso, bis: bD_iso,
        clientRequestId: tankRuf(),
      });
      schritt = tt("Zuordnung");
      await lnManagementRepository.tankbelegMehrfachZuordnen({
        belegId: beleg.id, ziele: ziele.map((z) => ({ baustelleKey: z.key, baustelle: z.title })),
        note: noteFull, modus: zielAnr ? "anr" : "zeitraum", anr: zielAnr || null, zrVon: vD_iso, zrBis: bD_iso, akteur,
      });
      qc.invalidateQueries({ queryKey: ["ln", "fuelreq"] });
      qc.invalidateQueries({ queryKey: ["kraftstoff"] });
      setNote(""); setBetrag(""); tankRufRef.current = null; abgelegtRef.current.tank = null;
      toast && toast(tt("Tankbeleg hinzugefügt") + cibleWort(ziele.length));
      onDone && onDone();
    } catch (e) {
      // L'écran garde ce qui a déjà été fait : on relit avant de rendre la main.
      qc.invalidateQueries({ queryKey: ["ln", "fuelreq"] });
      qc.invalidateQueries({ queryKey: ["kraftstoff"] });
      toast && toast(`${tt("Upload fehlgeschlagen")} (${schritt})${e && e.message ? `: ${e.message}` : ""}`, "err");
    } finally { setBusy(false); }
  };

  /** n°250 — la PHOTO du chantier. Elle ne suit PAS la logique des `ziele` :
   *  le sidecar est indexé par Kasten (`${weekTag}|${bi}`) et une photo est
   *  l'état d'UN lieu à UN moment. La recopier sur toutes les Baustellen du
   *  Zeitraum inventerait un fait. Elle va donc au dossier ouvert, et à lui
   *  seul — ce que le panneau annonce à l'écran. */
  const addFoto = async (file) => {
    if (!file) return;
    if (!kasten) return;
    setBusy(true);
    try {
      const pf = await prepFile(file, 1600);
      const fileId = uid();
      await saveFile(fileId, pf);
      // R21 ④ (03.09.2026) : l'écran DIT son profil — la porte du magasin
      // consulte alors la matrice, et pas seulement le mode d'affichage.
      await dateienRepository.fotoHinzufuegen(kasten.key, {
        fileId, name: pf.name || tt("Foto"), note: clean(note), von: akteur, baustelle: kasten.title,
      }, drole);
      qc.invalidateQueries({ queryKey: FOTOS_QK });
      setNote("");
      toast && toast(tt("Foto hinzugefügt"));
      onDone && onDone();
    } catch (e) {
      toast && toast(tt("Upload fehlgeschlagen") + (e && e.message ? `: ${e.message}` : ""), "err");
    } finally { setBusy(false); }
  };

  if (!canLn && !canRech && !canTank && !canFoto) return null;

  const modi = [
    canLn && ["ln", "✅ " + tt("Leistungsnachweis")],
    canRech && ["rechnung", "🧾 " + tt("Rechnung")],
    canTank && ["tankbeleg", "⛽ " + tt("Tankbeleg")],
    canFoto && ["foto", "📷 " + tt("Foto")],
  ].filter(Boolean);

  return (
    <Sec ic="➕" t="DOKUMENT HINZUFÜGEN"
      sub={hinzufuegenSatz(modi.map(([v]) => v), tt)}>{/* 023-F4 (train) et REV 13 (ba-06) : la phrase ne promet que ce qui est offert — hinzufuegenSatz */}
      {/* Choix du type */}
      <div className="seg" style={{ marginBottom: 10 }}>
        {modi.map(([v, label]) => (
          <button key={v} className={typ === v ? "on" : ""} onClick={() => setTyp(v)} disabled={busy}>{label}</button>
        ))}
      </div>

      {/* Ziel : Baustelle (Name) + A-Nummer — Wortlaut 19.07 : « avant de zuordnen
          on choisit aussi le nom du chantier et l'A-Nummer ». La photo n'a pas
          de Zeitraum : elle va au dossier ouvert (voir addFoto). */}
      {/* 04.09 (ronde responsive) — les deux rangées de champs passent par
          `.kf-lt-akt` (flex-wrap + gap de la maison) et leurs étiquettes par
          `.lbl` : au téléphone l'étiquette est AU-DESSUS du champ et la
          rangée se replie, au lieu de deux `minWidth` en px qui poussaient
          l'écran. Les largeurs sont nommées (`w-text`, `w-kurz`). */}
      <div className="kf-lt-akt feld-reihe" style={{ display: typ === "foto" ? "none" : "flex", marginBottom: 10 }}>
        <label className="lbl">
          {tt("Baustelle (Name)")}
          <JosanWahl className="inp w-text" value={zielName} onChange={(e) => setZielName(e.target.value)} disabled={busy}>
            <option value="">{tt("— alle Baustellen —")}</option>
            {alleNamen.map((n) => <option key={n} value={n}>{n}</option>)}
          </JosanWahl>
        </label>
        <label className="lbl">
          {tt("A-Nummer")}
          <JosanWahl className="inp w-kurz" value={zielAnr} onChange={(e) => setZielAnr(e.target.value)} disabled={busy}>
            <option value="">{tt("— alle A-Nr —")}</option>
            {alleAnrs.map((a) => <option key={a} value={a}>{a}</option>)}
          </JosanWahl>
        </label>
      </div>

      {/* Einsatzzeitraum (dates absolues — peut couvrir plusieurs Wochen) */}
      <div className="kf-lt-akt feld-reihe" style={{ display: typ === "foto" ? "none" : "flex", marginBottom: 10 }}>
        <label className="lbl">
          {tt("Einsatzzeitraum von")}
          <DatumFeld className="inp" value={von} onChange={(e) => setVon(e.target.value)} disabled={busy} />
        </label>
        <label className="lbl">
          {tt("bis")}
          <DatumFeld className="inp" value={bis} onChange={(e) => setBis(e.target.value)} disabled={busy} />
        </label>
        <span className={"wchip " + (ziele.length ? "blue" : "amber")} style={{ alignSelf: "center" }}
          title={ziele.length ? ziele.map((z) => z.title).join(", ") : keinZielWort()}>
          🎯 {ziele.length} {ziele.length > 1 ? tt("Baustellen") : tt("Baustelle")}
        </span>
        {gleicherTagZiele(ziele) > 0 && (<span className="fns" data-anker="postfach.gleicher-tag" style={{ alignSelf: "center", color: "var(--st-warn)" }}>⚠ {GLEICHER_TAG_HINWEIS(gleicherTagZiele(ziele), tt)}</span>)}{/* EXT-26 · Inhaber-Entscheid (a) : plusieurs Kästen le même jour reçoivent le même LN — dit, avec leur nombre · n°262 : zéro cible se lit AVANT le clic, avec sa cause. */}
        {!ziele.length && befund.storniert.length > 0 && (
          <span className="fns" style={{ alignSelf: "center", color: "var(--st-warn)" }}>
            ⚠ {tt("Baustelle im Zeitraum ist storniert — keine Zuordnung möglich")}
          </span>)}
      </div>

      {/* Formulaire selon le type */}
      {typ === "ln" && (
        <div className="drow" style={{ gap: 10, flexWrap: "wrap" }}>
          <span className="fns grow">{tt("PDF oder Foto des Leistungsnachweises hochladen — LN wird für den Zeitraum als „liegt vor“ markiert.")}</span>
          <input ref={lnFile} type="file" accept="image/*,application/pdf" style={{ display: "none" }}
            onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; addLn(f); }} />
          <button className="btn-dark sm" disabled={busy} onClick={() => lnFile.current && lnFile.current.click()}>
            {busy ? tt("lädt…") : "📎 " + tt("LN hochladen")}
          </button>
          <button className="btn-ghost sm" disabled={busy} onClick={() => setDcOffen(true)}>
            🗄 {tt("Aus Datencenter importieren")}
          </button>
        </div>
      )}

      {typ === "rechnung" && (
        <div className="drow" style={{ gap: 10, flexWrap: "wrap" }}>
          {nummern.length ? (
            <>
              <JosanWahl className="inp grow w-text" value={nr} onChange={(e) => setNr(e.target.value)} disabled={busy}>
                <option value="">{tt("Rechnungs-Nr. aus Ausgangstabelle wählen…")}</option>
                {nummern.map((r) => (
                  <option key={r.nr} value={r.nr}>
                    {`Nr. ${r.nr}`}{+r.eingNetto > 0 ? ` · ${eurG(r.eingNetto)}` : r.netto != null ? ` · ${eurG(r.netto)}` : ""}{r.kunde ? ` · ${r.kunde}` : ""}
                  </option>
                ))}
              </JosanWahl>
              {/* S38 (11.09.2026) — rattacher une facture, c'est de l'ARGENT
                  posé sur un chantier : le bouton dit ce qui manque, et la
                  phrase reprend celle que le sélecteur affiche déjà. */}
              <button className="btn-dark sm" disabled={busy || !nr}
                title={!nr ? tt("Zuerst eine Rechnungs-Nr. wählen") : ""}
                onClick={addRechnung}>{busy ? tt("…") : "🧾 " + tt("Rechnung zuordnen")}</button>
              {!nr && <span className="fns">🚫 {tt("Zuerst eine Rechnungs-Nr. wählen")}</span>}
            </>
          ) : <span className="fns">{tt("Kein Rechnungsausgang geladen — Register importieren (Finanzen).")}</span>}
        </div>
      )}

      {typ === "tankbeleg" && (
        <div className="kf-lt-akt feld-reihe">
          <label className="lbl">
            {tt("Betrag (€)")}
            {/* 04.09.2026, audit des champs — `inputMode="decimal"` n'est pas
                `type="number"` : R1 ne l'attrape pas seul. `num` pose les
                chiffres à droite en tabulaires, `w-betrag` la largeur nommée
                de la maison (10ch) à la place d'un 110 px réinventé ici. */}
            <input className="inp num w-betrag" inputMode="decimal" value={betrag} onChange={(e) => setBetrag(e.target.value)} placeholder="0,00" disabled={busy} />
          </label>
          <label className="lbl grow">
            {tt("Notiz (erklärend)")}
            <input className="inp w-text" value={note} onChange={(e) => setNote(e.target.value)} placeholder={tt("z. B. Diesel, besondere Fahrt…")} disabled={busy} />
          </label>
          <input ref={tbFile} type="file" accept="image/*,application/pdf" style={{ display: "none" }}
            onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; addTankbeleg(f); }} />
          <button className="btn-dark sm" data-anker="kraftstoff-postfach-hochladen" disabled={busy} onClick={() => tbFile.current && tbFile.current.click()}>
            {busy ? tt("lädt…") : "📎 " + tt("Tankbeleg hochladen")}
          </button>
        </div>
      )}

      {/* n°250 — la photo du chantier. Une seule cible : le dossier ouvert. */}
      {typ === "foto" && (
        <div className="kf-lt-akt feld-reihe">
          <span className="wchip blue" style={{ alignSelf: "center" }}>🎯 {kasten ? kasten.title : ""}</span>
          <label className="lbl grow">
            {tt("Notiz (erklärend)")}
            <input className="inp w-text" data-anker="bau-postfach.foto-notiz" value={note} onChange={(e) => setNote(e.target.value)}
              placeholder={tt("z. B. Zustand bei Ankunft, Absperrung…")} disabled={busy} />
          </label>
          <input ref={fotoFile} type="file" accept="image/*" data-anker="bau-postfach.foto-datei" style={{ display: "none" }}
            onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; addFoto(f); }} />
          <button className="btn-dark sm" data-anker="bau-postfach.foto-hochladen" disabled={busy} onClick={() => fotoFile.current && fotoFile.current.click()}>
            {busy ? tt("lädt…") : "📷 " + tt("Foto hochladen")}
          </button>
          <span className="fns" style={{ flexBasis: "100%" }}>
            {tt("Das Foto gehört zu DIESER Baustelle — Zeitraum und A-Nummer gelten hier nicht.")}
          </span>
        </div>
      )}

      {/* Wortlaut 24.07 (21) : importer une pièce DÉJÀ dans le Datencenter —
          elle est seulement RATTACHÉE au chantier, jamais recopiée. */}
      {dcOffen &&
        <DokumentWaehler
          weeks={weeks}
          kategorie="ln"
          // 16.10.2026 · BUGS-947 S103-7 — le selecteur juge ce qu'il montre
          // par le profil ; sans ce mot il retombe sur le repli le plus etroit.
          drole={drole}
          titel={tt("LN aus dem Datencenter importieren")}
          onWaehlen={async (dok) => { setDcOffen(false); await addLn(null, dok); }}
          onSchliessen={() => setDcOffen(false)} />}
    </Sec>
  );
}

export default function BaustellenPostfach(props) {
  const { data, lnState = {}, toast, embedded = false, onClose, drole = "", updateWeek, setLnState } = props; const eurG = betragFormat(drole, eur), euroG = betragFormat(drole, euro);   // décision Proprietaire 10.11 (écrans M6) : « ••• » hors profils argent
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);
  const sd = (data && data.stammdaten) || null;
  const rechnreg = props.rechnreg || null;
  // 01.10.2026 — QUI AGIT A UN NOM. Ce module passait un libellé de rôle pour
  // une personne dans chaque écriture ; la personne de la session d'abord, le
  // rôle en dernier recours (patron de la maison, App.jsx l.2530).
  const akteur = akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || tt("LN-Management");
  // H-CSS-POSTFACH (12.11.2026) — la densité téléphone de CET écran : la feuille
  // est posée une fois dans <head>, et le marqueur `data-schirm-postfach` ne vit
  // que tant que l'écran est monté (le cadre de Wochenplan et de Mehr ne bouge pas).
  useEffect(() => { postfachTelefonStil(); return postfachSchirmMarkieren(); }, []);
  // « Ajouter » n'est possible que si le montage fournit les setters d'état
  // (vue autonome + modal Kasten) — sinon le Postfach reste en LECTURE (§3.3).
  // 03.09.2026, R21 (défaut ④) — ET LE DROIT, MAINTENANT QU'IL EXISTE.
  // Mesuré le 03.09 à 15 h : ce garde valait `typeof updateWeek === "function"`
  // TOUT SEUL — un mode d'affichage, pas un droit. Le Mitarbeiter qui ouvrait
  // le dossier en mode édition retirait la photo d'un autre. Le domaine
  // `dateien` de `SCHREIB_BEREICHE` n'existait pas : la matrice ne pouvait
  // même pas exprimer la règle. Il existe (lib/roles.js) — le garde le lit.
  // 22.10.2026 · SIM5 X05 — IL MANQUAIT LE TROISIEME ARGUMENT, ET IL DECIDAIT
  // TOUT. `darfSchreiben("dateien", drole)` sans `overrides` (roles.js:1847)
  // retombe sur la matrice FIGEE ; la porte, elle, lit la surcharge VIVANTE
  // (`torWache` → `schreibRechteAktuell()`). Les deux divergeaient donc des que
  // la GF touchait au tableau des SCHREIBRECHTE, dans les DEUX sens : un droit
  // retire et l'ecran offrait encore, un droit donne et l'ecran cachait
  // toujours. On ne lit plus la matrice du tout : on demande LA GARDE que la
  // porte pousse — une seule source, et c'est elle qui redige le motif.
  const wacheFehler = useSchreibWache("dateien", "fotoHinzufuegen");
  const fix = fixGros2An();   // M3 fix-gros2 (08.12) : read_from["doku:fix_gros2_1208"] — AUS = l'écran d'avant
  const kannSchreiben = typeof updateWeek === "function" && !wacheFehler;
  // 27.10.2026 · Release 3.1 (coordination) — REGARDER N'EST PAS ESSAYER. Le
  // refus s'affichait en orange dès l'ouverture, pour qui ne faisait que lire
  // (smoke 16 profils : six profils « avertis » sans avoir rien tenté). Les
  // gestes d'écriture ne sont de toute façon pas offerts sans droit ; le mot
  // du refus ne paraît plus qu'au moment où un geste d'écriture est TENTÉ.
  const [schreibVersuch, setSchreibVersuch] = useState(false);
  const nichtSchreiben = () => { if (!kannSchreiben && wacheFehler) setSchreibVersuch(true); return !kannSchreiben; };

  const baustellen = useMemo(() => postfachBaustellen(weeks), [weeks]);
  const [suche, setSuche] = useState("");
  const gefiltert = useMemo(() => {
    const q = clean(suche).toLowerCase();
    if (!q) return baustellen;
    return baustellen.filter((b) => [b.title, b.kunde, b.addr, (b.anrs || []).join(" "), b.von ? dateLabel(b.von) : ""]
      .filter(Boolean).join(" ").toLowerCase().includes(q));
  }, [baustellen, suche]);
  const [artWahl, setArtWahl] = useState(null); const [sel, setSel] = useState(() => props.baustelleKey || postfachStartKey(baustellen));   // REV-DATEIEN 8 (parcours 083 F7) : la semaine en cours, pas la plus ancienne ; A5 (23.12) : le clic d'une cloche ouvre SA Baustelle (postfachZiel.js)
  useEffect(() => { if (props.baustelleKey) return undefined; const nehmen = () => { const k = postfachZielNehmen(baustellen); if (k) { setSuche(""); setSel(k); } }; nehmen(); window.addEventListener(POSTFACH_ZIEL, nehmen); return () => window.removeEventListener(POSTFACH_ZIEL, nehmen); }, [baustellen, props.baustelleKey]);
  const baustelleOeffnen = useMemo(() => (key) => { setSuche(""); setSel(key); setTimeout(() => document.querySelector('[data-anker="postfach"] .ln-card-t')?.scrollIntoView({ block: "center" }), 60); }, []); useEffect(() => postfachGesehen(sel, drole), [sel, drole]);   // A5 (23.12, clé glocke:erledigt_sieben_1223) : la Baustelle est ouverte, ses cloches « Foto hinzugefügt » sont réglées ; clé ln:postfach_je_baustelle_1223 : la ligne d'un LN attendu ouvre sa Baustelle
  const [vorschau, setVorschau] = useState(null); const fondGeste = useRef(false);   // ABW-FUHRPARK-02 : les DEUX bouts du geste (l.1592)
  // Recherche active : si la sélection n'est plus dans les résultats, sauter au 1ᵉʳ match.
  useEffect(() => {
    if (props.baustelleKey || !clean(suche)) return;
    if (gefiltert.length && !gefiltert.some((b) => b.key === sel)) setSel(gefiltert[0].key);
  }, [suche, gefiltert, sel, props.baustelleKey]);
  const kasten = useMemo(() => baustelleAusKey(weeks, sel), [weeks, sel]);
  const week = kasten ? weeks[kasten.wi] : null;

  const { fuelreq, tbZuordnung, fotos } = usePostfachSidecars();   // K4-NOTATION-BAU (ROT 6531963988 B2) : kein Riegel — der Server liefert ganz oder die Projektion
  const notationQ = useQuery({ queryKey: ["notation", "raw"], queryFn: () => sGet(NOTATION_KEY, { stellungnahmen: [] }) }); const nkQ = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });   // PF2 : lecture seule
  const anschlaegeQ = useQuery({ queryKey: ANSCHLAEGE_QK, queryFn: () => sGet(ANSCHLAEGE_KEY, { items: [] }) });

  const einsaetze = useMemo(() => (week ? weekEinsaetze(week) : []), [week]);
  // Wortlaut 36 : Klärungen, Unterkunft et Fahrgemeinschaft du chantier.
  const klaerQ = useQuery({ queryKey: KLAERUNG_QK, queryFn: () => klaerungRepository.liste() });
  const ukQ = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const fgQ = useQuery({ queryKey: FAHRG_QK, queryFn: () => fahrgemeinschaftRepository.liste() });
  const kKlaerungen = useMemo(() => {
    if (!kasten) return [];
    return (klaerQ.data || []).filter((k) => k.ref && k.ref.weekTag === kasten.weekTag && k.ref.bi === kasten.bi);
  }, [klaerQ.data, kasten]);
  const kUnterkuenfte = useMemo(() => {
    if (!kasten) return [];
    const ziel = clean(kasten.title).toLowerCase();
    return (ukQ.data || []).filter((u) => clean(u.baustelle).toLowerCase() === ziel);
  }, [ukQ.data, kasten]);
  const kFahrten = useMemo(() => {
    if (!kasten) return [];
    const ziel = clean(kasten.title).toLowerCase();
    return (fgQ.data || []).filter((f) => clean(f.baustelle).toLowerCase() === ziel)
      .sort((a, b) => String(b.datum).localeCompare(String(a.datum))).slice(0, 20);
  }, [fgQ.data, kasten]);
  // Bloc 8 — ce qui s'est DIT sur ce chantier dans le canal Sakra. La fonction
  // existait et n'était appelée par personne (inventaire 08.08).
  const kanalQ = useQuery({ queryKey: KANAL_QK, queryFn: () => sGet(SAKRA_KANAL_KEY, { messages: [] }) });
  const kanalBerichte = useMemo(() => {
    if (!kasten) return [];
    return berichteFuerBaustelle(kanalQ.data, kasten.title)
      .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || ""))).slice(0, 20);
  }, [kanalQ.data, kasten]);
  // PHASE C · 29.09.2026 — les trois portes du dossier. Un refus de la porte
  // s'AFFICHE ; il ne se perd pas dans un clic muet (règle du 09.08).
  const [phaseCFehler, setPhaseCFehler] = useState("");
  const phaseCTor = (schirm) => {
    setPhaseCFehler("");
    const r = phaseCOeffnen({ schirm, baustelleKey: kasten && kasten.key });
    if (r && r.refus) setPhaseCFehler(tt(r.refus.text));
  };
  // 516 : le volet LN lit aussi les Leistungsnachweise dérivés du plan (507),
  // sous la clé de cache commune `["dokumente"]`.
  const dokAbgQ = useQuery(dokumenteListeAbfrage());   // K3-SCHALTER-D2 : têtes sous tables (listenLeser.js) — postfachLn ne lit que la tête
  const ln = useMemo(() => (week && kasten ? postfachLn(week, kasten.bi, lnState, dokAbgQ.data || null) : null), [week, kasten, lnState, dokAbgQ.data]);
  const kraftstoff = useMemo(() => postfachKraftstoff(fuelreq, kasten, tbZuordnung, sd && +sd.verbrauch), [fuelreq, kasten, tbZuordnung, sd]);
  // Suivi QR : matériel actuellement sorti sur CETTE Baustelle (lien Lager ↔ chantier).
  const matHook = useMaterial();
  // n°257 : le statut d'une position se DÉRIVE des mouvements QR — le volet
  // affichait « — » parce qu'il ne recevait pas le magasin.
  const material = useMemo(() => (week && kasten ? postfachMaterial(week, kasten.bi,
    { inventar: matHook.inventar, bewegungen: matHook.bewegungen, rueckgaben: matHook.rueckgaben }) : []),
  [week, kasten, matHook.inventar, matHook.bewegungen, matHook.rueckgaben]);
  const matVorOrt = useMemo(() => (!kasten ? [] :
    offeneRueckgaben(matHook.inventar, matHook.bewegungen, weeks, undefined, matHook.rueckgaben)   // 11-M2 : les Rückgaben en Prüfung
      .filter((o) => matNormName(o.baustelle) === matNormName(kasten.title))),
    [matHook.inventar, matHook.bewegungen, matHook.rueckgaben, weeks, kasten]);
  const stellung = useMemo(() => stellungnahmenFuerBaustelle((notationQ.data && notationQ.data.stellungnahmen) || [], kasten && kasten.title), [notationQ.data, kasten]);
  const ereignisse = useMemo(() => (week && kasten ? postfachEreignisse(week, kasten.bi, stellung, postfachNks(nkQ.data, { titel: kasten.title, drole, person: verlaufAkteur(), schreibRechte: schreibRechteAktuell() })) : []), [week, kasten, stellung, nkQ.data, drole]);   // EXT-04 · PF2
  const team = useMemo(() => (kasten ? postfachTeam(week, kasten.bi, einsaetze, fix ? { nachId: true } : undefined) : []), [kasten, week, einsaetze, fix]);   // M3 fix-gros2 n°10 : sous l'interrupteur, une personne = un maId
  // 11.09.2026 — la liste passe maintenant dans un `useMemo` (les pièces du
  // dossier, plus bas) : sans mémo propre, elle changeait d'identité à chaque
  // rendu et refaisait le calcul pour rien.
  const kFotos = useMemo(() => ((kasten && (fotos || {})[kasten.key]) || []).filter(Boolean), [kasten, fotos]);
  const postfachStuecke = useMemo(
    () => postfachStueckeBauen({ ln, kraftstoff, fuelreq, fotos: kFotos, betrag: betragFormat(drole, eur) }),
    [ln, kraftstoff, kFotos, fuelreq, drole]);
  // M3 fix-gros2 · BLOQUANT 1 (08.12.2026) — FUITE ENTRE PROFILS, corrigée sans interrupteur : la liste était
  // `alleAnschlaege(…).filter(istGueltig)`, les Aushänge de toute la maison, Zielgruppe ignorée. Le Postfach est
  // un écran de la Disposition : on lit comme le Brett lit pour ce profil, puis on garde ce chantier.
  const anschlaege = useMemo(() =>
    anschlaegeFuerBaustelle(anschlaegeQ.data, leserTokens({ istDispo: true, drole }), kasten).slice(0, 5),
    [anschlaegeQ.data, drole, kasten]);

  // Wortlaut 24.07 : la Zuordnung de la Rechnung doit dire QUI et QUAND.
  const reZuordnungQ = useQuery({ queryKey: ["ln", "rechnungzuordnung"], queryFn: () => rechnungRepository.list() });
  // ------------------------------------------------------------
  //  19.08 · DEFAUT n°273, second volet — UNE PROVENANCE NE PARLE QUE DE SA
  //  FACTURE. Le sidecar est indexe par KASTEN (`wtag|bi`), pas par numero :
  //  la provenance s'affichait a cote de n'importe quelle facture que le
  //  Kasten porte au moment du rendu. Mesure du 19.08, sur le meme chantier
  //  et a trois minutes d'intervalle : RK-2026-3 attribuee puis retiree
  //  depuis la Statistik, puis RK-2026-2 posee — et l'ecran annoncait
  //  « 🧾 RK-2026-2 … · Administrator · 19.08.26 », alors qu'Administrator
  //  n'avait jamais touche RK-2026-2. Une trace perimee se recollait a la
  //  facture suivante.
  //
  //  Le Wortlaut 155 dit ce qu'il faut faire de l'ecart : le RENDRE VISIBLE,
  //  jamais le resoudre en silence. On ne masque donc pas la trace divergente
  //  — on la NOMME, avec le numero dont elle parle. Un sidecar ancien sans
  //  numero (`rec.nr` vide) garde l'affichage d'avant : on ne peut pas
  //  affirmer qu'il diverge.
  // ------------------------------------------------------------
  const reZuRec = useMemo(
    () => (kasten ? (reZuordnungQ.data || {})[`${kasten.weekTag}|${kasten.bi}`] : null) || null,
    [reZuordnungQ.data, kasten]);
  const reHerkunftFuer = (nr) => herkunftFuerRechnung(reZuRec, nr);
  // n°274 : la même facture posée sur un AUTRE chantier. Le Postfach affiche la
  // facture ENTIÈRE ; sans ce chip, rien ne dit qu'un second chantier la porte.
  const doppelt = useMemo(() => doppelteZuordnung(data, rechnreg), [data, rechnreg]);
  const doppeltMitFuerNr = (nr) => doppeltMitFuer(doppelt, nr, kasten && kasten.title);

  // Rechnung : n° du Kasten + lignes du Registre correspondantes (par Nr ou A-Nr).
  const rechnungen = useMemo(() => {
    const rows = (rechnreg && rechnreg.rows) || [];
    const nr = clean(kasten && kasten.rechnr);
    const anrs = new Set((kasten && kasten.anrs) || []);
    return rows.filter((r) => {
      if (nr && clean(r.nr) === nr) return true;
      const rAnrs = String(r.anr || "").split(/[,;]/).map((x) => clean(x));
      return rAnrs.some((a) => a && anrs.has(a));
    });
  }, [rechnreg, kasten]);
  // ------------------------------------------------------------
  //  19.08 · DEFAUT n°278 — LE POSTFACH NE LISAIT QUE LE REGISTRE.
  //
  //  Une recette saisie A LA MAIN a la carte « Kosten & Erloese » vit dans
  //  `fin.rechnungen`, pas dans le Rechnungsausgang importe. Ce bloc ne lisait
  //  QUE le registre : mesure du 19.08 sur P-TEST17-STORNO — 500,00 EUR
  //  encaisses cote Statistik, et ici « Noch keine Rechnung zugeordnet »
  //  affiche a cote d'un RE deja coche, sur la MEME page. Le Wortlaut 155 veut
  //  que les trois ecrans lisent la MEME reponse ; l'autorite est donc dans
  //  `lib/geld.js`, pas un troisieme filtre recopie ici.
  // ------------------------------------------------------------
  const finQ = useQuery({ queryKey: ["fin", "raw"], queryFn: () => sGet("state:finanzen", null), ...(fix ? { enabled: postfachBetraegeSichtbar(drole) } : {}) });   // M3 fix-gros2 n°15 : l'état Finanzen n'entre dans le navigateur que pour un profil argent
  // M3 fix-gros2 n°6 — une lecture tombée n'est pas un volet vide ; n°9 — rattaché par le NOM, dit quand le nom est ambigu.
  const leseFehlerQs = fix ? [nkQ, klaerQ, ukQ, fgQ, dokAbgQ, reZuordnungQ].filter((q) => q && q.isError) : [];
  const namensGleiche = fix && kasten ? new Set(baustellen
    .filter((b) => b && clean(b.title).toLowerCase() === clean(kasten.title).toLowerCase())
    .map((b) => `${clean(b.kunde).toLowerCase()}|${clean(b.addr).toLowerCase()}`)).size - 1 : 0;
  const manuelleRechnungen = useMemo(
    () => (kasten ? manuelleRechnungenFuer(finQ.data, { title: kasten.title, anrs: kasten.anrs || [] }) : []),
    [finQ.data, kasten]);

  const dl = async (fileId, name) => {
    if (!fileId) return toast && toast(tt("Keine Datei"), "warn");
    const { datei: f, fehler } = await dateiLaden(getFile, fileId, typeof navigator === "undefined" ? true : navigator.onLine);   // REV-DATEIEN 3 (D8 TRANCHÉ)
    if (!f) return toast && toast(tt(fehler), "err");
    setVorschau({ ...f, name: f.name || name || "Datei", fileId });
  };

  // ------------------------------------------------------------
  //  04.09.2026, ronde des audits · C-11 — LA LIGNE DE FACTURE ÉTAIT MUETTE.
  //  Deux blocs plus haut, la ligne LN et la ligne Tankbeleg ont chacune leur
  //  « 📎 öffnen » ; la ligne 🧾, qui porte le MONTANT, n'avait aucun geste. La
  //  facture émise ne vit pas ici (elle vit au Rechnungsausgang / Finanzen) et
  //  ce Postfach n'a pas de `goto` : la règle (2) de Proprietaire prévoit alors la
  //  BOÎTE DE LECTURE — tout ce que la ligne tronque, en toutes lettres, avec
  //  « Schließen » pour seule issue.
  // ------------------------------------------------------------
  const reLesen = (r, hk, dmit, manuell) => {
    const zeilen = [
      `${tt("Rechnungs-Nr.")}: ${r.nr || "—"}`,
      `${tt("A-Nr.")}: ${r.anr || "—"}`,
      r.kunde ? `${tt("Kunde")}: ${r.kunde}` : null,
      `${tt("Betrag")}: ${eurG(r.brutto != null ? r.brutto : r.betrag)}`,
      `${tt("Status")}: ${manuell ? (r.bezahlt ? tt("bezahlt") : tt("offen")) : (r.status || "—")}`,
      manuell ? tt("manuell erfasst") : null,
      hk && hk.text ? `${tt("Herkunft")}: ${hk.text}` : null,
      hk && hk.fremd ? `${tt("Protokoll nennt eine andere Rechnung")}: ${hk.fremd}` : null,
      dmit && dmit.length ? `${tt("Dieselbe Rechnung liegt auch auf:")} ${dmit.join(", ")}` : null,
    ].filter(Boolean);
    return frage({
      titel: tt("Rechnung — alle Angaben"), gefahr: false,
      text: zeilen.join("\n"),
      details: tt("Die Rechnung selbst lebt im Rechnungsausgang (Finanzen). Hier steht nur ihre Zuordnung zu dieser Baustelle."),
      okLabel: tt("Schließen"), abbrechenLabel: tt("Schließen"),
    });
  };

  // ------------------------------------------------------------
  //  04.09.2026, ronde des audits · C-12 — LE LOGEMENT, PUR RÉSUMÉ SANS LIEN.
  //  La fiche complète (locataires, historique, contrat) vit dans le module
  //  `unterkunft`. Quand le montage nous donne une navigation (`goto`), on y
  //  va — c'est l'écran où l'objet vit. Le Postfach est aussi monté SANS
  //  `goto` (modal du Kasten, App.jsx) : la porte ne peut alors pas être une
  //  promesse vide, elle devient la boîte de lecture. Une tuile qui répond
  //  toujours vaut mieux qu'une tuile qui ne répond que dans un montage.
  // ------------------------------------------------------------
  const ukOeffnen = (u) => {
    if (typeof props.goto === "function") { props.goto("unterkunft", { haus: u.id }); return; }
    return frage({
      titel: tt("Unterkunft — alle Angaben"), gefahr: false,
      text: [
        `${tt("Haus")}: ${u.name || "—"}`,
        `${tt("Adresse")}: ${u.adresse || "—"}`,
        `${tt("Belegt")}: ${belegungAm(u, heuteIso()).length}/${u.plaetze || "?"}`,
        u.kostenMonat ? `${tt("Kosten")}: ${euroG(u.kostenMonat)}/${tt("Monat")}` : null,
        u.baustelle ? `${tt("Baustelle")}: ${u.baustelle}` : null,
      ].filter(Boolean).join("\n"),
      details: tt("Mieter, Verlauf und Vertrag stehen im Bereich „Unterkunft“ — dort wird die Unterkunft auch geändert."),
      okLabel: tt("Schließen"), abbrechenLabel: tt("Schließen"),
    });
  };

  // ---- Suppression (Wortlaut 19.07 : « ce qu'on ajoute, on doit pouvoir le
  // löschen — partout où on upload »). Réutilise les suppressions backend. ----
  const qc = useQueryClient();
  const canLn = rechtOderStandard("sonder.postfach_ln", drole, DARF_LN);
  const canRech = rechtOderStandard("sonder.postfach_rechnung", drole, DARF_RECH);
  const canTank = rechtOderStandard("sonder.postfach_tankbeleg", drole, DARF_TANK);
  const canFoto = rechtOderStandard("sonder.postfach_foto", drole, DARF_FOTO);
  // 04.09.2026, ronde 7 — la corbeille des photos de CE Kasten.
  const [fotoKorbRoh, setFotoKorb] = useState([]); const fotoKorb = fotoKorbVon(fotoKorbRoh, kasten && kasten.key);   // MOD-DATEIEN 5 : une lecture lente du Kasten PRÉCÉDENT ne remplit pas la corbeille de celui-ci

  // n°250 — « ce qu'on ajoute, on doit pouvoir le löschen — partout où on
  // upload » (Wortlaut 19.07, la même clause que les trois autres pièces).
  const delFoto = async (f) => {
    if (nichtSchreiben() || !kasten || !f) return;
    // 04.09.2026, ronde 7 — LA PHOTO EST UNE PREUVE : elle va au Papierkorb, et
    // la question le DIT au lieu de laisser croire à une destruction. Le motif
    // est obligatoire — c'est lui qu'on relira dans six mois, quand le litige
    // de Nachtrag portera sur ce qui manque au dossier.
    // 05.09.2026 · S56 — LA BOÎTE NOMME LA PIÈCE EN CLAIR. Le tableau
    // d'impact du scénario l'écrit mot pour mot : « nom de fichier + date +
    // auteur », et sa signature d'échec est « la boîte récite un UUID ». Elle
    // ne récitait pas d'UUID — elle ne disait QUE le nom de fichier. Sur un
    // Kasten qui porte six photos du même jour, « Gleisbereich.jpg » ne suffit
    // pas à savoir laquelle on est en train de retirer ; la date de prise et
    // celui qui l'a prise, si.
    const wasWeg = [f.name || tt("Foto"),
      f.ts ? dateLabel(new Date(f.ts)) : null,
      f.von || null].filter(Boolean).join(" · ");
    const a = await frage({ titel: tt("Dieses Foto wirklich entfernen?"), text: wasWeg,
      details: tt("Das Foto wandert in den Papierkorb dieses Kastens — es bleibt lesbar und kann mit Grund zurückgeholt werden."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Entfernen") });
    if (!a || !a.ok) return;
    try {
      // R21 A13 (Q37, 02.09.2026) : le retrait dit désormais QUI — même
      // `akteur` que les trois autres suppressions de ce panneau.
      await dateienRepository.fotoLoeschen(kasten.key, f.id, akteur, drole, (a.text || "").trim());
      qc.invalidateQueries({ queryKey: FOTOS_QK });
      await ladeFotoKorb();
      // Deux clés DÉJÀ traduites plutôt qu'une clé neuve : le message dit le
      // fait NOUVEAU (la pièce est rangée, pas détruite) sans inventer une
      // chaîne de plus à traduire en cinq langues.
      toast && toast(tt("Foto entfernt") + " — " + tt("Papierkorb"));
    } catch (e) { toast && toast(tt("Löschen fehlgeschlagen") + (e && e.message ? `: ${e.message}` : ""), "err"); }
  };

  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — LE PAPIERKORB DES FOTOS, DANS LE POSTFACH.
  //  Relevé de la ronde 6 : « fotoLoeschen reste un hard delete — la photo
  //  quitte le dossier sans corbeille, alors que le binaire `file:<id>` survit
  //  déjà ». La corbeille existe depuis aujourd'hui côté magasin ; sans cette
  //  liste, elle serait un tiroir sans poignée. Elle vit ICI, à l'endroit exact
  //  où la photo a disparu — pas dans un écran d'administration que le chef de
  //  chantier n'ouvre jamais.
  // ------------------------------------------------------------
  const ladeFotoKorb = async () => {
    if (!kasten) { setFotoKorb([]); return; }
    const k = kasten.key; try { const neu = await dateienRepository.fotoPapierkorb(k); setFotoKorb((alt) => fotoKorbMischen(alt, k, neu)); }   // REV-DATEIEN 1
    catch { setFotoKorb((alt) => fotoKorbMischen(alt, k, [])); }
  };
  const kastenKey = kasten && kasten.key;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { ladeFotoKorb(); }, [kastenKey]);
  const restoreFoto = async (f) => {
    if (nichtSchreiben() || !kasten || !f) return;
    const a = await frage({ titel: tt("Foto wieder ins Dossier holen — Grund ist Pflicht"), text: f.name || "",
      details: tt("Das Foto steht wieder im Kasten dieser Baustelle. Der Vorgang steht mit deinem Namen und diesem Grund im Verlauf, und die Einsatzleitung wird benachrichtigt."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Wiederherstellen") });
    if (!a || !a.ok) return;
    try {
      await dateienRepository.fotoWiederherstellen(kasten.key, f.id,
        { wer: akteur, drole, grund: (a.text || "").trim(), baustelle: kasten.title });
      qc.invalidateQueries({ queryKey: FOTOS_QK });
      await ladeFotoKorb();
      toast && toast(tt("Foto wiederhergestellt — im Verlauf dokumentiert"));
    } catch (e) { toast && toast(tt((e && e.message) || "Wiederherstellen fehlgeschlagen"), "err"); }
  };

  // ------------------------------------------------------------
  //  05.09.2026, scénarios terrain · S56 — DÉPLACER UNE PIÈCE D'UN POSTFACH
  //  À L'AUTRE.
  //  MESURÉ à l'écran : le tableau d'impact de S56 attend « le compteur des
  //  deux Postfächer bouge de −1 / +1 » ; il n'y avait aucun bouton, et la
  //  porte n'existait pas non plus. Le seul geste possible était « entfernen
  //  ici, hochladen là » — qui écrit une SUPPRESSION au Verlauf et redonne à
  //  la photo un nouvel auteur et une nouvelle heure. Une photo de chantier
  //  est une preuve : elle change de dossier, elle ne change pas d'histoire.
  //  LE CHOIX DU KASTEN VIT ICI, pas dans `frage()` : la boîte de la maison
  //  capture un TEXTE, jamais une liste — inventer un champ de sélection dans
  //  `frage()` pour un seul appelant coûterait plus cher que ces deux lignes
  //  d'état. La question, elle, garde son rôle : elle nomme la pièce, les deux
  //  chantiers, et exige le motif (le « pourquoi » de Ritter, S56 21.09 08:40).
  // ------------------------------------------------------------
  const [umzugFoto, setUmzugFoto] = useState(null);   // { id, ziel }
  const umzugZiele = useMemo(
    () => baustellen.filter((b) => b.key !== (kasten && kasten.key)),
    [baustellen, kasten]);
  const moveFoto = async (f, zielKey) => {
    if (nichtSchreiben() || !kasten || !f) return;
    const ziel = baustellen.find((b) => b.key === zielKey) || null;
    if (!ziel) { toast && toast(tt("Bitte Ziel-Baustelle wählen"), "warn"); return; }
    const a = await frage({
      titel: tt("Foto in ein anderes Baustellen-Postfach verschieben?"),
      text: f.name || "",
      details: `${kasten.title} → ${ziel.title}\n`
        + tt("Das Foto behält seinen Urheber und seine Aufnahmezeit — es wird verschoben, nicht neu hochgeladen. Beide Postfächer zählen danach eine Datei weniger bzw. mehr, und der Vorgang steht mit deinem Namen und diesem Grund im Verlauf."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Verschieben") });
    if (!a || !a.ok) return;
    try {
      await dateienRepository.fotoVerschieben(kasten.key, zielKey, f.id,
        { wer: akteur, drole, grund: (a.text || "").trim(), baustelle: ziel.title });
      qc.invalidateQueries({ queryKey: FOTOS_QK });
      setUmzugFoto(null);
      toast && toast(tt("Foto verschoben") + " — " + ziel.title);
    } catch (e) { toast && toast(tt((e && e.message) || "Verschieben fehlgeschlagen"), "err"); }
  };

  // 04.09.2026, ronde des audits · A2-11 — LA BOÎTE SE RÉDUISAIT À SON TITRE.
  // Une question réduite à son titre, dans le MÊME fichier où `delFoto` montre
  // le modèle complet : ni le décompte des pièces, ni le motif, ni ce qu'il
  // advient des fichiers. Règle de Proprietaire du 04.09 : la question dit CE QU'ON
  // PERD. Ici `lnManagementRepository.dateiLoeschen` met au PAPIERKORB (audit
  // §0.3) — la boîte ne promet donc PAS un irréversible qu'elle n'a pas ; elle
  // nomme en revanche ce qui, lui, ne revient pas tout seul : les haken LN de
  // chaque jour, à reposer à la main.
  const delLnLaeuft = useRef(false);   // M3 fix-gros2 n°23 : pas de double appui
  const delLn = async () => {
    if (nichtSchreiben() || !kasten) return;
    if (fix && delLnLaeuft.current) return;
    const cur = await sGet("state:ln", {});
    const prefix = `${kasten.weekTag}|${kasten.bi}|`;
    const zuLoeschen = Object.keys(cur).filter((k) => k.indexOf(prefix) === 0 && cur[k] && cur[k].fileId);
    const a = await frage({
      titel: tt("Leistungsnachweis dieser Baustelle wirklich entfernen?"),
      text: `${kasten.title || "—"} · ${zuLoeschen.length} ${tt("LN-Datei(en)")}`,
      gefahr: true,
      details: tt("Die LN-Dateien wandern in den Papierkorb des LN-Managements und bleiben abrufbar. Die LN-Haken ALLER Einsatztage dieser Baustelle werden gelöscht und müssen von Hand neu gesetzt werden."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Ja, LN entfernen"),
    });
    if (!a || !a.ok) return;
    let entfernt = 0;   // M3 fix-gros2 n°23 : ce qui est DÉJÀ parti au Papierkorb, à dire si la suite cède
    if (fix) { if (delLnLaeuft.current) return; delLnLaeuft.current = true; }
    try {
      for (const k of zuLoeschen) {
        await lnManagementRepository.dateiLoeschen({ key: k, rec: cur[k], akteur, baustelle: kasten.title, art: "ln", grund: (a.text || "").trim() });
        entfernt += 1;
      }
      if (fix && !entfernt) { toast && toast(tt("Keine LN-Datei entfernt — die LN-Haken bleiben."), "warn"); return; }
      planSchreiben(updateWeek, kasten.wi, (ww) => { const b = ww.blocks[kasten.bi]; if (!b) return; b.days.forEach((D) => { if (D) D.ln = ""; }); });   // P016-F5
      if (setLnState) setLnState(await sGet("state:ln", {}));
      toast && toast(tt("Leistungsnachweis entfernt"));
    } catch (e) {
      if (fix && entfernt) { if (setLnState) setLnState(await sGet("state:ln", {}).catch(() => cur)); toast && toast(`${tt("Löschen fehlgeschlagen")} — ${entfernt}/${zuLoeschen.length} ${tt("LN-Datei(en) bereits im Papierkorb, die LN-Haken bleiben.")}${e && e.message ? ` ${e.message}` : ""}`, "err"); return; }
      toast && toast(tt("Löschen fehlgeschlagen") + (e && e.message ? `: ${e.message}` : ""), "err");
    } finally { delLnLaeuft.current = false; }
  };

  // 04.09.2026, ronde des audits · A2-12 — DE L'ARGENT, SOUS UN TITRE SEUL.
  // `rechnungRepository.aufheben` n'a AUCUNE corbeille (audit §0.3) : le lien
  // entre cette Baustelle et sa facture disparaît pour de bon, et avec lui les
  // coches RE de chaque jour. La règle du 04.09 exige alors les deux moitiés —
  // « Bist du sicher ? » ET la phrase qui dit que c'est irréversible — avec le
  // montant NOMMÉ, parce que c'est lui que la Statistik cessera de compter.
  const delRechnung = async () => {
    if (nichtSchreiben() || !kasten) return;
    const summe = rechnungen.reduce((s, r) => s + (Number(r.brutto != null ? r.brutto : r.betrag) || 0), 0);
    const nrn = rechnungen.map((r) => r.nr).filter(Boolean).join(", ") || clean(kasten.rechnr) || "—";
    // 16.10.2026 · BUGS-947 S100-8 — LA BOITE NE COMPTAIT QUE LE REGISTRE.
    // Une recette saisie a la main vit dans `fin.rechnungen` (defaut n°278,
    // bloc ci-dessus) et s'affiche sur CETTE page : la boite annoncait donc
    // un montant plus petit, ou aucun, a cote d'une ligne 🧾 bien visible.
    // Elle ne les ADDITIONNE pas pour autant — `aufheben` ne touche que la
    // Zuordnung du registre, les manuelles restent entieres. Les ajouter a
    // `summe` dirait qu'elles disparaissent : ce serait un second defaut.
    // Elles sont NOMMEES a part, avec ce qui leur arrive : rien.
    const manuellSumme = manuelleRechnungen.reduce((s, r) => s + (Number(r.brutto != null ? r.brutto : r.betrag) || 0), 0);
    // 23.09.2026 (Gate Sweep ⑤) — et le MOTIF, que la porte exige depuis le
    // 17.09. Avec `eingabe`, la boîte répond `{ ok, text }`.
    const a = await frage({
      titel: tt("Rechnungs-Zuordnung dieser Baustelle wirklich entfernen?"),
      text: `${kasten.title || "—"} · ${tt("Rechnung")} ${nrn}${summe > 0 ? " · " + eurG(summe) : ""}`
        + (manuellSumme > 0 ? `\n${tt("manuell erfasst")}: ${eurG(manuellSumme)} (${tt("unverändert")})` : ""),
      gefahr: true,
      details: tt("Die Rechnung bleibt im Rechnungsausgang bestehen — nur ihre Zuordnung zu dieser Baustelle verschwindet, zusammen mit dem Häkchen „RE“ (Rechnung) an allen Einsatztagen. Dieser Schritt ist unwiderruflich: die Zuordnung muss von Hand neu gesetzt werden."),
      okLabel: tt("Ja, Zuordnung entfernen"),
      eingabe: { label: tt("Grund"), pflicht: true },
    });
    if (!a || !a.ok) return;
    try {
      await rechnungRepository.aufheben(postfachAufhebenArgs({ kasten, akteur, grund: a.text }, schalterAn(RECHNUNG_AUFHEBEN_NR_SCHALTER)));   // M10-L 06.12 (B2 T1) : AN = la Nr. du Kasten part (Verlauf + motif) ; AUS = l'appel d'hier
      planSchreiben(updateWeek, kasten.wi, (ww) => { const b = ww.blocks[kasten.bi]; if (!b) return; b.rechnr = ""; b.days.forEach((D) => { if (D) D.re = ""; }); });
      toast && toast(tt("Rechnungs-Zuordnung entfernt"));
    } catch (e) { toast && toast(tt("Löschen fehlgeschlagen") + (e && e.message ? `: ${e.message}` : ""), "err"); }
  };

  // 04.09.2026, ronde des audits · A2-13 — LE TITRE SEUL CACHAIT DEUX GESTES
  // DIFFÉRENTS. Un Beleg venu d'une Anfrage MA est seulement DÉTACHÉ ; un Beleg
  // saisi ici (`direkt`) part, lui, avec sa pièce. La même boîte annonçait les
  // deux de la même façon. Elle dit maintenant lequel des deux a lieu, avec le
  // montant.
  //
  // ------------------------------------------------------------
  //  n°436 (11.09.2026) — L'ORDRE FABRIQUAIT L'ORPHELIN, ET LA BOÎTE MENTAIT.
  //
  //  Mesuré cinq fois sur le staging : après « Ja, Beleg löschen », la ligne
  //  quittait le dossier, aucun toast ne venait, le Papierkorb des Tankbelege
  //  restait vide et la pièce dormait entière dans le magasin. Invisible
  //  partout, présente nulle part : un orphelin.
  //
  //  DEUX FAUTES, et toutes deux vivent ICI.
  //
  //  ① L'ORDRE. La Zuordnung — le SEUL fil qui rattache ce Beleg à cette
  //     Baustelle, et donc le seul chemin par lequel l'écran le retrouve —
  //     était coupée EN PREMIER. Tout ce qui échouait ensuite laissait donc
  //     une pièce sans aucune porte. On fait l'inverse : la pièce entre
  //     d'abord au Papierkorb (là, elle a une porte de retour), sa pièce
  //     jointe est mise de côté ensuite, et le fil n'est coupé qu'en DERNIER.
  //     Un échec à n'importe quel maillon laisse maintenant le Beleg
  //     retrouvable, jamais nulle part.
  //
  //  ② LE SILENCE. Un seul `catch` pour trois portes : quand l'une d'elles
  //     tombait, personne ne savait laquelle, et le message ne disait rien
  //     de plus qu'« échec ». Chaque maillon porte son nom, et le toast le
  //     prononce — succès comme échec, jamais rien.
  //
  //  Et le mot « unwiderruflich » : il était faux depuis le 04.09. Un
  //  Tankbeleg direkt ne se détruit pas, il va au Papierkorb des Tankbelege
  //  et se restaure avec un motif (n°430). La boîte le dit désormais.
  // ------------------------------------------------------------
  const delTankbeleg = async (b) => {
    if (nichtSchreiben() || !b) return;
    const belegVor = ((fuelreq && fuelreq.belege) || []).find((x) => x.id === b.belegId);
    const direkt = !!(belegVor && belegVor.direkt);
    const antwortBeleg = await frage({
      titel: tt("Diesen Tankbeleg wirklich entfernen?"),
      text: `${b.maName || "—"} · ${eurG(b.belegBetrag)}${kasten && kasten.title ? " · " + kasten.title : ""}`,
      gefahr: true,
      details: direkt
        ? tt("Dieser Beleg wurde hier erfasst: er wandert mit seiner Datei in den Papierkorb der Tankbelege und lässt sich dort mit Grund wiederherstellen. Der Betrag zählt ab sofort nicht mehr auf die Kraftstoffkosten dieser Baustelle.")
        : tt("Der Beleg gehört zu einer Kraftstoff-Anfrage des Mitarbeiters: nur die Zuordnung zu dieser Baustelle wird aufgehoben, der Beleg und seine Datei bleiben bestehen. Der Betrag zählt danach nicht mehr auf diese Baustelle."),
      okLabel: direkt ? tt("Ja, Beleg löschen") : tt("Ja, Zuordnung aufheben"),
      // 17.09.2026 (Gate Sweep ⑤) — CE BELEG PORTE DE L'ARGENT : ce qui le
      // detache d'un chantier dit pourquoi, et la boite rend alors
      // `{ ok, text }` (un objet est toujours vrai : on lit `ok`).
      eingabe: { label: tt("Grund"), pflicht: true },
    });
    if (!antwortBeleg || !antwortBeleg.ok) return;
    const belegGrund = String(antwortBeleg.text || "").trim();
    // Le maillon en cours, pour que l'échec dise LEQUEL a cédé.
    let schritt = tt("Papierkorb");
    try {
      const belegObj = belegVor;
      if (belegObj && belegObj.direkt) {
        // ① la pièce entre au Papierkorb — c'est seulement maintenant que le
        //    journal a le droit de dire « au Papierkorb ».
        await kraftstoffRepository.tankbelegDirektLoeschen({ belegId: b.belegId, akteur, grund: belegGrund });
        // ② sa pièce jointe est détachée et gardée (n°430 : rien n'est effacé).
        if (belegObj.dateiId) {
          schritt = tt("Datei");
          await lnManagementRepository.tankbelegDateiLoeschen({ belegId: b.belegId, dateiId: belegObj.dateiId, akteur, grund: belegGrund });
        }
      }
      // ③ le fil vers cette Baustelle est coupé en dernier.
      schritt = tt("Zuordnung");
      await lnManagementRepository.tankbelegAufheben({ belegId: b.belegId, akteur, baustelle: kasten.title, grund: belegGrund });
      qc.invalidateQueries({ queryKey: ["ln", "fuelreq"] });
      qc.invalidateQueries({ queryKey: ["kraftstoff"] });
      toast && toast(direkt ? tt("Tankbeleg entfernt") + " — " + tt("Papierkorb") : tt("Tankbeleg entfernt"));
    } catch (e) {
      // L'écran garde ce qui a déjà été fait : on relit avant de rendre la main.
      qc.invalidateQueries({ queryKey: ["ln", "fuelreq"] });
      qc.invalidateQueries({ queryKey: ["kraftstoff"] });
      toast && toast(`${tt("Löschen fehlgeschlagen")} (${schritt})${e && e.message ? `: ${e.message}` : ""}`, "err");
    }
  };

  // 22.10.2026 · SIM5 X05 — le refus ne depend PAS de `updateWeek` : un mode de
  // lecture n'est pas un refus de droit. 27.10.2026 (Release 3.1) : il ne
  // s'affiche plus « a demeure, avant le clic », seulement apres un geste
  // d'ecriture tente (`nichtSchreiben`, plus haut).
  const refusZeile = wacheFehler && schreibVersuch
    ? <p className="hint orange" role="status" data-testid="dateien-postfach-schreibwache-refus">🔒 {wacheFehler}</p>
    : null;

  if (!baustellen.length)
    return <div className="empty">{refusZeile}{tt(oderLuecke("Keine Baustelle vorhanden.", QUELLE.plan))}</div>;

  const zeitraum = kasten
    ? (kasten.von && kasten.bis
        ? (kasten.von.getTime() === kasten.bis.getTime() ? dateLabel(kasten.von) : `${dateLabel(kasten.von)} – ${dateLabel(kasten.bis)}`)
        : "")
    : "";

  const body = (
    <div className="ln-mgmt rf-dispo-postfach" data-anker="postfach">{!embedded && <LnPostfachPanel data={data} lnState={lnState} oeffnen={baustelleOeffnen} />}
      {refusZeile}
      {/* Sélecteur de Baustelle (masqué quand ouvert pour une Baustelle précise) */}
      {!props.baustelleKey &&
        <div className="plan-toolbar feld-reihe no-print">
          <label className="lbl">
            {tt("Suche")}
            <FilterSuche label={tt("Suche")} wert={suche} setzen={setSuche}
              platzhalter={tt("Baustelle, Kunde, A-Nr …")} />
          </label>
          <label className="lbl grow">
            🗂 {tt("Baustelle")}
            <JosanWahl className="inp w-text" value={sel} onChange={(e) => setSel(e.target.value)}>
              {postfachGeordnet(gefiltert).map((b) => (
                <option key={b.key} value={b.key}>
                  {b.title}{b.kw ? ` · KW ${b.kw.kw}` : ""}{b.von ? ` · ${dateLabel(b.von)}` : ""}{b.kunde ? ` · ${b.kunde}` : ""}
                </option>))}
              {!gefiltert.length && <option value="">{tt("Keine Treffer")}</option>}
            </JosanWahl>
          </label>
          {suche && <span className="fns">{gefiltert.length}/{baustellen.length}</span>} {(() => { const nb = postfachNachbarn(baustellen, sel); if (!nb.hier) return null; return ( <span className="wm-navi" role="group" aria-label={tt("Kalenderwoche dieser Baustelle")} data-ordnung="postfach-kw" style={{ marginLeft: 0, flexBasis: "100%", flexWrap: "wrap" }}> <button type="button" className="wm-navi-knopf" disabled={!nb.vorige} aria-label={tt("Vorige Woche dieser Baustelle")} title={nb.vorige ? nb.vorige.kwText : tt("Keine frühere Woche dieser Baustelle")} onClick={() => nb.vorige && setSel(nb.vorige.key)}>◀</button> <span className="wm-kw">{nb.hier.kw ? `KW ${nb.hier.kw.kw}` : "—"}</span> <button type="button" className="wm-navi-knopf" disabled={!nb.naechste} aria-label={tt("Nächste Woche dieser Baustelle")} title={nb.naechste ? nb.naechste.kwText : tt("Keine spätere Woche dieser Baustelle")} onClick={() => nb.naechste && setSel(nb.naechste.key)}>▶</button> <button type="button" className="wm-navi-knopf" disabled={!nb.dieseKw || nb.dieseKw.key === sel} title={nb.dieseKw ? tt("Zur laufenden Woche dieser Baustelle") : tt("Diese Baustelle hat in der laufenden Woche keinen Kasten")} onClick={() => nb.dieseKw && setSel(nb.dieseKw.key)}>{tt("Diese KW")}</button> <span className="wm-range">{(nb.hier.kwText.split(" · ")[1] || "")}{` · ${nb.anzahl} ${nb.anzahl === 1 ? tt("Woche") : tt("Wochen")} ${tt("dieser Baustelle")}`}</span> </span>); })()}
          {embedded && onClose && <button className="btn-ghost" style={{ marginLeft: "auto" }} onClick={onClose}>✕ {tt("Schließen")}</button>}
        </div>}

      {!kasten ? <div className="empty">{tt("Baustelle nicht gefunden.")}</div> : <>
        {fix && <LeseFehlerHinweis quelle={[NOTATION_KEY, ANSCHLAEGE_KEY, SAKRA_KANAL_KEY, ...(postfachBetraegeSichtbar(drole) ? ["state:finanzen"] : [])]} fehler={leseFehlerQs.length > 0} className="hint"
          onErneut={() => Promise.all([notationQ, nkQ, anschlaegeQ, klaerQ, ukQ, fgQ, kanalQ, dokAbgQ, reZuordnungQ, finQ].map((q) => q.refetch()))}
          text={tt("Teile dieses Dossiers konnten nicht geladen werden — ein leerer Abschnitt ist also nicht unbedingt leer.")} />}
        {namensGleiche > 0 &&
          <div className="hint" role="note" data-anker="postfach.namensgleich">
            {tt("Weitere Baustellen tragen denselben Namen. Unterkunft, Fahrgemeinschaften, Sakra-Kanal, Material vor Ort und Stellungnahmen werden über den Namen zugeordnet und können auch zu ihnen gehören.")}</div>}
        {/* ---------- Kopf ---------- */}
        {/* La bordure d'accent doit se VOIR : le critere du lot est 3:1 pour un
    element non textuel. L'or de la marque (--akzent) ne rend que 2,15:1
    sur la carte blanche — defaut deja present en theme clair, mesure par
    le banc. --akzent-tx est le MEME or a une force lisible, defini dans
    les deux themes ; la teinte ne change pas, seule sa force. */}
        <div className="ln-card" style={{ borderColor: "var(--akzent-tx)" }}>
          <div className="ln-card-h">
            <b className="ln-card-t" style={{ fontSize: "var(--fs-xl)" }}>🛠 {kasten.title}</b>
            {ln && <span className={"wchip " + (ln.komplett ? "green" : "amber")}>{ln.komplett ? "✓ " + tt("LN & RE komplett") : tt("offen")}</span>}
            <span className="grow" />
            {kasten.rechnr && <span className="wchip blue">🧾 {kasten.rechnr}</span>}
          </div>
          <div className="ln-card-g">
            {[kasten.kunde, kasten.addr, (kasten.anrs || []).join(", "), zeitraum].filter(Boolean).join(" · ")}
          </div>
          {/* 11.09.2026 · ORDRE DE PROPRIETAIRE — « le Baustellen-Postfach doit
              pouvoir être téléchargeable ». TOUT le dossier part en une seule
              archive : les Leistungsnachweise, les Tankbelege (chacun pouvant
              porter plusieurs pièces) et les photos du chantier, plus un
              inventaire en PDF qui dit ce que l'archive contient et NOMME ce
              dont le binaire a disparu. Même bouton, même journal, que pour le
              Fahrzeugpostfach. */}
          <div className="kf-lt-akt no-print" style={{ marginTop: 8 }}>
            <PostfachDownload art="baustelle" titel={kasten.title} akteur={akteur} drole={drole}
              toast={toast} stuecke={postfachStuecke} />
          </div>
          {/* ============================================================
              PHASE C · 29.09.2026 (clause 219) — LES TROIS PORTES DU DOSSIER.

              Le concept ouvre l'Akte « depuis Baustellen-Postfach » (section
              4A), et la Checkliste comme la Kontrolle « depuis le chantier »
              (updates 3 et 4). C'est ici : la carte qui porte déjà le nom du
              chantier, ses numéros et son archive.

              CHAQUE GESTE DIT POURQUOI IL REFUSE. `phaseCOeffnen` rend un
              refus nommé quand la clé manque, et le `title` porte le motif
              AVANT le clic — c'est la règle du 09.08 et ce que le banc
              `audit-knopf-ohne-grund` mesure. Un bouton grisé sans phrase est
              le défaut que cette maison a fermé partout ailleurs.
              ============================================================ */}
          {/* 07.10.2026 · LES TROIS PORTES PORTENT UNE ANCRE, et c'est une
              correction. Les chapitres du Tutorial du Qualitätsmanagements
              commençaient sur les écrans qui vivent DERRIÈRE ces boutons
              (`kontrolle.*`, `akte.audit-*`). Le moteur se rend à la vue du
              chapitre et s'arrête : sans ancre sur la porte, aucun pas ne
              pouvait ni la montrer ni la franchir, et dix-sept pas sur
              dix-neuf restaient muets, sans halo et sans « fehlt ». L'ancre
              est à l'HÔTE, elle se pose donc ici et non dans la donnée du
              chapitre qui la cite. */}
          <div className="kf-lt-akt no-print" style={{ marginTop: 8 }}>
            <button type="button" className="btn-ghost" disabled={!kasten.key} data-anker="bau-postfach.akte"
              title={kasten.key ? tt("Akte dieser Baustelle öffnen") : tt("Ohne Baustelle lässt sich der Schirm nicht öffnen.")}
              onClick={() => phaseCTor(PHASEC_SCHIRME.AKTE)}>{tt("Akte")}</button>
            <button type="button" className="btn-ghost" disabled={!kasten.key} data-anker="bau-postfach.checkliste"
              title={kasten.key ? tt("Baustellen-Checkliste dieser Akte öffnen") : tt("Ohne Baustelle lässt sich der Schirm nicht öffnen.")}
              onClick={() => phaseCTor(PHASEC_SCHIRME.CHECKLISTE)}>{tt("Checkliste")}</button>
            <button type="button" className="btn-ghost" disabled={!kasten.key} data-anker="bau-postfach.kontrolle"
              title={kasten.key ? tt("Baustellenkontrolle für diese Baustelle vorbereiten") : tt("Ohne Baustelle lässt sich der Schirm nicht öffnen.")}
              onClick={() => phaseCTor(PHASEC_SCHIRME.KONTROLLE)}>{tt("Kontrolle vorbereiten")}</button>
          </div>
          {phaseCFehler && <div className="ln-warn" role="alert">{phaseCFehler}</div>}
          {/* n°107 : les numéros de FACTURATION — la Rechnung s'écrit sans
              chercher : A-Nr + Projekt-Nr (tous les clients), Share-ID +
              SAP-Nr (Projekte Fahrwegdienst/FWD). */}
          {((kasten.pnrs || []).length > 0 || (kasten.shareIds || []).length > 0 || (kasten.saps || []).length > 0) &&
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
              {(kasten.pnrs || []).map((n) => <span key={"p" + n} className="wchip blue" title={tt("Projektnummer")}>📋 {tt("Projekt")}: {n}</span>)}
              {(kasten.shareIds || []).map((n) => <span key={"s" + n} className="wchip amber" title={tt("Share-ID-Nummer (Fahrwegdienst)")}>{tt("🔗 Share-ID:")} {n}</span>)}
              {(kasten.saps || []).map((n) => <span key={"a" + n} className="wchip amber" title={tt("SAP-Nummer (Fahrwegdienst)")}>{tt("🗂 SAP:")} {n}</span>)}
            </div>}
          {team.length > 0 &&
            <div className="ln-card-z" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
              {team.map((m) => {
                const ma = maByName(sd, m.name);
                return (
                  <span key={m.name} className="team-pill" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <span className="bp-name">👷 {m.name}{m.funktion ? <em className="fns" style={{ fontStyle: "normal" }}> · {m.funktion}</em> : null}</span>
                    <span className="kontakt-akt"><ContactActions name={m.name} tel={(ma && ma.tel) || ""} mail={(ma && ma.email) || ""} size="sm" showLabel={false} /></span>
                  </span>);
              })}
            </div>}
        </div>

        {/* ---------- Dokument hinzufügen (LN / Rechnung / Tankbeleg + Einsatzzeitraum) ---------- */}
        {kannSchreiben && (
          <AktionenPanel key={kasten.key} kasten={kasten} week={week} weeks={weeks} akteur={akteur} drole={drole}
            rechnreg={rechnreg} updateWeek={updateWeek} setLnState={setLnState} toast={toast} artWahl={artWahl} onArt={setArtWahl} />
        )}

        {/* ---------- Leistungsnachweise + Rechnung ---------- */}
        <Sec ic="✅" t="LEISTUNGSNACHWEISE & RECHNUNG"
          chip={ln ? <span className={"wchip " + (ln.komplett ? "green" : "amber")}>{tt("ohne LN")}: {ln.ohneLn} · {tt("ohne RE")}: {ln.ohneRe}</span> : null}
          sub="Jeder Einsatztag: Leistungsnachweis (LN) und Rechnungsfreigabe (RE). Der zugeordnete Rechnungs-Beleg steht unten.">
          {ln && ln.tage.length
            ? <div className="table-scroll tbl-karten"><table className="tbl">
                <thead><tr><th>{tt("Tag")}</th><th>{tt("A-Nr.")}</th><th>{tt("Status")}</th>
                  <th className="r">LN</th><th className="r">RE</th><th>{tt("Datei")}</th>
                  <th>{tt("Zugeordnet von")}</th></tr></thead>
                <tbody>{ln.tage.map((t) => (
                  <tr key={t.d}>
                    <td className="b" data-l={tt("Tag")}>{tt(DAYS_S[t.d])} {t.dd ? dateLabel(t.dd) : ""}</td>
                    <td className="mono" data-l={tt("A-Nr.")}>{t.anr || "—"}</td>
                    <td className="fns" data-l={tt("Status")}>{t.status || "—"}</td>
                    <td className="r" data-l="LN"><span style={{ color: t.ln ? "var(--st-ok)" : "var(--st-gefahr)", fontWeight: 800 }}>{t.ln ? "✓" : "—"}</span></td>
                    <td className="r" data-l="RE"><span style={{ color: t.re ? "var(--st-ok)" : "var(--st-warn)", fontWeight: 800 }}>{t.re ? "✓" : "—"}</span></td>
                    <td data-l={tt("Datei")}>{t.lnDatei ? <button className="linkbtn" onClick={() => dl(t.lnDatei, t.lnName || tt("Leistungsnachweis"))}>📎 {tt("öffnen")}</button> : <span className="fns">—</span>}</td>
                    <td className="fns" data-l={tt("Zugeordnet von")}>{t.lnHerkunft || "—"}</td>
                  </tr>))}</tbody></table></div>
            : <div className="empty">{tt("Keine Einsatztage.")}</div>}
          {canLn && kannSchreiben && ln && ln.tage.some((t) => t.ln || t.lnDatei) &&
            <div style={{ marginTop: 6 }}><button className="linkbtn" data-anker="lnb-datei-loeschen" style={{ color: "var(--st-gefahr)" }} onClick={delLn}>🗑 {tt("LN entfernen")}</button></div>}

          {/* ============================================================
              30.09.2026 · Wortlaut 266 — LE MÊME DOSSIER, VU D'ICI.
              « si le zuordnung est fait ds l un des 2 module..le sortierung se
              fait automatiquement dans lautre » : il n'y a pas deux rangements
              à tenir d'accord, il n'y en a qu'un. Ce volet lit la lecture
              commune (`modules/ln/postfach.js`) restreinte à ce Kasten, avec
              les mêmes états, les mêmes gestes et la MÊME porte de Zuordnung,
              préremplie par le chantier ouvert — qui propose, et ne prouve
              rien. La table ci-dessus reste : elle dit le haken LN/RE du plan,
              jour par jour, ce qui n'est pas la même question.
              ============================================================ */}
          {/* L'ANCRE DE LA PORTE, ET ELLE EST À ELLE. Le registre des écrans
              refuse qu'une ancre d'écran serve aussi d'ancre de porte : une
              recette qui vise l'entrée doit pouvoir la distinguer de ce qui
              est dedans. Celle-ci nomme le volet de CE chantier. */}
          <h4 className="ln-h4" data-anker="bau-postfach-ln">{tt("LEISTUNGSNACHWEIS-POSTFACH")}</h4>
          <LnPostfach
            data={data} stammdaten={data && data.stammdaten}
            /* `lnState` arrive en prop de cet écran avec `{}` pour défaut ;
               `null` rétablit la différence entre « pas lu » et « lu, vide ». */
            lnState={props.lnState != null ? props.lnState : null}
            /* 01.10.2026 · L3b — le radar lit le plan lui-même (palier 3,
               §7), restreint à ce Kasten : seuls le constat de la Durchführung
               ou la confirmation motivée du manager font une attente. */
            baustelleKey={kasten.key} eingebettet
            drole={drole} akteur={akteur}
            schreibRechte={(sd && sd.schreibrechte) || null}
            toast={toast}/>

          <h4 className="ln-h4">{tt("RECHNUNG")}</h4>
          {rechnungen.length
            ? rechnungen.map((r, i) => {
                const hk = reHerkunftFuer(r.nr);
                const dmit = doppeltMitFuerNr(r.nr);
                return (
                <div key={r.nr || i} className="drow klickbar" title={tt("Rechnung öffnen")}
                  {...klickbar(() => reLesen(r, hk, dmit, false))}>
                  <span className="b w150">🧾 {r.nr || "—"}</span>
                  <span className="fns">{r.anr || ""}{r.kunde ? ` · ${r.kunde}` : ""}</span>
                  <span className="grow" />
                  <span className="mono">{eurG(r.brutto != null ? r.brutto : r.betrag)}</span>
                  {r.status && <span className="wchip blue">{r.status}</span>}
                  {hk.text && <span className="fns">· {hk.text}</span>}
                  {hk.fremd && <span className="wchip amber">⚠ {tt("Protokoll nennt eine andere Rechnung")}: {hk.fremd}</span>}
                  {dmit.length > 0 && <span className="wchip red">⚠ {tt("Dieselbe Rechnung liegt auch auf:")} {dmit.join(", ")} — {tt("Betrag wird pro-rata geteilt")}</span>}
                </div>);})
            : !manuelleRechnungen.length && <LeereListeOderFehler quelle={["state:rechnreg", "state:finanzen"]} className="fns"><div className="fns">{kasten.rechnr
                ? tt("Rechnungs-Nr. am Kasten hinterlegt — keine Registerzeile gefunden.")
                : tt("Noch keine Rechnung zugeordnet.")}</div></LeereListeOderFehler>}
          {/* n°278 : les recettes saisies à la main — même bloc, même page. */}
          {manuelleRechnungen.map((r, i) => {
            const hk = reHerkunftFuer(r.nr);
            return (
            <div key={"man" + (r.id || r.nr || i)} className="drow klickbar" title={tt("Rechnung öffnen")}
              {...klickbar(() => reLesen(r, hk, [], true))}>
              <span className="b w150">🧾 {r.nr || "—"}</span>
              <span className="wchip amber">{tt("manuell erfasst")}</span>
              <span className="fns">{r.anr || ""}{r.von ? ` · ${r.von}${r.bis && r.bis !== r.von ? `–${r.bis}` : ""}` : ""}</span>
              <span className="grow" />
              <span className="mono">{eurG(r.betrag)}</span>
              <span className="wchip blue">{r.bezahlt ? tt("bezahlt") : tt("offen")}</span>
              {hk.text && <span className="fns">· {hk.text}</span>}
              {hk.fremd && <span className="wchip amber">⚠ {tt("Protokoll nennt eine andere Rechnung")}: {hk.fremd}</span>}
            </div>);})}
          {canRech && kannSchreiben && !!(kasten.rechnr || (fix ? reZuRec : rechnungen.length)) && /* M3 fix-gros2 n°24 : seulement s'il y a une Zuordnung à retirer */
            <div style={{ marginTop: 6 }}><button className="linkbtn" data-anker="lnb-rechnung-manuel-zeitraum-anr" style={{ color: "var(--st-gefahr)" }} onClick={delRechnung}>🗑 {tt("Rechnungs-Zuordnung entfernen")}</button></div>}
        </Sec>

        {/* ---------- Kraftstoff & Tankbelege ---------- */}
        <Sec ic="⛽" t="KRAFTSTOFF & TANKBELEGE"
          chip={<span className="wchip blue">{eurG(kraftstoff.betrag)}</span>}
          sub="Genehmigte Kraftstoff-Anfragen dieser Baustelle (aus den Fahrten „mit Auto“) und die zugeordneten Tankbelege.">
          <div className="kpis">
            <div className="kpi"><div className="ka" style={{ background: "var(--akzent)" }} /><div className="kpi-row"><div className="kv">{Math.round(kraftstoff.km)} km</div></div><div className="kl">{tt("Strecke")}</div></div>
            {kraftstoff.hatLiter && <div className="kpi"><div className="ka" style={{ background: "var(--st-info)" }} /><div className="kpi-row"><div className="kv">{(Math.round(kraftstoff.liter * 10) / 10).toLocaleString(activeLocale())} L</div></div><div className="kl">{tt("Verbrauch")}</div></div>}
            <div className="kpi"><div className="ka" style={{ background: "var(--st-warn)" }} /><div className="kpi-row"><div className="kv">{eurG(kraftstoff.betrag)}</div></div><div className="kl">{tt("Kosten")}</div></div>
            <div className="kpi"><div className="ka" style={{ background: "var(--st-neutral)" }} /><div className="kpi-row"><div className="kv">{kraftstoff.belege.length}</div></div><div className="kl">{tt("Tankbelege")}</div></div> </div> <div className="lnp-g-kopf" data-ordnung="postfach-kraftstoff-ausgabe" style={{ marginTop: "var(--sp-3)", justifyContent: "space-between" }}> <h5>{tt("Ausgabe")} ({kraftstoff.anfragenAnzahl || 0})</h5> <span className="lnp-zahl"><b>{eurG(kraftstoff.betrag)}</b>{tt("genehmigte Kraftstoff-Anfragen dieser Baustelle")}</span> </div> <div className="lnp-g-kopf" data-ordnung="postfach-kraftstoff-rueckgabe" style={{ margin: "var(--sp-3) 0 var(--sp-2)", justifyContent: "space-between" }}> <h5>{tt("Rückgabe")} ({kraftstoff.belege.length})</h5> <span className="lnp-zahl">{tt("zugeordnete Tankbelege")}</span>
          </div>
          {kraftstoff.belege.length
            ? kraftstoff.belege.map((b) => (
                <div key={b.belegId} className="drow">
                  <span className="b w150">⛽ {b.maName || "—"}</span>
                  <span className="mono">{eurG(b.belegBetrag)}</span>
                  <span className="grow fns">{b.note ? "📝 „" + b.note + "“" : (b.fahrt || "")}
                    {b.herkunft ? " · " + b.herkunft : ""}</span>
                  {/* 05.09.2026 — S51 : TOUTES les pièces du Beleg, pas
                       seulement la première. Un ticket photographié puis
                       scanné vit en deux fichiers sur UN Beleg (Bloc 16 /
                       n°249) ; le dossier n'en ouvrait qu'un. Le montant, lui,
                       reste celui du Beleg — une pièce de plus n'ajoute pas un
                       euro. */}
                  {(b.dateien && b.dateien.length ? b.dateien : [b.dateiId].filter(Boolean))
                    .map((fid, i, alle) => (
                      <button key={fid} className="linkbtn"
                        onClick={() => dl(fid, tt("Tankbeleg"))}>
                        📎 {alle.length > 1 ? `${i + 1}/${alle.length}` : tt("öffnen")}
                      </button>))}
                  {canTank && kannSchreiben && <button aria-label={tt("Tankbeleg entfernen")} className="linkbtn" style={{ color: "var(--st-gefahr)" }} data-anker="kraftstoff-postfach-entfernen" title={tt("Tankbeleg entfernen")} onClick={() => delTankbeleg(b)}>🗑</button>}
                </div>))
            : <LeereListeOderFehler quelle={["state:fuelreq", "state:tankbelegzuordnung"]} className="fns"><div className="fns">{tt("Keine Tankbelege diesem Kasten zugeordnet.")}</div></LeereListeOderFehler>}
        </Sec>

        {/* ---------- Material ---------- */}
        <Sec ic="📦" t="MATERIAL" chip={<span className="wchip slate">{material.length}</span>}
          sub="Das vom Einsatzleiter je Tag geplante Material — mit Menge, Status und Standort.">
          {material.length
            ? <div className="table-scroll tbl-karten"><table className="tbl">
                <thead><tr><th>{tt("Tag")}</th><th>{tt("Material")}</th><th className="r">{tt("Menge")}</th><th>{tt("Status")}</th><th>{tt("Standort")}</th></tr></thead>
                <tbody>{material.map((m, i) => (
                  <tr key={i}><td className="b" data-l={tt("Tag")}>{tt(DAYS_S[m.d])} {m.dd ? dateLabel(m.dd) : ""}</td>
                    <td data-l={tt("Material")}>{m.name || "—"}</td><td className="r mono" data-l={tt("Menge")}>{m.menge ? (m.menge + (m.einheit ? " " + m.einheit : "")) : "—"}</td>
                    <td className="fns" data-l={tt("Status")}>{m.status || "—"}</td><td className="fns" data-l={tt("Standort")}>{m.standort || "—"}</td></tr>))}</tbody></table></div>
            : <div className="fns">{tt("Kein Material geplant.")}</div>}
        </Sec>

        {/* ---------- Material aktuell vor Ort (QR-Verfolgung) ----------
            17.09.2026 — cette section et « FOTOS » portaient le MÊME « 📷 » et
            se suivent à l'écran : l'œil comme la sonde prenaient l'une pour
            l'autre. Un pictogramme propre lève l'ambiguïté. */}
        {matVorOrt.length > 0 && (
          <Sec ic="🧰" t="MATERIAL AKTUELL VOR ORT (QR)"
            chip={<span className={"wchip " + (matVorOrt.some((o) => o.ueberfaellig) ? "red" : "amber")}>{matVorOrt.length}</span>}
            sub="Aus dem Lager auf DIESE Baustelle ausgegeben und noch nicht zurück — per QR verfolgt. „⏰“ = Einsatz laut Plan vorbei ODER letzter Stand älter als 7 Tage — dringend zurückholen.">
            <div className="table-scroll tbl-karten"><table className="tbl">
              <thead><tr><th>{tt("Material")}</th><th>{tt("Code")}</th><th className="r">{tt("Menge")}</th><th>{tt("seit")}</th></tr></thead>
              <tbody>{matVorOrt.map((o, i) => (
                <tr key={i}><td className="b" data-l={tt("Material")}>{o.ueberfaellig ? "⏰ " : ""}{o.name}</td>
                  <td className="mono fns" data-l={tt("Code")}>{o.code}</td><td className="r tnum" data-l={tt("Menge")}>{o.menge}{o.inPruefung > 0 ? ` · ${o.inPruefung} ${tt("in Prüfung")}` : ""}</td>
                  <td className="fns" data-l={tt("seit")}>{o.seit ? dateLabel(new Date(o.seit)) : "—"}</td></tr>))}</tbody>
            </table></div>
          </Sec>
        )}

        {/* ---------- Fotos ---------- */}
        <Sec ic="📷" t="FOTOS" chip={<span className="wchip slate">{kFotos.length}</span>}
          sub="Baustellen-Fotos — Zustand, Sicherung, Lieferungen. Zum Öffnen anklicken.">
          {kFotos.length
            ? <div className="kf-lt-akt pf-fotos">
                {kFotos.map((f) => (
                  <div key={f.id} data-anker={"bau-postfach.foto." + f.id}>
                    <FotoThumb fileId={f.fileId} name={f.name} note={f.note} onOpen={setVorschau} onFehler={(m) => toast && toast(tt(m), "err")} />
                    {f.von && <div className="fns pf-foto-n">👤 {f.von}</div>}
                    {/* 05.09.2026 · S56 — la pièce mal classée change de boîte
                        aux lettres SANS changer d'histoire (voir `moveFoto`).
                        La provenance reste lisible sur la vignette : sinon le
                        dossier d'arrivée montrerait une photo tombée du ciel. */}
                    {f.herkunftKasten && <div className="fns pf-foto-n" data-umzug={f.id}>
                      ↪ {tt("verschoben")}{f.verschobenVon ? " · " + f.verschobenVon : ""}</div>}
                    {canFoto && kannSchreiben &&
                      <button className="linkbtn del pf-foto-akt" data-anker={"bau-postfach.foto-entfernen." + f.id}
                        title={tt("Foto entfernen")} onClick={() => delFoto(f)}>🗑 {tt("entfernen")}</button>}
                    {canFoto && kannSchreiben && !!umzugZiele.length &&
                      <button className="linkbtn pf-foto-akt"
                        data-testid={"foto-verschieben-" + f.id}
                        title={tt("In ein anderes Baustellen-Postfach verschieben")}
                        onClick={() => setUmzugFoto((u) => (u && u.id === f.id ? null
                          : { id: f.id, ziel: (umzugZiele[0] && umzugZiele[0].key) || "" }))}>
                        ↪ {tt("verschieben")}</button>}
                    {canFoto && kannSchreiben && umzugFoto && umzugFoto.id === f.id && (
                      <div className="drow" style={{ marginTop: 4 }}>
                        <JosanWahl className="inp sm" data-testid={"foto-ziel-" + f.id}
                          value={umzugFoto.ziel}
                          onChange={(e) => setUmzugFoto({ id: f.id, ziel: e.target.value })}>
                          {umzugZiele.map((b) => (
                            <option key={b.key} value={b.key}>
                              {b.title}{b.von ? " · " + dateLabel(b.von) : ""}</option>))}
                        </JosanWahl>
                        <button className="btn-dark sm"
                          data-testid={"foto-umzug-ok-" + f.id}
                          disabled={!umzugFoto.ziel}
                          /* S38 — le sélecteur peut n'avoir aucune Baustelle
                             où poser la photo : le bouton le dit. */
                          title={umzugFoto.ziel ? "" : tt("Zuerst ein Ziel wählen")}
                          onClick={() => moveFoto(f, umzugFoto.ziel)}>{tt("Verschieben")}</button>
                        <button className="linkbtn" onClick={() => setUmzugFoto(null)}>{tt("Abbrechen")}</button>
                      </div>)}
                  </div>))}
              </div>
            : <LeereListeOderFehler quelle={"state:baustellenfotos"} className="fns"><div className="fns">{tt("Noch keine Fotos.")}</div></LeereListeOderFehler>}
          {/* 04.09.2026, ronde 7 — le Papierkorb, replié, à l'endroit exact où
              la photo a disparu. Une corbeille qu'aucun écran ne liste est une
              pièce perdue avec une cérémonie en plus. */}
          {!!fotoKorb.length && (
            <details className="pf-korb" style={{ marginTop: 10 }}>
              <summary>🗑 {tt("Papierkorb — entfernte Fotos")} ({fotoKorb.length})</summary>
              <div className="fns">{tt("Nichts ist gelöscht: entfernte Fotos bleiben hier lesbar und kommen mit Grund zurück.")}</div>
              <div className="kf-lt-akt pf-fotos">
                {fotoKorb.map((f) => (
                  <div key={f.id}
                    data-fotokorb={f.id}>
                    <FotoThumb fileId={f.fileId} name={f.name} note={f.note} onOpen={setVorschau} onFehler={(m) => toast && toast(tt(m), "err")} />
                    <div className="fns pf-foto-n">
                      🗑 {f.geloeschtVon || "—"}{f.geloeschtGrund ? " · " + f.geloeschtGrund : ""}</div>
                    {canFoto && kannSchreiben &&
                      <button className="linkbtn pf-foto-akt"
                        data-testid={"foto-zurueck-" + f.id}
                        title={tt("Grund ist Pflicht")} onClick={() => restoreFoto(f)}>
                        ↩ {tt("Wiederherstellen")}</button>}
                  </div>))}
              </div>
            </details>
          )}
        </Sec>

        {/* ---------- Ereignisse ---------- */}
        <Sec ic="⟲" t="EREIGNISSE" chip={<span className="wchip slate">{ereignisse.length}</span>}
          sub="Status der Einsatztage und Stellungnahmen — chronologisch.">
          {ereignisse.length
            ? <div className="ln-verlauf">{ereignisse.map((e, i) => (
                <div key={i} className="ln-vrow">
                  <span className="wchip" style={{ background: "var(--st-neutral-fl)", color: EREIGNIS_V[e.art] || "var(--st-neutral)" }}>{e.art === "ok" ? "✓" : e.art === "warn" ? "⚠" : "•"}</span>
                  <div className="grow"><b>{e.text}</b></div>
                  <span className="fns">{e.dd ? dateLabel(e.dd) : ""}</span>
                </div>))}</div>
            : <div className="fns">{tt("Keine besonderen Ereignisse.")}</div>}
        </Sec>

        {/* ---------- Kommunikation ---------- */}
        <Sec ic="💬" t="KOMMUNIKATION" sub="Aushänge (Schwarzes Brett) und Kontakte des Teams für diese Baustelle.">
          {anschlaege.length
            ? anschlaege.map((a) => (
                <div key={a.id} className="drow">
                  <span className="b w150">📌 {a.titel || tt("Aushang")}</span>
                  <span className="grow fns">{a.text || ""}</span>
                  <span className="fns">{a.von || ""}{a.ts ? " · " + dateLabel(new Date(a.ts)) : ""}</span>
                </div>))
            : <div className="fns">{tt(oderLuecke("Keine aktuellen Aushänge.", ANSCHLAEGE_KEY))}</div>}
          {/* Bloc 8 — les messages du canal Sakra RATTACHÉS à ce chantier.
              `berichteFuerBaustelle` existait, était testée, et n'était
              appelée par personne (inventaire 08.08) : le dossier réunissait
              LN, factures, reçus, matériel, photos… et laissait dehors ce qui
              s'était DIT sur ce chantier. Lecture seule, comme tout le
              Postfach (§3.3). */}
          {kanalBerichte.length > 0 && (
            <div style={{ marginTop: 10 }}>
              <div className="lbl">{tt("Aus dem Sakra-Kanal zu dieser Baustelle")}</div>
              {kanalBerichte.map((m) => (
                <div key={m.id} className="drow">
                  <span className="b w150">💬 {m.vonName || tt("Kanal")}</span>
                  <span className="grow fns">{m.text || ""}</span>
                  <span className="fns">{m.ts ? dateLabel(new Date(m.ts)) : ""}</span>
                </div>))}
            </div>
          )}
          {team.length > 0 &&
            <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 8 }}>
              {team.map((m) => {
                const ma = (m.maId && ((sd && sd.mitarbeiter) || []).find((x) => x && x.id === m.maId)) || maByName(sd, m.name);   // M3 fix-gros2 n°10 : la fiche par id d'abord
                return <ContactActions key={m.maId || m.name} name={m.name} tel={(ma && ma.tel) || ""} mail={(ma && ma.email) || ""} size="sm" />;
              })}
            </div>}
        </Sec>

        {/* ---------- Wortlaut 36 : l'osmose des nouveaux modules ---------- */}
        {kKlaerungen.length > 0 &&
          <Sec ic="❓" t="Klärungen (LN ↔ Einsatzleitung)" chip={<span className="wchip slate">{kKlaerungen.length}</span>}
            sub="Fragen des LN-Managements zu dieser Baustelle — Antwort und Entscheidung bleiben hier.">
            {kKlaerungen.map((k) => (
              <div key={k.id} className="drow" style={{ flexDirection: "column", alignItems: "stretch", gap: 2 }}>
                <div><span className={"wchip " + (k.status === "abgeschlossen" ? "green" : k.status === "beantwortet" ? "blue" : "amber")}>{tt(k.status)}</span>
                  {" "}<b>❓ {k.von}:</b> {k.frage}</div>
                {k.antwort && <div className="fns">💬 {k.antwortVon}: {k.antwort}</div>}
                {k.entscheidung && <div className="fns">✓ {k.entschiedenVon}: {k.entscheidung}</div>}
              </div>))}
          </Sec>}
        {kUnterkuenfte.length > 0 &&
          <Sec ic="🏠" t="UNTERKUNFT" chip={<span className="wchip slate">{kUnterkuenfte.length}</span>}
            sub="Die Logements dieser Baustelle — Belegung heute und Monatskosten.">
            {kUnterkuenfte.map((u) => (
              <div key={u.id} className="drow klickbar" title={tt("Unterkunft öffnen")}
                {...klickbar(() => ukOeffnen(u))}>
                <span className="b w150">🏠 {u.name}</span>
                <span className="grow fns">{u.adresse || "—"} · {belegungAm(u, heuteIso()).length}/{u.plaetze || "?"} {tt("belegt")}</span>
                <span className="fns">{u.kostenMonat ? euroG(u.kostenMonat) + "/" + tt("Monat") : ""}</span>
              </div>))}
          </Sec>}
        {kFahrten.length > 0 &&
          <Sec ic="🚗" t="FAHRGEMEINSCHAFTEN" chip={<span className="wchip slate">{kFahrten.length}</span>}
            sub="Wer fährt wann zu dieser Baustelle — Fahrer, Mitfahrer, Abfahrt.">
            {kFahrten.map((f) => (
              <div key={f.id} className="drow">
                <span className="b w150">{anzeigeTag(f.datum)}</span>
                <span className="grow fns">🚗 {f.fahrerName || "—"}{(f.mitfahrer || []).length ? " + " + f.mitfahrer.map((m) => m.name || m.maId).join(", ") : ""}</span>
                <span className="fns">{f.abfahrtZeit || ""}{f.abfahrtOrt ? " · " + f.abfahrtOrt : ""}</span>
              </div>))}
          </Sec>}
        {/* QCM C10 · Inhaber 30.10.2026 : « QM et EL voient les blocages de paie d'un chantier — une liste sans montants » */}
        <LohnSperrenBaustelle week={week} bi={kasten.bi} sd={data && data.stammdaten} drole={drole} />
      </>}
    </div>);

  const preview = vorschau && <LnDateiVorschau file={vorschau} onClose={() => setVorschau(null)} toast={toast} setLnState={setLnState} />;
  if (embedded) {
    return (
      <div className="modal-bg" onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) onClose && onClose(); }}>
        <div className="modal gross" {...dialogA11y(tt("Baustellen-Postfach"))}>
          <div className="modal-h"><span className="antrag-ic" style={{ background: "var(--akzent)", color: "var(--akzent-tinte)" }}>🗂</span>
            <b>{tt("Baustellen-Postfach")}</b>
            <button className="m-x" aria-label={tt("Schließen")} onClick={onClose}>{tt("×")}</button></div>
          {body}
        </div>
        {preview}
      </div>);
  }
  return <>{body}{preview}</>;
}

// ============================================================
//  27.10.2026 — ORDRE DU INHABER (R3.2) : le Postfach ne pose pas deux fois
//  le même Tankbeleg. La porte du magasin refuse (`code: "DOPPELBELEG"`) et
//  dit quand et par qui il a déjà été envoyé. Qui tient le droit
//  `kraftstoff.doppelbeleg_freigeben` peut, ICI, libérer un vrai second Beleg
//  — motif obligatoire, gardé avec la libération. Les autres lisent le refus ;
//  le Kraftstoff-Manager a reçu la cloche et décide au Leitstand.
// ============================================================
async function tankbelegAnlegenMitDoppelFrage(drole, args) {
  try { return await kraftstoffRepository.tankbelegDirektAnlegen(args); }
  catch (e) {
    if (!e || e.code !== "DOPPELBELEG" || !darfDoppelbelegFreigeben(drole, schreibRechteAktuell())) throw e;
    const a = await frage({ titel: tt("Doppelter Tankbeleg"), text: e.message,
      eingabe: { label: tt("Grund für den zweiten Beleg (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Zweiten Beleg freigeben") });
    if (!a || !a.ok) throw e;
    return kraftstoffRepository.tankbelegDirektAnlegen({ ...args,
      doppelFreigabe: { grund: (a.text || "").trim() }, rolle: drole, schreibRechte: schreibRechteAktuell() });
  }
}

// ============================================================
//  HOTFIX LN-PAPIER · PHASE 2 (12.11.2026, plan …qlvq, OK M2) — UN CHANTIER
//  SANS JOUR AU PLAN DANS LA PÉRIODE. Appelé par `addLn` (AktionenPanel)
//  quand aucune cible n'existe et que lib/lnPapier.js le permet (AN,
//  lnb/master/chefin). Le Papier-LN porte le Kasten ouvert quand c'est son
//  chantier (il se lit alors dans le LEISTUNGSNACHWEIS-POSTFACH de ce
//  chantier), sinon le nom choisi (il se lit au LnPostfach et au Datencenter,
//  à confirmer). Aucune case du plan n'est cochée : le plan n'a pas de jour.
// ============================================================
async function postfachLnOhnePlantag({ file, kasten, zielName, von, bis, akteur, toast, setBusy, onDone }) {
  const name = clean(zielName);
  const baustelle = kasten && kasten.key && clean(kasten.title) === name ? kasten.key : name;
  setBusy(true);
  try {
    const r = await lnPapierOhnePlantagAblegen({ file, baustelle, von, bis, akteur: akteur || null });
    if (r && r.refus) { toast && toast(tt(r.refus.text || "Nicht gespeichert."), "err"); return null; }
    toast && toast(tt(r && r.wiederholung ? LN_PAPIER_SCHON_ERFASST : LN_PAPIER_OHNE_PLANTAG));
    onDone && onDone();
    return r;
  } catch (e) {
    toast && toast(tt("Upload fehlgeschlagen") + (e && e.message ? `: ${e.message}` : ""), "err");
    return null;
  } finally { setBusy(false); }
}

// ============================================================
//  HOTFIX LN-PAPIER · PHASE 3 (13.11.2026, propriétaire) — PLUSIEURS LN
//  PAPIER SUR LA MÊME BAUSTELLE. Appelé par `addLn` (AktionenPanel) sous AN,
//  pour lnb/master/chefin. Le Leistungszeitraum (von → bis) du panneau est
//  celui de CE dépôt ; aucun Nachweis existant n'est remplacé, la question
//  « ersetzen » ne se pose pas (lib/lnPapierMehrfach.js).
// ============================================================
async function postfachLnMehrfach({ file, vorhanden, ziele, von, bis, akteur, drole, setLnState, updateWeek, toast, setBusy, onDone }) {
  setBusy(true);
  try {
    const r = await lnPapierMehrfachAblegen({ ziele, file, vorhanden, von, bis, akteur: akteur || "", drole,
      repo: lnManagementRepository, lnLesen: () => sGet("state:ln", {}) });   // le fichier : magasin par contenu, réservé au LN (lib/lnPapierMehrfach.js)
    for (const g of r.geschrieben) lnPlanMarkeSetzen(updateWeek, g.z);   // 016-F5 : la marque suit la porte du plan
    if (setLnState) setLnState(await sGet("state:ln", {}));
    toast && toast(lnPapierMehrfachText(r, tt));
    onDone && onDone();
    return r;
  } catch (e) {
    toast && toast(tt("Upload fehlgeschlagen") + (e && e.message ? `: ${tt(e.message)}` : ""), "err");
    return null;
  } finally { setBusy(false); }
}
