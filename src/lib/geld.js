import { clean, euro } from "./format.js";
// 03.09.2026 (Q23) — `dayDate` + `isoDay` : la SEULE façon de donner un jour de
// calendrier à un Einsatz, qui ne porte qu'un INDEX de jour (0..6) et le lundi de
// sa semaine. Deux fabricants d'une même date finissent toujours par diverger.
import { revDate, dayDate, isoDay, tagStart, tagEnde } from "./dates.js";
import { lohnVoll, ZUSCHLAG_DEF, maByName, vmaRegelAm, mitUezTagesVorlauf, istEinsatz, konstatOffen } from "./lohn.js"; import { vmaJeTagSammler } from "./vmaJeTag1225.js"; import { beitragsfreiVon } from "./beitragsfrei1225.js";
import { allEinsaetze, weekEinsaetze, allEinsaetzeGemerkt } from "./woche.js"; import { weekEinsaetzeGemerkt } from "./weekEinsaetzeCache.js";   /* 23.12 : `planGemerkt` (geldGeteilt1223.js) : les semaines inchangées ne se redéplient pas */ import { lohnMineurAn, LOHN_MINEURS } from "./lohnMineurs.js";   // D1 (13.11) : lohn:uez_je_tag, AUS par défaut
import { mitNamenAusStamm } from "./namenAusPlan1225.js"; import { doppelzeilenVon } from "../modules/lohn/doppelzeile.js"; import { distanceKm } from "./geo.js"; import { durchziehen } from "./inSchritten1223.js";
// R08 (02.09.2026, agents) : la SEULE porte autorisée vers une adresse de
// chantier — elle rend "" quand l'adresse manque, jamais le nom du chantier.
import { baustellenAdresse } from "./baustellen-adresse.js"; import { normFunktion } from "./funktionen.js"; import { fuelVerbrauch, fuelZielMitTreffpunkt, FLOTTE_FUELWK_SCHALTER } from "./fuelwkTreffpunkt.js"; import { schalterAn as fuelwkSchalterAn } from "./schalterKarte.js";   // KS-12 · F-01/F-02 (AUS flotte:fuelwk_treffpunkt) ; lecteur pur T40 B, pas backendFlag

export const AUSGABE_TYPEN=["Schulung/Fortbildung","Kraftstoff","Verpflegung","Ausrüstung/PSA","Unterkunft","Lohn/Gehalt","Versicherung","Sonstiges"];
export const FIN_DEF={rechnungen:[],ausgaben:[],margeZiel:20,matpreise:{},kostenmodell:[],reglinks:{},regZeit:{}};const fnLesen=(x)=>(x&&x.funktion?{...x,funktion:normFunktion(x.funktion)||x.funktion}:x); // 21.10.2026 (Wortlaut 553) : une Pauschale ou une Ausgabe « 200 ARB » vise le 200 HELFER des Schichten
export const normFin=(f)=>({...FIN_DEF,...(f||{}),rechnungen:(f&&f.rechnungen)||[],ausgaben:((f&&f.ausgaben)||[]).map(fnLesen),
  matpreise:(f&&f.matpreise)||{},kostenmodell:((f&&f.kostenmodell)||[]).map(fnLesen),reglinks:(f&&f.reglinks)||{},regZeit:(f&&f.regZeit)||{}});
export const KM_EINHEIT={h:"€/Stunde",tag:"€/Einsatztag",monat_ma:"€/Monat je MA",jahr_ma:"€/Jahr je MA",auto_tag:"€/Auto-Einsatztag"};
export const KM_KAT=["Ausbildung/Fortbildung","PSA/Kleidung","Schuhe","Sicherheitsausrüstung","Verpflegung","Fahrzeug (Leasing/Vers./Steuer)","Handy/Funk","Sonstiges"];
// ---------- Geld-Motor (V12): Register (eingegangenes Netto) + A-Nummer + Rechnungs-Nr am Kasten ----------
// Statut « storniert » d'une facture Rechnungsausgang : racine « storn » (storniert, storno, stornierung…), insensible à la casse.
export const isRegStorno=(s)=>String(s||"").toLowerCase().startsWith("storn");
// Nom de Baustelle normalisé (trim + minuscules + espaces compactés) pour l'appariement facture ↔ chantier
export const nrmBst=(s)=>String(s==null?"":s).trim().toLowerCase().replace(/\s+/g," ");
// Une facture peut porter PLUSIEURS A-Nummern (Sammelrechnung « A-2270, A-2280 »).
// On matche CHAQUE A-Nummer, pas la chaîne entière (Wortlaut 18.07).
const splitAnrs=(s)=>new Set(String(s||"").split(/[,;/]/).map(x=>clean(x)).filter(Boolean));
// ------------------------------------------------------------
//  19.08 — DEFAUT n°274 · UNE FACTURE POSEE SUR DEUX CHANTIERS,
//  ET PERSONNE N'EST PREVENU (Wortlaut 155, seconde moitie).
//
//  Mesure a l'ecran : `RK-2026-3` (337,80 EUR) posee sur P-TEST17-STORNO
//  PUIS sur P-TEST48-ZUSCHLAG. `alloc` a coupe le montant au prorata des
//  minutes nettes — 225,20 / 112,60 — et QUATRE surfaces ont menti sans
//  un mot : les deux cartes de Kosten & Erloese annoncaient chacune
//  « im Register: 337,80 EUR eingegangen » en n'en recevant qu'une
//  fraction ; le LN listait DEUX lignes a 338 EUR (676 EUR affiches pour
//  338 EUR encaisses) ; le Postfach affichait la facture entiere.
//
//  La garde `istMultiChantier` du module LN existait deja mais ne pouvait
//  pas voir ce cas : elle compte les Baustellen que la LIGNE DU REGISTRE
//  *matche* (A-Nummer ou nom), pas les Kaesten ou un humain a ECRIT le
//  numero a la main. Famille (ii) — une valeur que personne ne relit.
//
//  On NOMME, on ne resout pas : le Wortlaut exige que l'ecart soit
//  VISIBLE, jamais tranche en silence.
//
//  DEUX CAS QUI NE SE RESSEMBLENT PAS, et le discriminant :
//   · un chantier qui court sur DEUX SEMAINES a deux Kaesten portant la
//     meme facture — c'est normal, et le prorata est meme le bon calcul.
//     On compare donc des NOMS DE CHANTIER distincts, pas des Kaesten.
//   · une Sammelrechnung assumee se declare elle-meme (plusieurs
//     A-Nummern sur la ligne, ou drapeau `sammel`) : elle a le droit de
//     couvrir plusieurs chantiers, on ne lui crie pas dessus.
// ------------------------------------------------------------
/** Sammelrechnung declaree par la ligne du registre elle-meme.
 *  AUTORITE UNIQUE : `modules/ln/rechnung.js` la re-exporte sous son nom
 *  historique plutot que d'en ecrire une seconde (lecon du n°267). */
export const istSammelZeile=(row)=>splitAnrs(row&&row.anr).size>1||!!(row&&row.sammel);
// ------------------------------------------------------------
//  28.10.2026 · EXT-05b — DIE GUTSCHRIFT MINDERT DEN ERLÖS, NIE ZWEIMAL.
//
//  Inhaber-Entscheid du 28.10.2026 (Koordinator PR #6) : « Eine Gutschrift
//  (negativer Betrag), die einer Ursprungsrechnung oder einer Baustelle
//  zugeordnet ist, mindert deren Erlös. Ausnahme : Sie ist schon im
//  eingegangenen Betrag abgezogen. Es darf keine doppelte Minderung geben,
//  die Erkennung muss belegt sein. »
//
//  Jusqu'ici `buildGeld` sautait toute ligne a `eingNetto <= 0` : un avoir ne
//  minderait rien — et un avoir que le registre porte en MONTANT POSITIF avec
//  le statut « Gutschrift » entrait meme comme Erlös.
//
//  LA DETECTION. Le Erlös de la maison est l'argent ENCAISSE (`eingNetto`).
//  Quand la facture d'origine a deja un manque (netto − encaisse), ce manque
//  explique l'avoir d'abord : jusqu'a sa hauteur, l'avoir est « schon
//  abgezogen ». Seul le reste mindert, et jamais en dessous de zero. Pour
//  chaque facture d'origine : Erlös = min(encaisse, netto − avoirs). Sans
//  `netto` lisible, aucun manque n'est prouve : l'avoir mindert en entier.
//
//  LES DEUX PREDICATS vivent ici depuis le 28.10 : `buildGeld` les lit, et
//  `modules/ln/rechnung.js` les re-exporte sous leur nom (lecon du n°267 —
//  une regle, une maison ; meme geste que `istSammelZeile`).
// ------------------------------------------------------------
/** Avoir / Gutschrift : statut explicite ou montant negatif. */
export function istGutschrift(row){
  if(!row)return false;
  const s=String(row.status||"").toLowerCase();
  if(/gutschr|avoir|gut\.?\s|storno-?gut/.test(s))return true;
  return Number(row.netto)<0||Number(row.eingNetto)<0||Number(row.brutto)<0;}
