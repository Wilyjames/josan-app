import { lohnEinstellungWert } from "./lohnEinstellungenWirkung.js"; /* P1 P49 (lohn:einstellungen, AUS = les constantes) */ import { clean, gleicherName, parseHM, rund2 } from "./format.js"; import { einsatzWeltGeaendert } from "./einsatzWelt.js"; import { PAUSE_AUS_SCHICHTMODELL, schichtmodellPauseMin, schichtPausenTafel, zuschlagStundenOpt, satzFunktionAm } from "./lnOptimierung.js"; import { lnTag, lnOptAb } from "./lnAbgleich.js"; import { schalterAn as lohnFlagAn } from "./schalterKarte.js"; import { ohnePauseSchicht } from "./ohnePauseSchicht.js"; import { lohnEntscheidAn, LOHN_ENTSCHEIDE_SCHALTER } from "./lohnEntscheide1111.js"; import { feiertageArbeitsort } from "./feiertageLand.js"; import { lohnPauseQuelle, lohnPauseMarke, lohnPauseRetenue, LOHN_PAUSE_DEKLARIERT_SCHALTER } from "./lohnPauseDeklariert.js"; /* n°1012 (zeit:lohn_pause_deklariert_1122, AUS) */ /* T44 : férié du lieu de travail (AUS) */   // 09.11.2026 · LN-OPTIMIERUNG ③ ④ ⑤
import { minutenLaeufe, imFenster } from "./minutenLaeufe1223.js"; import { revDate, isoDay, minutenSeitBasis, berlinTag, berlinTeile, berlinInstant, datesSchalterAn, MINUTEN_BERLIN } from "./dates.js";   // audit-1111 ⑦ : la lecture murale de Berlin (interrupteur AUS)
import { ROLLEN_DEF } from "./roles.js"; import { fichenBekanntSetzen } from "./fichenBekannt1224.js";
import { mitStandardStammdaten, ausgeschiedenerStamm } from "./stammdaten.js";
import { funktionsCode, normFunktion, funktionsZusatz, zeitKategorie, setEigeneFunktionen, setKombinationen } from "./funktionen.js";
import { zuschlaegeErlaubt, absenzBezahlt } from "./vertrag.js";
// BEFUND LNS-005 : le numéro de la Lohnart VMA vit dans la table des Lohnarten
// de la maison (lib/lohnarten.js), jamais dans la porte qui l'écrit — n°292.
import { VMA_LOHNART } from "./lohnarten.js";
import { LN_ABGLEICH_AB, LN_AUS, lnAbgleichAb, lnAbgleichGilt, lnAbgleichStandard } from "./lnAbgleich.js";   // 04.11.2026 · LN-ABGLEICH : der Stichtag der Regeln aus den Lohnnachweisen (« tte les regle c est ab 01.09 »)

// ============================================================
//  05.09.2026 · S59 — DEUX SERRURES QUI NE SE CONFONDENT PAS.
//
//  MESURÉ (S59, tableau d'impact, deux lignes voisines) :
//   · « La serrure du Lohn refuse un coût Lohn sur 09/2026 » — attendu ;
//   · « La serrure du Lohn NE BLOQUE PAS un coût Kfz » — et c'est là qu'elle
//     mordait quand même. `monatsWache(datum)` (statistik/repository.js) ne
//     regardait QUE la date : un mois de paie clos gelait TOUTE la file de
//     Kosten-Zuordnung — les 664,00 € de Kfz du fourgon comme les 3 640,00 €
//     de salaires. Le Monatsabschluss photographie la PAIE (son refus renvoie
//     mot pour mot vers « Lohn · Monatsabschluss ») ; il n'a jamais eu
//     autorité sur un leasing, une assurance ou une réparation de véhicule.
//     Signature d'échec nommée par le cahier : « le verrou de la paie bloque
//     une réimputation de frais véhicule ».
//
//  LA RÈGLE VIT ICI, du côté du Lohn, parce que c'est la serrure du Lohn qui
//  se décrit — pas la Statistik qui devine ce que le Lohn protège. La porte
//  voisine la DEMANDE, elle ne la recopie pas (même geste que `maPlanbar`,
//  demandé par `lohn/repository.js#dokumentSperre`).
//
//  PRUDENCE, dans ce sens-là et pas dans l'autre : un coût dont l'appelant ne
//  dit RIEN reste sous la serrure (`null` → verrouillé), exactement comme
//  avant cette date. Seul un coût NOMMÉ, et nommé hors paie, passe.
// ============================================================
/** Les postes que la clôture du mois de paie fige. « lohn » est le nom de la
 *  maison pour le poste de salaire (statistik/logic.js#POSTEN, defizitAnalyse
 *  des 5 postes de S59) ; les trois autres sont les noms qu'un import ou une
 *  saisie libre peut porter pour la même chose. */
export const LOHN_KOSTEN_KATEGORIEN = ["lohn", "gehalt", "lohn_gehalt", "personal"];

/** La catégorie telle que la serrure la lit : minuscules, sans espace ni
 *  ponctuation de séparation — « Lohn/Gehalt » (geld.js#AUSGABE_TYPEN) et
 *  `lohn_gehalt` sont le même poste. */
const katSchluessel = (x) => clean(x).toLowerCase().replace(/[\s/&.-]+/g, "_");

/** Un coût est-il un coût de PAIE ? `kosten` : la catégorie en clair, ou la
 *  position elle-même ({kategorie, kategorieFrei}). */
export function istLohnKosten(kosten) {
  if (kosten == null) return false;
  const k = typeof kosten === "string" ? { kategorie: kosten } : kosten;
  const kandidaten = [k.kategorie, k.kategorieFrei].map(katSchluessel).filter(Boolean);
  return kandidaten.some((c) => LOHN_KOSTEN_KATEGORIEN.includes(c));
}

/** LA QUESTION QUE POSE LA PORTE : ce mois de paie clos ferme-t-il CE coût ?
 *  Sans catégorie connue → oui (on ne relâche pas une serrure sur une
 *  ignorance). Avec une catégorie hors paie → non : le Kfz passe. */
export function lohnMonatSperrtKosten(kosten) {
  if (kosten == null) return true;
  const k = typeof kosten === "string" ? { kategorie: kosten } : kosten;
  if (!clean(k.kategorie) && !clean(k.kategorieFrei)) return true;
  return istLohnKosten(k);
}

// ---------- Status-Wirkung (V11): Storniert & Ausfall steuern Lohn/Erlös/Kraftstoff ----------
// ============================================================
//  DEFAUT 50 (route par le lot L16) — « storniert » EN MINUSCULES ETAIT PAYE.
//
//  La comparaison portait sur la CASSE EXACTE, et `clean` (format.js) ne
//  touche pas a la casse : un classeur ou un import qui ecrit « storniert »,
//  « STORNIERT » ou « Ausfallschicht Bezahlt » tombait dans la branche finale
//  et rendait `{zaehlt:true, lohn:true, zuschl:true, fuel:true}`. Une
//  prestation ANNULEE etait donc payee au salarie, facturee au client et
//  comptee en carburant — dans les deux sens de la caisse — parce qu un mot
//  avait perdu sa majuscule. Aucun controle ne l attrapait : le chiffre est
//  plausible, c est une Schicht normale de plus.
//
//  `excel.js:117` ne normalisait qu UNE variante (« Ausfallschicht nicht
//  bezahlt »), donc l import ne rattrapait rien. La serrure se ferme ICI,
//  parce que c est le seul endroit par lequel tous les lecteurs passent.
//
//  Le mot se lit sans casse ET sans l espace de trop, exactement comme
//  `katSchluessel` le fait quelques lignes plus haut pour les categories de
//  cout. Le `label` rendu reste celui de la maison, dans sa graphie propre :
//  une casse d entree fautive ne se recopie pas a l ecran.
// ============================================================
const statusSchluessel=(x)=>clean(x).toLowerCase().replace(/\s+/g," ");
export function statusWirkung(st){const k=statusSchluessel(st);
  if(k==="storniert")return{zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:false,label:"Storniert"};
  // « Ausfallschicht nicht bezahlt » est la graphie des classeurs ; `excel.js`
  // la traduit a l import, mais une donnee entree par une autre porte ne
  // passe pas par la, et « nicht bezahlt » ne doit JAMAIS tomber dans la
  // branche « bezahlt » ni dans la branche finale qui paie.
  if(k==="ausfallschicht unbezahlt"||k==="ausfallschicht nicht bezahlt")
    return{zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:false,label:"Ausfall · unbezahlt"};
  if(k==="ausfallschicht bezahlt")return{zaehlt:true,lohn:true,zuschl:false,fuel:false,pending:false,label:"Ausfall · bezahlt"};
  if(k==="ausfallschicht")return{zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:true,label:"Ausfall · Entscheidung offen"};
  return{zaehlt:true,lohn:true,zuschl:true,fuel:true,pending:false,label:""};}

// ============================================================
//  TEST 49 · DÉFAUT n°233 — L'AUSFALL BEZAHLT AVAIT DEUX RÉPONSES.
//
//  « Ausfall (bezahlt): Zuschläge einrechnen » est une DÉCISION HUMAINE : une
//  case des Konditionen, rangée dans le sidecar `state:lohnkonfig`. Elle
//  répond à UNE question — une Schicht annulée mais payée gagne-t-elle ses
//  majorations de nuit / dimanche / férié ?
//
//  Mesuré en production le 17.08 (P-TEST48-ZUSCHLAG, So 23.08.26, 18:00-02:00,
//  T14-MA-B à 18,00 €/h, case COCHÉE) — la même Schicht, le même mois :
//      écran Lohn-Monat ........ 621,29 €   (lit l'option)
//      export DATEV ............ 621,29 €   (lit l'option)
//      Nachweis / Stundenzettel  558,00 €   (ne la lit pas)
//      bandeau coût du Wochenplan  −63,28 € (ne la lit pas)
//  63,29 € d'écart sur UNE Schicht, entre le document remis au Mitarbeiter et
//  la ligne qui le paie.
//
//  La cause n'est pas un mauvais calcul : `lohnEinsatz` était le SEUL
//  consommateur à recevoir la Konfig. Tous les autres passent par `lohnVoll`,
//  qui ne connaît que `statusWirkung(...).zuschl` — faux par défaut pour un
//  Ausfall bezahlt (§2.7). Une décision qui n'atteint qu'une porte sur trois
//  n'est pas une décision : c'est deux règles qui portent le même nom.
//
//  La règle vit donc ICI, au moteur bas niveau, exactement comme la Pausenregel
//  (`setPausenregel`), le constat de Durchführung (`setDurchfuehrung`) et la
//  porte de confirmation (`setBestaetigungsTor`) : un drapeau de module, écrit
//  UNE fois depuis le sidecar au démarrage et à chaque changement de la case,
//  lu par TOUS ceux qui calculent un euro — Lohn, Nachweis, DATEV, Statistik,
//  Rentabilität, bandeau du plan — sans exception et sans le faire voyager
//  d'appel en appel.
//
//  Défaut par défaut : FALSE (§2.7 — un Ausfall bezahlt vaut le Grundlohn NU,
//  comme toute absence payée : « Bezahlte Abwesenheiten … nackter Grundlohn,
//  ohne Zuschläge »). C'est la case qui ouvre, jamais le code qui suppose.
// ============================================================
export let AUSFALL_BEZAHLT_ZUSCHLAEGE=false; export const AUSFALL_OHNE_ZUSCHLAEGE_AB="2026-10-01";   // D1, 26.10.2026 — décision de Proprietaire : « jamais de Zuschläge » sur un Ausfall bezahlt. Dernier mois payé : septembre 2026 ; la case ne vaut plus que pour les Schichten AVANT ce jour.
export function setAusfallBezahltZuschlaege(on){AUSFALL_BEZAHLT_ZUSCHLAEGE=!!on;einsatzWeltGeaendert("ausfallZuschlaege",AUSFALL_BEZAHLT_ZUSCHLAEGE);} export function ausfallZuschlagAltRecht(date){const d=regelStichtag(date);const t=d?isoDay(d):"";return !!t&&t<lohnEinstellungWert("stichtag.ausfallOhneZuschlaegeAb","9999-12",AUSFALL_OHNE_ZUSCHLAEGE_AB);}   /* P1 P49 · A6 : le Stichtag réglé (dernière version) ; AUS = la constante */
/** LA question, posée une seule fois : cette Wirkung donne-t-elle droit aux
 *  majorations À CE JOUR-LÀ ? `zuschl` vrai = Schicht normale. `lohn` vrai sans
 *  `zuschl` = Ausfall bezahlt — la case ne tranche que AVANT le Stichtag D1 ; un jour absent
 *  ou illisible = nouveau régime (pas d'argent deviné). `lohn` faux = jamais. */
export const zuschlagPflicht=(w,date)=>!!(w&&(w.zuschl||(w.lohn&&AUSFALL_BEZAHLT_ZUSCHLAEGE&&ausfallZuschlagAltRecht(date))));
export const prozentSatz=(x)=>{const n=Number(x);if(!Number.isFinite(n))return 0;return Math.trunc(Number((n*10).toPrecision(12)))/10;};   // ORDRE DE PROPRIETAIRE, 22.10 (§0 bis 23 h 20) : « le calcul des prozent doit etre a 1 chiffre apres la virgule — 6,59 = 6,5 ». TRONQUE, jamais arrondi. `toPrecision(12)` D ABORD : sans lui 29/100*100 vaut 28.999999999999996 et la troncature naive rendrait 28,9 % (mesure : 65 cas sur ~80 000). Vers ZERO. Lecteurs et preuves : fix/ORDRE-PAIE-3-PROZENT-EINE-STELLE.md
// ---------- Zuschläge (V11): frei programmierbare Regeln — Beginn/Ende/Prozent/Tage in den Einstellungen ----------
export const ZUSCHLAG_DEF={regeln:[
 {id:"z-nacht",name:"Nachtzuschlag",proz:25,typ:"nacht",von:"22:00",bis:"06:00",tage:[],aktiv:true,lohnart:8100},
 {id:"z-so",name:"Sonntagszuschlag",proz:50,typ:"tag",von:"",bis:"",tage:[6],aktiv:true,lohnart:8101},
 {id:"z-fei",name:"Feiertagszuschlag",proz:125,typ:"feiertag",von:"",bis:"",tage:[],aktiv:true,lohnart:8102},
 {id:"z-sa",name:"Samstagszuschlag",proz:20,typ:"tag",von:"",bis:"",tage:[5],aktiv:false,lohnart:8103}],
 feiertage:["2026-01-01","2026-04-03","2026-04-06","2026-05-01","2026-05-14","2026-05-25","2026-10-03","2026-12-25","2026-12-26"]};
export const ZUSCHLAG_TYP={nacht:"Zeitfenster (Nacht)",tag:"Wochentag(e)",feiertag:"Feiertage",immer:"Immer",ueberstunden:"Überstunden (nach X h/Tag)"};   // K1-LOHN-ZUSCHLAG 30.10.2026 : « le uz c'est après 8h » — der Name sagt die Schwelle
// 30.10.2026 · K3-ZUSCHLAG-SAETZE (Inhaber Nr. 9, #20 6521778616 / 6521783276) : « der ÜZ bezieht sich auf die Referenz
// von 8 h Arbeit ». Une règle de type `ueberstunden` majore les heures NETTES d'un Einsatz au-delà de sa Tagesreferenz
// (`referenzStunden`, défaut 8). Elle n'est PAS dans ZUSCHLAG_DEF : sans règle saisie par le Lohnmanager, pas de ÜZ —
// la paie d'aujourd'hui (n°282, AZK) ne bouge pas. Versions et « gültig ab » : celles des autres règles (même nom).
export const UEZ_TYP="ueberstunden"; export const UEZ_REFERENZ_STANDARD=8;
export const referenzStundenVon=(r)=>{const n=Number(String((r&&r.referenzStunden)??"").replace(",","."));return Number.isFinite(n)&&n>0&&n<=24?n:UEZ_REFERENZ_STANDARD;};
// ============================================================
//  30.10.2026 · K1-LOHN-ZUSCHLAG — JEDER ZUSCHLAG IN % ODER IN € PRO STUNDE.
//  Inhaber 20:30Z (#43 6532799236) : « le lohnmanager peut lui-même entrer les
//  taux en euro de tous les zuschläge » ; QCM B1.2 : « en % et en eur/h ».
//  Eine Regel trägt wahlweise `einheit:"eur"` und `eurProStunde` (Brutto, B1.3 a).
//  Dann ist ihr Betrag Minuten/60 × Satz in € ; sonst wie bisher h × Grundlohn × %.
//  Mehrere Regeln addieren sich weiter (B1.5 a). OHNE gültigen €-Satz gilt der
//  %-Wert der Regel : keine bestehende Abrechnung ändert sich. Versionen « ab
//  Datum » und der geschlossene Monat : wie beim % (gleicher Name = Version).
// ============================================================
export const ZUSCHLAG_EINHEIT={proz:"% vom Grundlohn",eur:"€ pro Stunde"}; export const EUR_PRO_STUNDE_MAX=100;   // 04.11.2026 · AUD-D16-G5-011 → LN-ABGLEICH : la base est le GRUNDLOHN (`zuschlagBasisAm`), comme dans les Lohnnachweise de la maison ; le libellé dit ce que la paie calcule
export const eurProStundeVon=(r)=>{if(!r||r.einheit!=="eur")return null;const s=String(r.eurProStunde??"").trim().replace(",",".");if(s==="")return null;const n=Number(s);return Number.isFinite(n)&&n>=0&&n<=EUR_PRO_STUNDE_MAX?Math.round(n*100)/100:null;};
/** Der Zuschlag in € für `h` Stunden : €/h-Regel → h × Satz ; sonst h × Grundlohn × % (ORDRE PAIE n°3 : % abgeschnitten). */
export const zuschlagEuro=(r,h,rate)=>{const e=eurProStundeVon(r);return e!=null?h*e:h*rate*prozentSatz(r&&r.proz)/100;};
/** Zahlt die Regel etwas ? (€-Satz > 0, sonst der abgeschnittene % > 0) */
export const zuschlagZahlt=(r)=>{const e=eurProStundeVon(r);if(e!=null)return e>0;const p=prozentSatz(r&&r.proz);return REVUE_LIB?p>0:!!p;};   // audit 11.11 (mod-lib G6) : « % > 0 » comme écrit — un taux négatif ne verse pas un Zuschlag négatif · l-revue-c : RÈGLE DE PAIE → interrupteur `lohn_revue_lib`, AUS par défaut (docs/schalter/lohn-revue-lib.md)
const zuschlagPosten=(r,ri,h,rate,extra)=>{const e=eurProStundeVon(r),pz=e!=null?0:prozentSatz(r.proz);return{name:r.name,lohnart:lohnartFuerRegel(r,ri),proz:pz,h,eur:zuschlagEuro(r,h,rate),...(e!=null?{eurProStunde:e}:{}),...(extra||{})};};
// ============================================================
//  DEFAUT S073-3 — LE FEIERTAGSZUSCHLAG S ARRETAIT AU 31.12.2026.
//
//  `ZUSCHLAG_DEF.feiertage` est un TABLEAU ECRIT A LA MAIN, et il ne porte
//  que 2026. Avec la configuration par defaut, le 01.01.2027 — un jour ferie
//  paye 125 % — ne portait AUCUN Zuschlag, sans un message : la ligne de paie
//  etait simplement plus basse. Mesure a la main sur l exemple de l en-tete :
//  10 h a 14,00 EUR font 140,00 EUR de Grundlohn, et le Feiertagszuschlag a
//  125 % vaut 175,00 EUR — c est donc 175,00 EUR qui manquaient a UN homme
//  pour UN jour.
//
//  LE TABLEAU RESTE LE MAITRE QUAND IL PARLE. La liste s edite dans les
//  reglages : une annee que la maison a ecrite n est jamais recalculee, meme
//  pour en retirer un jour. Le calcul ne sert qu aux annees dont la liste ne
//  dit RIEN — sinon on ecraserait une decision.
//
//  Les neuf jours feries valables dans toute l Allemagne : quatre dates
//  fixes, cinq accrochees a Paques. L arithmetique se fait en UTC parce que
//  seule la DATE est en jeu (meme raison que `berlinTagPlus`, dates.js) : en
//  heure locale, la nuit du changement d heure dure 23 h et un « +39 jours »
//  tomberait a cote.
// ============================================================
/** Le dimanche de Paques d une annee, en millisecondes UTC (Meeus/Gauss). */
function osterSonntagUtc(jahr){
  const a=jahr%19,b=Math.floor(jahr/100),c=jahr%100;
  const d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3);
  const h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4;
  const l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
  const monat=Math.floor((h+l-7*m+114)/31),tag=((h+l-7*m+114)%31)+1;
  return Date.UTC(jahr,monat-1,tag);
}
/** Les neuf jours feries nationaux allemands d une annee, en « AAAA-MM-JJ ».
 *  Le tableau de `ZUSCHLAG_DEF.feiertage` pour 2026 en sort a l identique —
 *  c est la verification que porte le banc. */
