import { activeLocale } from "../i18n.js";
import { BERLIN_TZ, datumsFormat } from "./dates.js"; import { uhrzeitLesenAn, uhrzeitLesen1215 } from "./hotfixUhrzeitLesen1215.js"; import { schalterAn as schalterAnN91 } from "./schalterKarte.js";

export function emLow(e){return String(e||"").trim().toLowerCase();}
// 02.09.2026, agents — « L'horodatage de la trace perd son année et son
// fuseau ». La loi est écrite dans la maison même (dates.js l.119-122 :
// « jamais un jour/mois sans année, jamais l'heure du navigateur d'un
// Mitarbeiter en déplacement ») et ce formateur faisait exactement les deux
// choses interdites : {day,month} sans year, aucun timeZone — un contrôle de
// janvier 2025 et un de janvier 2027 portaient le même mot. Le `catch` ne
// rattrapait rien non plus : `toLocaleTimeString` d'une Date invalide ne lève
// pas, elle rend « Invalid Date », qui partait tel quel à l'écran, non traduit.
export function tsLabel(ts){const d=new Date(ts);
  if(ts==null||ts===""||isNaN(d.getTime()))return "";
  const opt={timeZone:BERLIN_TZ,hour:"2-digit",minute:"2-digit"};
  const tag=(x)=>datumsFormat("de-DE","berlinDatum",{timeZone:BERLIN_TZ,day:"2-digit",month:"2-digit",year:"numeric"}).format(x);   // R3.3 P5b : formateur gardé (dates.js `datumsFormat`)
  const time=datumsFormat(activeLocale(),"tsLabelZeit",opt).format(d);
  return tag(d)===tag(new Date())?time:tag(d)+" "+time;}
// ---------- Helpers ----------
const CLEAN_PUFFER=new Map(),PUFFER_MAX=50000,PUFFER_LAENGE=256;const gepuffert=(m,x,f)=>{if(typeof x!=="string"||x.length>PUFFER_LAENGE)return f(x);let r=m.get(x);if(r===undefined){r=f(x);if(m.size>=PUFFER_MAX)m.clear();m.set(x,r);}return r;};const cleanRoh=(x)=>String(x??"").replace(/\s+/g," ").trim();export const clean=(x)=>gepuffert(CLEAN_PUFFER,x,cleanRoh);   // R3.3 P5b : profil Staging (CPU×4) — `clean` 1,6 à 2,9 s de temps propre par vue, appelé en boucle sur les mêmes noms ; même résultat, mis en mémoire (chaînes courtes, borné)
// ============================================================
//  12.10.2026 · n°482 — DEUX DÉCIMALES, UNE SEULE FOIS.
//
//  `Math.round((+x || 0) * 100) / 100` était écrit À L'IDENTIQUE dans quatre
//  modules (statistik, kraftstoff, lohn, dokumentation/_gemeinsam) et une
//  cinquième fois sous le nom `geldLinie` (lib/lohn.js). Or c'est ce même
//  fichier `lohn.js` qui écrit la règle, en nommant l'invariant :
//  « SINGLE_SOURCE (un fait, un arrondi, une fonction) ». Cinq copies d'un
//  arrondi d'argent sont cinq endroits où la maison peut se mettre à compter
//  deux fois différemment, et le jour où l'une change, rien ne le dit.
//
//  L'ARITHMÉTIQUE VIT ICI, les NOMS MÉTIER restent où ils sont : `geldLinie`
//  (l'euro d'une ligne de paie) et les `rund2` des modules continuent
//  d'exister et de dire ce qu'ils disaient — ils délèguent, c'est tout. Aucun
//  chiffre ne change : les cinq écritures étaient identiques au caractère près,
//  et le banc n°482 le mesure sur les bords (demi-centime, négatif, texte,
//  null, grands nombres) plutôt que de le supposer.
// ============================================================
/** Deux décimales, à l'arrondi du demi vers le haut. Le seul endroit de la
 *  maison où ce calcul est écrit. Pour un euro de ligne de paie, passer par
 *  `geldLinie` (lib/lohn.js), qui porte le sens métier. */