/** R3.3 · Koordinator-Entscheid — DER BEZUG EINER GUTSCHRIFT. Das Register
 *  hat keine eigene Spalte dafür. Gelesen wird : (1) eine Rechnungsnummer des
 *  Registers, die im Status oder im Baustellen-Text der Gutschrift steht
 *  (« Gutschrift zu 26001 ») ; sonst (2) die Rechnungen derselben A-Nummer
 *  (weder Storno noch Gutschrift). Rend die Nummern, `[]` wenn unbekannt —
 *  nie eine erfundene. */
export function gutschriftBezug(row,rows){
  if(!row)return [];
  const eigene=clean(row.nr);
  const andere=(rows||[]).filter(r=>r&&clean(r.nr)&&clean(r.nr)!==eigene&&!isRegStorno(r.status)&&!istGutschrift(r));
  const text=`${row.status||""} ${row.baustelle||""}`;
  // Die Nummer als ganzes Wort : « 2600 » steckt nicht in « 26001 ».
  const nennt=(nr)=>text.split(/[^\w-]+/).some(w=>w===nr);
  const genannt=andere.filter(r=>nennt(clean(r.nr)));
  if(genannt.length)return [...new Set(genannt.map(r=>clean(r.nr)))];
  const a=new Set([...splitAnrs(row.anr)].map(x=>x.toLowerCase()));
  if(!a.size)return [];
  return [...new Set(andere.filter(r=>[...splitAnrs(r.anr)].some(x=>a.has(x.toLowerCase()))).map(r=>clean(r.nr)))];}