export function deutscheFeiertage(jahr,sd){const mk=jahr+"|"+lnAbgleichAb(sd),gemerkt=FEIERTAG_MERK.get(mk);if(gemerkt)return gemerkt.slice();   // 05.11.2026 · D19-G1 : gemerkt je (Jahr, Stichtag) — `zuschlaegeFuer` fragt sie zweimal je Schicht ; immer eine NEUE Liste · `sd` : der Stichtag des Abgleichs (Fronleichnam) aus den Stammdaten — ohne sd der Standard
  const j=Number(jahr);
  if(!Number.isInteger(j)||j<1900||j>2200)return[];
  const TAG=86400000,o=osterSonntagUtc(j);
  const iso=(ms)=>new Date(ms).toISOString().slice(0,10);
  const liste=[
    iso(Date.UTC(j,0,1)),      // Neujahr
    iso(o-2*TAG),              // Karfreitag
    iso(o+1*TAG),              // Ostermontag
    iso(Date.UTC(j,4,1)),      // Tag der Arbeit
    iso(o+39*TAG),             // Christi Himmelfahrt
    iso(o+50*TAG),             // Pfingstmontag
    ...(iso(o+60*TAG)>=lnAbgleichAb(sd)?[iso(o+60*TAG)]:[]),   // Fronleichnam (Hessen) — LN-ABGLEICH 04.11.2026 : in den Lohnnachweisen ein Feiertag ; ab dem Stichtag (2026 lag er davor : die Liste 2026 bleibt). Der Stichtag der STAMMDATEN (sd.lnAbgleichAb, « aus » = nie), nicht nur der globale Standard
    iso(Date.UTC(j,9,3)),      // Tag der Deutschen Einheit
    iso(Date.UTC(j,11,25)),    // 1. Weihnachtstag
    iso(Date.UTC(j,11,26)),    // 2. Weihnachtstag
  ].sort();if(FEIERTAG_MERK.size>=500)FEIERTAG_MERK.clear();FEIERTAG_MERK.set(mk,liste);return liste.slice();
}const FEIERTAG_MERK=new Map();
/** Les jours feries a retenir pour UNE annee : ceux que la maison a ecrits
 *  quand elle en a ecrit, le calcul sinon. */
export const FEIERTAG_ZUSATZ_SCHALTER="lohn:feiertag_zusatz_behaelt_kalender_1117"; export function feiertageFuerJahr(liste,jahr,sd){
  const j=Number(jahr);
  const eigene=(Array.isArray(liste)?liste:[]).map(x=>String(x==null?"":x).trim()).filter(Boolean);
  if(!Number.isInteger(j))return eigene;
  const praefix=`${String(j).padStart(4,"0")}-`;
  if(!eigene.some(x=>x.startsWith(praefix)))return eigene.concat(deutscheFeiertage(j,sd)); if(!lohnEntscheidAn(FEIERTAG_ZUSATZ_SCHALTER))return eigene; const kal=deutscheFeiertage(j,sd); return eigene.some(x=>x.startsWith(praefix)&&kal.includes(x))?eigene:eigene.concat(kal);   // A1 (17.11.2026) : unter lohn:feiertag_zusatz_behaelt_kalender_1117 löscht ein Jahr, das NUR Zusatztage trägt (alter Editor « + Feiertag »), den Kalender nicht mehr
}
// ============================================================
//  05.09.2026 · DÉCISION 3 (les 26 du matin) — UNE RÈGLE DE ZUSCHLAG PORTE
//  SA DATE D'EFFET.
//
//  « Champ « gültig ab » par règle — chantier ; un mois clos garde ses
//  valeurs. » (ENTSCHEIDUNGEN-26-2026-09-05.md, A/3, sur S13.)
//
//  MESURE D'AVANT (S13, terrain du 05.10 à 10:00, rendu 13.fix.json) : la
//  chefin passe le Nachtzuschlag de 25 % à 30 % « à partir du 01.10 ». Rien
//  dans `{id,name,proz,typ,von,bis,tage,aktiv,lohnart}` ne portait une date :
//  `zuschlaegeFuer` appliquait donc la règle D'AUJOURD'HUI à N'IMPORTE QUELLE
//  date passée. SEPTEMBRE — déjà payé, déjà exporté en DATEV, déjà CLOS — se
//  recalculait à 30 % à la première relecture, parce que `state:lohnabschluss`
//  est un verrou d'ÉCRITURE, pas un gel de VALEURS, et que le Lohn-Monat se
//  recalcule à la lecture. Sur le seul exemple du scénario : 10 h de nuit à
//  14,00 €/h font 35,00 € à 25 % et 42,00 € à 30 % — +7,00 € par homme et par
//  mois rétrospectif. C'est la signature d'échec centrale de S13
//  (« septembre recalculé à 30 % »).
//
//  LA RÈGLE, EN UNE PHRASE : une Schicht est jugée par la règle en vigueur À
//  SA DATE. Le champ est OPTIONNEL et vide veut dire « depuis toujours » —
//  c'est la migration de forme voulue par la décision : les règles existantes
//  restent SANS date et ne changent donc pas d'un centime. Aucune valeur par
//  défaut n'est posée dans `ZUSCHLAG_DEF` ni dans `normSd` : poser une date
//  sur les quatre règles de la maison ferait exactement le contraire.
//
//  UNE DATE ILLISIBLE N'EST PAS UNE DATE. Une règle DATÉE dont la Schicht ne
//  sait pas dire son jour ne s'applique pas : on ne devine pas de quel côté
//  d'une frontière d'argent tombe une Schicht sans date. Les règles SANS date
//  gardent le comportement d'avant, mot pour mot (`typ:"nacht"` et `"immer"`
//  majorent déjà une Schicht non datée ; `tag`/`feiertag` ne le pouvaient pas).
// ============================================================
/** La date d'effet d'une règle, normalisée : `""` (depuis toujours) ou
 *  `"YYYY-MM-DD"`. Tout le reste — un mois seul, une graphie allemande, un
 *  espace — vaut « depuis toujours » : un champ que l'on ne sait pas lire ne
 *  doit jamais retirer de l'argent en silence. */
export const gueltigAbVon=(r)=>{const s=clean((r&&r.gueltigAb)||"");
  return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:"";};
/** Cette règle vaut-elle CE jour-là ? Sans date d'effet : toujours. */
export function regelGiltAm(r,date){
  const ab=gueltigAbVon(r);
  if(!ab)return true;
  const d=revDate(date);const tag=d?isoDay(d):"";
  if(!tag)return false;                       // datée + jour illisible = pas d'argent deviné
  return tag>=ab;}
/** Le JOUR auquel une porte JUGE ses règles. Un mois (`YYYY-MM`) est jugé à
 *  son PREMIER jour — c'est déjà l'instant que la paie retient quand elle
 *  range les euros du mois sous un nom (le premier Einsatz du mois donne son
 *  numéro à la ligne, `logic.js#berechneLohnMonat`).
 *
 *  Le jour est construit en heure LOCALE, jamais par la lecture ISO nue d'un
 *  moteur : celle-ci pose minuit UTC, et `isoDay` — qui lit l'heure locale,
 *  n°252 — rendrait alors la VEILLE à l'ouest de Greenwich. Une frontière
 *  d'argent ne se franchit pas à cause d'un fuseau. */
export function regelStichtag(x){
  if(typeof x==="string"){
    const m=/^\s*(\d{4})-(\d{2})(?:-(\d{2}))?\s*$/.exec(x);
    if(m)return new Date(+m[1],+m[2]-1,m[3]?+m[3]:1);}
  return revDate(x);}
// ------------------------------------------------------------
//  05.09.2026 (fin de la décision 3) — DEUX VERSIONS D'UNE MÊME RÈGLE NE SE
//  CUMULENT PAS : LA PLUS RÉCENTE EN VIGUEUR GAGNE.
//
//  CE QUI MANQUAIT ENCORE, et sans quoi le champ était INUTILISABLE. Le
//  terrain de S13 est « le Nachtzuschlag passe de 25 % à 30 % à partir du
//  01.10 ». Avec la seule date d'effet, les deux gestes possibles étaient tous
//  les deux faux :
//   · DATER LA RÈGLE EXISTANTE (30 %, gültig ab 01.10) — septembre perd alors
//     son Nachtzuschlag ENTIER : la règle n'est pas encore en vigueur. Pas
//     « garde ses valeurs » : les efface.
//   · AJOUTER UNE SECONDE RÈGLE (30 %, gültig ab 01.10) à côté de l'ancienne
//     (25 %, sans date) — en octobre les DEUX sont en vigueur et s'ajoutent :
//     55 %. Les règles « s'additionnent » (Nacht + Sonntag), c'est écrit à
//     l'écran, et c'est vrai de deux règles DIFFÉRENTES ; deux versions de la
//     MÊME règle ne sont pas deux majorations.
//
//  LE NOM EST L'IDENTITÉ, la maison le dit déjà partout : `zuschlagNamen`
//  dédoublonne par nom, `lohnartFuerZuschlagName` retrouve un numéro par nom,
//  et le Lohn-Monat range les euros sous le nom du Zuschlag. Deux règles de
//  même nom sont donc deux VERSIONS d'un même Zuschlag ; à une date donnée,
//  celle qui vaut est la dernière entrée en vigueur.
//
//  ET RIEN NE CHANGE POUR QUI N'A PAS DE DATE. La sélection ne s'applique
//  qu'aux groupes de même nom dont AU MOINS UNE version porte un « gültig
//  ab ». Aucune configuration d'aujourd'hui n'en porte (le champ est né ce
//  matin) : à cet instant, cette fonction ne retire pas une seule règle, donc
//  pas un seul centime. Elle n'a d'effet qu'à partir du geste qui la demande.
// ------------------------------------------------------------
/** Les INDEX de `regeln` qu'il faut laisser de côté à cette date : inactives
 *  mises à part, ce sont les règles pas encore en vigueur et les versions
 *  périmées d'un nom qui en a de plus récentes.
 *
 *  On rend des INDEX, pas une liste filtrée : le rang d'une règle décide
 *  encore du numéro de Lohnart par défaut (n°292 — « désactiver le
 *  Nachtzuschlag faisait glisser le Sonntagszuschlag de 8101 à 8100 »). Filtrer
 *  le tableau rejouerait ce défaut à chaque date. */
export function zuschlagAusserKraftAm(regeln,date){
  const alle=Array.isArray(regeln)?regeln:[],uezSperre=lohnEntscheidAn(UEZ_WOCHENTAG_SPERRE_SCHALTER);
  const raus=new Set();
  // ① les noms dont au moins une version est DATÉE : eux seuls sont soumis à
  //    la sélection de version.
  const datiert=new Set();
  alle.forEach((r)=>{if(r&&r.aktiv&&gueltigAbVon(r))datiert.add(String(r.name||""));});
  // ② la plus récente en vigueur, par nom.
  const beste=new Map();
  alle.forEach((r,i)=>{
    if(!r||!r.aktiv)return; if(uezSperre&&uezWochentagRegel(r)){raus.add(i);return;}   // 18.11.2026 (Inhaber « il faut enlever ce réglage ») : unter lohn:uez_wochentag_sperre_1118 zahlt eine ÜZ-Regel « Wochentag Mo–So » nie (ÜZ gilt erst nach der Tagesreferenz) ; AUS = wie bisher
    if(!regelGiltAm(r,date)){raus.add(i);return;}
    const n=String(r.name||"");
    if(!datiert.has(n))return;
    const ab=gueltigAbVon(r);
    const b=beste.get(n);
    if(!b||ab>b.ab){if(b)raus.add(b.i);beste.set(n,{i,ab});}
    else raus.add(i);});
  return raus;}
/** Les règles EN VIGUEUR à cette date — actives, déjà entrées en vigueur, et
 *  sans version plus récente du même nom. La seule porte de lecture des
 *  règles : les écrans qui listent des colonnes de Zuschlag pour un mois donné
 *  la posent, comme `zuschlaegeFuer`. */
export function zuschlagRegelnAm(sd,date){
  const Z=(sd&&sd.zuschlaege)||ZUSCHLAG_DEF;
  const alle=(Z.regeln)||[];
  const raus=zuschlagAusserKraftAm(alle,date);
  return alle.filter((r,i)=>r&&r.aktiv&&!raus.has(i));}
// ============================================================
//  05.09.2026 · BEFUND LNS-005 — LE VMA A DEUX LECTURES LÉGITIMES, ET
//  PROPRIETAIRE VEUT LE CHOIX (ordre du 05.09, 23 h 15).
//
//  LE FAIT MESURÉ (VT-LNS, BEFUNDE.jsonl n°4). `nachweisMonat` calcule le
//  Verpflegungsmehraufwand — 14,00 € par jour dès 8 h NETTES en déplacement,
//  exonéré d'impôt et de charges — et l'imprime dans « Lohnkosten-Gesamt »
//  du Stundenzettel remis à l'homme. La PAIE ne le connaît pas :
//  `berechneLohnMonat` n'a pas de ligne pour lui, `datevZeilen` pas de
//  Lohnart, `csvMonat` pas de colonne. Sur ce monde : 910,00 € imprimés sur
//  six documents officiels et versés par AUCUNE porte.
//
//  LES DEUX LECTURES SONT VRAIES, CHACUNE DANS SON CAHIER :
//   · A — cahier VT-LNS §8 (le VMA est une composante des Lohnkosten) et le
//     gabarit lui-même, dont la ligne s'appelle « Lohnkosten-VMA » : alors il
//     se VERSE, et le Nachweis dit juste.
//   · B — cahier des 150, S039 (« VMA 14 € sur le Nachweis, hors Brutto ») :
//     alors il ne se verse pas ici, et c'est le NACHWEIS qui doit cesser de
//     l'additionner à un total qu'aucune fiche de paie ne suit.
//
//  D'OÙ UN RÉGLAGE, ET SON DÉFAUT. `modus: "hinweis"` est l'argent
//  d'AUJOURD'HUI : aucun euro ne bouge tant qu'un être humain n'a pas fait le
//  geste. `modus: "auszahlung"` ouvre la ligne de Lohnart. Le réglage vit là
//  où vivent les règles de Zuschlag (`state:lohnsaetze`, même domaine de
//  droit), et il porte un « gültig ab » comme elles — donc une Schicht est
//  jugée par le régime EN VIGUEUR À SA DATE, et un mois clos garde le sien
//  (décision 3, `regelGiltAm`, mot pour mot).
//
//  UNE SEULE ARITHMÉTIQUE. La règle du jour éligible (`≥ schwelle` heures
//  NETTES) était écrite dans `nachweis.js` ; elle est ici désormais, et les
//  deux surfaces — le Stundenzettel et la porte de la paie — la DEMANDENT.
//  Deux arithmétiques pour un euro, c'est le n°230 rejoué (et c'est
//  précisément ce que LNS-005 reproche à l'état d'avant : un montant qui
//  n'existe que d'un côté).
// ============================================================
/** Le régime du VMA, tel que la maison le pose par défaut. `abStunden` est le
 *  nom HISTORIQUE du seuil (`nachweis.js#VMA_STANDARD`, legacy/App.jsx) :
 *  `schwelle` est le nom de la décision, les deux disent le même nombre et
 *  `vmaRegelAm` les rend TOUS LES DEUX — aucun lecteur d'avant ne casse. */
export const VMA_DEF=Object.freeze({modus:"hinweis",satz:14,schwelle:8,gueltigAb:""});
/** Les deux seuls régimes. « hinweis » = imprimé, jamais versé ; « auszahlung »
 *  = une Lohnart de paie, steuerfrei, sans Zuschlag et sans AZK. */
export const VMA_MODI=Object.freeze(["hinweis","auszahlung"]);
/** 04.11.2026 · LN-ABGLEICH : der VMA der Lohnnachweise — 8,00 € je Tag ab 8 h netto, ausgezahlt. */
export const LN_VMA=Object.freeze({satz:8,schwelle:8});
/** Le régime EN VIGUEUR à une date (`Date`, « YYYY-MM » ou « YYYY-MM-DD » ;
 *  un mois est jugé à son premier jour, `regelStichtag`). Sans date :
 *  aujourd'hui.
 *
 *  LA DATE D'EFFET NE RÉTROAGIT PAS, et c'est tout le sujet : tant que le
 *  jour jugé est ANTÉRIEUR au « gültig ab », le régime est celui d'avant —
 *  et le régime d'avant est le DÉFAUT de la maison, « hinweis ». Un mois déjà
 *  payé et clos ne peut donc pas se mettre à devoir 14 € par jour parce que
 *  quelqu'un a coché une case en octobre. Une date illisible ne met rien en
 *  vigueur (`regelGiltAm`) : on ne devine pas de quel côté d'une frontière
 *  d'argent tombe une Schicht sans date. */
/** K3-ZUSCHLAG-SAETZE : la version datée du VMA en vigueur ce jour-là (`{satz, schwelle, gueltigAb}`), ou `null`. */
export function vmaVersionAm(vma,datum){
  const liste=Array.isArray(vma&&vma.versionen)?vma.versionen:[];let beste=null;
  for(const v of liste){const ab=gueltigAbVon(v);if(!ab||!regelGiltAm(v,datum))continue;if(!beste||ab>gueltigAbVon(beste))beste=v;}
  return beste;}
