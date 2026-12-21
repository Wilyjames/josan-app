import { clean, gleicherName, namensSchluessel, isX, splitUhrzeit, parseHM, slug } from "./format.js"; import { abwesenheitInKraft } from "../modules/abwesenheit/regeln.js";
import { revDate, dayDate, isoDay, berlinTag, berlinTagPlus, tagStart } from "./dates.js"; import { zellEintrag, zellnameFicheAn, mitFicheEintrag } from "../modules/bestaetigung/zellnameFiche.js";
import { netMinutes, statusWirkung, maByName, isSakraFn } from "./lohn.js";
import { psaFor, safeFor } from "./psa.js";
// F1 (28.09.2026) : l'identité d'une Schicht, et update 15 : les Box d'un ATWS.
// Les deux règles vivent hors d'ici parce qu'elles sont lues ailleurs (le
// repository des tables P1, l'import Excel) ; deux copies auraient divergé au
// premier champ ajouté — c'est le motif exact de `leererTag` plus bas.
import { neueSid, sidFuer } from "./schichtId.js"; import { schalterAn as schalterKarteAn } from "./schalterKarte.js"; var SCHICHTEN_VON_QUELLE; export function schichtenVonQuelleSetzen(f){SCHICHTEN_VON_QUELLE=typeof f==="function"?f:null;}   /* AUDIT A1 : l'ICS lit la personne par son maId — SOURCE injectée par lib/homonymRestMaId.js (`naechsteSchichtenVon`, clé ma:homonym_rest_maid_1121) ; woche.js n'importe ni elle ni backendFlag (graphe inchangé, comme bestaetigtEinRichter) ; sans source ou sans maId : nextShifts par le nom */ const schichtenFuerIcs=(data,name,opt)=>(opt&&opt.maId&&typeof SCHICHTEN_VON_QUELLE==="function"?SCHICHTEN_VON_QUELLE(data,name,opt.maId,new Date(0),true):nextShifts(data,name,new Date(0),true));   // M8 n°753 (ics:alt_uid_bereinigung_1122)
import { istAtws, boxenZahl } from "./atws.js";
import { markenNormalisieren, tagGeplant, tagZaehltAlsBaustellentag, tagMitPersonenSichtbarAn, tagNurMitPersonen } from "./tagMarken.js";
// 07.10.2026 · Wortlaut 410 ① : la date du dernier changement de la Schicht.
import { wochenEintrag, a22LesenAn, wochenEintragFusion } from "./wochenEintrag.js"; import { standNormalisieren } from "./schichtStand.js"; import { kopieNormalisieren } from "./planKopieForm.js";
import { sollNormalisieren } from "./sollBesetzung.js"; import { weekEinsaetzeGemerkt } from "./weekEinsaetzeCache.js"; import { abgeleiteteLnIndex, abgeleiteterLn } from "./dokument/abgeleitet.js";
// La ligne et la Spur : la règle de lecture vit ici, sans dépendance (schichtSpuren.js importe woche.js).
const zeileVon=(x)=>{const c=clean(x);return /^[A-Za-z0-9_-]{4,40}$/.test(c)?c:"";};
const spurVon=(x)=>{const c=clean(x).toUpperCase();return ["F","T","S","N"].includes(c)?c:"";};
// S1 (29.09.2026, clause 231) : le modele documentaire de la Schicht. Il est
// CITE et non recopie — c'est tout l'interet de l'avoir pose dans `lib/`. Le
// Zusatz d'ici et celui de `modules/einsatzsteuerung/zusatz.js` appellent la
// MEME `lnwTagNormalisieren`, et `nachweisNormalisieren` est la porte unique du
// niveau Kasten (cle `n` du bloc compact).
import { nachweisNormalisieren, lnwTagNormalisieren, buchstabeVon } from "./nachweis.js";
// 30.09.2026 · Wortlaut 254 — LA MARQUE « EIGENTUM DER MASSNAHME » DU KASTEN.
// Meme doctrine que `nachweisNormalisieren` : la regle vit ailleurs (la fenetre
// voisine l'a posee dans `modules/einsatzsteuerung/zusatz.js`, et `checkliste.js`
// la lit deja de la), elle est CITEE et jamais recopiee. Deux normalisations du
// meme champ auraient diverge au premier mot ajoute — c'est l'histoire que ce
// fichier raconte lui-meme a propos du Zusatz. `zusatz.js` n'importe rien de
// `woche.js` (son en-tete le promet) : aucun cycle.
import { kastenEigentumNormalisieren } from "../modules/einsatzsteuerung/zusatz.js"; import { einsatzWeltGeaendert } from "./einsatzWelt.js";
export { neueSid, sidFuer, abgeleiteteSid, istAbgeleiteteSid, schichtSchluessel, schluesselTeile,
  schichtVonSchluessel, schluesselVonSchicht, sidIndex, blockMitNeuenSids, wocheMitNeuenSids } from "./schichtId.js";
export { istAtws, boxenZahl, matNormalisieren, matAnzeige, ATWS_ID_PRAEFIX, ATWS_KATEGORIE } from "./atws.js";
export { tagGeplant, markenVon, markenNormalisieren, markeSetzen } from "./tagMarken.js";

// ---------- Durchführung : le constat de l'Einsatzplaner APRÈS la Schicht ----------
// Wortlaut 24.07 : « le einsatzplaner doit pouvoir dire signifier a la fin si le
// mitarbeiter a fait le schicht ou pas ». Une Schicht constatée NON effectuée ne
// doit ni être payée, ni compter en statistique, ni porter de carburant.
// Le constat vit dans un sidecar KV (state:durchfuehrung) chargé par l'app ; on
// l'enregistre ici, à la source de TOUTES les listes d'Einsätze, pour que Lohn,
// Statistik, Rentabilität et Kraftstoff l'appliquent sans exception — même
// procédé que setPausenregel() pour la règle de pause.
let DURCHFUEHRUNG={};let DURCHFUEHRUNG_GELADEN=false; // D2 (26.10) : la porte « constat obligatoire » ne s'arme qu'une fois l'état posé — comme le Bestätigungs-Tor, le banc choisit son monde
export function setDurchfuehrung(state){DURCHFUEHRUNG=state&&typeof state==="object"?state:{};DURCHFUEHRUNG_GELADEN=true;einsatzWeltGeaendert("durchfuehrung",DURCHFUEHRUNG);einsatzWeltGeaendert("durchfuehrung:geladen",true);}
export function durchfuehrungStatus(weekTag,name,block,tag,pi){
  // n°323 : la clé est POSÉE par `dwKey` (durchfuehrung/logic.js) et DEMANDÉE
  // ici. Deux fabricants d'une même clé finissent toujours par diverger — le
  // piège exact du n°319. Une seule autorité des deux côtés.
  const w=DURCHFUEHRUNG[`${weekTag}_${namensSchluessel(name)}`];
  const e=w&&w.schichten&&w.schichten[`b${block}:t${tag}:p${pi}`];
  return (e&&e.st)||"offen";}
// 29.09.2026 · Z3 — EXPORTÉE, et c'est tout ce qui change ici. Le Zeitbefund
// doit pouvoir dire la MÊME Wirkung que cette ligne quand son constat vaut
// `nicht_durchgefuehrt`. La recopier là-bas en aurait fait une seconde
// autorité : le jour où `label` change ici, la paie et l'écran auraient nommé
// le même fait de deux façons (doctrine S-072, et le n°323 l'a déjà payé).
export const NICHT_DURCHGEFUEHRT={zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:false,label:"Nicht durchgeführt"};

// ---------- Bestätigungs-Tor (cahier §2 25.07 : « Un Mitarbeiter ne doit être
// pris en compte que s'il a confirmé sa Schicht ») ----------
// Une Schicht NON CONFIRMÉE ne produit RIEN : ni heure, ni ligne de paie, ni
// LN, ni droit à une Tank-Anfrage. La porte vit ici, à la source de toutes les
// listes d'Einsätze — même procédé que la Durchführung ci-dessus.
//
// Le STICHTAG protège le passé : des mois de planification ont été payés sans
// ce régime ; les re-juger effacerait rétroactivement des salaires versés.
// Avant le Stichtag, l'ancien monde ; à partir de lui, rien sans confirmation.
export const BESTAETIGUNG_PFLICHT_AB="2026-08-04";
let TOR=null; // null = porte débranchée (le test unitaire choisit son monde)
/** Branche la porte : {conf, conf2, ab}. Fusionne avec l'état connu (on peut
 *  ne rafraîchir que conf OU conf2) ; `null` débranche. */
/** Hotfix Plan senden (07.11) : la porte telle qu'elle est branchée (lecture seule). */
export const bestaetigungsTorLesen=()=>TOR;
export function setBestaetigungsTor(t){TOR=t?{...(TOR||{}),...t}:null;einsatzWeltGeaendert("tor",!!TOR);einsatzWeltGeaendert("tor:conf",TOR&&TOR.conf);einsatzWeltGeaendert("tor:conf2",TOR&&TOR.conf2);einsatzWeltGeaendert("tor:ab",TOR&&TOR.ab);}
// §3.4 : l'empreinte porte la FONCTION. Elle est nommée dans la phrase du
// concept (« date/heure/Baustelle/fonction/durée/départ ») et elle manquait :
// passer un Mitarbeiter de Sicherungsposten à Bahnübergangsposten changeait
// son travail, sa PSA et sa responsabilité — sans lui redemander un mot.
export function schnappschuss(e,monday){const dd=monday?dayDate(monday,e.tag):null;
  return{d:dd?isoDay(dd):"",u:e.uhrzeit||"",b:e.baustelle||"",t:e.tp||"",f:e.funktion||""};}
// F-PLAN-12 · les cinq champs étaient collés par un « | » BRUT. Une Baustelle
// qui en porte un (« Strecke 6340 | km 12 ») décalait tout : la fonction se
// comparait au Treffpunkt, et changer un homme de Sicherungsposten à
// Bahnübergangsposten ne se voyait plus — sa confirmation restait acquise.
// Le séparateur s'échappe donc, lui et la contre-oblique qui l'échappe.
// Une empreinte dont aucun champ ne porte « | » ni « \ » s'écrit EXACTEMENT
// comme avant : tout le parc déjà enregistré reste lisible tel quel.
const fpEsc=(v)=>String(v??"").replace(/\\/g,"\\\\").replace(/\|/g,"\\|");
/** Les champs d'une empreinte, « \| » et « \\ » rendus à leur caractère. */
const fpTeile=(v)=>{const s=String(v??"");const out=[];let cur="";
  for(let i=0;i<s.length;i++){const c=s[i];
    if(c==="\\"&&i+1<s.length){cur+=s[++i];continue;}
    if(c==="|"){out.push(cur);cur="";continue;}
    cur+=c;}
  out.push(cur);return out;};
/** Une empreinte ÉCRITE AVANT l'échappement, dont un champ portait « | », se
 *  relit en ancrant les positions sûres — date et heure par le début, fonction
 *  et Treffpunkt par la fin — et en rendant le reste à la Baustelle. La
 *  confirmation déjà donnée reste ainsi reconnue : on ne redemande pas un mot
 *  à un homme parce que le format a changé sous lui. */
const fpAltAnkern=(t)=>{if(t.length<=5)return t;const r=t.slice(2),f=r.pop(),tp=r.pop();return[t[0],t[1],r.join("|"),tp,f];};
export const fingerprint=(snap)=>snap?[snap.d,snap.u,snap.b,snap.t,snap.f||""].map(fpEsc).join("|"):"";

// ---------- §3.4 : ce qui change VRAIMENT une Schicht ----------
// « Une correction administrative sans impact n'annule pas la confirmation. »
// Les deux moitiés de la phrase comptent autant : redemander une confirmation
// pour un espace en trop dans « 07:00 - 15:00 » apprend au Mitarbeiter à
// cliquer sans lire — et le jour où l'horaire change vraiment, il clique
// sans lire.
/** Une heure se lit pareil écrite « 7:00-15:00 », « 07:00 - 15:00 » ou
 *  « 07.00–15.00 ». Ce n'est pas un changement de Schicht. */
export function normZeit(v){return String(v??"").replace(/\s+/g,"").replace(/[.]/g,":")
  .replace(/[–—]/g,"-").replace(/\b(\d):/g,"0$1:").toLowerCase();}
/** Un lieu ne change pas parce qu'on corrige une majuscule ou un double
 *  espace. Il change quand c'est un AUTRE lieu. */
export function normOrt(v){return clean(v).replace(/\s+/g," ").toLowerCase();}
export function normFeld(feld,wert){
  if(feld==="u")return normZeit(wert);
  if(feld==="f")return funktionsSchluessel(wert);if(feld==="b"||feld==="t")return normOrt(wert);
  return clean(wert).toLowerCase();}
/** Deux empreintes désignent-elles la MÊME Schicht ? La comparaison passe des
 *  deux côtés par la normalisation — les empreintes déjà enregistrées restent
 *  valables, on n'invalide pas tout le parc en déployant.
 *  Les empreintes à QUATRE champs (écrites avant que la fonction n'y entre)
 *  se comparent sans la fonction : ce qui n'a jamais été enregistré ne peut
 *  pas avoir changé. */
export function gleicherFingerprint(a,b){
  const A=fpAltAnkern(fpTeile(a)),B=fpAltAnkern(fpTeile(b));
  const gleich=(i,feld)=>normFeld(feld,A[i])===normFeld(feld,B[i]);
  if(!(gleich(0,"d")&&gleich(2,"b")&&gleich(3,"t")))return false; // 22.10.2026, ordre de Proprietaire (15 h 12, famille clause 553) : l'Uhrzeit (champ u, index 1) ne périme plus une confirmation — l'empreinte stockée la garde, la comparaison l'ignore.
  if(A.length<5||B.length<5)return true; // fonction inconnue d'un côté
  return gleich(4,"f");}
const NICHT_BESTAETIGT={zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:false,label:"Nicht bestätigt"};
// Test final 09.08 · S-071 — LE PASSÉ PROTÉGÉ SE DÉCIDE ICI, UNE SEULE FOIS.
// Le module Lohn portait une SECONDE porte de confirmation (`zaehltMit`,
// option « nur bestätigt ») qui exigeait un enregistrement `bestaetigt` SANS
// connaître le Stichtag. Résultat mesuré en production : le même mois d'août
// valait 44:00 h / 412,07 € à l'écran « Lohn-Monat » et 29:00 h / 277,07 € à
// l'écran « Lohn (automatisch) » — et chacun exporte son propre DATEV. Une
// Schicht d'avant le Stichtag, jamais confirmée parce que la confirmation
// n'existait pas encore, disparaissait de la paie automatique.
// La protection se lit désormais SUR l'Einsatz ; personne ne la re-juge.
export const BESTAETIGT_EIN_RICHTER_SCHALTER="lohn:bestaetigt_ein_richter"; var BESTAETIGT_EIN_RICHTER, BESTAETIGT_EIN_RICHTER_QUELLE; export function bestaetigtEinRichter(){if(BESTAETIGT_EIN_RICHTER!==undefined)return BESTAETIGT_EIN_RICHTER;try{return typeof BESTAETIGT_EIN_RICHTER_QUELLE==="function"&&BESTAETIGT_EIN_RICHTER_QUELLE(BESTAETIGT_EIN_RICHTER_SCHALTER)===true;}catch{return false;}} export function bestaetigtEinRichterQuelleSetzen(f){BESTAETIGT_EIN_RICHTER_QUELLE=f;} export function bestaetigtEinRichterSetzen(an){BESTAETIGT_EIN_RICHTER=an==null?undefined:!!an;}   /* M1.ba-11 É1 (train 34) : interrupteur AUS lu À CHAQUE jugement par une SOURCE injectée (schalterAn de data/backendFlag.js, branchée par le module lohn) — woche.js n'importe pas backendFlag : son graphe, et donc la carte echtzeit, ne bougent pas ; sans source : AUS */ export function istBestandGeschuetzt(monday,e){
  if(!TOR)return false;
  const dd=monday?dayDate(monday,e.tag):null;
  return !!dd&&isoDay(dd)<(TOR.ab||BESTAETIGUNG_PFLICHT_AB);}
