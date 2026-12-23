// ============================================================
//  DATENCENTER — Wortlaut 24.07 (15) : « un Datencenter où TOUS les documents
//  sont retrouvables et classés AUTOMATIQUEMENT par catégorie ; on peut
//  nous-mêmes modifier le SORTIERUNG de ces documents ».
//
//  Le classement est automatique (déduit de l'origine du document) ; le TRI
//  et l'ORDRE DES CATÉGORIES sont réglables et persistés.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import PdfSeiten from "../../../components/PdfSeiten.jsx"; import { DatencenterZwilling } from "../../zwillingRegler/verhalten/AlarmZwilling.jsx";
import { stilEinsetzen as datencenterZieleStil } from "../datencenterZieleStil.js"; datencenterZieleStil();   // M3.css-fuhrpark-kw 12.11 : cibles 44 px (🗑, Suche) à 768/820, posées une fois dans <head> au chargement du module (aucun fichier de plus dans dist/assets ; pas de hook : les bancs appellent la vue comme une fonction)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import FilterSuche from "../../suche/FilterSuche.jsx"; import { ueberlauf } from "../../gemeinsam/ueberlauf.js";   // 13.11 hotfix : à 390 la ligne « Mein Bereich · Ganzes Haus · Nur uner… » défilait sans le dire
import { DROLE_LABEL, darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { C } from "../../../styles.js"; import { zahlOderStrich } from "../../../lib/planUngelesen.js";
import { tt, activeLocale } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { getFile, downloadDataUrl } from "../../../lib/files.js";
import { aufSchreiben } from "../../../lib/storage.js";
import { loeschProtokollLesen, loeschProtokollGemerkt } from "../loeschProtokoll.js";   // B3 (22-14) : le protocole par cache
import { BAUSTELLE_DELETE_AUDIT_KEY } from "../../../lib/baustelleCascade.js";
import { aktiveBaustellenNamen } from "../../../lib/woche.js";
import { useDatencenter } from "../hooks.js"; import { werWort } from "../hausWorte.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { schluesselText } from "../../../lib/kollisionsText.js";   // G6 (30.10)
// PHASE C · 29.09.2026 (clause 219) — la porte des quatre écrans, sans JSX.
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
import { dateienRepository } from "../../dateien/repository.js";
import { KATEGORIEN, SORT_FELDER, katMeta, kategorieReihenfolge, BEARB_STATUS, bearbMeta, istAutoName, nurSichtbareKategorien, mitQuellKategorie, hatManuellenStand, bearbeitungGeaendert, bearbeitungPatch } from "../logic.js";
// §12.1/§12.2 — doublons et complétude par Baustelle.
import DokumentPruefung from "./DokumentPruefung.jsx";
// 04.09.2026, S68 — la PRÜFUNG d'UNE pièce : stand + note + demande au porteur.
// À ne pas confondre avec `DokumentPruefung.jsx` juste au-dessus, qui est le
// panneau d'ENSEMBLE (doublons, complétude, qualité, échéances) : celui-ci
// s'ouvre sur une ligne et écrit ; l'autre lit tout le centre et n'écrit rien.
import DokumentPruefDialog from "./DokumentPruefDialog.jsx";
import DatencenterNachweisPaket from "./DatencenterNachweisPaket.jsx";
import { DC_PAKET_TOR } from "../anker.js";
// WORTLAUT 455, LOT D · 08.10.2026 — les trois regards (§11), la file des
// Zeiger à confirmer (§7, §10), la recherche dans le texte (§10), la fiche
// d'une pièce (§11). Logique pure dans `blicke.js`, lecture dans
// `lesungHook.js`, chaque regard dans son composant.
import { useDatencenterLesung } from "../lesungHook.js";
import { BLICK_LABEL, blickNormal, zielNamen, dossiersAus, situationenAus, suchTrefferZeilen,
  textStandAnzeige, ficheAus, eintragZurZeile, abgedeckteAnforderungen, FUND_FELD_LABEL, SUCH_ART_LABEL, zeigerUnterSchleier } from "../blicke.js";
import DatencenterDossiers from "./DatencenterDossiers.jsx";
import DatencenterSituationen from "./DatencenterSituationen.jsx";
import { veilleAusLesung } from "../veilleQuelle.js";
import { zielKandidaten } from "../zielWahl.js";
import { abschlussRepository } from "../../abschluss/repository.js";   // t4 : l état des mois (lecture seule)
import DatencenterZuordnen from "./DatencenterZuordnen.jsx";
import { zeigerWiederOeffnenAusfuehren } from "../planSchritt.js";
import DokumentFiche from "./DokumentFiche.jsx";
import { dokumenteSuchen } from "../../../lib/dokument/suche.js";
import { textIndexFassade } from "../../../lib/dokument/textIndex.js";
import { geraeteTextIndex, textFuerEintraege } from "../textExtraktion.js";
import { kaestenAusWochen } from "../../ln/postfachAdapter.js";
import { ortMelden } from "../../../lib/navigation/ort.js";
import { empreinte } from "../../../lib/navigation/adresse.js";
import { isoDay, heuteIso, jahrStelle } from "../../../lib/dates.js"; import { fixGros2An } from "../../../lib/fixGros2.js";   /* M3 fix-gros2 (08.12) */ import DomaenenPostfach from "../../postfachDomaenen/DomaenenPostfach.jsx"; import { schalterAn } from "../../../data/backendFlag.js"; import { POSTFACH_SCHALTER } from "../../postfachDomaenen/logik.js"; import { dialogA11y } from "../../../lib/dialogFokus.js";   // T39 : la boîte par domaine, AUS par défaut ; J1 (14.11) : les fenêtres se disent fenêtres, sous ui:barrierefrei

/** Le texte se lit par paquets bornés : un clic ne lance jamais l'OCR de
 *  tout le centre (« le chargement se paie avant la montre »). */
const TEXT_PAKET = 20;

const datumLabel = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "—"
    : d.toLocaleDateString(activeLocale(), { day: "2-digit", month: "2-digit", year: jahrStelle(), ...(fixGros2An() ? { timeZone: "Europe/Berlin" } : {}) });   // M3 fix-gros2 n°32 : le jour de Berlin, pas celui de l'appareil
};