export function vmaRegelAm(sd,datum=null){
  const roh=(sd&&sd.vma)||{};
  const satz=roh.satz!=null&&roh.satz!==""?+roh.satz:VMA_DEF.satz;
  const schwelleRoh=roh.schwelle!=null&&roh.schwelle!==""?roh.schwelle
    :(roh.abStunden!=null&&roh.abStunden!==""?roh.abStunden:VMA_DEF.schwelle);
  const schwelle=+schwelleRoh;
  const gueltigAb=gueltigAbVon(roh);
  const gewuenscht=VMA_MODI.includes(clean(roh.modus))?clean(roh.modus):VMA_DEF.modus;
  // La date d'effet ne gouverne QUE le régime : le taux et le seuil imprimés
  // restent ceux du réglage (le gabarit a toujours imprimé le taux courant).
  const inKraft=regelGiltAm({gueltigAb},datum==null?new Date():datum);
  // K3-ZUSCHLAG-SAETZE (30.10.2026) : le Satz et la Schwelle ont leur historique (`vma.versionen`, saisi par le
  // Lohnmanager « ab Datum »). La version la plus récente EN VIGUEUR ce jour-là l'emporte ; avant la première, le
  // réglage d'avant — aucun mois déjà payé ne change.
  const ver=vmaVersionAm(roh,datum==null?new Date():datum);
  // 04.11.2026 · LN-ABGLEICH : die Lohnnachweise zahlen 8,00 € je Baustellentag ab 8 h netto AUS (Zeile
  // « Lohnkosten-VMA »). Ab `sd.vmaAb` (sonst sd.lnAbgleichAb, Standard 01.09.2026) ist das die Regel — wie eine
  // gespeicherte Version « ab 01.09.2026 ». Eine eigene Version oder ein eigener Modus des Lohnmanagers, SPÄTER
  // datiert, gewinnt weiter ; ein Monat davor behält seinen Regime.
  const lnAb=lnAbgleichAb(sd,"vmaAb");
  // l-revue-c 11.11 (R24 lot 4, interrupteur `lohn_revue_lib`, AUS) : AN, un Modus daté plus tard ne gouverne qu'À
  // PARTIR de sa date (les mois d'avant gardent le régime LN), et une version (Satz/Schwelle) ne change pas le régime.
  const lnGilt=lnAbgleichGilt(sd,"vmaAb",datum==null?new Date():datum);
  if(lnGilt&&!(ver&&gueltigAbVon(ver)>lnAb)&&!(gueltigAb&&gueltigAb>lnAb&&(!REVUE_LIB||inKraft))){
    return {modus:"auszahlung",satz:lohnEinstellungWert("vma.ln.satz",datum,LN_VMA.satz),schwelle:lohnEinstellungWert("vma.ln.schwelle",datum,LN_VMA.schwelle),abStunden:lohnEinstellungWert("vma.ln.schwelle",datum,LN_VMA.schwelle),   /* P1 P49 · A15 : LN-VMA « gültig ab » au jour ; sans date ou AUS = LN_VMA */
      gueltigAb:lnAb,modusGewuenscht:"auszahlung",inKraft:true,versionAb:lnAb,lnAbgleich:true,
      lohnart:(+((sd&&sd.vma&&sd.vma.lohnart)??NaN)>0)?Math.trunc(+sd.vma.lohnart):VMA_LOHNART};}
  if(ver){const vs=+ver.satz,vw=+ver.schwelle;
    // AN : sans Modus propre EN VIGUEUR, le régime reste celui qui valait (LN : versé) — une version porte un Satz et une Schwelle, pas un régime
    const eigenerModus=VMA_MODI.includes(clean(roh.modus))&&inKraft;
    return {modus:REVUE_LIB&&!eigenerModus&&lnGilt?"auszahlung":(inKraft?gewuenscht:VMA_DEF.modus),
      satz:Number.isFinite(vs)&&vs>=0?vs:(Number.isFinite(satz)?satz:VMA_DEF.satz),
      schwelle:Number.isFinite(vw)&&vw>0?vw:(Number.isFinite(schwelle)&&schwelle>0?schwelle:VMA_DEF.schwelle),
      abStunden:Number.isFinite(vw)&&vw>0?vw:(Number.isFinite(schwelle)&&schwelle>0?schwelle:VMA_DEF.schwelle),
      gueltigAb,modusGewuenscht:gewuenscht,inKraft,versionAb:gueltigAbVon(ver),
      lohnart:(+((sd&&sd.vma&&sd.vma.lohnart)??NaN)>0)?Math.trunc(+sd.vma.lohnart):VMA_LOHNART};}
  return {modus:inKraft?gewuenscht:VMA_DEF.modus,
    satz:Number.isFinite(satz)?satz:VMA_DEF.satz,
    schwelle:Number.isFinite(schwelle)&&schwelle>0?schwelle:VMA_DEF.schwelle,
    // `abStunden` — le nom que `nachweis.js` et `legacy/App.jsx` lisent depuis
    // toujours. On ne renomme rien : on ajoute le nom neuf à côté.
    abStunden:Number.isFinite(schwelle)&&schwelle>0?schwelle:VMA_DEF.schwelle,
    gueltigAb,modusGewuenscht:gewuenscht,inKraft,
    lohnart:(+((sd&&sd.vma&&sd.vma.lohnart)??NaN)>0)?Math.trunc(+sd.vma.lohnart):VMA_LOHNART};}
/** LA RÈGLE DU JOUR ÉLIGIBLE, une fois pour toutes : ce que le Stundenzettel
 *  applique depuis sa naissance — les heures NETTES de la ligne atteignent-
 *  elles le seuil ? Rend l'EURO du jour (le taux, ou 0), pas un booléen : le
 *  montant et la condition ne peuvent alors plus diverger. */
export function vmaTagesSatz(netMin,regel){
  const r=regel||VMA_DEF;
  const std=Math.round(((+netMin||0)/60)*100)/100;   // l'heure de l'ÉCRAN (nachweis.js#H)
  return std>=(+r.schwelle||+r.abStunden||VMA_DEF.schwelle)?(+r.satz||0):0;}
/** LA LIGNE DE LOHNART DU MOIS — `tage` jours × `satz`, arrondie UNE fois
 *  (n°230). C'est le niveau auquel l'argent est déclaré, imprimé et versé. */
export function vmaMonatLinie(tage,regel){
  const r=regel||VMA_DEF;
  const n=Math.max(0,Math.trunc(+tage||0));
  return {tage:n,satz:+r.satz||0,lohnart:r.lohnart||VMA_LOHNART,
    betrag:geldLinie(n*(+r.satz||0))};}
// ============================================================
//  n°292 · WORTLAUT 159 — LE NUMÉRO DE LOHNART VIT DANS LA RÈGLE.
//
//  Proprietaire, 20.08 : « il faut des numero fixe et saisissable » · « le numero
//  suit le rang de regle » · « pour l instant mais le steueruberater doit
//  avoir la possiblite de mettre ses numero lui meme apres ».
//
//  Mesuré en production le 20.08 sur `index-2U8b9eXL.js`, même mois, même
//  Mitarbeiter, mêmes euros, UNE seule case changée (l'`AKTIV` du
//  Nachtzuschlag) : règles actives → `8100 Nachtzuschlag 22,00 €` ·
//  `8101 Sonntagszuschlag 44,00 €` ; Nacht désactivé → `8100
//  Sonntagszuschlag 44,00 €`. Le Sonntagszuschlag avait changé de numéro de
//  Lohnart sans qu'aucune décision comptable n'ait été prise — parce que le
//  numéro était attribué à la volée, dans l'ordre d'apparition DE CET
//  EXPORT (`let laNext = 8100`), par les DEUX portes DATEV.
//
//  Le numéro est désormais un RÉGLAGE de la règle, comme son pourcentage :
//  une seule autorité (SINGLE_SOURCE), les exports la LISENT. Le défaut se
//  pose une fois, au rang de la règle ; ensuite plus rien ne le déplace —
//  ni une désactivation, ni une suppression, ni un changement d'ordre.
// ============================================================
export const ZUSCHLAG_LOHNART_BASIS=8100;
/** 05.09.2026 · DÉCISION 4 — le numéro de la ligne de GRUNDLOHN Baustelle.
 *  Il était écrit en littéral `1000` dans le seul export DATEV
 *  (`modules/lohn/logic.js#datevZeilen`) ; depuis que la Statistik agrège
 *  « comme la paie, par ligne de Lohnart », deux fichiers nomment la même
 *  ligne — donc elle a UN domicile, ici, avec les autres numéros. */
export const LOHNART_GRUNDLOHN=1000;
//  Les quatre règles de la maison portent leur numéro par leur IDENTITÉ, pas
//  par leur place : une config d'avant le n°292 n'a pas de champ `lohnart`,
//  et retomber sur « 8100 + rang » ferait glisser les numéros à la première
//  suppression — exactement le défaut qu'on ferme.
const ZUSCHLAG_LOHNART_HERKUNFT={"z-nacht":8100,"z-so":8101,"z-fei":8102,"z-sa":8103};
/** Le numéro d'une règle : le sien s'il est posé, sinon celui de son identité,
 *  sinon le rang (8100 + position) — le défaut du Wortlaut, posé UNE fois. */
export function lohnartFuerRegel(r,i){
  const n=+((r&&r.lohnart)??NaN);
  if(Number.isFinite(n)&&n>0)return Math.trunc(n);
  const alt=ZUSCHLAG_LOHNART_HERKUNFT[r&&r.id];
  return alt!=null?alt:ZUSCHLAG_LOHNART_BASIS+(+i||0);}
/** Le numéro d'une règle NEUVE : son rang, et le premier libre si ce rang est
 *  déjà pris (une règle supprimée puis recréée ne vole le numéro de personne). */
export function naechsteFreieLohnart(regeln){
  const liste=regeln||[];
  const belegt=new Set(liste.map((r,i)=>lohnartFuerRegel(r,i)));
  let n=ZUSCHLAG_LOHNART_BASIS+liste.length;
  while(belegt.has(n))n++;
  return n;}
/** GELER les numéros avant toute écriture de la liste : après ce passage,
 *  chaque règle PORTE son numéro, donc réordonner ou supprimer ne déplace
 *  plus personne. C'est la clause ④ rendue structurelle, pas promise. */
export const mitFestenLohnarten=(regeln)=>(regeln||[]).map((r,i)=>({...r,lohnart:lohnartFuerRegel(r,i)}));
// ------------------------------------------------------------
//  05.09.2026 · DÉCISION 30 — DEUX VERSIONS DATÉES D'UNE MÊME RÈGLE NE SONT
//  PAS UN DOUBLON DE NUMÉRO.
//
//  « Ne comparer que les règles qui se chevauchent dans le temps : deux
//  versions datées ne sont pas un doublon ; le jeton ambre ne paraît que si
//  deux règles actives le même jour portent le même numéro. »
//  (ENTSCHEIDUNGEN-26-2026-09-05.md, décision 30, sur la décision 3.)
//
//  CE QUI SE PASSAIT. La décision 3 a donné à chaque règle son « gültig ab »,
//  et le geste qu'elle demande est d'AJOUTER une version : le Nachtzuschlag
//  25 % reste tel quel, une seconde règle du MÊME nom porte 30 % à partir du
//  01.10. Le Steuerberater veut alors le MÊME numéro de Lohnart sur les deux
//  — c'est la même ligne de paie, la même colonne de son fichier ; changer de
//  numéro au 1er octobre serait exactement le n°292 rejoué à la main. Or
//  cette fonction comparait les numéros de TOUTES les règles à la fois, sans
//  regarder leurs dates : l'écran plantait son jeton ambre sur les deux
//  versions, et le seul moyen de le faire taire était de leur donner deux
//  numéros différents — c'est-à-dire de casser le fichier du Steuerberater.
//
//  LA RÈGLE. Un numéro n'est disputé que s'il est porté par deux règles EN
//  VIGUEUR LE MÊME JOUR. « En vigueur » est déjà défini une fois pour toutes
//  par la décision 3 (`zuschlagAusserKraftAm`) : active, déjà entrée en
//  vigueur, et sans version plus récente du même nom. Deux versions datées se
//  relaient donc sans jamais se croiser ; deux règles sans date se croisent
//  toujours (elles valent depuis toujours) et se disputent leur numéro comme
//  avant.
//
//  POURQUOI QUELQUES JOURS SUFFISENT à répondre pour tout le calendrier :
//  l'ensemble en vigueur ne change qu'aux dates d'effet posées. Entre deux
//  d'entre elles il est CONSTANT. On interroge donc le temps d'avant toute
//  date, puis chaque « gültig ab » — et on a vu tous les chevauchements
//  possibles, sans balayer un seul jour de plus.
// ------------------------------------------------------------
/** Les numéros portés par plus d'une règle EN VIGUEUR LE MÊME JOUR. Le champ
 *  est SAISISSABLE — le Steuerberater met ses numéros ; l'écran ne l'en
 *  empêche pas, il NOMME l'ambiguïté (leçon n°287 : un écart se voit, il ne
 *  se corrige pas seul). Rend aussi les INDEX en cause : l'écran ne marque
 *  que les règles qui se disputent vraiment le numéro, pas toutes celles qui
 *  le portent — une version relayée n'est la rivale de personne. */
export function lohnartKollisionen(regeln){
  const alle=Array.isArray(regeln)?regeln:[];
  // Les jours où la composition peut changer : d'abord AVANT toute date
  // d'effet — un jour illisible ne met en vigueur aucune règle datée
  // (`regelGiltAm`), ce qui est exactement le temps d'avant la première ;
  // ensuite chaque « gültig ab » posé.
  const tage=[null];const gesehen=new Set();
  alle.forEach((r)=>{const ab=gueltigAbVon(r);
    if(ab&&!gesehen.has(ab)){gesehen.add(ab);tage.push(regelStichtag(ab));}});
  const streit=new Map();
  for(const tag of tage){
    const ausserKraft=zuschlagAusserKraftAm(alle,tag);
    const par=new Map();
    alle.forEach((r,i)=>{
      if(!r||!r.aktiv||ausserKraft.has(i))return;
      const n=lohnartFuerRegel(r,i);
      if(!par.has(n))par.set(n,[]);
      par.get(n).push(i);});
    par.forEach((idx,n)=>{
      if(idx.length<2)return;
      if(!streit.has(n))streit.set(n,new Set());
      const s=streit.get(n);idx.forEach((i)=>s.add(i));});}
  return [...streit.keys()].sort((a,b)=>a-b).map((n)=>{
    const indizes=[...streit.get(n)].sort((a,b)=>a-b);
    return {lohnart:n,namen:indizes.map((i)=>(alle[i]&&alle[i].name)||"—"),indizes};});}
/** La porte des exports : le numéro d'un Zuschlag DÉJÀ agrégé, retrouvé par
 *  le nom que sa règle lui a donné — celui de la version EN VIGUEUR à la date
 *  demandée (décision 30 ; sans date, la première qui porte ce nom, comme
 *  avant le champ « gültig ab »). Si aucune version n'est en vigueur ce
 *  jour-là, le repli reste à l'intérieur du MÊME nom : c'est le numéro de ce
 *  Zuschlag-là, jamais celui d'un autre. Rend `null` si aucune règle ne porte
 *  le nom — on ne fabrique pas un numéro qui appartient peut-être à un autre. */
export function lohnartFuerZuschlagName(sd,name,date){
  const rs=(((sd&&sd.zuschlaege)||ZUSCHLAG_DEF).regeln)||[];
  const stichtag=date==null?null:regelStichtag(date);
  if(stichtag){
    const ausserKraft=zuschlagAusserKraftAm(rs,stichtag);
    const k=rs.findIndex((r,x)=>r&&r.name===name&&r.aktiv&&!ausserKraft.has(x));
    if(k>=0)return lohnartFuerRegel(rs[k],k);}
  const i=rs.findIndex((r)=>r&&r.name===name);
  return i<0?null:lohnartFuerRegel(rs[i],i);}
// ============================================================
//  TEST 48 · DÉFAUT n°230 — LE STUNDENZETTEL ET LA PORTE DE PAIE
//  NE DISAIENT PAS LE MÊME EURO.
//
//  Mesuré en production le 17.08 (T14-MA-B, 2026-08, cumul NZ+SZ+ÜZ) :
//  Nachweis 355,79 € · DATEV ligne par ligne 355,79 € · écran de paie, CSV,
//  PDF, Excel 355,78 €. Un centime — invisible sans cumul de deux Zuschläge,
//  et le TEST 48 existe pour les cumuls.
//
//  La cause n'était pas un mauvais calcul : c'était DEUX arrondis pour UN
//  fait. `zuschlaegeFuer` rend des euros EXACTS (12,65625 · 50,625) ;
//  `nachweisMonat` arrondissait CHAQUE ligne de Lohnart puis additionnait
//  (12,66 + 50,63 = 63,29), pendant que `berechneLohnMonat` et l'écran legacy
//  additionnaient l'exact puis arrondissaient le total (63,28). L'écran se
//  contredisait déjà tout seul : ses deux puces affichées ne faisaient pas
//  son propre total.
//
//  DÉCISION — la ligne d'argent est la LIGNE DE LOHNART DU MOIS, et elle
//  s'arrondit UNE fois, au centime. MOTIF : c'est le niveau auquel l'argent
//  est déclaré (une ligne DATEV par Lohnart), imprimé (le Stundenzettel remis
//  au Mitarbeiter) et versé ; et c'est déjà la convention des deux autorités
//  écrite avant (`kategorienLohn` par catégorie ; l'autorité mensuelle citée
//  ici, `ueberzeitZuschlagFuer`, a depuis été retirée par le n°282, sans que
//  la doctrine change). Un total n'est JAMAIS que la somme de ses lignes déjà arrondies —
//  sinon le brut versé ne peut pas s'expliquer par les lignes déclarées.
//
//  Corollaire, écrit ici pour que personne ne « corrige » l'inverse un jour :
//  `zuschlaegeFuer` NE DOIT PAS arrondir. Ses euros par Einsatz sont la
//  MATIÈRE de la ligne mensuelle, pas une ligne d'argent. Arrondir là
//  rouvrirait le n°65 (arrondir la matière, puis calculer sur l'arrondi).
//
//  Invariants : MONEY (l'euro versé = l'euro déclaré) et SINGLE_SOURCE
//  (un fait, un arrondi, une fonction).
// ============================================================
/** L'euro d'UNE ligne de paie, arrondi au centime — l'unique arrondi
 *  d'argent de l'application. Toute ligne qui part chez le Steuerberater,
 *  s'imprime sur le Nachweis ou s'affiche comme montant du mois passe par
 *  ici, et tout total se compose de lignes déjà passées par ici. */