function torBestaetigt(weekTag,e,monday,tagPflichtig){   // l-woche 3 : `tagPflichtig===true` = l'appelant (weekEinsaetze) a déjà jugé la date du jour — on ne la relit pas pour chaque personne
  if(!TOR)return true;
  if(tagPflichtig!==true){const dd=monday?dayDate(monday,e.tag):null;
    if(!dd||isoDay(dd)<(TOR.ab||BESTAETIGUNG_PFLICHT_AB))return true;} // Bestand geschützt
  // n°323 : la porte de la paie lit `conf`/`conf2` sous la MÊME clé que
  // `wKey` (bestaetigung/logic.js) les écrit. Ici `e.name` arrive déjà `clean`
  // de `weekEinsaetze`, donc rien ne change aujourd'hui — mais la clé cesse
  // d'avoir deux fabricants, et c'est la porte qui décide si une Schicht
  // produit de l'argent.
  // HF 19.11 (homonym-lesen) : sous A22 (ma:homonym_kein_namensrueckfall), l'entrée neuve vit sous
  // « <tag>_<maId> » — la porte la lit maId d'abord (lib/wochenEintrag.js). AUS : la clé par le nom, seule.
  const a22=a22LesenAn();
  const wk=a22?mitFicheEintrag(wochenEintragFusion(TOR.conf2||{},weekTag,e.name,e.maId,true),TOR.conf2||{},weekTag,e.name,e.maId):zellnameFicheAn()?zellEintrag(TOR.conf2||{},weekTag,e.name,e.maId):(TOR.conf2||{})[`${weekTag}_${namensSchluessel(e.name)}`]; // CONF2-2 (21.11) : AUS = la clé d'aujourd'hui ; AN : + l'entrée sous la fiche (bestaetigung:zellname_fiche_1121) · HF 19.11 (A22 AN) : maId d'abord, avant CONF2-2
  const proSchicht=(wk&&wk.schichten)||{};
  const per=proSchicht[`b${e.block}:t${e.tag}:p${e.pi}`]||proSchicht[`b${e.block}:t${e.tag}`]||null;
  const legacyVal=a22?wochenEintrag(TOR.conf||{},weekTag,e.name,e.maId,true):(TOR.conf||{})[`${weekTag}_${namensSchluessel(e.name)}`];
  const legacyTs=typeof legacyVal==="string"&&legacyVal?legacyVal.split("|")[0]:"";
  let E=per;
  // Cahier §2 : « Une ancienne confirmation ne doit jamais confirmer
  // automatiquement les futures planifications. » Une entrée v1 « semaine
  // entière » ne couvre donc JAMAIS une Schicht absente d'une entrée
  // tri-état existante — celle-là a été ajoutée APRÈS, elle repart à zéro.
  if(!E&&legacyTs&&!Object.keys(proSchicht).length)E={st:"bestaetigt",ts:legacyTs,v:null,snap:null};
  // Test final 09.08 · S-005 — MÊME CAUSE QUE DANS `statusFuer`, DEUXIÈME
  // ENDROIT, ET CELUI-CI GOUVERNE L'ARGENT. La projection v1 est écrite APRÈS
  // l'entrée tri-état qu'elle projette, donc toujours plus récente, et elle ne
  // porte aucune empreinte. En la laissant gagner, la PORTE laissait passer une
  // Schicht DÉPLACÉE comme si elle avait été confirmée : heures comptées, paie,
  // statistique, LN et Tank-Anfrage suivaient. Corriger l'affichage sans
  // corriger la porte n'aurait fait que rendre le désaccord invisible.
  // Quand les deux sources disent la MÊME chose, on garde l'empreinte de celle
  // qui en a une ; quand elles divergent, le v1 l'emporte comme avant.
  else if(E&&legacyTs&&String(legacyTs)>String(E.ts||""))
    E=E.st==="bestaetigt"&&E.v!=null?{...E,ts:legacyTs}:{st:"bestaetigt",ts:legacyTs,v:null,snap:null};
  if(!E||E.st!=="bestaetigt")return false;
  // Règle verte : bestätigt ne vaut qu'à la VERSION confirmée du Schicht.
  // La comparaison passe par gleicherFingerprint : un espace en trop ne
  // coupe pas la paie d'un Mitarbeiter qui a bel et bien confirmé.
  if(E.v!=null&&E.snap&&!gleicherFingerprint(fingerprint(schnappschuss(e,monday)),E.v))return false; if(E.aktuelleVersion!=null&&E.v!=null&&!gleicherFingerprint(E.v,E.aktuelleVersion)&&bestaetigtEinRichter())return false;   // M1.ba-11 DÉFAUT 1 · É1 (12.11, train 34) : même règle que bestaetigung/logic.js#statusFuer (l.214), derrière AUS lohn:bestaetigt_ein_richter ; aucun producteur d'aktuelleVersion aujourd'hui
  return true;
}

/** n°110 — l'état de confirmation **positivement constaté** d'un Einsatz, pour
 *  les écrans qui font DÉCIDER quelqu'un.
 *
 *  `true`  le Mitarbeiter a confirmé CETTE version de la Schicht ;
 *  `false` la confirmation est due et n'est pas venue ;
 *  `null`  la question ne se pose pas — pas de porte configurée, jour
 *          antérieur à l'obligation (Bestand geschützt), Schicht stornierte
 *          ou Ausfall payé (leur poids ne vient pas d'un engagement).
 *
 *  Le `null` est le cœur de cette fonction : sans lui on afficherait
 *  « bestätigt » sur des Schichten que personne n'a jamais eu à confirmer. */
export function bestaetigungsStand(e){
  if(!TOR||!e||!e.monday)return null;
  const dd=dayDate(e.monday,e.tag);
  if(!dd||isoDay(dd)<(TOR.ab||BESTAETIGUNG_PFLICHT_AB))return null;
  // `zusagePflicht` vient de la porte elle-même (weekEinsaetze) : storniert,
  // Ausfall payé et « nicht durchgeführt » n'attendent aucune promesse. On ne
  // le recalcule pas — un deuxième calcul de la même règle est la faute que ce
  // journal traque depuis le n°97.
  if(!e.zusagePflicht)return null;
  return torBestaetigt(e.weekTag||"",e,e.monday);
}

// Wortlaut 25.07 : « toutes les fonctions doivent avoir les numéro comme dans
// ce pdf ». La liste vit désormais dans lib/funktionen.js, avec son catalogue
// officiel (code + kürzel) et la reconnaissance des anciennes orthographes —
// deux fonctions n'avaient aucun code, et c'est le code qui portera le
// Funktionszusatz du calcul de paie.
// 14.09.2026 : l'écran des Stammdaten règle le catalogue ; il passe par ici,
// comme tout ce que `legacy/App.jsx` lit du domaine « semaine ».
export { FUNKTIONEN, FUNKTIONS_KATALOG, EINGEBAUTE_CODES,
  eigeneFunktionPruefen, eigeneFunktionen, setEigeneFunktionen,
  funktionAnzeige, funktionenTeilen, funktionKurz, funktionsLabel, funktionsCode, funktionsKuerzel,
  DOPPELFUNKTIONEN_STANDARD, doppelfunktionenVon, doppelfunktionOptionen, normDoppelfunktionen } from "./funktionen.js";
import { normFunktion, volleSchichtInfo, funktionsSchluessel } from "./funktionen.js";
export const STATUS=["","Erfolgreich","Ausfallschicht bezahlt","Ausfallschicht unbezahlt","Storniert","Problem"];
// ------------------------------------------------------------
//  Libellé court d'un statut, pour les pastilles du Wochenplan.
//  La clé est LE STATUT LUI-MÊME, jamais une classe de couleur.
//
//  Défaut mesuré au navigateur le 06.08 : le Wochenplan tenait sa propre table
//  indexée sur la CLASSE CSS ({g,b,a,r,x}) et affichait donc des mots qui ne
//  sont pas des statuts — « Geplant », « Offen », « Kritisch ». Pire, Storniert
//  tombait sur la classe "x", libellée « Offen » : un chantier ANNULÉ
//  s'affichait « Offen », impossible à distinguer d'un chantier sans statut.
//  Constaté sur Homburg (Saar), annulé dans les données de démo depuis
//  toujours. C'est le trou exact du n°116 (« storniert = storniert partout »),
//  et la question de Proprietaire : « je ne sais pas d'où sort le statut geplant ? ».
//
//  La table vit désormais À CÔTÉ du catalogue : les deux ne peuvent plus
//  diverger. Un statut vide n'a PAS de libellé — on n'affiche alors aucune
//  pastille, parce qu'il n'y a rien à dire.
// ------------------------------------------------------------
export const STATUS_LABEL={
  "Erfolgreich":"Erfolg",
  "Problem":"Problem",
  "Storniert":"Storniert",
  "Ausfallschicht bezahlt":"Ausfall · bezahlt",
  "Ausfallschicht unbezahlt":"Ausfall · unbezahlt",
  "Ausfallschicht":"Ausfall · offen",   // legacy : décision encore ouverte
};
export const statusLabel=(s)=>STATUS_LABEL[String(s==null?"":s).trim()]||"";
// Cahier §8 (Bloc 4.1) : « les statuts qui ne disparaissent pas avant
// clarification » — unterwegs, nicht geliefert, abgelehnt, teilweise,
// fehlgeschlagen, storniert rejoignent la liste ; un statut posé reste posé
// jusqu'à ce qu'un humain tranche.
// Bloc 18 (mission 48) : le catalogue porte AU MINIMUM les quatorze statuts
// de la mission — les anciens libellés restent (aucun historique ne casse),
// les manquants sont AJOUTÉS : reserviert, zugewiesen, auf Baustelle
// angekommen, vollständig/teilweise angenommen, Rückgabe ausstehend,
// zurück im Lager, umgebucht, Ausgabe fehlgeschlagen.
export const MAT_STATUS=["","Ausgabe geplant","Ausgabe in Prüfung","Rückgabe in Prüfung","Rückgabe abgelehnt","auf Baustelle","bei Mitarbeiter","im Lager","in Rückgabe","nicht im Bestand","defekt","unterwegs","nicht geliefert","abgelehnt","teilweise erhalten","fehlgeschlagen","storniert",
  "reserviert","zugewiesen","auf Baustelle angekommen","vollständig angenommen","teilweise angenommen","Rückgabe ausstehend","zurück im Lager","umgebucht","Ausgabe fehlgeschlagen",
  // Bloc 22 : les statuts du cycle d'échec/annulation.
  "ausstehend","teilweise geliefert"];
// ============================================================
//  UPDATE 2 · 29.09.2026 — LE ZUSATZ D'UNE CELLULE DE JOUR (`z`).
//
//  Concept section 3 phase B, clause 219 : la saisie distingue six familles,
//  et « chacune a sa place dans le modele ». Jusqu'ici la cellule de jour n'en
//  portait que deux — `tp` (Treffpunkt) et `ap` (Ansprechpartner), un seul
//  texte chacune. Le releve D1 l'a mesure : 82 cellules du classeur de la
//  Dispo n'ont AUCUN champ ou aller, et 22 avertissements tombent dans un
//  `kritisch` que rien n'alimente.
//
//  `z` est donc un objet FACULTATIF pose sur `block.days[d]`, et porte au
//  format compact a l'INDEX 14 seulement quand il n'est pas vide — meme
//  doctrine que `maId` (index 4-5), `zweitfunktion` (index 6), `sid`
//  (index 13) et `boxen` du materiel (index 9) : une semaine qui n'en a pas
//  garde exactement le volume qu'elle avait tant que personne ne la reecrit.
//
//  TROIS REGLES QUI NE SE NEGOCIENT PAS (concept, update 2) :
//    · une valeur importee garde son texte d'origine dans `roh` ;
//    · une detection par mots-cles pose `klassifizierung: "vorgeschlagen"` —
//      elle ne transforme jamais un avertissement en Treffpunkt, en propriete
//      ni en fait confirme ;
//    · `einweisung.status` ne se pose JAMAIS a partir d'une note importee,
//      seulement par un geste humain.
//
//  UNE VALEUR HORS CATALOGUE EST EFFACEE, JAMAIS REMPLACEE PAR UN DEFAUT.
//  C'est la lecon du n°450 (« un inconnu montre comme un fait ») et de
//  `dokumenttyp-kategorie-defaut` : un `status` inconnu rabattu sur `zu_tun`
//  affirmerait qu'une Einweisung reste a faire alors que personne ne le sait.
//  Le champ reste ABSENT — absent se lit « a renseigner ».
// ============================================================
export const ZUSATZ_KONTAKT_ARTEN = Object.freeze(
  ["ansprechpartner", "einweisung_sas", "einweisung_flapo", "einweisung_sonstige"]);
export const ZUSATZ_KATEGORIEN = Object.freeze(
  ["sicherheit", "dokumente", "material", "organisation", "sonstiges"]);
export const ZUSATZ_GELTUNG = Object.freeze(["schicht", "baustelle"]);
export const ZUSATZ_QUELLEN = Object.freeze(["import", "hand"]);
export const ZUSATZ_EIGENTUM = Object.freeze(["josan", "fremd", "unbekannt"]);
export const ZUSATZ_EINWEISUNG_STATUS = Object.freeze(
  ["zu_tun", "geplant", "erfolgt", "unterschrift_ausstehend", "nachweis_erhalten"]);
export const ZUSATZ_KLASSIFIZIERUNG = Object.freeze(["vorgeschlagen", "bestaetigt"]);

// `roh` garde le texte EXACT de la cellule d'origine : ni `clean()` ni trim.
// D1 l'a mesure au caractere pres — « ACHTUNG  MAßNAHME IST NICHT VON JOSAN »
// fait 38 caracteres, deux espaces apres ACHTUNG et une espace finale
// comprises. Les normaliser rendrait la preuve irretrouvable dans le classeur.
const zRoh = (v) => (v == null ? "" : String(v));
// Une valeur hors catalogue s'efface (voir l'en-tete) : pas de repli.
const zAus = (katalog, v) => { const s = String(v == null ? "" : v).trim(); return katalog.includes(s) ? s : ""; };
const zBool = (v) => (typeof v === "boolean" ? v : null);
/** Pose `champ` sur `o` seulement si `wert` n'est pas vide. */
const zSetzen = (o, feld, wert) => { if (wert !== "" && wert != null) o[feld] = wert; };