export const rund2=(x)=>Math.round(Number((((+x||0)*100)).toPrecision(15)))/100;   // BLANC-O4-PAIE-04, tranche par Proprietaire (sa regle du 21 h 12, §0 bis 21 h 57) : la regle ECRITE juste au-dessus (« le demi vers le haut ») n etait pas appliquee. 14,03 EUR/h x 330 min = 77,165 EUR rendait 77,16 — le binaire place 77.16499999999999, donc x100 = 7716.499999999999 et Math.round descend. toPrecision(15) nettoie ce bruit AVANT d arrondir : la technique de prozentSatz (lib/lohn.js:142). Mesure : 10 887 couples taux x minutes sur 1 440 720 gagnaient le centime qui leur revenait. Chiffres et rayon : fix/ORDRE-PAIE-4-PAIE-AU-CENTIME.md §7
// ============================================================
//  21.08 · DÉFAUT n°319 — DEUX AUTORITÉS DISAIENT SI UN NOM EST LE MÊME HOMME.
//
//  « Ce nom désigne-t-il la même personne ? » se posait à quatre endroits et
//  recevait DEUX réponses. `unterkunft/logic.js` l.87 et
//  `unterkunft/repository.js` l.247 comparaient `clean(a) === clean(b)` —
//  espaces normalises ; `UnterkunftHaeuser.jsx` l.174, `UnterkunftBereich.jsx`
//  l.46 et `FgVorschlaege.jsx` l.71 comparaient `a === b`, à l'octet près.
//
//  Le champ qui alimente la premiere est étiqueté « NAME (FREI ODER AUS DER
//  LISTE) » : le nom s'y écrit LIBREMENT (Wortlaut 45). Un espace surnuméraire
//  — invisible à l'écran — suffisait donc à ranger un salarié parfaitement
//  connu dans la branche « sans compte » : il n'était plus prévenu de son
//  logement, et une cloche `uk-belegt-namenlos` que RIEN ne sait retirer
//  naissait à sa place.
//
//  La question sort et prend un nom (n°276). Semantique STRICTEMENT celle que
//  le module s'était déjà donnée — `clean` des deux côtés, rien de plus : ni
//  casse, ni accents, ni surnom. Un correctif qui élargit la reconnaissance
//  au-delà de la convention existante inventerait une règle métier ; celui-ci
//  se contente de la faire lire par tout le monde.
// ============================================================
// ============================================================
//  21.08 · DÉFAUT n°321 — `gleicherName` EST SANS POUVOIR SUR UNE CLÉ D'INDEX.
//
//  Le n°320 a fait lire la question « est-ce le même homme ? » par tous ceux
//  qui la POSAIENT. Mais une moitié de l'application ne la pose pas : elle se
//  sert du nom comme CLÉ — `perMA[name]`, `map.set(ma.name,…)`,
//  `arbzg[name+"|"+tag]`. Là, rien n'est comparé, donc rien ne peut être
//  élargi : un `Map` ne pardonne pas une espace.
//
//  Mesuré en production le 21.08 sur `T14-MA-B` : le nom des Stammdaten porte
//  une espace finale, `weekEinsaetze` (l. 247) rend un nom déjà `clean`é —
//  la clé est POSÉE propre et DEMANDÉE brute. Onze semaines d'heures à zéro
//  au `Verlauf`, les puces `🤒 KRANK` / `🏖 URLAUB` éteintes au `Lohn-Monat`,
//  et `Genommen 2026` qui remonte de 2 à 5 jours.
//
//  La règle sort donc sous DEUX visages d'une seule autorité : `gleicherName`
//  quand on compare, `namensSchluessel` quand on indexe. Le second DÉFINIT le
//  premier — ainsi les deux ne peuvent plus diverger, ce qui était très
//  exactement le piège du n°319. Sémantique inchangée (`clean`, rien de
//  plus : ni casse, ni accents, ni surnom) : on n'invente aucune règle
//  métier, on la rend lisible par les deux moitiés de l'application.
// ============================================================
// ------------------------------------------------------------
//  n°345 — LA CASSE NE DISTINGUE PLUS DEUX HOMMES (Wortlaut 169,
//  décision de Proprietaire du 26.08 : « Hans Müller » et « hans müller »
//  sont le MÊME homme, partout).
//
//  Sonde de production du 29.08, AVANT d'écrire : ZÉRO paire réelle ne
//  diverge par la casse parmi les 69 fiches, ZÉRO nom du plan ne
//  diverge d'une fiche — le moment sûr pour unifier, c'est maintenant.
//
//  Le changement vit ICI et nulle part ailleurs : `namensSchluessel`
//  DÉFINIT `gleicherName` (loi du n°321) et `wKey` (les cartes
//  persistées state:conf / state:conf2 / state:wa) — les deux visages
//  et les clés suivent d'un seul geste. Les clés DÉJÀ écrites en casse
//  d'origine sont rattrapées par `schluesselKarteNormalisieren` au
//  chargement, EN MÉMOIRE (R3.4 : plus de ré-écriture au chargement) ;
//  la clé normalisée part au magasin avec le prochain geste.
// ------------------------------------------------------------
export const namensSchluessel=(x)=>clean(x).toLowerCase();
export const gleicherName=(a,b)=>namensSchluessel(a)===namensSchluessel(b);
// ------------------------------------------------------------
//  n°393 — LA CLÉ ARBZG N'ÉTAIT NORMALISÉE QUE DU CÔTÉ DE L'ÉCRIVAIN.
//
//  `arbzgMap` posait ses avertissements sous `namensSchluessel(nom)|jour`
//  — la loi du n°321 — et quatre lecteurs la redemandaient chacun avec sa
//  propre concaténation : le nom de la cellule ici, celui des Stammdaten
//  là, le nom brut ailleurs. Un seul, celui des candidats libres de
//  l'assistant, appelait l'autorité. « Mitarbeiter 113|5 » ne
//  trouvait jamais « mitarbeiter 113|5 » : mesuré à l'écran en
//  production (K-0083, K-0089), le chip « ⚠ ArbZG » de la ligne et la
//  pastille « ⚠ » de la carte du mosaïque se taisaient pendant une
//  violation RÉELLE — douze heures de travail, puis dix heures de repos.
//
//  Une clé recopiée est une clé qui divergera. Elle se fabrique donc ici,
//  une fois, et personne ne la construit plus à la main : celui qui écrit
//  et ceux qui lisent appellent la même fonction. Le nom AFFICHÉ, lui, ne
//  change pas — on normalise ce qui sert à retrouver, jamais ce qui se
//  montre.
// ------------------------------------------------------------
export const arbzgSchluessel=(nom,tag)=>namensSchluessel(nom)+"|"+tag;
export const arbzgHinweise=(karte,nom,tag)=>
  (karte&&clean(nom)&&tag!=null&&karte[arbzgSchluessel(nom,tag)])||[];