// n°482 : le CALCUL est celui de la maison (`rund2`, lib/format.js) ; ce nom
// garde le SENS — l'euro d'une ligne de paie — et reste le seul par lequel
// une ligne d'argent passe.
export const geldLinie=(eur)=>rund2(eur);
/** n°230, le même défaut vu depuis L'ÉCRAN. Une ligne de détail par Einsatz
 *  peint son Grundlohn et ses Zuschläge DÉJÀ arrondis au centime, puis
 *  affichait un « Gesamt » calculé sur l'exact : mesuré en production le
 *  17.08 sur So 23.08 — « 135,00 € · Nachtzuschlag 12,66 € · Sonntagszuschlag
 *  50,63 € » et, au bout de la MÊME ligne, 198,28 €. Le lecteur additionne ce
 *  qu'il voit (198,29 €) et tombe à côté. Un total affiché est la somme de ce
 *  que sa ligne affiche — la même règle que `geldLinie`, à l'endroit où
 *  quelqu'un fait l'addition à la main. */
/*  Les deux portes nomment le même fait différemment — `L.zu` (lib/lohnVoll)
 *  et `L.zuschlaege` (module/lohnEinsatz) : on accepte les deux plutôt que
 *  d'écrire la règle deux fois. */
export const einsatzAnzeigeTotal=(L)=>{
  const liste=((L&&L.zu&&L.zu.list)||(L&&L.zuschlaege&&L.zuschlaege.list)||[]);
  return geldLinie(geldLinie((L&&L.grund)||0)+liste.reduce((s,z)=>s+geldLinie(z.eur),0));};
export function zuschlaegeFuer(sd,e,date,rate){
  const Z=(sd&&sd.zuschlaege)||ZUSCHLAG_DEF;
  if(!e.von||!e.bis||!rate||!e.net)return{list:[],sum:0};
  const a=parseHM(e.von),b0=parseHM(e.bis);
  if(a==null||b0==null)return{list:[],sum:0};
  // DEFAUT S073-6 — « 25:99 » N EST PAS UNE HEURE, ICI NON PLUS.
  // `netMinutes` refuse deja une borne impossible, mais `zuschlaegeFuer`
  // appelait `parseHM` sans jamais poser la question : « 25:99-99:99 »
  // fabriquait une fenetre de 4 380 minutes et autant de minutes majorees.
  if(!echteUhrzeit(a)||!echteUhrzeit(b0)||!minOk(e.von)||!minOk(e.bis))return{list:[],sum:0};   // revue 11.11 (P031-F2, interrupteur lohn_revue_lib) : la minute se juge sur la saisie
  let brut=b0-a;if(brut<=0)brut+=1440;
  // DEFAUTS S073-5 et S073-7 — LE RAPPORT NE DEPASSE JAMAIS UN.
  // `istEinsatz` pose `net = abrechnung.minuten` et GARDE les anciens
  // von/bis : le decompte du Lohn-Manager porte des MINUTES, pas une plage.
  // Le rapport `net/brut` passait alors au-dessus de 1 — 600 minutes
  // decomptees contre une plage de 240 donnent 2,5 — et chaque minute de la
  // fenetre se multipliait par 2,5 : une Schicht 22:00-02:00 (240 min, donc
  // 4 h de nuit au plus) rendait DIX heures de Nachtzuschlag. Au taux de
  // l en-tete, 14,00 EUR a 25 %, c est 35,00 EUR factures au lieu de
  // 14,00 EUR. Le rapport sert a REDUIRE la fenetre quand on a travaille
  // moins que la plage ; il ne l etire pas.
  // Et il se mesure sur les minutes VECUES (l. 638), jamais sur l horloge.
  const base=revDate(date);
  // S073-3 : les jours feries de l ANNEE DE LA SCHICHT, pas d un tableau
  // arrete a 2026.
  // R3.3 : une Schicht du 31.12 vit aussi le 01.01 — l annee SUIVANTE compte.
  const feyHaus=new Set([...feiertageFuerJahr(Z.feiertage,base?base.getFullYear():null,sd),...(base?feiertageFuerJahr(Z.feiertage,base.getFullYear()+1,sd):[])]),fey=feiertageArbeitsort(sd,e,base,feyHaus)||feyHaus;   // T44 (16.11, lohn:feiertag_arbeitsort AUS) : AN → les fériés du Land du CHANTIER quand il est saisi et ≠ Land de l'entreprise (lib/feiertageLand.js) ; sinon la liste de la maison
  const res=[];const gel=gelebteMinuten(base,a,b0,brut,e.istTagVersatz);const ratio=Math.min(1,e.net/(gel.length||brut));
  // 04.11.2026 · LN-ABGLEICH (Entscheid 4) : in den Lohnnachweisen der Firma geht die GANZE Pause vom
  // Nacht-, Sonntags- bzw. Feiertagsteil ab (22:00–06:00, 45 min Pause → NZ 23–06 = 7 h − 0,75 = 6,25 h),
  // nicht anteilig. Ab `sd.pauseZuschlagAb` (sonst sd.lnAbgleichAb, Standard 01.09.2026) ; davor anteilig wie bisher.
  const pauseGanz=lnAbgleichGilt(sd,"pauseZuschlagAb",base);const pauseMin=Math.max(0,(gel.length||brut)-(+e.net||0));
  const stundenAus=(m)=>pauseGanz?Math.min(+e.net||0,Math.max(0,m-pauseMin))/60:m*ratio/60;
  // 05.11.2026 · LN-KONFORMITÄT (`sd.pauseNachMitternachtAb`) : über Mitternacht liegt die Pause der Nachweise NACH 00:00 —
  // ein Fenster verliert sie nur aus seinem Teil nach Mitternacht (Sonntag 20:00–05:45, 45 min : SZ 20–24 = 4 h,
  // NZ 23–05:45 = 6,75 − 0,75 = 6 h ; Samstag 20:00–05:00 : SZ 0–5 = 5 − 0,75 = 4,25 h). Ohne Mitternacht : wie oben.
  let iMitternacht=-1;for(let i=1;i<gel.length;i++){if(gel[i].t<gel[i-1].t){iMitternacht=i;break;}}
  const nachMitternacht=pauseGanz&&iMitternacht>0&&lnAbgleichGilt(sd,"pauseNachMitternachtAb",base);
  const stundenAusTeil=(m,mNach)=>nachMitternacht?Math.min(+e.net||0,(m-mNach)+Math.max(0,mNach-pauseMin))/60:stundenAus(m);
  const REGELN=Z.regeln||[];
  // Décision 3 (05.09) : la règle est jugée à la DATE DE LA SCHICHT, jamais à
  // celle du jour où quelqu'un ouvre l'écran — et deux versions d'un même nom
  // ne se cumulent pas. C'est ce qui laisse un mois clos à ses valeurs.
  const ausserKraft=zuschlagAusserKraftAm(REGELN,base);let feyD=null,feyJa=false;const feyAm=(d)=>{if(d!==feyD){feyD=d;feyJa=fey.has(isoDay(d));}return feyJa;};   // W2 (M3.vitesse, 12.11) : `d` est UN objet Date par jour (gelebteMinuten, jamais modifié) — l'isoDay du jour se calcule une fois par jour, plus une fois par minute et par règle
  // n°292 : le rang sert au DÉFAUT du numéro, jamais à le recalculer — on
  // parcourt donc la liste avec sa position, et `lohnartFuerRegel` tranche.
  for(let ri=0;ri<REGELN.length;ri++){
    const r=REGELN[ri];
    // DEFAUT S073-8 — une entree `null` dans `regeln` (config abimee, import
    // ancien) faisait lever un TypeError en pleine paie. Une regle illisible
    // ne se calcule pas, et elle n emporte pas les autres avec elle.
    if(!r||!r.aktiv||!zuschlagZahlt(r))continue;   // ORDRE PAIE n°3 : la garde juge le taux TRONQUE — tout taux sous 0,1 % tronque a 0, donc ne verse plus rien et ne fait plus de ligne (mesure : 0,09 % versait 9 centimes sur 101,25 €). Dit a Proprietaire dans fix/ORDRE-PAIE-3-PROZENT-EINE-STELLE.md §4a
    if(ausserKraft.has(ri))continue;
    if(r.typ===UEZ_TYP){const ref=referenzStundenVon(r)*60,vor=Math.max(0,+e.uezVorlaufMin||0),ueber=Math.max(0,vor+(+e.net||0)-ref)-Math.max(0,vor-ref);   // m6 (07.11) : PAR JOUR — `uezVorlaufMin` (mitUezTagesVorlauf) = les minutes nettes déjà faites ce jour-là   // K3-ZUSCHLAG-SAETZE : les minutes NETTES au-delà de la Tagesreferenz, sans fenêtre horaire
      if(ueber>0)res.push(zuschlagPosten(r,ri,ueber/60,rate,{typ:UEZ_TYP}));   // K1-LOHN-ZUSCHLAG : € pro Stunde oder %
      continue;}
    const v=r.von?parseHM(r.von):null,b=r.bis?parseHM(r.bis):null;
    const inWin=(t)=>{if(v==null||b==null)return true;return v<=b?(t>=v&&t<b):(t>=v||t<b);};
    let m=0,mNach=0;const lf=minutenLaeufe(gel);if(lf)for(const s of lf){const ja=r.typ==="nacht"||r.typ==="immer"||(r.typ==="tag"?!!s.d&&(r.tage||[]).includes((s.d.getDay()+6)%7):r.typ==="feiertag"&&!!s.d&&feyAm(s.d));if(!ja)continue;const n=imFenster(s.a,s.b,v,b);m+=n;if(iMitternacht>0&&s.i>=iMitternacht)mNach+=n;}   // 23.12 : par tranches (minutenLaeufe1223.js) ; la boucle ci-dessous reste pour des minutes non entières
    else for(let i=0;i<gel.length;i++){
      const t=gel[i].t,d=gel[i].d;
      let hit=false;
      if(r.typ==="nacht")hit=inWin(t);
      // 08.10.2026 · Wortlaut 455 : le jour suivant se compte en jours du
      // calendrier, et 21.10.2026 · 455 bis : chaque minute VÉCUE porte son
      // instant. L'heure doublée du 25.10 compte deux fois sa minute de nuit,
      // l'heure sautée du 29.03 rien — `gelebteMinuten` rend ce couple.
      else{const wd=d?(d.getDay()+6)%7:0;
        if(r.typ==="tag")hit=!!d&&(r.tage||[]).includes(wd)&&inWin(t);
        else if(r.typ==="feiertag")hit=!!d&&feyAm(d)&&inWin(t);
        else if(r.typ==="immer")hit=inWin(t);}
      if(hit){m++;if(iMitternacht>0&&i>=iMitternacht)mNach++;}}
    const h=zuschlagStundenOpt(sd,r,base,{m,mNach,mitternacht:iMitternacht>0,pauseMin,net:+e.net||0,fey,startTag:gel.length&&gel[0].d?isoDay(gel[0].d):(base?isoDay(base):""),fensterLos:v==null||b==null},m>0?stundenAusTeil(m,mNach):0);if(h>0)res.push(zuschlagPosten(r,ri,h,rate));}   /* LN-OPTIMIERUNG ④ NZ ≤ 6 h · ⑤ FZ ganze Schicht am Beginntag (ab 01.12.2026, lib/lnOptimierung.js) */   // ORDRE PAIE n°3 : le taux est tronque AVANT l euro ; l euro lui-meme reste la matiere exacte (n°65)
  return{list:res,sum:res.reduce((s,x)=>s+x.eur,0)};}
// ============================================================
//  RETEST P0 · DÉFAUT n°275 — LE STUNDENZETTEL LISAIT LE PLAN, LA PAIE
//  PAYAIT LE RÉEL.
//
//  Mesuré en production le 19.08 (T4-MA-STORNO, 2026-08, sa SEULE Schicht —
//  Do 20.08, P-TEST17-STORNO, prévue 07:00-15:00, réellement 09:00-13:00) :
//      Lohn-Monat · Mitarbeiter-Verlauf ..  4:00 h ·  88,00 €
//      Nachweis / Stundenzettel ......... 7,5   h · 165,00 €
//  77,00 EUR d'écart entre la feuille d'heures que l'homme SIGNE et la ligne
//  envoyée au Steuerberater — plus 3,5 h d'écart sur son compte-temps AZK.
//
//  La substitution « le réel constaté remplace le plan » vivait ENFOUIE dans
//  `lohnVoll`, donc seul son appelant en profitait. `nachweisMonat` n'avait
//  aucun paramètre `ist` et relisait `e.von`/`e.bis`/`e.net`. Famille (ii) :
//  une valeur que ce document-là ne lisait pas.
//
//  La question « quelles heures comptent vraiment » est donc sortie ici, en
//  UNE fonction nommée, exactement comme `zuschlagPflicht` (n°233) et
//  `geldLinie` (n°230) avant elle : la paie, le Stundenzettel, le gabarit
//  PDF, le journal AZK et la Statistik la posent tous au même endroit.
//
//  Invariants : MONEY · TIME · SINGLE_SOURCE.
// ============================================================
/** L'Einsatz EFFECTIF et la marque de son origine : `{ e, ist }`.
 *  Une Ist-Zeit TRANCHÉE (`st === "ok"`) et exploitable remplace von/bis/net ;
 *  tout le reste de la Schicht est intact. Un relevé absent, encore ouvert,
 *  vide ou impossible (07:00-07:00, 25:99 — voir `netMinutes`) rend le PLAN
 *  tel quel : on ne devine jamais une durée. */
// 29.09.2026 · Z3, clause 226 — DEUX GRAPHIES POUR UNE SEULE MARQUE.
// La case brute de `state:ist` appelle `st` ce que la branche `ist` d'un
// Zeitbefund appelle `abgleich` (zeitbefund/adapter.js l. 154, et le miroir le
// remet sous `st` l. 305). C'est le MÊME champ, renommé pour ne pas se
// confondre avec le `status` du plan. Cette fonction accepte donc les deux
// formes — et elle est le seul endroit du dépôt qui le fasse, pour qu'aucun
// appelant n'ait à choisir sa graphie (doctrine S-072).
//
// Ce n'est PAS un `x || {}` : les deux noms désignent un champ qui existe, on
// ne fabrique rien sur une absence. Un relevé sans ni l'un ni l'autre rend ""
// — ce qui n'est pas "ok", donc le plan reste, ce qui est exactement la règle.
const istMarke=(r)=>clean(r&&r.st!=null?r.st:(r?r.abgleich:""));
// 30.09.2026 · UPDATE 16 (clauses 222 et 223) — LE DÉCOMPTE DU LOHN-MANAGER
// PASSE DEVANT, ET DEVANT TOUT.
//
// « il doitavoir ce que le systeme propose et ce que lui il abrechnen
// aufinal » (222). Le relevé et le plan sont des PROPOSITIONS ; le décompte
// est une décision, écrite par une porte qui a exigé un motif, une catégorie
// et un mois ouvert (`zeitbefundRepository.abrechnungSetzen`). Cette fonction
// est le seul endroit du dépôt qui tranche entre les trois, et c'est pour
// cela que la règle s'ajoute ICI plutôt que dans cinq écrans.
//
// TROIS PRÉCAUTIONS, ET CHACUNE A SON COÛT SI ON L'OUBLIE :
//  · ZÉRO EST UNE VALEUR. La clause 223 autorise à RETIRER des heures ;
//    `minuten === 0` veut dire « rien n'est payé ce jour-là », et un test
//    `> 0` l'aurait avalé en silence ([[le-garde-fou-qui-cache-le-manque]]).
//    Seul `null` veut dire « il n'a pas décompté ».
//  · LE DÉCOMPTE N'INVENTE PAS D'HORAIRE. Il porte des MINUTES, pas une
//    plage : les bornes affichées restent celles de la proposition, telles
//    quelles, et valent `""` quand il n'y en avait aucune.
//  · LA PROPOSITION RESTE LISIBLE. Elle voyage sous `istRec.vorschlag`
//    (zeitbefund/abrechnung.js) et n'est jamais écrasée.
// BUGS-947 / L16 · A.2 — DEFAUT REFUSE (route par le lot L16), MOTIF ICI.
// L16 demande une garde sur le NOM : `istEinsatz` applique `istRec` sans
// verifier que le releve appartient a cette personne. Trois mesures le
// refusent (banc src/__tests__/bugs947/l03/L16-A2-istEinsatz) :
//  ① LE RELEVE NE TRAVERSE JAMAIS D UNE PERSONNE A L AUTRE. `istFuer`
//    (modules/zeitbefund/leser.js) est la SEULE porte qui fournit `istRec` en
//    production — tous les appelants de `lohnVoll` passent par elle. Elle
//    range par CASE (`e.id`, repli `eKey(weekTag, block, tag, pi)`), la case
//    d UNE personne, et l identite du Befund porte `p:<personne>`
//    (`zeitbefundId`), vide sans personne. Mesure : le releve de la ligne 0
//    rend `null` pour la ligne 1 de la meme Schicht le meme jour.
//  ② UNE LIGNE SANS NOM EST PAYEE ZERO PAR CONSTRUCTION. `lohnVoll` lit
//    `lohnStamm(sd, e.name)` : sans nom, pas de taux, donc `grund = 0`, et
//    `zuschlaegeFuer` rend une liste vide (`!rate`). Les heures d une ligne
//    anonyme n achetent rien.
//  ③ LA GARDE SERAIT INERTE AUJOURD HUI ET UN PIEGE DEMAIN. Le releve rendu
//    par la porte ne porte AUCUN champ `name` (L16 le mesure lui-meme :
//    legacy/App.jsx:20564 n en ecrit pas). Une garde sur `istRec.name` ne
//    ferait donc rien — et le jour ou un nom y serait ecrit, une simple
//    variante de graphie ferait SILENCIEUSEMENT tomber une Abrechnung reelle
//    au profit du plan. Une perte d argent sans erreur, exactement la famille
//    que ce lot repare.
// 06.11.2026 · ZF-01 (audit Zeiterfassung, décision de A) — UNE IST-ZEIT APRÈS MINUIT EST DATÉE DU JOUR VÉCU.
// Plan Sa 23:00–07:00, Ist 00:15–07:00 : l Ist COMMENCE le dimanche. Lu au jour du plan, il tombait sur
// samedi 00:15 et le Sonntagszuschlag disparaissait (−6,25 h). L Ist se rattache au jour
// qui RECOUVRE le plus la fenêtre du plan (`istTagVersatz`, −1/0/+1 jour), porté par l Einsatz jusqu à
// `gelebteMinuten` — les règles (barème, Stichtage) restent jugées au jour de la Schicht.
// Contre-épreuve de C (8461b5c35) : une Schicht du matin DÉPLACÉE au soir du même jour (plan 07–15, Ist
// 19:30–23:30) ne recouvre le plan d aucun côté : elle reste au jour du plan. À égalité, ou sans
// recouvrement, le jour du plan tient (on ne déplace pas sans preuve).
export function istTagVersatz(planVon,planBis,istVon,istBis){
  const fenster=(v,b)=>{const a=parseHM(v),z=parseHM(b);if(!echteUhrzeit(a)||!echteUhrzeit(z)||!minOk(v)||!minOk(b))return null;return[a,z>a?z:z+1440];};
  const p=fenster(planVon,planBis),i=fenster(istVon,istBis);if(!p||!i)return 0;
  const deckung=(t)=>Math.max(0,Math.min(p[1],i[1]+t*1440)-Math.max(p[0],i[0]+t*1440));
  const d0=deckung(0),dp=deckung(1),dm=deckung(-1);
  if(dp>d0&&dp>dm)return 1;if(dm>d0&&dm>dp)return -1;return 0;}