function kontaktNormalisieren(k) {
  if (!k || typeof k !== "object") return null;
  const o = {};
  zSetzen(o, "art", zAus(ZUSATZ_KONTAKT_ARTEN, k.art));
  for (const f of ["name", "tel", "ort", "zeit"]) zSetzen(o, f, clean(k[f]));
  zSetzen(o, "geltung", zAus(ZUSATZ_GELTUNG, k.geltung));
  zSetzen(o, "quelle", zAus(ZUSATZ_QUELLEN, k.quelle));
  zSetzen(o, "roh", zRoh(k.roh));
  // Un contact sans rien d'autre que sa source ne dit rien : on ne garde pas
  // une coquille qui ferait croire a l'ecran qu'un contact existe.
  return (o.name || o.tel || o.ort || o.roh) ? o : null;
}
function hinweisNormalisieren(h) {
  if (!h || typeof h !== "object") return null;
  const o = {};
  zSetzen(o, "id", clean(h.id));
  zSetzen(o, "kategorie", zAus(ZUSATZ_KATEGORIEN, h.kategorie));
  const kr = zBool(h.kritisch); if (kr != null) o.kritisch = kr;
  zSetzen(o, "text", clean(h.text));
  for (const f of ["autor", "zeit"]) zSetzen(o, f, clean(h[f]));
  zSetzen(o, "geltung", zAus(ZUSATZ_GELTUNG, h.geltung));
  zSetzen(o, "quelle", zAus(ZUSATZ_QUELLEN, h.quelle));
  zSetzen(o, "roh", zRoh(h.roh));
  zSetzen(o, "klassifizierung", zAus(ZUSATZ_KLASSIFIZIERUNG, h.klassifizierung));
  return (o.text || o.roh) ? o : null;
}
function bemerkungNormalisieren(b) {
  if (!b || typeof b !== "object") return null;
  const o = {};
  zSetzen(o, "id", clean(b.id));
  zSetzen(o, "text", clean(b.text));
  for (const f of ["autor", "zeit"]) zSetzen(o, f, clean(b[f]));
  zSetzen(o, "kategorie", zAus(ZUSATZ_KATEGORIEN, b.kategorie));
  zSetzen(o, "geltung", zAus(ZUSATZ_GELTUNG, b.geltung));
  zSetzen(o, "quelle", zAus(ZUSATZ_QUELLEN, b.quelle));
  zSetzen(o, "roh", zRoh(b.roh));
  return (o.text || o.roh) ? o : null;
}
function eigentumNormalisieren(e) {
  if (!e || typeof e !== "object") return null;
  const o = {};
  for (const f of ["massnahme", "personal", "material", "leistung"])
    zSetzen(o, f, zAus(ZUSATZ_EIGENTUM, e[f]));
  zSetzen(o, "firma", clean(e.firma));
  zSetzen(o, "quelle", zAus(ZUSATZ_QUELLEN, e.quelle));
  zSetzen(o, "roh", zRoh(e.roh));
  return Object.keys(o).length ? o : null;
}
function einweisungNormalisieren(e) {
  if (!e || typeof e !== "object") return null;
  const o = {};
  const p = zBool(e.pflicht); if (p != null) o.pflicht = p;
  // Le status ne se pose que par un geste humain (concept, update 2) ; un
  // status hors catalogue s'efface au lieu de retomber sur « zu_tun ».
  zSetzen(o, "status", zAus(ZUSATZ_EINWEISUNG_STATUS, e.status));
  zSetzen(o, "quelle", zAus(ZUSATZ_QUELLEN, e.quelle));
  zSetzen(o, "zeit", clean(e.zeit));
  return Object.keys(o).length ? o : null;
}
/**
 *  Le Zusatz d'une cellule, NORMALISE — ou `null` quand il ne reste rien.
 *
 *  C'est la porte unique : `packWeek`, `unpackWeek`, l'export et l'import
 *  Excel de la maison, les tables P1 et l'adaptateur de la Dispo y passent
 *  tous. Deux normalisations separees auraient diverge au premier champ
 *  ajoute — c'est le motif exact de `leererTag` et de `matNormalisieren`.
 *  Fonction PURE : elle rend un objet neuf, l'entree n'est jamais touchee.
 */
export function zusatzNormalisieren(z) {
  if (!z || typeof z !== "object") return null;
  const out = {};
  const listen = [["kontakte", kontaktNormalisieren], ["hinweise", hinweisNormalisieren],
    ["bemerkungen", bemerkungNormalisieren]];
  for (const [feld, norm] of listen) {
    const l = (Array.isArray(z[feld]) ? z[feld] : []).map(norm).filter(Boolean);
    if (l.length) out[feld] = l;
  }
  const eig = eigentumNormalisieren(z.eigentum); if (eig) out.eigentum = eig;
  const ein = einweisungNormalisieren(z.einweisung); if (ein) out.einweisung = ein;
  // 29.09.2026 · Wortlaut 247 — la Betra de la Baustelle se saisit au Schicht-
  // Detail comme la SiPla. Un champ que cette porte ne nomme pas DISPARAÎT à
  // la première sauvegarde de la semaine (le banc f1-die-betra-steht-im-
  // schicht-detail fait l'aller-retour par packWeek et unpackWeek).
  zSetzen(out, "betra", clean(z.betra));
  for (const f of ["artDerArbeit", "sipla", "unterlagen"]) zSetzen(out, f, clean(z[f]));
  // S1 (29.09.2026, clause 231) — LE VOLET DOCUMENTAIRE DU JOUR, `z.lnw`.
  //
  // Il vit DANS `z` et pas a un index 15, et le motif est mesure : l'index 13
  // (`sid`) est pose par un `push`, qui ne connait pas son index mais la
  // longueur. Un troisieme etage sur ce meme equilibre se casserait en silence.
  // `z` traverse deja packWeek, unpackWeek, la ligne `Z` de l'export Excel et
  // les tables P1 d'un seul tenant : un champ pose ici herite de ce chemin.
  //
  // ET C EST LE POINT QUI SE CASSAIT SANS BRUIT : cette fonction JETTE ce
  // qu'elle ne connait pas. Un `lnw` pose par l'ecran et absent d'ici serait
  // parti au premier enregistrement, sans une erreur. La regle est CITEE
  // (`lib/nachweis.js`) et non recopiee, pour que la jumelle de `zusatz.js`
  // n'en donne jamais une autre lecture.
  const lnw = lnwTagNormalisieren(z.lnw); if (lnw) out.lnw = lnw;
  return Object.keys(out).length ? out : null;
}
/** Le Zusatz est-il vide (donc a effacer) ? */
export const zusatzLeer = (z) => zusatzNormalisieren(z) == null;
/**
 *  Les BADGES COURTS d'une cellule du Wochenplan : « le Wochenplan reste
 *  scannable » (concept, update 2). Fonction pure, sans un seul mot d'ecran —
 *  elle rend des COMPTES et des CODES, l'ecran les traduit. Une chaine
 *  traduite ici obligerait `lib/` a tirer `i18n.js`, dont le demarrage est
 *  mesure (banc « les 841 Ko ne partent plus au demarrage »).
 *
 *  `prioritaet` se lit ainsi : « kritisch » quand un avertissement critique
 *  est pose ; « wichtig » quand la mesure n'est pas de JOSAN, qu'une
 *  Einweisung due n'est pas faite ou qu'une classification attend une
 *  confirmation ; « normal » sinon.
 */
export function zusatzZusammenfassen(z) {
  const n = zusatzNormalisieren(z);
  const hinweise = (n && n.hinweise) || [], bemerkungen = (n && n.bemerkungen) || [];
  const kontakte = (n && n.kontakte) || [], einweisung = (n && n.einweisung) || null;
  const kritisch = hinweise.some((h) => h.kritisch === true);
  const fremd = !!(n && n.eigentum && n.eigentum.massnahme === "fremd");
  // Une Einweisung DUE et pas encore faite. `pflicht !== true` ne se lit pas
  // « pas d'obligation » : absent veut dire inconnu, et un inconnu ne declenche
  // aucun badge — il ne se montre pas non plus comme un fait (n°450).
  const einweisungOffen = !!(einweisung && einweisung.pflicht === true
    && einweisung.status !== "erfolgt" && einweisung.status !== "nachweis_erhalten");
  const zuKlaeren = hinweise.filter((h) => h.klassifizierung === "vorgeschlagen").length;
  return {
    leer: !n,
    notizen: hinweise.length + bemerkungen.length,
    hinweise: hinweise.length, bemerkungen: bemerkungen.length,
    kontakte: kontakte.length, kontakt: kontakte.length > 0,
    kritisch, fremd, alarm: kritisch || fremd, zuKlaeren,
    einweisung: (einweisung && einweisung.status) || "", einweisungOffen,
    prioritaet: kritisch ? "kritisch" : (fremd || einweisungOffen || zuKlaeren > 0) ? "wichtig" : "normal",
  };
}

// ---------- Wochen-Serialisierung ----------
// CORRECTION 08.08 (500 scenarios, famille 20 — suite) : le chemin de LECTURE
// a ete durci ; celui-ci est le chemin d'ENREGISTREMENT, et il ne l'etait pas.
// `w.blocks.map`, `b.days.map`, `b.pers.map`, `p.perDay.map` : un seul de ces
// champs manquant faisait echouer la sauvegarde de TOUTE la semaine — pas un
// ecran vide, du travail perdu. Le reste du fichier ecrit deja `(b.days||[])`
// partout (blockHatEinsatz, aktiveBaustellenNamen) : on aligne.
export function packWeek(w){return {tag:w&&w.tag,monday:revDate(w&&w.monday)?.toISOString()||null,
  blocks:((w&&w.blocks)||[]).filter(Boolean).map(b=>({a:b.addr||"",rn:b.rechnr||"",t:b.titles||Array(7).fill(""),
    // n°107 : indices 10-12 = Projekt-Nr · Share-ID (FWD) · SAP-Nr (FWD).
    // F1 (28.09.2026) : index 13 = `sid`, l'identifiant persistant de la
    // Schicht. Posé seulement quand il existe — une semaine stockée sans sid
    // garde exactement le volume qu'elle avait tant que personne ne la
    // réécrit. Même doctrine que maId (index 4-5) et zweitfunktion (index 6).
    // À la première écriture le pont de migration d'`unpackWeek` se FIGE ici,
    // et l'identité cesse d'être la position.
    // Update 2 (29.09.2026) : index 14 = `z`, le Zusatz de la cellule. Il
    // n'est ECRIT que lorsqu'il reste quelque chose apres normalisation — une
    // semaine sans Zusatz garde son volume exact. Quand `z` existe sans `sid`
    // (cellule batie a la main, hors `leererTag`), l'index 13 est COMPLETE a
    // vide pour que la position reste stable : meme doctrine que
    // `zweitfunktion`, qui complete 4-5 avant d'ecrire en 6.
    d:(b.days||[]).map(D=>{const a=[D?.uhrzeit,D?.kunde,D?.anr,D?.ln,D?.lo,D?.re,D?.status,D?.kritisch,D?.tp||"",D?.ap||"",D?.pnr||"",D?.shareId||"",D?.sap||""];
      const z=zusatzNormalisieren(D?.z);
      // 07.10.2026 (Wortlaut 374/375) : index 15 = `marken` (tagMarken.js),
      // posé seulement quand il en reste une ; les index 13 et 14 sont alors
      // complétés à vide pour que la position reste stable.
      const mk=markenNormalisieren(D?.marken);
      // 07.10.2026 (Wortlaut 410 ①) : index 16 = `stand`, `{ am, von }`, la
      // date du dernier changement de la Schicht (lib/planStand.js). Posé
      // seulement quand il existe ; les index 13 à 15 sont alors complétés à
      // vide, et une semaine ancienne garde exactement son volume.
      const st=standNormalisieren(D?.stand);
      // 07.11.2026 (hotfix Plan senden) : index 17 = `gesendet`, la copie de
      // ce que chaque homme a reçu pour CETTE Schicht (lib/planKopieForm.js).
      // Posée seulement quand il en reste une pour ce sid ; 13 à 16 sont alors
      // complétés (16 à `null` : aucune date inventée).
      const gs=kopieNormalisieren(D?.gesendet,D?.sid||"");
      if(D?.sid||z||mk||st||gs)a.push(D?.sid||"");
      if(z||mk||st||gs)a.push(z||"");
      if(mk||st||gs)a.push(mk||"");
      if(st||gs)a.push(st||null);
      if(gs)a.push(gs);return a;}),
    // U0.1 : indices 4-5 = maId (gemeldet) · abMaId (abgerechnet). Posés
    // seulement quand ils existent — une semaine sans identifiant garde
    // exactement le volume qu'elle avait, et une semaine ancienne se relit
    // sans rien perdre. Même doctrine que le materiel (index 5-8).
    p:(b.pers||[]).map(p=>((p&&p.perDay)||[]).map(x=>{const a=[x?.funktion,x?.gemeldet,x?.abgerechnet,x?.auto];
      if(x?.maId||x?.abMaId)a.push(x?.maId||"",x?.abMaId||"");
      // 17.09.2026 : index 6 = Zweitfunktion (une personne, deux fonctions le
      // même jour). Posé seulement quand il existe, les index 4-5 étant alors
      // complétés pour que la position reste stable — même doctrine que maId.
      if(x?.zweitfunktion){while(a.length<6)a.push("");a.push(x.zweitfunktion);}
      // S1 (29.09.2026, clause 231) : index 7 = `lnwBuchstabe`, la SURCHARGE de
      // la lettre du gabarit pour cette personne ce jour-là. Posé seulement
      // quand il existe, les index 4 à 6 étant alors complétés à vide pour que
      // la position reste stable — exactement la doctrine de `zweitfunktion`,
      // qui complète 4-5 avant d'écrire en 6.
      // Une lettre VIDE n'est pas écrite : absente, la personne retombe sur le
      // mapping du Kunde (C4), ce qui est le comportement normal. L'écrire à
      // vide figerait une surcharge que personne n'a demandée.
      {const lb=buchstabeVon(x?.lnwBuchstabe);
       if(lb){while(a.length<7)a.push("");a.push(lb);}}
      return a;})),
    m:(b.mat||[]).filter(Boolean).map(m=>{const a=[m.tag,m.name,m.menge,m.status,m.standort];
      // Update 15 (28.09.2026, clause 220) : index 9 = `boxen`, et SEULEMENT
      // pour un ATWS. La question se pose ici une fois, sous la règle du
      // domaine (`istAtws`), pour qu'un « 4 Box » posé par erreur sur un autre
      // article ne traverse aucun chemin d'écriture.
      const bx=istAtws(m)?boxenZahl(m.boxen):null;
      // n°109 : l'UNITÉ (index 8) — les index 5-7 sont posés dès qu'un
      // champ au-delà existe, pour que la position reste stable.
      //  16.10.2026, ordre de Proprietaire : index 10 = `regel` — « le einsatzleiter
      //  doit pouvoir dire que c'est le meme materiel qui laufen sur le reste
      //  du chantier ou pas ». SEUL « taeglich » s'ecrit : l'absence EST la
      //  regle du concept (Vorhaltung, le sejour), et une semaine ancienne
      //  garde exactement son volume. Meme doctrine que `boxen`.
      const rg=m.regel==="taeglich"?"taeglich":null;
      if(m.artikelId||m.empfaengerId||m.empfaenger||m.einheit||bx!=null||rg)a.push(m.artikelId||"",m.empfaengerId||"",m.empfaenger||"");
      if(m.einheit||bx!=null||rg)a.push(m.einheit||"");
      if(bx!=null||rg)a.push(bx!=null?bx:"");
      if(rg)a.push(rg);return a;}),
    // S1 (29.09.2026, clause 231) — LE NACHWEIS DU KASTEN, clé `n`.
    //
    // POURQUOI UNE CLÉ ET PAS UN INDEX. Le bloc compact est un OBJET
    // (`{a, rn, t, d, p, m}`), pas un tableau : il n'a aucune position à tenir,
    // donc aucun piège de `push`. La clé n'est POSÉE que lorsqu'il reste
    // quelque chose après normalisation — une semaine sans Nachweis garde
    // exactement le volume qu'elle avait, et une semaine ancienne se relit
    // sans rien perdre. Même invariant d'aller-retour que `sid`, `boxen` et `z`.
    ...(nachweisNormalisieren(b.nachweis)?{n:nachweisNormalisieren(b.nachweis)}:{}),
    // Wortlaut 254 — L'EIGENTUM DU KASTEN, clé `e`, à côté de `n`.
    //
    // Même invariant d'aller-retour que `n` : la clé n'est POSÉE que lorsqu'il
    // reste quelque chose après normalisation. Un Kasten sans marque garde
    // exactement le volume qu'il avait, et une semaine ancienne se relit sans
    // rien perdre ni rien gagner — surtout pas un « Josan » par habitude, que
    // personne n'a posé (« un inconnu ne se montre pas comme un fait », n°450).
    ...(kastenEigentumNormalisieren(b.eigentum)?{e:kastenEigentumNormalisieren(b.eigentum)}:{}),
    // 07.10.2026 · Wortlaut 374/375 — LA LIGNE ET LA SPUR DU KASTEN, clés `zl`
    // et `sp` (lib/schichtSpuren.js). Posées seulement quand elles existent :
    // un Kasten sans ligne ni Spur garde exactement le volume qu'il avait.
    ...(zeileVon(b.zeile)?{zl:zeileVon(b.zeile)}:{}),
    ...(spurVon(b.spur)?{sp:spurVon(b.spur)}:{}),
    // Concept §8.1 : la Sollbesetzung, clé `sl`, posée seulement si elle existe.
    ...(sollNormalisieren(b.soll)?{sl:sollNormalisieren(b.soll)}:{})})),
  // 08.10.2026 · Wortlaut 455, lot E (concept §2.4 et §10) — L'ORDRE MANUEL DES
  // LIGNES, clé `rf` de la semaine : des identifiants de ligne. Posé seulement
  // s'il existe ; une semaine sans ordre manuel garde exactement son volume.
  ...(reihenfolgeNormalisieren(w&&w.reihenfolge)?{rf:reihenfolgeNormalisieren(w.reihenfolge)}:{})};}