/** Rattrape une carte persistée à clés `${tag}_${nom}` écrites avant le
 *  n°345 : la part nom passe par l'autorité. Rend la même carte si rien
 *  ne change (les lecteurs peuvent tester l'identité). En cas de
 *  collision (deux vieilles clés, un même homme), la valeur la plus
 *  récente au sens lexicographique gagne — sans paire réelle divergente
 *  en production (sonde du 29.08), ce cas est théorique. */
export const schluesselKarteNormalisieren=(karte)=>{
  if(!karte||typeof karte!=="object")return karte;
  let geaendert=false;const neu={};
  for(const k of Object.keys(karte)){
    const i=/^[^_#]+#/.test(k)?-1:k.indexOf("_");   // M9 B6bis-2 (30.11) : une clé « <tag>#<maId> » (planSenden.js waMaIdKey) reste telle quelle — sa maId n'est pas un nom (hier : une maId à « _ » était coupée et minusculée, la clé ne se relisait plus)
    const nk=i<0?k:`${k.slice(0,i)}_${namensSchluessel(k.slice(i+1))}`;
    if(nk!==k)geaendert=true;
    // S064-3 — `String(v)` rend « [object Object] » pour TOUT objet : deux
    // valeurs en collision se comparaient egales, et c'etait la PREMIERE
    // lue qui restait, a l'envers de ce que le commentaire ci-dessus promet.
    // On compare la forme JSON, qui distingue les objets et garde exactement
    // l'ordre lexicographique des chaines (meme guillemet de tete des deux
    // cotes) : les cartes reelles, dont les valeurs sont des chaines
    // « horodatage|canal », ne changent pas de vainqueur.
    if(!(nk in neu)||JSON.stringify(karte[k])>JSON.stringify(neu[nk]))neu[nk]=karte[k];
  }
  return geaendert?neu:karte;
};
export const isX=(x)=>["x","X","1","ja","JA","Ja","✓"].includes(clean(x));
// 04.11.2026 · AUD-D17-301 / AUD-D10-305b — LE FORMAT ALLEMAND, PARTOUT : « 42.930,00 € » et non
// « 42930,00 € » (Fuhrpark Kosten gesamt, Material LAGERWERT, Lohn Summe à côté de sa KPI groupée).
// Même arrondi `toFixed`, même signe, même « 0,00 € » pour l'illisible ; seuls les entiers se
// groupent par trois. UNE fabrique : `euroTausend` (lot Lohn, AUD-D16-G5-004) devient son alias.
// Jamais pour un CSV/DATEV : ceux-là écrivent `toFixed(2)` nu (lib/export/datev.js, lohn/logic.js).
export const euro=(n)=>`${rund2(n).toFixed(2).replace(".",",").replace(/^(-?)(\d+)/,(m,sg,d)=>sg+d.replace(/\B(?=(\d{3})+(?!\d))/g,"."))} €`;
// fix:n91_euro_texte_1220 (AUS, n°91, 20.12.2026) : un montant qu'une phrase du moteur colle à « € » passe par ICI, jamais à la main.
// AN : euro(betrag) si betrag est un nombre fini. AUS (ou montant illisible) : `alt` suivi de « € », à l'octet comme avant. Fiche docs/schalter/fix-n91-euro-texte-1220.md.
export const N91_TEXTE_SCHALTER="fix:n91_euro_texte_1220";
export function euroSatz(betrag,alt=betrag){let an=false;try{an=schalterAnN91(N91_TEXTE_SCHALTER)===true;}catch{an=false;}return an&&typeof betrag==="number"&&Number.isFinite(betrag)?euro(betrag):`${alt} €`;}
// 04.11.2026 · AUD-D16-G5-004 — « 2.556,80 € » à la KPI, « 2556,80 € » à la ligne Summe : le lot Lohn
// avait posé `euroTausend` à côté d'`euro`. Depuis AUD-D17-301, `euro` groupe lui-même : ALIAS gardé
// pour les écrans Lohn qui l'importent, une seule fabrique.
/** Le montant tel que la personne l'a DIT ou écrit (« 50 », « 12,50 ») : pour une phrase que Wily relit comme un ordre, ou un mot qu'il lui rend. Aucun calcul, aucun arrondi ; un montant compté par l'app passe par euro(). */
export const euroGesagt=(wort,mitZeichen=false)=>`${wort} ${mitZeichen?"€":"Euro"}`;
/** Le prix d'un litre : trois décimales au plus, comme à la pompe (euro() l'arrondirait au cent). */
export const euroJeLiter=(n)=>`${(Math.round(n*1000)/1000).toLocaleString("de-DE",{minimumFractionDigits:2,maximumFractionDigits:3})} €`;
export const euroTausend=(n)=>euro(n);
// ============================================================
//  20.08 · DÉFAUT n°286 — LE MODULE LN ARRONDISSAIT L'EURO À L'ENTIER.
//
//  Mesuré en production (chunk index-B2n9kXbV.js) : UNE recette de
//  250,49 € saisie par la porte « 2 · Manuell », trois écrans à la suite :
//
//      Kosten & Erlöse ▸ carte      250,49 €
//      Baustellen-Postfach          250,49 €
//      LN ▸ Rechnungen              250 €     ← 0,49 € résolus en silence
//
//  Et ce n'est pas l'objet de test qui souffre. Le Rechnungsausgang
//  importé (stand 11.08.2026, lu au pont) porte 310 lignes à centimes sur
//  413 : `Nr. 2167` vaut 1686,63 € et s'affiche « 1687 € », `Nr. 2174`
//  vaut 7898,92 € et s'affiche « 7899 € ». Écart maximal 0,50 € par
//  ligne ; sur les 2 117 112,93 € du registre, 21,07 € d'écart cumulé
//  entre ce que la maison a encaissé et ce que cet écran annonce.
//
//  FAMILLE (ii) — une valeur que personne ne relit : les centimes sont
//  dans la donnée, deux écrans les lisent, le troisième les jette.
//
//  La maison a DÉJÀ son autorité de format — `euro`, ci-dessus. Le module
//  LN en avait recopié une variante privée dans DEUX composants
//  (`RechnungAbgleich.jsx`, `LnManagementView.jsx`). `euroOderStrich`
//  garde le tiret que ces écrans emploient pour « aucun montant connu » —
//  qui n'est pas « 0,00 € » — et délègue le reste à `euro`. Une autorité,
//  pas une troisième copie.
// ============================================================
export const euroOderStrich=(v)=>(v==null||v==="")?"—":euro(v);
// ============================================================
//  12.08 · DÉFAUT n°90 — LES POURCENTAGES ÉCHAPPAIENT AU FORMAT ALLEMAND
//  QUE TOUS LES MONTANTS RESPECTENT.
//
//  Mesuré sur le même écran, à la même seconde :
//
//      Kosten 3.828,70 €          ← virgule, comme il se doit
//      Marge  4.28 %              ← point
//
//  `euro()` remplace le point par une virgule depuis toujours ; les marges,
//  elles, sortaient en `x + " %"` — le nombre brut de JavaScript. Une quinzaine
//  d'endroits, tous les écrans chiffrés.
//
//  Et la même marge se lisait **4,3 %** au tableau et **4,28 %** dans la
//  simulation : deux arrondis en amont (`Math.round(x*1000)/10` et `R2`) pour
//  un seul fait. L'affichage tranche à une décimale — et supprime le « ,0 »
//  qu'aucun lecteur allemand n'écrit.
// ============================================================
export const prozent=(n)=>{
  if(n==null||isNaN(+n))return "—";
  const r=Math.round(Number(n)*10)/10;if(r<-999)return "< -999 %";   // A6 (23.12.) : 1 € Erlös gegen 15.950 € Kosten gab « Marge -1.595.002 % » ; darunter sagt nur noch der Betrag daneben etwas
  return `${(Number.isInteger(r)?String(r):r.toFixed(1).replace(".",",")).replace(/\B(?=(\d{3})+(?!\d))/g,(m,_g,i,t)=>{const k=t.indexOf(",");return k<0||i<k?".":"";})} %`;   // A6 (23.12.) : « -1.689.508 % », Tausenderpunkt wie bei euro()
};
// ============================================================
//  04.09.2026, ronde « formatage » — LES HEURES ÉCHAPPAIENT ENCORE AU
//  FORMAT ALLEMAND QUE TOUS LES MONTANTS RESPECTENT.
//
//  Mesuré à l'écran PROJEKTE & NACHTRÄGE, capture de 17 h 20 : huit cartes
//  de projet, huit fois « 0 Schichten · 0.0 h ». Un POINT décimal, dans une
//  maison où `euro` écrit « 1.750,00 € » et `prozent` « 7,1 % » depuis le
//  n°90. La même faute que le n°90, un cran plus bas : le nombre brut de
//  JavaScript (`toFixed(1)`) part tel quel à l'écran, et personne ne relit
//  une heure comme il relit un euro.
//
//  Une décimale — c'est ce que l'app affichait déjà partout — et l'unité
//  collée au nombre : « 0,0 h », jamais « 0.0 h ». Le signe reste (une
//  Abweichung négative se lit « -12,5 h ») ; ceux qui veulent un « + »
//  devant un dépassement le posent chez eux, c'est un choix d'écran.
// ============================================================
// 04.11.2026 · AUD-D18-001 — UN NOM DE FICHIER TRANSLITTÈRE avant de nettoyer : « Qualitaetsmanagement »,
// « Hans-Mueller », jamais « Qualit-tsmanagement ». Une règle pour toutes les fabriques de noms
// (dokumentation/logic.js dateiTeil, lib/export/brand.js, verlauf/csv.js).
const DATEI_UMLAUT={ä:"ae",ö:"oe",ü:"ue",Ä:"Ae",Ö:"Oe",Ü:"Ue",ß:"ss"};
export const dateiSicher=(s)=>String(s==null?"":s).replace(/[äöüÄÖÜß]/g,(c)=>DATEI_UMLAUT[c]).replace(/[^\w.-]+/g,"-");
export const stunden=(h)=>`${Number(h||0).toFixed(1).replace(/^-(0\.0)$/,"$1").replace(".",",")} h`;export const stundenStd=(h)=>stunden(h).replace(/ h$/," Std.");   // audit 11.11 (mod-lib K2) : jamais « -0,0 h »
export const parseHM=(s)=>{const m=/^(\d{1,2})[:.](\d{2})/.exec(clean(s));return m?(+m[1])*60+(+m[2]):null;};
export function splitUhrzeit(u){const m=/^(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})/.exec(clean(u));return m?[m[1].replace(".",":").padStart(5,"0"),m[2].replace(".",":").padStart(5,"0")]:uhrzeitLesenAn()?uhrzeitLesen1215(u):[null,null];}export const uhrzeitGueltig=(u)=>{const t=splitUhrzeit(u).map((x)=>{const m=x&&/^(\d{1,2}):(\d{2})$/.exec(x);return m&&+m[2]<=59&&(+m[1])*60+(+m[2])<=1440?(+m[1])*60+(+m[2]):null;});return t[0]!=null&&t[1]!=null&&t[0]!==t[1]&&!(t[0]===1440&&t[1]===0);};   // audit 11.11 (mod-lib P091-4) : UNE question « cette Uhrzeit est-elle une vraie plage ? » — heures ≤ 24:00, minutes ≤ 59, durée non nulle (ce que la paie compte)   // revue 11.11 (durchfuehrung H2) : « 7:00-15:00 » rend « 07:00 »
// S065-4 / S064-6 — `fmtH(-30)` rendait « -1:-30 » : `Math.floor` descend sur
// un negatif et `%` garde le signe du dividende. Le signe se lit AVANT le
// calcul et se pose une fois, comme `fmtCountdown` le fait depuis le 02.09.
export const fmtH=(min)=>{const n=min||0,s=n<0?"-":"",a=Math.abs(n);
  return `${s}${Math.floor(a/60)}:${String(a%60).padStart(2,"0")}`;};
