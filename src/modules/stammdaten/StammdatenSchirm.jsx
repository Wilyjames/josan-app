/* eslint-disable react-hooks/exhaustive-deps -- T36 : même régime qu’App.jsx (ligne 1), le corps de Stammdaten y est identique */
// ============================================================
// T36 (12.11.2026, A.u-app1 ; concept validé par le propriétaire) — l'écran Stammdaten, SORTI d'App.jsx
// à comportement ÉGAL. Le corps de la fonction est octet pour octet celui d'App.jsx (l.18263–19498 de la
// base T36) ; chaque nom libre se résout vers la même source. Preuves : src/__tests__/t36/e1-*, e2-*.
// Ce qui reste dans App.jsx (Sec, StammTextFeld, LohnSaetze…), déclarations intactes, est importé d’App.jsx :
// cycle ESM sain, rien n’est lu à l’évaluation du module. App.jsx les exporte par une liste sur la l.6933,
// importe cet écran (l.14) et le réexporte (l.6933) ; ses imports devenus muets restent (même ordre d’évaluation).
// ============================================================
import { werHatRecht } from "../../lib/werDarf.js"; import { klartextBreit } from "../../lib/klartextBreit.js"; import { AUSTRITT_PLAN_GRUND, austrittOffeneZusagen, austrittSchichten, austrittZelleLeeren } from "../einsatzsteuerung/logic.js";
import BearbeitetGerade from "../dispoteam/components/BearbeitetGerade.jsx";
import { C } from "../../styles.js";
import { DOKUMENT_REGELN, dokumentRegel, dokumentRegelLabel } from "../verwaltung/logic.js";
import { DOPPELFUNKTIONEN_STANDARD, EINGEBAUTE_CODES, FUNKTIONEN, FUNKTIONS_KATALOG, eigeneFunktionPruefen, funktionsCode, funktionsKuerzel, funktionsLabel, setEigeneFunktionen } from "../../lib/woche.js";
import { DROLE_LABEL, DROLE_ORDER, SCHREIB_BEREICHE, ansichtenVon, darfBetriebsregeln, darfMitarbeiterEinladen, darfRechteAendern, darfSchreiben, istAdmin, schreibRechteFehler, schreibRollen, stammGruppeDarf, unentziehbar } from "../../lib/roles.js";
import DatumFeld from "../../components/DatumFeld.jsx";
import EinsatzbereichFeld from "../lohn/components/EinsatzbereichFeld.jsx";
import FicheLueckenHinweis from "./FicheLueckenHinweis.jsx";
import GeduldigesFeld from "../../components/GeduldigesFeld.jsx";
import JosanWahl from "../gemeinsam/JosanWahl.jsx"; import GeleseneZahl from "../gemeinsam/GeleseneZahl.jsx"; import { zahlOderStrich } from "../../lib/planUngelesen.js";
import { KOMBINATIONEN_STANDARD, kombinationAngelegtEreignis, kombinationEntferntEreignis, kombinationGrund, kombinationKollisionEreignis, kombinationenVon, standardFunktion } from "../../lib/funktionen.js";
import KontoUmhaengen from "./KontoUmhaengen.jsx"; import { kontoUmhaengenAusfuehren, zielZustand } from "./kontoUmhaengen.js"; import { emailWarnungen, kontoFixAn, kontoFixPerMail, kontoVerwaist, lebendeIds, nichtVerknuepft } from "./kontoFix1208.js"; import KontenPruefung from "./KontenPruefung.jsx"; import { appNichtVerknuepft, kontenFehlerText, kontenHotfixAn, kontenPruefung, kontoAnzeige } from "./kontenHotfix1213.js";   /* Z1 HOTFIX 5 (13.12) : verwaltung:konten_hotfix_1213 (AUS = l écran d hier) */   // M3 konto-fix 1208 (B2 · B3 · G3 · G4 · G5 ; G7 · G11 · C6 · C7 sous verwaltung:konto_fix_1208)
import ModuleJeProfil from "../rechte/ModuleJeProfil.jsx";
import { NUR_SUIVI_ROLLEN } from "../lohn/rechte.js";
import { PSA, PSA_BASE, SAFE, SAFE_BASE } from "../../lib/psa.js";
import React from "react";
import RechteMatrix from "../rechte/RechteMatrix.jsx";
import { STAMM_ORDNUNG, zielStundenNormal } from "./stammSchirm.js"; import StammUnten from "./StammUnten.jsx"; import { faul } from "../../components/FaulerBildschirm.jsx"; import { wasFehltAn } from "../standardwerte/wasFehltRein.js"; import { darfListe, listeEinlesenAn } from "./listeEinlesen/schalter.js"; import { aufbewahrungZeigenAn } from "./aufbewahrung1225.js";
import StammFaulBlock from "./StammFaulBlock.jsx"; import StammMaZeile from "./StammMaZeile.jsx"; import { stammMaZeileSofort } from "./stammMaZeilenSchalter.js";   // 18.11 LENTEUR : perf:stamm_ma_zeilen (AUS) — les lignes Mitarbeiter loin de l'écran attendent
import StammKopf from "./StammKopf.jsx"; import { andererWeg, einladungSatz, serienWache, versandTon } from "./mailNichtRaus1223.js";   // P6 23.12 : le mail de connexion pas parti
import { StundensatzAbweichungen } from "../lohn/components/StundensatzMatrix.jsx";
import { URLAUB_NICHT_ERFASST, urlaubAnspruchAusFiche, urlaubSaisieFestAn } from "../verwaltung/urlaubSaisieFest.js";
import { VORSCHAU_HORIZONT_LABEL, VORSCHAU_HORIZONT_MAX, VORSCHAU_HORIZONT_MIN, VORSCHAU_HORIZONT_STANDARD, vorschauHorizont } from "../../lib/vorschauAblauf.js";
import { VORSCHAU_SATZ, regimeVorschau, registerFortschritt, vorschauSatz } from "../verwaltung/regimeVorschau.js";
import VerbundenTiroir from "./VerbundenTiroir.jsx";
import ZahlFeld from "../../components/ZahlFeld.jsx";
import { activeLocale, tt } from "../../i18n.js";
import { adminAntwortFehler } from "../../lib/kontenFehler.js"; import { LeseFehlerHinweis } from "../../components/LeseFehler.jsx"; import { UNGELESENE_LISTE } from "../verwaltung/leseFehlerUrteil.js";
import { adminMitFrist, passwortUnsicher, kontoFristText, kontenMitStand, einladungAnAlteAdresse, kontoDerAdresse, mailAndererTraeger, mailGleich } from "../verwaltung/einladung.js";
import { akteurPerson, logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
import { clean, formatTel, normTel, uid } from "../../lib/format.js";
import { darfDokumentRegel, dokumentRegelSetzen, verwaltungRepository } from "../verwaltung/repository.js";
import { distanzRepository } from "../einsatzsteuerung/repository.js";
import { eintrittFehler, eintrittFixAn, eintrittInFrappe, eintrittMax } from "./eintritt.js"; import EintrittFeld from "./EintrittFeld.jsx";   // hotfix 11.12 : stammdaten:eintritt_fix_1211 (AUS)
import { neuerMitarbeiterMitSpur as ficheMitSpurAnlegen } from "../verwaltung/mitarbeiterAnlegen.js"; import { LINK_ERSETZT, ausstehendAbwarten, ausstehendMerken, einladenSperre, ficheNachSchreiben, maAnlageAn } from "./maAnlage.js"; import MaNameFeld from "./MaNameFeld.jsx"; import GeburtstagFeld from "./GeburtstagFeld.jsx"; import MaEntwurf from "./MaEntwurf.jsx"; /* 18.12 PRIORITÄT 1 : stammdaten:ma_anlage_1218 (AUS) — maAnlage.js */
import { frage } from "../../lib/frage.js";
import { funktionenRepository } from "../verwaltung/funktionenRepository.js";
import { heuteIso } from "../../lib/dates.js";
import { isSakraFn, setPausenregel } from "../../lib/lohn.js";
import { kontenAusCache, kontenCacheBinden, kontenMerken } from "../../lib/kontenCache.js";
import { maPasst } from "../../lib/maSuche.js";
import { mitarbeiterEntfernen } from "../../lib/stammdaten.js";
import { notificationsRepository } from "../notifications/repository.js";
import { austrittLohnMelden } from "./austrittLohnGlocke.js";   // L8 v2 (30.11, C50)
import OnboardingCheckliste from "./OnboardingCheckliste.jsx";   // F4 vague 3 (30.11, C50) : verwaltung:onboarding_checkliste_1130 (AUS)
import { rechteGeladen, schreibListeSetzen } from "../../lib/rechte.js";
import { rechteKatalogEinmal } from "../../lib/rechteKatalogEinmal.js";
import { sGet, schreibFehlerText } from "../../lib/storage.js"; import { krankAmAustrittHinweis } from "../lohn/krankAmAustritt.js"; import { austrittPlanMelden, planBleibtSatz } from "./austrittPlan1223.js";
import { stammNeueFiche } from "../verwaltung/neueFiche.js";
import { schalterAn as stammSchalterAn } from "../../data/backendFlag.js"; import { falteAnmelden } from "../../lib/hotfixEntlasten1215.js";
import { FIX_GROS1, kaskadeFehlerText, schichtenMitFunktion } from "../../lib/fixGros1.js"; import { geprueftSchreiben } from "../lohn/stammdatenRueckleser.js";   // gros-1 (08.12) : interrupteur read_from["stamm:fix_gros1_1208"], AUS = comme avant
import { stammVorladen } from "./stammVorladen.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { supabase } from "../../supabase.js";
import { tempPasswort } from "../../lib/bugs947/zufall.js";
import { usePasstPlatzhalter } from "../../lib/feldPassung.js";
import { useVerwaltung } from "../verwaltung/hooks.js"; import { StammLage } from "../verwaltung/components/PersonalLage.jsx"; import { abwesenheitenNachlesen } from "./austrittNachlesen1223.js"; import { StammZwilling } from "../zwillingRegler/verhalten/PersonalZwilling.jsx";   /* Z1 F5b (13.12) : clé zwilling:modul_verhalten_1213, AUS = rien rendu ni lu */
import { vertragsAnspruch } from "../../lib/vertrag.js";
import { zahlUrteil, zahlWert } from "../../lib/eingabeUrteil.js";
import { BaustellenAdressenPanel, BueroPersonal, FunktionsListe, I, KundenStammdaten, LohnSaetze, Sec, StammTextFeld, ZertPflege, austrittGesperrteMelden, austrittMonatGesperrt, austrittMonatsKarte, demoAdmin, kvFarbe, meldeZugangEntzug, rechteGesten } from "../../legacy/App.jsx";   // T36 : déclarations restées dans App.jsx (exportées sur leur ligne) — import en cycle, lues seulement au rendu
const {useEffect,useMemo,useState}=React; const ListeEinlesen=faul(()=>import("./listeEinlesen/ListeEinlesen.jsx")); const AufbewahrungLesen=faul(()=>import("./AufbewahrungLesen.jsx")); const WasFehlt=faul(()=>import("../standardwerte/WasFehlt.jsx"));   // C2-EINSTELLEN 8

export function Stammdaten({data,setStammdaten,mutiereStammdaten,onExport,onImport,drole,onZiel=null,startSuche="",toast,qualis,setQualis,clearWeeks,importSharePoint,demoOn,setDemoMode,updateWeek,mitarbeiterUmbenennen}){
  const sd=data.stammdaten;
  // 09.10.2026 : « dans la liste des Mitarbeiter on doit pouvoir faire la
  // recherche ». Le nom vit dans un champ de saisie, que Strg+F ne lit pas.
  const [maSuche,setMaSuche]=useState(startSuche||"");   /* F1 VT2609 #26 (stammdaten:start_suche) : l'hôte ouvre les Stammdaten sur la personne du Zahlen-Cockpit ; sans elle, "" comme avant */ const [maSucheFeld,maSuchePh,maSucheTitel]=usePasstPlatzhalter(tt("Mitarbeiter suchen (Name, E-Mail, Telefon) …"),tt("Mitarbeiter suchen …"));/* r363.6 (O1) */
  // ============================================================
  //  01.10.2026 · W7 (Wortlaut 259) — LA ZUORDNUNG DE LA VERWALTUNG, LUE ICI
  //  PARCE QUE LA LISTE DES FONCTIONS EN A BESOIN.
  //
  //  `state:verwaltung.maFunktionen` est la seconde moitié de « quelle fonction
  //  tient cet homme » : la fiche porte l'une, ce magasin porte l'autre, et
  //  `bestaetigteFunktionen` les lit toutes les deux. Le hook sort du MÊME
  //  cache TanStack que les neuf autres `useVerwaltung()` de ce fichier : il ne
  //  déclenche pas une seconde requête.
  // ============================================================
  const vwFn=useVerwaltung();
  // ============================================================
  //  01.10.2026 · W7 — APRÈS AVOIR CLASSÉ, LES DEUX MOITIÉS SE REMETTENT EN
  //  PHASE, Y COMPRIS CELLE QUI VIT EN MÉMOIRE DE CETTE PAGE.
  //
  //  LE RISQUE, MESURÉ DANS LE CODE. La porte écrit DEUX endroits : la FICHE
  //  (`app:stammdaten`, par `sSet`) puis la Zuordnung de la Verwaltung
  //  (`state:verwaltung.maFunktionen`). La seconde est rafraîchie par le hook
  //  ; la PREMIÈRE, non — `data.stammdaten` reste l'instantané que cette page
  //  tenait AVANT le clic. Or cet écran écrit `app:stammdaten` par ailleurs
  //  (PSA, paramètres, clients) avec `setStammdaten(...sd...)`, qui part de cet
  //  instantané : le geste suivant sur un AUTRE champ aurait reposé l'ancien
  //  `funktionen` et effacé la classification. Muettement, de surcroît, parce
  //  que `funktionenVon` lit la Zuordnung EN PREMIER et continuerait de dire
  //  la vérité : les deux moitiés auraient divergé sans que rien ne rougisse.
  //
  //  LE GESTE EST UNE IDENTITÉ, PAS UNE SECONDE DÉCISION. `mutiereStammdaten`
  //  rejoue sa mutation sur une lecture FRAÎCHE dans la file CAS de la clé
  //  (n°460) : avec `roh => roh`, elle relit ce que la porte vient d'écrire et
  //  remet `data.stammdaten` à cette vérité, sans rien ajouter ni retirer. Ce
  //  n'est pas une écriture de plus au sens du métier — c'est la lecture qui
  //  manquait, faite par le seul chemin de cette page qui lise frais.
  // ============================================================
  const nachKlassierung=async()=>{
    vwFn.refresh();
    try{await mutiereStammdaten((roh)=>roh);}
    catch(e){toast(tt(e&&e.message)||tt("Nicht möglich"),"err");}
  };
  // ============================================================
  //  01.10.2026 · W7 — QUI CLASSE UN HOMME A UN NOM, PAS UN LIBELLÉ DE PROFIL
  //  (n°159, Wortlaut 260 ; même défaut que celui corrigé le 01.10 sur le
  //  Nachtrag, e2d89715).
  //
  //  Le `von` de la porte DEVIENT l'`akteur` de la ligne de Verlauf
  //  (funktionenRepository l.139 et l.193). Écrire « Verwaltung » y mettrait un
  //  RÔLE : six mois plus tard, personne ne saurait qui a décidé qu'un homme
  //  tient la 302 SAS/BE — et c'est précisément ce que la clause 229 appelle
  //  « nachweisfest ». `akteurPerson(verlaufAkteur())` est la source du nom dans
  //  cette maison (le même appel qu'aux l.2344, 4123 et 4155) ; le libellé du
  //  profil ne reste qu'en DERNIER recours, quand la session n'a pas de
  //  personne — un nom inventé serait pire que l'aveu.
  // ============================================================
  const werKlassiert=()=>akteurPerson(verlaufAkteur())||DROLE_LABEL[drole]||drole||"Verwaltung";
  // Seuls Administrator, GF et Teamleiter changent les règles d'exploitation
  // (Wortlaut) : une bascule ici bloque ou débloque toute la planification.
  const darfRegelnAendern=darfBetriebsregeln(drole);const darfRechteRegeln=darfRechteAendern(drole);const rechteZu=stammSchalterAn("stamm:rechte_zu");const[rechteOffen,setRechteOffen]=useState(()=>!rechteZu);useEffect(()=>falteAnmelden({enthaelt:(a)=>a==="stammdaten.alle_rechte",oeffnen:()=>setRechteOffen(true)}),[]);const rechteSb=useMemo(()=>(rechteZu?rechteKatalogEinmal(supabase):supabase),[rechteZu]);const rechteKnopf=<button type="button" className="linkbtn" data-anker="stammdaten.rechte_oeffnen" onClick={()=>setRechteOffen(true)}>{tt("Rechte anzeigen")}</button>;   /* PR-gf-l-04 · interrupteur read_from["stamm:rechte_zu"] (AUS, fiche docs/schalter/stamm-rechte-zu.md) : EIN = les trois matrices de droits repliées jusqu au clic, et UNE lecture de rechte_katalog partagée ; AUS = comme avant */   // 27.10.2026 : règles d'exploitation = `sonder.betriebsregeln` ; changer les DROITS = `rechte.write`, Administrator seul (Inhaber)
  // S35 (04.09.2026) — LA SPERRREGEL A SON PROPRE DROIT, LU À LA PORTE.
  // Il ajoute la Verwaltung au cercle (c'est son métier, et le scénario
  // l'envoie basculer le régime) sans toucher au droit de régler la matrice.
  const darfDokRegel=darfDokumentRegel(drole);
  // La bascule est une DÉCISION : elle peut rendre tout un effectif non
  // planifiable en un clic. Question d'abord, porte ensuite — la porte garde
  // le droit, prévient les nouveaux bloqués et écrit au Verlauf.
  // ------------------------------------------------------------
  //  01.10.2026 · G5 — COMPTER AVANT DE FERMER (fenêtre 5).
  //
  //  La question demandait « veux-tu durcir la règle ? » sans dire COMBIEN
  //  d'hommes cela bloque, et le compte n'arrivait qu'après, dans le toast,
  //  quand le geste était fait. La prévision appelle la MÊME fonction que la
  //  bascule avec le régime qu'on n'a pas encore activé : aucun calcul neuf,
  //  donc aucune divergence possible entre ce qui est annoncé et ce qui
  //  arrive (le banc de G5 joue les deux sur le même sol à la même heure et
  //  exige qu'ils coïncident).
  //
  //  LE CHIFFRE RESTE HORS DES CHAÎNES TRADUITES. Une phrase interpolée qui
  //  commence par un nombre (« 1 Mitarbeiter würden neu gesperrt ») ne se
  //  retrouve dans aucun dictionnaire, et serait sortie en allemand dans les
  //  cinq autres langues — au moment précis où quelqu'un décide de bloquer un
  //  effectif. Le module rend donc des morceaux, et l'écran les assemble.
  //
  //  ET SI LA MESURE N'A PAS EU LIEU, ELLE LE DIT : un magasin non lu rend
  //  « nicht gemessen » avec son motif, jamais un zéro rassurant.
  // ------------------------------------------------------------
  //  L'avancement du registre, lu une fois par changement de ses sources : il
  //  parcourt tout l'effectif contre tout le catalogue, ce n'est pas un calcul
  //  à refaire à chaque frappe de clavier de cet écran.
  const registerLage=useMemo(()=>registerFortschritt({mitarbeiter:sd.mitarbeiter||[],
    maDokumente:vwFn.maDokumente,dokumentTypen:vwFn.dokumentTypen,maFunktionen:vwFn.maFunktionen}),
  [sd.mitarbeiter,vwFn.maDokumente,vwFn.dokumentTypen,vwFn.maFunktionen]);
  const vorschauZeile=(s)=>{
    if(!s)return "";
    if(s.anzahl==null)return tt(s.text)+(s.grund?" · "+tt(s.grund):"");
    if(!s.anzahl)return tt(s.text);
    const stueck=[String(s.anzahl),tt(s.text)];
    if(s.namen.length)stueck.push(s.namen.join(", "));
    if(s.rest>0)stueck.push(`${s.rest} ${tt(VORSCHAU_SATZ.weitere)}`);
    return stueck.join(" · ");
  };
  const dokRegelWechseln=async(r)=>{
    if(dokumentRegel(sd)===r)return;
    let satz;
    try{
      const S=await verwaltungRepository.uebersicht();
      satz=vorschauSatz(regimeVorschau({mitarbeiter:sd.mitarbeiter||[],maDokumente:S.maDokumente,
        dokumentTypen:S.dokumentTypen,maFunktionen:S.maFunktionen,einstellungen:sd,regime:r}));
    }catch(e){console.warn("[sperrregel] Vorschau nicht gemessen",e);satz={anzahl:null,text:"nicht gemessen",grund:e&&e.message};}
    const zeile=vorschauZeile(satz);
    if(!await frage({titel:tt("Sperrregel für die Planung ändern?"),gefahr:r==="auch_fehlend",
      text:tt(dokumentRegelLabel(r)),
      details:[r==="auch_fehlend"
        ?tt("Streng: ohne hinterlegten Nachweis keine Planung. Sperrt sofort alle Mitarbeiter mit unvollständiger Akte.")
        :tt("Standard: eine unvollständige Akte hält den Betrieb nicht an; nur ein abgelaufener Nachweis mit eingeschalteter Sperre sperrt."),
        zeile].filter(Boolean).join(" · "),
      okLabel:tt("Regel ändern")}))return;
    try{
      const res=await dokumentRegelSetzen(r,{drole,stammdaten:sd,
        schreiben:async(sdNeu)=>{if(stammSchalterAn(FIX_GROS1))return (await geprueftSchreiben(setStammdaten(sdNeu),(f)=>dokumentRegel(f)===r))!=="verloren";/* gros-1 n°9 : AN = la Sperrregel relue avant « neu gesperrt » */setStammdaten(sdNeu);return true;}});
      if(res.neuGesperrt.length)
        toast(`${res.neuGesperrt.length} ${tt("Mitarbeiter neu gesperrt")}`,"warn");
    }catch(e){toast(tt(e&&e.message)||tt("Nicht möglich"),"err");}
  };
  // ------------------------------------------------------------
  //  03.09.2026, agents (banc rollen-schreibrechte-ohne-schirm, A4 · ①③) —
  //  LA CLAUSE DU WORTLAUT N'AVAIT PAS DE MÉCANISME.
  //  Mesuré à la source : `SCHREIB_BEREICHE` (treize domaines étiquetés) n'était
  //  rendue par aucun écran, `schreibRechteFehler` n'était appelée nulle part, et
  //  `stammdaten.schreibrechte` n'était JAMAIS écrite — App.jsx et
  //  FuhrparkBereich.jsx ne faisaient que la lire. La règle « peut être changée
  //  par l'administrateur, le geschäftsführer ou le chef d'équipe » était lisible
  //  dans le code, exécutable par la fonction, et inatteignable par la personne à
  //  qui elle est adressée. Voici sa porte, sous la même garde
  //  (`darfRegelnAendern`) que les autres règles d'exploitation.
  //  Le validateur parle AVANT d'enregistrer : rien n'entre dans les Stammdaten
  //  sans être passé par `schreibRechteFehler` — décocher la dernière rôle d'un
  //  domaine est refusé et DIT, au lieu de retomber en silence sur le standard.
  // ------------------------------------------------------------
  const schreibRechte=(sd&&sd.schreibrechte)||null; const stammDarf=stammGruppeDarf("stamm",drole,schreibRechte),maDarf=stammGruppeDarf("mitarbeiter",drole,schreibRechte),emailDarf=stammGruppeDarf("email",drole,schreibRechte),funktionenDarf=stammGruppeDarf("funktionen",drole,schreibRechte);const personalaktenDarf=darfSchreiben("verwaltung",drole,schreibRechte);   /* K3-FIX-BEISEITE 29.10 : das Écran bietet je Feldgruppe nur an, was der Server hält (roles.js stammGruppeDarf) — sonst 42501, Warteschlange, Papierkorb */ const importDarf=darfSchreiben("plan",drole,schreibRechte)||darfSchreiben("verwaltung",drole,schreibRechte)||darfSchreiben("stammdaten_import",drole,schreibRechte);   // r35 Q4 + Inhaber 28.10 : le lecteur (QM) ne reçoit pas un import qui ne peut qu échouer ; le Teamleiter le garde (schreiben.stammdaten_import)
  // 05.09.2026 · S19 — LA LIGNE DE VERLAUF NE DISAIT QUE LA CLE TECHNIQUE.
  // `ref:bereich` (la chaine « lohn_abzuege ») : `bezugText` ne deplie
  // `details` que lorsque `ref` porte un IDENTIFIANT NU (n°136), donc le
  // libelle « Lohnabzüge » range juste a cote n'atteignait jamais l'ecran.
  // Qui relit le journal cherchait « Lohnabzüge » et ne trouvait rien.
  // `ref` devient l'objet que `refText` ecrit en toutes lettres : la cle ET
  // le libelle traduit, sur la meme ligne. Rien d'autre ne bouge — ni le
  // domaine `stammdaten`, ni le code `schreibrechte_geaendert` : le journal
  // est append-only, les lignes deja ecrites gardent leur forme.
  const rechteSpur=(bereich,vorher,nachher)=>{
    if(vorher===nachher)return;                       // le journal ne dit pas le rien
    logEreignis({domaene:"stammdaten",aktion:"schreibrechte_geaendert",
      ref:{bereich,feld:tt((SCHREIB_BEREICHE[bereich]||{}).label||bereich)},
      vorher,nachher,details:{bereich,label:(SCHREIB_BEREICHE[bereich]||{}).label||bereich}})
      .catch(()=>{});                                 // le journal ne bloque jamais une saisie
    // ============================================================
    //  04.09.2026 — S83 · « RECHT GEÄNDERT » SONNE ENFIN CHEZ CEUX QUI
    //  RÉPONDENT DE LA MAISON.
    //
    //  MESURÉ (ronde 6) : cette porte écrivait sa ligne de Verlauf et
    //  n'appelait AUCUN `melde`. Trois rôles peuvent changer la matrice
    //  (`DARF_RECHTE_AENDERN` : master, chefin, teamleiter) — le Teamleiter
    //  pouvait donc retirer à l'Einsatzleitung le droit d'écrire le plan, et
    //  la Geschäftsführung ne l'apprenait qu'en relisant le journal, si elle
    //  y pensait. Un droit qui change en silence est un droit qu'on découvre
    //  au moment où il manque.
    //
    //  La cloche part à `master` ET `chefin` — jamais au seul auteur du
    //  geste. `id` déterministe par domaine : dix clics sur la même matrice
    //  ne font pas dix cloches, seulement la dernière vérité.
    //  Aucun code d'action neuf : la trace reste `schreibrechte_geaendert`.
    // ============================================================
    const wer=(verlaufAkteur()&&verlaufAkteur().name)||DROLE_LABEL[drole]||drole||"—";
    const feld=tt((SCHREIB_BEREICHE[bereich]||{}).label||bereich);
    ["master","chefin"].forEach(ziel=>{
      notificationsRepository.sende({an:"dispo:"+ziel,typ:"recht_geaendert",prioritaet:"wichtig",
        id:`recht-geaendert:${bereich}:${ziel}`,titel:tt("Schreibrecht geändert"),
        text:`${feld} — ${vorher||tt("(keine)")} → ${nachher||tt("(keine)")} · ${wer}`,
        ziel:{view:"stamm"}}).catch(e=>console.warn("[stamm] Recht-Notif",e));});
    // ============================================================
    //  04.09.2026 — S31 · CELUI À QUI ON RETIRE LE DROIT NE L'APPRENAIT
    //  QU'EN BUTANT DESSUS.
    //
    //  MESURÉ (S31, ligne « Notifications » de son tableau d'impact : « le
    //  profil touché est prévenu, pas laissé dans le noir »). La cloche
    //  ci-dessus part à `master` et `chefin` — ceux qui RÉPONDENT de la
    //  maison. Le profil dont le droit vient d'être retiré, lui, ne recevait
    //  RIEN : sa session reste ouverte (elle ne doit surtout pas se fermer),
    //  son menu reste entier, et il découvrait le retrait au moment où
    //  « Speichern » refuse — un brouillon en cours dans les mains. C'est
    //  exactement l'écran que S31 joue à 14 h 03.
    //
    //  CE QUI PART ICI. Une cloche par profil TOUCHÉ, dans les DEUX sens :
    //  annoncer « entzogen » à quelqu'un qui vient de RECEVOIR le droit
    //  serait faux (la leçon de `rechtEntzogenNotif`, Q21). `master` et
    //  `chefin` en sont exclus : ils ont déjà la leur, et deux cloches sur
    //  un seul fait finissent par diverger (n°268/269). `id` déterministe
    //  par domaine ET par profil : dix clics sur la même matrice ne font
    //  pas dix cloches, seulement la dernière vérité. Aucun `typ` neuf,
    //  aucun code d'action neuf — la trace reste `schreibrechte_geaendert`.
    // ============================================================
    const alsListe=(s)=>String(s||"").split(",").map(x=>x.trim()).filter(Boolean);
    const vorRollen=alsListe(vorher),nachRollen=alsListe(nachher);
    const beruehrt=[...vorRollen.filter(r=>!nachRollen.includes(r)).map(r=>({rolle:r,dazu:false})),
      ...nachRollen.filter(r=>!vorRollen.includes(r)).map(r=>({rolle:r,dazu:true}))];
    beruehrt.filter(b=>b.rolle!=="master"&&b.rolle!=="chefin").forEach(({rolle,dazu})=>{
      notificationsRepository.sende({an:"dispo:"+rolle,typ:"recht_geaendert",prioritaet:"kritisch",
        id:`recht-geaendert:${bereich}:${rolle}`,
        titel:dazu?tt("Schreibrecht erhalten"):tt("Schreibrecht entzogen"),
        text:`${feld} — ${dazu?tt("Du darfst hier jetzt schreiben."):tt("Du darfst hier nicht mehr schreiben.")} · ${wer}`,
        ziel:{view:"konto"}}).catch(e=>console.warn("[stamm] Recht-Notif (betroffen)",e));});};
  const rechteSetzen=(bereich,liste)=>{
    const fehler=schreibRechteFehler(bereich,liste);
    // 03.09.2026 (soir) · K-1729 — le motif partait BRUT à l'écran : en fr,
    // « Mindestens eine Rolle wählen — … » alors que le catalogue traduit
    // déjà la tête de phrase. Le manque était le branchement, pas le mot.
    if(fehler){toast(tt(fehler),"warn");return;}      // dit AVANT d'enregistrer
    const vorher=schreibRollen(bereich,schreibRechte).join(", ");
    if(rechteGeladen()){const neu=liste.includes("master")?liste:["master",...liste];schreibListeSetzen(supabase,bereich,schreibRollen(bereich,null),neu).then(()=>rechteSpur(bereich,vorher,neu.join(", "))).catch(e=>toast(tt(e&&e.message)||tt("Nicht möglich"),"err"));return;}   // W4 · 27.10.2026 : la table role_permissions est la vérité — `rechte_setzen` (RPC), plus les Stammdaten
    setStammdaten({...sd,schreibrechte:{...(sd.schreibrechte||{}),[bereich]:liste}});rechteSpur(bereich,vorher,schreibRollen(bereich,{[bereich]:liste}).join(", "));};
  const {rechtUmschalten,rechteStandard}=rechteGesten({sd,schreibRechte,rechteSetzen,setStammdaten,toast,rechteSpur});   // T36 (décision A) : les deux gestes restent dans App.jsx l.18485–18493 (le drehbuch les cite) — même texte, mêmes valeurs








  // n°226 : la Pausenregel décide des NETTO-Stunden de toute la paie — même
  // trace que LohnSaetze (n°134) : sujet dans `ref`, a===b muet, jamais bloquant.
  // 03.09.2026 (14 h) — TOUS les codes émis ici passent au SOULIGNÉ ASCII
  // (`feiertag_entfernt`, `zuschlag_regel_geaendert`, `steuerklasse_geaendert`…).
  // Ils étaient les seuls du dépôt à porter un ESPACE : un code de journal est
  // une CLÉ, et `aktionRepli` (repli append-only de K-1676) déplie déjà `_` en
  // espace — les deux formes désignaient le même acte. Le libellé lisible est
  // dans AKTION_LABEL ; l'ancienne clé y reste, marquée « historique ».
  const pauseVorherRef=React.useRef({}); const[maEntwurf,setMaEntwurf]=useState(null);const maAnlage=maAnlageAn();const maAnlageKlick=(e)=>{const b=e.target&&e.target.closest&&e.target.closest("button");if(!b||b.disabled||b.textContent.trim()!==tt("+ Mitarbeiter"))return;e.preventDefault();e.stopPropagation();setMaEntwurf("");};const maEinladenKlick=(m)=>(e)=>{const b=e.target&&e.target.closest&&e.target.closest("button");if(!b||b.disabled||b.getAttribute("data-anker")!=="master-einladen")return;e.preventDefault();e.stopPropagation();einladenNachSchreiben(m);};const einladenNachSchreiben=async(m)=>{await ausstehendAbwarten();const f=ficheNachSchreiben(m);const sp=einladenSperre(f);if(sp)return toast&&toast(tt(sp),"warn");return inviteMA(f);};const updM=(id,f,v)=>ausstehendMerken(upd(id,f,v),{id,feld:f,wert:f==="tel"?normTel(v):v});const anlegenMitName=(name)=>{const m=neuerMitarbeiterMitSpur();if(!m)return null;const alt=m.name;m.name=name;setMaSuche("");const p=ausstehendMerken(stammNeueFiche.schreiben(m,()=>mitarbeiterSchreiben(frisch=>({...frisch,mitarbeiter:(frisch.mitarbeiter||[]).some(x=>x&&x.id===m.id)?(frisch.mitarbeiter||[]).map(x=>x&&x.id===m.id&&x.name===alt?{...x,name}:x):[...(frisch.mitarbeiter||[]),m]}))).then(()=>true,e=>{toast(tt(schreibFehlerText(e)),"err");return false;}),{id:m.id,feld:"name",wert:name});p.then(ok=>{if(ok&&alt!==name)Promise.resolve(logEreignis({domaene:"stammdaten",aktion:"mitarbeiter_geaendert",ref:m.id,vorher:alt,nachher:name,details:{feld:"name",name}})).catch(()=>{});});stammMaZeileSofort(m.id);neueFicheZeigen(m.id);setMaEntwurf(null);return p;}; /* 18.12 PRIORITÄT 1 : stammdaten:ma_anlage_1218 (AUS) — maAnlage.js */
  const pauseJournal=(aktion,ref,vorher,nachher)=>{
    const a=vorher==null||vorher===""?"—":String(vorher);
    const b=nachher==null||nachher===""?"—":String(nachher);
    if(a===b)return;
    try{logEreignis({domaene:"lohn",aktion,ref,vorher:a,nachher:b});}catch{/* le journal ne bloque jamais une saisie */}};
  const pauseSpur=(k,aktion,ref)=>({
    onFocus:e=>{pauseVorherRef.current[k]=e.target.value;},
    onBlur:e=>{const v0=pauseVorherRef.current[k];
      if(v0!==undefined)pauseJournal(aktion,ref,v0,e.target.value);
      delete pauseVorherRef.current[k];}});
  const mitarbeiterSchreiben=(mutation)=>mutiereStammdaten
    ?mutiereStammdaten(mutation)
    :Promise.resolve(setStammdaten(mutation(sd)));
  const upd=async(id,f,v)=>{if(!(f==="email"?emailDarf:maDarf))return;const aktuell=sd.mitarbeiter.find(x=>x&&x.id===id);if(f==="name"&&!personalaktenDarf)return;
    if(!aktuell)return;
    const alt=aktuell[f];const wert=f==="tel"?normTel(v):v;
    if((alt??"")===(wert??""))return;
    try{await mitarbeiterSchreiben(fr=>({...fr,mitarbeiter:(fr.mitarbeiter||[]).map(x=>
      x&&x.id===id?{...x,[f]:wert}:x)}));}catch(e){toast(tt(schreibFehlerText(e)),"err");return false;}
    // U4.3 · UNE ADRESSE QUI CHANGE PERIME SES DISTANCES.
    // Tant que la matrice etait vide, ca ne se voyait pas. Maintenant qu'elle
    // se remplit, une adresse modifiee laisserait derriere elle des trajets
    // calcules depuis l'ANCIEN domicile — et l'assistant classerait la
    // personne d'apres l'endroit ou elle habitait AVANT.
    //
    // Le pire de ce defaut est qu'il ne ressemble pas a un defaut : le nombre
    // est la, il est precis, il porte meme `gemessen`. Il repond juste a une
    // question qu'on ne pose plus.
    //
    // `adresseAktualisieren` ne recalcule rien — il RETIRE. Une case absente
    // se redemande (`fehlendeStrecken` la remet dans la file) ; une case
    // fausse, non.
    if(f==="name"&&mitarbeiterUmbenennen){const um=mitarbeiterUmbenennen(id,alt,wert);if(um&&um.geteilt)toast(tt("Name geändert. Bestätigungen und Zeitbefund folgen NICHT: der Name wird von mehreren Personen getragen — bitte die Koordination."),"warn");else if(um&&!um.nichts)Promise.resolve(um.fertig).then(ok=>{if(ok!==false)toast(`${tt("Name geändert — Planung und Einträge wurden mitgeführt")} (${um.zahlen.plan+um.zahlen.antraege+um.zahlen.conf+um.zahlen.wa+um.zahlen.durchfuehrung})`);});}if(f==="start"){
      distanzRepository.adresseGeaendert({alt,neu:wert},akteurPerson(verlaufAkteur())||null)
        .then(n2=>{if(n2)toast(`${n2} ${tt("Strecken verworfen — Adresse geändert")}`,"warn");})
        .catch(e=>console.warn("[distanz] invalidierung",e));
    }
    // 02.09.2026, agents — « Modifier le nom, le téléphone ou l'adresse d'un
    // Mitarbeiter n'entre pas au journal » (n°158 : dix actes joués, cinq
    // entrées au journal). Le NOM est la clé de l'identité dans la moitié de
    // l'app (`namensSchluessel`, n°321/n°345) : plan, heures et Nachweise s'y
    // raccrochent. La forme canonique porte déjà `vorher`/`nachher`
    // (lib/verlauf.js:17-24) — c'est exactement la question pour laquelle un
    // Verlauf existe. a===b reste muet, comme `pauseJournal` trente lignes
    // plus haut ; le journal ne bloque jamais une saisie.
    {const a0=alt==null||alt===""?"—":String(alt);const b0=wert==null||wert===""?"—":String(wert);
      if(a0!==b0)logEreignis({domaene:"stammdaten",aktion:"mitarbeiter_geaendert",
        ref:id||"",vorher:a0,nachher:b0,
        details:{feld:f,name:aktuell.name||""}}).catch(()=>{});}return true;};
  // 17.09.2026 — UN VERROU ANTI DOUBLE-CLIC A ETE POSE ICI, PUIS RETIRE.
  // Le constat etait juste sur le fond (deux clics rapides creent deux fiches
  // vides, tracees deux fois, indiscernables a l'ecran), mais il venait d'une
  // LECTURE de code, pas d'une mesure a l'ecran, et le remede cassait sept
  // bancs d'un coup : plusieurs gardes du depot lisent le CORPS de `add` et
  // exigent qu'il commence par l'appel direct a `neuerMitarbeiterMitSpur`,
  // sans etape intermediaire (agenten-r22-stammdaten-spur-und-waisen,
  // agenten-konf2-S21, agenten-szenario-s21). Affaiblir un garde pour faire
  // passer un confort coute plus cher que le confort ne rapporte. Si le
  // double-clic doit etre ferme un jour, c'est le bouton qui se desactive
  // pendant l'ecriture, pas la forme de ce geste qui change.
  const add=()=>{const m=neuerMitarbeiterMitSpur();setMaSuche("");stammNeueFiche.schreiben(m,()=>mitarbeiterSchreiben(frisch=>({...frisch,   // STAMM-NEUE-FICHE-ZWEIMAL : la file rejoue le rappel entier (mitWiederholung, 10 fois) — une fiche DEJA posee ne se repose pas, sinon deux fiches portent le MEME id ; et la recherche se vide, sinon la carte neuve naitrait derriere le filtre
    mitarbeiter:(frisch.mitarbeiter||[]).some(x=>x&&x.id===m.id)?(frisch.mitarbeiter||[]):[...(frisch.mitarbeiter||[]),m]})).catch(e=>toast(tt(schreibFehlerText(e)),"err")));stammMaZeileSofort(m.id);neueFicheZeigen(m.id);};   // K4-BUERO-NAME : läuft das Schreiben DIESER Fiche schon (Doppelklick), wird es nicht wiederholt   // la carte se montre AUSSITOT (la pose optimiste l a deja rendue), pas au retour du reseau : un geste qui attend trois secondes avant de montrer quoi que ce soit se reclique
  // 02.09.2026, agents — « Créer un Mitarbeiter n'entre pas au journal » :
  // A3 (« un homme : créé, complété, actif, retiré ») n'avait pas de première
  // borne. La fiche apparaît aussitôt dans le plan, la paie et l'Unterkunft ;
  // six mois plus tard, personne ne pouvait dire d'où elle venait.
  const neuerMitarbeiterMitSpur=()=>ficheMitSpurAnlegen({sperre:stammNeueFiche,uid,standardFunktion,logEreignis   // K4-BUERO-NAME (gemessen : Doppelklick = zwei Fichen « Neuer Mitarbeiter ») : der zweite Klick bekommt DIESELBE Fiche, ohne zweite Spur
    // 31.10 · K1-M16-BAU : die Anlage — Fiche {id:uid(),name:"Neuer Mitarbeiter",start,tel,email leer, Standardfunktion Helfer (Meldung 10, 30.10, änderbar wie bisher)} und
    // ihre Verlauf-Zeile mitarbeiter_angelegt — lebt in modules/verwaltung/mitarbeiterAnlegen.js, exportiert : gleiches Verhalten, dieselbe Sperre, dieselbe uid. So legt auch das
    // Drehbuch einen Mitarbeiter mit fester Kennung an (stammdaten.neuerMitarbeiterMitSpur, M16) ; kein Recht wandert.
    });const neueFicheZeigen=(id)=>{if(typeof document==="undefined")return;setTimeout(()=>{const tr=document.querySelector('table.stamm-mitarbeiter tbody tr[data-ma-id="'+id+'"]');const el=tr&&tr.querySelector("input");if(!el)return;try{tr.scrollIntoView({block:"center",behavior:"smooth"});}catch{tr.scrollIntoView();}el.focus();if(el.select)el.select();},80);};   // 25.10 (Proprietaire, « on ne peut pas ajouter de nouveaux Mitarbeiter ») : avec 87 fiches, la carte neuve naissait hors de l ecran — on l amene sous les yeux et on pose le curseur dans son Name. Le champ a le FOCUS : la garde de `StammTextFeld` (ecriture programmee) ne part donc pas toute seule.
  // n°168 : le retrait EMPORTE les réglages propres à la personne (son taux
  // horaire, que plus aucun écran ne montrerait) et LAISSE les faits — plan,
  // Verlauf, Nachweise, paie déjà produite. La boîte le dit maintenant, au
  // lieu de ne parler que des Stammdaten.
  const del=async(i)=>{const m=sd.mitarbeiter[i];
    // ============================================================
    //  05.09.2026 · S33 — LA BRANCHE WOCHENPLAN DE LA CASCADE DE L'AUSTRITT.
    //
    //  Le tableau d'impact du scénario l'exige — « Wochenplan | trois cases
    //  vidées, les autres intactes » — et le correcteur de S33 (04.09) l'a
    //  rendue en `offen` : « la branche WOCHENPLAN n'existe toujours pas …
    //  y toucher demande une porte propre côté einsatzsteuerung, pas un Edit
    //  dans le composant ». La porte existe maintenant
    //  (`austrittSchichten` / `austrittZelleLeeren`, einsatzsteuerung/logic)
    //  et elle est PURE : elle répond, cet écran applique et trace.
    //
    //  LA LISTE SE LIT AVANT LE CLIC, comme pour la suppression d'un Kasten :
    //  la boîte nomme combien de Schichten futures se libèrent et combien de
    //  Schichten faites restent. Un « unwiderruflich » qui ne dit pas ce
    //  qu'il emporte n'est pas une confirmation.
    //
    //  LE MOIS CLOS N'A PAS BESOIN DE GARDE ICI, et c'est une raison, pas un
    //  oubli : seules les cases STRICTEMENT APRÈS le jour du départ sont
    //  vidées, et un Monatsabschluss ne ferme que des mois passés. La porte
    //  accepte quand même un juge (`gesperrt`) — le jour où un écran voudra
    //  purger autre chose que le futur, il n'aura pas à réinventer la règle.
    // ============================================================
    const stichtag=heuteIso();const planDarf=darfSchreiben("plan",drole,schreibRechte);const krankHinweis=await krankAmAustrittHinweis(m,stichtag);
    const austrittMonate=await austrittMonatsKarte((data&&data.weeks)||[],m,stichtag);const planFolgen=austrittSchichten((data&&data.weeks)||[],
      {name:m&&m.name,maId:m&&m.id,stichtag,gesperrt:(d)=>austrittMonatGesperrt(austrittMonate,d)});
    // S34 — ET CE QUI RESTE SANS PROMESSE. Une Schicht gardée mais jamais
    // confirmée ne compte pas (Stichtag du 04.08) ; le retrait de la fiche
    // ôte à l'homme le moyen de la confirmer, donc ces heures deviennent
    // muettes POUR TOUJOURS au clic suivant — sans une ligne au Lohn-Monat
    // ni un euro au DATEV. La porte les compte ; l'Einsatzleitung décide
    // (Bestätigung stellvertretend), l'app n'invente aucun euro.
    const offeneZusagen=austrittOffeneZusagen((data&&data.weeks)||[],planFolgen.behalten);
    // S33 : ce que le départ emporte AU PLAN, compté avant le clic. Le mot est
    // celui que la maison emploie déjà pour ce compte exact — « X geplante
    // Schicht(en) betroffen », traduit dans les cinq langues et employé par la
    // boîte du Wochenplan : on réutilise un motif traduit au lieu d'en inventer
    // un (précédent du constructeur B, 04.09). Ce qui RESTE est déjà dit par la
    // phrase du dessus (« Geleistete Schichten, Nachweise und der Verlauf
    // bleiben »), et elle reste vraie : seules les cases APRÈS le jour du
    // départ se libèrent. La dernière ligne est la règle (1) du 04.09 : le taux
    // horaire qui part ne revient pas.
    //
    // 06.09.2026 · S34 (CONFIRMATION KONF2, 2e PASSE) — LA SECONDE LIGNE SE
    // DIT TOUJOURS, COMME LA PREMIÈRE. Elle était conditionnelle ; la
    // confirmation a ouvert la boîte quatre fois et n'a jamais pu lire la
    // phrase — non parce qu'elle était fausse, mais parce qu'un compte à zéro
    // la faisait DISPARAÎTRE. Or la ligne du dessus, elle, écrit « 0 geplante
    // Schicht(en) betroffen » sans condition, et c'est la bonne loi pour une
    // boîte qui signe un geste irréversible sur de l'argent : une ligne
    // absente se lit « pas vérifié », un zéro se lit « vérifié, rien en
    // attente ». Les deux comptes sont désormais une PAIRE — ce qui part du
    // plan, ce qui reste sans promesse — et la phrase est lisible à l'écran
    // dans les deux cas. Le toast, lui, reste conditionnel (un toast qui dit
    // zéro est du bruit) ; c'est la TRACE qui porte le compte sans condition.
    //
    // 05.09.2026, superviseur des cent — CES NEUF LIGNES ÉTAIENT DEDANS.
    // Écrites entre `details:` et le mot d'irréversibilité, elles poussaient
    // celui-ci à plus de 900 caractères de l'ancre : `agenten-bauD-app-zusage`
    // lit la boîte par une fenêtre de 900 signes et ne le trouvait plus. Le
    // garde n'est pas élargi — c'est le commentaire qui remonte au-dessus de la
    // boîte, là où il ne s'interpose plus entre une question et sa conséquence.
    if(await frage({titel:tt("Mitarbeiter entfernen?"),text:m&&m.name,
      details:tt("Der Eintrag und sein Stundenlohn verschwinden. Seine Dokumente, Nachweise und Abwesenheiten werden archiviert (im Verlauf nachlesbar). Geleistete Schichten, Leistungsnachweise und der Verlauf bleiben.")
        +"\n"+`${planFolgen.entfernen.length} ${tt("geplante Schicht(en) betroffen")}`+(planFolgen.entfernen.length&&!planDarf?" — "+tt(planBleibtSatz(planDarf)):"")
        +"\n"+`${offeneZusagen.length} ${tt("Schichten nicht bestätigt — Lohn vorläufig")}`
        +"\n"+tt("Dieser Schritt ist unwiderruflich.")+(krankHinweis?"\n"+krankHinweis:""),
      wort:tt("LÖSCHEN")})){
      try{await verwaltungRepository.mitarbeiterEntfernt(m.id,verlaufAkteur(),(m&&m.name)||null,"Austritt",{nurPruefen:true}); // T6-U · cascade ⑯ (décision de Proprietaire, 23.10) : la cascade est DEMANDÉE avant que l'homme ne soit retiré — un séjour qui touche un mois clos refuse, le motif nomme le mois et passe par le catch ci-dessous comme tout refus d'écriture ; rien n'est fait
        await mitarbeiterSchreiben(frisch=>{const fi=(frisch.mitarbeiter||[]).findIndex(x=>x&&x.id===m.id);
          return mitarbeiterEntfernen(frisch,fi,stichtag);});
      }catch(e){toast(tt(schreibFehlerText(e)),"err");return;}
      // S33 — UNE CASE, UNE LIGNE DE VERLAUF. Le scénario range « une seule
      // ligne de Verlauf pour dix conséquences » parmi ses signatures
      // d'échec : `aus_schicht_entfernt` s'écrit par case, avec sa
      // Baustelle, son jour et le poste qui reste à repourvoir.
      if(!planDarf)austrittPlanMelden({maId:m&&m.id,name:m&&m.name,datum:stichtag,schichten:planFolgen.entfernen}).catch(e=>console.warn("[stamm] Austritt-Glocke Plan",e));if(updateWeek&&planDarf)for(const e of planFolgen.entfernen){
        const tag2=e.weekTag||"";
        if(!tag2)continue;
        // L'updater de `setData` peut être rejoué (React) : il ne rend donc
        // AUCUN verdict à cet appelant — la décision est déjà prise, elle
        // vient de la porte pure, et la trace suit la décision. C'est le
        // même partage qu'à `setP` : lire, puis écrire, puis tracer.
        updateWeek(tag2,w=>{austrittZelleLeeren(w,e);});
        logEreignis({domaene:"plan",aktion:"aus_schicht_entfernt",ref:e.weekTag,
          vorher:e.name,nachher:null,grund:AUSTRITT_PLAN_GRUND,
          details:{woche:e.weekTag,block:e.block,tag:e.tag,datum:e.datum,
            baustelle:e.baustelle,funktion:e.funktion,maId:(m&&m.id)||null}}).catch(()=>{});
      }
      austrittGesperrteMelden(planFolgen.gesperrt,m,toast);if(planFolgen.entfernen.length)
        toast(`${planFolgen.entfernen.length} ${tt("geplante Schicht(en) betroffen")}`+(planDarf?"":". "+tt(planBleibtSatz(planDarf))),"warn");
      // S34 — le compte des promesses manquantes survit à la boîte : elle
      // disparaît au clic, l'argent qu'elle annonce, non.
      if(offeneZusagen.length)
        toast(`${offeneZusagen.length} ${tt("Schichten nicht bestätigt — Lohn vorläufig")}`,"warn");
      // 02.09.2026, agents — « Retirer un Mitarbeiter n'écrit aucune ligne au
      // Verlauf — et ce retrait supprime de l'ARGENT ». La seule trace
      // existante vient de verwaltungRepository.mitarbeiterEntfernt et parle
      // de DOCUMENTS (`dokument_archiviert`) — elle saute entièrement quand
      // l'homme n'en a aucun (`if (!betroffen.length) return …`). Le taux
      // horaire, lui, part toujours (n°168). C'est le n°158 sur l'acte le
      // plus lourd du territoire : on écrit le retrait DE LA PERSONNE,
      // indépendamment de ses papiers, avec le taux qui s'en va.
      logEreignis({domaene:"stammdaten",aktion:"mitarbeiter_entfernt",ref:(m&&m.id)||"",
        vorher:(m&&m.name)||null,nachher:null,
        details:{id:(m&&m.id)||"",name:(m&&m.name)||"",
          // 04.09.2026, S34 — LE JOUR DU DÉPART EST DANS LA TRACE, pas
          // seulement dans l'horodatage de la ligne : c'est ce jour-là que le
          // Lohn-Monat porte désormais sous le nom de l'homme, et un journal
          // doit dire la MÊME date que l'écran. `mitarbeiterEntfernen` inscrit
          // ce même jour au registre `sd.austritte` (son repli quand aucune
          // date ne lui est donnée).
          austritt:heuteIso(),
          // 05.09.2026, S34 — ET COMBIEN D'HEURES PARTENT SANS PROMESSE. Le
          // journal doit dire ce que l'écran a annoncé avant le clic : ces
          // Schichten gardées n'ont jamais été confirmées, elles ne peuvent
          // plus l'être par l'homme, et sans une Bestätigung stellvertretend
          // elles ne paraîtront jamais au Lohn-Monat.
          unbestaetigt:offeneZusagen.length,
          /* Z1 audit-fix 13.12 (audit B HAUT 2) : plus de stundenlohn dans la trace — le journal n'emporte pas de donnée de paie */}}).catch(()=>{});
      // L8 v2 (30.11, C50) : sous lohn:austritt_glocke_1130 (AUS), la Lohnbuchhaltung apprend l'Austritt (jour, mois, alerte mois clos) — austrittLohnGlocke.js
      if(m&&m.id)austrittLohnMelden({maId:m.id,name:m.name||null,datum:stichtag}).catch(e=>console.warn("[stamm] Austritt-Glocke Lohn",e));
      // n°430 : ses Dokumente partent avec lui — archivés (deletedAt) et tracés,
      // jamais orphelins (l'alarme redescend, le Dokumenttyp redevient supprimable).
      // 03.09.2026 — PROPRIETAIRE TRANCHE (renvoi (c) de la vague 3) : ON RELIT
      // `state:qualis` APRES L'ARCHIVAGE. `mitarbeiterEntfernt` archive AUSSI
      // les Nachweise (repository.js, `nachweiseArchivieren`) — il ecrit
      // `state:qualis` DIRECTEMENT sur le magasin. L'ecran, lui, tenait
      // toujours l'ancienne liste en memoire ; et le premier geste suivant
      // dans ZertPflege (`setQualis([...qualis, …])`, `filter`) reecrivait
      // cette liste perimee par-dessus le magasin — l'archivage etait DEFAIT
      // en silence, et les Nachweise de l'homme retire ressuscitaient avec un
      // `maId` qui ne designe plus personne. On relit la source apres elle.
      // 05.09.2026, S33 (KONF2) : le NOM voyage avec l'identifiant — une
      // Ausgabe sortie au nom libre n'a pas d'`empfaengerId` et resterait
      // dehors sans marque (material/repository.js, `mitarbeiterEntfernt`).
      // 17.09.2026 (Gate Sweep) — LA CAUSE VOYAGE AVEC LA CASCADE. Ce retrait
      // archive les Dokumente, les Nachweise, rend la voiture et libere le
      // lit : chaque ligne de Verlauf porte desormais POURQUOI, et la porte
      // l exige. Ici la cause est le depart lui-meme.
      if(m&&m.id)verwaltungRepository.mitarbeiterEntfernt(m.id,verlaufAkteur(),(m&&m.name)||null,"Austritt")
        .then(()=>sGet("state:qualis",null))
        .then((frisch)=>{if(Array.isArray(frisch)&&setQualis)setQualis(frisch);abwesenheitenNachlesen();})
        .catch((e)=>{console.warn("[verwaltung] Dokumente des entfernten Mitarbeiters:",e&&e.message);if(stammSchalterAn(FIX_GROS1))toast(tt(kaskadeFehlerText(e)),"err");});}};   // gros-1 n°2 : AN = l échec de la cascade se DIT

  // ---- Gestion des comptes (Master/Chefin) via l'Edge Function "admin-accounts" ----
  const isAdmin=istAdmin(drole);
  // ============================================================
  //  07.10.2026 · Wortlaut 390 — LE DOSSIER SANS LA CLÉ.
  //  `istAdmin` commandait la colonne « Konto » : la Verwaltung tenait la
  //  fiche entière de l'homme — nom, e-mail, langue, congés, documents,
  //  fonctions — et ne pouvait pas lui ouvrir son accès. Le droit ÉTROIT
  //  vit maintenant dans roles.js, et la porte serveur rejoue la même liste :
  //  inviter un MITARBEITER, jamais un rôle de Disposition. Les gestes qui
  //  touchent au pouvoir (Rollen, Reset, Löschen) restent `isAdmin`.
  // ============================================================
  const darfEinladen=darfMitarbeiterEinladen(drole);
  const[konten,setKonten]=useState(null);   // liste des comptes ; null = pas encore chargé
  // S32 — le TROISIÈME état, celui qui manquait : `[]` disait « il n'y en a
  // aucun » aussi bien après un 200 vide qu'après un 401. Ici vit le fait
  // « la liste n'a PAS pu être lue », avec sa phrase (lib/kontenFehler.js).
  const[kontenFehler,setKontenFehler]=useState("");const[maFokus,setMaFokus]=useState("");
  const[busyK,setBusyK]=useState("");        // action en cours
  const callAdmin=async(body)=>{
    if(demoOn)return demoAdmin(body,sd);
    const{data:d,error}=await adminMitFrist(supabase.functions.invoke("admin-accounts",{body}),undefined,kontoFristText(body.action));
    // S32 (04.09.2026, scenarios terrain) — LE STATUT ETAIT JETE ICI, exactement
    // comme au n°339. Le corps seul ne separe pas « je ne sais pas qui tu es »
    // (401) de « je sais, et non » (403) : lib/kontenFehler.js lit les deux, et
    // l'erreur levee porte desormais son `status` et le mot brut du serveur.
    if(error)throw await adminAntwortFehler(error);
    if(d&&d.error)throw new Error(d.error);return d;};
  // S32 — « échec ≠ absence » (même famille que les n°57 / n°165 / n°339).
  const kontenSchl=(drole||"")+"|"+(demoOn?"demo":"live");const loadKonten=async()=>{try{kontenCacheBinden(supabase);const d=await callAdmin({action:"list"});setKonten(kontenMerken(kontenSchl,kontenMitStand(d)));setKontenFehler("");}   /* 04.11.2026 · AUD-D01-G1-012 : liste gardée 60 s (lib/kontenCache.js), relue après chaque écriture */
    catch(e){setKonten(k=>k||[]);setKontenFehler(klartextBreit((e&&e.message)||tt("Dieser Bereich konnte nicht geladen werden.")));if(!(typeof konten!=="undefined"&&konten===null))toast&&toast(e.message,"warn");}};   /* A1 anciens-39 (14.11) : la lecture d'OUVERTURE (liste encore jamais lue : konten === null) ne lance plus de toast par-dessus l'écran (il couvrait « Baustelle → Büro umstellen » à 390) ; son échec se lit à sa place (l.1193). Une relecture ratée, liste déjà là, garde son toast (C1). `typeof` : les bancs qui découpent loadKonten (lot-c C1, k4 ⑧) ne passent pas `konten` — ils gardent le toast d'avant. */
  useEffect(()=>{if(isAdmin||darfEinladen){const c=kontenAusCache(kontenSchl);if(c)setKonten(c);else loadKonten();} },[]);
  const accOf=(m)=>kontoDerAdresse((konten||[]).filter(p=>p.mitarbeiter_id===m.id||(p.role==="mitarbeiter"&&!p.mitarbeiter_id&&mailGleich(p.email,m.email))||kontoFixPerMail(p,m,lebend)),m);const lebend=lebendeIds(sd.mitarbeiter);   // M3 konto-fix 1208 (B2 · B3/G5) : aussi par e-mail le compte d'une fiche SUPPRIMÉE (Wiedereintritt) et le compte Disposition sans fiche — modules/stammdaten/kontoFix1208.js   // R29A-6 (11.11) : la clé de la maison (trim + NFKC + casse), comme inviteMA · r33 : apres une adresse corrigee, deux comptes portent la fiche — celui de l adresse ACTUELLE d abord (verwaltung/logic.js)
  const inviteMA=async(m)=>{if(!m.email)return toast&&toast("Zuerst E-Mail eintragen","warn");
    setBusyK(m.id);try{const result=await callAdmin({action:"invite",email:m.email.trim(),role:"mitarbeiter",mitarbeiter_id:m.id,redirectTo:location.origin});
      // n°169 — même acte, même trace : l'écran des Stammdaten invite aussi.
      /* AUD-D01-G1-009 (04.11.2026) : tracé côté SERVEUR (admin-accounts → verlauf_anhaengen).
        La trace écrite ici par le navigateur doublait celle du serveur : chaque
        geste de compte apparaissait 2× au Verlauf.
        Le serveur trace aussi l'appel direct à l'API et setRole/setDroles. */
      // P6 23.12 : trois issues (remis au serveur d'envoi, envoyé par Microsoft, rien envoyé), dites
      // par mailNichtRaus1223.js ; un envoi refusé relit la liste, comme « konto_besteht ».
      toast&&toast(einladungSatz(result?.delivery,m.email));
      await loadKonten();}catch(e){toast&&toast(e.message,versandTon(e));if(e&&(e.frist||e.grund==="konto_besteht"||versandTon(e)==="err"))loadKonten();}setBusyK("");};   // M3 konto-fix 1208 (G6) : « konto_besteht » relit la liste — le compte existant (gesperrt, verwaist, Dispo) se montre et ses gestes avec   // K4-BUERO-NAME : nach der Frist sagt die neu gelesene Liste, ob das Konto doch entstand
  // ============================================================
  //  07.10.2026 · Wortlaut 391 — « ÇA C'EST BLOQUÉ PARCE QUE J'AI INVITÉ
  //  PLUSIEURS MITARBEITER À LA FOIS... ÇA DOIT ÊTRE DE NOUVEAU DISPONIBLE...
  //  IL DOIT AVOIR UN BOUTON QUI PERMET D'INVITER TOUT CEUX QUI SONT
  //  INVITABLES EN MÊME TEMPS ÉGALEMENT. »
  //
  //  DEUX MANQUES, ET LE PREMIER EXPLIQUE LE BLOCAGE. Inviter dix hommes
  //  voulait dire dix clics, dix envois de suite — et la limite d'envoi
  //  d'Auth tombe au milieu. L'invitation échouait alors, mais le compte,
  //  lui, pouvait déjà exister : la ligne passait à « ⏳ Eingel. », le bouton
  //  « Einladen » disparaissait, et il ne restait que « Reset » et
  //  « Löschen ». Pour renvoyer un courriel perdu, il fallait DÉTRUIRE
  //  l'accès et le recréer. C'est le « bloqué » du Wortlaut : rien n'était
  //  cassé, il n'y avait simplement plus aucun chemin de retour.
  //
  //  Le renvoi existe donc maintenant (`reinvite`, côté Edge Function), et
  //  l'envoi groupé connaît la limite au lieu de la heurter : il part UN PAR
  //  UN, s'arrête NET au premier `versand_limit`, et NOMME ce qui est parti
  //  et ce qui reste. S'arrêter n'est pas échouer — les invitations déjà
  //  remises au serveur sont en route, et les autres se reprennent plus tard
  //  par le même bouton, qui ne repropose que ce qui manque encore.
  // ============================================================
  /** L'état d'accès d'UN Mitarbeiter, nommé — jamais deviné d'un vide.
   *  `unbekannt` quand la liste des comptes n'a pas pu être lue (S32). */
  const einladeStand=(m)=>{
    if(!m.email||!clean(m.email))return{st:"ohne_mail",wort:"keine E-Mail"};
    if(kontenFehler||konten===null)return{st:"unbekannt",wort:kontenFehler||tt("Wird geladen …")};
    const a=accOf(m);
    if(!a&&zielZustand(m,heuteIso()))return{st:"ausgetreten",wort:tt("Einladen"),titel:tt("Die Personalakte ist deaktiviert oder ausgetreten — sie erhält kein Konto.")};   // M3 konto-fix 1208 (G3) : le serveur refuse aussi (akte_ausgetreten)
    if(!a){const dop=mailAndererTraeger(m,sd.mitarbeiter);return dop?{st:"doppelt",wort:tt("Einladen"),titel:`${tt("Diese E-Mail steht auch bei")} ${dop.name||"—"} — ${tt("ein Konto gehört zu genau einem Mitarbeiter. Bitte die doppelte E-Mail korrigieren.")}`}:{st:"einladbar",wort:tt("Einladen")};}
    if(a.aktiv===false)return{st:"gesperrt",wort:"⛔",acc:a};
    if(a.statusUnbekannt)return{st:"unbekannt",wort:tt("Stand nicht gelesen"),titel:tt("Der Konten-Server konnte nicht lesen, wer sich schon angemeldet hat. Bitte die Seite neu laden."),acc:a};if(a.confirmed)return{st:"aktiv",wort:tt("✓ Aktiv"),acc:a};
    return einladungAnAlteAdresse(a,m)?{st:"einladbar",wort:tt("Einladen"),acc:a,titel:`${tt("Die Einladung ging an")} ${a.email} ${tt("und blieb unbeantwortet — Einladen sendet an die neue Adresse.")}`}:{st:"erneut",wort:tt("⏳ Eingel."),acc:a};};
  const reinviteMA=async(m)=>{
    setBusyK(m.id);
    try{
      await callAdmin({action:"reinvite",email:(m.email||"").trim(),redirectTo:location.origin});
      /* AUD-D01-G1-009 (04.11.2026) : tracé côté SERVEUR (admin-accounts → verlauf_anhaengen).
        La trace écrite ici par le navigateur doublait celle du serveur : chaque
        geste de compte apparaissait 2× au Verlauf.
        Le serveur trace aussi l'appel direct à l'API et setRole/setDroles. */
      // On ne promet pas « une nouvelle invitation » : ce qui part est un lien
      // de mot de passe, et c'est ce que la personne va lire.
      toast&&toast("Link zum Passwort-Setzen an "+m.email+" übergeben · Kommt nichts an: Spam-Ordner prüfen.");
      await loadKonten();
    }catch(e){setBusyK("");if(await andererWeg({fehler:e,konto:isAdmin?accOf(m):null,email:m.email,frage,resetPw}))return;toast&&toast(e.message,versandTon(e));if(e&&e.frist)loadKonten();}   // P6 23.12 : pas parti → « Reset » proposé ici
    setBusyK("");};
  // M3 konto-fix 1208 (B2 · G4) — RÉACTIVER d'ici. Un compte ⛔ n'avait, à cet écran, que Reset
  // et Löschen ; le Wiedereintritt finissait dans l'impasse. Le serveur refuse une fiche sortie.
  const kontoAktivieren=async(a)=>{if(!a||!a.id)return;
    if(!await frage({titel:tt("Konto wieder aktivieren?"),text:a.email||"",gefahr:false,
      details:tt("Die Person kann sich danach wieder anmelden — mit ihren bisherigen Rechten."),okLabel:tt("Aktivieren")}))return;
    setBusyK(a.email);try{await callAdmin({action:"setActive",userId:a.id,aktiv:true});toast&&toast(tt("Zugang aktiviert ✓"));await loadKonten();}
    catch(e){toast&&toast(e.message,"warn");}setBusyK("");};
  // M3 konto-fix 1208 (B2) — le compte rattaché par e-mail (fiche supprimée) se RELIE à cette fiche.
  const kontoHierher=async(a,m)=>{setBusyK(a.email);
    try{await kontoUmhaengenAusfuehren({konto:a,von:{id:a.mitarbeiter_id||"",name:tt("gelöschte Personalakte")},ziel:m,callAdmin,frage,toast,nachher:loadKonten,heute:heuteIso()});}
    finally{setBusyK("");}};
  // Ceux à qui il reste quelque chose à envoyer : jamais un compte actif,
  // jamais un compte désactivé (le rouvrir est un autre geste), jamais un
  // homme sans adresse — et rien du tout tant que la liste n'est pas lue.
  const einladbare=(sd.mitarbeiter||[]).filter(m=>["einladbar","erneut"].includes(einladeStand(m).st)&&!(maAnlage&&einladenSperre(m)));
  const[sammelLauf,setSammelLauf]=useState(null); const khfAn=kontenHotfixAn()&&(isAdmin||darfEinladen);const khfPruefung=useMemo(()=>(khfAn&&Array.isArray(konten)&&!kontenFehler?kontenPruefung({konten,mitarbeiter:sd.mitarbeiter,heute:heuteIso()}):null),[khfAn,konten,kontenFehler,sd.mitarbeiter]);const khfVerknuepfen=async(a,m)=>{if(!a||!a.id||!m)return false;if(!await frage({titel:tt("Konto mit Personalakte verknüpfen?"),text:`${kontoAnzeige(a)} → ${m.name}`,details:tt("Das Konto trägt danach den Namen dieser Personalakte und sieht ihre Schichten. Die Änderung steht im Verlauf (wer, wann, vorher, nachher)."),okLabel:tt("Verknüpfen")}))return false;setBusyK(a.id);try{if(demoOn)setKonten(k=>(k||[]).map(p=>p.id===a.id?{...p,mitarbeiter_id:m.id}:p));else{const{error}=await supabase.rpc("konto_akte_verknuepfen",{p_profil:a.id,p_akte:m.id});if(error)throw error;await loadKonten();}toast&&toast(`${tt("Verknüpft")}: ${kontoAnzeige(a)} → ${m.name}`);return true;}catch(e){toast&&toast(kontenFehlerText(e),"warn");if(!demoOn)loadKonten();return false;}finally{setBusyK("");}};const khfDeaktivieren=async(a,akte)=>{if(!a||!a.id)return;if(!await frage({titel:tt("Konto deaktivieren?"),text:a.email||kontoAnzeige(a),details:`${tt("Zweites Konto derselben Akte")}${akte&&akte.name?" ("+akte.name+")":""}. ${tt("Das Konto kann sich danach nicht mehr anmelden; das andere Konto bleibt aktiv. Gelöscht wird nichts.")}`,gefahr:true,okLabel:tt("Deaktivieren")}))return;setBusyK(a.id);try{if(demoOn)setKonten(k=>(k||[]).map(p=>p.id===a.id?{...p,aktiv:false}:p));else{const{error}=await supabase.rpc("konto_zweitkonto_deaktivieren",{p_profil:a.id});if(error)throw error;await loadKonten();}toast&&toast(tt("Konto deaktiviert ✓"));}catch(e){toast&&toast(kontenFehlerText(e),"warn");if(!demoOn)loadKonten();}finally{setBusyK("");}}; // {gesamt,fertig,name} pendant l'envoi   /* Z1 HOTFIX 5 (13.12) : verwaltung:konten_hotfix_1213 — Konten prüfen (RPC 20261213680000) */
  // ============================================================
  //  SMART · LOT E (§2.4) — « VERBUNDEN » SUR LA PERSONNE.
  //
  //  « Toute personne […] ouvre un volet Verbunden qui montre tout ce qui lui
  //  est relié à travers les modules, et mène à chacun d'un clic. »
  //
  //  UN SEUL TIROIR OUVERT À LA FOIS, et il s'ouvre SOUS la ligne de l'homme :
  //  le volet répond d'une personne, et une réponse posée loin de sa question
  //  oblige à se souvenir de qui on parlait.
  //
  //  LE MONDE EST CELUI QUE CET ÉCRAN A LU, et il est maigre ici : les
  //  Stammdaten portent les fiches, les documents et les qualifications, pas
  //  le plan ni la paie. C'est voulu et c'est honnête — chaque groupe dont la
  //  source manque dira « nicht gelesen » au lieu d'un vide, et la fenêtre qui
  //  montera le volet sur le Kasten lui donnera les clés qu'elle a.
  // ============================================================
  const[verbundenFuerMa,setVerbundenFuerMa]=useState("");
  // 07.10.2026 · lot E, règle « Lohn des Monats » : les retenues Kraftstoff
  // proposées, la MÊME clé de cache que la Lohnbuchhaltung. Tant que la requête
  // court, la clé reste ABSENTE (« nicht gelesen ») ; `offen` n'est écrit
  // qu'une fois la liste rendue, parce que `q.data || []` d'un crochet en cours
  // de lecture ferait d'une liste non lue un zéro mesuré.
  useState(()=>stammVorladen(drole));   // M3.perf-stamm : les lectures du Büro-Personal partent ici (même clé TanStack, lues une fois) ; les Lohnabzüge (state:fuelreq) ne sont plus lus ici — VerbundenTiroir les lit à l ouverture du tiroir
  const verbundenWelt=useMemo(()=>{
    const w={jetzt:heuteIso()};
    if(data&&Array.isArray(data.weeks)&&data.weeks.length)w.weeks=data.weeks;
    if(sd)w.stammdaten=sd;
    if(Array.isArray(qualis))w.unterweisungen=qualis;
    if(vwFn.maDokumente!=null)w.maDokumente=vwFn.maDokumente;
    if(vwFn.dokumentTypen!=null)w.dokumentTypen=vwFn.dokumentTypen;
    /* lohnabzuege : ajoutés par VerbundenTiroir (modules/stammdaten), absents tant que non lus — même règle qu avant */
    return w;
  },[data,sd,qualis,vwFn.maDokumente,vwFn.dokumentTypen]);
  const alleEinladen=async()=>{
    if(!einladbare.length||sammelLauf)return;
    const neu=einladbare.filter(m=>einladeStand(m).st==="einladbar");
    const wieder=einladbare.filter(m=>einladeStand(m).st==="erneut");
    if(!await frage({titel:tt("Alle einladbaren Mitarbeiter einladen?"),gefahr:false,
      text:`${einladbare.length} ${tt("Mitarbeiter erhalten eine E-Mail.")}`,
      details:[neu.length?`${neu.length}× ${tt("Einladen")}`:"",
        wieder.length?`${wieder.length}× ${tt("Erneut senden")}`:"",
        einladbare.map(m=>m.name||m.email).join(", ")].filter(Boolean).join(" · "),
      okLabel:tt("Senden")}))return;
    const geschafft=[];const gescheitert=[];let limit=false;const wache=serienWache();
    for(let i=0;i<einladbare.length;i++){
      const m=einladbare[i];
      setSammelLauf({gesamt:einladbare.length,fertig:i,name:m.name||m.email});
      const erneut=einladeStand(m).st==="erneut";
      try{
        await callAdmin(erneut
          ?{action:"reinvite",email:(m.email||"").trim(),redirectTo:location.origin,sammel:true}
          :{action:"invite",email:(m.email||"").trim(),role:"mitarbeiter",mitarbeiter_id:m.id,redirectTo:location.origin,sammel:true});   // AUD-D01-G1-009 : la trace serveur dit « série »
        /* AUD-D01-G1-009 (04.11.2026) : tracé côté SERVEUR (admin-accounts → verlauf_anhaengen).
          La trace écrite ici par le navigateur doublait celle du serveur : chaque
          geste de compte apparaissait 2× au Verlauf.
          Le serveur trace aussi l'appel direct à l'API et setRole/setDroles.
          Qui, quand, avant → après : lus par le serveur (auth.uid, profil).
          Banc : src/__tests__/audit-appjsx-20261104/aud-appjsx-queue.test.js */
        geschafft.push(m.name||m.email);wache.geschafft();
      }catch(e){
        // La limite d'envoi ARRÊTE la série : continuer brûlerait les autres
        // sans qu'aucun courriel ne parte, et la trace dirait qu'ils ont été
        // invités. Les suivants restent « einladbar » — le même bouton les
        // reprendra, sans redemander ceux qui sont déjà partis.
        if(e&&e.grund==="versand_limit"){limit=true;break;}
        gescheitert.push(`${m.name||m.email} (${wache.gescheitert(e)})`);if(wache.aus())break;   // P6 23.12
      }
    }
    setSammelLauf(null);
    await loadKonten();
    const rest=einladbare.length-geschafft.length-gescheitert.length;
    const stueck=[`${geschafft.length}/${einladbare.length} ${tt("an den E-Mail-Server übergeben")}`,...wache.satz(rest)];
    if(limit)stueck.push(`⏸ ${tt("Versand-Limit erreicht")} — ${rest} ${tt("offen")}`);
    if(gescheitert.length)stueck.push(`⚠ ${gescheitert.join(" · ")}`);
    toast&&toast(stueck.join(" · "),wache.aus()?"err":limit||gescheitert.length?"warn":undefined);};
  const resetPw=async(acc)=>{if(!acc||!acc.id){toast&&toast("Noch kein Konto — zuerst einladen.","warn");return;}
    // 04.09.2026, règle (1) — A1-39. Le geste coupe IMMÉDIATEMENT l'accès de
    // quelqu'un : son ancien mot de passe ne vaut plus rien à la seconde même.
    // Il ne peut pas partir d'un doigt qui glisse.
    if(!await frage({titel:tt("Passwort zurücksetzen?"),text:acc.email||"",
      details:tt("Das bisherige Passwort gilt sofort nicht mehr. Die Person muss das neue Passwort erhalten."),
      gefahr:true,okLabel:tt("Ja, zurücksetzen")}))return;
    const temp=tempPasswort();
    setBusyK(acc.email);
    try{await callAdmin({action:"resetPassword",userId:acc.id,newPassword:temp});
      // On trace le GESTE, jamais le secret : le mot de passe temporaire
      // n'entre pas au Verlauf.
      /* AUD-D01-G1-009 (04.11.2026) : tracé côté SERVEUR (admin-accounts → verlauf_anhaengen).
        La trace client doublait celle du serveur (2× au Verlauf). */
      await frage({titel:tt("Neues Passwort"),gefahr:false,text:acc.email,
        geheimnis:{label:"Neues Passwort — jetzt notieren oder kopieren",wert:temp},
        details:tt("Bitte der Person mitteilen. Sie kann es danach im Profil unter „Passwort ändern“ selbst ändern.")});
      // Même raison qu'à l'écran TEAM & ROLLEN : la colonne « Konto » de ce
      // tableau montre ✓/⏳ juste à côté du bouton qu'on vient d'appuyer.
      await loadKonten();}
    catch(e){if(e&&e.frist)await passwortUnsicher({frage,tt,email:acc.email,temp});else toast&&toast(e.message,"warn");}setBusyK("");};
  const deleteAcc=async(acc)=>{if(!acc||!acc.id)return;
    // 04.09.2026, règle (1) : son jumeau `deleteAcc` de la Disposition dit
    // « endgültig ». Deux écrans, une seule porte : la même phrase des deux côtés.
    if(!await frage({titel:tt("Login-Zugang dieser Person endgültig löschen?"),text:acc&&acc.email,
      details:tt("Der Mitarbeiter bleibt in der Liste, kann sich aber nicht mehr anmelden.")
        +"\n"+tt("Dieser Schritt ist unwiderruflich."),wort:tt("LÖSCHEN")}))return;
    setBusyK(acc.email);try{await callAdmin({action:"delete",userId:acc.id});
      // n°169 — l'écran des Stammdaten supprime aussi des accès : la trace
      // ne peut pas dépendre de la porte par laquelle on est passé.
      /* AUD-D01-G1-009 (04.11.2026) : tracé côté SERVEUR (admin-accounts → verlauf_anhaengen).
        La trace écrite ici par le navigateur doublait celle du serveur : chaque
        geste de compte apparaissait 2× au Verlauf.
        Le serveur trace aussi l'appel direct à l'API et setRole/setDroles. */
      toast&&toast(tt("Zugang gelöscht"));
      // Q21 — l'écran des Stammdaten supprime AUSSI un accès : la cloche ne
      // peut pas dépendre de la porte par laquelle on est passé (n°169).
      meldeZugangEntzug(acc.id,acc.name||acc.email||"",verlaufAkteur()?.name||"","geloescht");
      await loadKonten();}catch(e){toast&&toast(e.message,"warn");}setBusyK("");};

  return(<div className="stamm-schirm" style={{display:"flex",flexDirection:"column"}}><StammKopf sd={sd} tt={tt} darf={{stamm:stammDarf,mitarbeiter:maDarf,email:emailDarf,funktionen:funktionenDarf,betriebsregeln:darfRegelnAendern,dokRegel:darfDokRegel,rechte:darfRechteRegeln}}/><StammLage sd={sd} weeks={data.weeks} vw={vwFn} qualis={qualis} kontaktLesbar={maDarf} drole={drole}/><StammZwilling sd={sd} weeks={data.weeks} vw={vwFn} qualis={qualis}/>{/* 19-M2 : Flex-Spalte, `ordnung` setzt Mitarbeiter nach oben und den Demo-Modus (19-K2) ans Ende */}
    {isAdmin&&<Sec n="🎭" t="DEMO-MODUS" ordnung={STAMM_ORDNUNG.demo} sub="Zeigt Beispiel-Daten zum Vorführen & Testen. Änderungen im Demo-Modus werden NICHT gespeichert und berühren die echten Daten nicht — nur Administrator & Geschäftsführung.">
      <div className="rowbtns">
        {demoOn
          ? <button className="btn-prim" onClick={()=>setDemoMode&&setDemoMode(false)}>🎭 {tt("Demo-Modus beenden")}</button>
          : <button className="btn-ghost" onClick={async()=>{if(await frage({titel:tt("Demo-Modus starten?"),gefahr:false,
              text:tt("Die App zeigt Beispiel-Daten. Deine echten Daten bleiben unberührt."),okLabel:tt("Starten")}))setDemoMode&&setDemoMode(true);}}>🎭 {tt("Demo-Modus starten")}</button>}
      </div>
      {demoOn&&<div className="hint" style={{marginTop:8,color:C.prim,fontWeight:700}}>{tt("🎭 Demo-Modus ist aktiv.")}</div>}</Sec>}
    <Sec n="⇄" t="EXCEL · EXPORT / IMPORT · APP-WEITERGABE" sprung="export">
      <div className="rowbtns"><button className="btn-dark" onClick={onExport}>{I.excel}<span>{tt("Excel exportieren")}</span></button>
        {importDarf&&<button className="btn-ghost" onClick={onImport}>{tt("Excel importieren")}</button>}{!importDarf&&<span className="fns" data-testid="stamm-import-nur-schreiber" style={{color:kvFarbe(C.amber),alignSelf:"center"}}>· {tt("Import: nur mit Schreibrecht für die Einsatztabelle oder die Stammdaten.")}</span>}
        {importSharePoint&&importDarf&&<button className="btn-ghost" onClick={importSharePoint}>{tt("☁ SharePoint importieren")}</button>}
        {/* 04.09.2026, ronde ABC — LE GESTE LE PLUS DESTRUCTEUR DE LA MAISON
            N'AVAIT AUCUNE GARDE DE RÔLE. `clearWeeks` efface TOUTES les
            semaines et toute la cascade des chantiers (Material/QR, Rückgaben,
            Prüfungen, Verpflegung, Dateien, Benachrichtigungen). Il vivait dans
            les Stammdaten, que la Verwaltung ouvre — un profil qui n'a jamais
            eu le droit d'écrire une seule ligne du plan pouvait le vider en
            entier. Le mot à saisir (« LÖSCHEN ») rend le geste volontaire ; il
            ne dit pas s'il est PERMIS. La matrice le dit : domaine `plan`.
            Le bouton disparaît pour qui n'a pas le droit, et la phrase dit
            pourquoi — un vide muet se lit comme une panne. */}
        {data.weeks.length>0&&darfSchreiben("plan",drole,schreibRechte)&&<button className="btn-ghost" style={{color:kvFarbe(C.red)}} onClick={clearWeeks}>{tt("🗑 Einsatzplanung entfernen")}</button>}
        {data.weeks.length>0&&!darfSchreiben("plan",drole,schreibRechte)&&
          <span className="fns" style={{color:kvFarbe(C.amber),alignSelf:"center"}}>· {tt("Einsatzplanung entfernen: nur mit Schreibrecht für die Einsatztabelle.")}</span>}
        </div>
      {(sd.imports||[]).length>0&&<div className="import-log">
        <div className="lbl" style={{marginBottom:6}}>📥 {tt("Importierte Dateien")} ({(sd.imports||[]).length}) — <GeleseneZahl n={data.weeks.length} wochen={data.weeks}/> {tt("Wochen")} {tt("insgesamt")}:</div>
        {sd.imports.slice().sort((a,b)=>String(a.ts).localeCompare(String(b.ts))).map((im,i)=>(
          <div key={i} className="import-log-item"><span>📄 <b>{im.name}</b></span>
            <span className="fns">{im.n} {tt("Wochen")} · {(()=>{try{return new Date(im.ts).toLocaleDateString(activeLocale())}catch{return"";}})()}</span></div>))}
      </div>}
      <div className="hint" style={{marginTop:10}}>{tt("Export enthält Stammdaten, alle Wochen (Marker-Struktur inkl. Treffpunkt & Ansprechpartner — re-importierbar) und eine flache Einsatzliste.")}</div></Sec>
    {/* C2-EINSTELLEN 8 (einstellungen:was_fehlt_1223 ; AUS : rien) */wasFehltAn()&&<StammUnten Sec={Sec} titel="Einstellungen: Was fehlt" innen="stammdaten.was_fehlt" n="🧩" t="EINSTELLUNGEN: WAS FEHLT" ordnung={STAMM_ORDNUNG.neu} anker="stammdaten.was_fehlt_abschnitt" sub="Was leer ist oder weit vom Standard liegt, was das bewirkt, und der Knopf dafür."><WasFehlt sd={sd} setStammdaten={setStammdaten} weeks={data.weeks} darf={stammDarf} drole={drole} onZiel={onZiel} toast={toast}/></StammUnten>}{/* stammdaten:liste_einlesen_1223 ; AUS : rien */listeEinlesenAn()&&darfListe(drole)&&<StammUnten Sec={Sec} titel="Ausgefüllte Liste einlesen" innen="stammdaten.liste_einlesen" n="📥" t="AUSGEFÜLLTE LISTE EINLESEN" ordnung={STAMM_ORDNUNG.neu} anker="stammdaten.liste_einlesen_abschnitt" sub="Die Excel-Liste „Fehlende Daten“ zurück in die App bringen."><ListeEinlesen sd={sd} drole={drole} mutiereStammdaten={mutiereStammdaten} onZiel={onZiel} toast={toast}/></StammUnten>}{/* stammdaten:aufbewahrung_1225 ; AUS : rien */aufbewahrungZeigenAn()&&<StammUnten Sec={Sec} titel="Aufbewahrungsfristen" innen="stammdaten.aufbewahrung" n="🗄" t="AUFBEWAHRUNGSFRISTEN" ordnung={STAMM_ORDNUNG.neu} anker="stammdaten.aufbewahrung_abschnitt" sub="Wie lange die Unterlagen im Datencenter aufbewahrt werden. Nur zum Lesen, nichts wird von selbst gelöscht."><AufbewahrungLesen sd={sd}/></StammUnten>}<Sec n="€" t="PARAMETER"><fieldset disabled={!stammDarf} className="nur-lesen param-grid">
      <label className="lbl">{tt("Verbrauch l/100 km")}<ZahlFeld className="inp" nachkomma={2} value={sd.verbrauch} readOnly disabled title={tt("Wird im Modul Kraftstoff geändert (Auswertung › Woche)")}
        />{/* 27.10.2026 · ORDRE DE PROPRIETAIRE (« rien ne doit être redondant », choix « module Carburant ») : ces trois valeurs ne se modifient plus qu'au module Kraftstoff ; ici on les LIT */}</label>
      <label className="lbl">{tt("Verbrauch Bus l/100 km")}<ZahlFeld className="inp" nachkomma={2} value={sd.verbrauchBus??12} readOnly disabled title={tt("Wird im Modul Kraftstoff geändert (Auswertung › Woche)")}
        /></label>
      <label className="lbl">{tt("Kraftstoffpreis €/l")}<ZahlFeld className="inp" nachkomma={3} value={sd.preis} readOnly disabled title={tt("Wird im Modul Kraftstoff geändert (Auswertung › Woche)")}
        /></label><div className="hint" data-anker="stamm.kraftstoff-parameter-lesend">{tt("Verbrauch und Kraftstoffpreis werden im Modul Kraftstoff geändert (Auswertung › Woche).")}{onZiel&&ansichtenVon(drole||"").includes("fuel")&&<> <button className="linkbtn" onClick={()=>onZiel({view:"fuel"})}>{tt("→ Kraftstoff")}</button></>}</div>
      <label className="lbl">{tt("Telefon Chefin (WhatsApp-Berichte)")}<StammTextFeld className="inp" wert={sd.chefTel||""} placeholder="+49 …"
        onSpeichern={v=>setStammdaten({...sd,chefTel:v})}/></label>
      <label className="lbl">{tt("Ziel-Stunden/Woche (Auslastung)")}<StammTextFeld className="inp" type="text" inputMode="decimal" wert={sd.zielStunden||40} normalisieren={zielStundenNormal(sd.zielStunden)}
        onSpeichern={v=>setStammdaten({...sd,zielStunden:v})}/></label></fieldset></Sec>
    <Sec n="📱" t="JOSAN — SOZIALE MEDIEN" sub="Links zu Facebook, Instagram & TikTok. Erscheinen im Profil jedes Mitarbeiters unter „Josan folgen“ — leer lassen = ausgeblendet.">
      <fieldset disabled={!stammDarf} className="nur-lesen param-grid">
        <label className="lbl">Facebook<StammTextFeld className="inp" wert={sd.social?.facebook||""} placeholder="https://facebook.com/…"
          onSpeichern={v=>setStammdaten({...sd,social:{...(sd.social||{}),facebook:v}})}/></label>
        <label className="lbl">Instagram<StammTextFeld className="inp" wert={sd.social?.instagram||""} placeholder="https://instagram.com/…"
          onSpeichern={v=>setStammdaten({...sd,social:{...(sd.social||{}),instagram:v}})}/></label>
        <label className="lbl">TikTok<StammTextFeld className="inp" wert={sd.social?.tiktok||""} placeholder="https://tiktok.com/@…"
          onSpeichern={v=>setStammdaten({...sd,social:{...(sd.social||{}),tiktok:v}})}/></label></fieldset></Sec>
    <Sec n="⏸" t="PAUSENREGEL — FREI WÄHLBAR" sprung="regeln" sub={'Eigene Stufen: „ab X Std Arbeit → Y Min Pause". Wirkt direkt auf die NETTO-Stunden (Brutto − Pause) in allen Bilanzen und der Lohnberechnung. Standard: ab 5h→30, ab 9h→45, ab 10h→60.'}><div className="hint" role="note" data-testid="stamm-pause-nur-lesen" style={{marginBottom:8}}>🔒 {tt("Nur lesen — die Pausenregel wird unter Lohn (automatisch) › Konditionen geändert.")}{onZiel&&ansichtenVon(drole).includes("lohnauto")&&!NUR_SUIVI_ROLLEN.includes(drole)&&<button type="button" className="btn-ghost sm" style={{marginLeft:8}} data-testid="stamm-pause-zum-editor" onClick={()=>onZiel({view:"lohnauto",tab:"konditionen"})}>{tt("Zu den Konditionen")}</button>}</div><fieldset disabled className="nur-lesen" data-testid="stamm-pause-feld">{/* gros-1 n°30 (08.12) : ce fieldset est TOUJOURS désactivé — les gestionnaires d écriture ci-dessous ne partent jamais (code mort, gardé tel quel) ; seul Lohn › Konditionen écrit la Pausenregel */}
      {/* 03.09 (16 h) : les deux `pauseSpur(…)` portaient « pausenregel
          geaendert » ; la clé souligné existait déjà (module Konditionen).
          Le balayage lit désormais `spur`/`pauseSpur`. */}
      {(sd.pausenregel&&sd.pausenregel.length?sd.pausenregel:[{h:5,min:30},{h:9,min:45},{h:10,min:60}]).map((r,i,arr)=>(<div key={i} className="pause-row">
        <span className="pause-lbl">{tt("ab")}</span>
        <ZahlFeld className="inp pause-in" punktIstDezimal min="0" value={r.h} {...pauseSpur(`p|${i}|h`,"pausenregel_geaendert",{stufe:String(i+1),feld:"ab Std."})} onChange={e=>{const nr=arr.map((x,j)=>j===i?{...x,h:+e.target.value||0}:x);setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}/>
        <span className="pause-lbl">{tt("Std →")}</span>
        <input className="inp pause-in" type="number" step="5" min="0" value={r.min} {...pauseSpur(`p|${i}|min`,"pausenregel_geaendert",{stufe:String(i+1),feld:"Pause (Min.)"})} onChange={e=>{const nr=arr.map((x,j)=>j===i?{...x,min:+e.target.value||0}:x);setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}/>
        <span className="pause-lbl">{tt("Min")} {tt("Pause")}</span>
        <button className="edp-del" title={tt("Stufe entfernen")} onClick={()=>{pauseJournal("pausenregel_stufe_entfernt",{stufe:String(i+1)},`${r.h}h → ${r.min}min`,"—");const nr=arr.filter((_,j)=>j!==i);setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}>{tt("×")}</button></div>))}
      <div className="rowbtns" style={{marginTop:8}}>
        <button className="btn-ghost" onClick={()=>{const cur=(sd.pausenregel&&sd.pausenregel.length?sd.pausenregel:[{h:5,min:30},{h:9,min:45},{h:10,min:60}]);pauseJournal("pausenregel_stufe_hinzugefuegt",{stufe:String(cur.length+1)},"—","0h → 0min");const nr=[...cur,{h:0,min:0}];setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}>＋ {tt("Stufe hinzufügen")}</button>
        <button className="btn-ghost" onClick={()=>{const cur=(sd.pausenregel&&sd.pausenregel.length?sd.pausenregel:[]);pauseJournal("pausenregel_standard",{},cur.map(p=>`${p.h}h→${p.min}`).join(" · ")||"—","5h→30 · 9h→45 · 10h→60");const nr=[{h:5,min:30},{h:9,min:45},{h:10,min:60}];setStammdaten({...sd,pausenregel:nr});setPausenregel(nr);}}>{tt("Standard")}</button></div>
      <div className="hint" style={{marginTop:6}}>{tt("Beispiel: Schicht 07:00–19:00 = 12h brutto → bei „ab 10h→60\" = 11:00 Netto. Änderungen wirken sofort.")}</div></fieldset></Sec>
    {/* ============================================================
        14.09.2026 — LE CATALOGUE DES FONCTIONS SE RÈGLE ICI.

        Ordre de Proprietaire : « tu dois permettre qu on einstellen les fonction
        dans l app ». Le motif est venu du plan réel : la Dispo de KW 37 et
        KW 38 porte « FLAPO », absent du catalogue, et une fonction sans code
        est effacée (Wortlaut 04.08). Trois Schichten auraient disparu.

        Les treize lignes officielles du Nachweis restent au code et ne se
        touchent pas d'ici. Ce qui s'ajoute exige SON CODE à trois chiffres,
        comme les autres, et l'écran dit tout de suite ce que cela coûte :
        une colonne de plus au Nachweis du Lohn.
        ============================================================ */}
    {darfRegelnAendern&&funktionenDarf&&<Sec n="🧩" t="FUNKTIONEN — EIGENE ERGÄNZEN"
      sub="Die dreizehn Funktionen des Nachweises stehen fest. Braucht der Plan eine weitere Funktion, wird sie hier angelegt — mit eigenem dreistelligem Code, denn ohne Code steigt keine Funktion in den Lohn. Achtung: jede zusätzliche Funktion erhält eine eigene Spalte im Lohn-Nachweis.">
      <div className="table-scroll ts-karten"><table className="tbl tbl-karten">
        <thead><tr><th>{tt("Code")}</th><th>{tt("Kürzel")}</th><th>{tt("Bezeichnung")}</th><th>{tt("Herkunft")}</th><th/></tr></thead>
        <tbody>
          {FUNKTIONS_KATALOG.filter(f=>EINGEBAUTE_CODES.includes(f.code)).map(f=>(
            <tr key={f.code}><td data-lbl={tt("Code")}><b>{f.code}</b></td><td data-lbl={tt("Kürzel")}>{f.kuerzel}</td><td data-lbl={tt("Bezeichnung")}>{f.name}</td>
              <td data-lbl={tt("Herkunft")}><span className="fns">{tt("Nachweis (fest)")}</span></td><td data-lbl=""/></tr>))}
          {((sd.funktionen)||[]).map((f,i,arr)=>{
            const gueltig=!!eigeneFunktionPruefen(f);
            const kollision=EINGEBAUTE_CODES.includes(String(f.code||"").trim())||arr.findIndex(x=>String(x.code||"").trim()===String(f.code||"").trim())<i;   /* P099-04 : un code déjà pris par une ligne d avant se dit aussi */
            const schreib=(nf)=>{const nr=arr.map((x,j)=>j===i?nf:x);
              setStammdaten({...sd,funktionen:nr});setEigeneFunktionen(nr);
              // La trace part UNE fois : quand la ligne devient effective, pas à
              // chaque lettre tapée. Une ligne qui redevient incomplète ne trace
              // rien — elle n'agit plus, et son retrait a sa propre ligne.
              const vorher=eigeneFunktionPruefen(f),nachher=eigeneFunktionPruefen(nf);
              if(!vorher&&nachher)logEreignis({domaene:"stammdaten",aktion:"funktion_angelegt",
                ref:nachher.code,vorher:"—",nachher:`${nachher.code} ${nachher.kuerzel}`}).catch(()=>{});};
            return(<tr key={"eigen"+i}>
              <td data-lbl={tt("Code")}><input className="inp cell w-menge" value={f.code||""} placeholder="450"
                onChange={e=>schreib({...f,code:e.target.value.replace(/\D/g,"").slice(0,3)})}/></td>
              <td data-lbl={tt("Kürzel")}><input className="inp cell w-kurz" value={f.kuerzel||""} placeholder="FLAPO"
                onChange={e=>schreib({...f,kuerzel:e.target.value})}/></td>
              <td data-lbl={tt("Bezeichnung")}><input className="inp cell" value={f.name||""} placeholder={tt("Bezeichnung")}
                onChange={e=>schreib({...f,name:e.target.value})}/></td>
              <td data-lbl={tt("Herkunft")}><span className="fns">{kollision?tt("Code ist schon vergeben"):gueltig?tt("aktiv"):tt("unvollständig — wirkt noch nicht")}</span></td>
              <td data-lbl={tt("Entfernen")}><button className="edp-del" title={tt("Funktion entfernen")} onClick={async()=>{
                if(stammSchalterAn(FIX_GROS1)){const n=schichtenMitFunktion(data&&data.weeks,f.code,funktionsCode);/* gros-1 n°12 : AN = une question qui nomme le code et ses Schichten, le catalogue et le journal APRÈS l écriture relue */
                  if(!(await frage({titel:tt("Funktion entfernen?"),text:`${f.code||""} ${f.kuerzel||""}`.trim()||tt("Funktion"),gefahr:true,okLabel:tt("Entfernen"),
                    details:`${n} ${tt("Schicht(en) im Plan tragen diese Funktion.")} ${tt("Ohne Code wird sie aus importierten Plänen entfernt.")}`})))return;
                  const nr=arr.filter((_,j)=>j!==i);const codes=(l)=>JSON.stringify((l||[]).map(x=>String((x&&x.code)||"")));
                  const st=await geprueftSchreiben(setStammdaten({...sd,funktionen:nr}),(fr)=>codes(fr.funktionen)===codes(nr),{toast,was:tt("Funktion entfernen")});
                  if(st==="verloren")return;setEigeneFunktionen(nr);
                  logEreignis({domaene:"stammdaten",aktion:"funktion_entfernt",ref:String(f.code||""),vorher:`${f.code||""} ${f.kuerzel||""}`,nachher:"—"}).catch(()=>{});return;}
                const nr=arr.filter((_,j)=>j!==i);setStammdaten({...sd,funktionen:nr});setEigeneFunktionen(nr);
                logEreignis({domaene:"stammdaten",aktion:"funktion_entfernt",ref:String(f.code||""),
                  vorher:`${f.code||""} ${f.kuerzel||""}`,nachher:"—"}).catch(()=>{});}}>{tt("×")}</button></td></tr>);})}
        </tbody></table></div>
      <div className="rowbtns" style={{marginTop:8}}>
        <button className="btn-ghost" onClick={()=>{const nr=[...((sd.funktionen)||[]),{code:"",kuerzel:"",name:""}];
          setStammdaten({...sd,funktionen:nr});}}>＋ {tt("Funktion hinzufügen")}</button></div>
      <div className="hint" style={{marginTop:6}}>{tt("Ein Code ist dreistellig und darf keinem der dreizehn Nachweis-Codes gleichen. Eine Zeile wirkt erst, wenn Code und Kürzel stehen — danach wird das Kürzel auch in importierten Plänen wiedererkannt.")}</div></Sec>}
    {/* 17.09.2026 — DOPPELFUNKTIONEN. Proprietaire, après la Zweitfunktion : « choisir la
        seconde fonction en bas ne me plaît pas, ça sort SA/BE ». Les paires se
        règlent ici et entrent dans le menu Funktion du Wochenplan comme UNE
        entrée (« SA/BE »). Sans réglage : les paires de la Dispo (standard) ;
        une liste vidée = aucune paire. La première compte pour le Lohn, la porte
        juge les deux. Codes en mémoire, sigles à l'écran. */}
    {darfRegelnAendern&&funktionenDarf&&<Sec n="🧩" t="DOPPELFUNKTIONEN — PAARE FÜR DAS PLANMENÜ"
      sub="Eine Person kann am selben Tag zwei Funktionen halten. Die Paare hier erscheinen im Funktionsmenü des Wochenplans als ein Eintrag, zum Beispiel SA/BAE. Die erste Funktion zählt für den Lohn; die Dokumente werden für beide geprüft.">
      {(()=>{const zeilen=Array.isArray(sd.doppelfunktionen)?sd.doppelfunktionen:DOPPELFUNKTIONEN_STANDARD.map(([a,b])=>({erste:a,zweite:b}));
        const schreibListe=(nr)=>setStammdaten({...sd,doppelfunktionen:nr});
        const bekannt=(c)=>!!c&&funktionsLabel(c)!==String(c);
        const paarText=(p)=>(p&&bekannt(p.erste)&&bekannt(p.zweite)&&p.erste!==p.zweite)?`${funktionsKuerzel(p.erste)}/${funktionsKuerzel(p.zweite)}`:"";
        return(<>
      <div className="table-scroll ts-karten"><table className="tbl tbl-karten">
        <thead><tr><th>{tt("Erste Funktion (zählt für den Lohn)")}</th><th>{tt("Zweite Funktion")}</th><th>{tt("Im Menü")}</th><th/></tr></thead>
        <tbody>{zeilen.map((p,i)=>{
          const schreib=(np)=>{schreibListe(zeilen.map((x,j)=>j===i?np:x));
            // La trace part UNE fois : quand la paire devient effective.
            const vorher=paarText(p),nachher=paarText(np);
            if(!vorher&&nachher)logEreignis({domaene:"stammdaten",aktion:"doppelfunktion_angelegt",
              ref:`${np.erste}/${np.zweite}`,vorher:"—",nachher}).catch(()=>{});};
          const wahl=(feld)=>(<JosanWahl className="inp cell" value={bekannt(p[feld])?funktionsLabel(p[feld]):""}
            onChange={e=>schreib({...p,[feld]:funktionsCode(e.target.value)||""})}>
            <option value="">{tt("— Funktion —")}</option>{FUNKTIONEN.map(f=><option key={f}>{f}</option>)}</JosanWahl>);
          return(<tr key={"paar"+i}><td data-lbl={tt("Erste Funktion (zählt für den Lohn)")}>{wahl("erste")}</td><td data-lbl={tt("Zweite Funktion")}>{wahl("zweite")}</td>
            <td data-lbl={tt("Im Menü")}><span className="fns">{paarText(p)?<b>{paarText(p)}</b>:tt("unvollständig — erscheint noch nicht im Menü")}</span></td>
            <td data-lbl={tt("Entfernen")}><button className="edp-del" title={tt("Paar entfernen")} onClick={()=>{schreibListe(zeilen.filter((_,j)=>j!==i));
              if(paarText(p))logEreignis({domaene:"stammdaten",aktion:"doppelfunktion_entfernt",ref:`${p.erste}/${p.zweite}`,
                vorher:paarText(p),nachher:"—"}).catch(()=>{});}}>{tt("×")}</button></td></tr>);})}
        </tbody></table></div>
      <div className="rowbtns" style={{marginTop:8}}>
        <button className="btn-ghost" onClick={()=>schreibListe([...zeilen,{erste:"",zweite:""}])}>＋ {tt("Paar hinzufügen")}</button></div></>);})()}</Sec>}
    {/* ============================================================
        UPDATE 1 · 29.09.2026 (clauses 219 et 223) — LE CATALOGUE DES
        COMBINAISONS, À CÔTÉ DES PAIRES.

        DEUX LISTES, DEUX MÉTIERS. Une PAIRE dit qu'une personne peut tenir
        deux fonctions le même jour ; elle vit au-dessus et elle suffit à
        planifier. Une COMBINAISON donne à cette paire un CODE propre —
        « 302 SAS/BE » — avec un libellé, un état actif et une date d'effet.
        Les cinq autres paires de la Dispo restent des paires sans code, et
        c'est voulu : un code qu'on invente devient une ligne de facture.

        LA COLLISION SE MONTRE, ELLE NE S'ÉCRASE PAS. « 302 » déjà tenu par
        une fonction maison ? `kombinationGrund` rend le motif en toutes
        lettres et la ligne ne prend pas effet ; la fonction existante n'est
        jamais touchée (concept, update 1). Un refus sans son motif
        n'apprendrait rien à celui qui le lit (09.08).

        ET LA PAIE NE BOUGE PAS. `funktionsCode("302 SAS/BE")` rend `null` :
        aucune Schicht ne se paie sous 302. La règle de la fonction PREMIÈRE
        reste, et la phrase qui le dit s'affiche sur le bulletin et le
        Nachweis (`kombiLohnHinweis`). */}
    {darfRegelnAendern&&funktionenDarf&&<Sec n="🔢" t="KOMBINATIONEN — EIGENER CODE FÜR EIN PAAR"
      sub="Ein Paar kann einen eigenen dreistelligen Code bekommen, zum Beispiel 302 für SAS/BAE. Der Code erscheint im Planmenü und in den Exporten; gezahlt wird weiter nach der ersten Funktion. Ist der Code schon eine Funktion, wird die Kollision hier genannt — die bestehende Funktion bleibt unangetastet.">
      {(()=>{const zeilen=Array.isArray(sd.kombinationen)?sd.kombinationen:KOMBINATIONEN_STANDARD.map(k=>({...k}));
        const schreibListe=(nr)=>setStammdaten({...sd,kombinationen:nr});
        // Les codes déjà pris PAR LES LIGNES D'AU-DESSUS : c'est ainsi que
        // `normKombinationen` juge, et une ligne ne doit pas se refuser
        // elle-même en se relisant.
        const vergebenBis=(i)=>{const s=new Set();
          for(let j=0;j<i;j++){const g=kombinationGrund(zeilen[j],sd);if(g.ok)s.add(g.wert.code);}
          return s;};
        const aktiveCodes=new Set(kombinationenVon(sd).map(k=>k.code));
        return(<>
      {/* 30.09.2026 · P5 (rapport P1, point C5) — CETTE TABLE EST UNE `.tbl`,
          donc la règle normée de P0 (`.tbl th.num`, `.tbl td.num`) l'atteint :
          il suffisait de nommer la colonne. Le code s'aligne à droite, en
          chiffres tabulaires, comme tout nombre de la maison. */}
      <div className="table-scroll ts-karten" data-anker="stammdaten.kombinationen"><table className="tbl tbl-karten">
        <thead><tr><th className="num">{tt("Code")}</th><th>{tt("Kürzel")}</th><th>{tt("Erste Funktion (zählt für den Lohn)")}</th>
          <th>{tt("Zweite Funktion")}</th><th>{tt("Aktiv")}</th><th>{tt("Gültig ab")}</th><th>{tt("Im Menü")}</th><th/></tr></thead>
        <tbody>{zeilen.map((k,i)=>{
          const g=kombinationGrund(k,sd,vergebenBis(i));
          const schreib=(nk)=>{schreibListe(zeilen.map((x,j)=>j===i?nk:x));
            const vorher=kombinationGrund(k,sd,vergebenBis(i)),nachher=kombinationGrund(nk,sd,vergebenBis(i));
            // La trace part UNE fois, quand la ligne devient effective — et le
            // REFUS part aussi, avec son motif : sans lui, « ça n'a pas marché »
            // est tout ce que l'administrateur emporte.
            if(!vorher.ok&&nachher.ok){const e=kombinationAngelegtEreignis(nachher.wert);
              logEreignis({domaene:"stammdaten",aktion:e.aktion,ref:nachher.wert.code,
                vorher:"—",nachher:e.detail,details:{erste:e.erste,zweite:e.zweite,gueltigAb:e.gueltigAb}}).catch(()=>{});}
            else if(!nachher.ok&&clean(nk&&nk.code)&&nachher.grund!=="unbekannt"){
              const e=kombinationKollisionEreignis(nachher);
              logEreignis({domaene:"stammdaten",aktion:e.aktion,ref:e.detail,
                vorher:null,nachher:null,details:{grund:e.grund,text:e.text}}).catch(()=>{});}};
          const wahl=(feld)=>(<JosanWahl className="inp cell" value={funktionsCode(k[feld])?funktionsLabel(funktionsCode(k[feld])):""}
            onChange={e=>schreib({...k,[feld]:funktionsCode(e.target.value)||""})}>
            <option value="">{tt("— Funktion —")}</option>{FUNKTIONEN.map(f=><option key={f}>{f}</option>)}</JosanWahl>);
          return(<tr key={"kombi"+i} data-anker="stammdaten.kombinationen.zeile">
            <td className="num" data-lbl={tt("Code")}><input className="inp cell mat-mg" data-anker="stammdaten.kombinationen.code" inputMode="numeric" value={k.code||""} placeholder="302"
              onChange={e=>schreib({...k,code:e.target.value})}/></td>
            <td data-lbl={tt("Kürzel")}><input className="inp cell" data-anker="stammdaten.kombinationen.kuerzel" value={k.kuerzel||""} placeholder="SAS/BAE"
              onChange={e=>schreib({...k,kuerzel:e.target.value})}/></td>
            <td data-lbl={tt("Erste Funktion (zählt für den Lohn)")} data-anker="stammdaten.kombinationen.erste">{wahl("erste")}</td><td data-lbl={tt("Zweite Funktion")} data-anker="stammdaten.kombinationen.zweite">{wahl("zweite")}</td>
            {/* 01.10.2026 · Wortlaut 331 (mesure de la fenetre 4) : la SEULE case de la
                maison sans etiquette. La cible d une case est son etiquette, que la
                feuille porte a 44 px ; nue dans sa cellule, celle-ci restait a 24 px. */}
            <td className="c" data-lbl={tt("Aktiv")}><label aria-label={tt("Aktiv")}><input type="checkbox" data-anker="stammdaten.kombinationen.aktiv" checked={k.aktiv!==false}
              onChange={e=>schreib({...k,aktiv:e.target.checked})}/></label></td>
            <td data-lbl={tt("Gültig ab")}><DatumFeld className="inp cell" data-anker="stammdaten.kombinationen.gueltigab" value={k.gueltigAb||""}
              onChange={e=>schreib({...k,gueltigAb:e.target.value})}/></td>
            {/* LE VERDICT SE LIT DANS SA PASTILLE, jamais dans la couleur d'un
                bouton — et un champ encore incomplet n'est pas une erreur : il
                est EN COURS DE SAISIE, et il le dit. */}
            <td data-lbl={tt("Im Menü")}><span className="fns" data-anker="stammdaten.kombinationen.verdikt">{g.ok
              ?(aktiveCodes.has(g.wert.code)
                ?<b>{g.wert.code} {g.wert.kuerzel}</b>
                :<span className="wchip slate">{tt("nicht in Kraft")}</span>)
              :(g.grund==="unbekannt"||!clean(k.code)
                ?tt("unvollständig — erscheint noch nicht im Menü")
                :<span className="wchip red" title={tt(g.text)}>⚠ {tt(g.text)}</span>)}</span></td>
            <td data-lbl={tt("Entfernen")}><button className="edp-del" data-anker="stammdaten.kombinationen.entfernen" title={tt("Kombination entfernen")} onClick={()=>{schreibListe(zeilen.filter((_,j)=>j!==i));
              if(g.ok){const e=kombinationEntferntEreignis(g.wert);
                logEreignis({domaene:"stammdaten",aktion:e.aktion,ref:g.wert.code,
                  vorher:e.detail,nachher:"—",details:{erste:e.erste,zweite:e.zweite}}).catch(()=>{});}}}>{tt("×")}</button></td></tr>);})}
        </tbody></table></div>
      <div className="rowbtns" style={{marginTop:8}}>
        <button className="btn-ghost" data-anker="stammdaten.kombinationen.hinzufuegen" onClick={()=>schreibListe([...zeilen,{code:"",kuerzel:"",erste:"",zweite:"",aktiv:true,gueltigAb:""}])}>＋ {tt("Kombination hinzufügen")}</button></div>
      <div className="hint" style={{marginTop:6}}>{tt("Die Reihenfolge zählt: SAS/BAE und BAE/SAS sind nicht dasselbe. Eine leere Liste bedeutet: keine Kombination — nicht der Standard.")}</div></>);})()}</Sec>}
    {/* Décision 24.07 (Wortlaut) : « on doit pouvoir einstellen la regle par
        rapport au document .. dans les reglages ». Le régime strict bloque
        d'un coup tout dossier incomplet — c'est pourquoi il se choisit
        sciemment ici, et n'est jamais activé par défaut. */}
    {/* S35 (04.09.2026) — LE RÉGLAGE A SA PROPRE PORTE, ET ELLE DIT NON.
        Il était caché derrière `darfRegelnAendern` (le droit de régler la
        MATRICE DES DROITS), emprunté faute de garde à lui : la Verwaltung,
        dont c'est le métier, ne le voyait donc pas. Le droit s'appelle
        désormais `darfDokumentRegel`, et l'écran comme la porte le lisent au
        même endroit (`verwaltung/repository.js`). La bascule passe par
        `dokumentRegelSetzen` : question d'abord (elle peut bloquer tout un
        effectif), puis droit, écriture, cloches aux nouveaux bloqués, et une
        ligne au Verlauf — que le réglage n'a jamais laissée jusqu'ici. */}
    {/* ============================================================
        UPDATE 5 · 29.09.2026 (clause 219) — L'ONGLET KUNDEN.

        Section 4A, mot pour mot : « Stammdaten reçoit l'onglet Kunden
        (LNW-Typ, codes de rôle, périodicité, règles) ». Cet écran n'a pas
        de bandeau d'onglets — il est fait de sections `Sec` empilées, et
        une barre d'onglets pour une seule entrée neuve aurait redessiné
        l'écran au lieu de l'enrichir. La section EST l'onglet, dans la
        grammaire que cet écran parle déjà.

        LE DROIT EST CELUI DES AUTRES RÈGLES D'EXPLOITATION. Un LNW-Typ mal
        réglé produit un Leistungsnachweis au mauvais gabarit pour un client
        entier : c'est la même portée que la Sperrregel et les Funktionen,
        donc le même droit (`darfRegelnAendern`), lu au même endroit. Le
        tableau reste LISIBLE pour les autres — on ne cache pas à la
        Disposition ce qui explique le refus qu'elle voit.

        AUCUNE SUPPOSITION SUR UN NOM. `kundeEntscheidung` refuse de deviner
        un gabarit d'après le nom du client : un Kunde non réglé produit une
        décision visible, jamais un « c'est sûrement du FWD ».
        ============================================================ */}
    <Sec n="🤝" t="KUNDEN — LNW-TYP, ROLLENCODES, PERIODIZITÄT" anker="stammdaten.kunden" sprung="kunden"
      sub="Welches Leistungsnachweis-Muster gilt je Kunde, mit welcher Version, welcher Periodizität und welchen Regeln für Ausfallschichten. Ein ungeregelter Kunde wird nicht geraten — er wird gefragt.">
      <KundenStammdaten stammdaten={sd} setStammdaten={setStammdaten}
        darfSchreiben={darfRegelnAendern} toast={toast}/>
    </Sec><Sec n="📍" t="BAUSTELLEN-ADRESSEN" sprung="adressen" sub="Eine Adresse je Baustelle (Straße, PLZ, Ort, Land) für die ganze App — Unterkunft, Fahrgemeinschaft, Kraftstoff, LN, Material, Karte. Auch aus dem Modul Unterkunft erreichbar. Kraftstoff › Adressen schreibt dieselbe Quelle."><BaustellenAdressenPanel weeks={data.weeks} stammdaten={sd} mutiereStammdaten={mutiereStammdaten} drole={drole} toast={toast}/></Sec>{/* K1 30.10 (Inhaber 22:55) : le panneau central des adresses de chantier */}
    {darfDokRegel&&<Sec n="📋" t="NACHWEISE — SPERRREGEL FÜR DIE PLANUNG"
      sub="Wann darf jemand NICHT eingeplant werden? Nur bei abgelaufenem Nachweis mit eingeschalteter Sperre (Standard), oder auch, wenn ein geforderter Nachweis gar nicht vorliegt.">
      {DOKUMENT_REGELN.map(r=>(
        <label key={r} className="lbl" style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:6}}>
          <input type="radio" name="dokregel" data-anker={"verwaltung.dokumentregel."+r} checked={dokumentRegel(sd)===r}
            onChange={()=>dokRegelWechseln(r)}/>
          <span><b>{tt(dokumentRegelLabel(r))}</b><br/>
            <span className="fns">{r==="auch_fehlend"
              ? tt("Streng: ohne hinterlegten Nachweis keine Planung. Sperrt sofort alle Mitarbeiter mit unvollständiger Akte.")
              : tt("Standard: eine unvollständige Akte hält den Betrieb nicht an; nur ein abgelaufener Nachweis mit eingeschalteter Sperre sperrt.")}</span></span>
        </label>))}
      <div className="hint" style={{marginTop:6}}>{tt("Ein erneuerter Nachweis hebt die Sperre sofort auf — der alte, abgelaufene bleibt im Verlauf, bestraft aber nicht mehr.")}</div>
      {/* 01.10.2026 · G5 — L'AVANCEMENT DU REGISTRE, pour savoir QUAND la
          bascule sera possible. Le régime strict est SIMULÉ ici et jamais
          activé : c'est une lecture, pas un réglage. Et quand la mesure n'a pas
          eu lieu (aucun personnel lu, aucun catalogue lu), l'écran écrit son
          MOTIF et jamais un pourcentage : un avancement de cent pour cent sur
          un effectif vide serait le plus flatteur et le plus faux des
          chiffres. */}
      {(()=>{const F=registerLage;if(!F)return null;
        if(!F.gemessen)return <div className="hint" style={{marginTop:4}}>{tt(F.grund)}</div>;
        return <div className="hint" style={{marginTop:4}}>
          {tt("Vollständig")}: {F.vollstaendig} · {tt("Offen")}: {F.offen}
          {F.haeufigsterMangel?` · ${F.haeufigsterMangel.typName} (${F.haeufigsterMangel.anzahl})`:""}
          {F.jeFunktion.length>0&&<><br/>{F.jeFunktion.map(e=>`${e.funktion==="ohne_funktion"?tt("ohne Funktion"):e.funktion}: ${e.vollstaendig}/${e.vollstaendig+e.offen}`).join(" · ")}</>}
        </div>;})()}</Sec>}
    {/* 01.10.2026 · S2 — L'HORIZON DE LA VORSCHAU, réglable et non caché.
        Trente jours est le DÉFAUT proposé, pas un nombre écrit dans le code :
        la lecture retombe sur lui quand le réglage manque ou sort des bornes,
        et la prévision du besoin en dérive son horizon en semaines pour que
        deux nombres ne puissent pas diverger.

        DEUX CHOSES RESTENT À PROPRIETAIRE, et elles sont dans sa liste : trente
        jours est-il le bon horizon pour l'Einsatzleitung, et faut-il un horizon
        par profil ? Et qui a le droit de le changer ? La ligne est posée avec le
        cercle des règles d'exploitation plutôt que celui de la Sperrregel,
        parce qu'un horizon trop long remplit la file de TOUT LE MONDE : c'est
        donc un réglage d'exploitation, pas un réglage de la Verwaltung. */}
    {darfRegelnAendern&&<Sec n="📅" t="Vorschau — Horizont"
      sub="Wie weit nach vorn sucht die Vorschau nach Nachweisen, die vor einer geplanten Schicht ablaufen?">
      <label className="lbl">{tt(VORSCHAU_HORIZONT_LABEL)}
        {stammSchalterAn(FIX_GROS1)?<GeduldigesFeld className="inp" type="number" min={VORSCHAU_HORIZONT_MIN} max={VORSCHAU_HORIZONT_MAX} ankerName="stamm-vorschau-horizont" value={vorschauHorizont(sd)}
          pruefen={(v)=>zahlUrteil(v,{min:VORSCHAU_HORIZONT_MIN,max:VORSCHAU_HORIZONT_MAX,ganz:true})}
          onCommit={(v)=>{const w=zahlWert(v);const n=w===""?VORSCHAU_HORIZONT_STANDARD:Math.trunc(w);const vorher=vorschauHorizont(sd);if(n===vorher)return;/* gros-1 n°31 : AN = une écriture à la sortie, relue, puis le Verlauf */
            geprueftSchreiben(setStammdaten({...sd,vorschauHorizontTage:n}),(f)=>vorschauHorizont(f)===n,{toast,was:tt(VORSCHAU_HORIZONT_LABEL),
              ok:()=>logEreignis({domaene:"stammdaten",aktion:"regeln_geaendert",ref:"vorschauHorizontTage",vorher:String(vorher),nachher:String(n),details:{feld:"vorschauHorizontTage"}}).catch(()=>{})});}}/>
        :<input className="inp" type="number" min={VORSCHAU_HORIZONT_MIN} max={VORSCHAU_HORIZONT_MAX}
          value={vorschauHorizont(sd)}
          onChange={(e)=>{const s=String(e.target.value).trim();if(s===""){setStammdaten({...sd,vorschauHorizontTage:VORSCHAU_HORIZONT_STANDARD});return;}const n=Math.trunc(+s);if(!Number.isFinite(n)||n<VORSCHAU_HORIZONT_MIN||n>VORSCHAU_HORIZONT_MAX)return;setStammdaten({...sd,vorschauHorizontTage:n});}}/>}
      </label></Sec>}
    {/* 03.09.2026 — LA PORTE DE LA CLAUSE DU WORTLAUT (§14.2 ; voir
        `rechteSetzen` en tête de ce composant). Treize domaines, la même
        garde que les autres règles d'exploitation. Un haken remplace la liste
        standard du domaine ; l'Administrator n'est jamais décochable
        (garde-fou de `schreibRollen`, qui le remet toujours) ; « Standard »
        efface la surcharge et rend la règle du Wortlaut. */}
    {darfRechteRegeln&&<Sec anker="stammdaten.schreibrechte" sprung="rechte" n="🔑" t="SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN"
      sub={'Standard = Regel des Wortlauts. Ein Haken ersetzt die Standard-Liste dieses Bereichs; der Administrator bleibt immer dabei. Die letzte Rolle lässt sich nicht abwählen — eine leere Liste würde nichts ändern, der Standard bliebe stehen.'}>
      {rechteOffen?<div className="table-scroll ts-karten"><table className="tbl tbl-karten tbl-schreibrechte">{/* HOTFIX 21.11 (M8) : vide au téléphone (min-width:max-content) → cartes sous 620 px */}
        <thead><tr><th>{tt("Bereich")}</th><th>{tt("Rollen")}</th><th/></tr></thead>
        <tbody>{Object.keys(SCHREIB_BEREICHE).map(b=>{
          const eigen=rechteGeladen()?[...schreibRollen(b,null)].sort().join()!==[...(standardRollen("schreiben."+b)||[])].sort().join():Array.isArray((sd.schreibrechte||{})[b])&&(sd.schreibrechte||{})[b].length>0;   // W4 : « eigen » = la table diffère du standard du code
          const aktiv=schreibRollen(b,schreibRechte);
          return(<tr key={b}>
            {/* 04.09.2026, ronde ABC — les dix-sept domaines sortaient EN
                ALLEMAND BRUT (« Einsatztabelle », « Lohn-Abzüge »…) sur le
                seul écran qui distribue les droits d'écriture. Celui qui règle
                les droits est aussi celui qui peut ne pas lire l'allemand :
                sans tt(), il cochait des cases dont il ne savait pas le nom. */}
            <td><b>{tt(SCHREIB_BEREICHE[b].label)}</b></td>
            <td data-lbl={tt("Rollen")}><div style={{display:"flex",flexWrap:"wrap",gap:8}}>{["master",...DROLE_ORDER].map(r=>(
              <label key={r} className="lbl" style={{display:"flex",gap:4,alignItems:"center",margin:0}}>
                {/* Q9 (03.09, Proprietaire) : les profils qui changent les droits gardent
                    le leur la ou le standard les porte — plus seulement l Administrator. */}
                <input type="checkbox" data-anker={"schreibrecht."+b+"."+r} disabled={unentziehbar(b).includes(r)} checked={aktiv.includes(r)}
                  onChange={e=>rechtUmschalten(b,r,e.target.checked)}/>
                <span>{DROLE_LABEL[r]||r}</span></label>))}</div></td>
            <td data-lbl="">{eigen&&<button className="linkbtn" onClick={()=>rechteStandard(b)}>{tt("Standard")}</button>}</td></tr>);})}
        </tbody></table></div>:rechteKnopf}</Sec>}{darfRechteRegeln&&<Sec anker="stammdaten.alle_rechte" n="🛡" t="Alle Rechte — Lesen, Schreiben, Menüs, Sonderrechte" sub="Eine Quelle für Bildschirm und Server: ein Haken wirkt sofort. Der Administrator behält jedes Recht; die letzte Rolle eines Rechts und das eigene Recht „Rechte ändern“ lassen sich nicht entfernen.">{rechteOffen?<RechteMatrix supabase={rechteSb} toast={toast} tt={tt}/>:rechteKnopf}</Sec>}{darfRechteRegeln&&<Sec anker="stammdaten.module_je_profil" n="🧩" t="Module je Profil — kein · Lesen · Schreiben · Lesen + Schreiben" sub="Je Profil jedes Modul (Menüeintrag) einstellen: Lesen gibt Menü und Leserechte, Schreiben die Schreib-Bereiche. Beträge, Sätze und Gesundheit kommen nie über „Lesen“ — eigener Schalter oben. Vorschau, dann Speichern.">{rechteOffen?<ModuleJeProfil supabase={rechteSb} toast={toast} tt={tt}/>:rechteKnopf}</Sec>}
    <Sec anker="stammdaten.mitarbeiter" sprung="mitarbeiter" ordnung={STAMM_ORDNUNG.mitarbeiter} n="MA" t={`Mitarbeiter (${zahlOderStrich(sd.mitarbeiter.length,"app:stammdaten")})`}>
      {/* ============================================================
          04.09.2026 — RONDE RESPONSIVE · LE GRAND TABLEAU MITARBEITER.
          Proprietaire, 20 h 25 : « rends d'urgence toute l'application mobile
          responsive, c'est tres tres moche ». Cette table porte HUIT colonnes
          de champs de SAISIE. Dans `.table-scroll` elle ne debordait pas la
          page (loi L1 tenue) mais elle etait inutilisable au doigt : sur
          390 px on voyait un tiers de la colonne « Name » et il fallait
          pousser la table de cote pour atteindre la case e-mail de la MEME
          personne — on ne savait plus quelle ligne on remplissait.
          On ne duplique PAS le DOM (deux rendus divergent au premier ajout de
          colonne, et les bancs/sondes qui lisent `table.tbl tbody tr` en
          verraient deux fois trop). La ligne DEVIENT une carte sous 620 px
          par le CSS seul (`.tbl-karten`, pose par la session) : chaque `<td>`
          reprend l'en-tete de sa colonne dans `data-lbl` et l'affiche en
          etiquette au-dessus de son champ. Une personne = une carte, ses
          champs empiles, cibles a 44 px. Au-dessus de 620 px : la table
          d'origine, inchangee, colonne pour colonne.
          ============================================================ */}
      {(()=>{const n=(sd.mitarbeiter||[]).filter(m=>maPasst(m,maSuche)).length;const alle=(sd.mitarbeiter||[]).length;
        return <div className="ma-suche" style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",margin:"0 0 10px"}} onClickCapture={maAnlage?maAnlageKlick:undefined}>
          <input className="inp" type="search" data-anker="stammdaten.mitarbeiter-suche" value={maSuche} onChange={e=>setMaSuche(e.target.value)}
            placeholder={maSuchePh} ref={maSucheFeld} title={maSucheTitel} aria-label={tt("Mitarbeiter suchen")}
            style={{flex:"1 1 auto"}}/><button type="button" className="btn-addp" style={{width:"auto",marginTop:0}} disabled={!maDarf} title={!maDarf?tt("Mitarbeiter-Stammdaten pflegt hier nur, wer das Recht dazu hat (mitarbeiter.write / Schreibrecht Planung, Verwaltung oder Import)."):""} data-anker="verwaltung-stamm-nouveau-mitarbeiter" onClick={add}>{tt("+ Mitarbeiter")}</button>{/* 25.10 (Proprietaire) : le MEME geste qu en bas de la liste. Avec 87 fiches en cartes sur un telephone, le bouton du bas est a des ecrans de distance — un geste qu on ne peut pas atteindre est un geste qui « ne marche pas ». Pose ICI, juste apres le champ de recherche : sa ligne ne porte AUCUNE garde, et le banc S21 ⑨ lit exactement cela. */}
          {maAnlage&&maEntwurf!=null?<MaEntwurf anlegen={anlegenMitName} abbrechen={()=>setMaEntwurf(null)}/>:null}{maSuche.trim()?<span className="muted" style={{fontSize:"var(--fs-md)"}}>{n} / {alle}</span>:null}
          {maSuche.trim()?<button type="button" className="linkbtn" onClick={()=>setMaSuche("")}>{tt("Suche leeren")}</button>:null}
          {maSuche.trim()&&!n?<span className="muted" style={{fontSize:"var(--fs-md)"}}>{tt("Kein Mitarbeiter gefunden")}</span>:null}
        </div>;})()}
      <FicheLueckenHinweis sd={sd} maFunktionen={vwFn.laedt?null:vwFn.maFunktionen} laedt={!!(vwFn.laedt||vwFn.lesefehler||vwFn.ohneWert)} heute={heuteIso()}/>{/* AUD-D02-G1-003 (05.11.2026) : la fiche active incomplète se dit, champs nommés */}<OnboardingCheckliste sd={sd} maFunktionen={vwFn.laedt?null:vwFn.maFunktionen} laedt={!!(vwFn.laedt||vwFn.lesefehler||vwFn.ohneWert)} heute={heuteIso()} kontoStand={(isAdmin||darfEinladen)?einladeStand:null} maDokumente={(vwFn.laedt||vwFn.lesefehler)?null:vwFn.maDokumente} qualis={qualis}/>{/* F4 vague 3 (30.11, C50) : la checklist d'onboarding, sous verwaltung:onboarding_checkliste_1130 (AUS : rien) */}{khfPruefung&&<KontenPruefung pruefung={khfPruefung} busyK={busyK} sammelLauf={sammelLauf} einladeStand={einladeStand} onVerknuepfen={khfVerknuepfen} onDeaktivieren={khfDeaktivieren} onEinladen={inviteMA}/>}{/* Z1 HOTFIX 5 (13.12) : verwaltung:konten_hotfix_1213 (AUS : rien) */}<BueroPersonal sd={sd} drole={drole} toast={toast} mutiere={mitarbeiterSchreiben} schreibRechte={sd.schreibrechte||null} urlaubKonto={vwFn.laedt?null:vwFn.urlaubKonto}/><div className="table-scroll ts-karten"><table className="tbl tbl-karten stamm-mitarbeiter">
        <thead><tr><th>{tt("Name")}</th><th>{tt("Startpunkt")}</th><th>{tt("Telefon")}</th><th>{tt("Geburtstag")}</th><th>{tt("Eintritt")}</th><th>E-Mail</th><th>{tt("Urlaub/J.")}</th>{(isAdmin||darfEinladen)&&<th>{tt("Konto")}</th>}<th>{tt("Einsatzbereich")}</th><th/></tr></thead>{/* 25.10 (Proprietaire) : les colonnes SAP-Nr. et Share-ID sont RETIREES — ces deux numeros appartiennent a la Baustelle du jour, pas a l homme : ils se lisent au Wochenplan (lib/maKennungen.js) */}
        {/* ============================================================
            06.09.2026 · S75/KONF2 — LA LIGNE QU'AUCUN INSTRUMENT NE SAVAIT
            DÉSIGNER. Le nom d'un Mitarbeiter vit dans un `<input>` (ligne
            suivante) : sa valeur n'appartient NI à `innerText` NI à
            `textContent`. Toute lecture de la forme
            `rows.find(tr => tr.innerText.includes(nom))` rate donc CETTE
            table à tous les coups — et retombe sur STUNDENLÖHNE, la seule
            qui écrive le nom en texte. Le piège a mordu deux fois : S21 le
            05.09 (colonne Sprache lue dans la mauvaise table), S75 le 06.09
            (le « × » du sol-rendu jamais atteint, deux tentatives, rendu
            « bouton introuvable » alors que le bouton est là, sans
            condition, sur chaque ligne). `data-ma` porte le nom À CÔTÉ du
            champ : un seul attribut, aucun style, aucune clef i18n — le
            même geste que `.ma-ohne-note` posé pour S75 la veille. Il ne
            change rien pour l'œil ; il rend la ligne DÉSIGNABLE.
            ============================================================ */}
        <tbody>{sd.mitarbeiter.map((m,i)=>!maPasst(m,maSuche)?null:(<StammMaZeile key={m.id||i} rang={i} id={m.id}>{[<tr key={m.id||i} data-ma={m.name||""} data-ma-id={m.id||""} onFocus={()=>setMaFokus(m.id)}>
          {maAnlage?<td data-lbl={tt("Name")}><MaNameFeld wert={m.name} darf={maDarf&&personalaktenDarf} speichern={v=>updM(m.id,"name",v)} melden={t=>toast(tt(t),"warn")}/><BearbeitetGerade art="mitarbeiter" id={m.id} ich={maDarf&&maFokus===m.id}/></td>:<td data-lbl={tt("Name")}><StammTextFeld className="inp cell" wert={m.name} title={m.name} disabled={!maDarf||!personalaktenDarf} onSpeichern={v=>upd(m.id,"name",v)}/><BearbeitetGerade art="mitarbeiter" id={m.id} ich={maDarf&&maFokus===m.id}/></td>}
          <td data-lbl={tt("Startpunkt")}><StammTextFeld className="inp cell" disabled={!maDarf} wert={m.start||""} onSpeichern={v=>upd(m.id,"start",v)}/></td>
          <td data-lbl={tt("Telefon")}><StammTextFeld className="inp cell mono" disabled={!maDarf} inputMode="tel" autoComplete="tel" wert={m.tel||""}
            anzeigen={formatTel} normalisieren={normTel} placeholder="+49 …" onSpeichern={v=>upd(m.id,"tel",v)}/></td>
          <td data-lbl={tt("Geburtstag")}>{maAnlage?<GeburtstagFeld className="inp cell" disabled={!maDarf} wert={m.geburtstag} heute={heuteIso()} melden={fe=>toast(tt(fe),"err")} schreiben={v=>updM(m.id,"geburtstag",v)}/>:<DatumFeld className="inp cell" disabled={!maDarf} value={m.geburtstag||""} onChange={e=>upd(m.id,"geburtstag",e.target.value)}/>}</td>{eintrittFixAn()?<td data-lbl={tt("Eintritt")} data-anker="stamm.ma-eintritt"><EintrittFeld className="inp cell" disabled={!maDarf} wert={m.eintritt} heute={heuteIso()} melden={fe=>toast(tt(fe),"err")} schreiben={v=>upd(m.id,"eintritt",v)}/></td>/* hotfix 11.12 : stammdaten:eintritt_fix_1211 — brouillon local, l année tapée n est plus effacée (EintrittFeld.jsx) */:<td data-lbl={tt("Eintritt")} data-anker="stamm.ma-eintritt"><DatumFeld className="inp cell" disabled={!maDarf} value={m.eintritt||""} max={eintrittMax(heuteIso())} onChange={e=>{const v=e.target.value;if(eintrittInFrappe(v))return;const fe=eintrittFehler(v,heuteIso());if(fe){toast(tt(fe),"err");return;}upd(m.id,"eintritt",v);}}/></td>}{/* 05.11.2026 · lot E2 : Eintritt — même chemin, mêmes droits, même Verlauf que les autres champs (modules/stammdaten/eintritt.js) */}
          <td data-lbl="E-Mail"><StammTextFeld className="inp cell" type="email" disabled={!emailDarf} wert={m.email||""} title={m.email||undefined} placeholder="—" onSpeichern={async v=>{const w=kontoFixAn()?emailWarnungen({m,neu:v,konto:accOf(m),mitarbeiter:sd.mitarbeiter}):[];if(w.length&&!await frage({titel:tt("E-Mail trotzdem ändern?"),text:m.name||"",details:w.join("\n"),gefahr:true,okLabel:tt("Ja, ändern")}))return false;return (maAnlage?updM:upd)(m.id,"email",v);}}/></td>
          {/* 26.10.2026 — la colonne « Sprache » (S21) est partie : la maison ne parle plus qu'allemand ; `m.sprache` reste en base, l'écran l'ignore. */}
          {/* la largeur nommee `.w-menge` (6ch) remplace le 62 px en dur — elle
              retombe a 100 % sous 390 px par la regle de la maison (l.89). */}
          <td data-lbl={tt("Urlaub/J.")}><GeduldigesFeld className="inp cell w-menge" disabled={!maDarf} ankerName="ma-urlaubtage" type="number" min="0" value={m.urlaubTage??""} placeholder={urlaubSaisieFestAn()?tt(URLAUB_NICHT_ERFASST):(vertragsAnspruch(m)==null?"—":String(vertragsAnspruch(m)))} title={urlaubSaisieFestAn()?tt("Urlaubsanspruch pro Jahr — leer = nicht erfasst (kein Wert aus dem Vertrag)"):tt("Urlaubsanspruch pro Jahr (leer = aus dem Vertrag: Vollzeit 24, Teilzeit 12)")}
            pruefen={(v)=>zahlUrteil(v,{min:0,max:365,ganz:true})} onCommit={(v)=>{if(stammSchalterAn(FIX_GROS1)){upd(m.id,"urlaubTage",zahlWert(v)).then((ok)=>{if(ok===false)return;urlaubAnspruchAusFiche(m.id,zahlWert(v)).catch((e)=>{console.warn("[urlaub] Konto",e);toast(`${tt("Urlaubskonto nicht aktualisiert")}: ${klartextBreit((e&&e.message)||String(e))}`,"err");});});return;}/* gros-1 n°13 : AN = la fiche d abord, le compte ensuite */upd(m.id,"urlaubTage",zahlWert(v));urlaubAnspruchAusFiche(m.id,zahlWert(v)).catch((e)=>console.warn("[urlaub] Konto",e));}}/></td>{/* 25.10 (Proprietaire) : les deux champs SAP-Nr. et Share-ID du train 5 sont RETIRES d ici — un numero de mesure n appartient pas a une personne, il appartient a la Schicht : il se saisit au Wochenplan (colonnes du n°107) et se lit sur la carte de Schicht et dans « MEINE DATEN » */}
          {(isAdmin||darfEinladen)&&<td data-lbl={tt("Konto")} onClickCapture={maAnlage?maEinladenKlick(m):undefined}>{(()=>{const stand=einladeStand(m);const a=stand.acc;if(stand.st==="doppelt")return(<button className="btn-ghost sm" title={stand.titel} disabled>{tt("Einladen")}</button>);if(stand.st==="ausgetreten")return(<button className="btn-ghost sm" title={stand.titel} disabled>{tt("Einladen")}</button>);   /* M3 konto-fix 1208 (G3) */
            // S32 — LE MENSONGE MENAIT A UN ACTE. Liste des comptes non lue
            // (401 mesuré le 04.09) → `accOf` ne trouve personne → l'écran
            // proposait « Einladen » sur CHAQUE ligne, y compris pour des gens
            // qui ont déjà un accès. Tant qu'on ne sait pas, on ne propose
            // pas : le bouton reste en place, il est seulement inerte.
            if(stand.st==="unbekannt"||stand.st==="ohne_mail")
              return(<button className="btn-ghost sm" title={stand.titel||kontenFehler||(stand.st==="ohne_mail"?tt("Zuerst E-Mail eintragen"):undefined)}
                disabled>{tt("Einladen")}</button>);
            if(stand.st==="einladbar")
              return(<button className="btn-ghost sm" disabled={busyK===m.id||!!sammelLauf||!!(maAnlage&&einladenSperre(m))}
                title={maAnlage&&einladenSperre(m)?tt(einladenSperre(m)):busyK===m.id?tt("Die Einladung läuft gerade."):sammelLauf?tt("Ein Sammelversand läuft gerade — bitte abwarten."):stand.titel}
                data-anker="master-einladen" data-id={m.id} onClick={()=>inviteMA(m)}>{busyK===m.id?"…":tt("Einladen")}</button>);
            // 07.10.2026 — LE CHEMIN DE RETOUR. Un compte invité et jamais
            // confirmé n'avait que « Reset » et « Löschen » : pour renvoyer un
            // courriel perdu il fallait détruire l'accès. Le renvoi est ici,
            // à côté de l'état qui le réclame — et il reste ouvert au profil
            // qui invite, puisque c'est le même geste.
            const verwaist=kontoVerwaist(a,m,lebend);   // M3 konto-fix 1208 (B2)
            return(<span className="konto-st" title={verwaist?tt("Dieses Konto hängt noch an einer gelöschten Personalakte (gleiche E-Mail)."):undefined}>{stand.wort}
              {kontoFixAn()&&!verwaist&&(khfAn?appNichtVerknuepft(a,sd.mitarbeiter):nichtVerknuepft(a))&&<span className="fns" data-anker="stammdaten.konto-nicht-verknuepft" title={tt("Am Server ist dieses Konto mit keiner Personalakte verknüpft (Glocke, eigene Daten).")}> ⚠ {tt("nicht verknüpft")}</span>}{khfPruefung&&a&&khfPruefung.zweitkonto.has(a.id)&&<span className="khf-marke khf-marke-zeile" data-anker="stammdaten.konto-zweitkonto">{tt("Zweites Konto derselben Akte")}</span>}
              {isAdmin&&verwaist&&<button className="linkbtn" data-anker="stammdaten.konto-hierher" disabled={busyK===a.email||!!sammelLauf}
                title={tt("Dieses Konto an diese Personalakte hängen")} onClick={()=>kontoHierher(a,m)}>{tt("Umhängen")}</button>}
              {isAdmin&&stand.st==="gesperrt"&&<button className="linkbtn" data-anker="stammdaten.konto-aktivieren" disabled={busyK===a.email||!!sammelLauf||verwaist||!!zielZustand(m,heuteIso())}
                title={verwaist?tt("Zuerst „Umhängen“ — das Konto hängt noch an der gelöschten Personalakte."):zielZustand(m,heuteIso())?tt("Die Personalakte ist deaktiviert oder ausgetreten."):tt("Konto wieder aktivieren")}
                onClick={()=>kontoAktivieren(a)}>{tt("Aktivieren")}</button>}
              {stand.st==="erneut"&&<button className="linkbtn" disabled={busyK===m.id||!!sammelLauf}
                title={maAnlage?tt(LINK_ERSETZT):tt("Erneut senden: Die Person erhält einen Link, um ihr Passwort zu setzen.")}
                onClick={()=>reinviteMA(m)}>{busyK===m.id?"…":tt("Erneut senden")}</button>}
              {isAdmin&&a&&<button className="linkbtn" disabled={busyK===a.email} onClick={()=>resetPw(a)}>{tt("Passwort zurücksetzen")}</button>}
              {isAdmin&&a&&<button className="linkbtn del" style={{color:"var(--st-gefahr)"}} disabled={busyK===a.email} onClick={()=>deleteAcc(a)}>{tt("Löschen")}</button>}{isAdmin&&a&&<KontoUmhaengen konto={a} von={m} mitarbeiter={sd.mitarbeiter} konten={konten} callAdmin={callAdmin} frage={frage} toast={toast} nachher={loadKonten} gesperrt={busyK===a.email||!!sammelLauf} verborgen={verwaist/* M3 konto-fix 1208 (B2) : le compte d une fiche supprimée s umhängt par « Umhängen » direct, ci-dessus */}/>}</span>);})()}</td>}
          {/* SMART · lot E (§2.4) — le volet s'ouvre SOUS la ligne de l'homme :
              il répond de LUI, et une réponse posée loin de sa question oblige
              à se souvenir de qui on parlait. Un seul tiroir à la fois. */}
          <td data-lbl={tt("Einsatzbereich")}><EinsatzbereichFeld ma={m} sd={sd} drole={drole} mutiere={mitarbeiterSchreiben} toast={toast}/></td><td data-lbl={tt("Verbunden")}><button className="btn-ghost sm" data-anker="stammdaten.verbunden-oeffnen"
            aria-expanded={verbundenFuerMa===m.id}
            title={tt("Alles, was mit dieser Person verbunden ist")}
            onClick={()=>setVerbundenFuerMa((x)=>x===m.id?"":m.id)}>🔗</button></td>
          <td data-anker="verwaltung-stamm-mitarbeiter-entfernen"><button className="edp-del" onClick={()=>del(i)} disabled={!maDarf||!personalaktenDarf} title={!maDarf||!personalaktenDarf?tt("Mitarbeiter-Stammdaten pflegt hier nur, wer das Recht dazu hat (mitarbeiter.write / Schreibrecht Planung, Verwaltung oder Import)."):""}>{tt("×")}</button></td></tr>,
          verbundenFuerMa===m.id?(<tr key={m.id+":verbunden"} className="edp-verbunden">
            <td colSpan={99} data-anker="stammdaten.verbunden-tiroir">
              <VerbundenTiroir name={clean(m.name)} welt={verbundenWelt} profil={drole} maId={m.id||""}/>
            </td></tr>):null]}</StammMaZeile>))}</tbody></table></div>
      {maDarf?(x=>maAnlage?<span style={{display:"contents"}} onClickCapture={maAnlageKlick}>{x}</span>:x)(<button className="btn-addp" style={{marginTop:10}} onClick={add}>{tt("+ Mitarbeiter")}</button>):null}
      {/* 07.10.2026 · Wortlaut 391 — « UN BOUTON QUI PERMET D'INVITER TOUT CEUX
          QUI SONT INVITABLES EN MÊME TEMPS ». Il ne propose QUE ce qui reste
          à envoyer : ni les comptes actifs, ni les comptes désactivés, ni
          ceux sans adresse — et rien tant que la liste des comptes n'a pas
          été lue, puisqu'alors on ne sait pas. Le compteur EST la liste. */}
      {(isAdmin||darfEinladen)&&<div className="wax-bar no-print" style={{marginTop:10}}>
        <button className="btn-dark" disabled={!einladbare.length||!!sammelLauf}
          title={!einladbare.length&&konten===null?(kontenFehler?tt("Konten nicht gelesen"):tt("Wird geladen …")):!einladbare.length?tt("Niemand ist einladbar: alle haben einen Zugang, oder es fehlt die E-Mail."):sammelLauf?tt("Ein Sammelversand läuft gerade — bitte abwarten."):undefined}
          onClick={alleEinladen}>
          ✉ <span>{tt("Alle einladbaren einladen (")}{!einladbare.length&&(konten===null||kontenFehler)?"–":einladbare.length})</span></button>
        {sammelLauf&&<span className="fns">{sammelLauf.fertig}/{sammelLauf.gesamt} · {sammelLauf.name}</span>}
        {kontenFehler?<span className="fns" role="status" data-testid="stamm-konten-fehler">⚠ {tt("Konten nicht gelesen")}: {kontenFehler} <button type="button" className="btn-ghost sm" data-testid="stamm-konten-neu" disabled={!!busyK} onClick={async()=>{setBusyK("konten-neu");try{await loadKonten();}finally{setBusyK("");}}}>{tt("Erneut laden")}</button></span>:!einladbare.length&&konten!==null&&
          <span className="fns">{(sd.mitarbeiter||[]).some(m=>einladeStand(m).st==="unbekannt")?tt("Stand der Konten nicht gelesen — bitte die Seite neu laden."):(()=>{const n=(sd.mitarbeiter||[]).filter(m=>["ohne_mail","doppelt"].includes(einladeStand(m).st)).length;return n?`${tt("Niemand einladbar")} · ${n} ${tt("ohne eigene E-Mail")}`:tt("Alle eingeladen — niemand offen.");})()}</span>}
      </div>}
      {(isAdmin||darfEinladen)&&<div className="hint" style={{marginTop:8}}>{kontoFixAn()?tt("„Einladen“ sendet eine E-Mail; die Person legt selbst ihr Passwort fest. Das Konto hängt an dieser Personalakte (nicht am Namen); ein späterer Namenswechsel ändert nichts. Hängt ein Konto nur über die E-Mail an der Akte, zeigt die Liste es an — dann „Umhängen“ bzw. „Verknüpfen“."):tt("„Einladen“ sendet eine E-Mail; die Person legt selbst ihr Passwort fest. Ein Mitarbeiter-Konto ist strikt an diesen Namen gebunden.")}
        {" "}{tt("Erreicht der Versand sein Limit, hält der Sammelversand an und nennt, wer noch offen ist — dieselbe Schaltfläche nimmt die Übrigen später auf.")}</div>}</Sec>
    {/* ============================================================
        01.10.2026 · W7 (Wortlaut 259 et 372) — « LES NOMS NE SONT PAS ENCORE
        CLASSÉS » : LA LISTE ENTRE DANS L'ÉCRAN.

        OÙ, ET POURQUOI ICI. Juste sous la table MITARBEITER, dans la même vue
        `stamm` : c'est l'écran qui porte déjà la fiche d'un homme, et la
        fonction EST un champ de cette fiche (`funktionenRepository` n'écrit
        rien d'autre). AUCUN DROIT NEUF N'EST DONNÉ : la vue `stamm` est au
        menu de QUATRE profils — `master`, `chefin`, `teamleiter` et
        `verwaltung` (DISPO_ALLOW, src/lib/roles.js) — et ce sont exactement
        ceux-là qui voient cette section, parce qu'elle vit dedans. Les dix
        autres profils ne la voient pas plus qu'ils ne voyaient la table des
        Mitarbeiter.

        QUI PEUT ÉCRIRE EST UNE AUTRE QUESTION QUE QUI PEUT VOIR. Le droit
        d'écriture reste celui du domaine `verwaltung` (`darfSchreiben`, la
        MÊME lecture que la porte `funktionenBestaetigen` fait de son côté par
        `torWache("verwaltung")`) : un Teamleiter qui voit la liste sans ce
        droit lit les propositions, et chaque bouton grisé DIT pourquoi (S38 ;
        l'écran compose le motif lui-même, `ohneRecht`).

        `maFunktionen` EST `null` TANT QUE LE MAGASIN N'A PAS RÉPONDU, jamais
        `{}`. Le hook rend `{}` pendant le chargement (son objet `LEER`), et
        `funktionslisteBauen` lit toute carte-objet comme « la Zuordnung a été
        lue » (`deckung.zuordnung`) : passer `{}` ferait dire à l'écran, le
        temps d'une requête, que la Verwaltung n'a classé personne — alors
        qu'elle n'a simplement pas encore parlé. `null` n'est pas `{}` (n°449).

        `heute` EST PASSÉ, et c'est ce qui sépare un CONSTAT d'une INTENTION :
        sans lui, `schichtenZaehlen` rangerait toutes les Schichten du plan en
        « vergangen », et une vacation que la Dispo a seulement PRÉVUE se
        lirait « 14 Schichten, zuletzt le … ». `heuteIso()` est l'autorité
        unique du jour courant en heure locale (n°252).
        ============================================================ */}
    <Sec n="🧩" t="Mitarbeiter nach Funktion einordnen" anker="stammdaten.funktionen" sprung="funktionen"
      sub="Alle Mitarbeiter mit ihren bestätigten Funktionen. Was das System vorschlägt, steht mit seiner Quelle und seinem Beleg daneben — ein Vorschlag ist keine Bestätigung: erst „Übernehmen“ schreibt in die Akte.">
      <StammFaulBlock hoehe={900}><FunktionsListe stammdaten={sd} qualis={qualis} wochen={data.weeks}
        maFunktionen={vwFn.laedt?null:vwFn.maFunktionen} heute={heuteIso()}
        darfSchreiben={darfSchreiben("verwaltung",drole,schreibRechte)}
        onUebernehmen={async(a)=>{const r=await funktionenRepository.funktionenBestaetigen(
          {...a,von:werKlassiert()});await nachKlassierung();return r;}}
        onZuruecknehmen={async(a)=>{const r=await funktionenRepository.funktionenZuruecknehmen(
          {...a,von:werKlassiert()});await nachKlassierung();return r;}}
        toast={toast}/></StammFaulBlock>
    </Sec>
    {isAdmin&&<Sec n="🔐" t="DISPOSITION-ZUGÄNGE — TEAM-ROLLEN"
      sub="Umgezogen: Team-Rollen einladen, zuweisen und verwalten jetzt gebündelt im Bereich Mein Konto.">
      <div className="hint">{tt("👉 Die Verwaltung der Dispositions-Rollen (Einladen, Rolle zuweisen, Passwort zurücksetzen, aktivieren/deaktivieren) findest du jetzt im Menüpunkt")} <b>{tt("Mein Konto")}</b>.</div></Sec>}
    <Sec n="🎓" t="NACHWEISE & ZERTIFIKATE JE MITARBEITER" sprung="nachweise"
      sub="Übersicht: Sehtest, Tauglichkeit, ärztliche Atteste, Schulungen … Erfassen und prüfen unter Personal → Dokumente & Befähigungen — 30 Tage vor Ablauf warnt das Cockpit automatisch. Der Mitarbeiter sieht seine Nachweise im Profil.">
      {vwFn.maDokumente===UNGELESENE_LISTE?(vwFn.laedt?<div className="hint" role="status" data-testid="stamm-nachweise-laedt">{tt("Wird geladen …")}</div>:<LeseFehlerHinweis fehler onErneut={vwFn.refresh}/>):<ZertPflege sd={sd} qualis={qualis} setQualis={setQualis} toast={toast}/>/* 24.12.2026 : die Liste je Person kommt auch aus den Dokumenten ; ungelesen steht kein « Noch keine Nachweise » */}</Sec>
    {/* ============================================================
        05.09.2026 · S08 (KONF2) — UN CHAMP D'ARGENT OFFERT A QUI NE PEUT
        PAS LE SAUVEGARDER.

        Le tableau des Stundenlöhne vit AUSSI ici, dans les Stammdaten. Or
        `verwaltung` a `stamm` et n'a PAS `loehne` : il voyait donc la
        colonne « Std. » en EDITION, pouvait y taper 15,00 — et
        `stammdatenSchreiben` jetait la saisie en silence
        (`if (darfLohnsaetze(drole)) { … }`, lib/lohnsaetze.js, garde-fou ①
        « on ne peut pas abîmer ce qu'on n'écrit pas »). Un taux horaire
        disparaissait sans un mot : c'est le geste 09:10 du scénario S08 —
        « Anja Weber ouvre Datencenter > Stammdaten et saisit 15,00 €/h » —
        et c'est sa signature d'échec.

        CE N'EST PAS UNE DECISION SUR QUI REGLE LES TAUX : celle-là reste
        entière et posée à Proprietaire (S08.fix.json, `offen`). C'est la fuite
        d'une VUE que le profil n'a pas — même règle que `go()`, qui refuse
        une vue hors du profil.

        LA CONDITION EST ECRITE COMME `go()`, PAS COMME LA SERRURE. C'est le
        MÊME test au caractère près (`darfLohnsaetze` n'est rien d'autre que
        `ansichtenVon(drole).includes("loehne")`, lib/lohnsaetze.js l.128) et
        la même autorité (roles.js) ; mais l'étalon n°155 veut que la porte
        du RESEAU reste la vraie serrure et que le client ne l'imite pas —
        le banc `agenten-rollen-lohnsaetze-am-netz` ③ le mesure. Ce garde-ci
        ne protège donc RIEN : il empêche seulement l'écran de PROMETTRE une
        écriture qui n'aura pas lieu. Le jour où la Verwaltung reçoit
        `loehne`, cette ligne s'ouvre d'elle-même : rien à défaire ici.

        Le refus est NOMME, jamais un trou : la phrase est celle que `go()`
        emploie déjà (aucune chaîne neuve), suivie du profil courant.
        ============================================================ */}{ansichtenVon(drole).includes("loehne")&&<div className="hint" role="note" data-testid="stamm-saetze-nur-lesen" style={{marginTop:10}}>🔒 {tt("Nur lesen — Stundensätze werden unter „Stundenlöhne“ geändert, mit „gültig ab“.")}{onZiel&&<button type="button" className="btn-ghost sm" style={{marginLeft:8}} data-testid="stamm-saetze-zum-editor" onClick={()=>onZiel({view:"loehne"})}>{tt("Zu den Stundenlöhnen")}</button>}</div>}{ansichtenVon(drole).includes("loehne")&&<StammFaulBlock hoehe={1}><StundensatzAbweichungen sd={sd}/></StammFaulBlock>}<fieldset disabled className="nur-lesen" data-testid="stamm-saetze-feld">
    {ansichtenVon(drole).includes("loehne")
      ? <LohnSaetze data={data} setStammdaten={setStammdaten}/>
      : <div className="hint" style={{marginTop:10}}>💶 {tt("Diese Ansicht ist für dein Profil nicht freigegeben")} ({tt(DROLE_LABEL[drole]||drole)}). {werHatRecht("ansicht.loehne")}</div>}</fieldset>
    <Sec n="🦺" t="PSA & SICHERHEIT JE FUNKTION"
      sub="Eine Angabe pro Zeile. Links: Kleidung & Ausrüstung (PSA) · Rechts: Sicherheits-Hinweise. Leer lassen = Standardliste. Erscheint beim Mitarbeiter im Plan, in der Nächste-Schicht-Karte und im Kalender-Wecker — je nach Funktion.">
      {FUNKTIONEN.map(f=>{const c=(sd.psa||{})[f]||{};
        const set=(key,txt)=>setStammdaten({...sd,psa:{...(sd.psa||{}),[f]:{...c,[key]:txt.split("\n").map(x=>x.trim()).filter(Boolean)}}});
        // n°352 — la liste PSA se rendait EN ALLEMAND sous ro (mesure du
        // 22.08, file v6 l.252) : le placeholder concatene les CONSTANTES
        // sans tt(), alors que le dictionnaire porte leurs six traductions.
        // Racine differente du n°337 : la valeur est juste, le site ne la
        // demandait pas. La defaultValue reste NUE : c'est la SAISIE de
        // l'utilisateur, pas une constante. Balayage de famille du 27.08 :
        // seuls ces deux sites concatenent des constantes sans tt (les
        // en-tetes FUNKTIONEN sont des Fachbegriffe, l'export DATEV est
        // allemand par contrat).
        return(<div key={f} className="psa-row"><div className="psa-fn">{f}{isSakraFn(f)?" ⭐":""}</div>
          <textarea className="inp ta" rows={3} disabled={!stammDarf} placeholder={(PSA[f]||PSA_BASE).map(tt).join("\n")}
            defaultValue={(c.k||[]).join("\n")} onBlur={e=>set("k",e.target.value)}/>
          <textarea className="inp ta" rows={3} disabled={!stammDarf} placeholder={(SAFE[f]||SAFE_BASE).slice(0,4).map(tt).join("\n")}
            defaultValue={(c.s||[]).join("\n")} onBlur={e=>set("s",e.target.value)}/>
        </div>);})}
    </Sec>
  </div>);
}