/** L'ordre manuel des lignes, nettoyé, ou `null` s'il n'en reste rien. */
function reihenfolgeNormalisieren(x){if(!Array.isArray(x))return null;const out=[];
  for(const v of x){const z=zeileVon(v);if(z&&!out.includes(z))out.push(z);}return out.length?out:null;}
// ============================================================
//  05.09.2026 · S60 — LA SEMAINE À CINQ CASES TUAIT TOUTE L'APPLICATION.
//
//  Mesuré à l'écran le 05.09 (S60, puis S07 et S08 sur le même message) :
//  `TypeError: Cannot read properties of undefined (reading 'uhrzeit')`, non
//  intercepté et surtout levé HORS de la barrière de `faul()` — le Cockpit du
//  shell appelle `blockDays` à chaque rendu. L'application entière restait
//  morte jusqu'au rechargement, et treize lectures suivantes tombaient en
//  cascade pour cette seule cause.
//
//  La cause : `emptyBlock()` PROMET sept cases par bloc, et toute la maison
//  lit `b.days[d]` de 0 à 6 sans un mot (App.jsx `setTitle`/`renderKasten`,
//  excel.js, `blockDays` ici même). La relecture, elle, restituait exactement
//  la longueur STOCKÉE : un bloc écrit avec trois jours — semis, import
//  ancien, écriture hors repository — revenait avec trois cases, et le premier
//  lecteur qui atteignait le jeudi tombait.
//
//  Même règle qu'à la l.318 (« un champ manquant n'est pas une raison de tout
//  éteindre ») : la relecture rend la forme que la maison promet. On COMPLÈTE,
//  jamais on ne tronque — une case en trop est une donnée, pas un défaut.
// ============================================================
// F1 (28.09.2026) : la forme vide porte un `sid`. Sans argument elle en pose un
// NEUF — c'est une cellule qui naît (emptyBlock, une ligne ajoutée à l'écran).
// `unpackWeek` lui passe le pont de migration, pour que deux lectures de la
// même semaine stockée rendent le même identifiant.
export function leererTag(sid){return{uhrzeit:"",kunde:"",anr:"",ln:"",lo:"",re:"",status:"",kritisch:"",tp:"",ap:"",pnr:"",shareId:"",sap:"",sid:sid||neueSid()};}
function sieben(liste,leer){const out=(liste||[]).slice();while(out.length<7)out.push(leer(out.length));return out;}
export function unpackWeek(x){return {tag:x.tag,monday:x.monday,
  blocks:(x.blocks||[]).map((b,bi)=>({addr:b.a||"",rechnr:b.rn||"",titles:sieben(b.t,()=>""),
    days:sieben(b.d,()=>null).map((a,d)=>{
      if(!a)return leererTag(sidFuer("",x.tag,bi,d));
      const T={uhrzeit:a[0]||"",kunde:a[1]||"",anr:a[2]||"",ln:a[3]||"",lo:a[4]||"",re:a[5]||"",status:a[6]||"",kritisch:a[7]||"",tp:a[8]||"",ap:a[9]||"",pnr:a[10]||"",shareId:a[11]||"",sap:a[12]||"",sid:sidFuer(a[13],x.tag,bi,d)};
      // Update 2 : le Zusatz n'est RESTITUE que s'il a ete enregistre. Une
      // cellule ancienne n'a donc pas de champ `z` du tout — la relecture
      // n'invente rien qui n'etait pas dans le stockage (invariant
      // « aller-retour sans perte »), meme regle que `maId` et `boxen`.
      const z=zusatzNormalisieren(a[14]);
      if(z)T.z=z;
      // 07.10.2026 : les marques du jour ne sont RESTITUÉES que si elles ont
      // été enregistrées (même invariant d'aller-retour que `z`).
      const mk=markenNormalisieren(a[15]);
      if(mk)T.marken=mk;
      // Wortlaut 410 ① : la date du dernier changement, restituée seulement
      // si elle a été enregistrée. Une Schicht ancienne n'en a pas : inconnue.
      const st=standNormalisieren(a[16]);
      if(st)T.stand=st;
      // Hotfix Plan senden (07.11) : la copie envoyée, restituée seulement si
      // elle a été enregistrée pour CE sid.
      const gs=kopieNormalisieren(a[17],T.sid);
      if(gs)T.gesendet=gs;
      return T;}),
    // Les identifiants ne sont RESTITUÉS que s'ils ont été enregistrés : la
    // relecture ne doit rien inventer qui n'était pas dans le stockage
    // (invariant « aller-retour sans perte »). Une cellule ancienne n'a donc
    // pas de champ `maId` du tout — et se lit par le nom, comme prévu.
    // ============================================================
    //  05.09.2026 · S02/S03 — LA LIGNE D'EINSATZ QUI PERDAIT SES JOURS.
    //
    //  Le remède du 05.09 (S60) a complété `titles` et `days` à SEPT — « la
    //  relecture rend la forme que la maison promet » — et s'est arrêté aux
    //  lignes de personnel. Or `b.pers[pi].perDay` est lu de 0 à 6 partout,
    //  sans un mot : la colonne « GEMELDET ALS » du Wochenplan
    //  (`p.perDay[d]`), `zeileSichtbarAmTag`, `weekEinsaetze`,
    //  `weekToRows`. Une ligne relue plus courte que sept — semis, import
    //  ancien, écriture hors repository, exactement les sources nommées au
    //  S60 — rendait `perDay[d]` INDÉFINI pour les jours manquants :
    //    · la ligne DISPARAISSAIT de la table du jour (`zeileSichtbarAmTag`
    //      d'un `undefined` est faux) ;
    //    · et l'écriture d'un nom sur ce jour partait dans
    //      `Object.assign(undefined, patch)` — une exception levée DANS
    //      l'updater de `setData`. Le nom tapé n'atteignait jamais le
    //      magasin, et le champ (StabilesFeld, depuis S01) revenait donc VIDE
    //      au blur : la signature d'échec mesurée en S02/S03.
    //
    //  Même règle, même mot : on COMPLÈTE, jamais on ne tronque. La cellule
    //  ajoutée est celle d'une semaine SANS identifiant (quatre champs) — la
    //  forme exacte qu'`unpackWeek` restitue pour une cellule ancienne, pour
    //  que l'aller-retour n'invente rien qui n'était pas stocké.
    // ============================================================
    // S1 : `lnwBuchstabe` (index 7) n'est RESTITUÉ que s'il a été enregistré ET
    // qu'il est une lettre du catalogue. Une semaine ancienne n'a donc pas ce
    // champ du tout — la relecture n'invente rien qui n'était pas dans le
    // stockage (invariant « aller-retour sans perte »), même règle que `maId`,
    // `zweitfunktion` et `boxen`.
    pers:(b.p||[]).map(r=>({perDay:sieben((r||[]).map(x=>({funktion:normFunktion((x&&x[0])||""),gemeldet:(x&&x[1])||"",abgerechnet:(x&&x[2])||"",auto:(x&&x[3])||"",...((x&&x.length>4)?{maId:x[4]||"",abMaId:x[5]||""}:{}),...((x&&x.length>6)?{zweitfunktion:normFunktion(x[6]||"")}:{}),...((x&&x.length>7&&buchstabeVon(x[7]))?{lnwBuchstabe:buchstabeVon(x[7])}:{})})),()=>({funktion:"",gemeldet:"",abgerechnet:"",auto:""}))})),
    mat:(b.m||[]).map(a=>{const m={tag:a[0],name:a[1],menge:a[2],status:a[3],standort:a[4]};
      if(a.length>5){m.artikelId=a[5]||"";m.empfaengerId=a[6]||"";m.empfaenger=a[7]||"";}
      m.einheit=a[8]||"";
      // Update 15 : les Box ne sont RESTITUÉES que si elles ont été
      // enregistrées ET que l'article est un ATWS. Une semaine ancienne n'a
      // donc pas de champ `boxen` du tout — la relecture n'invente rien qui
      // n'était pas dans le stockage (invariant « aller-retour sans perte »).
      const bx=a.length>9?boxenZahl(a[9]):null;
      if(bx!=null&&istAtws(m))m.boxen=bx;
      //  16.10.2026 : la regle n'est RESTITUEE que si elle a ete enregistree,
      //  et seul « taeglich » existe au stockage — l'absence est la Vorhaltung
      //  du concept, pas un champ.
      if(a.length>10&&a[10]==="taeglich")m.regel="taeglich";
      return m;}),
    // S1 : le Nachweis du Kasten n'est RESTITUÉ que s'il a été enregistré. Un
    // Kasten ancien n'a donc pas de champ `nachweis` du tout, et se lit « zu
    // ergänzen » — jamais un gabarit ni un Kunde supposés.
    ...(nachweisNormalisieren(b.n)?{nachweis:nachweisNormalisieren(b.n)}:{}),
    // Wortlaut 254 : la marque du Kasten n'est RESTITUÉE que si elle a été
    // enregistrée. Un Kasten ancien n'a donc pas de champ `eigentum` du tout,
    // et la Checkliste le lit « unbekannt » — jamais une propriété supposée.
    ...(kastenEigentumNormalisieren(b.e)?{eigentum:kastenEigentumNormalisieren(b.e)}:{}),
    // Wortlaut 374/375 : la ligne et la Spur ne sont RESTITUÉES que si elles
    // ont été enregistrées (invariant d'aller-retour sans perte ni gain).
    ...(zeileVon(b.zl)?{zeile:zeileVon(b.zl)}:{}),
    ...(spurVon(b.sp)?{spur:spurVon(b.sp)}:{}),
    ...(sollNormalisieren(b.sl)?{soll:sollNormalisieren(b.sl)}:{})})),
  // Lot E : l'ordre manuel n'est RESTITUÉ que s'il a été enregistré.
  ...(reihenfolgeNormalisieren(x.rf)?{reihenfolge:reihenfolgeNormalisieren(x.rf)}:{})};}
// La forme vide du bloc n'a qu'UNE définition (`leererTag`) : deux copies
// auraient divergé au premier champ ajouté, et c'est justement l'écart entre
// la forme promise et la forme relue qui a fait le défaut du 05.09.
// F1 : chacune des sept cellules naît avec son `sid` NEUF. Un Kasten dupliqué
// qui passerait par ici recevrait donc de nouveaux identifiants, comme le veut
// le concept — mais la duplication copie le bloc existant : c'est
// `blockMitNeuenSids` (schichtId.js) qu'elle doit appeler, pas emptyBlock.
export function emptyBlock(){return {addr:"",rechnr:"",titles:Array(7).fill(""),
  days:Array(7).fill(null).map(()=>leererTag()),pers:[],mat:[]};}