const mitVersatz=(e,v)=>{if(!v){if(e&&e.istTagVersatz!=null){const r={...e};delete r.istTagVersatz;return r;}return e;}return{...e,istTagVersatz:v};};
const tagPlus=(datum,v)=>{if(!v||!datum)return datum;const d=revDate(datum);return d?isoDay(new Date(d.getFullYear(),d.getMonth(),d.getDate()+v)):datum;};
export const ABRECHNUNG_FENSTER_SCHALTER="lohn:abrechnung_fenster_nur_ok_1117"; export function istEinsatz(e,istRec,datum){
  const abr=istRec&&istRec.abrechnung?istRec.abrechnung:null;
  if(e&&abr&&Number.isInteger(abr.minuten)&&abr.minuten>=0){
    const frei=!lohnEntscheidAn(ABRECHNUNG_FENSTER_SCHALTER)||istMarke(istRec)==="ok",iv=frei?clean(istRec.von):"",ib=frei?clean(istRec.bis):"",von=iv||e.von;   // C1 (17.11.2026) : unter lohn:abrechnung_fenster_nur_ok_1117 gibt nur eine FREIGEGEBENE Istzeit die Grenzen (wie der Vorschlag, zeitbefund/abrechnung.js §④) ; AUS = jede Istzeit, wie bisher
    return{e:mitVersatz({...e,von,bis:ib||e.bis,net:abr.minuten},iv?istTagVersatz(e.von,e.bis,von,ib||e.bis):0),ist:true,abrechnung:true};}
  if(e&&istRec&&istMarke(istRec)==="ok"&&istRec.von&&istRec.bis){
    const v=istTagVersatz(e.von,e.bis,istRec.von,istRec.bis);
    const n=netMinutes(istRec.von,istRec.bis,tagPlus(datum||(e&&(e.date||e.datum))||null,v),lohnPauseQuelle(e&&e.uhrzeit,{an:lohnSchalterAn(LOHN_PAUSE_DEKLARIERT_SCHALTER),istRec,funktion:e&&e.funktion,datum:datum||(e&&(e.date||e.datum))||null}));   // R3.3 : la nuit du changement d heure se compte en minutes VECUES, comme le plan (woche.js) et le Vorschlag · ZF-01 : au jour VÉCU de l Ist · hotfix 13.11 : la cellule du plan suit l Ist (poste « ohne Pause »)   // n°1012 (22.11) : sous zeit:lohn_pause_deklariert_1122 AN, la pause DÉCLARÉE de l Ist « ok », jamais sous le plancher légal (lib/lohnPauseDeklariert.js) ; AUS = la source du plan, comme avant
    if(n>0)return{e:mitVersatz({...e,von:istRec.von,bis:istRec.bis,net:n},v),ist:true};}
  return{e,ist:false};}
export const KONSTAT_PFLICHT_AB="2026-10-01"; export const KONSTAT_OFFEN={zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:true,label:"Durchführung nicht konstatiert · Entscheidung offen"}; export function konstatOffen(e,istRec,date){const w=e&&(e.wirk||statusWirkung(e.status));if(!e||e.konstatOffen!==true||!w||!w.zuschl)return false;const d=regelStichtag(date);const t=d?isoDay(d):"";if(!t||t<KONSTAT_PFLICHT_AB||t>=berlinTag(new Date()))return false;return !istEinsatz(e,istRec).ist;}   // D2, 26.10.2026 — décision de Proprietaire : une Schicht PASSÉE (à partir du 01.10, dernier mois payé septembre), confirmée, sans constat de Durchführung NI pointage, n'est pas payée tant que ce n'est pas tranché ; un pointage suffit. Seules les Schichten marquées `konstatOffen` par `weekEinsaetze` (état de Durchführung chargé) sont jugées.
export function lohnVoll(sd,e,date,istRec,opts=null){ const w=(!(opts&&opts.schaetzung)&&konstatOffen(e,istRec,date))?KONSTAT_OFFEN:(e.wirk||statusWirkung(e.status));   // 04.11.2026 · AUD-D04-G2-006 : `opts.schaetzung` — une ESTIMATION (bandeau « Lohn ≈ » du Wochenplan) dit ce que la semaine va coûter : la porte D2 (constat de Durchführung en attente) retient la PAIE, pas le devis — mesuré « 118:30 h geplant · Lohn ≈ 0,00 € »
  // S15 : la paie regarde EN ARRIÈRE — elle lit `lohnStamm`, qui connaît
  // aussi celui qui vient de partir. Un mois travaillé se paie même quand
  // la fiche n'est plus là ; c'est la seule différence avec `maByName`.
  const st=lohnStamm(sd,e.name);
  const m=st&&st.ma;const id=m?.id;
  // E2b (décision 43) : le barème du JOUR DE LA SCHICHT, jamais celui du jour
  // du calcul. `sdZumTag` rend `st.sd` LUI-MÊME tant qu'aucune Kondition datée
  // n'est en vigueur ce jour-là : sans version, pas un centime ne bouge. Le
  // barème daté se pose APRÈS `lohnStamm`, pour qu'un homme parti garde ses
  // versions datées par-dessus la ligne que le registre des départs a gardée.
  const rate=id?rateFor(sdZumTag(st.sd,date),id,satzFunktionAm(st.sd,m,e.funktion,date)):0;   // 11.11.2026 · ENTSCHEID (F) : ab 01.10.2026 der Satz der Lohngruppe des Vertrags (lib/lnOptimierung.js ⑧) ; ohne Lohngruppe e.funktion, wie bisher
  if(!w.lohn)return{rate,grund:0,zu:{list:[],sum:0},total:0,wirk:w,net:0,ist:false,von:e.von,bis:e.bis};
  const {e:eff,ist:useIst}=istEinsatz(e,istRec,date);
  const grund=eff.net/60*rate;
  // Cahier §6 : un contrat « ohne Zuschläge » (Teilzeit-Variante) ne calcule
  // JAMAIS de majoration — quelle que soit l'heure ou le jour travaillé.
  // n°233 : `w.zuschl` seul répondait NON à tout Ausfall bezahlt, quelle que
  // soit la case des Konditionen. La question passe par `zuschlagPflicht`, qui
  // est la MÊME pour la paie, le Nachweis, le DATEV et le bandeau du plan.
  // 04.11.2026 · LN-ABGLEICH (AUD-D16-G5-011 entschieden durch die Lohnunterlagen der Firma) :
  // die %-Zuschläge (ÜZ/NZ/SZ/FZ) rechnen auf den GRUNDLOHN, nie auf den Funktionszusatz —
  // `zuschlagBasisAm`, dieselbe Basis für Paie, Nachweis und DATEV.
  const zuBasis=id?zuschlagBasisAm(st.sd,id,date,rate):rate;
  const zu=(zuschlagPflicht(w,date)&&zuschlaegeErlaubt(m,st&&st.sd,date))?zuschlaegeFuer(sd,eff,date,zuBasis):{list:[],sum:0};
  // n°195 : `net` seul ne suffisait pas aux ecrans de paie. Ils affichent une
  // PLAGE a cote du montant ; en ne rendant que les minutes, `lohnVoll` les
  // obligeait a reprendre `e.uhrzeit` — le PLAN — a cote d un euro calcule sur
  // le REEL. On rend donc aussi la plage effectivement retenue.
  return{rate,zuBasis,grund,zu,total:grund+zu.sum,wirk:w,net:eff.net,ist:useIst,von:eff.von,bis:eff.bis};}
// Pausenregel (konfigurierbar in Stammdaten): frei wählbare Stufen "ab X Std Arbeit -> Y Min Pause"
export let PAUSENREGEL=[{h:5,min:30},{h:9,min:45},{h:10,min:60}];
export const PAUSE_DEF=()=>[{h:5,min:30},{h:9,min:45},{h:10,min:60}];
// DEFAUT S074-1 — UNE LISTE QUI SE VIDE AU FILTRE N EST PAS UNE REGLE.
// Le `.length` etait teste AVANT le filtre : `[{h:0,min:30}]` passait la
// garde, ressortait vide, et `pauseMinFor` rendait alors zero pour toute
// duree — aucune pause retranchee, donc des minutes payees en trop sur
// chaque Schicht. La liste se filtre d abord ; si rien ne reste, c est la
// regle de la maison qui tient, comme pour une liste absente.
export const normPausen=(arr)=>{
  const o=(Array.isArray(arr)?arr:[])
    .map(r=>({h:+(r&&r.h)||0,min:Math.max(0,Math.round(+(r&&r.min)||0))}))
    .filter(r=>r.h>0);
  return o.length?o.sort((a,b)=>a.h-b.h):PAUSE_DEF();};
export function setPausenregel(rules){PAUSENREGEL=normPausen(rules);PAUSE_HAUS=JSON.stringify(PAUSENREGEL)===JSON.stringify(PAUSE_DEF());einsatzWeltGeaendert("pausenregel",JSON.stringify(PAUSENREGEL));}
// 04.11.2026 · LN-ABGLEICH — DIE PAUSE DER LOHNNACHWEISE : 30 min BIS 9 h brutto, 45 min erst DARÜBER, 60 min ab 10 h.
// Die Hausregel « ab 9 h → 45 » nahm einem 07:00–16:00-Tag (genau 9 h brutto) 45 min, die Nachweise 30 min.
// Gilt nur, solange die Stufen der Hausregel unverändert sind (eine eigene Regel des Lohnmanagers bleibt seine),
// und nur für eine Schicht MIT Datum ab `sd.pausenregelAb` (sonst sd.lnAbgleichAb, Standard 01.09.2026) ;
// ohne Datum : die Regel wie bisher.
let PAUSE_HAUS=true; let PAUSENREGEL_SD=null; let PAUSE6_SD=null;   // LN-KONFORMITÄT 05.11.2026 : `sd.pause6hAb` — bis 6 h brutto keine Pause (die Nachweise : 6-h-Schichten 08:00–14:00 ohne Pause, 26 Zeilen)
/** Der Stichtag der Pausenregel aus den Stammdaten (`normSd`) ; ohne Feld : der Standard des Abgleichs. */
export function setPausenregelAb(sd){const f=sd&&(sd.pausenregelAb||sd.lnAbgleichAb)?lnAbgleichAb(sd,"pausenregelAb"):null;PAUSENREGEL_SD=f;PAUSE6_SD=sd&&(sd.pause6hAb||sd.lnAbgleichAb)?lnAbgleichAb(sd,"pause6hAb"):null;einsatzWeltGeaendert("pausenregelAb",String(f)+"|"+String(PAUSE6_SD));setSchichtmodellPausen(sd);}   // LN-OPTIMIERUNG ③
export const pausenregelAb=()=>PAUSENREGEL_SD||lnAbgleichStandard();
/** LN-ABGLEICH « bereits ausgezahlt (alte Regel) » (modules/lohn/lohnAusgleich.js) : `fn` läuft SYNCHRON mit dem
 *  Pausen-Stichtag aus `sd` (z. B. der Rechnung « alt », alles « aus ») ; danach gilt wieder der vorige Stichtag. */
export function mitPausenregelAb(sd,fn){const vorher=PAUSENREGEL_SD,vorher6=PAUSE6_SD,vorherM=schichtmodellZustand();setPausenregelAb(sd);try{return fn();}finally{PAUSENREGEL_SD=vorher;PAUSE6_SD=vorher6;schichtmodellZustand(vorherM);einsatzWeltGeaendert("pausenregelAb",String(vorher)+"|"+String(vorher6));}}
const pauseTagAb=(datum,ab)=>{if(!PAUSE_HAUS||datum==null||datum==="")return false;const d=typeof datum==="string"?regelStichtag(datum):revDate(datum);const t=d?isoDay(d):"";return !!t&&t>=ab;};
const pauseNeuAm=(datum)=>pauseTagAb(datum,pausenregelAb());
export const pause6hAb=()=>PAUSE6_SD||lnAbgleichAb(null,"pause6hAb");
export function pauseMinFor(grossMin,datum){let p=0;const gh=grossMin/60;const neu=pauseNeuAm(datum),bis6=pauseTagAb(datum,pause6hAb());for(const r of PAUSENREGEL){if(neu&&r.h===9?gh>9:bis6&&r.h===5?gh>6:gh>=r.h)p=r.min;}return p;}
// Wortlaut 04.08 : les clés par fonction (barèmes, PSA, listes de fonctions
// d'un MA) se réécrivent en écriture officielle ; une clé sans code est
// effacée — elle ne désignerait rien au moment de payer.
const normFnSchluessel=(obj)=>{const out={};for(const[k,v]of Object.entries(obj||{})){
  if(k==="std"){out.std=v;continue;}
  // Bloc 11 (mission 48) : `zusaetze` = le barème INDIVIDUEL par code
  // (l'exemple de Lili). Ses clés se re-clent par CODE (accepte « 100 »,
  // « 100 SI », anciennes graphies) ; une clé sans code est effacée (n°35).
  if(k==="zusaetze"&&v&&typeof v==="object"){const z={};
    for(const[zk,zv]of Object.entries(v)){const c=funktionsCode(zk);
      if(c&&(z[c]==null||z[c]===""))z[c]=zv;}
    if(Object.keys(z).length)out.zusaetze=z;continue;}
  const nk=normFunktion(k);if(!nk)continue;
  if(out[nk]==null||out[nk]==="")out[nk]=v;}
  return out;};
const normMaFunktionen=(m)=>Array.isArray(m&&m.funktionen)
  ?{...m,funktionen:[...new Set(m.funktionen.map(normFunktion).filter(Boolean))]}:m;
export const normSd=(sd)=>{sd=mitStandardStammdaten(sd||{});const pr=normPausen(sd&&sd.pausenregel);setPausenregel(pr);setPausenregelAb(sd);fichenBekanntSetzen(sd);
  // 14.09.2026 — LE CATALOGUE DES FONCTIONS ENTRE ICI, ET NULLE PART AILLEURS.
  // Même geste que la règle de pause juste au-dessus : le réglage de la maison
  // est posé AVANT `normMaFunktionen` et `normFnSchluessel` ci-dessous, sinon
  // `normFunktion` effacerait la fonction que la maison vient de créer.
  const eigene=((sd&&sd.funktionen)||[]);setEigeneFunktionen(eigene);
  // 29.09.2026 — UPDATE 1 : le catalogue des COMBINAISONS entre juste APRÈS
  // les fonctions, et nulle part ailleurs. L'ordre est la règle : une fonction
  // maison déjà enregistrée garde son code, et c'est la combinaison préréglée
  // qui cède (« 302 existant n'est jamais écrasé »). Posé AVANT les lectures
  // ci-dessous, sinon `funktionsCode` lirait encore « 302 SAS » comme du 300.
  setKombinationen(Array.isArray(sd&&sd.kombinationen)?sd.kombinationen:null);
  return{...sd,rollen:{...ROLLEN_DEF,...((sd&&sd.rollen)||{})},
  // On garde une ligne DÈS qu'elle porte quelque chose : celui qui tape le
  // code avant le sigle ne doit pas voir sa ligne disparaître au rechargement.
  // Seul `setEigeneFunktionen` est strict — une ligne incomplète n'agit pas.
  funktionen:eigene.map(f=>({code:String(f&&f.code||""),kuerzel:String(f&&f.kuerzel||""),name:String(f&&f.name||"")}))
    .filter(f=>f.code||f.kuerzel),
  // 17.09.2026 (Doppelfunktionen) : les paires du menu du plan. Une ligne
  // incomplète reste, comme pour `funktionen` ; seule `doppelfunktionenVon`
  // (funktionen.js) est stricte. Absente = standard de la Dispo ; vide = aucune.
  ...(Array.isArray(sd&&sd.doppelfunktionen)?{doppelfunktionen:sd.doppelfunktionen
    .map(p=>({erste:String((p&&p.erste)||""),zweite:String((p&&p.zweite)||"")})).filter(p=>p.erste||p.zweite)}:{}),
  // 29.09.2026 (update 1) : les COMBINAISONS du catalogue. Même doctrine que
  // `funktionen` et `doppelfunktionen` juste au-dessus — une ligne incomplète
  // RESTE pendant la saisie (celui qui tape le code avant le sigle ne doit pas
  // voir sa ligne disparaître au rechargement) ; seule `normKombinationen`
  // (funktionen.js) est stricte. Absente = le standard (302) ; vide = aucune.
  ...(Array.isArray(sd&&sd.kombinationen)?{kombinationen:sd.kombinationen
    .map(k=>({code:String((k&&k.code)||""),kuerzel:String((k&&k.kuerzel)||""),name:String((k&&k.name)||""),
      erste:String((k&&k.erste)||""),zweite:String((k&&k.zweite)||""),
      aktiv:(k&&k.aktiv)!==false,gueltigAb:String((k&&k.gueltigAb)||"")}))
    .filter(k=>k.code||k.kuerzel||k.erste||k.zweite)}:{}),
  kunden:(sd&&sd.kunden)||[],
  // 29.09.2026 (update 5) : LES FICHES DES KUNDEN, à côté de la liste des NOMS
  // et jamais à sa place. `kunden` est resté ce qu'il était depuis toujours —
  // un tableau de chaînes que le menu du Wochenplan et l'import lisent tels
  // quels ; le transformer en objets aurait fait disparaître tous les clients
  // de tous les menus à la première lecture. La FICHE (LNW-Typ, version du
  // modèle, date d'effet, périodicité, table de codes, règle des
  // Ausfallschichten) vit donc dans `kundenStammdaten`, en parallèle. Le nom
  // est long exprès : `App.jsx` appelle DÉJÀ `kundenStamm` sa liste locale de
  // NOMS de clients (l.4456), et deux sens pour un mot dans le même fichier
  // est la faute que la maison a déjà payée plus d'une fois.
  // Même doctrine que `funktionen` / `kombinationen` ci-dessus : ABSENT reste
  // absent (personne n'a jamais réglé), une liste VIDE reste vide (on a réglé,
  // il n'y a rien), et une ligne incomplète RESTE pendant la saisie — seul
  // `lib/kunden.js#normKunde` est strict, et c'est lui que les lecteurs
  // appellent. Un `||[]` ici effacerait la différence (n°450, `null` ≠ `[]`).
  ...(Array.isArray(sd&&sd.kundenStammdaten)?{kundenStammdaten:sd.kundenStammdaten
    .map(k=>({name:String((k&&k.name)||""),lnwTyp:String((k&&k.lnwTyp)||""),
      vorlageVersion:String((k&&k.vorlageVersion)||""),gueltigAb:String((k&&k.gueltigAb)||""),
      periodizitaet:String((k&&k.periodizitaet)||""),ausfallRegel:String((k&&k.ausfallRegel)||""),
      ausfallHinweis:String((k&&k.ausfallHinweis)||""),bemerkung:String((k&&k.bemerkung)||""),
      ...(k&&k.rollenCodes&&typeof k.rollenCodes==="object"&&!Array.isArray(k.rollenCodes)
        ?{rollenCodes:{...k.rollenCodes}}:{}),
      // S2 25.12.2026 : diese Felder gingen hier bei jedem Speichern der Stammdaten verloren.
      ...Object.fromEntries(["lnwMitIstzeiten","lnwUezAb","sperreSeit","sperreGrund"].filter(f=>k&&k[f]!=null&&k[f]!==""&&k[f]!==false).map(f=>[f,k[f]]))}))
    .filter(k=>k.name)}:{}),
  mitarbeiter:((sd&&sd.mitarbeiter)||[]).map(normMaFunktionen),
  psa:normFnSchluessel(sd&&sd.psa),
  loehne:Object.fromEntries(Object.entries((sd&&sd.loehne)||{}).map(([id,l])=>[id,normFnSchluessel(l)])),
  funktionsZusaetze:(sd&&sd.funktionsZusaetze)||{},
  baustellenAdr:(sd&&sd.baustellenAdr)||{},
  // DEFAUT S074-2 — ZERO EST UNE VALEUR, PAS UNE ABSENCE. `||` transformait
  // un prix ou une consommation deliberement poses a 0 (vehicule electrique,
  // carburant fourni par le client) en 2 EUR et 8 l/100 km : un cout de
  // carburant invente sur une ligne qui devait rester a zero.
  verbrauch:(sd&&sd.verbrauch)??8,preis:(sd&&sd.preis)??2,
  // n°292 : la liste normalisée porte TOUJOURS son numéro de Lohnart — une
  // config écrite avant le Wortlaut 159 le reçoit ici, par identité ou par
  // rang, et tous ses lecteurs voient le même numéro.
  // 04.11.2026 · LN-ABGLEICH : die datierten Versionen « ab 01.09.2026 » der Lohnnachweise (NZ 23–06, FZ 100 %,
  // SZ 0–24 h, ÜZ 25 % über 8 h) stellen sich HINTER die gespeicherten Regeln — ein Monat davor ändert sich nicht.
  ...lnZuschlagFlag(sd),
  zuschlaege:{regeln:lnZuschlagVersionen(mitFestenLohnarten((sd&&sd.zuschlaege&&sd.zuschlaege.regeln)||ZUSCHLAG_DEF.regeln),sd),
    feiertage:(sd&&sd.zuschlaege&&sd.zuschlaege.feiertage)||[...ZUSCHLAG_DEF.feiertage]},
  // DEFAUT S074-3 — MEME FAUTE SUR TROIS REGLAGES OU ZERO SE CHOISIT.
  // `istToleranz: 0` veut dire « aucune tolerance, tout ecart se voit » et
  // devenait 15 minutes ; `zielStunden: 0` (un contrat sur appel) devenait 40
  // et fabriquait un deficit d heures ; `urlaubTage: 0` devenait 25 jours de
  // conge. Trois reglages ou le zero est un choix, et ou `||` le niait.
  chefTel:(sd&&sd.chefTel)||"",fuelBudget:(sd&&sd.fuelBudget)||0,zielStunden:(sd&&sd.zielStunden)??40,
  istToleranz:(sd&&sd.istToleranz)??15,urlaubTage:(sd&&sd.urlaubTage)??25,pausenregel:pr};};