/** Un onglet de regard. `anker` est posé tel quel en `data-anker`. */
function BlickTab({ b, anker, blick, waehlen, zahl = null }) {
  return (
    <button role="tab" aria-selected={blick === b}
      className={"dc-blick-tab dc-tap" + (blick === b ? " an" : "")}
      data-anker={anker} onClick={() => waehlen(b)}>
      {tt(BLICK_LABEL[b])}
      {zahl != null && <span className="dc-zahl">{zahlOderStrich(zahl)}</span>}
    </button>
  );
}
const FOND_OFFEN = "Nicht gespeichert — deine Eingabe bleibt stehen. Zum Verlassen „Abbrechen“ drücken.";
export default function DatencenterView({ data, toast, drole = "", ziel = null }) {
  const dz = useDatencenter((data && data.weeks) || [], { drole });
  // Wortlaut 24.07 : toute Zuordnung (ici : classer / renommer une pièce)
  // porte le NOM de qui l'a faite et la DATE.
  // 01.10.2026 — QUI AGIT A UN NOM. Ce module passait un libellé de rôle pour
  // une personne dans chaque écriture ; la personne de la session d'abord, le
  // rôle en dernier recours (patron de la maison, App.jsx l.2530).
  const akteur = akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || tt("Datencenter");
  const fix = fixGros2An();   // M3 fix-gros2 (08.12) : read_from["doku:fix_gros2_1208"] — AUS = l'écran d'avant
  // R3.3 — WER NICHT SCHREIBT, SIEHT KEINE SCHREIBKNÖPFE. Die Porte (Wache
  // « dateien ») lehnt ab ; die Ansicht bot Stand, Prüfen, Bearbeiten, 🗑 …
  // trotzdem an, und jeder Klick endete in « Keine Berechtigung » — nach
  // einer Rückfrage oder einem Pflicht-Grund. QM liest das ganze Haus nur.
  // Dieselbe Regel wie die Porte : role_permissions über `darfSchreiben`.
  const darfDateien = darfSchreiben("dateien", drole, schreibRechteAktuell());
  const [ordnen, setOrdnen] = useState(false);
  const [ansicht, setAnsicht] = useState(null); const fondAnsicht = useRef(false);   // { dok, datei } — aperçu ; le fond lit les DEUX bouts du geste (l.792)
  const [bearbeiten, setBearbeiten] = useState(null); const fondBearb = useRef(false); const [fondFehler, setFondFehler] = useState("");   // { id, name, kategorie, urspruenglich } ; n°83 au fond (l.383, l.834)
  const [pruefen, setPruefen] = useState(null);       // S68 — le document en cours de contrôle
  // Wortlaut 04.08 (40) : la suppression est une cascade automatique « avec
  // une documentation ». Ce protocole est la SEULE chose qui survit à une
  // Baustelle supprimée — il doit donc être lisible, pas seulement stocké.
  // 14.11.2026 · B3 (22-14) : le protocole ne se relit plus à chaque ouverture —
  // cache de cinq minutes (loeschProtokoll.js), et une écriture à nous le relit
  // tout de suite. 11.11 rev gardée : magasin en panne = protocole vide, pas une
  // promesse rejetée sans témoin ; rien après le démontage.
  const [protokoll, setProtokoll] = useState(() => loeschProtokollGemerkt() || []);
  const [protokollFehler, setProtokollFehler] = useState(false);   // M3 fix-gros2 n°33 : une lecture tombée n'est pas « aucune suppression » (affiché sous l'interrupteur)
  useEffect(() => {
    let lebt = true;
    const lesen = (frisch) => loeschProtokollLesen(frisch).then((p) => { if (lebt) { setProtokoll(Array.isArray(p) ? p : []); setProtokollFehler(false); } }, () => { if (lebt) setProtokollFehler(true); });
    lesen(false);
    const ab = aufSchreiben((k) => { if (k === BAUSTELLE_DELETE_AUDIT_KEY) lesen(true); });
    return () => { lebt = false; try { ab && ab(); } catch { /* déjà libéré */ } };
  }, []);
  // PHASE C · 29.09.2026 — ouvrir l'objet Dokument derrière la ligne. Le refus
  // se DIT par un toast : cet écran n'a pas de bandeau d'erreur, et un clic
  // muet serait pire qu'un message.
  const dokumentAnsicht = (d) => {
    const r = phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: d && d.herkunft && d.herkunft.id });
    if (r && r.refus) toast && toast(tt(r.refus.text), "warn");
  };
  const reihenfolge = kategorieReihenfolge(dz.einst.kategorien);

  // ------------------------------------------------------------
  //  WORTLAUT 455, LOT D — LES TROIS REGARDS ET CE QU'ILS LISENT.
  // ------------------------------------------------------------
  const weeksRoh = data && data.weeks;
  const weeks = useMemo(() => weeksRoh || [], [weeksRoh]);
  const stammdaten = (data && data.stammdaten) || null;
  const [blick, setBlick] = useState("dokumente");
  const blickWaehlen = (b) => { setBlick(b); setAnsicht(null); };
  const [volltext, setVolltext] = useState(false);
  const [textLaeuft, setTextLaeuft] = useState(false);
  const [textStandNr, setTextStandNr] = useState(0); // l'index de l'appareil a changé : relire
  const lz = useDatencenterLesung({ weeks, quellen: dz.quellen, einst: dz.einst, statusOverlay: dz.statusOverlay, stammdaten });
  // R3.3 — DER SCHLEIER GILT AUCH FÜR DIE REGARDS. Die Lesung liest alle
  // Quellen ohne Rolle ; « Dossiers », « Zu klären » und die Fiche zeigten so
  // Lohnabrechnungen, AU und MA-Dokumente jeder Rolle (QM, Material, Statistik).
  // Dieselbe Regel wie die Liste (`alleSichtbar`), kein zweiter Filter.
  const eintraege = useMemo(() => nurSichtbareKategorien(mitQuellKategorie(lz.lesung ? lz.lesung.eintraege : [], dz.quellKategorien), drole), [lz.lesung, drole, dz.quellKategorien]); const zeigerSicht = useMemo(() => zeigerUnterSchleier(lz.zeiger, lz.lesung ? lz.lesung.eintraege : [], eintraege), [lz.zeiger, lz.lesung, eintraege]);   // 11.11 : le voile couvre aussi les Vorschläge
  const zielName = useMemo(() => zielNamen({
    personen: (stammdaten && Array.isArray(stammdaten.mitarbeiter)) ? stammdaten.mitarbeiter : ((dz.quellen && dz.quellen.mitarbeiter) || []),
    weeks, fahrzeuge: dz.quellen && dz.quellen.fuhrpark && Array.isArray(dz.quellen.fuhrpark.fahrzeuge) ? dz.quellen.fuhrpark.fahrzeuge : [],
  }), [stammdaten, weeks, dz.quellen]);
  const dossiers = useMemo(() => dossiersAus(eintraege, { zielName, lage: lz.lage }), [eintraege, zielName, lz.lage]);
  const situationen = useMemo(() => situationenAus({ eintraege, zeiger: zeigerSicht, lage: lz.lage,
    stand: lz.lesung ? lz.lesung.stand : null }), [eintraege, zeigerSicht, lz.lage, lz.lesung]);

  // K3/fn-datencenter : la veille, LUE (jamais écrite) sur la même lecture que les autres regards.
  const veilleErgebnis = useMemo(() => veilleAusLesung({ eintraege, stand: lz.lesung ? lz.lesung.stand : null,
    quellen: dz.quellen }), [eintraege, lz.lesung, dz.quellen]);
  // K3/fn-datencenter : les cibles que le Datencenter sait nommer, pour « Ziel zuordnen ».
  // t4 : l'état des mois, LU (jamais écrit), pour dire une Baustelle d'un mois clos.
  const [abschluesse, setAbschluesse] = useState(null);
  useEffect(() => { let lebt = true; abschlussRepository.list().then((a) => { if (lebt) setAbschluesse(a || {}); }, () => {}); return () => { lebt = false; }; }, []);
  const kandidaten = useMemo(() => zielKandidaten({
    monatZu: abschluesse ? ((m) => !!(abschluesse[m] && abschluesse[m].status === "geschlossen")) : null,
    personen: (stammdaten && Array.isArray(stammdaten.mitarbeiter)) ? stammdaten.mitarbeiter : ((dz.quellen && dz.quellen.mitarbeiter) || null),
    fahrzeuge: dz.quellen && dz.quellen.fuhrpark && Array.isArray(dz.quellen.fuhrpark.fahrzeuge) ? dz.quellen.fuhrpark.fahrzeuge : null,
    weeks }), [stammdaten, dz.quellen, weeks, abschluesse]);
  const dokNameVonWurzel = (w) => { const e = eintraege.find((x) => x.wurzel === w); return e ? e.name : null; };
  const [ficheZuordnen, setFicheZuordnen] = useState(null);
  // Rouvrir un Zeiger clos : un clic, une question avec motif, la porte du registre (droit « dateien »).
  const zeigerAufmachen = async (z) => {
    if (fix) {   // M3 fix-gros2 n°37 : une porte qui lève ne laisse plus une promesse rejetée sans témoin
      let r;
      try { r = await zeigerWiederOeffnenAusfuehren({ id: z.id, von: akteur }); }
      catch (e) { toast && toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err"); return; }
      if (r && r.text && toast) toast(r.text, r.ton);
      return;
    }
    const r = await zeigerWiederOeffnenAusfuehren({ id: z.id, von: akteur });
    if (r.text && toast) toast(r.text, r.ton);
  };

  // LA RECHERCHE AVEC LES MOTS DE LA MAISON ET LE TEXTE DES PIÈCES (§10).
  // Elle n'agit que quand on l'allume : la recherche d'aujourd'hui reste
  // celle que les sondes et les habitudes connaissent.
  const suchErgebnis = useMemo(() => {
    if (!volltext || dz.papierkorb || !String(dz.suche || "").trim() || !lz.lesung) return null;   // BA06-B3 (12.11) : la lecture ne porte que les pièces ACTIVES — au Papierkorb, la recherche filtre la liste du Papierkorb (`dz.sichtbar`)
    const dateiIds = eintraege.flatMap((e) => (Array.isArray(e.dateien) ? e.dateien.map((x) => x.dateiId) : [])).filter(Boolean);
    return dokumenteSuchen(eintraege, dz.suche, {
      personen: (dz.quellen && dz.quellen.mitarbeiter) || [],
      kaesten: (kaestenAusWochen(weeks) || []).map((k) => ({ key: k.key, anr: k.anr, funktionen: [] })),
      fahrzeuge: dz.quellen && dz.quellen.fuhrpark && Array.isArray(dz.quellen.fuhrpark.fahrzeuge) ? dz.quellen.fuhrpark.fahrzeuge : [],
      textIndex: textIndexFassade(geraeteTextIndex(), dateiIds),
    });
    // textStandNr : l'index vit hors de React ; ce compteur dit qu'il a bougé.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [volltext, dz.papierkorb, dz.suche, lz.lesung, eintraege, dz.quellen, weeks, textStandNr]);
  const fundGruende = useMemo(() => (suchErgebnis ? suchTrefferZeilen(suchErgebnis) : null), [suchErgebnis]);
  const zeilen = fundGruende ? dz.sichtbarOhneSuche.filter((d) => fundGruende.has(String(d.id))) : dz.sichtbar;
  const textStand = suchErgebnis ? textStandAnzeige(suchErgebnis.stand) : null;
  const textLesen = async () => {
    // Les fichiers de la liste AVANT la recherche (ce sont les pièces non
    // trouvées dont le texte manque), ceux qui ne sont pas encore lus, par
    // paquet borné, un à la fois. Un fichier déjà tenté n'est pas retenté.
    const basis = dz.sichtbarOhneSuche.map((d) => eintragZurZeile(eintraege, d.id)).filter(Boolean);
    const ids = [...new Set(basis.flatMap((e) => (Array.isArray(e.dateien) ? e.dateien.map((x) => x.dateiId) : [])).filter(Boolean))];
    const offen = ids.filter((id) => !geraeteTextIndex().eintraege.has(id));
    const paket = offen.slice(0, TEXT_PAKET).map((dateiId) => ({ dateien: [{ dateiId }] }));
    if (!paket.length) { toast && toast(tt("Keine Datei zu lesen."), "info"); return; }
    setTextLaeuft(true);
    try {
      const r = await textFuerEintraege(paket);
      toast && toast(`${tt("Text gelesen")}: ${r.gelesen + r.schon} / ${paket.length}${r.fehler ? ` · ${tt("unlesbar")}: ${r.fehler}` : ""}`, r.fehler ? "warn" : "ok");
    } catch (e) {
      toast && toast(tt((e && e.message) || "Öffnen fehlgeschlagen"), "err");
    }
    setTextLaeuft(false);
    setTextStandNr((n) => n + 1);
  };

  /** VISIONNER (Wortlaut 22) : aperçu à l'écran — images en clair, PDF dans
   *  la visionneuse du navigateur ; le téléchargement reste possible. */
  const ansehenNr = useRef(0); const ansehen = async (d) => { const nr = ++ansehenNr.current;   // 11.11 : deux « Ansehen » rapides — seul le DERNIER clic s'affiche, jamais le fichier le plus lent
    if (!d.dateiId) { toast && toast(tt("Zu diesem Eintrag ist keine Datei hinterlegt."), "warn"); return; }
    try {
      const f = await getFile(d.dateiId); if (nr !== ansehenNr.current) return;
      if (!f || !f.data) { toast && toast(tt("Datei nicht gefunden."), "err"); return; }
      setAnsicht({ dok: d, datei: f });
    } catch (e) { if (nr === ansehenNr.current) toast && toast(tt(e.message || "Öffnen fehlgeschlagen"), "err"); }
  };
  const herunterladen = (a) => downloadDataUrl((a.datei && a.datei.name) || a.dok.name, a.datei.data);

  // LA FICHE SANS FICHIER (§11) : une pièce sans binaire a quand même une
  // origine, des Zeiger, des exigences. Elle s'ouvre par le même cadre.
  const details = (d) => { ansehenNr.current++; setAnsicht({ dok: d, datei: null }); };
  // Depuis un regard (une entrée du lecteur) : la ligne du centre qui la
  // porte, sinon une ligne lue dans l'entrée elle-même.
  const ficheVonEintrag = (e) => {
    const ids = (e && e.herkunft && e.herkunft.quelleIds) || [];
    // 16.10.2026 · BUGS-947, famille S103-7 — par `alleSichtbar`, jamais par
    // la liste brute : une fiche est la piece ENTIERE, et ce regard ouvrait
    // celle d'une Lohnabrechnung ou d'une Krankmeldung a qui n'y a pas droit.
    const zeile = dz.alleSichtbar.find((d) => ids.includes(d.id));
    details(zeile || { id: ids[0] || e.wurzel, name: e.name, kategorie: e.kategorie,
      datum: e.anzeige ? e.anzeige.datum : null, bezug: e.anzeige ? e.anzeige.bezug : "",
      dateiId: Array.isArray(e.dateien) && e.dateien[0] ? e.dateien[0].dateiId : null });
  };
  const fiche = useMemo(() => {
    if (!ansicht || !lz.lesung) return null;
    const e = eintragZurZeile(eintraege, ansicht.dok.id);
    const anforderungen = e ? abgedeckteAnforderungen({ eintraege, stand: lz.lesung.stand,
      verwaltung: dz.quellen ? dz.quellen.verwaltung : null, stammdaten, eintrag: e, stichtag: fix ? heuteIso() : isoDay(new Date()) }) : null;
    return ficheAus({ eintraege, zeilenId: ansicht.dok.id, quellen: dz.quellen || {}, zeigerAlle: lz.zeiger, anforderungen });
  }, [ansicht, lz.lesung, lz.zeiger, eintraege, dz.quellen, stammdaten, fix]);

  // L'ADRESSE (clause 407, N1) : le regard et la fiche ouverte s'écrivent
  // dans le chemin (`/datencenter/dc-dossiers`, `/datencenter/dc-dok-…`),
  // par l'EMPREINTE de l'identifiant, jamais un nom.
  const ficheId = ansicht && ansicht.dok ? String(ansicht.dok.id || "") : "";
  useEffect(() => {
    ortMelden("datencenter", blick === "dokumente" && !ficheId ? null : { blick, dok: ficheId || null });
  }, [blick, ficheId]);
  useEffect(() => () => ortMelden("datencenter", null), []);
  // L'adresse relue (lien, rechargement, Retour) arrive par `ziel` ; elle
  // s'applique PENDANT LE RENDU, à son instant `t` (le modèle React d'un état
  // qui suit une prop), et la fiche attend que les pièces soient lues.
  const [zielT, setZielT] = useState(null);
  const [zielWartet, setZielWartet] = useState(null);
  const [zielFehltNr, setZielFehltNr] = useState(0);
  if (ziel && ziel.t && ziel.t !== zielT) {
    setZielT(ziel.t);
    setBlick(blickNormal(ziel.blick));
    if (!ziel.empreinte) { setAnsicht(null); setZielWartet(null); }
    else setZielWartet(ziel.empreinte);
  }
  // MESURÉ AU NAVIGATEUR (08.10) : au rechargement, les sources répondent
  // avant le plan et avant les pièces écrites juste après le chargement ; la
  // fiche se déclarait « nicht mehr vorhanden » à tort. Elle attend donc que
  // la pièce arrive, chaque nouvelle lecture la recherche, et ce n'est qu'au
  // bout de six secondes sans elle que l'absence se dit.
  const [zielAbgelaufen, setZielAbgelaufen] = useState(null);
  useEffect(() => {
    if (!zielWartet) return undefined;
    const t = setTimeout(() => setZielAbgelaufen(zielWartet), 6000);
    return () => clearTimeout(t);
  }, [zielWartet]);
  if (zielWartet && !dz.laedt) {
    // 16.10.2026 · BUGS-947, famille S103-7 — MEME GARDE ICI, et elle compte
    // double : ce chemin rouvre une fiche depuis L'ADRESSE (clause 407), donc
    // depuis un lien qu'un collegue a pu transmettre. Sans le voile, le lien
    // d'une piece de paie ouvrait cette piece a n'importe quel profil.
    const zeile = dz.alleSichtbar.find((d) => empreinte(String(d.id)) === zielWartet);
    if (zeile) { setZielWartet(null); setAnsicht({ dok: zeile, datei: null }); }
    else if (zielAbgelaufen === zielWartet) { setZielWartet(null); setZielFehltNr((n) => n + 1); }
  }
  // Une pièce qui n'existe plus se DIT (« Nicht mehr vorhanden »), elle
  // n'ouvre pas une fiche vide.
  useEffect(() => {
    if (zielFehltNr > 0 && toast) toast(tt("Nicht mehr vorhanden"), "warn");
  }, [zielFehltNr]); // eslint-disable-line react-hooks/exhaustive-deps

  /** RETIRER / RESTAURER — n'écrit QUE la couche document du centre : la
   *  pièce d'origine, son dossier et les données métier restent intacts. */
  const entfernen = async (d) => {
    if (!await frage({
      titel: tt("Aus dem Datencenter entfernen?"), text: d && d.name,
      details: tt("Die Originaldatei und alle Daten der App bleiben unverändert."),
    })) return;
    // 16.10.2026 · BUGS-947 S102-6 — LE REFUS MUET, TROIS FOIS.
    // `dokumentSetzen` rend `null` quand la matrice refuse le profil, et
    // jette quand le magasin tombe. Les trois gestes de la couche document
    // ignoraient les deux : le toast de succes partait quand MEME, et la
    // chute devenait une promesse non tenue sans un mot dans la console.
    // Le voisin `standSetzen` fait deja le geste honnete — c'est le meme,
    // avec les memes deux clefs deja traduites dans les cinq langues.
    if (!await schichtSetzen(d.id, { geloescht: true })) return;
    toast && toast(tt("Aus dem Datencenter entfernt — Daten der App unverändert."));
  };
  const wiederherstellen = async (d) => {
    if (!await schichtSetzen(d.id, { geloescht: false })) return;   // S102-6
    toast && toast(tt("Wiederhergestellt"));
  };
  // ------------------------------------------------------------
  //  04.09.2026 — LA PORTE ECRITE QUI N AVAIT AUCUN APPELANT.
  //  Audit SZENARIEN, « fonctions sans ecran » : `dateienRepository.
  //  wiederherstellen` (dateien/repository.js) — ZERO appelant dans tout
  //  `src`. Le « ↩ Wiederherstellen » juste au-dessus est un HOMONYME : il
  //  passe par `dz.dokumentSetzen(id,{geloescht:false})`, c est-a-dire la
  //  couche document du centre (`state:datencenter`) — un AUTRE magasin.
  //  L overlay de suivi (`state:dateien_status`), lui, n avait pas de retour :
  //  une piece passee `archiviert` sortait du travail courant, et une piece
  //  posee `geloescht` etait carrement HORS du `<select>` (BEARB_STATUS,
  //  datencenter/logic.js, n en compte que quatre) — le statut existait, la
  //  case pour en revenir n existait pas. C est le meme mensonge que la
  //  Kraftstoff-Karte de Proprietaire : un etat qu on peut poser et pas defaire.
  //  Le geste porte donc son propre bouton, la ou la piece se voit, et il
  //  appelle la porte NOMMEE — pas l homonyme.
  // ------------------------------------------------------------
  const suiviWiederherstellen = async (d) => {
    if (!await frage({
      titel: tt("Bearbeitungsstand wieder auf „Neu“ setzen?"), text: d && d.name,
      details: tt("Die Datei selbst wird nicht verändert — nur ihr Bearbeitungsstand kehrt in die laufende Arbeit zurück."),
      okLabel: tt("Wieder auf „Neu“ setzen"), // 04.09 (04 h), n145 : la boite nomme l acte, jamais « OK, löschen »
    })) return;
    try {
      await dateienRepository.wiederherstellen(d.id, akteur, drole);
      dz.refresh();
      toast && toast(tt("Bearbeitungsstand wiederhergestellt — die Datei ist wieder in Arbeit."));
    } catch (e) { toast && toast(tt((e && e.message) || "Wiederherstellen fehlgeschlagen"), "err"); }
  };
  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — LA DERNIÈRE PORTE ROUGE DE G8 DANS CE TERRITOIRE.
  //  `dateien/dateienRepository.statusEntfernen` (repository.js) : garde G8 du
  //  04.09, ROUGE, « terminale ». Son SEUL appelant était `fotoLoeschen`, une
  //  cascade interne — donc aucun être humain ne pouvait la déclencher. Or
  //  c'est exactement ce dont le Datencenter a besoin : le `<select>` d'à côté
  //  ne peut que POSER un état de traitement (`bearbStatusSetzen`), jamais le
  //  RETIRER. « ↩ Wieder in Arbeit » remet à « neu » — ce n'est pas la même
  //  chose : la ligne « neu · Julia Frank · 14:02 » continue d'affirmer que
  //  quelqu'un a touché la pièce. Sur un statut posé PAR ERREUR (mauvaise
  //  ligne, mauvais compte), la seule réponse honnête est de retirer le suivi,
  //  pas d'en écrire un autre.
  //  Le geste est terminal : motif OBLIGATOIRE, comme la règle du 04.09
  //  l'exige, et le profil voyage jusqu'à la porte (`darfDateien`) — un rôle
  //  hors du domaine `dateien` n'écrit pas ce magasin.
  // ------------------------------------------------------------
  const suiviEntfernen = async (d) => {
    const a = await frage({
      titel: tt("Bearbeitungsstand ganz entfernen — Grund ist Pflicht"), text: d && d.name,
      gefahr: true,
      // 04.09.2026, ronde des audits · A2-38 — le code se décrivait lui-même
      // comme TERMINAL (garde G8, rouge), et la boîte ne le disait pas. La
      // règle de Proprietaire demande les DEUX moitiés : « Bist du sicher ? » ET la
      // phrase qui nomme l'irréversible. `statusEntfernen` n'a pas de
      // corbeille (audit §0.3) : ni le suivi, ni QUI l'avait posé, ni QUAND ne
      // reviennent — seule une nouvelle saisie peut les recréer.
      details: tt("Der Bearbeitungsstand dieser Datei verschwindet ganz: sie zählt wieder als unberührt. Die Datei selbst und alle Daten der App bleiben unverändert. Dieser Schritt ist unwiderruflich — Bearbeiter und Zeitpunkt des Standes sind danach nicht mehr abrufbar. Der Vorgang steht mit deinem Namen und diesem Grund im Verlauf."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Ja, Stand entfernen"),
    });
    if (!a || !a.ok) return;
    try {
      await dateienRepository.statusEntfernen([d.id, d.dateiId].filter(Boolean),
        { wer: akteur, grund: (a.text || "").trim(), drole });
      dz.refresh();
      toast && toast(tt("Bearbeitungsstand entfernt — im Verlauf dokumentiert."));
    } catch (e) { toast && toast(tt((e && e.message) || "Entfernen fehlgeschlagen"), "err"); }
  };
  // ------------------------------------------------------------
  //  17.09.2026 — POURQUOI CE GESTE NE PEUT PLUS ÊTRE MUET. Le `<select>` de
  //  la colonne « Stand » lançait `dz.bearbStatusSetzen` sans l'attendre ni
  //  regarder ce qu'il rendait. Or la porte du domaine `dateien`
  //  (`dateienRepository.statusSetzen`, R21 ④) REFUSE EN SILENCE un profil
  //  qui se nomme hors de la matrice : la chaîne rend `null`, rien n'est
  //  écrit, et l'utilisateur voyait sa ligne garder la valeur choisie le
  //  temps d'un rendu puis revenir, sans un mot. Le voisin
  //  `DokumentPruefDialog` fait déjà le geste honnête pour la réclamation
  //  (« Anforderung nicht gesendet … ») ; c'est la même porte, prise par son
  //  second appelant. `dz.refresh()` sur le refus repeint la colonne sur
  //  l'état RÉEL — un contrôle ne reste pas peint sur un fait qui n'a pas eu
  //  lieu.
  // ------------------------------------------------------------
  const standSetzen = async (d, status) => {
    if (fix && dz.statusUngelesen) { toast && toast(tt("Stand nicht gelesen — erst neu laden, sonst würde ein unbekannter Stand überschrieben."), "warn"); return; }   // M3 fix-gros2 n°14
    try {
      const r = await dz.bearbStatusSetzen(d.id, status, akteur);
      if (!r) {
        dz.refresh();
        // Le motif est dit avec DEUX clefs déjà traduites dans les cinq
        // langues (« Speichern fehlgeschlagen » + « Keine Berechtigung ») :
        // une tournure neuve n'aurait parlé qu'allemand, et le refus muet
        // serait resté muet pour cinq sixièmes de la maison.
        toast && toast(`${tt("Speichern fehlgeschlagen")} — ${tt("Keine Berechtigung")}`, "warn");
      }
    } catch (e) {
      dz.refresh();
      toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "err");
    }
  };
  // S102-6 : l'ecriture de la couche document, DITE. Rend true quand elle a
  // vraiment eu lieu ; sur refus ou sur chute, repeint l'ecran sur l'etat REEL
  // et nomme le motif. Meme forme que `standSetzen` juste au-dessus.
  const schichtSetzen = async (id, patch) => {
    try {
      const r = await dz.dokumentSetzen(id, patch, akteur);
      if (!r) {
        dz.refresh();
        toast && toast(`${tt("Speichern fehlgeschlagen")} — ${tt("Keine Berechtigung")}`, "warn");
        return false;
      }
      return true;
    } catch (e) {
      dz.refresh();
      toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "err");
      return false;
    }
  };
  const bearbSpeichert = useRef(false); const bearbeitenSpeichern = async () => { if (bearbSpeichert.current) return; bearbSpeichert.current = true; try {   // 11.11 rev : un double tap sur « Speichern » écrit UNE fois (deux lignes de Verlauf, deux toasts avant)
    // S102-6 : le refus garde la boite OUVERTE — fermer sur un refus ferait
    // croire que le nom est change.
    // R3.3 — Speichern OHNE Änderung schreibt nichts. Vorher bekam die Zeile
    // « bearbeitet » und « Zugeordnet von <mir> », eine Verlauf-Zeile, und die
    // Kategorie war danach gegen Änderungen der Quelle eingefroren.
    const geaendert = bearbeitungGeaendert(bearbeiten);
    if (geaendert && !await schichtSetzen(bearbeiten.id, bearbeitungPatch(bearbeiten))) return;
    setBearbeiten(null);
    if (geaendert) toast && toast(tt("Gespeichert — nur im Datencenter, die App-Daten bleiben unverändert."));
  } finally { bearbSpeichert.current = false; } };
  const fondBearbVerlassen = () => { if (bearbeitungGeaendert(bearbeiten)) { setFondFehler(tt(FOND_OFFEN)); toast && toast(tt(FOND_OFFEN), "err"); return; } setBearbeiten(null); };   // n°83 : l'écrit reste, le toast alerte — 11.11 rev : « changé » se juge comme Speichern (`bearbeitungGeaendert`, nom rogné)
  // Réordonner les catégories : monter/descendre (persisté).
  const verschieben = (id, delta) => {
    const i = reihenfolge.indexOf(id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= reihenfolge.length) return;
    const neu = [...reihenfolge];
    [neu[i], neu[j]] = [neu[j], neu[i]];
    dz.kategorienSetzen(neu);
  };

  /* 14.10.2026, ANC3 — la racine de l'écran porte le nom de la vue (décision ④,
     forme K16), comme `BilanzSchirm.jsx:39`. `datencenter` (14 cit., KONTROLLE)
     et `hoch474-datencenter` (4 cit., V3) demandent la MÊME valeur : une pose. */
  return (
    <div className="kf-lt rf-dispo-datencenter" data-anker="datencenter"><DatencenterZwilling dz={dz} mitarbeiter={(data && data.stammdaten && data.stammdaten.mitarbeiter) || []} akteur={akteur} drole={drole} />
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🗄")}</span>
          {/* CORRECTION 25.07 (démo) : le titre comptait TOUT le centre alors que
              l'écran n'affiche que « Mein Bereich ». L'Einsatzleitung lisait
              « DATENCENTER (17) » au-dessus de trois lignes — et les puces de
              catégorie, elles, comptaient juste. Le compteur suit désormais la
              portée réellement affichée. */}
          <span className="sec-t">{tt("DATENCENTER")} ({zahlOderStrich(dz.meine.length)})</span>
          <span className="grow" />
          {/* 05.09.2026, premium — DEUX BASCULES QUI NE DISAIENT PAS QU ELLES
              ETAIENT ENFONCEES. `.fp-typ-on` n'est peint dans la feuille que
              sous un parent `.fp-typ` (styles.js) — que ces boutons n'ont
              jamais eu : le Papierkorb ouvert avait exactement l'air du
              Papierkorb fermé. `.dz-kopf` est l'ancre qui manquait, et
              `aria-pressed` dit la même chose au lecteur d'écran. */}
          <button className={"btn-ghost sm no-print dz-kopf" + (ordnen ? " fp-typ-on" : "")}
            aria-pressed={ordnen} onClick={() => setOrdnen((v) => !v)}>
            ⇅ {tt("Kategorien ordnen")}</button>
          <button className={"btn-ghost sm no-print dz-kopf" + (dz.papierkorb ? " fp-typ-on" : "")}
            aria-pressed={!!dz.papierkorb}
            onClick={() => dz.setPapierkorb(!dz.papierkorb)}>
            🗑 {tt("Papierkorb")}{dz.imPapierkorb ? ` (${dz.imPapierkorb})` : ""}</button>
        </div>
        <div className="sec-b">
          {/* 01.10.2026 · clause 311 (étalon §1.2) — CE QUI EXPLIQUE SORT DE LA
              VUE. Cette phrase de cinq lignes au téléphone (161 px mesurés)
              poussait le premier document à 1 159 px du haut de l'écran. Elle
              reste dans le DOM, mot pour mot, derrière une ⓘ qui s'ouvre au
              doigt : une infobulle `title` ne s'ouvre pas sur un téléphone. */}
          <details className="dz-erkl">
            <summary>ⓘ {tt("Info")}</summary>
            <div className="hint">{tt("Alle Dokumente der App an einem Ort — automatisch nach Herkunft klassiert. Sortierung und Reihenfolge der Kategorien sind frei einstellbar und bleiben gespeichert. Jedes Profil sieht zuerst seinen eigenen Bereich (Posteingang) und kann jederzeit auf das ganze Haus umschalten.")}</div>
          </details>

          {/* WORTLAUT 455, LOT D — LES TROIS REGARDS (§11). Des onglets, pas
              trois écrans : la place et l'entrée de menu du centre ne bougent
              pas (« les menus existants ne bougent pas »). Le compte de
              « Zu klären » est celui des trois files qu'il porte. */}
          <DomaenenPostfach drole={drole} an={schalterAn(POSTFACH_SCHALTER)} /><div className="dc-blicke no-print" role="tablist" data-anker="datencenter.blicke">
            {/* Une prise LITTÉRALE par onglet (`anker`) : chaque onglet est la
                porte d'un regard au registre des écrans, et une porte se vise
                par son nom écrit, jamais par un gabarit. */}
            <BlickTab b="dokumente" anker="datencenter.blick.dokumente" blick={blick} waehlen={blickWaehlen} />
            <BlickTab b="dossiers" anker="datencenter.blick.dossiers" blick={blick} waehlen={blickWaehlen}
              zahl={zahlOderStrich(dossiers.gruppen.length)} />
            <BlickTab b="situationen" anker="datencenter.blick.situationen" blick={blick} waehlen={blickWaehlen}
              zahl={situationen.anzahl > 0 ? situationen.anzahl : null} />
          </div>

          {blick === "dossiers" && <DatencenterDossiers dossiers={dossiers} onFiche={ficheVonEintrag} nichtGelesen={!dz.laedt && !!dz.quellenFehler} />}
          {blick === "situationen" &&
            <DatencenterSituationen situationen={situationen} zielName={zielName} akteur={akteur} weeks={weeks} darfSchreiben={darfDateien} drole={drole} neuBerechnen={lz.refresh} auffaelligkeiten={veilleErgebnis} kandidaten={kandidaten} dokName={dokNameVonWurzel}
              toast={toast} onFiche={ficheVonEintrag} registerFehler={lz.registerFehler} />}

          {blick === "dokumente" && <>

          {/* Posteingang : Bearbeitungsstand — Konzept aus dem früheren
              „Eingang", der hier aufgegangen ist. */}
          <div className="kpis vw-abstand dz-kpis">
            <div className="kpi"><div className="ka" style={{ background: fix ? "var(--st-info)" : C.blue }} />
              <div className="kpi-row"><div className="kv">{dz.statusUngelesen ? "–" : zahlOderStrich(dz.bilanz.neu)}</div></div>
              <div className="kl">{tt("Neu")}</div></div>
            <div className="kpi"><div className="ka" style={{ background: fix ? "var(--st-warn)" : C.amber }} />
              <div className="kpi-row"><div className="kv">{dz.statusUngelesen ? "–" : zahlOderStrich(dz.bilanz.in_bearbeitung)}</div></div>
              <div className="kl">{tt("In Bearbeitung")}</div></div>
            <div className="kpi"><div className="ka" style={{ background: fix ? "var(--st-ok)" : C.green }} />
              <div className="kpi-row"><div className="kv">{dz.statusUngelesen ? "–" : zahlOderStrich(dz.bilanz.bearbeitet)}</div></div>
              <div className="kl">{tt("Bearbeitet")}</div></div>
            <div className="kpi"><div className="ka" style={{ background: fix ? "var(--st-neutral)" : C.slate }} />
              <div className="kpi-row"><div className="kv">{dz.statusUngelesen ? "–" : zahlOderStrich(dz.bilanz.archiviert)}</div></div>
              <div className="kl">{tt("Archiviert")}</div></div>
          </div>

          {/* 05.09.2026, premium — LES TROIS BARRES DU CENTRE (portée,
              recherche, catégories) portaient chacune leur repli et leur
              gouttière en dur, avec trois valeurs différentes. Elles passent
              par une seule classe (`.dz-leiste`) : même cadence, gouttière de
              l'échelle, et au pouce des boutons qui se répartissent la ligne
              au lieu de se serrer. `.kf-lt-akt` porte déjà le repli. */}
          <div className="kf-lt-akt dz-leiste no-print" ref={ueberlauf}>
            <button className={"btn-ghost sm" + (dz.nurMeine ? " fp-typ-on" : "")}
              aria-pressed={!!dz.nurMeine}
              onClick={() => dz.setNurMeine(true)}>📥 {tt("Mein Bereich")}</button>
            <button className={"btn-ghost sm" + (dz.nurMeine ? "" : " fp-typ-on")}
              aria-pressed={!dz.nurMeine}
              onClick={() => dz.setNurMeine(false)}>🗄 {tt("Ganzes Haus")}</button>
            <button className={"btn-ghost sm" + (dz.nurOffen ? " fp-typ-on" : "")}
              aria-pressed={!!dz.nurOffen}
              onClick={() => dz.setNurOffen(!dz.nurOffen)}>
              ● {tt("Nur unerledigte")}{dz.bilanz.offen ? ` (${dz.bilanz.offen})` : ""}</button>
          </div>

          {/* Recherche + tri */}
          <div className="kf-lt-akt dz-leiste dz-suche no-print">
            {/* 04.09.2026, audit des champs (R7) — `.inp.search` existe depuis
                toujours (styles.js:83) et n'était utilisée nulle part : trois
                écrans réinventaient chacun leur largeur. Le champ de recherche
                du Datencenter et celui du DokumentWaehler sont LE MÊME champ. */}
            <FilterSuche label={tt("Suche")} wert={dz.suche}
              setzen={dz.setSuche}
              platzhalter={volltext ? tt("Suchen: A-Nummer, AKTE, KW, Kennzeichen, Betrag, Text …") : tt("Suchen: Name, Zuordnung, Person …")} />
            {/* WORTLAUT 455, LOT D (§10 « Retrouver ») : la recherche qui
                comprend les mots de la maison et lit le texte des pièces. */}
            <button className={"btn-ghost sm dc-tap" + (volltext ? " fp-typ-on" : "")} aria-pressed={volltext}
              data-anker="datencenter.suche.volltext" onClick={() => setVolltext((v) => !v)}
              title={tt("Versteht A-Nummer, AKTE, KW, Kennzeichen, Betrag, Belegnummer, Funktion und Person, und sucht im Text der Dateien.")}>
              ⌕ {tt("Hausbegriffe und Text")}</button>
            <label className="fns">{tt("Sortieren nach")}{" "}
              <JosanWahl className="inp" value={dz.einst.sortFeld}
                onChange={(e) => dz.sortSetzen(e.target.value, dz.einst.sortRichtung)}>
                {SORT_FELDER.map((f) => <option key={f.id} value={f.id}>{tt(f.label)}</option>)}
              </JosanWahl></label>
            <button className="btn-ghost sm"
              onClick={() => dz.sortSetzen(dz.einst.sortFeld, dz.einst.sortRichtung === "asc" ? "desc" : "asc")}>
              {dz.einst.sortRichtung === "asc" ? "↑ " + tt("aufsteigend") : "↓ " + tt("absteigend")}</button>
          </div>

          {/* CE QUE LA RECHERCHE A COMPRIS, ET SI LE TEXTE ÉTAIT LÀ. Une
              recherche dans un texte qui n'a pas été lu ne dit pas « rien
              trouvé » : elle dit que le texte n'est pas lu, et offre de le
              lire, par paquet borné. */}
          {volltext &&
            <div className="dc-suchstand fns no-print" data-anker="datencenter.suche.stand">
              {!lz.lesung ? tt("Wird geladen …")
                : !suchErgebnis ? tt("Begriff eingeben: die Suche versteht die Wörter des Hauses.")
                  : <>
                    {suchErgebnis.verstanden.length > 0 &&
                      <span>{tt("Verstanden")}: {suchErgebnis.verstanden.map((t) => `${t.wort} (${tt(SUCH_ART_LABEL[t.art] || t.art)})`).join(" · ")}</span>}
                    {textStand && <span className="dc-textstand">
                      {" · "}{textStand.anzahl == null
                        ? tt("Text der Dateien nicht gelesen")
                        : `${tt("Text gelesen")}: ${textStand.frisch} / ${textStand.anzahl}`}</span>}
                  </>}
              <button className="btn-ghost sm dc-tap" data-anker="datencenter.suche.text-lesen"
                disabled={textLaeuft || !lz.lesung} onClick={textLesen}
                title={tt("Liest den Text der gezeigten Dateien (PDF, sonst Texterkennung), höchstens 20 auf einmal, nur auf diesem Gerät.")}>
                {textLaeuft ? tt("Wird gelesen …") : "📄 " + tt("Text der Dateien lesen")}</button>
            </div>}

          {/* Réordonnancement des catégories */}
          {ordnen &&
            <div className="ln-panel vw-abstand">
              <div className="ln-panel-t">⇅ {tt("Reihenfolge der Kategorien")}</div>
              {reihenfolge.map((id, i) => (
                <div key={id} className="drow fns">
                  <span className="w150">{katMeta(id).ic} {tt(katMeta(id).label)}</span>
                  {/* S38 (11.09.2026) — deux flèches sans un mot : la première
                      et la dernière ligne portaient un gris qu'on pouvait
                      lire comme une panne. Elles disent leur borne. */}
                  <button className="btn-ghost sm" disabled={i === 0}
                    title={i === 0 ? tt("Schon an erster Stelle") : ""}
                    onClick={() => verschieben(id, -1)}>↑</button>
                  <button className="btn-ghost sm" disabled={i === reihenfolge.length - 1}
                    title={i === reihenfolge.length - 1 ? tt("Schon an letzter Stelle") : ""}
                    onClick={() => verschieben(id, 1)}>↓</button>
                </div>
              ))}
              <div className="fns" style={{ marginTop: 6 }}>
                {tt("Gilt für die Sortierung nach Kategorie.")}</div>
            </div>}

          {/* Filtres par catégorie (comptés) */}
          <div className="kf-lt-akt dz-leiste no-print" ref={ueberlauf}>
            <button className={"btn-ghost sm" + (dz.kategorie ? "" : " fp-typ-on")}
              aria-pressed={!dz.kategorie}
              onClick={() => dz.setKategorie(null)}>{tt("Alle")} ({zahlOderStrich(dz.meine.length)})</button>
            {reihenfolge.filter((id) => dz.zaehler[id] || dz.kategorie === id).map((id) => (
              <button key={id} className={"btn-ghost sm" + (dz.kategorie === id ? " fp-typ-on" : "")}
                aria-pressed={dz.kategorie === id}
                onClick={() => dz.setKategorie(dz.kategorie === id ? null : id)}>
                {katMeta(id).ic} {tt(katMeta(id).label)} ({dz.zaehler[id] || 0})</button>
            ))}
          </div>

          {/* 05.09.2026, premium — le centre charge une LISTE : sa forme est
              connue d'avance, donc elle s'annonce en squelette (trois barres
              de largeurs différentes) et non par une phrase seule. Le mot part
              au lecteur d'écran, avec la même clef qu'avant. */}
          {dz.laedt &&
            <div className="vw-skel" aria-busy="true" aria-label={tt("Wird geladen …")}>
              <div className="skel-karte">
                <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
              </div>
              <div className="skel-karte">
                <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
              </div>
            </div>}
          {/* Trois vides différents, trois phrases différentes. Dire « rien ne
              correspond à la recherche » à un profil dont le domaine est
              simplement vide l'envoie chercher une faute de frappe qui
              n'existe pas — alors qu'il lui suffit d'ouvrir le reste.
              05.09.2026, premium : les trois phrases sont les mêmes ; ce qui
              change, c'est leur FORME — un état vide écrit (cadre pointillé,
              icône, respiration) au lieu d'un bandeau d'aide. */}
          {/* 30.10.2026 · G6 (22 #2, #3) — une lecture tombée n'est pas un centre vide. */}
          {!dz.laedt && (dz.quellenFehler || dz.statusFehler) &&
            <LeseFehlerHinweis fehler onErneut={() => dz.refresh()}
              text={dz.quellenFehler ? tt("Die Dokumente konnten nicht geladen werden — die Liste ist also nicht unbedingt leer.")
                : tt("Der Bearbeitungsstand konnte nicht gelesen werden — „Neu“ und die Zähler können falsch sein.")} />}
          {!dz.laedt && !dz.quellenFehler && (dz.fehlendeQuellen || []).length > 0 &&
            <LeseFehlerHinweis fehler onErneut={() => dz.refresh()} className="hint"
              text={`${tt("Nicht gelesene Quellen")}: ${(dz.fehlendeQuellen || []).map((k) => schluesselText(k).text).join(", ")} — ${tt("die Liste kann unvollständig sein.")}`} />}
          {!dz.laedt && !dz.quellenFehler && !zeilen.length &&
            <div className="empty vw-leer">
              <span className="empty-ic">🗄</span>
              {/* 16.10.2026 · BUGS-947, famille S103-7 — le COMPTE aussi passe
                  par le voile. « Ganzes Haus » ouvre `nurSichtbareKategorien`
                  (n°468) : annoncer `alle.length` promettait des pieces de
                  paie et de sante que le clic ne rendait pas, et ce seul
                  chiffre disait deja qu'elles existent. */}
              {dz.papierkorb && !dz.alleSichtbar.length ? tt("Der Papierkorb ist leer.") : <>{!dz.alleSichtbar.length ? tt("Noch keine Dokumente vorhanden.")   /* F13 : un Papierkorb vide n'est pas « tout a disparu » */
                : !dz.meine.length ? (
                  <>{tt("In deinem Bereich liegt nichts.")}{" "}
                    <button className="btn-ghost sm" onClick={() => dz.setNurMeine(false)}>
                      🗄 {tt("Ganzes Haus zeigen")} ({dz.alleSichtbar.length})</button></>
                ) : tt("Kein Dokument passt zur Suche.")}</>}</div>}

          {/* 04.09.2026 (ronde responsive) — SEPT COLONNES NE TIENNENT PAS
              DANS 390 px. Le cadre `.table-scroll` empêchait déjà la page de
              déborder (loi L1), mais au téléphone on ne lisait que deux
              colonnes sur sept : le nom du document sortait du cadre. Sous
              620 px, `.tbl-karten` replie chaque ligne en CARTE (une paire
              étiquette/valeur par ligne, l'étiquette venant de `data-l`) —
              règle 1 du brief : là où la LECTURE prime, la carte bat le
              tableau qui glisse. Au poste de travail, rien ne change : le
              tableau reste un tableau (les sondes a9-r07/a9-r22 le lisent). */}
          {/* 01.10.2026 · clause 311 — `dz-tabelle` ENVELOPPE le cadre au lieu
              de s'ajouter à sa classe : deux gardes (charte 4B, ronde
              responsive) lisent `"table-scroll tbl-karten"` et `"tbl"` mot pour
              mot, et le redessin ne touche pas aux prises. */}
          {!!zeilen.length && <div className="dz-tabelle">
            <div className="table-scroll tbl-karten">
              <table className="tbl"><thead><tr>
                <th>{tt("Kategorie")}</th><th>{tt("Dokument")}</th><th>{tt("Zuordnung")}</th>
                <th>{tt("Datum")}</th><th>{tt("Von")}</th><th>{tt("Stand")}</th><th />
              </tr></thead><tbody>
                {zeilen.map((d) => (
                  <tr key={d.id} data-anker={"datencenter.dokument." + d.id}>
                    <td data-l={tt("Kategorie")}><span className="wchip">{katMeta(d.kategorie).ic} {tt(katMeta(d.kategorie).label)}</span></td>
                    <td className="b" data-l={tt("Dokument")}>{dokName(d.name)}
                      {" "}
                      {d.bearbeitet && <span className="wchip blue">{tt("bearbeitet")}</span>}
                      {(d.zuordnungHerkunft || d.entferntHerkunft) && <div className="fns">{tt(d.entferntHerkunft ? "Entfernt von" : "Zugeordnet von")} {d.entferntHerkunft || d.zuordnungHerkunft}</div>}
                      {/* §10 : chaque résultat dit POURQUOI il est là, jamais un score nu. */}
                      {fundGruende && fundGruende.get(String(d.id)) && fundGruende.get(String(d.id)).length > 0 &&
                        <div className="fns dc-gruende" data-anker="datencenter.suche.gruende">
                          {tt("Gefunden über")}: {fundGruende.get(String(d.id)).map((g) => `${g.wort} → ${tt(FUND_FELD_LABEL[g.feld] || g.feld)}`).join(" · ")}</div>}</td>
                    <td data-l={tt("Zuordnung")}>{d.bezug || "—"}</td>
                    <td data-l={tt("Datum")}>{datumLabel(d.datum)}</td>
                    <td data-l={tt("Von")}>{werWort(d.wer)}</td>
                    <td className="no-print" data-l={tt("Stand")}>
                      {/* 16.10.2026 · BUGS-947 S102-7 — LA CORBEILLE AVAIT
                          ENCORE SON MENU. Les lignes du Papierkorb portent le
                          MEME balisage que les lignes vivantes : on pouvait y
                          changer le Stand d'une piece RETIREE du centre. Rien
                          de grave n'etait ecrit (la couche de suivi seule),
                          mais un controle pose sur une piece absente est un
                          controle qui ne veut rien dire. */}
                      <JosanWahl className="inp sm" data-anker={"datencenter.stand." + d.id} value={d.bearbStatus || "neu"}
                        disabled={!!dz.papierkorb || !darfDateien}
                        onChange={(e) => standSetzen(d, e.target.value)}>
                        {BEARB_STATUS.map((st) =>
                          <option key={st} value={st}>{bearbMeta(st).ic + " " + tt(bearbMeta(st).label)}</option>)}
                      </JosanWahl>{dz.statusUngelesen && <div className="fns" data-testid={"stand-ungelesen-" + d.id}>{tt("Stand nicht gelesen")}</div>}
                      {/* S68 — la note SE LIT sans ouvrir la boîte : une raison
                          qu'il faut aller chercher n'est pas une raison. */}
                      {d.bearbNotiz &&
                        <div className="fns" data-testid={"stand-notiz-" + d.id}>✎ {d.bearbNotiz}</div>}
                    </td>
                    <td className="no-print" data-l={tt("Aktionen")}>
                      <div className="kf-lt-akt">
                      {d.dateiId
                        ? <button className="linkbtn" onClick={() => ansehen(d)}>👁 {tt("Ansehen")}</button>
                        : <span className="fns">{tt("ohne Datei")}</span>}
                      {" "}
                      {/* WORTLAUT 455, LOT D — la fiche (§11), avec ou sans fichier. */}
                      <button className="linkbtn" data-anker="datencenter.fiche.oeffnen"
                        onClick={() => details(d)}>ⓘ {tt("Details")}</button>
                      {" "}
                      {/* ============================================================
                          PHASE C · 29.09.2026 (clause 219) — LA DOKUMENT-ANSICHT
                          DEPUIS LE DATENCENTER.

                          `herkunft` porte depuis le 29.09 « écran d'origine —
                          sert au clic ouvrir la source » (logic.js l.242), et
                          F4 pose `{ view: "dokument", id }` sur chaque ligne
                          d'Ausgangsdokument. PERSONNE NE L'APPELAIT : la règle
                          était juste, rien ne la déclenchait quand le fait
                          arrivait. C'est ce déclencheur.

                          Le bouton n'apparaît QUE pour une ligne qui porte
                          vraiment cette origine — pas pour les LN, le carburant
                          ou le Fahrzeugpostfach, qui ont leurs propres écrans et
                          ne sont pas des objets Dokument. Un bouton posé sur
                          toutes les lignes aurait ouvert un panneau vide cinq
                          fois sur six. */}
                      {d.herkunft && d.herkunft.view === "dokument" && <>
                        <button className="linkbtn" data-testid={"dokument-" + d.id}
                          title={d.herkunft.id
                            ? tt("Dokument-Ansicht öffnen")
                            : tt("Ohne Baustelle oder Dokument lässt sich der Schirm nicht öffnen.")}
                          onClick={() => dokumentAnsicht(d)}>📤 {tt("Dokument-Ansicht")}</button>
                        {" "}
                      </>}
                      {!darfDateien ? null : dz.papierkorb
                        ? <button className="linkbtn" onClick={() => wiederherstellen(d)}>↩ {tt("Wiederherstellen")}</button>
                        : <>
                          {/* 04.09.2026, S68 — LA PORTE DE LA PRÜFUNG. Le
                              `<select>` d'à côté pose un état d'un clic ; ici
                              on l'EXPLIQUE (note) et on RÉCLAME la pièce à
                              celui qui la porte. */}
                          <button className="linkbtn" data-testid={"pruefen-" + d.id}
                            onClick={() => setPruefen(d)}>🔍 {tt("Prüfen")}</button>
                          {" "}
                          <button className="linkbtn" onClick={() => { setFondFehler(""); setBearbeiten({ id: d.id, name: d.name, kategorie: d.kategorie, urspruenglich: { name: d.name, kategorie: d.kategorie } }); }}>✎ {tt("Bearbeiten")}</button>
                          {" "}
                          <button className="linkbtn del" aria-label={tt("Löschen")} onClick={() => entfernen(d)}>🗑</button>
                          {(d.bearbStatus === "archiviert" || d.bearbStatus === "geloescht") && <>
                            {" "}
                            <button className="linkbtn" onClick={() => suiviWiederherstellen(d)}>
                              ↩ {tt("Wieder in Arbeit")}</button>
                          </>}
                          {/* 04.09.2026, ronde 7 — retirer le SUIVI lui-même
                              (G8 : `statusEntfernen` n'avait aucun écran). */}
                          {hatManuellenStand(d, dz.statusOverlay) && <>
                            {" "}
                            <button className="linkbtn del" data-testid={"stand-weg-" + d.id}
                              onClick={() => suiviEntfernen(d)}>
                              ✕ {tt("Stand entfernen")}</button>
                          </>}
                        </>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody></table>
            </div></div>}
          </>}
        </div>
      </section>

      {/* §12.1/§12.2 — les doublons et ce qui manque, chantier par
          chantier. Ne s'affiche que s'il y a quelque chose à dire. */}
      <DokumentPruefung dokumente={dz.meine}
        baustellen={aktiveBaustellenNamen((data && data.weeks) || [])}
        onOeffnen={(id) => {
        const d = dz.meine.find((x) => x.id === id);
        if (d) ansehen(d);
      }} />

      {/* 04.09.2026, S68 — PRÜFEN une pièce : stand + note + demande au
          porteur. La boîte relit `dz.sichtbar` à chaque rendu pour ne jamais
          montrer un stand périmé après une écriture d'un collègue. */}
      {pruefen &&
        <DokumentPruefDialog
          /* 16.10.2026 · BUGS-947 S102-8 — `dz.sichtbar` est filtre par la
             sous-chaine du champ de recherche. Une piece trouvee par le
             TEXTE seul (WORTLAUT 455 : `zeilen` part de `sichtbarOhneSuche`)
             n'y est pas, et la boite retombait sur l'instantane `pruefen`,
             fige au moment du clic : la note et le Stand changes juste avant
             n'y paraissaient pas. `dz.meine` est la liste du DROIT, sans le
             filtre de recherche — le voile de n°468 y tient (hooks.js). */
          dok={dz.meine.find((x) => x.id === pruefen.id) || pruefen}
          akteur={akteur}
          onStand={(id, st, wer, notiz) => dz.bearbStatusSetzen(id, st, wer, notiz)}
          onAnfordern={(d, wer, notiz) => dz.unterlageAnfordern(d, wer, notiz)}
          onClose={() => setPruefen(null)}
          toast={toast} />}

      {/* LÖSCH-PROTOKOLL (Wortlaut 40) : ce qui reste d'une suppression. */}
      <div data-anker={DC_PAKET_TOR}><DatencenterNachweisPaket weeks={(data && data.weeks) || []} drole={drole} akteur={fix ? akteur : akteurPerson(verlaufAkteur())} einstellungen={(data && data.stammdaten) || null} /></div>
      {fix && protokollFehler && !protokoll.length &&
        <LeseFehlerHinweis fehler className="hint" onErneut={() => loeschProtokollLesen(true).then((p) => { setProtokoll(Array.isArray(p) ? p : []); setProtokollFehler(false); })}
          text={tt("Das Lösch-Protokoll konnte nicht gelesen werden — keine Einträge heißt hier nicht „keine Löschung“.")} />}
      {protokoll.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("🗑")}</span>
            <span className="sec-t">{tt("LÖSCH-PROTOKOLL")} ({protokoll.length})</span></div>
          <div className="sec-b">
            <div className="hint">{tt("Eine gelöschte Baustelle zieht ALLES mit — automatisch, in der ganzen App. Nur dieses Protokoll bleibt: wer, wann, was, warum.")}</div>
            <div className="table-scroll tbl-karten">
              <table className="tbl"><thead><tr>
                <th>{tt("Datum")}</th><th>{tt("Baustelle(n)")}</th><th>{tt("Wer")}</th>
                <th>{tt("Grund")}</th><th className="r">{tt("Kästen")}</th><th className="r">{tt("Bereiche")}</th><th className="r">{tt("Dateien")}</th>
              </tr></thead><tbody>
                {[...protokoll].reverse().map((p) => (
                  <tr key={p.id}>
                    <td data-l={tt("Datum")}>{p.ts ? new Date(p.ts).toLocaleString(activeLocale(),
                      { day: "2-digit", month: "2-digit", year: jahrStelle(), hour: "2-digit", minute: "2-digit", ...(fix ? { timeZone: "Europe/Berlin" } : {}) }) : "—"}</td>
                    <td className="b" data-l={tt("Baustelle(n)")}>{(p.baustellen && p.baustellen.length ? p.baustellen : [p.baustelle]).filter(Boolean).join(", ") || "—"}</td>
                    <td data-l={tt("Wer")}>{werWort(p.wer)}</td>
                    <td data-l={tt("Grund")}>{p.grund || "—"}</td>
                    <td className="r tnum" data-l={tt("Kästen")}>{p.kaesten ?? "—"}</td>
                    <td className="r tnum" data-l={tt("Bereiche")}>{p.bereiche ?? "—"}</td>
                    <td className="r tnum" data-l={tt("Dateien")}>{p.dateien ?? "—"}</td>
                  </tr>
                ))}
              </tbody></table>
            </div>
          </div>
        </section>}

      {/* VISIONNER — aperçu à l'écran (Wortlaut 22) */}
      {ansicht &&
        <div className="modal-bg" onMouseDown={(e) => { fondAnsicht.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondAnsicht.current = fondAnsicht.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondAnsicht.current && e.target === e.currentTarget) setAnsicht(null); }}>
          <div className="modal gross" {...dialogA11y(ansicht.dok.name)}>
            <div className="modal-h">
              <span className="antrag-ic blau">👁</span>
              <b>{ansicht.dok.name}</b>
              <button className="m-x" aria-label={tt("Schließen")} onClick={() => setAnsicht(null)}>{tt("×")}</button>
            </div>
            <div style={{ padding: "12px 18px" }}>
              <div className="fns" style={{ marginBottom: 8 }}>
                {katMeta(ansicht.dok.kategorie).ic} {tt(katMeta(ansicht.dok.kategorie).label)}
                {ansicht.dok.bezug ? ` · ${ansicht.dok.bezug}` : ""} · {datumLabel(ansicht.dok.datum)}
              </div>
              {/* 05.09.2026, premium — l'aperçu portait sa mesure et son rayon
                  en dur (8 px, hors des trois rayons de la maison) et, sur un
                  téléphone couché, 60 vh de PDF ne laissaient plus voir les
                  boutons. Les deux vues prennent une classe : rayon --r-s,
                  bord de la palette, et une hauteur qui s'ouvre en svh. */}
              {ansicht.datei && (/^data:image\//.test(ansicht.datei.data || "")
                ? <img className="dz-vorschau" src={ansicht.datei.data} alt={ansicht.dok.name} />
                : <div className="dz-vorschau-pdf pdf-scroll">{/* 02.11.2026 · HOTFIX : `<object>` est refusé en prod (object-src 'none') — pdf.js peint les pages (PdfSeiten.jsx). */}
                    <PdfSeiten data={ansicht.datei.data} titel={ansicht.dok.name} />
                  </div>)}
              {/* WORTLAUT 455, LOT D — la fiche (§11) sous l'aperçu : origine,
                  versions, « qui s'en sert », liens clos, exigences couvertes. */}
              {!lz.lesung
                ? <div className="hint dc-fiche">{tt("Wird geladen …")}</div>
                : <DokumentFiche fiche={fiche} zielName={zielName} onWiederOeffnen={darfDateien ? zeigerAufmachen : null}
                  onZuordnen={darfDateien ? ((e) => setFicheZuordnen({ wurzel: e.wurzel, name: e.name })) : null} />}
              {darfDateien && ficheZuordnen && <DatencenterZuordnen stueck={ficheZuordnen} kandidaten={kandidaten} akteur={akteur}
                drole={drole} neuBerechnen={lz.refresh} toast={toast} onSchliessen={() => setFicheZuordnen(null)} />}
              <div className="m-actions">
                <button className="btn-ghost" onClick={() => setAnsicht(null)}>{tt("Schließen")}</button>
                {ansicht.datei
                  ? <button className="btn-prim"
                    onClick={() => herunterladen(ansicht)}>⤓ {tt("Herunterladen")}</button>
                  : ansicht.dok.dateiId
                    ? <button className="btn-prim" onClick={() => ansehen(ansicht.dok)}>👁 {tt("Ansehen")}</button>
                    : null}
              </div>
            </div>
          </div>
        </div>}

      {/* MODIFIER — nom et catégorie, DANS LE CENTRE uniquement */}
      {bearbeiten &&
        <div className="modal-bg" onMouseDown={(e) => { fondBearb.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondBearb.current = fondBearb.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondBearb.current && e.target === e.currentTarget) fondBearbVerlassen(); }}>
          <div className="modal" {...dialogA11y(tt("Dokument bearbeiten"))}>
            <div className="modal-h">
              <span className="antrag-ic blau">✎</span>
              <b>{tt("Dokument bearbeiten")}</b>
              <button className="m-x" aria-label={tt("Schließen")} onClick={() => setBearbeiten(null)}>{tt("×")}</button>
            </div>
            <div style={{ padding: "12px 18px 20px" }}>
              <label className="lbl">{tt("Name")}
                <input className="inp" value={bearbeiten.name}
                  onChange={(e) => setBearbeiten({ ...bearbeiten, name: e.target.value })} /></label>
              <label className="lbl">{tt("Kategorie")}
                <JosanWahl className="inp" value={bearbeiten.kategorie}
                  onChange={(e) => setBearbeiten({ ...bearbeiten, kategorie: e.target.value })}>
                  {KATEGORIEN.map((k) => <option key={k.id} value={k.id}>{k.ic} {tt(k.label)}</option>)}
                </JosanWahl></label>{fondFehler && <div className="hint rot dz-form-fehler">✕ {fondFehler}</div>}
              <div className="hint" style={{ marginTop: 8 }}>
                {tt("Gilt nur im Datencenter: das Originaldokument, seine Akte und alle Daten der App bleiben unverändert.")}</div>
              <div className="m-actions">
                <button className="btn-ghost" onClick={() => setBearbeiten(null)}>{tt("Abbrechen")}</button>
                <button className="btn-prim" onClick={bearbeitenSpeichern}>{tt("Speichern")}</button>
              </div>
            </div>
          </div>
        </div>}
    </div>
  );
}

export { KATEGORIEN };

// ============================================================
//  SIM5 · X16-LANG (21.10.2026) — L'ECRAN DEMANDE LA TRADUCTION.
//
//  Mesure d'origine : `ist/formes-X16.json` sur `origin/sim5/mesure-s5`,
//  niveau BROWSER_STAGING, ecran `datencenter`, sous p-rolle-unterkunft et
//  p-rolle-fahrgemeinschaft, en fr, en, tr, pl et ro. Deux colonnes du
//  tableau peignaient un MOT DE LA MAISON tel quel :
//    · « Von » rendait `d.wer` brut — « Lohnbuchhaltung », « Einsatzleitung »,
//      « LN-Management » restaient allemands alors que le dictionnaire porte
//      les trois (ABW-X16-LANG-01/-04/-07/-10/-13 : « le mot est possede et
//      jamais demande ») ;
//    · « Dokument » rendait `d.name` brut, donc aussi le nom que le centre
//      pose lui-meme faute de nom de fichier (ABW-X16-LANG-02/-05/-08/-11/-14).
//
//  CE QUI N'EST PAS TRADUIT, ET POURQUOI. Ces deux champs portent tantot une
//  DONNEE (le nom d'une personne, le nom d'un fichier depose), tantot un MOT
//  DE LA MAISON. Un `tt` pose sur toute la valeur traduirait un fichier
//  nomme « Rechnung » et une personne qui s'appellerait comme un profil : on
//  ne traduit donc que ce qui EST un mot de la maison, et la table le dit —
//  `DROLE_LABEL` pour les profils, `istAutoName` (logic.js) pour les noms
//  que le centre pose. Tout le reste sort tel qu'il est entre.
// ============================================================
//  SIM5 · ABW-X16-LANG-01/04/07/10/13 (22.10.2026, O4) — CETTE LOI A DEMENAGE
//  dans `../hausWorte.js`, sans un mot de change (`werWort`, `ROLLEN_WORTE`).
//  Elle etait juste, et elle n'etait appelee qu'ICI : trois autres ecrans
//  d'O4 peignaient le meme genre de valeur a cru, et un profil y restait en
//  allemand pour cinq sixiemes de la maison. Partagee, un profil ajoute
//  demain se traduit PARTOUT ou nulle part — deux copies de la meme loi en
//  auraient fait une de trop. `dokName` reste ici : elle juge un nom que le
//  CENTRE pose (`istAutoName`, logic.js), ce qui est propre a cet ecran.

/** Le nom d'une piece : celui du fichier sort tel quel, celui que le centre
 *  a pose faute de fichier nomme est un mot de la maison. */
function dokName(n) {
  const s = String(n == null ? "" : n).trim();
  return istAutoName(s) ? tt(s) : n;
}