export function blockHatEinsatz(block){
  const b=block||{};
  const hatTag=(b.days||[]).some(D=>clean(D?.uhrzeit)||clean(D?.kunde)||clean(D?.anr));
  const hatPerson=(b.pers||[]).some(p=>(p?.perDay||[]).some(x=>clean(x?.funktion)||clean(x?.gemeldet)||clean(x?.abgerechnet)||isX(x?.auto)));
  return !!(hatTag||hatPerson);
}
export function aktiveBaustellenNamen(weeks){
  return [...new Set((weeks||[]).flatMap(w=>((w&&w.blocks)||[])   // l-woche 7 : semaine ou Kasten nul (liste trouée) ignorés
    .filter(b=>b&&blockHatEinsatz(b)).map(b=>clean((b.titles||[]).find(Boolean)))).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
}
// ============================================================
//  22.08 · DEFAUT n°326 — LE BOUTON PROMETTAIT UNE SCHICHT,
//  LA BOITE ANNONCAIT UNE BAUSTELLE ENTIERE.
//
//  Le « × » d'une carte du Wochenplan porte title="Schicht löschen".
//  Quand ce jour est le DERNIER du Kasten, le geste bascule sur la
//  cascade globale (App.jsx : delSchicht → delB). Mesure du 22.08 en
//  production, terrain entierement fabrique : un seul clic a emporte
//  TROIS Kästen du meme nom, dont un en KW 53 — quatre mois plus loin,
//  invisible depuis l'ecran ou le geste a eu lieu.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : le fait
//  « ce jour est la derniere Schicht » EST calcule, au moment du clic,
//  par delSchicht. Le libelle du bouton, lui, ne le lit jamais : il
//  annonce toujours le geste etroit, y compris quand l'application
//  s'apprete a faire le large.
//
//  La question est donc posee ICI, une seule fois, et les DEUX
//  consommateurs la lisent : la branche du geste et le libelle du
//  bouton. Deux calculs separes du meme fait, c'est exactement ce qui
//  a produit l'ecart (invariant SINGLE_SOURCE).
//
//  Le predicat est celui du geste — `uhrzeit || kunde || anr`, sans
//  `clean()` — et non celui de blockHatEinsatz. MOTIF : passer par
//  `clean()` ferait basculer vers la cascade des cas qui, aujourd'hui,
//  ne vident qu'un jour. On ne change pas l'etendue de l'acte le plus
//  destructeur de l'application pour corriger une etiquette.
// ============================================================
// ============================================================
//  28.08 · DÉFAUT n°400 — LE PLAN COMPTAIT UN JOUR QUE LE CHANTIER
//  NE CONNAISSAIT PAS.
//
//  « Ce jour porte-t-il une Schicht ? » se calculait à QUATRE endroits :
//  le détail du Kasten (App.jsx l.3163, l.3226), `toggleDay`,
//  `istLetzteSchicht` ci-dessous — tous les trois d'accord —, et le
//  mosaïque (l.1966), qui comptait EN PLUS `titles[d]`. Or `setTitle`
//  (l.2797) pose légitimement le nom dans `titles[0]` quand aucun jour
//  n'est encore choisi : c'est le seul repli, et la seule prise qui
//  reste pour rouvrir un Kasten qu'on vient de nommer. Ce repli n'étant
//  jamais relâché, un Kasten d'UN jour rendait DEUX cartes.
//
//  La question est donc posée UNE SEULE FOIS, ici — la leçon du n°326.
//  Le prédicat reste celui du geste (`uhrzeit || kunde || anr`, SANS
//  `clean()`, cf. le motif ci-dessus) ; c'est le mosaïque qui vient s'y
//  aligner, et non l'inverse.
// ============================================================
/** Ce jour porte-t-il des DONNÉES de Schicht ? La seule définition. */
export function tagHatDaten(block,tag){
  const days=(block&&block.days)||[];
  const d=Number(tag);
  if(!Number.isInteger(d)||d<0||d>=days.length)return false;
  // 07.10.2026 : la condition vit dans `tagGeplant` (tagMarken.js), qui
  // connaît aussi la marque « geplant » d'un jour créé sans heure.
  return tagGeplant(days[d]);
}
/** Ce que le mosaïque a le droit de montrer pour ce jour : une Schicht,
 *  toujours ; le repli de nom SEULEMENT tant que le Kasten n'a aucun
 *  jour — sinon il n'aurait plus aucune prise (`renderKasten` n'est
 *  rendu que pour le Kasten ouvert, App.jsx l.4645). */
export function tagAmBoard(block,tag){
  if(tagHatDaten(block,tag))return true;
  // HOTFIX 1119 (clé `planung:tag_mit_personen_sichtbar_1119`, AUS par défaut) :
  // sous AN, un jour qui porte des personnes est une carte, même sans heure.
  // AFFICHAGE seulement — `tagHatDaten`, les gestes et la paie ne bougent pas.
  const an=tagMitPersonenSichtbarAn();
  if(an&&tagNurMitPersonen(block,Number(tag)))return true;
  const d=Number(tag);
  const titles=(block&&block.titles)||[];
  if(!Number.isInteger(d)||!clean(titles[d]))return false;
  const days=(block&&block.days)||[];
  for(let i=0;i<days.length;i++)if(tagHatDaten(block,i)||(an&&tagNurMitPersonen(block,i)))return false;
  return true;
}
export function istLetzteSchicht(block,tag){
  const days=(block&&block.days)||[];
  const d=Number(tag);
  if(!days.length||!Number.isInteger(d))return false;
  return !days.some((x,i)=>i!==d&&tagHatDaten(block,i));
}
// ============================================================
//  W1 · 29.09.2026 — LA PERSONNE EFFECTIVE D'UNE LIGNE, EN UN SEUL ENDROIT.
//
//  Wortlaut (241) : « attention ce n est que les mitarbeiter qui sont sur
//  abgerechnet als qui doivent recevoir la notification du schicht. En ce
//  moment ce soit les mitarbeiter qui sont a gemeldet als qui recoivent les
//  notifications du systeme et c est falsch. »
//
//  La regle elle-meme n'est pas neuve : `weekEinsaetze` ecrivait deja
//  `ab||gm`, `teamHatSakra` (l. 966) la redisait mot pour mot, et
//  `personDerZelle` (einsatzsteuerung/logic.js, NAMENSFELDER) la redisait une
//  troisieme fois. Trois copies d'une regle, c'est trois endroits ou la
//  corriger — et le defaut de la clause 241 vit justement dans un QUATRIEME
//  chemin (la cloche) qui ne la disait pas du tout.
//
//  Cette fonction est donc le SEUL endroit ou « abgerechnet prime sur
//  gemeldet » est ecrit. Elle est volontairement sans Stammdaten : elle lit
//  la CELLULE, rien d'autre — ce qui la rend appelable depuis `woche.js`
//  sans importer `einsatzsteuerung/logic.js` (qui, lui, importe
//  `weekEinsaetze` : le cycle serait immediat). La resolution par les
//  Stammdaten — l'homonyme, la fiche disparue — est la couche du dessus :
//  `effektivePerson` (modules/einsatzsteuerung/personen.js), qui APPELLE
//  celle-ci et n'en recopie pas la regle.
//
//  `quelle` dit d'OU vient la personne, et c'est ce que la cloche doit
//  savoir : `"abgerechnet"` (quelqu'un a ete substitue), `"gemeldet"`
//  (« wie gemeldet » — la colonne abgerechnet vide est son placeholder, pas
//  une absence de personne), `null` (la ligne ne porte personne ce jour-la).
//  Jamais `""` pour dire « on ne sait pas » : une ligne vide est une ligne
//  vide, et elle le dit.
// ============================================================
/** La personne EFFECTIVE d'une cellule de jour : `{ name, maId, quelle }`.
 *  `quelle` ∈ "abgerechnet" | "gemeldet" | null. */
/** r35 B3 (27.10.2026, Écran-Tester) — UNE LIGNE SANS NOM EST INCOMPLÈTE.
 *  Une fonction posée sans personne (ni gemeldet ni abgerechnet) reste au plan
 *  comme poste à pourvoir — l'écran la marque « unvollständig » — mais elle ne
 *  COMPTE nulle part : ni au plan (Sakra, effectifs), ni au LN, ni au Lohn
 *  (`weekEinsaetze` l'écarte déjà : pas de nom, pas d'Einsatz). */
export const UNVOLLSTAENDIG_TEXT="Unvollständig: Name fehlt — zählt nicht in Plan, LN und Lohn";
export function zeileUnvollstaendig(pd){return !!clean(pd&&pd.funktion)&&!effektiveZelle(pd).name;}
export function effektiveZelle(pd){
  const z=pd||{};
  const ab=clean(z.abgerechnet);
  if(ab)return{name:ab,maId:clean(z.abMaId),quelle:"abgerechnet"};
  const gm=clean(z.gemeldet);
  if(gm)return{name:gm,maId:clean(z.maId),quelle:"gemeldet"};
  return{name:"",maId:"",quelle:null};
}
// ---------- Flatten & Compute (Name = ABGERECHNET ALS ueberall - Ausnahme: Doppelschicht = GEMELDET ALS) ----------
// CORRECTION 08.08 (500 scenarios, famille 20) : la garde s'arretait a
// `if(!week)`. Une semaine SANS blocs — donnee legacy, semaine a peine creee,
// objet reconstruit a la main — faisait tomber ici, et avec elle tout ecran
// qui lit le planning. Un champ manquant n'est pas une raison de tout eteindre :
// une semaine sans bloc n'a simplement aucun Einsatz.
export function weekEinsaetze(week){const out=[];if(!week)return out;
  (week.blocks||[]).forEach((b,bi)=>{if(!b)return;for(let d=0;d<7;d++){const D=(b.days&&b.days[d])||{};
    if(!(tagGeplant(D)||(b.titles&&b.titles[d])))continue;
    const[von,bis]=splitUhrzeit(D.uhrzeit);
    // l-woche 3 (11.11.2026) · LENTEUR : le net, le titre et la protection du Bestand ne dépendent que du JOUR du Kasten — calculés une fois par jour (à la première personne), plus une fois par personne. Mesuré sur 1 260 Einsätze : la moitié du temps partait dans `netMinutes`.
    let netTag=-1,bstTag=null,geschuetztTag=null,pflichtTag=null;
    (b.pers||[]).forEach((p,pi)=>{const pd=(p&&p.perDay&&p.perDay[d])||{};
      const gm=clean(pd.gemeldet),ab=clean(pd.abgerechnet);
      // W1 (29.09.2026) : la regle « abgerechnet prime » n'est plus ecrite
      // ici — elle est dans `effektiveZelle`, seule. `name` vaut exactement
      // ce qu'il valait (`ab||gm`) ; ce qui s'AJOUTE, c'est l'identifiant
      // effectif, que `stornoNotifikationen` lisait deja sous le nom `e.maId`
      // et que PERSONNE ne posait : la cloche d'une annulation retombait donc
      // toujours sur la resolution par le nom, donc sur le premier homonyme.
      const eff=effektiveZelle(pd);
      const name=eff.name;if(!name)return;
      // CORRECTION 08.08 (S001) : `weekTag` MANQUAIT sur l'Einsatz. La clé d'un
      // Leistungsnachweis est `tag|bloc|jour` — sans le tag de semaine, tout
      // consommateur devait le deviner. abschlussPruefung se rabattait sur
      // `e.tag`, un INDEX DE JOUR : la clé valait « 0|0|0 » au lieu de
      // « KW33|0|0 », et aucun LN déposé n'était jamais retrouvé.
      const e={id:`${week.tag}_${bi}_${d}_${pi}`,weekTag:week.tag,tag:d,name,gm,ab,
        // W1 : l'identifiant de la personne EFFECTIVE (`abMaId` si quelqu'un
        // est substitue, `maId` sinon) et d'ou il vient. Une semaine ancienne
        // n'en porte pas : le champ vaut "" et l'appelant retombe sur le nom,
        // comme partout ailleurs (U0.1). Jamais `null` pour dire « vide ».
        maId:eff.maId,personQuelle:eff.quelle,
        funktion:normFunktion(pd.funktion),
        // 17.09.2026 : la seconde fonction voyage avec l'Einsatz pour l'ÉCRAN et
        // le Nachweis ; la paie (`rateFor`, compteurs par code) ne lit que `funktion`.
        zweitfunktion:normFunktion(pd.zweitfunktion),von,bis,
        net:netTag>=0?netTag:(netTag=(von&&bis)?netMinutes(von,bis,dayDate(week.monday,d),D.uhrzeit):0),   // LN-OPTIMIERUNG ③ : die Pause des Plans (« … P45 »)
        // même garde qu'au-dessus : un bloc peut porter des jours SANS titres
        // (le titre se saisit après l'horaire) — le chantier s'appelle alors « — ».
        baustelle:bstTag!=null?bstTag:(bstTag=((b.titles&&(b.titles[d]||b.titles.find(Boolean)))||"—")),
        kunde:D.kunde,anr:clean(D.anr),tp:D.tp||"",ap:D.ap||"",
        // n°107 : les numéros de facturation voyagent avec l'Einsatz.
        pnr:clean(D.pnr),shareId:clean(D.shareId),sap:clean(D.sap),
        auto:isX(pd.auto),ln:isX(D.ln),lo:isX(D.lo),re:isX(D.re),
        status:D.status,kritisch:clean(D.kritisch).toUpperCase()==="JA",block:bi,pi,uhrzeit:D.uhrzeit,wirk:null};
      // F1 · 29.09.2026 (Z3) — MESURE, ET CE N'EST PAS UNE OMISSION.
      // Le `sid` de la cellule NE voyage PAS avec l'Einsatz, et l'y mettre
      // n'est pas une ligne à ajouter : `unpackWeek` en DÉRIVE un
      // (`sidFuer("", tag, bi, d)`) pour toute semaine écrite avant F1, si
      // bien qu'une semaine construite en mémoire et la MÊME semaine relue du
      // magasin ne portent pas le même `sid`. Essayé le 29.09 : vingt bancs
      // d'aller-retour (`lauf500.querschnitt`, `sollist.f01`) l'ont attrapé
      // aussitôt — et ils avaient raison, la différence est réelle. La rendre
      // muette en les modifiant aurait été affaiblir la seule mesure qui la
      // voit. La question appartient à F1 ; elle est posée, pas tranchée ici.
      const dst=durchfuehrungStatus(week.tag,name,bi,d,pi);
      const nd=dst==="nicht_durchgefuehrt";
      // Test final 10.08 — LE CONSTAT POSITIF VOYAGE AVEC L'EINSATZ.
      // Le Prüfassistent du Lohn portait une règle de sévérité « hoch » — donc
      // BLOQUANTE pour la clôture — qui testait `durchgefuehrt === false`. Ce
      // champ n'était construit NULLE PART : la règle ne pouvait pas se
      // déclencher, et un mois plein d'heures que l'Einsatzleitung n'avait
      // jamais constatées se clôturait sans un mot. Dormante depuis sa
      // naissance, repérée le 09.08, réveillée ici.
      // `false` = aucun Nachweis positif (offen OU nicht_durchgefuehrt) — c'est
      // exactement ce que dit le texte de la règle.
      e.durchgefuehrt=dst==="durchgefuehrt"; if(DURCHFUEHRUNG_GELADEN&&dst==="offen")e.konstatOffen=true; // D2 : lu par lib/lohn.js#konstatOffen — posée seulement quand vraie, la forme de l'Einsatz ne change pas ailleurs
      const basis=nd?NICHT_DURCHGEFUEHRT:statusWirkung(D.status);
      // …et elle voyage avec l'Einsatz, pour que le Lohn n'ait pas à la refaire.
      e.bestandGeschuetzt=geschuetztTag!=null?geschuetztTag:(geschuetztTag=istBestandGeschuetzt(week.monday,e));
      // La porte ne juge que ce qui compterait : un Storniert reste Storniert.
      // `unbestaetigt` garde la Schicht VISIBLE pour être confirmée — sans ce
      // drapeau, exclue des listes de Bestätigung, elle ne pourrait plus
      // jamais le devenir.
      //
      // Test final 09.08 · S-073 — L'AUSFALL PAYÉ N'ATTEND PAS DE PROMESSE.
      // Une Ausfallschicht BEZAHLT est une Schicht annulée que la maison paie
      // quand même : ses heures viennent de la DÉCISION d'annuler, pas de
      // l'engagement du Mitarbeiter. Le cahier le dit (§2.7), l'écran l'écrit
      // (« Ausfall (bezahlt) = Grundlohn »), et `zaehltMit` portait déjà
      // l'exemption — mais MORTE : cette porte remplaçait `wirk` par
      // NICHT_BESTAETIGT (lohn:false) en amont, donc `zaehltMit` sortait sur
      // son premier `if (!w.lohn)` et `istAusfallBezahlt`, qui relit `wirk`,
      // répondait faux pour la même raison. Mesuré en production : 7:30 h et
      // 135,00 € jamais versés, en silence.
      // L'exemption vit maintenant ICI, à la porte — le seul endroit qui
      // gouverne. La Schicht reste confirmable (son `zaehlt` la garde dans
      // `wochenStatus`) : on ne lui retire rien, on cesse de la punir.
      const ausfallBezahlt=!nd&&basis.lohn&&!basis.zuschl;
      // n°110 : la question « cette Schicht devait-elle être confirmée ? » ne
      // se répond QU'ICI — `basis`, `nd` et `ausfallBezahlt` n'existent nulle
      // part ailleurs, et `e.wirk` est remplacé deux lignes plus bas quand la
      // promesse manque. Sans ce drapeau, un lecteur en aval doit deviner, et
      // il devine mal : mon premier essai ne savait montrer que les Schichten
      // NON confirmées — l'écran d'arbitrage n'affichait alors que la mauvaise
      // nouvelle, et taisait la bonne.
      e.zusagePflicht=!nd&&!ausfallBezahlt&&basis.zaehlt;
      if(e.zusagePflicht&&TOR&&pflichtTag==null){const dd=week.monday?dayDate(week.monday,d):null;pflichtTag=!!dd&&isoDay(dd)>=(TOR.ab||BESTAETIGUNG_PFLICHT_AB);}
      if(e.zusagePflicht&&TOR&&pflichtTag&&!torBestaetigt(week.tag,e,week.monday,true)){e.wirk=NICHT_BESTAETIGT;e.unbestaetigt=true;}
      else e.wirk=basis;
      out.push(e);});}});
  return out;}
// ============================================================
//  HOTFIX 19.11.2026 · « planung:tag_mit_personen_sichtbar_1119 » — LES
//  EINSÄTZE QUE L'ÉCRAN MONTRE (Lage « Heute im Einsatz », Cockpit).
//  AUS : `basis` tel quel (la même liste, le même objet). AN : `basis` PLUS
//  les personnes d'un jour qui n'en a pas d'autre trace (ni heure, ni Kunde,
//  ni A-Nr., ni marque, ni titre du jour). Chacune porte `nurPersonen: true`
//  (« ohne Uhrzeit » à l'écran). Elles sont calculées par `weekEinsaetze`
//  lui-même, sur une COPIE où ce jour porte la marque : la même règle pour le
//  nom, la Durchführung et la Bestätigung. La semaine n'est pas touchée et
//  `weekEinsaetze` (la paie, le Zeitbefund, le LN) ne change pas.
// ============================================================
export function weekEinsaetzeSichtbar(week,basis){
  const E=basis||weekEinsaetze(week);
  if(!week||!tagMitPersonenSichtbarAn())return E;
  const extra=new Set();
  const blocks=(week.blocks||[]).map((b,bi)=>{if(!b)return null;let hat=false;
    const days=Array.from({length:7},(_,d)=>{const D=(b.days&&b.days[d])||{};
      if(tagNurMitPersonen(b,d)&&!(b.titles&&b.titles[d])){hat=true;extra.add(bi+":"+d);
        return{...D,marken:{...(markenNormalisieren(D.marken)||{}),geplant:true}};}
      return D;});
    return hat?{...b,days}:null;});
  if(!extra.size)return E;
  const dazu=weekEinsaetze({...week,blocks}).filter(e=>extra.has(e.block+":"+e.tag)).map(e=>({...e,nurPersonen:true}));
  return dazu.length?[...E,...dazu]:E;}
// 05.09.2026 · S60 — LA CEINTURE, à côté de la bretelle (`unpackWeek`).
// C'est CE lecteur que le Cockpit du shell appelle à chaque rendu, hors de la
// barrière de `faul()` : il n'a pas le droit de tomber, quelle que soit la
// forme du bloc. Il porte donc la même garde que `weekEinsaetze` (l.324) —
// `week.blocks` absent, un bloc nul, `days`/`titles` plus courts que sept.
export function blockDays(week){const out=[];if(!week)return out;
  ((week.blocks)||[]).forEach((b,bi)=>{if(!b)return;const T=(b.titles)||[];for(let d=0;d<7;d++){const D=(b.days&&b.days[d])||{};
    if(tagGeplant(D))out.push({tag:d,name:(T[d]||T.find(Boolean)||"—"),
      uhrzeit:D.uhrzeit,kunde:D.kunde,anr:D.anr,ln:isX(D.ln),lo:isX(D.lo),re:isX(D.re),
      status:D.status,kritisch:clean(D.kritisch).toUpperCase()==="JA",block:bi});}});return out;}
// ------------------------------------------------------------
//  Test final 09.08 · S-075 — LES SCHICHTEN EN « PROBLEM », NOMMÉES UNE FOIS.
//
//  Mesuré en production : une Schicht en cours passée à « Problem » ne
//  produisait RIEN. Le Cockpit de l'Einsatzleitung affichait « Keine Konflikte
//  — sauber geplant », le radar du Teamleiter « Keine Eskalation — alles im
//  grünen Bereich », et la cloche restait à 89 notifications. Le statut n'était
//  qu'une pastille orange sur le Wochenplan.
//
//  Le Cockpit savait pourtant dire « Problem gemeldet » — mais seulement pour
//  un MESSAGE de Mitarbeiter (msgTopic === "problem"). Le constat de
//  l'Einsatzleitung, lui, n'avait pas de destinataire.
//
//  La liste vit ICI, à côté du catalogue de statuts, pour que les deux écrans
//  qui la montrent lisent la MÊME chose : une règle écrite dans un composant
//  serait fausse dans l'autre dès la première divergence.
// ------------------------------------------------------------
export function problemSchichten(week){
  return blockDays(week).filter(b=>clean(b.status)==="Problem");}
export function computeWeek(week,nameOf,opts){const E0=weekEinsaetze(week),BD=blockDays(week);
  // P032-4 (11.11.2026) · Wortlaut 516 : « ohne LN » ne compte plus une Schicht dont le Leistungsnachweis dérivé est né — même lecture que l'écran LN (management.js, `abgeleiteterLn` par sid). Sans `opts.dokumente` : comme avant.
  const AB=opts&&Array.isArray(opts.dokumente)&&opts.dokumente.length?abgeleiteteLnIndex(opts.dokumente):null,abgel=(b)=>!!AB&&AB.size>0&&!!abgeleiteterLn(AB,sidFuer((((week.blocks[b.block]||{}).days||[])[b.tag]||{}).sid,week.tag,b.block,b.tag));
  const BN=BD.filter(b=>tagZaehltAlsBaustellentag(week.blocks[b.block],b.tag));const perMA={},perFn={},status={};
  const nm=nameOf||((e)=>e.name); // Standard: Gemeldet-first · Wochenbilanz-Tabellen: Abgerechnet-first (Ausnahme Doppelschicht)   // R34 · W1 : BN = les jours À PROUVER (tagNachweisbar) — une ligne vide n'en est pas
  // n°190 — DEUX QUESTIONS, DEUX BASES. `zaehlend` (défaut) répond « combien
  // compte-t-on ? » : la paie, le Zahlen-Cockpit et le Verlauf gardent
  // exactement ce qu'ils avaient, aucun chiffre ne bouge. `geplant` répond
  // « qu'est-ce qui est PRÉVU ? » — c'est ce que demandent les rapports de
  // planification, et le Wortlaut du 04.08 ne les autorise à exclure que
  // storniert/gelöscht, jamais ce qui attend sa confirmation.
  //
  // Le commentaire d'origine disait l'intention juste (« Storniert / Ausfall
  // unbezahlt / Ausfall offen zählen nirgends ») ; c'est le Stichtag du 04.08
  // qui a fait diverger l'effet, en rendant `zaehlt` faux aussi pour une
  // Schicht simplement NON CONFIRMÉE. `geplanteSchicht` retient l'intention et
  // laisse tomber l'effet de bord : elle exclut Storniert et les Ausfall
  // (`zusagePflicht` exige `basis.zaehlt`, donc une annulée ne reçoit jamais
  // `unbestaetigt`) et garde ce qui est encore à venir.
  // 04.11.2026 · AUD-D04-G2-008 — `opts.ausser(e)` : une Schicht couverte par
  // une absence ACCORDÉE (modules/abwesenheit/deckung.js) n'a rien produit —
  // la Wochenbilanz comptait 8:00 nettes pour un homme en AU ou en congé.
  const basisFilter=opts&&opts.basis==="geplant"?geplanteSchicht:(e)=>e.wirk.zaehlt;const ausser=opts&&typeof opts.ausser==="function"?opts.ausser:null;
  const E=E0.filter(e=>basisFilter(e)&&!(ausser&&ausser(e)));
  // n°321 — LA CLÉ DE `perMA` EST UN NOM, DONC ELLE SE NORMALISE. Elle est
  // posée ici avec le nom de la CELLULE (déjà `clean`é par weekEinsaetze) et
  // demandée ailleurs avec le nom des STAMMDATEN, qui, lui, ne l'est pas
  // (`App.jsx` l. 9351). Une espace finale aux Stammdaten, et les onze semaines
  // du Verlauf tombaient à zéro. On pose la clé sous l'autorité unique.
  E.forEach(e=>{const n=namensSchluessel(nm(e));perMA[n]=perMA[n]||{count:0,net:0,fns:new Set(),name:clean(nm(e))};perMA[n].count++;perMA[n].net+=e.net;
    if(e.funktion){perMA[n].fns.add(e.funktion);perFn[e.funktion]=perFn[e.funktion]||{count:0,net:0};perFn[e.funktion].count++;perFn[e.funktion].net+=e.net;}});
  BD.forEach(b=>{if(b.status)status[b.status]=(status[b.status]||0)+1;});
  // Doppelschicht : se juge sur le PLAN (une double réservation doit se voir
  // avant même la confirmation), pas seulement sur ce qui compte déjà.
  const dk={};E0.filter(geplanteSchicht).forEach(e=>{if(!e.gm)return;const k=`${namensSchluessel(e.gm)}|${e.tag}`;(dk[k]=dk[k]||[]).push(e);});   // audit 11.11 (mod-lib M3) : même autorité que perMA (n°321) — « Max Muster » et « max muster » sont UN homme
  const doppel=Object.entries(dk).filter(([,l])=>l.length>1).map(([k,list])=>({name:list[0].gm,tag:+k.slice(k.lastIndexOf("|")+1),list}));
  const pend=BD.filter(b=>statusWirkung(b.status).pending);
  // n°321 : « combien de personnes ? » se compte sous la même autorité que la
  // clé de `perMA` — sinon un homme écrit de deux façons compte pour deux.
  return{schichten:E.length,net:E.reduce((s,e)=>s+e.net,0),bstTage:BN.length,maCount:new Set(E.map(e=>namensSchluessel(nm(e)))).size,
    // 508/509 : un jour STORNIERT n'exige aucun Nachweis (ni LN ni RE) ; un Ausfall
    // (bezahlt/unbezahlt) reste dû → seul « Storniert » sort de l'obligation.
    perMA,perFn,status,kritisch:BD.filter(b=>b.kritisch).length,
    oLN:BN.filter(b=>!b.ln&&clean(b.status)!=="Storniert"&&!abgel(b)).length,
    oRE:BN.filter(b=>!b.re&&clean(b.status)!=="Storniert").length,doppel,pend};}
export function allEinsaetze(data){const out=[];data.weeks.forEach((w,wi)=>{const l=weekEinsaetze(w);for(let i=0;i<l.length;i++){const e=l[i];e.wi=wi;e.monday=w.monday;out.push(e);}});return out;}   // l-woche 3 : la liste rendue est fraîche — on la complète au lieu de recopier chaque Einsatz.
// PR-lohn-l-01 (l-woche 5, 11.11.2026) · Wortlaut 44 « pas de double calcul » : la même liste, une semaine inchangée
// ne se redéplie plus (cache du 03.11, `weekEinsaetzeGemerkt` : semaine, `blocks`, longueur, stand des réglages ; copie
// par Einsatz). Pour un écran qui lit le plan de l'app (un geste = une semaine neuve, wocheAendern) — Lohn l'appelle
// 8 fois par ouverture. `allEinsaetze` reste FRAIS : szenario 7A et 9B mutent une semaine en place puis relisent.
export function allEinsaetzeGemerkt(data){const out=[];((data&&data.weeks)||[]).forEach((w,wi)=>{const l=weekEinsaetzeGemerkt(w);for(let i=0;i<l.length;i++){const e=l[i];e.wi=wi;e.monday=w&&w.monday;out.push(e);}});return out;}
// ------------------------------------------------------------
//  ATTENTION : allEinsaetze ne porte PAS de champ `date` — seulement `monday`
//  et `tag`. La date se construit : dayDate(monday, tag). Cinq appelants le
//  font correctement ; un sixième filtrait sur `x.date` sans le construire
//  (n°33, libération du congé) et obtenait donc TOUJOURS une liste vide. Le
//  mécanisme entier n'a jamais fonctionné une seule fois — pas parce qu'il
//  était mal écrit, mais parce qu'il lisait un champ qui n'existe pas.
//
//  La règle vit désormais ici, une seule fois, testée à part (n°44).
// ------------------------------------------------------------
/** Les Einsätze d'UNE personne dont la date tombe dans [von, bis] (ISO).
 *  Rendu : [{ weekTag, baustelle, datum }] — la forme attendue par la
 *  demande de libération à l'Einsatzleitung. */
export function einsaetzeImZeitraum(data,name,von,bis){
  const n=clean(name); if(!data||!Array.isArray(data.weeks)||!n)return [];
  const a=String(von||"").slice(0,10);
  const b=String(bis||von||"").slice(0,10);
  if(!a)return [];
  return allEinsaetze(data)
    .map(x=>({...x,_d:dayDate(x.monday,x.tag)}))
    // n°320 : meme question, meme autorite que `nextShifts` vingt lignes plus
    // bas. Ce site repondait DEJA `clean` des deux cotes — il ne change pas de
    // semantique, il prend seulement le nom de la regle qu'il appliquait.
    .filter(x=>gleicherName(x.name,n)&&x._d&&isoDay(x._d)>=a&&isoDay(x._d)<=b)
    // ============================================================
    //  12.08 · DÉFAUT n°110 — L'ARBITRAGE NE DISAIT PAS CE QU'IL FAISAIT
    //  ARBITRER.
    //
    //  S-015 : « Urlaub approuvé qui chevauche une Schicht CONFIRMÉE ». Le
    //  conflit était bien nommé (n°33), et l'écran d'arbitrage demande à
    //  l'Einsatzleitung : « ob die Baustelle ohne ihn hält ». Mais la ligne
    //  qu'elle lisait disait seulement `FINALTEST-BAU-007 · 12.08.26`.
    //
    //  Deux situations très différentes s'y présentaient à l'identique :
    //    · une Schicht seulement PRÉVUE — personne ne s'est engagé ;
    //    · une Schicht que le Mitarbeiter a CONFIRMÉE — il s'est engagé, ses
    //      heures comptent, et §3.4 veut qu'une Schicht qui bouge se
    //      re-confirme.
    //
    //  Libérer l'une n'est pas libérer l'autre. **On ne demande pas un
    //  arbitrage en cachant à l'arbitre ce qui distingue les deux camps.**
    //
    //  ATTENTION au raccourci que j'ai failli prendre : `!unbestaetigt` n'est
    //  PAS « confirmé ». Ce drapeau ne se pose que sur les Schichten qui
    //  comptent — une STORNIERTE ou un Ausfall payé ne le portent pas et
    //  seraient passés pour confirmés. `torBestaetigt` a le défaut inverse :
    //  il répond « vrai » quand la question ne se pose pas (Bestand
    //  geschützt). Coller une étiquette fausse sur un écran de DÉCISION
    //  serait pire que de n'en coller aucune. On ne rapporte donc que ce qui
    //  est positivement constaté ; `null` dit « on ne sait pas ».
    .map(x=>({weekTag:x.weekTag||x.tagLabel||"",baustelle:x.baustelle,datum:isoDay(x._d),
      bestaetigt:bestaetigungsStand(x)}));
}
// 12.10.2026, LAUF 4 (relevé du lot K12 sur le rouge S29) — LA SEMAINE SE
// COMPTE EN JOURS DE BERLIN, PAS EN MILLISECONDES DEPUIS MINUIT UTC.
// L'ancienne écriture comparait l'INSTANT présent à `revDate(monday)`, qui
// vaut minuit UTC, soit 01:00 ou 02:00 à Berlin. Entre minuit et cette
// heure-là, l'instant présent tombait AVANT le lundi de sa propre semaine :
// mesuré à 00:47 le 12.10, la fonction rendait -1 et le portail du
// Mitarbeiter ne trouvait plus la semaine du jour (App.jsx l.13432). Le
// défaut ne se voyait pas de jour, et c'est pour cela qu'il a vécu.
// On compare donc ce qui se compare : le jour de Berlin d'aujourd'hui, et les
// sept jours de Berlin de la semaine. Le fuseau du lecteur n'entre pas, comme
// l'exige l'étalon n°252 ; les sept jours tiennent la nuit de bascule, parce
// que l'arithmétique se fait sur la DATE et non sur une durée.
export function weekIndexForDate(data,date){const heute=berlinTag(date);if(!heute)return -1;
  return data.weeks.findIndex(w=>{const montag=berlinTag(w&&w.monday);if(!montag)return false;
    return heute>=montag&&heute<=berlinTagPlus(montag,6);});}
export function sakraOf(week,bi,d,sd,eins){
  const list=(eins||weekEinsaetze(week)).filter(x=>x.block===bi&&x.tag===d&&(isSakraFn(x.funktion)||isSakraFn(x.zweitfunktion)));
  if(!list.length)return null;const s=list[0];
  const m=maByName(sd,s.name);return{name:s.name,tel:m?.tel||"",funktion:s.funktion};}

// ---------- Auslastung der laufenden Woche (Wortlaut §10 : nicht überlasten) ----------
// Netto-Minuten je Mitarbeiter in der ANGEZEIGTEN Woche (nur zählende Einsätze,
// gleiche Namens-Konvention wie weekEinsaetze/monthH: Abgerechnet, sonst Gemeldet).
export function weekAuslastung(week){const m={};
  // Charge PLANIFIÉE : une Schicht pas encore confirmée pèse déjà sur la
  // semaine du MA — l'assistant ne doit pas surplanifier en attendant le vert.
  // n°321 : clé de personne → autorité unique. Elle est lue par `auslChip`
  // (`App.jsx` l. 2474) et par les deux assistants de planification avec un nom
  // de Stammdaten, qui n'est pas normalisé à la source.
  weekEinsaetze(week).forEach(e=>{if(geplanteSchicht(e)){const k=namensSchluessel(e.name);m[k]=(m[k]||0)+e.net;}});return m;}
// Ampel zur Wochen-Auslastung. Referenz ArbZG §3: max. Ø 48 h/Woche.
// grün < warnH · orange warnH..seuil · rot >= seuil.  Eingabe: Minuten.
export const AUSLASTUNG_SEUIL_H=48;
export function auslastungStufe(min,seuilH=AUSLASTUNG_SEUIL_H){
  const h=(min||0)/60,warnH=Math.max(0,seuilH-8); // ein Arbeitstag Puffer vor dem Limit
  return h>=seuilH?"over":h>=warnH?"warn":"ok";}
// Ampel zur Leistungsnote (Zuverlässigkeit 0–5). gut / mittel / schwach ; leer → null.
export function noteStufe(note){if(note==null||note==="")return null;
  const n=+note;if(Number.isNaN(n))return null;return n>=4?"gut":n>=3?"mittel":"schwach";}

// ============================================================
//  TEST 16 · DÉFAUT n°177 — UNE SCHICHT ANNULÉE CONTRAIGNAIT ENCORE.
//
//  `weekEinsaetze` ne filtre rien : chaque Einsatz porte son `status` et son
//  `wirk`, et c'est au LECTEUR de trier. `ruheVerstoesse` triait — « Storniert
//  / Ausfall unbezahlt / Ausfall offen zählen nirgends ». `arbzgMap`, qui
//  calcule la MÊME loi pour l'écran de saisie, ne triait pas : elle prenait
//  tout Einsatz ayant un nom et des heures.
//
//  Mesuré en production, KW 33, T4-MA-STORNO :
//      Sa 15.08  22:00-06:00  T8-BAU-KASKADE   · STORNIERT
//      So 16.08  08:00-16:00  T10-BAU-CONFIRM  · (offen)
//  → l'éditeur affichait « ⚠ <11H RUHE » et « HINWEISE 1 » sur le dimanche,
//  à cause d'une nuit qui N'A PAS EU LIEU. Aucune autre paire de sa semaine
//  n'est sous onze heures : le chiffre ne pouvait venir que de là.
//
//  Un faux avertissement de sécurité est pire qu'un avertissement absent :
//  il apprend au planificateur à passer outre. Le jour où le repos manque
//  vraiment, la pastille a déjà perdu son sens.
//
//  La règle vit désormais à UN endroit. Elle dit ce qu'elle dit : une Schicht
//  pas encore confirmée reste PLANIFIÉE — la sécurité se juge sur le plan,
//  pas sur la paie — mais une Schicht annulée ne contraint plus personne.
// ============================================================
export const geplanteSchicht=(e)=>!!(e&&((e.wirk&&e.wirk.zaehlt)||e.unbestaetigt));

// ============================================================
//  TEST 17 · DEFAUT n°185 — « PERSONNE N EST ALLE SUR PLACE ».
//
//  Le besoin en LITS comptait deux personnes sur une Schicht ANNULEE.
//  Mesure differentielle du 16.08, ecran Unterkunft > Baustellen, la meme
//  ligne dans les deux etats :
//      Schicht planifiee : P-TEST17-STORNO  2  0  2  0  13  ADRESSEN PRUEFEN
//      Schicht STORNIERT : P-TEST17-STORNO  2  0  2  0  13  ADRESSEN PRUEFEN
//  Identique. Le statut n etait pas lu du tout.
//
//  ATTENTION AU CHOIX DE LA REGLE : `statusWirkung(...).zaehlt` ne convient
//  PAS ici — il rend TRUE pour « Ausfallschicht bezahlt ». La Schicht est
//  payee, mais personne n a dormi la-bas. C est exactement ce que le module
//  Materiel avait deja compris et ecrit dans `keinMaterialAusgang` :
//  « vaut pour TOUS les Ausfall, y compris BEZAHLT ».
//
//  La regle vit donc ici, une seule fois, sous son nom metier ; le materiel
//  y delegue. Meme question, meme reponse : la personne est-elle allee sur
//  le chantier ?
// ============================================================
export const niemandVorOrt=(dayStatus)=>{
  const s=clean(dayStatus);
  if(!s)return false;
  return s==="Storniert"||/^Ausfallschicht/i.test(s);};

// ---------- Ruhezeit-Radar (V11): < 11 h zwischen Schichtende und nächstem Beginn ----------
export function ruheVerstoesse(data,fromD,toD){
  const out=[];const byName={};
  // Une Schicht pas encore confirmée reste PLANIFIÉE : le repos entre deux
  // gardes se juge sur le plan, pas sur la paie — la sécurité n'attend pas.
  allEinsaetze(data).forEach(e=>{if(!geplanteSchicht(e)||!e.monday)return;
    const d=dayDate(e.monday,e.tag);if(!d)return;
    const a=parseHM(e.von||""),b=parseHM(e.bis||"");if(a==null||b==null)return;
    // 02.09.2026 — décision de Proprietaire, les 245 : LE JOUR SUIVANT SE CALCULE
    // AVEC L'AUTORITÉ DES DATES (dayDate), JAMAIS 86 400 000 ms FIXES. Ce qui
    // est remplacé : le passage au lendemain écrit en millisecondes, l.595.
    // Une nuit de changement d'heure dure 23 ou 25 heures : l'ajout fixe
    // faisait finir un poste 22:00–06:00 à 05:00 le 25.10.2026 — une heure de
    // repos comptée en trop, le radar ArbZG muet pendant une violation
    // réelle. dates.js l.109-111 avait déjà écrit la leçon.
    // Et l'heure du poste est une heure D'HORLOGE : elle se pose sur le jour
    // (setHours/setMinutes), elle ne s'ajoute pas au jour en millisecondes —
    // sinon la même heure doublée du 25.10 la déplaçait encore.
    const uhr=(basis,min)=>{const x=new Date(basis);x.setHours(0,0,0,0);x.setMinutes(min);return x;};
    const s=uhr(d,a);let en=uhr(d,b);
    if(en<=s){const dNach=dayDate(e.monday,e.tag+1);
      en=dNach?uhr(dNach,b):new Date(en.getTime()+86400000);}
    // n°321 : le repos se juge PAR PERSONNE — un homme écrit de deux façons
    // formerait deux groupes, et la nuit qui les sépare cesserait d'être vue.
    const k=namensSchluessel(e.name);(byName[k]=byName[k]||[]).push({s,en,e});});
  // n°345 : la clé (`namensSchluessel`) est INTERNE — ce qui sort porte le
  // nom d'ORIGINE de l'Einsatz, jamais la clé abaissée. Les lecteurs qui
  // regroupent re-passent par l'autorité de leur côté.
  // ============================================================
  //  BUGS-947 · A.2 LL635-643 (route par L16) — UN REPOS NEGATIF SORTAIT DU
  //  RADAR EN SILENCE.
  //
  //  `gap>=0` ecartait tout chevauchement : deux postes 06-14 et 10-18 le meme
  //  jour pour le MEME homme rendaient une liste VIDE — pas « zero heure de
  //  repos », mais « aucune violation ». Or un double engagement est le cas le
  //  plus grave de la famille : l'homme ne peut pas etre aux deux endroits, et
  //  les onze heures de l'ArbZG ne sont pas seulement rognees, elles sont
  //  impossibles. La borne haute `<11` tient toujours ; la borne basse etait un
  //  filtre de trop (famille (i) : une porte plus stricte que le fait).
  //
  //  Le chevauchement se NOMME, pour que celui qui lit ne prenne pas un
  //  « -4 h » pour un defaut de calcul : `ueberschneidung` est vrai, et `gap`
  //  reste la mesure telle quelle — jamais ramenee a zero, ce qui effacerait
  //  l'ampleur du recoupement.
  // ============================================================
  Object.values(byName).forEach((list)=>{list.sort((x,y)=>x.s-y.s);
    for(let i=1,vor=list[0];i<list.length;i++){const gap=(list[i].s-vor.en)/36e5;   // audit 11.11 (mod-lib F1) : le repos part de la DERNIÈRE FIN connue, pas du voisin de liste (un poste court dans un long cachait la nuit suivante — DÉFAUT 29 d'arbzg.js)
      if(gap<11&&(!fromD||list[i].s>=fromD)&&(!toD||list[i].s<=toD))
        out.push({name:list[i].e.name,gap,ueberschneidung:gap<0,
          vonE:vor.e,zuE:list[i].e});if(list[i].en>vor.en)vor=list[i];}});
  return out;}

// ---------- Abwesenheiten (Urlaub + Krankmeldung, genehmigt) ----------
// ============================================================
//  21.08 · DÉFAUT n°320 — LA CLÉ D'ABSENCE ÉTAIT BÂTIE SUR UN NOM BRUT.
//
//  La carte se remplit avec le nom porté par l'ANTRAG et s'interroge avec le
//  nom porté par la CELLULE DU PLAN — deux saisies libres, deux sources. La
//  clé était `${a.name}|<jour>` d'un côté et `${name}|<jour>` de l'autre :
//  aucun des deux n'était normalisé. Un espace surnuméraire d'un côté, et la
//  carte répondait « pas absent » pour un homme en congé approuvé.
//
//  Les appelants le montrent : `teamHatSakra` passe un nom `clean`é (l. 557),
//  `App.jsx` l. 3609 passe `pd.gemeldet||pd.abgerechnet` BRUT. Le même homme
//  cherché de deux façons dans une carte remplie d'une troisième.
//
//  Deux conséquences, toutes deux de sécurité : l'avertissement rouge
//  « X ist krankgemeldet — aber eingeplant » ne se déclenche pas, et un Sakra
//  malade continue de compter comme présent (le n°341 avait branché la
//  question ; c'est la CLÉ qui la faisait mentir).
//
//  La clé prend donc la normalisation que le module s'est déjà donnée —
//  `clean` des deux côtés, comme `gleicherName` (n°319). Rien de plus large :
//  ni casse, ni accents.
// ============================================================
const absKey=(name,d)=>`${clean(name)}|${isoDay(d)}`,absKeyNorm=(name,d)=>`${namensSchluessel(name)}|${isoDay(d)}`;
// JOSAN-V2-L03 — L'HEURE D'HIVER MANGEAIT LE DERNIER JOUR DE L'ABSENCE.
// `new Date("2026-10-27")` rend minuit UTC, soit 02:00 locale ; la boucle
// avance ensuite en heure LOCALE, en gardant 02:00. Au passage a l'heure
// d'hiver ce 02:00 recule d'une heure de MOINS que la borne `bis`, et le
// dernier jour tombait hors du `d<=e` : la personne malade etait comptee
// presente. Les deux bornes se lisent donc en jour LOCAL (`tagStart`), comme
// partout ailleurs dans la maison, et la boucle marche de minuit a minuit.
// l-woche 4b (11.11.2026) : l'index normalisé vit HORS de la Map (WeakMap à côté) — la Map rendue garde une seule clé par jour et par personne, comme avant (JOSAN-V2-L03 ②⑤⑥, bancs qui lisent `keys()`/`size`).
const absNormIndex=new WeakMap();
export function buildAbsences(antraege){const map=new Map(),norm=new Map();absNormIndex.set(map,norm);
  // 27.10.2026 — « abwesend » : le Krank d'un collègue tel que le serveur le montre sans personal.gesundheit_lesen (W4 RLS-Lesen 040770).
  // l-woche 4 (11.11.2026) : la clé normalisée (n°321, `namensSchluessel`) est posée dans un index à côté (l-woche 4b : hors de la Map) — « max muster » à l'Antrag retire « Max Muster » du plan ; un lecteur direct de la Map lit ce qu'il lisait. Liste absente ou entrée nulle : pas de chute.
  (Array.isArray(antraege)?antraege:[]).filter(a=>a&&(a.typ==="urlaub"||a.typ==="krank"||a.typ==="abwesend")&&abwesenheitInKraft(a)&&a.von).forEach(a=>{
    const s=tagStart(a.von),e=tagStart(a.bis||a.von);
    if(!s||!e)return;
    for(let d=new Date(s);d<=e;d.setDate(d.getDate()+1)){const v=a.typ==="krank"?"Krank":(a.art||"Abwesend");map.set(absKey(a.name,d),v);norm.set(absKeyNorm(a.name,d),v);}});
  return map;}
export const isAbsent=(abs,name,date)=>date?(abs.get(absKey(name,date))||absNormIndex.get(abs)?.get(absKeyNorm(name,date))):null;

// ============================================================
//  13.08 · DÉFAUT n°341 — LE SAKRA MALADE COMPTAIT ENCORE.
//  (numéroté n°108 jusqu'au 26.08 : ce numéro portait DEUX défauts, et le
//   plus récent — celui-ci, `10c4b992` 13.08 00:46 — a bougé. Le n°108
//   reste au refus partiel du Kraftstoff, `a7f9f664` 12.08 22:14.)
//
//  S-013 : « le Sakra tombe malade — l'équipe PERD son Sakra → alerte
//  Sakra-fähig sur les candidats ».
//
//  L'assistant de planification calculait :
//
//      const hatSakra = team.some(p => isSakraFn(p.perDay[d].funktion));
//
//  Il ne regardait que la FONCTION PLANIFIÉE. Un Sakra déclaré malade garde
//  sa ligne au plan et sa fonction « 150 SA » — donc `hatSakra` restait vrai,
//  l'écran affichait « ⭐ Sakra ok », et **aucun candidat ne recevait la
//  pastille « Sakra-fähig »**. Précisément la situation où on en a besoin.
//
//  L'information manquante était à DIX LIGNES : la même fonction appelle
//  `isAbsent(abs, n, dd)` pour construire la liste « nicht frei ». La donnée
//  était là, personne ne l'interrogeait ici.
//
//  La personne EFFECTIVE d'une ligne est `abgerechnet || gemeldet` — le
//  remplaçant prime sur le remplacé (même convention que `weekEinsaetze`).
//  Un Ersatz déjà saisi rend donc son Sakra à l'équipe, sans rien réclamer.
// ============================================================
/** L'équipe d'un jour a-t-elle un Sakra RÉELLEMENT présent ?
 *  `abs` : la map des absences ; `datum` : le jour concerné (Date|null).
 *
 *  DÉCISION 12.08 (Proprietaire) : « **un BÜP ne peut pas remplacer un Sakra** ».
 *  On lit donc `isSakraFn` — codes 150 / 175 — et surtout PAS `traegtLn`, qui
 *  englobe les BÜP 325/350. Les deux notions se ressemblent et ne sont pas la
 *  même : le n°94 a établi que le BÜP PORTE le Leistungsnachweis comme le
 *  Sakra ; il n'en TIENT pas le poste pour autant. Élargir ici mettrait un BÜP
 *  en Sakra-fähig et laisserait partir une équipe sans Sakra en croyant
 *  l'avoir. */
export function teamHatSakra(team,d,{abs=null,datum=null}={}){
  return (team||[]).some(p=>{
    const pd=(p&&p.perDay&&p.perDay[d])||{};
    if(!isSakraFn(pd.funktion))return false;
    // Le remplaçant prime sur le remplacé : c'est LUI qui sera là.
    // W1 (29.09.2026) : la troisième copie de la règle est retirée — c'est
    // `effektiveZelle` qui la porte, et elle seule.
    const name=effektiveZelle(pd).name;
    // r35 B3 (27.10.2026, Écran-Tester) : un poste Sakra SANS NOM est une ligne
    // incomplète (`zeileUnvollstaendig`) — un poste à pourvoir n'est pas un Sakra
    // présent. Avant : « sans nom, la fonction fait foi » → « ⭐ Sakra ok » à tort.
    if(!name)return false;
    if(!abs||!datum)return true;             // sans absences connues, la fonction fait foi
    return !isAbsent(abs,name,datum);
  });
}

// ---------- ICS (mit Treffpunkt & Ansprechpartner) ----------
// ============================================================
//  21.08 · DÉFAUT n°320 — SIXIÈME SITE DE LA FAMILLE DU n°319.
//
//  « Ce nom désigne-t-il le même homme ? » Le n°319 a fait sortir la question
//  et lui a donné UNE autorité : `lib/format.js#gleicherName`. Il a corrigé
//  cinq sites. Son banc épinglait `export const gleicherName` — exact, et
//  trop étroit : il ne pouvait pas voir ceux qui ne l'importaient pas encore.
//
//  Celui-ci compare `e.name === name`, À L'OCTET PRÈS, et c'est le PIRE
//  endroit où le faire :
//
//      `e.name`  vient de la CELLULE DU PLAN — champ libre à datalist
//                (`App.jsx` l. 3618/3619, `input list="k2-manames"`).
//      `name`    vient des Stammdaten — le nom canonique.
//
//  Ses trois lecteurs sont l'écran du salarié lui-même :
//      App.jsx l. 8688  la liste de ses prochaines Schichten,
//      App.jsx l. 9027  le bloc « NÄCHSTE SCHICHT » de son Plan,
//      App.jsx l. 9083  `buildICS` — le calendrier qu'il charge sur son
//                       téléphone.
//
//  Et l'asymétrie est exactement celle du n°319 : `weekEinsaetze` (l. 247)
//  `clean` DÉJÀ le côté cellule ; le côté canonique, lui, arrive BRUT — la
//  comparaison échoue donc dès que le nom des Stammdaten porte un espace
//  surnuméraire. L'homme n'a alors plus AUCUNE Schicht à l'écran ni dans son
//  agenda, sans un mot, alors qu'il est bien au plan.
//
//  FAMILLE (i) — une porte de trop : la comparaison est plus stricte que le
//  fait ne l'exige. `einsaetzeImZeitraum`, 180 lignes plus haut, dans CE
//  fichier, sur CETTE donnée, répondait déjà `clean` : la convention
//  existait, ce site ne la lisait pas.
//
//  CE QUE CE CORRECTIF NE FAIT PAS, ET IL FAUT LE LIRE : `gleicherName` est
//  `clean` des deux côtés — donc SENSIBLE À LA CASSE. Une majuscule
//  différente tapée au plan continue d'effacer l'homme ici. Élargir à la
//  casse inventerait une règle métier — c'est la question `Q15` ouverte à
//  Proprietaire (`modules/kraftstoff/hooks.js` l. 167 y répond déjà autrement),
//  et elle ne se tranche pas ici.
// ============================================================
export function nextShifts(data,name,now=new Date(),mitAbgesagten=false){
  // Le MA doit VOIR ses Schichten planifiées même avant de les confirmer —
  // sinon il ne saurait pas quoi confirmer. Seule la PAIE attend la porte.
  // BUGS-947 · A.2 LL657-659 (route par L16) — UN LUNDI ILLISIBLE POSAIT UN
  // RENDEZ-VOUS EN 1970. `dayDate` rend `null` quand le lundi ou le jour ne se
  // lisent pas, `new Date(null)` vaut l'epoque UTC, et `buildICS` interroge
  // avec `now = new Date(0)` : la Schicht fantome passait donc le filtre et
  // entrait dans le fichier de calendrier du salarie, avec ses rappels. Un
  // jour qu'on ne sait pas lire n'est pas le 1er janvier 1970 : il n'est pas
  // une Schicht, et il se tait (meme regle que `dayDate` lui-meme, qui refuse
  // plutot que de fabriquer une Date invalide).
  return allEinsaetze(data).filter(e=>gleicherName(e.name,name)&&e.monday&&(geplanteSchicht(e)||(mitAbgesagten&&niemandVorOrt(e.status)))).map(e=>{
    const d=dayDate(e.monday,e.tag);if(!d)return null;
    const[von]=splitUhrzeit(e.uhrzeit);const t=parseHM(von||abZeit(e.uhrzeit)||"07:00");   // audit 11.11 (mod-lib M1) : « ab 09:00 » commence à 09:00, pas à 07:00
    const start=new Date(d);start.setHours(Math.floor(t/60),t%60,0,0);return{...e,start};})
    // Les jours illisibles partent ICI, et pas dans la fenetre des six heures :
    // le banc `agenten-zeit-anzeige-der-zeit.test.js` ① lit cette phrase-la
    // dans le texte du fichier, et effacer une mesure n'est pas reparer.
    .filter(Boolean)
    .filter(e=>e.start>=new Date(now.getTime()-6*36e5)).sort((a,b)=>a.start-b.start);}
const abZeit=(u)=>{const m=/^(?:ab\s+)?(\d{1,2})\s*[:hH.]\s*(\d{2})?$/i.exec(clean(u));return m&&+m[1]<=24&&+(m[2]||0)<=59?`${m[1]}:${m[2]||"00"}`:null;};export function icsStamp(d){const p=n=>String(n).padStart(2,"0");return`${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;}
// F-PLAN-10 · RFC 5545 §3.3.11 : dans une valeur TEXT (SUMMARY, DESCRIPTION,
// LOCATION), la contre-oblique, le point-virgule et la virgule s'échappent, et
// un saut de ligne s'écrit « \n ». Sans cela un Hinweis multi-ligne écrivait
// « END:VEVENT / BEGIN:VEVENT » dans le calendrier du salarié : un faux
// rendez-vous posé par un texte de la Dispo. Les CR/LF réels partent en « \n ».
export const icsText=(v)=>String(v??"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r\n|[\r\n]/g,"\\n");
// F-PLAN-10 · DTSTAMP est un UTC-DATE-TIME (RFC 5545 §3.8.7.2) : il se termine
// par Z. DTSTART/DTEND restent en heure locale flottante — l'Einsatz a lieu à
// 07:00 sur place, quel que soit le fuseau du téléphone.
export function icsStampUTC(d){const p=n=>String(n).padStart(2,"0");return`${d.getUTCFullYear()}${p(d.getUTCMonth()+1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;}
export function buildICS(name,data,hinweise,opt={}){   // AUDIT A1 : `opt.maId` — sous ma:homonym_rest_maid_1121, les Schichten de LA personne (naechsteSchichtenVon), pas celles de l'homonyme ; sans maId ou clé AUS : nextShifts par le nom, à l'identique
  const items=schichtenFuerIcs(data,name,opt),uidVon=(e)=>{const D=(((data.weeks[e.wi]||{}).blocks||[])[e.block]||{}).days;return sidFuer(D&&D[e.tag]&&D[e.tag].sid,e.weekTag,e.block,e.tag);};   // revue 11.11 (P001-4) : UID = sid de la Schicht (stable), les stornierte y sont, en CANCELLED sous leur UID
  // l-woche 6 (11.11.2026) : le même homme sur deux lignes du même Kasten le même jour = deux événements, deux UID (RFC 5545 : un UID = un événement). La 1re garde l'UID de la sid ; les suivantes prennent « -p<ligne> », stable tant que la ligne reste.
  const uidVu=new Set(),uidEins=new Map();items.forEach((e)=>{let u=uidVon(e);if(uidVu.has(u))u=`${u}-p${e.pi!=null?e.pi:uidVu.size}`;uidVu.add(u);uidEins.set(e,u);});
  let ics="BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Josan-Bahnbetrieb//Einsatzplanung//DE\r\n";
  items.forEach((e)=>{const[von,bis]=splitUhrzeit(e.uhrzeit);const s=new Date(e.start);
    const en=new Date(s);const ab=von?null:abZeit(e.uhrzeit),tb=parseHM(bis||"16:00"),tv=parseHM(von||"07:00");
    if(ab)en.setMinutes(en.getMinutes()+540);else{en.setHours(Math.floor(tb/60),tb%60,0,0);if(tb<=tv%1440)en.setDate(en.getDate()+1);}   // audit 11.11 (mod-lib M1/M2) : « ab HH:MM » garde les 9 h du défaut depuis SON heure ; « 24:00-06:00 » ne finit plus un jour trop tard
    const hw=hinweisFuer(hinweise,{tag:((data&&data.weeks&&data.weeks[e.wi])||{}).tag,wi:e.wi,bi:e.block});   // L-REFUS-7 · A#5/X5 : clé stable `tag|bi`, repli `wi_bi`
    // n°270 · 2e occurrence de la meme famille que planNachricht : le fichier
    // calendrier est l autre document qui dit au salarie « sois la ». Il naissait
    // de `nextShifts` -> `geplanteSchicht` -> `wirk.zaehlt`, donc VRAI pour un
    // « Ausfallschicht bezahlt » : le telephone posait un rendez-vous complet et
    // TROIS rappels (dont « Schicht MORGEN — PSA bereitlegen ») pour une Schicht
    // qui n a pas lieu. L evenement n est pas retire — un calendrier deja importe
    // ne se corrige que par le MEME UID — il est marque annule : STATUS:CANCELLED
    // est le mot de la norme iCalendar, les applications de calendrier le lisent.
    const faellt=niemandVorOrt(e.status);
    if(faellt){
      const grund=(e.wirk&&e.wirk.label)||e.status||"Ausfall";
      ics+=`BEGIN:VEVENT\r\nUID:josan-${slug(name)}-${uidEins.get(e)}@josan\r\nDTSTAMP:${icsStampUTC(new Date())}\r\nDTSTART:${icsStamp(s)}\r\nDTEND:${icsStamp(en)}\r\nSTATUS:CANCELLED\r\nSUMMARY:ENTFÄLLT: ${icsText(e.baustelle)}\r\nDESCRIPTION:${icsText(grund)} — bitte nicht anreisen.\r\nEND:VEVENT\r\n`;
      return;}
    // 21.10.2026, Wortlaut 552 : le calendrier est le troisième document que
    // le salarié reçoit de son app. Ansprechpartner, client et Hinweis de la
    // Dispo n'y entrent que pour Sakra, SAS et BÜP (`volleSchichtInfo`) ; la
    // fonction, le Treffpunkt, la PSA et les consignes restent chez tous.
    const voll=volleSchichtInfo(e.funktion,e.zweitfunktion);
    const desc=[`Funktion: ${e.funktion}`,e.tp?`Treffpunkt: ${e.tp}`:"",voll&&e.ap?`Ansprechpartner: ${e.ap}`:"",
      voll?`Kunde: ${e.kunde||"-"}${e.anr?` · A-Nr. ${e.anr}`:""}`:"",voll&&hw?`HINWEIS: ${hw}`:"","",
      "PSA:",...psaFor(data.stammdaten,e.funktion).map(x=>"• "+x),"","SICHERHEIT:",...safeFor(data.stammdaten,e.funktion).slice(0,4).map(x=>"• "+x)]
      .filter(Boolean).map(icsText).join("\\n");
    ics+=`BEGIN:VEVENT\r\nUID:josan-${slug(name)}-${uidEins.get(e)}@josan\r\nDTSTAMP:${icsStampUTC(new Date())}\r\nDTSTART:${icsStamp(s)}\r\nDTEND:${icsStamp(en)}\r\nSUMMARY:Schicht ${icsText(e.baustelle)} (${icsText(e.funktion)})\r\nLOCATION:${icsText((e.tp||e.baustelle).replace(/[,;]/g," "))}\r\nDESCRIPTION:${desc}\r\n`;
    ics+="BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Schicht in 3 Tagen\r\nTRIGGER:-P3D\r\nEND:VALARM\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Schicht MORGEN — PSA bereitlegen\r\nTRIGGER:-P1D\r\nEND:VALARM\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Schicht in 2 Stunden\r\nTRIGGER:-PT2H\r\nEND:VALARM\r\nEND:VEVENT\r\n";});
  return ics+"END:VCALENDAR\r\n";}
// l-woche 2c (11.11.2026, verdict A.chef-train train 31) : le fichier « Wecker laden » porte UN événement par Schicht —
// n°270 ⑨ et n°320 ⑦ le comptent. Les annulations des UID de POSITION des imports d'avant (josan-<name>-<i>) n'y
// entrent plus ; elles vivent ici, dans un fichier à part (« Kalender bereinigen »), qu'un écran peut offrir une fois.
export function buildICSAltBereinigung(name,data,opt={}){
  const items=schichtenFuerIcs(data,name,opt);let ics="BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Josan-Bahnbetrieb//Einsatzplanung//DE\r\n";
  items.forEach((e,i)=>{ics+=`BEGIN:VEVENT\r\nUID:josan-${slug(name)}-${i}@josan\r\nDTSTAMP:${icsStampUTC(new Date())}\r\nDTSTART:${icsStamp(new Date(e.start))}\r\nSTATUS:CANCELLED\r\nSUMMARY:Alter Eintrag (ersetzt)\r\nEND:VEVENT\r\n`;});
  return ics+"END:VCALENDAR\r\n";}
// M8 n°753 (22.11.2026) — LE FICHIER À PART N'ÉTAIT OFFERT PAR AUCUN ÉCRAN. Depuis l-woche 2c, « Wecker laden »
// n'annule plus les UID de position des imports d'avant, et aucun écran n'appelle buildICSAltBereinigung : un
// téléphone qui avait importé l'ancien fichier garde chaque Schicht en double. Sous la clé NEUVE AUS
// read_from["ics:alt_uid_bereinigung_1122"] === "an" (fiche docs/schalter/ics-alt-uid-bereinigung-1122.md),
// le fichier que l'ÉCRAN télécharge (buildICSWecker) = buildICS + les annulations de buildICSAltBereinigung, dans
// le MÊME VCALENDAR, avant END:VCALENDAR. buildICS lui-même ne change pas : il garde UN événement par Schicht
// (n°270 ⑨, n°320 ⑦, l-woche 2c). Une annulation dont l'UID est déjà dans le fichier n'entre pas (RFC 5545 : un
// UID = un événement). AUS : buildICSWecker rend buildICS, octet pour octet.
export const ICS_ALT_UID_BEREINIGUNG_SCHALTER="ics:alt_uid_bereinigung_1122";
export function icsAltUidBereinigungAn(){try{return schalterKarteAn(ICS_ALT_UID_BEREINIGUNG_SCHALTER)===true;}catch{return false;}}
export function buildICSWecker(name,data,hinweise,opt={}){
  const ics=buildICS(name,data,hinweise,opt);
  if(!icsAltUidBereinigungAn())return ics;
  const da=new Set([...ics.matchAll(/\r\nUID:([^\r\n]*)/g)].map((m)=>m[1]));
  const alt=buildICSAltBereinigung(name,data,opt).split("BEGIN:VEVENT\r\n").slice(1).map((v)=>"BEGIN:VEVENT\r\n"+v.replace(/END:VCALENDAR\r\n$/,""))
    .filter((v)=>{const u=(/^UID:([^\r\n]*)/m.exec(v)||[])[1];return u&&!da.has(u);});
  const ende="END:VCALENDAR\r\n";
  return ics.slice(0,ics.length-ende.length)+alt.join("")+ende;}

// ------------------------------------------------------------
//  L-REFUS-7 · A#5/X5 (12.11.2026) — LA NOTE DE KASTEN GLISSAIT DE SEMAINE.
//  Les Hinweise étaient rangés sous `${wi}_${bi}` : `wi` est le RANG de la
//  semaine dans la liste. Ajouter, copier ou supprimer une semaine décale les
//  rangs, et la note passait sur la semaine voisine (WhatsApp, ICS, Kaskade).
//  Clé stable : `${week.tag}|${bi}` (même forme que les clés de Kasten).
//  Lecture : la clé stable d'abord ; si elle n'existe pas, l'ancienne `wi_bi`
//  (données déjà stockées). Rien n'est effacé.
// ------------------------------------------------------------
const hinweisTag=(tag)=>String(tag==null?"":tag).trim();
export function hinweisSchluessel(tag,bi){const t=hinweisTag(tag);return t?`${t}|${bi}`:null;}
export function hinweisFuer(hinweise,{tag,wi,bi}={}){
  const h=hinweise&&typeof hinweise==="object"?hinweise:{};const s=hinweisSchluessel(tag,bi);
  if(s&&Object.prototype.hasOwnProperty.call(h,s))return h[s]==null?"":h[s];
  if(wi!=null&&wi>=0){const a=h[`${wi}_${bi}`];if(a!=null)return a;}
  return "";}
/** Ajoute la clé stable de chaque ancienne clé `wi_bi`, lue dans l'ordre ACTUEL
 *  des semaines. À passer avant tout geste qui décale les rangs. Les anciennes
 *  clés restent (rien n'est effacé) ; une clé stable déjà posée n'est pas écrasée. */
export function hinweiseStabilisieren(hinweise,weeks){
  const h=hinweise&&typeof hinweise==="object"?hinweise:{};const out={...h};const w=Array.isArray(weeks)?weeks:[];
  for(const [k,v] of Object.entries(h)){const m=/^(\d+)_(\d+)$/.exec(k);if(!m)continue;
    const s=hinweisSchluessel((w[+m[1]]||{}).tag,+m[2]);if(s&&!Object.prototype.hasOwnProperty.call(out,s))out[s]=v;}
  return out;}