// ============================================================
//  04.11.2026 · LN-ABGLEICH — DIE ZUSCHLAGSREGELN DER LOHNNACHWEISE, ALS DATIERTE VERSIONEN.
//
//  Inhaber : « Aligne tt les reglage selon le documents » · « tte les regle c est ab 01.09 ».
//  Die Nachweise der Firma rechnen : NZ 23:00–06:00 · 25 % ; SZ 50 % auf jede Sonntagsstunde
//  (0–24 h) ; FZ 100 % ; ÜZ 25 % auf die Nettostunden über 8 h am Tag (im Monat bezahlt).
//  Die gespeicherten Regeln (`state:lohnsaetze`) können anders lauten (Standard bis heute :
//  NZ 22–06, FZ 125 %, kein ÜZ). Ein neuer Standard im Code allein änderte daran nichts.
//
//  Darum : `normSd` hängt je Zuschlag eine VERSION gleichen Namens an, « gültig ab » dem Stichtag
//  `sd.zuschlagRegelnAb` (sonst sd.lnAbgleichAb, Standard 01.09.2026) — die Versionsregel der
//  Entscheidung 3 (`zuschlagAusserKraftAm`) tut den Rest : vor dem Stichtag gilt die gespeicherte
//  Regel, unverändert ; danach die Version. Eine eigene, SPÄTER datierte Version des Lohnmanagers
//  gewinnt wie immer. Nur wo die gespeicherte Regel von den Nachweisen abweicht, entsteht eine
//  Version ; eine abgeschaltete oder gelöschte Regel bekommt keine (der Lohnmanager hat entschieden).
//  Die Versionen stehen im Konditionen-Schirm wie jede andere Regel. Einmal gespeichert, trägt die
//  Stammdaten-Zeile `lnAbgleichRegeln` : eine danach gelöschte Version kommt nicht wieder.
// ============================================================
export const LN_ZUSCHLAG_IDS=Object.freeze({nacht:"ln-z-nacht",sonntag:"ln-z-so",feiertag:"ln-z-fei",uez:"ln-z-uez"});
export const LN_ZUSCHLAG_MARKE="eingespielt"; export const LN_VERSIONEN_UEZ_SCHUTZ_SCHALTER="lohn:ln_versionen_uez_schutz_1117"; export const UEZ_WOCHENTAG_SPERRE_SCHALTER="lohn:uez_wochentag_sperre_1118"; export const UEZ_NAME_GENAU=/^\s*(?:(?:Ü|UE)BERST(?:UND|D)|(?:ÜZ|UEZ)(?![A-ZÄÖÜß0-9]))/i; export const uezWochentagRegel=(r)=>!!r&&r.typ==="tag"&&UEZ_NAME_GENAU.test(String(r.name||""))&&Array.isArray(r.tage)&&[0,1,2,3,4,5,6].every((d)=>r.tage.map(Number).includes(d));
const lnZuschlagFlag=(sd)=>(sd&&sd.lnAbgleichRegeln?{lnAbgleichRegeln:sd.lnAbgleichRegeln}:{});   // nur was gespeichert ist : normSd erfindet keinen Schlüssel (sonst schreibt die nächste Fiche den Lohnteil, K3-KOLL-LOHN)
export function lnZuschlagVersionen(regeln,sd){
  const alle=Array.isArray(regeln)?regeln.slice():[];
  if((sd&&sd.lnAbgleichRegeln===LN_ZUSCHLAG_MARKE)||alle.some((r)=>r&&r.herkunft==="ln-abgleich"))return alle;   // schon eingespielt (und gespeichert) : was fehlt, ist gelöscht
  if(sd&&sd.lnAbgleichRegeln==="aus")return alle;                         // ausdrücklich abgeschaltet
  const ab=lnAbgleichAb(sd,"zuschlagRegelnAb");if(ab===LN_AUS)return alle;
  const hat=(id)=>alle.some((r)=>r&&r.id===id);
  const basis=(f)=>alle.find((r)=>r&&r.aktiv&&!gueltigAbVon(r)&&f(r));
  const neu=(id,r,feld)=>{if(hat(id))return;alle.push({...r,...feld,id,gueltigAb:ab,aktiv:true,lohnart:lohnartFuerRegel(r,alle.indexOf(r)),herkunft:"ln-abgleich"});};
  const nz=basis((r)=>r.typ==="nacht");
  if(nz&&(clean(nz.von)!=="23:00"||clean(nz.bis)!=="06:00"||prozentSatz(nz.proz)!==25||eurProStundeVon(nz)!=null))neu(LN_ZUSCHLAG_IDS.nacht,nz,{von:"23:00",bis:"06:00",proz:25,einheit:"proz"});
  const schutz=lohnEntscheidAn(LN_VERSIONEN_UEZ_SCHUTZ_SCHALTER),uezTag=uezWochentagRegel,so=basis((r)=>r.typ==="tag"&&Array.isArray(r.tage)&&r.tage.includes(6)&&!(schutz&&uezTag(r)));   // 18.11.2026 (M5) : uezTag = uezWochentagRegel, le motif PRÉCIS partagé (jamais « Übernachtung ») ; A3 (17.11.2026) : unter lohn:ln_versionen_uez_schutz_1117 ist eine ÜZ-Regel « Wochentag Mo–So » (zuschlagSaetze.js#uezAlsWochentag) weder die Sonntags-Basis noch unsichtbar für die ÜZ-Version ; AUS = wie bisher
  if(so&&(clean(so.von)||clean(so.bis)||prozentSatz(so.proz)!==50||eurProStundeVon(so)!=null))neu(LN_ZUSCHLAG_IDS.sonntag,so,{von:"",bis:"",proz:50,einheit:"proz"});
  const fz=basis((r)=>r.typ==="feiertag");
  if(fz&&(clean(fz.von)||clean(fz.bis)||prozentSatz(fz.proz)!==100||eurProStundeVon(fz)!=null))neu(LN_ZUSCHLAG_IDS.feiertag,fz,{von:"",bis:"",proz:100,einheit:"proz"});
  if(!alle.some((r)=>r&&r.typ===UEZ_TYP)&&!(schutz&&alle.some((r)=>r&&r.aktiv&&uezTag(r)))&&!hat(LN_ZUSCHLAG_IDS.uez)){const la=naechsteFreieLohnart(alle);
    alle.push({id:LN_ZUSCHLAG_IDS.uez,name:"Überstundenzuschlag",proz:25,typ:UEZ_TYP,referenzStunden:8,von:"",bis:"",tage:[],aktiv:true,lohnart:la,gueltigAb:ab,herkunft:"ln-abgleich"});}
  return alle;}
// Wortlaut 04.08 : le CODE fait foi, plus l'orthographe. 150/175 = le Sakra
// de l'équipe (300 SAS se sécurise lui-même : il n'est pas le Sakra du chantier).
export const isSakraFn=(fn)=>{const c=funktionsCode(fn);return c==="150"||c==="175";};
// 17.09.2026 (Zweitfunktion) : une personne à deux fonctions est le Sakra du
// chantier si l'UNE des deux l'est — le chantier a bien son Sakra, et le
// panneau « Dem Team fehlt ein Sakra » ne doit pas le contredire.
export const isSakraEinsatz=(e)=>!!e&&(isSakraFn(e.funktion)||isSakraFn(e.zweitfunktion));
// Pause = konfigurierbar via Stammdaten (PAUSENREGEL). Standard: ab 5h→30, ab 9h→45, ab 10h→60.
// AUDIT 25.07 (scénario « retranchements ») : `d<=0 ⇒ +1440` transformait une heure de fin
// IDENTIQUE à l'heure de début (07:00-07:00, faute de frappe courante) en une garde de 24 h, soit
// 23 h nettes payées. Aucune Schicht de 24 h n'est légale (ArbZG : 10 h, 12 h à titre
// exceptionnel) : « 07:00-07:00 » ne peut donc être qu'une erreur, elle vaut zéro, ce qui la rend
// visible au lieu de la payer. Le franchissement de minuit (22:00-06:00, d strictement négatif)
// reste traité comme avant. AUDIT G16 — « 25:99 » N'EST PAS UNE HEURE : `parseHM` accepte
// n'importe quel nombre à deux chiffres, et « 25:99-99:99 » (faute de frappe pour 05:59-09:59, ou
// vieil import) devenait 4 380 minutes nettes — 73 heures, 1 588,24 € pour UNE Schicht au taux de
// base. Même raisonnement : une saisie impossible ne se paie pas, elle vaut zéro — et zéro se
// voit. 24:00 reste valable : c'est minuit écrit à la fin d'un poste (22:00-24:00 = 120 min).
// 21.10.2026 · DÉCISION DE PROPRIETAIRE — LA NUIT DU CHANGEMENT D'HEURE SE PAIE EN TEMPS ÉCOULÉ.
// `b-a` soustrait des heures d'HORLOGE : le changement d'heure ne pouvait pas y entrer, et la
// nuit de 25 h du 24 au 25.10.2026 se payait 450 min nettes au lieu de 495 (fin mars, 23 h,
// l'inverse). `datum` est FACULTATIF — le jour du DÉBUT du poste : avec lui les bornes sont de
// vrais instants ; sans lui la lecture d'avant tient. Le JOUR des majorations ne bouge pas (455).
const echteUhrzeit=(min)=>min!=null&&min>=0&&min<=1440&&(min%60)<=59;let REVUE_LIB=String(import.meta.env?.VITE_LOHN_REVUE_LIB||"").toLowerCase()==="an";export const lohnRevueLibSetzen=(an)=>{REVUE_LIB=!!an;};export const lohnRevueLib=()=>REVUE_LIB;   /* l-revue-c 11.11 (décision A.chef-lib) : G5 (minute > 59), G1 (absence en rund2), G6 (Zuschlag % négatif) et R24-VMA (vmaRegelAm) changent chacun un montant payé → UN SEUL interrupteur `lohn_revue_lib`, AUS par défaut (docs/schalter/lohn-revue-lib.md, PROTOCOLE §5) */
const minOk=(s)=>!REVUE_LIB||+((/^\d{1,2}[:.](\d{2})/.exec(clean(s))||[])[1]||0)<=59;   /* revue 11.11 (P031-F2) : RÈGLE DE PAIE → derrière l'interrupteur `lohn_revue_lib` (AUS par défaut, docs/schalter/lohn-revue-lib.md) */   // audit 11.11 (mod-lib G5) : `min%60<=59` est toujours vrai — « 07:60 » se lisait 08:00 et se payait ; les MINUTES se jugent sur le texte

export function netMinutes(von,bis,datum,pauseQuelle){const a=parseHM(von),b=parseHM(bis);   // LN-OPTIMIERUNG ③ : `pauseQuelle` — die Pause des Plans (Minuten oder Uhrzeit-Zelle « … P45 »)
  if(!echteUhrzeit(a)||!echteUhrzeit(b)||!minOk(von)||!minOk(bis))return 0;
  let d=b-a;if(d===0||(d===1440&&lohnSchalterAn(NETMIN_24H_NULL)))return 0;if(d<0)d+=1440;const uhr=uhrzeitStattGelebt(datum);const s=datum&&!uhr?minutenSeitBasis(datum,0,a):null,e=datum&&!uhr?minutenSeitBasis(datum,b<=a?1:0,b):null;if(s!=null&&e!=null&&e>s)d=e-s;   /* 11.11.2026 · ENTSCHEID (C) : ab 01.10.2026 die UHRZEIT (bis − von − Pause), nicht die gelebte Zeit — `uhrzeitStattGelebt` */
  return Math.max(0,d-(lohnPauseMarke(pauseQuelle)?lohnPauseRetenue(pauseQuelle,d,(q)=>pauseFuerSchicht(von,bis,d,datum,q)):pauseFuerSchicht(von,bis,d,datum,pauseQuelle)));}   /* n°1012 : la marque de istEinsatz (Ist « ok », clé AN) → pause déclarée ≥ plancher légal ; sinon la règle, comme avant */
// AUDIT G10 — `maByName(sd || {}, …)` est écrit à DEUX endroits (l'export
// DATEV et le calcul du mois) : les auteurs attendaient de cette fonction
// qu'elle survive à des Stammdaten absentes. Elle ne le faisait pas, et
// l'export DATEV mourait sur « cannot read properties of undefined » au
// lieu de rendre une ligne sans numéro de personnel. Un export qui plante
// ne dit rien ; un export sans matricule dit ce qui manque.
// ============================================================
//  21.08 · DÉFAUT n°320 — ET CELUI-CI TOUCHE L'ARGENT.
//
//  `maByName` est appelée avec `e.name` — le nom de la CELLULE DU PLAN, que
//  `weekEinsaetze` a déjà `clean`é — contre `m.name`, celui des Stammdaten,
//  qui arrive BRUT. Trois appelants, et le premier est une porte d'argent :
//    · `lohn.js` l.246 (le matricule de la ligne de paie),
//    · `modules/lohn/logic.js` l.179 — `zuschlaegeErlaubt(maByName(sd,e.name))`,
//      c'est-à-dire QUI A DROIT à ses majorations,
//    · `woche.js` l.425 (le téléphone de l'équipe).
//  Une espace surnuméraire dans les Stammdaten et l'homme n'était plus
//  trouvé : pas de matricule, et ses Zuschläge tombaient.
// ============================================================
export const maByName=(sd,name)=>((sd&&sd.mitarbeiter)||[]).find(m=>m&&gleicherName(m.name,name));
// ============================================================
//  05.09 · SCÉNARIO S15 — LA PORTE QUI PAIE UN HOMME PARTI.
//
//  `maByName` ne connaît que les VIVANTS : `sd.mitarbeiter`. C'est juste
//  partout où l'on planifie, téléphone ou attribue — et faux au seul
//  endroit où l'on regarde EN ARRIÈRE, la paie du mois qu'il a travaillé.
//  Mesuré sur S15 : Elena retirée le 30.09 pendant l'export, le 2e tirage
//  DATEV la portait encore (la ligne vient des Einsätze) et lui versait
//  « 0,00 € brut · −14,00 € » — plus de fiche, donc `rate = 0`, pendant que
//  le Vorschuss, lui, se retenait toujours.
//
//  UNE SEULE PORTE, ET ELLE DIT LEQUEL DES DEUX. `lohnStamm` rend la fiche
//  vivante quand elle existe (`ausgeschieden:false`, `sd` inchangés) et,
//  sinon, la fiche que le registre des départs a gardée — avec son taux
//  REMIS dans une copie de `sd.loehne` qui ne sort pas d'ici : le barème
//  (`rateFor`, Funktionszusatz, taux explicites) reste la seule autorité du
//  calcul, on ne lui redonne que la ligne qui lui manque. Rend `null` quand
//  ce nom n'est ni vivant ni parti — un nom que personne ne porte ne paie
//  rien, et c'est ce que faisait déjà `rate = 0`.
// ============================================================
export function lohnStamm(sd,name){
  const m=maByName(sd,name);
  if(m)return{ma:m,sd,ausgeschieden:false};
  const aus=ausgeschiedenerStamm(sd,name);
  if(!aus||!aus.id)return null;
  const ma={id:aus.id,name:aus.name,personalnr:aus.personalnr,datevPersonalnr:aus.datevPersonalnr,
    steuerklasse:aus.steuerklasse,vertrag:aus.vertrag,...(aus.vertragVerlauf?{vertragVerlauf:aus.vertragVerlauf}:{}),...(aus.eintritt?{eintritt:aus.eintritt}:{})};   // L-B4 (lot lohn-buero) : le contrat daté du registre
  const mitSatz=aus.satz?{...(sd||{}),loehne:{...((sd&&sd.loehne)||{}),[aus.id]:aus.satz}}:(sd||{});
  return{ma,sd:mitSatz,ausgeschieden:true};}