export const initials=(n)=>clean(n).split(" ").filter(Boolean).map(w=>[...w][0]).slice(0,2).join("").toUpperCase();   // audit 11.11 (mod-lib K1) : un émoji en tête de mot reste entier (jamais une demi-paire « � »)
export function normTel(t){let s=String(t||"").replace(/[^0-9]/g,"");if(!s)return"";
  if(s.startsWith("00"))s=s.slice(2);else if(s.startsWith("0"))s="49"+s.slice(1);
  // S064-7 — LE ZERO INTERURBAIN SURVIVAIT A L'INDICATIF. La forme que les
  // cartes de visite ecrivent, « +49 (0)170 1234567 », perd ses parentheses au
  // nettoyage et laisse « 490170… » : un numero qu'aucun reseau ne joint, donc
  // un lien tel:/WhatsApp mort SANS erreur. Un numero national allemand ne
  // commence jamais par zero : ce zero-la est toujours l'interurbain.
  if(/^490/.test(s))s=s.replace(/^490+/,"49");
  return s;}

/** Formate un numéro canonique pour l'écran sans changer sa valeur stockée.
 * Les numéros allemands sont rendus sous la forme `+49 170 123 4567` ; les
 * autres gardent leur préfixe international et sont groupés pour rester
 * lisibles. `normTel` reste l'autorité pour les liens tel:/WhatsApp. */