const zahlOderNull=(v)=>(v==null||String(v).trim()===""||!Number.isFinite(Number(v)))?null:Number(v);
const inCt=(v)=>Math.round((Number(v)||0)*100);
/** `total` cents repartis selon les poids, plus grands restes d'abord (somme exacte). */
function verteileCt(total,gewichte){
  const sum=gewichte.reduce((s,g)=>s+g,0);if(!sum||!total)return gewichte.map(()=>0);
  const roh=gewichte.map(g=>total*g/sum),teile=roh.map(Math.floor);
  let rest=total-teile.reduce((s,x)=>s+x,0);
  roh.map((x,i)=>[x-teile[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).forEach(([,i])=>{if(rest>0){teile[i]++;rest--;}});
  return teile;}
/** Ce que les Gutschriften du registre retirent a chaque facture d'origine.
 *  Rend `{ jeZeile: Map(ligne → cents), ohneBezug: [{row, ct, eintrag}], liste }` ;
 *  `liste` est la preuve : par avoir, son Bezug, ce qui etait deja abgezogen,
 *  ce qui mindert, et ce qui reste sans effet. Le Bezug : `gutschriftBezug`,
 *  sinon les factures de la meme Baustelle (nom normalise). */
export function gutschriftenMindern(reg){
  const rows=(reg||[]).filter(Boolean);
  const rechnungen=rows.filter(r=>clean(r.nr)&&!isRegStorno(r.status)&&!istGutschrift(r));
  const restFehl=new Map(),restEing=new Map(),jeZeile=new Map(),abJeZeile=new Map();   // ST-07 : abJeZeile = ce qui est « schon abgezogen » sur chaque facture (cents)
  rechnungen.forEach(r=>{const eing=Math.max(0,inCt(r.eingNetto));const n=zahlOderNull(r.netto);
    restEing.set(r,eing);restFehl.set(r,n==null?0:Math.max(0,inCt(n)-eing));});
  const liste=[],ohneBezug=[];
  rows.filter(r=>istGutschrift(r)&&!isRegStorno(r.status)).forEach(g=>{
    const n=zahlOderNull(g.netto);const betrag=Math.abs(inCt(n!=null&&n!==0?n:g.eingNetto));
    const bezugNr=gutschriftBezug(g,rows);
    let B=rechnungen.filter(r=>bezugNr.includes(clean(r.nr)));
    if(!B.length&&nrmBst(g.baustelle)){const bn=nrmBst(g.baustelle);B=rechnungen.filter(r=>nrmBst(r.baustelle)===bn);}
    const eintrag={nr:clean(g.nr),betrag:betrag/100,bezug:[...new Set(B.map(r=>clean(r.nr)))],schonAbgezogen:0,minderung:0,ohneWirkung:0};
    liste.push(eintrag);
    if(!B.length){eintrag.minderung=betrag/100;ohneBezug.push({row:g,ct:betrag,eintrag});return;}
    // (1) le manque de la facture d'origine explique l'avoir d'abord : « schon abgezogen »
    let ab=0;
    for(const r of B){const t=Math.min(restFehl.get(r),betrag-ab);if(t>0){restFehl.set(r,restFehl.get(r)-t);ab+=t;abJeZeile.set(r,(abJeZeile.get(r)||0)+t);}}
    // (2) le reste mindert l'argent encaisse, au prorata, jamais sous zero
    const offen=betrag-ab;const m=Math.min(offen,B.reduce((s,r)=>s+restEing.get(r),0));
    const teile=verteileCt(m,B.map(r=>restEing.get(r)));
    B.forEach((r,i)=>{if(!teile[i])return;restEing.set(r,restEing.get(r)-teile[i]);jeZeile.set(r,(jeZeile.get(r)||0)+teile[i]);});
    Object.assign(eintrag,{schonAbgezogen:ab/100,minderung:m/100,ohneWirkung:(offen-m)/100});});
  return {jeZeile,abJeZeile,ohneBezug,liste};}
/** Kaesten portant EXPLICITEMENT une Rechnungs-Nr. : nr → [{wi,bi,key,titel,tag}]. */
export function kaestenJeRechnungsNr(data){
  const m={};
  ((data&&data.weeks)||[]).forEach((w,wi)=>(((w&&w.blocks)||[]).forEach((b,bi)=>{
    const nr=clean((b&&b.rechnr)||"");if(!nr)return;
    const titel=(b.titles&&b.titles.find(Boolean))||("Baustelle "+(bi+1));
    (m[nr]=m[nr]||[]).push({wi,bi,key:`${w.tag}|${bi}`,titel,tag:w.tag});})));
  return m;}
/** La MEME facture sur PLUSIEURS chantiers distincts, hors Sammelrechnung
 *  assumee. Rend nr → {nr, baustellen:[titres], kaesten:[…]}. */
export function doppelteZuordnung(data,rechnreg){
  const rows=(rechnreg&&rechnreg.rows)||(Array.isArray(rechnreg)?rechnreg:[]);
  const byNr={};rows.forEach(r=>{if(r&&r.nr!=null)byNr[clean(r.nr)]=r;});
  const alle=kaestenJeRechnungsNr(data);const out={};
  Object.keys(alle).forEach(nr=>{
    const kaesten=alle[nr];
    const namen=[];const gesehen=new Set();
    kaesten.forEach(k=>{const n=nrmBst(k.titel);if(!n||gesehen.has(n))return;gesehen.add(n);namen.push(k.titel);});
    if(namen.length<2)return;                       // un seul chantier (meme sur plusieurs semaines) : normal
    if(istSammelZeile(byNr[nr]))return;             // Sammelrechnung assumee : normal
    out[nr]={nr,baustellen:namen,kaesten};});
  return out;}
/** Les AUTRES chantiers qui portent la meme facture que `titel`. */
export function doppeltMitFuer(doppelt,nr,titel){
  const d=(doppelt||{})[clean(nr||"")];if(!d)return [];
  const eigen=nrmBst(titel||"");
  return d.baustellen.filter(b=>nrmBst(b)!==eigen);}
// ------------------------------------------------------------
//  19.08 — DEFAUT n°278 · LA QUATRIEME PORTE (Wortlaut 155).
//
//  La clause nomme TROIS endroits d'affectation facture -> chantier et exige
//  qu'ils soient « LE MEME acte, avec la meme trace ». La carte de chantier de
//  « Kosten & Erloese » en porte une QUATRIEME, que la campagne n'avait jamais
//  jouee : « 2 · Manuell — Betrag fuer Einsatzzeitraum eintragen ». Elle ecrit
//  une facture dans `fin.rechnungen`, un canal que NI le Baustellen-Postfach NI
//  le module LN ne lisent. Famille (ii) — une valeur que personne ne relit.
//
//  Mesure en production le 19.08 sur P-TEST17-STORNO : 500,00 EUR saisis a la
//  main font passer le chantier de VERLUST -88,00 EUR a GEWINN 412,00 EUR ;
//  le Postfach coche son RE et ecrit sur la MEME page « Noch keine Rechnung
//  zugeordnet » ; le module LN reste a « ZUGEORDNET (0) » et range le chantier
//  dans « OHNE RECHNUNG IM REGISTER » ; le Verlauf « wer hat was getan » ne
//  bouge pas d'une ligne (500 entrees, 32 aujourd'hui, avant comme apres).
//
//  Une autorite unique, donc, plutot qu'un troisieme filtre recopie : la carte,
//  le Postfach et le LN posent la meme question et recoivent la meme reponse.
//  Le nom du chantier est compare NORMALISE (`nrmBst`) — le Postfach et la
//  carte n'ecrivent pas toujours la casse de la meme facon.
// ------------------------------------------------------------
/** Factures saisies A LA MAIN qui portent sur ce chantier : par nom de
 *  chantier ou par A-Nummer. `anrs` = iterable d'A-Nummern du Kasten. */
export function manuelleRechnungenFuer(fin,{title,anrs}={}){
  const rows=(fin&&fin.rechnungen)||[];
  const eigen=nrmBst(title||"");
  const anrSet=new Set([...(anrs||[])].map(a=>clean(a)).filter(Boolean));
  return rows.filter(r=>{
    if(!r)return false;
    if(eigen&&nrmBst(r.baustelle)===eigen)return true;
    return !!(clean(r.anr)&&anrSet.has(clean(r.anr)));});}
// ------------------------------------------------------------
//  n°280 — QUELS NUMEROS VIVENT DANS LE REGISTRE.
//
//  La regle « une saisie manuelle qui porte le numero d'une facture VIVANTE du
//  Rechnungsausgang ne compte pas une seconde fois » existe depuis longtemps —
//  mais elle vivait CACHEE dans la boucle de `buildGeld` (`usedNr.add`). Un
//  consommateur qui ne passe pas par le moteur d'argent — l'export DATEV — ne
//  pouvait donc pas l'appliquer sans la recopier, c'est-a-dire sans creer une
//  seconde regle qui derive le jour ou la premiere change.
//
//  Une regle, une maison : elle a maintenant un nom et un seul corps.
//  `storniert` = pas d'argent, donc son numero ne bloque rien (meme lecture
//  qu'au moteur, ou le `return` sur storno precede l'enregistrement).
// ------------------------------------------------------------
/** Numeros de facture VIVANTS du Rechnungsausgang importe (storno exclus).
 *
 *  l-revue-b (11.11.2026) — LES DEUX COTES SE COMPARENT DE LA MEME FACON.
 *  Cet ensemble rangeait le numero BRUT du registre, alors que ses TROIS
 *  consommateurs comparent une valeur NETTOYEE : `buildGeld` l.369
 *  (`clean(String(r.nr||r.anr||""))`), `export/datev.js` l.320
 *  (`[r.nr, r.anr].map(clean)`) et `globalSuche.js` l.258. Le registre vient
 *  d'un IMPORT : une cellule « 26001 » entouree d'espaces, ou portant une
 *  espace insecable, est ordinaire. La garde ne reconnaissait alors plus la
 *  facture, et la saisie manuelle comptait une SECONDE fois.
 *
 *  MESURE : registre «   26001   » + la meme facture saisie a la main a
 *  500,00 EUR → Erloes 1000,00 EUR pour 500,00 EUR encaisses, et la ligne
 *  manuelle sortait EN PLUS dans le Buchungsstapel DATEV. C'est la famille du
 *  defaut S063-4, deja paye une fois sur ce meme garde-fou (« le CA remis au
 *  Steuerberater etait double sur cette ligne »).
 *
 *  Le nettoyage est celui de la maison (`format.js#clean`), le meme que les
 *  trois consommateurs appliquent a leur cote : une regle, une maison. Un
 *  numero vide n'entre pas — « inconnu » n'est pas un numero, et chaque garde
 *  teste `nr &&` d'abord. */
export function registerNummern(reg){
  const s=new Set();
  (reg||[]).forEach(r=>{if(!r||isRegStorno(r.status))return;const nr=clean(r.nr);if(nr)s.add(nr);});
  return s;}
// ------------------------------------------------------------
//  n°278, balayage de famille — LA REGLE DE PERIODE SORT DE L'ECRAN.
//
//  « A quels Kaesten ce numero de facture doit-il aller ? » se decidait dans
//  `App.jsx#propagateNr`, avec sa PROPRE comparaison de bornes : `revDate(iso)`
//  rend minuit UTC, soit 02:00 LOCALE en ete, quand une Schicht naît a minuit
//  locale. Elle tombait donc AVANT sa propre borne de debut — et la periode que
//  la carte PRE-REMPLIT (von = bis = le jour de l'Einsatz) etait justement la
//  seule qui ne pouvait jamais correspondre. Le piege a ete nomme le 11.08
//  (`lib/dates.js#tagStart`) et repare le meme jour dans la boucle manuelle
//  ci-dessous ; cette troisieme ecriture, elle, est restee nue jusqu'ici.
//
//  Une regle, une maison. Les bornes passent par `tagStart`/`tagEnde`.
// ------------------------------------------------------------
/** Kaesten ENCORE VIDES a marquer pour une facture : chantier (`titel`) et/ou
 *  A-Nummer, borne au Leistungszeitraum [von,bis] (jours LOCAUX).
 *  @param valid Einsaetze retenus (`buildGeld(...).valid`).
 *  @returns [{wi,bi,wtag,title}] — vide si aucun critere n'est donne. */
export function kaestenFuerZeitraum(data,valid,{anr,von,bis,titel}={}){
  const v=von?tagStart(von):null,b2=bis?tagEnde(bis):null;
  const anrC=clean(anr||"");const tit=titel||"";
  if(!anrC&&!v&&!b2&&!tit)return [];
  const hit={};
  (valid||[]).forEach(e=>{
    if(tit&&e.baustelle!==tit)return;
    if(anrC&&e.anr!==anrC)return;
    if(v&&e.date<v)return;
    if(b2&&e.date>b2)return;
    (hit[e.wi]=hit[e.wi]||new Set()).add(e.block);});
  const ziele=[];
  Object.entries(hit).forEach(([wiK,blocks])=>{
    const wi=+wiK;const wk=((data&&data.weeks)||[])[wi];if(!wk)return;
    [...blocks].forEach(bi=>{const b=(wk.blocks||[])[bi];
      if(!b||clean(b.rechnr||""))return;   // seul un Kasten ENCORE vide reçoit le numero
      ziele.push({wi,bi,wtag:wk.tag,title:((b.titles||[]).find(Boolean))||tit||("Baustelle "+(bi+1))});});});
  return ziele;}
export function buildGeld(data,fin,opts){return durchziehen(buildGeldSchritte(data,fin,opts));} export function* buildGeldSchritte(data,fin,opts){   // 23.12 : le même calcul, étape par étape (statistik/geldGeteilt1223.js)
  const sd=data.stammdaten;const F=normFin(fin);
  const O=opts||{};
  const fuelwk=O.fuelwk||{};const istMap=O.ist||{};
  const reg=(O.rechnreg&&O.rechnreg.rows)||[];
  let all=mitNamenAusStamm((O.planGemerkt?allEinsaetzeGemerkt:allEinsaetze)(data),sd).map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date);yield;
  let valid=all.filter(e=>e.wirk.zaehlt&&e.net>0);
  const rnProp={};
  data.weeks.forEach((w)=>{let we=null;w.blocks.forEach((b,bi)=>{const rn=clean(b.rechnr||"");if(!rn)return;   // statistik P1 (10.11.2026) : les Einsätze de la semaine se déplient UNE fois, plus une fois par Kasten numéroté
    (we||(we=(O.planGemerkt?weekEinsaetzeGemerkt:weekEinsaetze)(w))).filter(e=>e.block===bi&&e.wirk.zaehlt).forEach(e=>{if(e.anr)rnProp[e.baustelle+"|"+e.anr]=rn;});});});
  const schichtNr=O.schichtRechnung||null;const wd=schichtNr&&Object.getOwnPropertyDescriptor(schichtNr,Symbol.for("josan.erloes.weitereNr"));const schichtWeitere=(wd&&wd.value)||null;const weitereOf=schichtWeitere?(e)=>schichtWeitere[e.weekTag+"|"+e.block+"|"+e.tag]||null:null;const rnOf=(e)=>{   /* HOTFIX 13.11 (propriétaire) : PLUSIEURS factures par Schicht — les numéros après le premier (erloesSchicht.js#schichtRechnungKarte, interrupteur rechnung.register_v5) indexent aussi l'Einsatz ; chaque facture se répartit UNE fois sur toutes ses Schichten */const b=data.weeks[e.wi]&&data.weeks[e.wi].blocks[e.block];const sn=schichtNr&&clean(schichtNr[e.weekTag+"|"+e.block+"|"+e.tag]||"");if(sn)return sn;   // QCM A1 (K1-ERLOES) : la Nr. posée sur la SCHICHT (`<weekTag>|<bi>|<d>`, modules/ln/erloesSchicht.js) passe devant celle du Kasten
    const own=clean((b&&b.rechnr)||"");return own||rnProp[e.baustelle+"|"+e.anr]||"";};
  // ------------------------------------------------------------
  //  12.08 — UNE ALARME QUI CRIE 324 NE DIT PLUS RIEN.
  //
  //  La liste des factures non rattachees, rendue visible le meme jour,
  //  a immediatement affiche 324 lignes : le registre couvre 2025 et
  //  au-dela, alors que seules deux semaines de 2026 sont chargees. Ces
  //  factures-la n'ont jamais eu la moindre chance de trouver un jour —
  //  ce n'est pas un defaut de rattachement, c'est une semaine absente.
  //
  //  On distingue donc les deux : `imBereich` marque celles qui AURAIENT
  //  pu correspondre — periode chevauchant les semaines chargees, ou
  //  chantier present dans le plan. L'ecran alarme sur celles-la, et
  //  compte les autres a voix basse.
  // ------------------------------------------------------------
  const alleTage=all.map(e=>e.date).filter(Boolean).sort((a,b)=>a-b);
  const spanVon=alleTage[0]||null, spanBis=alleTage[alleTage.length-1]||null;
  const bekannteBst=new Set(all.map(e=>nrmBst(e.baustelle)).filter(Boolean));
  const imBereich=(von,bis,baustelle)=>{
    if(clean(baustelle)&&bekannteBst.has(nrmBst(baustelle)))return true;
    if(!spanVon||!spanBis)return false;
    const v=von?revDate(von):null, b=bis?revDate(bis):null;
    if(!v&&!b)return false;              // sans periode ni chantier connu : hors de portee
    return (b||v)>=spanVon && (v||b)<=spanBis;};
  const erloes={};const unmatched=[];const forderungen=[];
  // 28.10.2026 · EXT-05b — D'OU VIENT L'ARGENT D'UN EINSATZ : par facture
  // (`erloesQuellen[id][nr]`). La ligne du Rechnungsabgleich lit cette
  // autorite au lieu de recompter : Teilrechnungen de la meme A-Nummer,
  // Gutschrift deja deduite, part d'une Sammelrechnung — le meme euro que
  // la Statistik (Wortlaut 155 : une seule autorite pour les trois ecrans).
  const erloesQuellen={};
  const usedNr=registerNummern(reg);let vIxCache=null;const vIx=()=>vIxCache||(vIxCache=einsatzIndex(valid,rnOf,weitereOf));   // n°280 : la meme regle que l'export DATEV · statistik P1 : chaque facture relisait TOUS les Einsätze (factures × Einsätze, `clean` compris) — un index, bâti une fois, à la première facture
  const alloc=(betrag,base,nr="")=>{const tot=base.reduce((s,e)=>s+e.net,0);if(!tot)return false;
    base.forEach(e=>{const t=betrag*e.net/tot;erloes[e.id]=(erloes[e.id]||0)+t;
      const q=erloesQuellen[e.id]||(erloesQuellen[e.id]={});const k=clean(nr)||"manuell";q[k]=(q[k]||0)+t;});return true;};
  // 28.10.2026 · EXT-05b — la base d'une ligne du registre, sortie de la
  // boucle telle quelle : la Gutschrift sans facture d'origine la demande aussi.
  const basisVon=(r)=>{
    // l-revue-b (11.11.2026) — LE NUMERO DU REGISTRE SE CHERCHE NETTOYE.
    // L'index est bati sur `rnOf(e)`, qui rend `clean(b.rechnr)`
    // (`einsatzIndex` l.665) ; ce numero-ci arrive d'un IMPORT. Cherche brut,
    // il manquait son Kasten des qu'une espace tramait, et l'affectation que
    // ce fichier promet deux lignes plus bas — « Rechnungs-Nr am Kasten =
    // massgebliche, explizite Zuordnung → greift IMMER » — ne s'appliquait
    // PAS DU TOUT : la facture tombait sur les suppositions, et sans elles
    // finissait « non rattachee ». MESURE : registre «   26001   », numero
    // 26001 pose sur le Kasten → Erloes 0,00 EUR au lieu de 500,00 EUR.
    // Meme decalage que celui de `registerNummern`, au second endroit.
    const rNr=clean(r.nr);
    // Les deux cartes ci-dessous sont ECRITES par les ecrans, avec le numero
    // qu'ils avaient : on essaie donc le brut PUIS le nettoye. Cela n'ajoute
    // que des correspondances, et n'en perd aucune.
    const ov=F.regZeit[r.nr]||F.regZeit[rNr]||null;const hasOv=!!(ov&&(ov.von||ov.bis));
    // JOSAN-V2-L02 — LA TOLERANCE D'UN JOUR DONNAIT DU CA AU LENDEMAIN.
    // `revDate` rend minuit UTC, soit 02:00 locale en ete ; la tolerance de
    // +-86399000 ms posee par-dessus faisait entrer le jour APRES `bis` (et la
    // veille de `von`) dans le Leistungszeitraum. Meme regle que la boucle
    // manuelle ci-dessous et que `kaestenFuerZeitraum` : les bornes sont les
    // jours LOCAUX, du premier instant de `von` au dernier instant de `bis`.
    const von=ov&&ov.von?tagStart(ov.von):(r.von?tagStart(r.von):null),bis=ov&&ov.bis?tagEnde(ov.bis):(r.bis?tagEnde(r.bis):null);
    const inZ=(e)=>{if(von&&e.date<von)return false;
      if(bis&&e.date>bis)return false;return true;};
    // 1) Rechnungs-Nr am Kasten = maßgebliche, explizite Zuordnung → greift IMMER; der Leistungszeitraum begrenzt nur, wenn er manuell überschrieben wurde
    const byNr=vIx().nr.get(rNr)||[];
    let base=byNr.length?(hasOv?byNr.filter(inZ):byNr):[];
    // 2) Sonst automatische Vermutungen (A-Nummer / manuelle Verknüpfung / Baustellen-Name) — hier gilt der Leistungszeitraum
    const anrSet=splitAnrs(r.anr);
    if(!base.length&&anrSet.size)base=vIx().mitAnr(anrSet).filter(inZ);
    const manB=F.reglinks[r.nr]||F.reglinks[rNr];
    if(!base.length&&manB)base=(vIx().bst.get(manB)||[]).filter(inZ);
    if(!base.length&&r.baustelle){const bn=nrmBst(r.baustelle);if(bn)base=(vIx().bstN.get(bn)||[]).filter(inZ);}
    return base;};
  // 28.10.2026 · EXT-05b — Inhaber-Entscheid : la Gutschrift MINDERT le Erlös
  // de sa facture d'origine, jamais deux fois (voir `gutschriftenMindern`).
  // Elle n'est ni un Erlös ni une Forderung : la boucle la saute.
  const gut=gutschriftenMindern(reg);
  // ------------------------------------------------------------
  //  04.11.2026 · AUD-D17-001 / AUD-D17-005 — UNE SEULE AFFECTATION DE
  //  L'ERLÖS. L'encaissé passait par le rapprochement ci-dessus (Nr. au
  //  Kasten, A-Nummer, lien manuel, nom) ; la créance ouverte, elle, partait
  //  telle quelle et Wirtschaft la rangeait par le TEXTE `baustelle` du
  //  registre. Simulation SIM-B : Rentabilität « Erlös 0,00 € » (facture non
  //  rapprochée) pendant que Wirtschaft affichait « fakturiert 3782,71 € ».
  //  Chaque facture porte désormais `anteile` — la part de chaque Baustelle
  //  selon la MÊME base (`basisVon`), ou `null` quand rien ne la rapproche
  //  (« nicht zugeordnet — Rechnungsabgleich offen »). Et `rechnungen` liste
  //  le registre ENTIER (payé ou non), pour la série mensuelle du facturé.
  // ------------------------------------------------------------
  const anteileVon=(base)=>{const tot=base.reduce((s,e)=>s+e.net,0);if(!tot)return null;
    const a={};base.forEach(e=>{a[e.baustelle]=(a[e.baustelle]||0)+e.net/tot;});return a;};
  const rechnungen=[];
  reg.forEach(r=>{
    if(isRegStorno(r.status))return;
    if(istGutschrift(r))return;
    const base=basisVon(r);
    const anteile=anteileVon(base);
    // LAUF 4 · ST-07 : l'avoir « schon abgezogen » baisse la créance ouverte de sa facture,
    // et l'avoir entier (abgezogen + mindernd) baisse le facturé — le client ne doit que le net.
    const abCt=gut.abJeZeile.get(r)||0,gutCt=abCt+(gut.jeZeile.get(r)||0);
    const steuer=+r.netto>0&&+r.brutto>+r.netto?r.brutto/r.netto:1;   // 23.12.2026 : `offen` est BRUTTO, la Gutschrift (abCt) netto — elle s'enlève en brutto
    const offenNetto=Math.round(((+r.offen||0)-abCt*steuer/100)*100)/100;
    if(offenNetto>0.005)forderungen.push({...r,offen:offenNetto,quelle:"register",anteile});
    {const n=zahlOderNull(r.netto);rechnungen.push({nr:r.nr,datum:r.datum||null,von:r.von||null,bis:r.bis||null,
      netto:Math.round(((n!=null?n:((+r.eingNetto||0)+(+r.offen||0)))-gutCt/100)*100)/100,eingNetto:+r.eingNetto||0,offen:Math.max(0,offenNetto),
      baustelle:r.baustelle||"",anteile,quelle:"register"});}
    const eff=r.eingNetto-(gut.jeZeile.get(r)||0)/100;
    if(r.eingNetto>0&&!alloc(eff,base,r.nr))unmatched.push({...r,quelle:"register",imBereich:imBereich(r.von,r.bis,r.baustelle)});});
  // Sans facture d'origine dans le registre, la Gutschrift mindert la Baustelle
  // à laquelle elle est rattachée ; sans Baustelle, elle reste nommée, sans effet.
  gut.ohneBezug.forEach(o=>{if(!alloc(-o.ct/100,basisVon(o.row),o.row.nr)){o.eintrag.minderung=0;o.eintrag.ohneWirkung=o.ct/100;}});
  F.rechnungen.forEach(r=>{
    const nrm=clean(String(r.nr||r.anr||""));
    if(nrm&&usedNr.has(nrm))return;
    // 11.08 — LE FUSEAU AVALAIT LA FACTURE. `revDate("2026-08-11")` rend
    // minuit UTC, soit 02:00 locale en ete ; une Schicht du 11.08 naît a
    // minuit LOCALE. Comparee brute, elle tombait AVANT sa propre borne de
    // debut, de deux heures — et le formulaire pre-remplit justement
    // von = bis = le jour de l'Einsatz. Le cas par defaut etait donc le seul
    // qui ne pouvait jamais correspondre : trois factures payees, 1800 EUR,
    // zero Erloes. La boucle du registre, elle, s'en sortait par une
    // tolerance d'un jour (-86399000) : meme regle, deux ecritures, une
    // seule protegee.
    const zv=tagStart(r.von),zb=tagEnde(r.bis);
    const inZ=(e)=>{if(zv&&e.date<zv)return false;if(zb&&e.date>zb)return false;return true;};
    let base=nrm?(vIx().nr.get(nrm)||[]).filter(inZ):[];
    const anrSet2=splitAnrs(r.anr);
    if(!base.length&&anrSet2.size)base=vIx().mitAnr(anrSet2).filter(inZ);
    // l-revue-b (11.11.2026) — LE NOM DU CHANTIER SE COMPARE NORMALISE, ICI
    // AUSSI. La maison a ecrit la regle (n°278, au-dessus de
    // `manuelleRechnungenFuer`) : « le Postfach et la carte n'ecrivent pas
    // toujours la casse de la meme facon ». La boucle du REGISTRE l'applique
    // (`bstN`) ; celle-ci cherchait le titre EXACT (`bst`). MESURE : une saisie
    // « mannheim hbf » pour un Kasten « Mannheim Hbf » → Erloes 0,00 EUR, et
    // le motif rendu etait `baustelle_ohne_schichten` (« le chantier existe
    // mais aucun de ses jours n'est dans la periode ») : il envoyait corriger
    // les DATES, alors que la periode etait juste et que le chantier etait la,
    // a la casse pres. Troisieme endroit du meme decalage dans ce fichier.
    const bstN=nrmBst(r.baustelle);
    if(!base.length&&bstN)base=(vIx().bstN.get(bstN)||[]).filter(inZ);
    rechnungen.push({nr:nrm||"manuell",datum:r.datum||null,von:r.von||null,bis:r.bis||null,netto:+r.betrag||0,
      eingNetto:r.bezahlt?(+r.betrag||0):0,offen:r.bezahlt?0:(+r.betrag||0),baustelle:r.baustelle||"",anteile:anteileVon(base),quelle:"manuell"});   // AUD-D17-001/005
    if(r.bezahlt){if((+r.betrag||0)>0&&!alloc(+r.betrag,base,nrm)){
      // 12.08 — POURQUOI elle n'a rien trouve. Sans ce motif, la facture non
      // rattachee ne dit que son absence ; avec lui, elle dit quoi corriger.
      // On distingue les deux causes qui ne se soignent pas pareil : la
      // Baustelle existe mais AUCUN de ses jours n'est dans la periode, ou
      // bien la Baustelle elle-meme reste introuvable.
      // Le motif se decide sur la MEME lecture que le rapprochement : sinon
      // il dirait « introuvable » d'un chantier que la ligne d'au-dessus
      // vient de trouver.
      const surBaustelle=bstN?(vIx().bstN.get(bstN)||[]):[];
      const grund=surBaustelle.length?"zeitraum":(clean(r.baustelle)?"baustelle_ohne_schichten":"kein_ziel");
      unmatched.push({nr:nrm||"manuell",anr:r.anr||"",baustelle:r.baustelle||"",eingNetto:+r.betrag||0,kunde:"",quelle:"manuell",id:r.id,grund,
        von:r.von||null,bis:r.bis||null,imBereich:imBereich(r.von,r.bis,r.baustelle)});}}
    else forderungen.push({nr:nrm||"manuell",anr:r.anr||"",baustelle:r.baustelle||"",offen:+r.betrag||0,eingNetto:0,kunde:"",faellig:null,datum:r.datum||null,status:"offen",quelle:"manuell",id:r.id,anteile:anteileVon(base)});});
  // 28.10.2026 · EXT-05b — le Rechnungsabgleich ne lit que l'argent des
  // factures : il s'arrête ici, avant le carburant et le Lohn (le gros du coût).
  // Mêmes `erloes` et `erloesQuellen` que l'appel complet, au centime.
  if(O.nurErloes)return{all,valid,erloes,erloesQuellen,unmatched,forderungen,rechnungen,F,rnOf,gutschriften:gut.liste};if(O.lohnZaehlt&&O.lohnZaehlt.ohneAbwesende)({all,valid}=O.lohnZaehlt.ohneAbwesende({all,valid,erloes,erloesQuellen,sd,ist:istMap,befund:O.befund||null}));   // Z2 24.12 : abwesend und als abwesend bezahlt = kein Einsatz (statistik/abwesendBezahlt1224.js)
  // ------------------------------------------------------------
  //  03.09.2026 (Q23 bis) — LE CARBURANT DE LA SEMAINE SE RÉPARTIT PAR JOUR
  //  DÈS QUE LE JOUR EST CONNU.
  //
  //  MESURE D'AVANT. Depuis Q23, `calcFuelWeek` écrit `rec.proTag` : la
  //  semaine sait, jour par jour, ses km, ses litres et ses euros. Ici on
  //  continuait pourtant d'étaler le TOTAL DE SEMAINE sur tous les Einsätze
  //  motorisés au seul prorata de leurs MINUTES — un homme qui roule 15 km
  //  pendant 12 h recevait deux fois plus de carburant que celui qui en
  //  roule 120 pendant 6 h, et une semaine à cheval sur deux mois
  //  (31.08 → 06.09) versait à août des euros brûlés en septembre.
  //
  //  LA RÈGLE. Quand `rec.proTag` existe ET que la semaine sait dater tous
  //  ses Einsätze (`proTagVollstaendig !== false`), l'euro d'un JOUR va aux
  //  Einsätze DE CE JOUR — au prorata de leurs minutes À L'INTÉRIEUR du
  //  jour, la seule clé de partage qui reste quand deux voitures roulent le
  //  même jour. Sinon : l'ancien prorata de semaine, mot pour mot.
  //
  //  LE TOTAL NE BOUGE PAS D'UN CENTIME, dans les deux règles. Les poids des
  //  jours sont RENORMALISÉS sur les seuls jours qui portent ici un Einsatz —
  //  `proTag` connaît le jour d'une Schicht que `valid` écarte (stornierte,
  //  non confirmée, 0 minute) et cet euro-là doit rester dans la semaine, pas
  //  s'évaporer. La semaine distribue donc toujours exactement `eur`.
  //
  //  `fuelModus[tag_de_semaine]` DIT laquelle des deux règles a servi, et
  //  pourquoi : un écran qui affiche « pro Tag » ne doit pas l'affirmer d'une
  //  semaine d'avant Q23, qui n'a jamais eu qu'une moyenne.
  // ------------------------------------------------------------
  const fuelBy={};const fuelModus={};
  data.weeks.forEach((w,wi)=>{const rec=fuelwk[w.tag];if(!rec)return;
    const proPreis=!!(O.fuelPreis&&rec.l!=null);
    const eur=proPreis?rec.l*O.fuelPreis:(rec.eur||0);
    if(!eur)return;
    const autos=valid.filter(e=>e.wi===wi&&e.auto&&e.wirk.fuel);
    const tot=autos.reduce((s,e)=>s+e.net,0);if(!tot)return;
    const proWoche=(grund)=>{autos.forEach(e=>{fuelBy[e.id]=eur*e.net/tot;});
      fuelModus[w.tag]={modus:"woche",grund};};
    const pt=rec.proTag;
    if(!pt||typeof pt!=="object"||!Object.keys(pt).length)return proWoche("kein_pro_tag");
    // Q23 le dit lui-même : une semaine qui ne sait pas dater tous ses
    // Einsätze ne force aucune somme. On ne la fait pas mentir ici non plus.
    if(rec.proTagVollstaendig===false)return proWoche("pro_tag_unvollstaendig");
    const proTagE={};autos.forEach(e=>{const t=isoDay(e.date);if(!t)return;
      (proTagE[t]=proTagE[t]||[]).push(e);});
    // Le poids d'un jour, c'est sa part de carburant — en LITRES quand le
    // scénario impose un autre prix au litre, en euros sinon : les deux
    // lectures doivent partager la semaine dans la même proportion.
    const gew=(t)=>{const p=pt[t]||{};const v=+(proPreis?p.l:p.eur);return Number.isFinite(v)&&v>0?v:0;};
    const netVon=(t)=>(proTagE[t]||[]).reduce((s,x)=>s+x.net,0);
    const tage=Object.keys(pt).filter(t=>netVon(t)>0);
    const gTot=tage.reduce((s,t)=>s+gew(t),0);
    if(!tage.length)return proWoche("kein_treffer");
    if(!gTot)return proWoche("kein_gewicht");
    // Un jour sans carburant ne doit rien laisser d'ancien derrière lui : le
    // motorisé du jour à 0 km porte un 0 explicite, pas un trou.
    autos.forEach(e=>{fuelBy[e.id]=0;});
    tage.forEach(t=>{const anteil=eur*gew(t)/gTot;const netT=netVon(t);
      proTagE[t].forEach(x=>{fuelBy[x.id]=anteil*x.net/netT;});});
    // Les deux désaccords possibles entre la répartition et le plan, COMPTÉS
    // plutôt que tus — ils ne coûtent aucun euro (le total reste `eur`) mais
    // ils déplacent l'argent d'un homme à un autre, et un écran doit pouvoir
    // le dire : `ohneEinsatz` = un jour qui a brûlé du carburant et dont plus
    // aucune Schicht ne compte ici ; `ohneTag` = un motorisé dont le jour est
    // absent de `proTag` (Schicht ajoutée après le calcul) et qui repart donc
    // à 0,00 €. Deux fois zéro = la répartition et le plan disent la même
    // semaine.
    fuelModus[w.tag]={modus:"tag",tage:tage.length,
      ohneEinsatz:Object.keys(pt).filter(t=>gew(t)>0&&!netVon(t)).length,
      ohneTag:autos.filter(e=>{const t=isoDay(e.date);
        return !t||!Object.prototype.hasOwnProperty.call(pt,t);}).length};});
  // ------------------------------------------------------------
  //  05.09.2026 · DÉCISION 4 — `lohnTeileBy` : L'EURO D'UN EINSATZ, DÉPLIÉ
  //  PAR LOHNART.
  //
  //  « La Statistik agrège comme la paie (par ligne de Lohnart, par mois —
  //  n°230). » Pour arrondir comme la paie, il faut savoir de QUELLE ligne
  //  vient chaque euro : `lohnBy` ne rend qu'un total. `lohnTeileBy` porte la
  //  MATIÈRE — Grundlohn (Lohnart 1000) et chaque Zuschlag avec le numéro que
  //  sa règle lui donne — sans arrondir : le n°230 dit mot pour mot que les
  //  euros par Einsatz sont « des détails de calcul, pas des lignes d'argent ».
  //  L'arrondi est fait UNE fois, par ligne de Lohnart et par mois, chez celui
  //  qui agrège (`statistik/logic.js#baustellenBasis`).
  // ------------------------------------------------------------
  //  05.09.2026 · BEFUND LNS-005 — ET LE VMA, quand la maison le VERSE. Le
  //  Verpflegungsmehraufwand est un coût de main-d'œuvre du chantier (cahier
  //  §8, ligne « Lohnkosten-VMA » du gabarit) : dès qu'il devient une ligne de
  //  paie, il doit se retrouver dans les Lohnkosten de la Baustelle, sous SON
  //  numéro de Lohnart et avec son arrondi à lui. En régime « hinweis » il
  //  vaut 0 et rien ne change — pas un centime de Rentabilität ne bouge.
  const lohnBy={};const lohnNicht=new Set(),lohnEntschieden=new Set();const zuBy={};const netBy={};const lohnTeileBy={};const rateBy={}; // A (26.10) : le taux voyage, pour que le plancher 8 h se relise (`lohn/logic.js#mindestAusGeld`)
  // LAUF 4 · R2 (audit remontée) : l'Ist d'une Schicht se lit comme la PAIE —
  // par le Zeitbefund (`befund.istFuer`, décompte du Lohn-Manager compris) quand
  // l'appelant le donne ; et `lohnZaehlt(e, ist)` (la porte de la paie :
  // zaehltMit / « nur bestätigt ») met à 0 l'euro d'une Schicht que la paie ne
  // paie pas — elle reste un Einsatz (Tage, Erlös). Sans eux : comme avant.
  const istVon=(O.befund&&typeof O.befund.istFuer==="function")?(e)=>O.befund.istFuer(e):(e)=>istMap[e.id];
  const tuer=typeof O.lohnZaehlt==="function"?O.lohnZaehlt:null,zweite=doppelzeilenVon(all,e=>e.wirk.lohn&&(!tuer||tuer(e,istVon(e))));   // 24.12 : eine Person, zwei Zeilen desselben Kastens = einmal bezahlt, wie im Lohn-Monat (lohnZaehltMarkiert)
  const lohnZaehlt=zweite.size?(e,i)=>!zweite.has(e.id)&&(!tuer||tuer(e,i)):tuer;
  //  (aligné sur L-M7, coord/paie-reelle : une Schicht non comptée n'a ni minutes ni taux → pas de plancher 8 h)
  yield;const uezV=new Map();if(O.uezJeTag!=null?O.uezJeTag===true:lohnMineurAn(LOHN_MINEURS.UEZ_JE_TAG))mitUezTagesVorlauf(all.filter(e=>e&&e.id!=null&&!(lohnZaehlt&&!lohnZaehlt(e,istVon(e)))&&!konstatOffen(e,istVon(e),e.date)),e=>istEinsatz(e,istVon(e),e.date).e.net).forEach(x=>{if(x&&x.uezVorlaufMin>0)uezV.set(x.id,x.uezVorlaufMin);}); /* m6 (07.11, coord/lohn-mineurs ; D1 13.11 : sous lohn:uez_je_tag seulement) : l'ÜZ se juge PAR JOUR, comme la paie — le Vorlauf des Einsätze payés du même jour. */ yield;const vmaTage=vmaJeTagSammler(sd);let nr50=0;for(const e of all){if(++nr50%50===0)yield;const istRec=istVon(e);if(lohnZaehlt&&!lohnZaehlt(e,istRec)){lohnNicht.add(e.id);lohnBy[e.id]=0;zuBy[e.id]=0;netBy[e.id]=0;lohnTeileBy[e.id]={grund:0,zu:[],vma:0,vmaLohnart:null};continue;}
    const L=lohnVoll(sd,uezV.has(e.id)?{...e,uezVorlaufMin:uezV.get(e.id)}:e,e.date,istRec);lohnBy[e.id]=L.total;if(istRec&&istEinsatz(e,istRec,e.date).abrechnung)lohnEntschieden.add(e.id);zuBy[e.id]=L.zu.sum;netBy[e.id]=L.net;rateBy[e.id]=L.rate;
    const vmaR=vmaRegelAm(sd,e.date);
    if(vmaR.modus==="auszahlung"&&L.wirk&&L.wirk.lohn)vmaTage.dazu(e,L.net,vmaR);   // 25.12.2026 : je Person und Tag, wie der Lohn-Monat (vmaJeTag1225.js) ; je Schicht gerechnet fehlte er bei zwei kurzen Schichten und zählte bei zwei langen doppelt
    lohnTeileBy[e.id]={grund:L.grund,frei:beitragsfreiVon(L.zu&&L.zu.list,{regeln:((sd&&sd.zuschlaege)||ZUSCHLAG_DEF).regeln,rate:L.rate,datum:e.date}),zu:((L.zu&&L.zu.list)||[]).map(z=>({lohnart:z.lohnart,name:z.name,eur:z.eur})),
      vma:0,vmaLohnart:vmaR.lohnart};}for(const[id,x]of vmaTage.fertig())lohnTeileBy[id].vma=x;yield;
  const regAnrs=new Set(reg.filter(r=>!isRegStorno(r.status)).map(r=>r.anr).filter(Boolean));
  F.rechnungen.forEach(r=>{if(r.anr)regAnrs.add(clean(r.anr));});
  const anrOffen=(()=>{const m={};valid.forEach(e=>{if(e.anr&&!regAnrs.has(e.anr)){
    m[e.anr]=m[e.anr]||{anr:e.anr,baustelle:e.baustelle,kunde:e.kunde||"",net:0,n:0,letzter:e.date};
    m[e.anr].net+=e.net;m[e.anr].n++;if(e.date>m[e.anr].letzter)m[e.anr].letzter=e.date;}});
    return Object.values(m);})();
  // n°274 : la meme facture sur deux chantiers — nommee, jamais resolue en silence.
  const doppelt=doppelteZuordnung(data,O.rechnreg);
  // 03.09.2026 (Q23 bis) — `fuelModus` voyage avec les euros : sans lui, un
  // écran ne peut pas savoir si « pro Tag » est une mesure ou une moyenne.
  return{all,valid,erloes,lohnBy,lohnNicht,lohnEntschieden,zuBy,netBy,rateBy,lohnTeileBy,fuelBy,fuelModus,unmatched,forderungen,anrOffen,F,rnOf,doppelt,gutschriften:gut.liste,erloesQuellen,rechnungen,sd};}   // `sd` voyage (aligné sur L-M7 : mindestAusGeld lit sd.mindestAus…)

// ------------------------------------------------------------
//  03.09.2026 — PROPRIETAIRE TRANCHE (Q23) : LE CARBURANT DE LA SEMAINE
//  SE LIT AUSSI JOUR PAR JOUR.
//
//  MESURE D'AVANT. `calcFuelWeek` ne rendait qu'un TOTAL DE SEMAINE
//  (`{km,l,eur,n}`) écrit dans `state:fuelwk`. Tout écran qui veut un JOUR —
//  ou un MOIS, quand la semaine coupe le mois en deux comme 31.08→06.09 —
//  n'avait que deux issues, toutes deux fausses : diviser le total par sept
//  (des euros de carburant apparaissent les jours où personne n'a roulé,
//  et le mois d'août reçoit six jours de septembre), ou renoncer et ne rien
//  montrer. La répartition se construit donc AU MOMENT DU CALCUL, le seul
//  endroit où chaque Einsatz porte encore son jour : la distance d'un
//  aller-retour, ses litres et ses euros se rangent au jour DE L'EINSATZ.
//
//  CONTRAT posé ici, lu par l'écran (agent « app-jsx ») :
//      rec.proTag = { "YYYY-MM-DD": { km, l, eur, n } }
//      somme(proTag) === { rec.km, rec.l, rec.eur, rec.n }, au centime près.
//
//  L'ARRONDI EST LE PIÈGE, et c'est lui qui coûte. Les totaux s'arrondissent
//  au dixième de km, au dixième de litre et au centime ; sept jours arrondis
//  chacun de leur côté ne retombent PAS sur le total arrondi (jusqu'à une
//  demi-unité par jour, donc ±0,03 € sur sept jours — un écart qui, une fois
//  affiché à côté du total, fait douter des deux). On calcule donc en unités
//  ENTIÈRES (dixièmes, centimes) et le résidu — au plus une unité — est
//  recollé sur le plus gros jour. Aucun euro n'est inventé : le total reste
//  exactement celui de la semaine, et il n'existe qu'une seule addition.
//
//  DEUX CHOIX SECONDAIRES, pris au plus PRUDENT et écrits ici plutôt que tus :
//   · un Einsatz SANS ROUTE (adresse manquante, géocodeur muet — déjà compté
//     dans `fails`) compte quand même dans le `n` de son jour, avec 0 km.
//     Sinon le jour tairait qu'une voiture y a roulé sans qu'on sache la
//     mesurer, et somme(n) cesserait de valoir `rec.n`.
//   · un Einsatz que la semaine ne sait pas DATER (`monday` absent ou illisible
//     sur de vieilles semaines) n'est posé dans AUCUN jour : il est compté à
//     part dans `rec.undatiert`, `rec.proTagVollstaendig` passe à false et le
//     résidu n'est PAS recollé. Mieux vaut dire « il manque ceci » que poser
//     des kilomètres sur un jour au hasard.
// ------------------------------------------------------------
/** Répartition jour par jour, exacte à l'unité près.
 *  @param roh    {"YYYY-MM-DD":{km,n}} — kilomètres BRUTS (non arrondis) du jour.
 *  @param ziel   {km,l,eur} totaux de la semaine en unités ENTIÈRES
 *                (dixièmes de km, dixièmes de litre, centimes).
 *  @param recoller  false quand la semaine porte des Einsätze non datés :
 *                on ne force alors aucune somme, on la laisse incomplète.
 *  @returns {"YYYY-MM-DD":{km,l,eur,n}} */
export function fuelProTag(roh,ziel,verbrauch,preis,recoller){
  const tage=Object.keys(roh||{}).sort();          // ISO : l'ordre du texte EST l'ordre du temps
  const kmVon=(t)=>+((roh[t]||{}).km)||0;
  const ganz={};const summe={km:0,l:0,eur:0};
  tage.forEach(t=>{const km=kmVon(t);const l=km*verbrauch/100;
    const z={km:Math.round(km*10),l:Math.round(l*10),eur:Math.round(l*preis*100)};
    ganz[t]=z;summe.km+=z.km;summe.l+=z.l;summe.eur+=z.eur;});
  if(recoller&&tage.length){
    // Le plus gros jour porte le résidu ; à égalité, le plus ancien (le tri
    // ci-dessus rend le choix reproductible d'un calcul à l'autre).
    let gross=tage[0];tage.forEach(t=>{if(kmVon(t)>kmVon(gross))gross=t;});
    ["km","l","eur"].forEach(k=>{const soll=ziel&&Number.isFinite(ziel[k])?ziel[k]:summe[k];
      const d=soll-summe[k];if(Number.isFinite(d)&&d)ganz[gross][k]+=d;});}
  const out={};
  tage.forEach(t=>{out[t]={km:ganz[t].km/10,l:ganz[t].l/10,eur:ganz[t].eur/100,n:((roh[t]||{}).n)|0};});
  return out;}

export async function calcFuelWeek(data,sd,wt,fuelwk,setFuelwk,toast,schalterEin=fuelwkSchalterAn(FLOTTE_FUELWK_SCHALTER)){
  const week=data.weeks.find(x=>x.tag===wt);if(!week)return null;
  const autos=weekEinsaetze(week).filter(e=>e.auto&&e.wirk.fuel);
  let km2=0,fails=0;
  // Q23 : les kilomètres bruts, rangés sous le jour de l'Einsatz.
  const roh={};let undatiert=0;
  for(const e of autos){const st=maByName(sd,e.name)?.start||"";
    // Q23 : le jour se lit AVANT les deux sorties `continue` — un Einsatz sans
    // route compte dans le `n` de son jour avec 0 km, il ne disparaît pas.
    const iso=isoDay(dayDate(week.monday,e.tag));
    if(iso)(roh[iso]=roh[iso]||{km:0,n:0}).n++;else undatiert++;
    // R08 (02.09.2026, agents) — « le NOM du chantier repartait au géocodeur
    // dans le calcul du carburant ». Le repli sur le NOM du chantier envoyait
    // « FINALTEST-BAU-002 » à un géocodeur qui rend presque toujours quelque
    // chose (le repli Photon n'a pas de filtre pays) : le nom devenait un
    // lieu, le lieu des kilomètres, des litres et des EUROS écrits dans
    // state:fuelwk — et `fails` restait à 0, donc rien ne le disait. La porte
    // de baustellen-adresse.js l'interdit nommément ; ce chemin-ci, celui de
    // l'argent, ne l'importait pas. Sans adresse : "" → fails++ → « ohne Route ».
    const basis=clean(week.blocks[e.block]?.addr)||baustellenAdresse(sd.baustellenAdr,e.baustelle),zl=schalterEin?await fuelZielMitTreffpunkt(week,e,basis):basis;   // KS-12 · F-01 (AUS = la base, comme aujourd'hui ; EIN = le Treffpunkt du jour, comme l'écran FuelSec)
    if(!st||!zl){fails++;continue;}
    const km=await distanceKm(st,zl);
    if(km==null){fails++;continue;}
    km2+=km*2;
    if(iso)roh[iso].km+=km*2;}
  const l=km2*fuelVerbrauch(sd,schalterEin)/100;   // KS-12 · F-02 (AUS = tel quel ; EIN = le défaut 8 l/100 de l'écran quand le champ est vide)
  // Q23 : les totaux d'abord en unités ENTIÈRES — ce sont EUX que la
  // répartition doit retrouver, pas une seconde version arrondie autrement.
  const zKm=Math.round(km2*10),zL=Math.round(l*10),zEur=Math.round(l*sd.preis*100);
  const rec={km:zKm/10,l:zL/10,eur:zEur/100,n:autos.length,fails,
    proTag:fuelProTag(roh,{km:zKm,l:zL,eur:zEur},sd.verbrauch,sd.preis,!undatiert),
    proTagVollstaendig:!undatiert,undatiert,
    ts:new Date().toISOString()};
  setFuelwk({...fuelwk,[wt]:rec});
  toast&&toast(`Kraftstoff ${wt}: ${rec.km} km · ${euro(rec.eur)}${fails?` · ${fails} ohne Route`:""}`);
  return rec;}
export function kostenmodellRechnen(F,pe,mode){
  const kmBy={};const zeilen=[];
  const fnH={},fnTage={},fnMA={},autoE=[];
  pe.forEach(e=>{const f=e.funktion||"—";
    fnH[f]=(fnH[f]||0)+e.net/60;fnTage[f]=(fnTage[f]||0)+1;
    (fnMA[f]=fnMA[f]||new Set()).add(e.name);
    if(e.auto&&e.wirk.fuel)autoE.push(e);});
  const wf=mode==="woche"?12/52:1;
  (F.kostenmodell||[]).forEach(km=>{
    const betrag=+km.betrag||0;if(!betrag)return;
    let base=[],soll=0;
    if(km.einheit==="auto_tag"){base=km.funktion?autoE.filter(e=>e.funktion===km.funktion):autoE;soll=betrag*base.length;}
    else{const fns=km.funktion?[km.funktion]:Object.keys(fnH);
      fns.forEach(f=>{const sub=pe.filter(e=>(e.funktion||"—")===f);if(!sub.length)return;
        base=base.concat(sub);
        if(km.einheit==="h")soll+=betrag*(fnH[f]||0);
        else if(km.einheit==="tag")soll+=betrag*(fnTage[f]||0);
        else if(km.einheit==="monat_ma")soll+=betrag*(fnMA[f]?fnMA[f].size:0)*wf;
        else if(km.einheit==="jahr_ma")soll+=betrag/12*(fnMA[f]?fnMA[f].size:0)*wf;});}
    if(!base.length||!soll)return;
    const tot=base.reduce((s,e)=>s+e.net,0);if(!tot)return;
    base.forEach(e=>{kmBy[e.id]=(kmBy[e.id]||0)+soll*e.net/tot;});
    zeilen.push({...km,soll});});
  return{kmBy,zeilen};}
/** statistik P1 (10.11.2026) — l'index des Einsätze retenus, pour le rapprochement des factures.
 *  Chaque liste garde l'ORDRE de `valid` : `nr.get(x)` ≡ `valid.filter(e=>rnOf(e)===x)` (avec `weitereOf` : ou x parmi ses numéros en plus, hotfix 13.11), `bst.get(x)` ≡
 *  `valid.filter(e=>e.baustelle===x)`, `bstN.get(x)` ≡ `valid.filter(e=>nrmBst(e.baustelle)===x)`,
 *  `mitAnr(set)` ≡ `valid.filter(e=>e.anr&&set.has(clean(e.anr)))` (banc de parité : statistik-p1). */
export function einsatzIndex(valid,rnOf,weitereOf=null){
  const nr=new Map(),anr=new Map(),bst=new Map(),bstN=new Map(),pos=new Map();
  const leg=(m,k,e)=>{const l=m.get(k);if(l)l.push(e);else m.set(k,[e]);};
  (valid||[]).forEach((e,i)=>{pos.set(e,i);const n0=rnOf(e);leg(nr,n0,e);if(weitereOf)new Set(weitereOf(e)||[]).forEach(n=>{if(n&&n!==n0)leg(nr,n,e);});if(e.anr)leg(anr,clean(e.anr),e);leg(bst,e.baustelle,e);leg(bstN,nrmBst(e.baustelle),e);});
  const mitAnr=(set)=>{const teile=[];set.forEach(a=>{const l=anr.get(a);if(l)teile.push(l);});
    return teile.length===1?teile[0]:teile.flat().sort((a,b)=>pos.get(a)-pos.get(b));};
  return{nr,anr,bst,bstN,mitAnr};}

// ------------------------------------------------------------
//  11.11.2026 · M2 HOTFIX MARGE — LA MÊME MARGE SUR TOUS LES ÉCRANS.
//
//  Le propriétaire : « Wirtschaft distingue déjà correctement facturé,
//  encaissé et réalisé non facturé. Je reporterais cette clarté partout : le
//  calcul principal de rentabilité utilise encore les recettes encaissées. »
//  `buildGeld` ne répartit que `eingNetto` (l'ENCAISSÉ) ; la Rentabilité, les
//  Cockpits, Finanzen et l'export en tiraient Gewinn et Marge. 10 000 €
//  facturés, 7 000 € de coûts, paiement en attente : « Erlös 0 €, −7 000 € ».
//
//  LA RÈGLE, DEUX LECTURES, UNE FORMULE (`margeAufRechnung`) :
//    · marge sur factures = facturé net (storno exclus) − coûts ;
//    · reste à encaisser  = facturé − encaissé.
//  « Facturé » d'une Baustelle = exactement le « fakturiert (in der Periode) »
//  de Wirtschaft (`statistik/wirtschaft.js#erloesStufenJeBaustelle`) :
//  l'encaissé déjà réparti + les créances ouvertes dont la facture tombe dans
//  la période, à la part que le rapprochement leur donne (`anteile`).
//
//  Derrière l'interrupteur client `wirtschaft:marge_rechnung` (AUS par défaut,
//  lu par `lib/margeRechnungSchalter.js`). AUS : `margeRechnungAnwenden` rend
//  le MÊME objet — aucun chiffre ne bouge. Les coûts ne bougent jamais.
//  Fiche : docs/schalter/wirtschaft-marge-rechnung.md.
// ------------------------------------------------------------
export const MARGE_RECHNUNG_SCHALTER="wirtschaft:marge_rechnung";
const margeCt=(x)=>Math.round((+x||0)*100);
/** LA formule des deux lectures (euros en entrée, euros au centime en sortie).
 *  `marge` en % (une décimale, comme la Rentabilität) ; `null` sans facture. */
export function margeAufRechnung({fakturiert=0,eingegangen=0,kosten=0}={}){
  const f=margeCt(fakturiert),e=margeCt(eingegangen),k=margeCt(kosten),g=f-k;
  return{fakturiert:f/100,eingegangen:e/100,kosten:k/100,gewinn:g/100,
    marge:f>0?Math.round((g/f)*1000)/10:null,zuKassieren:(f-e)/100};}
/** La part d'une facture pour UNE Baustelle : celle du rapprochement
 *  (`anteile`, posé ici par `buildGeld`) ; sans `anteile` (lecteur ancien), le
 *  texte du registre ; `anteile: null` = non rapprochée → 0. Wirtschaft la lit
 *  (`rechnungsAnteil`). */
export function anteilDerRechnung(r,baustelle){
  const name=clean(baustelle).toLowerCase();
  if(!r||!name)return 0;
  if(!("anteile" in r))return clean(r.baustelle).toLowerCase()===name?1:0;
  if(!r.anteile)return 0;
  return Object.entries(r.anteile).reduce((s,[b,q])=>s+(clean(b).toLowerCase()===name?+q||0:0),0);}
/** 23.12.2026 — CE QUI RESTE DÛ, EN NETTO. Le registre porte `offen` en BRUTTO (colonne du Rechnungsausgang : 1.000 €
 *  netto, 1.190 € brutto, 1.190 € offen) ; l'Erlös, l'encaissé réparti (`eingNetto`) et les coûts sont en netto. Additionné
 *  tel quel, une facture impayée gonflait l'Erlös et la marge de toute la TVA — et le chiffre baissait au paiement.
 *  Sans netto ou sans brutto lisible, ou sans TVA (brutto = netto) : `offen` tel quel. */
export function restNetto(f){
  const o=+((f&&f.offen)||0)||0,n=+((f&&f.netto)||0),b=+((f&&f.brutto)||0);
  if(Math.abs(o-(n-(+f?.eingNetto||0)))<0.01)return o;   // ein Register, dessen Spalte « offen » schon netto ist
  return n>0&&b>n?Math.round(o*n/b*100)/100:o;}
/** Pose les deux lectures sur un résultat FINAL de Rentabilität (`{zeilen,
 *  summe}`, après Lohn-Agregat et seaux) : `erloes` devient le facturé,
 *  `gewinn`/`marge`/`defizit`/`erloesFehlt` suivent ; `eingegangen`,
 *  `zuKassieren`, `fakturiert`, `margeBasis: "rechnung"` s'ajoutent.
 *  `imZeitraum(isoTag)` : la période (date de facture, sinon `von`) ; absent =
 *  toutes les créances. `sortiere(zeilen)` : l'ordre de l'écran, refait. */
export function margeRechnungAnwenden(res,geld,{an=false,imZeitraum=null,sortiere=null}={}){
  if(!an||!res||!Array.isArray(res.zeilen))return res;
  const tagVon=(f)=>{const roh=f&&(f.datum||f.von),t=roh?tagStart(roh):null;return t?isoDay(t):"";};   // M10-B2 (04.12) : jour LOCAL d'un horodatage d'import, pas ses 10 caractères
  const ford=((geld&&geld.forderungen)||[]).filter(Boolean)
    .filter((f)=>{if(typeof imZeitraum!=="function")return true;const t=tagVon(f);return !!t&&imZeitraum(t);});
  const offenCtVon=(b)=>ford.reduce((s,f)=>s+(f.offen==null||f.offen===""?0:margeCt(restNetto(f)*anteilDerRechnung(f,b))),0);
  const neu=res.zeilen.map((z)=>{
    const m=margeAufRechnung({fakturiert:(margeCt(z.erloes)+offenCtVon(z.baustelle))/100,eingegangen:z.erloes,kosten:z.kosten});
    const fCt=margeCt(m.fakturiert),gCt=margeCt(m.gewinn);
    return{...z,erloes:m.fakturiert,gewinn:m.gewinn,marge:m.marge,fakturiert:m.fakturiert,eingegangen:m.eingegangen,zuKassieren:m.zuKassieren,
      margeBasis:"rechnung",defizit:fCt>0&&gCt<0,erloesFehlt:fCt===0&&margeCt(z.kosten)>0,
      ...(z._ct?{_ct:{...z._ct,erloes:fCt,gewinn:gCt}}:{})};});
  const zeilen=typeof sortiere==="function"?sortiere(neu):neu;
  const s=res.summe;
  if(!s)return{...res,zeilen};
  const zuCt=zeilen.reduce((a,z)=>a+margeCt(z.zuKassieren),0);
  const m=margeAufRechnung({fakturiert:(margeCt(s.erloes)+zuCt)/100,eingegangen:s.erloes,kosten:s.kosten});
  return{...res,zeilen,summe:{...s,erloes:m.fakturiert,gewinn:m.gewinn,marge:m.marge,fakturiert:m.fakturiert,
    eingegangen:m.eingegangen,zuKassieren:m.zuKassieren,margeBasis:"rechnung",
    defizitaer:zeilen.filter((z)=>z.defizit).length,erloesFehlt:zeilen.filter((z)=>z.erloesFehlt).length}};}
/** Pour Wirtschaft : ses trois niveaux partent de l'ENCAISSÉ de la ligne.
 *  Ligne sur factures → `erloes` reprend `eingegangen` ; sinon, la ligne telle quelle. */
export const eingangsZeile=(z)=>(z&&z.margeBasis==="rechnung"?{...z,erloes:z.eingegangen}:z);