// E2b : `datum` (facultatif) est le JOUR que l'appelant chiffre. Absent, le
// barème reçu est lu tel quel, exactement comme avant ; présent, il passe par
// `sdZumTag`, la seule porte du barème daté.
// 07.10.2026 — UN SIGLE PEUT CHANGER, UN CODE NON (BE → BAE, ATWS B → ATWS BED).
// Le taux explicite se lit par l'écriture officielle, puis la clé brute, puis
// PAR CODE : un barème encore clé « 250 BE » (pas encore re-clé par normSd)
// paie toujours la fonction 250. Sans ce dernier pas, renommer un sigle
// aurait changé une paie sans un mot.
function explizitFuer(l,fn,nf){
  if(nf&&l[nf]!=null&&l[nf]!=="")return l[nf];
  if(l[fn]!=null&&l[fn]!=="")return l[fn];
  const c=funktionsCode(fn);if(!c)return null;
  for(const[k,v]of Object.entries(l)){if(k==="std"||k==="zusaetze")continue;
    if(v!=null&&v!==""&&funktionsCode(k)===c)return v;}
  return null;}
export function rateFor(sd,maId,fn,datum){sd=sdZumTag(sd,datum);const l=sd.loehne?.[maId];if(!l)return 0;
  // Cahier §6 + Wortlaut 37 : le taux se compose — GRUNDLOHN INDIVIDUEL du
  // Mitarbeiter + FUNKTIONSZUSATZ du code (Bahnerder +1 €, ATWS +2 €…), les
  // deux réglés dans l'app par le Lohn-Manager. Un taux EXPLICITE saisi pour
  // ce MA et cette fonction garde la priorité (il DIT déjà le total).
  // Le barème est clé par l'écriture officielle (re-clé par normSd) ; on lit
  // la fonction normalisée d'abord, puis la clé brute (pas encore re-clée).
  const nf=normFunktion(fn);
  const expl=explizitFuer(l,fn,nf);
  if(expl!=null)return Number(expl||0);
  const std=Number(l.std||0);
  // Sans Grundlohn, pas de paie estimée — un Zusatz seul ne paie personne.
  if(!std)return 0;
  // Bloc 11 (mission 48) : le Zusatz peut être INDIVIDUEL — le barème de
  // Lili (par MA, par code : SI +0, SA +1, ATWS B +2 …) vit dans
  // l.zusaetze{code→€}. Sans barème propre, le Zusatz GLOBAL du code
  // s'applique (« Ne les impose pas à tous les Mitarbeiter »).
  return std+zusatzFuer(fn,l,sd);}

// AUDIT 06.08 (JOSAN-P0-004) — LE BARÈME VIT ICI, ET NULLE PART AILLEURS.
// Le Nachweis résolvait le Zusatz de son côté, avec la seule table GLOBALE
// (`funktionsZusatz(code, sd.funktionsZusaetze)`). Résultat : pour tout
// Mitarbeiter ayant son barème propre, le Stundenzettel qu'il reçoit
// annonçait un autre montant que sa fiche de paie — deux chiffres officiels
// pour les mêmes heures. La règle est donc sortie ici : un seul endroit la
// dit, les deux la lisent.
/** Le Zusatz d'une fonction pour CE Mitarbeiter : son barème individuel
 *  (`l.zusaetze[code]`) s'il en a un, sinon le barème global du code.
 *  « Ne les impose pas à tous les Mitarbeiter » (Bloc 11, mission 48). */
export function zusatzFuer(fn,l={},sd={}){
  const code=funktionsCode(fn);
  const eigen=l&&l.zusaetze&&code&&l.zusaetze[code]!=null&&l.zusaetze[code]!==""
    ?Number(l.zusaetze[code]):null;
  return eigen!=null?eigen:funktionsZusatz(fn,sd.funktionsZusaetze);}

// ============================================================
//  05.09.2026 · S08 — LA PROVENANCE DU TAUX, EN CLAIR.
//
//  SIGNATURE D'ECHEC DU SCENARIO : « la provenance geerbt/eigen absente » et
//  « le Funktionszusatz de Marek apparait chez Ali ». `rateFor` rend UN
//  nombre — 16,50 — et ce nombre a exactement la meme tete qu'un taux fixe
//  saisi a la main. Devant l'ecran, personne ne pouvait donc verifier que le
//  +1,50 EUR/h du code 325 (BUEP) a bien ete pose sur MAREK SEUL et non sur
//  la categorie : les deux cas affichent 16,50.
//
//  Cette fonction ne DECIDE rien de neuf — elle relit, dans le meme ordre et
//  avec les memes priorites que `rateFor`, d'ou vient chacun des morceaux :
//    · un taux EXPLICITE par fonction (`l[funktion]`)  -> art "fest"
//    · Grundlohn + Zusatz                              -> art "zusammengesetzt"
//    · pas de Grundlohn                                -> art "kein_satz"
//  et pour le Zusatz, laquelle des deux tables l'a donne : le bareme
//  INDIVIDUEL du Mitarbeiter (`l.zusaetze[code]`, "eigen") ou le bareme
//  GLOBAL du code (`sd.funktionsZusaetze[code]`, "global").
//
//  ELLE EST COLLEE A `rateFor`, DANS LE MEME FICHIER, ET ELLE LUI DEMANDE LE
//  TOTAL : deux lectures independantes du meme bareme finiraient par
//  diverger, et c'est le total qui paie.
// ============================================================
/** La composition du taux de CE Mitarbeiter pour CETTE fonction.
 *  Rend `{ satz, art, grund, zusatz, zusatzQuelle }` —
 *  `art` ∈ "fest" | "zusammengesetzt" | "kein_satz",
 *  `zusatzQuelle` ∈ "eigen" | "global" | null (null quand le Zusatz vaut 0). */
export function satzHerkunft(sd,maId,fn,datum){
  // E2b : même `datum` facultatif que `rateFor`, résolu UNE fois ici ; le
  // `rateFor` interne reçoit alors le barème déjà daté et ne le redate pas.
  sd=sdZumTag(sd,datum);
  const leer={satz:0,art:"kein_satz",grund:0,zusatz:0,zusatzQuelle:null};
  const l=(sd&&sd.loehne&&sd.loehne[maId])||null;
  if(!l)return leer;
  const nf=normFunktion(fn);
  const expl=explizitFuer(l,fn,nf);
  if(expl!=null){const s=Number(expl||0);
    return{satz:s,art:"fest",grund:s,zusatz:0,zusatzQuelle:null};}
  const grund=Number(l.std||0);
  if(!grund)return leer;
  const code=funktionsCode(fn);
  const eigen=!!(l.zusaetze&&code&&l.zusaetze[code]!=null&&l.zusaetze[code]!=="");
  const zusatz=zusatzFuer(fn,l,sd);
  return{satz:rateFor(sd,maId,fn),art:"zusammengesetzt",grund,zusatz,
    zusatzQuelle:zusatz?(eigen?"eigen":"global"):null};}

// ============================================================
//  TEST 45 · DEFAUT n°224 — LE STUNDENZETTEL PAYAIT, LA PORTE DE LA PAIE
//  NE VOYAIT RIEN.
//
//  Mesuré en production le 17.08 (T14-MA-B, 2026-08, Std 18, Vollzeit) :
//  le Nachweis affiche Grundlohn 55,5 h = 999,00 € (Einsatz 7,5 + UP 8 +
//  Krank 24 + Urlaub 16), pendant que le Lohn-Monat — l'écran d'où partent
//  CSV, DATEV, PDF et Excel — affiche 135,00 € (les seuls Einsätze). Les
//  864,00 € de catégories payées n'atteignaient jamais le Steuerberater.
//  Même famille que le n°143 (« payé par cet écran, jamais sorti par la
//  porte ») : une valeur que personne ne lit.
//
//  La règle « quelles heures de catégorie se paient, et à quel taux » vit
//  DÉSORMAIS ICI, et nulle part ailleurs : le Nachweis ET le Lohn-Monat la
//  lisent (SINGLE_SOURCE). Grundlohn NU — jamais de Zusatz ni de Zuschlag
//  sur une catégorie (règle du catalogue, `zeitKategorie().zusatz=false`).
// ============================================================
/** Le lohn des catégories sans code (UP/Krank/Urlaub/Feiertag/Büro) d'un
 *  Mitarbeiter : `{ stunden, betrag, satz, je }` — `stunden`/`betrag` ne
 *  comptent que les catégories PAYÉES (`zk.bezahlt` du catalogue ET la grille
 *  n°104 `absenzBezahlt`) ; `je[id] = { kuerzel, stunden, bezahlt, satz,
 *  summe }` documente AUSSI les non payées (heures, 0 €). */
export function kategorienLohn(sd,ma,kategorien=[]){
  const R2=(x)=>REVUE_LIB?rund2(x):Math.round(x*100)/100;   // audit 11.11 (mod-lib G1) : LA règle de la maison (BLANC-O4-PAIE-04) — 14,03 × 5,5 = 77,165 → 77,17, pas 77,16 · l-revue-c : RÈGLE DE PAIE → interrupteur `lohn_revue_lib`, AUS par défaut (docs/schalter/lohn-revue-lib.md)
  // E2b : une journée d'absence payée vaut le Grundlohn EN VIGUEUR À SA DATE
  // (`k.datum`, posé par `nachweis.js#kategorienAusDaten`). Une entrée sans
  // date garde le barème reçu, comme avant. `satz` (et `je[id].satz`) disent
  // le taux de la DERNIÈRE journée comptée, celui qui vaut encore à la fin du
  // mois ; l'euro, lui, se calcule journée par journée.
  let satz=grundlohnAm(sd,ma&&ma.id);
  const je={},ohneGeld={};let stunden=0,betrag=0;
  for(const k of kategorien||[]){
    const z=zeitKategorie(k&&k.kuerzel);if(!z)continue;
    const std=+(k.stunden)||0;if(!std)continue;
    const bez=!!(z.bezahlt&&absenzBezahlt(sd,ma,z.id,k&&k.datum));   // B-05 (K1E-16) : le jour de la catégorie décide de la règle UP (Stichtag `sd.upRegelAb`)
    const grundK=k&&k.datum?grundlohnAm(sd,ma&&ma.id,k.datum):grundlohnAm(sd,ma&&ma.id);const satzK=z.id==="urlaub"&&k&&Number.isFinite(+k.satz)&&+k.satz>0?Math.max(+k.satz,grundK):grundK;   // 27.10.2026 (R3.2, F1) : le taux des 13 semaines, quand l'option l'a posé sur la ligne · R3.3 : jamais sous le Grundlohn DU JOUR (hausse pendant le congé)
    const rec=je[z.id]||(je[z.id]={kuerzel:z.kuerzel,stunden:0,bezahlt:bez,satz:bez?satzK:0,summe:0});
    rec.stunden=R2(rec.stunden+std);
    if(bez){rec.satz=satzK;satz=satzK;rec.summe=R2(rec.summe+std*satzK);stunden=R2(stunden+std);betrag=R2(betrag+std*satzK);}else ohneGeld[z.id]=R2((ohneGeld[z.id]||0)+std);
  }
  for(const id of Object.keys(ohneGeld))if(je[id].summe>0){je[id].stundenUnbezahlt=ohneGeld[id];je[id].bezahlt=true;}   // P7-LOHN 23.12 : une catégorie en partie payée (Krank à cheval sur la Wartezeit) dit ses heures sans argent ; `bezahlt` ne dépend plus du premier jour (affichage : aucun total ne bouge)
  return{stunden,betrag,satz,je};}

// ============================================================
//  01.10.2026 · MISSION E2b (décision 43) — LE BARÈME LU À LA DATE, PARTOUT.
//
//  LE BRANCHEMENT UNIQUE. La couche datée vit dans
//  `modules/lohn/konditionen.js` (`sdAm`, décision 46 comprise) ; ce moteur
//  ne l'importe pas (elle l'importe, elle) : il reçoit une FONCTION, posée par
//  `konditionen.js#konditionenAnwenden`, exactement comme la Pausenregel
//  (`setPausenregel`) et la case Ausfall (`setAusfallBezahltZuschlaege`).
//
//  QUI POSE LA LISTE : `konditionenAnwenden(liste)`, appelée par le
//  repository Lohn à chaque lecture et à chaque écriture des versions
//  (`lohnRepository.konditionen`, `konditionenSetzen`,
//  `konditionenZuruecknehmen`) et par l'hôte au démarrage (ligne d'hôte de la
//  mission). QUI LA REÇOIT : `lohnVoll`, `rateFor(…, datum)`,
//  `satzHerkunft(…, datum)`, `kategorienLohn` et `grundlohnAm` — donc la paie,
//  le Stundenzettel, les exports, la Statistik, le Büro et le coût d'une
//  proposition de planification.
//
//  SANS VERSION, PAS UN CENTIME : tant que rien n'est posé, `sdZumTag` rend
//  le barème reçu LUI-MÊME (même référence) ; et `sdAm` fait de même tant
//  qu'aucune version n'est en vigueur au jour demandé. Un jour absent ou vide
//  ne devine rien : le barème reçu, tel quel (lib/lohn.js, 05.09 : on ne
//  devine pas de quel côté d'une frontière d'argent tombe une Schicht sans
//  date).
// ============================================================
let LOHN_SD_AM=null;
/** Pose (ou retire, avec `null`) la fonction `(sd, datum) → sd du jour`. */
export function setLohnSdAm(fn){LOHN_SD_AM=typeof fn==="function"?fn:null;}
/** Vrai quand une couche datée est posée — pour les bancs et l'écran. */
export const lohnSdAmGesetzt=()=>LOHN_SD_AM!=null;
/** Les Stammdaten VUES au jour `datum`, ou `sd` lui-même. */
export function sdZumTag(sd,datum){
  if(!LOHN_SD_AM||!sd)return sd;
  if(datum==null||datum==="")return sd;
  return LOHN_SD_AM(sd,datum);}
/** Le Grundlohn d'un homme au jour `datum` (0 sans fiche, comme toujours :
 *  `kategorienLohn` et le Büro le lisaient déjà ainsi). */
export function grundlohnAm(sd,maId,datum){
  const s=sdZumTag(sd,datum);
  const l=s&&s.loehne&&maId?s.loehne[maId]:null;
  return Number((l&&l.std)||0);}
// ============================================================
//  04.11.2026 · LN-ABGLEICH — DIE BASIS DER %-ZUSCHLÄGE IST DER GRUNDLOHN.
//
//  Abgeleitet aus den Lohnnachweisen der Firma (Stundenzettel-Zusammenstellung,
//  2025/2026, jeder Mitarbeiter, jeder Monat mit Lohnkosten-Block) : die Sätze
//  der Zeilen « ÜZ - 25% · NZ - 25% · SZ - 50% · FZ - 100% » sind IMMER
//  Grundlohn × Prozent (Grundlohn 16 € → ÜZ 4 € · NZ 4 € · SZ 8 € · FZ 16 €),
//  gleich welcher Funktionscode die Stunde trägt ; der Funktionszusatz
//  (z. B. « 150 - SA » +1 €) wird nur auf die Stunden seines Codes gezahlt,
//  nie mit Prozent vervielfacht. Die Paie rechnete bisher mit dem Satz
//  Grundlohn + Zusatz (AUD-D16-G5-011, offen) : 6,5 h NZ auf einem Code mit
//  +2 € bei 16 € Grundlohn = 29,25 € statt 26,00 €.
//
//  Regel : Grundlohn des Tages ; ohne Grundlohn (nur ein fester Satz je
//  Funktion) bleibt der Satz der Schicht die Basis — es gibt dann nichts anderes.
//  Eine €/h-Regel (K1-LOHN-ZUSCHLAG) hängt von keiner Basis ab.
//
//  DATIERT, wie jede Geldregel der Maison (Entscheidung 3 : ein bezahlter Monat
//  behält seine Werte) : gilt für Schichten AB `ZUSCHLAG_BASIS_GRUNDLOHN_AB`
//  (Standard 01.11.2026, der erste noch nicht abgerechnete Monat) ; der
//  Lohnmanager kann den Tag in den Stammdaten setzen (`sd.zuschlagBasisAb`,
//  « YYYY-MM-DD »). Davor : der Satz der Schicht, wie bisher. Ein Tag, der
//  sich nicht lesen lässt, fällt unter die neue Regel (wie D1).
// ============================================================
export const ZUSCHLAG_BASIS_GRUNDLOHN_AB=LN_ABGLEICH_AB;   // Inhaber 04.11.2026 : « tte les regle c est ab 01.09 » (vorher 01.11.2026)
/** Der Tag, ab dem die %-Zuschläge auf den Grundlohn rechnen. */
export const zuschlagBasisAb=(sd)=>lnAbgleichAb(sd,"zuschlagBasisAb");   // eigenes Feld → sd.lnAbgleichAb → 01.09.2026
/** Die Basis (€/h), auf die die %-Zuschläge einer Schicht rechnen. */
export function zuschlagBasisAm(sd,maId,datum,satz){
  const d=regelStichtag(datum);const t=d?isoDay(d):"";
  if(t&&t<zuschlagBasisAb(sd))return Number(satz)||0;
  const g=maId?grundlohnAm(sd,maId,datum):0;
  return g>0?g:(Number(satz)||0);}