export function formatTel(t){
  const d=normTel(t);if(!d)return"";
  const gruppen=(rest)=>{const out=[];while(rest.length>4){out.push(rest.slice(0,3));rest=rest.slice(3);}if(rest)out.push(rest);return out.join(" ");};
  if(d.startsWith("49")&&d.length>2){const national=d.slice(2);const vor=national.slice(0,Math.min(3,national.length));const rest=national.slice(vor.length);return `+49 ${vor}${rest?" "+gruppen(rest):""}`;}
  const land=landesVorwahl(d);const rest=d.slice(land.length);
  return `+${land}${rest?" "+gruppen(rest):""}`;
}

// S064-8 — L'INDICATIF SE DEVINAIT A LA LONGUEUR. `d.length>10?2:1` donnait
// deux chiffres a tout numero long : un portable americain « +1 212 555 0123 »
// s'affichait « +12 125 550 123 », un indicatif qui n'existe pas. Et la maison
// parle roumain, polonais et turc (40, 48, 90) : elle lit ces numeros-la.
//
// La regle de l'UIT (E.164) se dit en trois lignes et ne devine rien : les
// zones 1 et 7 ont un indicatif d'UN chiffre, la liste des indicatifs a DEUX
// chiffres est close (celle-ci), tout le reste en a trois.
const VORWAHL_2 = new Set([
  "20", "27",
  "30", "31", "32", "33", "34", "36", "39",
  "40", "41", "43", "44", "45", "46", "47", "48", "49",
  "51", "52", "53", "54", "55", "56", "57", "58",
  "60", "61", "62", "63", "64", "65", "66",
  "81", "82", "84", "86",
  "90", "91", "92", "93", "94", "95", "98",
]);
/** L'indicatif pays d'un numero canonique (chiffres seuls, sans « + »). */
export function landesVorwahl(d){
  const s=String(d||"").replace(/[^0-9]/g,"");
  if(!s)return"";
  if(s[0]==="1"||s[0]==="7")return s.slice(0,1);
  if(VORWAHL_2.has(s.slice(0,2)))return s.slice(0,2);
  return s.slice(0,Math.min(3,s.length));
}
// ============================================================
//  TEST 9 · DÉFAUT n°167 — LE LIEN WHATSAPP ÉTAIT CONSTRUIT SUR UN NUMÉRO BRUT.
//
//  wa.me n'accepte QUE le format international sans « + » et sans « 00 » :
//  wa.me/49XXXXXXXXX marche, wa.me/0049XXXXXXXXX non — la page s'ouvre sur
//  une erreur, et l'app dit « Erinnerung gesendet ».
//
//  Mesuré en production le 15.08 : sur les 29 salariés qui ont un numéro,
//  **24 sont enregistrés avec le préfixe 00**. Lu à l'écran, dans « Wer hat
//  nicht bestätigt », le href commençait bien par wa.me/0049… Cinq appelants
//  de waLink, trois passaient la valeur BRUTE, deux la normalisaient — la
//  même fonction avec deux contrats.
//  (Aucun numéro réel ici : le banc « stammdaten » interdit — à raison —
//  qu'un portable de salarié figure dans un fichier livré, fût-ce en
//  commentaire. C'est lui qui a attrapé ma première version.)
//
//  La garde se pose donc là où TOUS passent, et non chez chaque appelant
//  (leçon 21 : quand plusieurs appelants font la même faute, la faute n'est
//  pas chez eux). `normTel` est idempotent : normaliser deux fois ne coûte
//  rien à ceux qui le faisaient déjà.
//
//  12.10.2026 — LE RACCOURCI wa.me CASSAIT LES ÉMOTICÔNES. Proprietaire : « même
//  le texte quand on l'envoie n'a pas d'émoticône ». Mesuré (Edge, numéro
//  factice, texte « 🕒 Test ») : wa.me redirige vers api.whatsapp.com/send et,
//  dans la redirection, tout caractère sur quatre octets (les émoticônes)
//  devient « � » (U+FFFD) ; « — » et « · » survivent. La page directe
//  api.whatsapp.com/send garde « 🕒 ». Le lien y va donc sans détour, avec le
//  même numéro (international, sans « + » ni « 00 ») et le même encodage.
// ============================================================
export function waLink(tel,msg){const d=normTel(tel);const t=encodeURIComponent(msg);
  return d?`https://api.whatsapp.com/send?phone=${d}&text=${t}`:`https://api.whatsapp.com/send?text=${t}`;}