// ============================================================
//  DÉFAUT n°282 — LE n°229 EST RÉTRACTÉ : `ueberzeitZuschlagFuer` A ÉTÉ
//  RETIRÉE, PAS CORRIGÉE.
//
//  DÉCISION DE PROPRIETAIRE, 19.08.2026 (Wortlaut 154), verbatim :
//  « les heures supplementaire vont au compteur » · « et sont considerer le
//  moi d apres ». Il n'y a plus qu'UN régime, l'AZK. Une heure au-delà du
//  contrat part TOUJOURS au compte, ne se paie JAMAIS en plus le mois où
//  elle est faite, et compte le mois suivant par le report du compteur.
//
//  Le n°229 (17.08) avait porté la majoration ÜZ jusqu'aux portes d'export
//  parce que le régime « Zuschlag » du Wortlaut 46 promettait cet argent.
//  Ce régime a été supprimé par son auteur : le correctif n'est donc pas à
//  compléter, il est à DÉFAIRE — comme les bancs n°223/n°225/n°227 l'ont
//  été quand le n°272 a retourné la règle du férié. La règle de l'excédent
//  vit désormais dans UN seul endroit, `vertrag.js#azkMonat`, qui verse
//  l'Aufbau sans condition ni exception.
//
//  Mesuré en production le 20.08, sur T4-MA-STORNO (Soll ramené à 2 h,
//  4 h faites), AVANT la rétractation :
//    régime azk      → AZK Aufbau +2 · NEU 2 · Gesamt 88,00 € · ÜZ « — »
//    régime zuschlag → ÜZ 2 h · 7,50 € · Gesamt 95,50 € · Ist plafonné à 2
//                      · « Noch keine AZK-Bewegung » (les 2 h ont disparu)
//  La seconde ligne est exactement ce que la décision interdit.
// ============================================================
// ============================================================
//  21.10.2026 · WORTLAUT 455 bis — LES MINUTES RÉELLEMENT VÉCUES D'UNE
//  VACATION, CHACUNE LUE À SON INSTANT.
//
//  DÉCISION DE PROPRIETAIRE, 21.10 à 22 h 20 (CONSIGNES-SIM5 § 0 bis) : les
//  majorations de la nuit du changement d'heure se comptent sur le temps
//  VÉCU, et l'attribution du JOUR (Wortlaut 455) ne change pas.
//
//  CE QUE LE GESTE A AVAIT LAISSÉ OUVERT. `netMinutes` payait déjà 495 min
//  pour la vacation 22:00-06:00 du 24 au 25.10.2026 (nuit de 25 h), mais
//  `zuschlaegeFuer` posait encore ses majorations sur `brut = b0 - a`, une
//  soustraction d'heures d'HORLOGE : 480 minutes de fenêtre pour 495 minutes
//  payées, et `ratio = min(1, net/brut)` plafonné à 1 en mangeait le quart
//  d'heure. Mesuré au taux de 20 €/h : Nachtzuschlag 8,000 h au lieu de
//  8,250, Sonntagszuschlag 6,000 h au lieu de 6,417, total 100,00 € au lieu
//  de 105,42 €. Fin mars la maison payait l'inverse : 4,875 h de dimanche
//  pour 4,643 h réellement vécues, l'heure SAUTÉE facturée à la maison.
//
//  POURQUOI UNE SOMME NE SUFFIT PAS. Les 540 minutes écoulées de cette nuit
//  ne se projettent pas sur une fenêtre d'horloge 22:00→07:00 : l'heure vécue
//  DEUX FOIS est 02:00-03:00, et elle est de nuit comme de dimanche les deux
//  fois. Il faut parcourir les minutes écoulées et lire chacune À SON INSTANT.
//
//  ELLE PASSE PAR LA PORTE DE `netMinutes` : `minutenSeitBasis`
//  (lib/dates.js). Une heure de poste se POSE sur un jour, elle ne s'AJOUTE
//  pas au jour en millisecondes. Sans date lisible, cette fonction rend
//  exactement la suite d'avant — `(a+i) % 1440` et le jour du calendrier :
//  on n'invente pas une saison qu'on ne connaît pas, et aucune vacation de
//  semaine ordinaire ne bouge d'un centime.
//
//  Invariants : TIME · MONEY · SINGLE_SOURCE.
// ============================================================
/** Les minutes vécues de la vacation `a`→`b0` commencée le jour `base` :
 *  pour chacune, son heure d'horloge `t` (minutes depuis le minuit local) et
 *  le jour `d` qui la porte. Sans `base` exploitable : la lecture d'horloge
 *  d'avant, sur `brut` minutes. */
export function gelebteMinuten(base,a,b0,brut,versatz){   // ZF-01 (06.11.2026) : `versatz` — l Ist commence au jour VÉCU (±1 jour du plan, `istTagVersatz`) ; sans lui, rien ne bouge
  const vt=versatz===1||versatz===-1?versatz:0;   // 05.11.2026 · D19-G1 (Lohn-Monatswechsel 2,8 s) : gemerkt je (Instant, a, b0, brut) — die AZK-Kette fragt dieselbe Schicht dutzendfach ; `d` ist EIN Datum je Kalendertag (gelesen werden nur getDay/isoDay), nur gelesen, nie verändert
  const uhr=uhrzeitStattGelebt(base);{const gb=!uhr&&datesSchalterAn(MINUTEN_BERLIN)?gelebteBerlin(base,a,b0,vt):null;if(gb)return gb;}/* audit-1111 ⑦ (AUS) — la décision C passe devant */ const k=base instanceof Date&&!isNaN(base)?base.getTime()+"|"+a+"|"+b0+"|"+brut+(vt?"|"+vt:"")+(uhr?"|u":""):null;const alt=k!=null?GELEBT_MERK.get(k):undefined;if(alt)return alt;const out=[];const merk=()=>{if(k!=null){if(GELEBT_MERK.size>=2000)GELEBT_MERK.clear();GELEBT_MERK.set(k,out);}return out;};   // 11.11.2026 · ENTSCHEID (C) : ab 01.10.2026 die Minuten der UHR (die Lesung ohne Datum, Tag des Kalenders) — wie netMinutes
  const von=base&&!uhr?minutenSeitBasis(base,vt,a):null;
  const bis=base&&!uhr?minutenSeitBasis(base,vt+(b0<=a?1:0),b0):null;
  if(von==null||bis==null||bis<=von){let dk=null,dd=null;
    for(let i=0;i<brut;i++){const tag=vt+Math.floor((a+i)/1440);if(base&&tag!==dk){dk=tag;dd=new Date(base.getFullYear(),base.getMonth(),base.getDate()+tag);}
      out.push({t:(a+i)%1440,d:base?dd:null});}
    return merk();}
  const nullpunkt=new Date(base);nullpunkt.setHours(0,0,0,0);const q=new Date(0);let dk=null,dd=null;
  for(let i=von;i<bis;i++){q.setTime(nullpunkt.getTime()+i*60000);const tag=q.getDate();if(tag!==dk){dk=tag;dd=new Date(q.getTime());}
    out.push({t:q.getHours()*60+q.getMinutes(),d:dd});}
  return merk();}const GELEBT_MERK=new Map();
// ============================================================
//  22.10.2026 · ORDRE DE PROPRIETAIRE (15 h 05, chantier Istzeiten) — LE PLANCHER
//  DE PAIE DE 8 HEURES. Ses mots : « on bezahlt tjr 8 stunden (pour toutes
//  les stunden inferieur ou egale a 8 stunden).. donc pour le payement les
//  stunden qui sont inferieur a 8 doivent etre majorer automatiquement a
//  8.. mais on doit avoir un reglage manuel pour manuellement parametrer
//  les sonderfall ».
//
//  L'ARITHMETIQUE VIT ICI, comme celle du VMA (`vmaTagesSatz`) : UNE regle,
//  demandee par l'agregat du mois, le Verlauf, les exports — jamais recopiee.
//  Elle juge une JOURNEE (toutes les lignes payees d'UN homme et d'UN jour,
//  deja filtrees par `zaehltMit`) et rend ce qui MANQUE jusqu'a 8 h :
//   · 7 h  → 60 min a ajouter ;  8 h → rien ;  9 h 30 → rien (le reel) ;
//   · deux Einsaetze de 5 h + 4 h le MEME jour font 9 h — rien ;
//   · un jour marque SONDERFALL echappe au plancher (reglage manuel,
//     motive, visible — il vit dans `state:lohnsonderfall`, porte
//     `sonderfallRepository`, et la carte arrive par l'appelant) ;
//   · sans taux (rate 0), pas un centime invente : la ligne « ohne Satz »
//     du mois dit deja ce qui manque — un montant fabrique le cacherait.
//  [decision du chantier, deleguee 22.10 10 h 20] : le taux de l'Aufstockung
//  est LE PLUS HAUT applique ce jour-la (favorable au salarie, explicable en
//  un mot) ; l'Ausfall bezahlt compte (la journee etait reservee) ; les
//  categories (Urlaub/Krank) et le Buero n'entrent pas — elles se paient a
//  leur propre regle. L'Aufstockung est une LIGNE d'argent, jamais une
//  retouche des minutes reelles.
// ============================================================
export const MINDEST_TAG_MINUTEN = 480;
/** L'Aufstockung d'une journee : `tagZeilen` = [{netMin, rate}] les lignes
 *  payees d'UN homme ce jour-la. Rend { minuten, satz, eur } ou `null`
 *  (journee pleine, vide, Sonderfall, ou sans taux). */
export function mindestAufstockung(tagZeilen, { sonderfall = false, mindestMin = MINDEST_TAG_MINUTEN } = {}) {
  if (sonderfall) return null;
  const zeilen = (Array.isArray(tagZeilen) ? tagZeilen : [])
    .map((z) => ({ netMin: +((z && z.netMin)) || 0, rate: +((z && z.rate)) || 0 }))
    .filter((z) => z.netMin > 0);
  if (!zeilen.length) return null;
  const netMin = zeilen.reduce((s, z) => s + z.netMin, 0);
  if (netMin >= mindestMin) return null;
  const satz = Math.max(...zeilen.map((z) => z.rate));
  if (!(satz > 0)) return null;
  const minuten = mindestMin - netMin;
  return { minuten, satz, eur: minuten / 60 * satz };
}
//  LE PLANCHER EST DATÉ, comme toute règle d'argent de cette maison (E2b :
//  « le barème du JOUR DE LA SCHICHT, jamais celui du jour du calcul » ;
//  même motif que BESTAETIGUNG_PFLICHT_AB et ISTZEIT_PFLICHT_AB) : il vaut
//  pour les journées À PARTIR du jour de l'ordre de Proprietaire, le 22.10.2026.
//  Une journée d'avant garde la paie d'avant — un mois déjà payé ne se
//  réécrit pas parce qu'une règle est née après lui.
export const MINDEST_PFLICHT_AB = "2026-10-22";

// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG ③ — DIE PAUSE DES SCHICHTMODELLS (lib/lnOptimierung.js, PAUSE_AUS_SCHICHTMODELL).
//  Ab 01.12.2026 (`sd.pauseSchichtmodellAb`) : trägt der Plan eine Pause (« 21:00-07:45 P45 ») oder ist von–bis ein
//  Schichtmodell der Nachweise (06–18 / 18–06 ohne Pause, 21:00–07:45 und 22:00–08:45 mit 45 min ; `sd.schichtPausen`),
//  gilt DIESE Pause ; sonst die Pausenregel (`pauseMinFor`). Ohne Datum : wie bisher. Die ArbZG-Prüfung liest die
//  Netto-Minuten : eine 12-h-Schicht ohne Pause bleibt sichtbar. Hier am Ende : lohn.js wird mit Zeilennummern zitiert.
//  Zustand wie `setPausenregelAb` (normSd setzt ihn, mitPausenregelAb stellt ihn wieder her) ; `var` : lesbar vor
//  der Auswertung dieser Zeilen (undefined = Standard).
// ============================================================
var SCHICHT_PAUSEN_SD, PAUSE_MODELL_AB_SD, UHRZEIT_AB_SD;   // UHRZEIT_AB_SD : 11.11.2026 · ENTSCHEID (C), `sd.uhrzeitStattGelebtAb` (normSd setzt ihn, mitPausenregelAb stellt ihn wieder her)
export function setSchichtmodellPausen(sd){SCHICHT_PAUSEN_SD=sd&&sd.schichtPausen?schichtPausenTafel(sd):null;PAUSE_MODELL_AB_SD=sd&&(sd.pauseSchichtmodellAb||sd.lnAbgleichAb)?lnOptAb(sd,"pauseSchichtmodellAb"):null;UHRZEIT_AB_SD=sd&&(sd.uhrzeitStattGelebtAb||sd.lnAbgleichAb)?{uhrzeitStattGelebtAb:sd.uhrzeitStattGelebtAb,lnAbgleichAb:sd.lnAbgleichAb}:null;einsatzWeltGeaendert("schichtPausen",JSON.stringify(SCHICHT_PAUSEN_SD||null)+"|"+String(PAUSE_MODELL_AB_SD)+"|"+JSON.stringify(UHRZEIT_AB_SD||null));}
export function schichtmodellZustand(z){if(z===undefined)return[SCHICHT_PAUSEN_SD,PAUSE_MODELL_AB_SD,UHRZEIT_AB_SD];SCHICHT_PAUSEN_SD=z[0];PAUSE_MODELL_AB_SD=z[1];UHRZEIT_AB_SD=z[2];einsatzWeltGeaendert("schichtPausen",JSON.stringify(SCHICHT_PAUSEN_SD||null)+"|"+String(PAUSE_MODELL_AB_SD)+"|"+JSON.stringify(UHRZEIT_AB_SD||null));return z;}
export const pauseSchichtmodellAb=()=>PAUSE_MODELL_AB_SD||lnOptAb(null,"pauseSchichtmodellAb");
function pauseFuerSchicht(von,bis,brutto,datum,quelle){
  if(ohnePauseSchicht(quelle))return 0;   /* hotfix 13.11 (propriétaire) : poste marqué « P0 / ohne Pause » + lohn:ohne_pause_schicht AN → aucune pause (lnOptimierung.js) */ if(PAUSE_AUS_SCHICHTMODELL&&datum!=null&&datum!==""){const t=lnTag(datum);
    if(t&&t>=pauseSchichtmodellAb()){const p=schichtmodellPauseMin(von,bis,{quelle,tafel:SCHICHT_PAUSEN_SD||null});if(p!=null&&p>=0&&p<brutto)return p;}}
  return pauseMinFor(brutto,datum);} export const NETMIN_24H_NULL="lohn:netminutes_24h_null"; export const LNW_ZUSCHLAEGE_WIE_PAIE="lohn:lnw_zuschlaege_wie_paie",LNW_BIS_2400="lohn:lnw_bis_2400",RENTABILITAET_WIE_PAIE="lohn:rentabilitaet_wie_paie"; let LOHN_SCHALTER=null; export function lohnSchalterLeserSetzen(fn){LOHN_SCHALTER=typeof fn==="function"?fn:null;} export function lohnSchalterAn(name){try{return (LOHN_SCHALTER||lohnFlagAn)(name)===true;}catch{return false;}} const GELEBT_BERLIN_MERK=new Map(); function gelebteBerlin(base,a,b0,vt){ if(!(base instanceof Date)||isNaN(base))return null; const bt=berlinTeile(base);const n0=bt&&berlinInstant(bt.jahr,bt.monat,bt.tag);if(!n0)return null; const von=minutenSeitBasis(base,vt,a),bis=minutenSeitBasis(base,vt+(b0<=a?1:0),b0); if(von==null||bis==null||bis<=von)return null; const k=n0.getTime()+"|"+von+"|"+bis;const alt=GELEBT_BERLIN_MERK.get(k);if(alt)return alt; const out=[];let dk="",dd=null,tz=null,tzBis=-Infinity; for(let i=von;i<bis;i++){const ms=n0.getTime()+i*60000; if(ms>=tzBis){const p=berlinTeile(new Date(ms));tz={ms,min:p.stunde*60+p.minute,jahr:p.jahr,monat:p.monat,tag:p.tag};tzBis=ms+(60-p.minute)*60000;}/* une lecture Intl par heure : un changement d heure tombe toujours sur une heure pleine */ const m=tz.min+Math.round((ms-tz.ms)/60000);const key=tz.jahr+"-"+tz.monat+"-"+tz.tag; if(key!==dk){dk=key;dd=new Date(tz.jahr,tz.monat-1,tz.tag);} out.push({t:m,d:dd});} if(GELEBT_BERLIN_MERK.size>=2000)GELEBT_BERLIN_MERK.clear();GELEBT_BERLIN_MERK.set(k,out);return out;}   /* audit-1111 L02/L01/L03/⑩/⑦ (interrupteurs AUS) : fiches docs/schalter/lohn-*.md ; lu par backendFlag.schalterAn importé ici (plus d import lohn.js dans backendFlag : cycle) ; le setter ne sert qu aux bancs */
// ============================================================
//  07.11.2026 · MINEURS PAIE m6 (AUDIT-lohn C7) — L'ÜZ SE JUGE PAR JOUR.
//  KONFORMITAET.md (04.11) : « ÜZ 25 % über 8 h netto je Tag » ; le type s'appelle « nach X h/Tag ». Le moteur jugeait
//  chaque Einsatz seul : 06–12 + 13–19 le même jour = 12 h nettes, 0 h d'ÜZ. `mitUezTagesVorlauf` rend des COPIES
//  portant `uezVorlaufMin` : les minutes nettes de la même personne, le même jour civil, dans les Einsätze qui
//  commencent avant (ordre : jour, début, id). L'ÜZ du jour tombe ainsi sur ses dernières heures, une seule fois.
//  Sans ce champ (appelant pas encore branché), le calcul reste celui d'un Einsatz seul.
// ============================================================
export const _uezTag=(e)=>{const d=e&&e.date;if(d instanceof Date&&!isNaN(d))return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;const s=String(d||"").slice(0,10);return/^\d{4}-\d{2}-\d{2}$/.test(s)?s:"";};
export function mitUezTagesVorlauf(einsaetze,netVon=null){   // `netVon(e)` : le net PAYÉ (Ist, abrechnung) quand l'appelant le connaît
  const liste=(einsaetze||[]).map((e,i)=>({e,i,tag:_uezTag(e),wer:String((e&&(e.maId||e.name))||"").trim().toLowerCase(),ab:parseHM(e&&e.von)}));
  const ord=[...liste].sort((x,y)=>x.wer<y.wer?-1:x.wer>y.wer?1:x.tag<y.tag?-1:x.tag>y.tag?1:((x.ab??0)-(y.ab??0))||String((x.e&&x.e.id)||"").localeCompare(String((y.e&&y.e.id)||""))||x.i-y.i);
  const out=new Array(liste.length);let key="",sum=0;
  for(const x of ord){if(!x.e||typeof x.e!=="object"){out[x.i]=x.e;continue;}const k=x.wer+"|"+x.tag;if(k!==key){key=k;sum=0;}
    const nv=netVon?netVon(x.e):null;const net=(Number.isFinite(+nv)&&nv!=null?+nv:0)||+x.e.net||((x.e.von&&x.e.bis)?netMinutes(x.e.von,x.e.bis,x.e.date||null):0)||0;
    out[x.i]=x.tag&&x.wer?{...x.e,uezVorlaufMin:sum}:x.e;sum+=Math.max(0,net);}
  return out;
}

/** 11.11.2026 · ENTSCHEID DES INHABERS (C), interrupteur `lohn:entscheide_1111_uhrzeit` (AUS par défaut = le temps vécu
 *  d'aujourd'hui, partout ; docs/schalter/lohn-entscheide-1111.md) — LA NUIT DU CHANGEMENT D'HEURE SE PAIE EN HEURE D'HORLOGE, pour les
 *  Schichten à partir du 01.10.2026 (`sd.uhrzeitStattGelebtAb`, Standard lib/lnAbgleich.js#LN_OPT_FELD_STANDARD) :
 *  bis − von − Pause. Remplace, pour ces jours-là seulement, la décision du 21.10 (temps vécu, 455 bis) ; avant le
 *  01.10.2026, rien ne bouge. Un jour illisible garde la lecture d'avant. `function` : lue par netMinutes, plus haut. */
export function uhrzeitStattGelebtAb(){return lnOptAb(UHRZEIT_AB_SD||null,"uhrzeitStattGelebtAb");}
function uhrzeitStattGelebt(datum){if(datum==null||datum===""||!lohnEntscheidAn(LOHN_ENTSCHEIDE_SCHALTER.uhrzeit))return false;const t=lnTag(datum);return !!t&&t>=uhrzeitStattGelebtAb();}