export function slug(s){return gepuffert(SLUG_PUFFER,s,slugRoh);}const SLUG_PUFFER=new Map(),slugRoh=(s)=>clean(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");   // R3.4 perf : le Wochenplan (bedarfsprognose → scheineFuer) le rappelle par personne × fonction × jour ; même résultat, mis en mémoire comme `clean`
export const uid=()=>Math.random().toString(36).slice(2,9);
// 02.09.2026, agents — « Le décompte de la prochaine Schicht compte à rebours
// dans le mauvais sens : "in -30 Min" ». L'entrée négative est produite par la
// maison : woche.js:732 garde une Schicht SIX HEURES après son début et
// App.jsx:9365 passe la durée SIGNÉE. Sans garde, Math.floor d'un négatif
// descend, % garde le signe du dividende, et le mot « in » restait collé
// devant un moins ; pire, 07:30 et 12:30 rendaient EXACTEMENT le même texte.
// Le signe se lit AVANT le calcul, et c'est le mot qui change : ce qui a déjà
// commencé se dit « seit », jamais « in ».
export function fmtCountdown(ms){const vorbei=ms<0,ab=Math.abs(ms);
  const d=Math.floor(ab/864e5),h=Math.floor(ab%864e5/36e5);
  const l=activeLocale().slice(0,2),w={de:{i:"in",s:"seit",d:"Tag",ds:"Tagen",h:"Std",m:"Min"},fr:{i:"dans",s:"depuis",d:"jour",ds:"jours",h:"h",m:"min"},en:{i:"in",s:"since",d:"day",ds:"days",h:"h",m:"min"},tr:{i:"",s:"önce",d:"gün",ds:"gün",h:"sa",m:"dk"},pl:{i:"za",s:"od",d:"dzień",ds:"dni",h:"godz.",m:"min"},ro:{i:"în",s:"de",d:"zi",ds:"zile",h:"h",m:"min"}}[l]||null;
  const m=Math.floor(ab%36e5/6e4);
  const kern=d>=1?`${d} ${d>1?w.ds:w.d}${h>0?` ${h} ${w.h}`:""}`:`${h>=1?`${h} ${w.h} `:""}${m} ${w.m}`;
  // Le turc n'a pas de préposition (i:"") : son marqueur du passé se place APRÈS.
  if(vorbei)return w.i?`${w.s} ${kern}`:`${kern} ${w.s}`;
  return w.i?`${w.i} ${kern}`:kern;}

// ============================================================
//  BUGS-947 · L13 — UN NOMBRE ALLEMAND SE LIT AVEC UN ANALYSEUR,
//  PAS AVEC `+x`. ET IL SE LIT D'UN SEUL ENDROIT.
//
//  Le clavier de la maison écrit « 1.150,50 ». `+"1.150,50"` vaut NaN, et
//  `NaN || 0` vaut 0 : les deux écritures du même loyer — avec et sans
//  séparateur de milliers — entraient toutes les deux comme ZÉRO, et ce
//  zéro était enregistré comme une MESURE.
//
//  LA RÈGLE, et c'est elle qui compte : une absence et un zéro ne disent
//  pas la même chose. Ce qui n'est pas un nombre rend `null`, jamais 0 —
//  à l'appelant de refuser d'écrire.
//
//  POURQUOI ELLE EST ICI, ET PLUS DANS TROIS MODULES. Trois lots de la
//  campagne en ont eu besoin le même jour (S189-4 / S190-2 pour la
//  Statistik, S196-* pour l'Unterkunft, les mengen des Nachträge pour les
//  Projekte) et chacun a écrit sa copie, parce qu'aucun n'avait le droit de
//  toucher `src/lib/**`. Trois copies d'une règle d'ARGENT est exactement
//  la forme qui dérive : il a suffi d'une irrégularité d'écriture — l'euro
//  en glyphe littéral dans l'une, en échappement dans les autres — pour
//  qu'on le remarque. Une seule lecture, 57 points d'appel, n°319.
//
//  LE NOM dit ce que la valeur EST : « la Zahl AUS un texte allemand ».
//  Il ne se choisit pas tout seul : `zahlDe` était le premier jet, or
//  `src/modules/kraftstoff/verbrauchSchaetzung.js` porte déjà un `zahlDe`
//  privé qui fait l'INVERSE (un nombre vers « 12,3 »). Deux fonctions de
//  sens opposé sous le même nom sont un piège MUET — celui qui importe la
//  mauvaise obtient une valeur du mauvais type sans qu'aucun banc ne crie.
//  On cherche donc le nom dans tout le dépôt avant d'exporter. (Même
//  raison, même jour : le `monateZwischen` de `src/lib/lnw.js` — des Date
//  vers « MM/AAAA » — a gardé son nom, et celui de la Statistik s'appelle
//  `monatsSpanne`.)
// ============================================================
/** « 1.150,50 » · « 1150,50 » · « 1 150,50 » · « 1.150 » · « 1150.50 » → nombre.
 *  Tout le reste (vide, texte, deux virgules, « 1.15 ») → `null`, jamais 0.
 *
 *  L'ordre des gestes n'est pas indifférent :
 *   ① un nombre reste lui-même, mais un NaN ou un Infinity rend `null` ;
 *   ② l'espace, l'espace INSÉCABLE et le signe euro tombent — le champ est
 *      souvent recopié depuis un écran qui les affiche — et les trois tirets
 *      unicode (−, –, —) deviennent le moins ASCII ;
 *   ③ LA VIRGULE DÉCIDE : s'il y en a une, les points sont des milliers ;
 *   ④ sinon, des points en groupes de trois sont des milliers (« 1.150 »),
 *      et un point isolé reste une décimale anglaise (« 1150.50 ») ;
 *   ⑤ ce qui ne ressemble toujours pas à un nombre rend `null`. */
export function zahlAusDe(roh) {
  if (roh == null) return null;
  if (typeof roh === "number") return Number.isFinite(roh) ? roh : null;
  let t = String(roh).replace(/[\s\u00a0\u20ac]/g, "").replace(/[\u2212\u2013\u2014]/g, "-");
  if (!t) return null;
  if (t.includes(",") && t.includes(".") && !/^-?\d{1,3}(\.\d{3})+,\d+$/.test(t)) return null; if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");   // audit 11.11 (mod-lib G3) : « 1,234.56 » (anglais) et « 1.2.3,4 » ne sont pas des nombres allemands → null, jamais deviné
  // Que des points, et tous en groupes de trois : des milliers (« 1.150 »).
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");   // audit 11.11 (mod-lib G4) : « 0.500 » reste un demi (un groupe de milliers ne commence pas par 0 — règle de deZahl)
  if (!/^-?\d*\.?\d+$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** R34 (27.10.2026) — « 1 Schicht », « 2 Schichten » : une quantité et son
 *  nom, au singulier pour UN. Les messages et les livres écrivaient
 *  « 1 Schichten », « 1 Tage ». */
export const anzahlText = (n, einzahl, mehrzahl) => `${n} ${Number(n) === 1 ? einzahl : mehrzahl}`;
