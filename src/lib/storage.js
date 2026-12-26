// ---------- Storage (Team via window.storage / Lokal) ----------
// n°339 (22.08) — les trois SEULS attrapeurs du jet de `window.storage`
// vivent dans ce fichier, et tous les trois nommaient « hors ligne » ce qui
// était une session morte. Le fait est désormais LU. La règle de
// reconnaissance vit à côté, sans import, pour rester relisible.
import { outboxIdbAn, outboxSchreiben, outboxDepot, outboxStarten, outboxBereit } from "./outboxIdb.js"; import { rohLeseBuendel } from "./rohLesung.js"; import { platzAn, kopieAblegen, grossLesen, grossFehlt, grossHolen, grossVergessen, platzRaeumen } from "./platzAufGeraet1225.js"; import { wachFrist } from "./wachUhr.js";   // AUD-X-003 (04.11.2026)
import { elementKennung, elementSchluessel, idsEntkollidieren } from "./elementSid.js"; import { istSitzungTot, sitzungTotMelden, sitzungWiederDa } from "./sitzung-tot.js"; import { istSchrumpfRefus, schrumpfRefusMelden, SCHRUMPF_SCHLUESSEL, listenFormen, entfernenNehmen } from "./schrumpfRefus.js"; import { pontFrueh } from "./vernetzung/pontHoerer.js";   // EXT-19 (3.5.2) : sans import retour

// 02.09.2026, agents — UN REFUS QUE LE TEMPS NE GUÉRIRA PAS. Le serveur a
// répondu, il a compris, et il a dit NON : RLS qui refuse l'écriture à ce rôle
// (403 / 42501), contrainte violée, charge trop grosse. Ce n'est ni un tunnel
// (rien n'est revenu) ni une session morte (`sitzung-tot.js` : « ses droits,
// pas sa session »). Un 408/429 reste un « réessaie », donc un tunnel.
export const istVerweigert=(fehler)=>{
  const st=Number(fehler&&fehler.status);
  return (String(fehler&&fehler.code||"")==="42501"||/Keine Berechtigung/i.test(String(fehler&&fehler.message||""))||Number.isFinite(st)&&st>=400&&st<500&&st!==401&&st!==408&&st!==429)&&!istSitzungTot(fehler);  // ABW-REFUS-SANS-STATUT-NOMME-HORS-LIGNE : voir en fin de fichier
};
// Les motifs de file qui ne repartent JAMAIS seuls : ils attendent un geste (`ausstandBestaetigen`).
// 14.10.2026, Proprietaire : « un changement doit s'appliquer en Echtzeit sans demander mon avis » — « sitzung » n'en fait plus partie : la saisie repart seule dès qu'une session est là (sa version lue voyage toujours avec elle : une collision reste retenue).
const HALTEGRUENDE=new Set(["kollision","verweigert","veraltet"]);const BEKANNTE_GRUENDE=new Set(["sitzung","kollision","verweigert","veraltet"]);   /* QCM O3 (G5) : « veraltet » = une saisie hors ligne restee trop longtemps. Regle et frise a la FIN du fichier (le drehbuch cite ce fichier par numero de ligne). */
// ============================================================
//  12.08 · DÉFAUT n°98 — L'APP ENTIÈRE ÉTAIT RETOMBÉE SUR LE localStorage.
//
//  `window.storage` est installé par supabase.js, dans le CORPS du chunk
//  d'entrée. Ce module-ci a été découpé par le bundler dans un chunk SÉPARÉ —
//  donc importé, donc **évalué avant** ce corps (ESM évalue toutes les
//  dépendances avant l'importateur). Répondre à la question « le magasin
//  d'équipe est-il là ? » UNE FOIS, au chargement, c'était donc répondre
//  « non » pour toute la vie de la page.
//
//  Conséquence mesurée en production (bundle `index-CkM0vqUb.js`) : `Modus:
//  Lokal`, 2 entrées dans le localStorage, l'app vide à l'écran pendant que
//  Supabase gardait 71 Mitarbeiter, deux semaines de plan et l'Unterkunft.
//  Chaque saisie partait sur l'appareil et n'existait pour personne d'autre.
//
//  Le commentaire de main.jsx (« supabase.js d'abord ») était une précaution
//  d'ordre de SOURCE ; le découpage en chunks la rend inopérante. On ne fige
//  donc plus la réponse : on la REDEMANDE à chaque appel. Aucun ordre de
//  chargement ne peut plus la fausser.
// ============================================================
export const istTeamModus=()=>typeof window!=="undefined"&&!!window.storage;
/** "team" | "lokal" — à appeler, jamais à capturer dans une constante. */
export const modus=()=>istTeamModus()?"team":"lokal";
export const MEM={};
// 03.09.2026, agents — « apres une collision, la premiere lecture tombee
// ressert la valeur que le serveur a REFUSEE » (banc speicher-warteschlange).
// `MEM[key]` est pose AVANT le reseau, et `sGet` le sert avant le miroir des
// que la lecture tombe : un taux que le serveur avait rejete devenait le taux
// affiche, et celui sur lequel on decide. Ce que le serveur a dit non ne reste
// donc pas en memoire : on remet exactement ce qui y etait avant la tentative.
function memZurueck(key,gabEs,vorher){if(gabEs)MEM[key]=vorher;else delete MEM[key];}
// Mode DÉMO : tout se passe en mémoire — aucune lecture/écriture vers Supabase.
export let DEMO=false;
// 02.09.2026, agents — « ce qui est saisi en mode DEMO ressort d'une lecture
// RÉELLE tombée ». `MEM[key]=val` est posé AVANT le test `if(DEMO)`, et `MEM`
// est PARTAGÉ entre la démo locale et le réel (contrairement à setGlobalDemo,
// qui préfixe `demo:` et isole jusqu'au miroir). Une saisie de démonstration
// restait donc dans `MEM` après `setDemo(false)`, et `sGet` sert `MEM` AVANT le
// miroir dès que le réseau tombe : le chiffre de la démo devenait le chiffre
// sur lequel on décide. Wortlaut 68, cité plus bas : « quand on va enlever le
// mode démo, toutes les données des tests ne doivent pas être considérées ».
// Ce que la démo a écrit s'oublie donc au passage de la bascule, dans les deux
// sens — App.jsx:383 la rend réversible dans la même page.
const DEMO_GESCHRIEBEN=new Set();
export function setDemo(v){
  if(!!v!==!!DEMO){for(const k of DEMO_GESCHRIEBEN)delete MEM[k];DEMO_GESCHRIEBEN.clear();}
  DEMO=v;}
// ============================================================
//  03.09.2026 (14 h) — LE REPLI PARTAGÉ, CAUSE RACINE D'UNE FAMILLE.
//
//  CONSTAT, mesuré par banc (agenten-finition-speicher-repli-nicht-geteilt) :
//  `sGet("a", fb)` et `sGet("b", fb)` — deux clés ABSENTES, un même objet de
//  repli — rendaient LE MÊME OBJET, `fb` lui-même. L'appelant qui mute son
//  résultat (`r.x = 1`, `r.liste.push(…)` — le geste normal quand on croit
//  tenir « son » objet) mutait alors son PROPRE repli, et la lecture
//  suivante partait déjà salie. Deux causes distinctes tombaient dans le
//  même trou : « clé absente » (l.161) et « lecture échouée » (l.169) —
//  d'où la famille de défauts revue au rejeu (buero-foto, où l'objet de
//  repli d'un module se remplissait des photos d'un autre).
//
//  RÉPARATION AU PLUS JUSTE. On copie le REPLI, et lui seul, quand c'est un
//  objet ou un tableau. Jamais une valeur LUE : celle-là vient du magasin,
//  l'appelant est censé en recevoir l'identité (les bancs de MEM et le
//  miroir en dépendent), et la cloner coûterait à chaque lecture. Un repli
//  scalaire (null, "", 0, false — l'immense majorité) traverse tel quel :
//  rien à partager, rien à copier.
//
//  structuredClone d'abord (Date, Map, Set, cycles), JSON en secours pour un
//  environnement qui ne l'a pas ; si les deux échouent (fonction, Symbol,
//  DOM), on rend `fb` — l'ancien comportement, jamais une exception : un
//  magasin ne tombe pas sur un repli exotique.
// ============================================================
export const repliKopie=(fb)=>{
  if(fb==null||typeof fb!=="object")return fb;
  try{if(typeof structuredClone==="function")return structuredClone(fb);}catch{/* non clonable */}
  try{return JSON.parse(JSON.stringify(fb));}catch{return fb;}
};
const withFallback=(value,fb)=>value==null?repliKopie(fb):value;
// P8 OFFLINE : miroir localStorage du DERNIER état lu/écrit (mode team).
// Hors ligne, l'app relit ce miroir au lieu d'afficher du vide. Les binaires
// (file:/foto:) et backups sont exclus (quota localStorage ~5 Mo).
const SPIEGEL_AUS=(k)=>k.startsWith("file:")||k.startsWith("foto:")||k.startsWith("backup:");const CACHE_WARTET_NICHT=(k)=>/^(demo:)?(geo|route|geoadr):/.test(k);   // R3.5 (Prod-Rundgang 3.4 : 45 Wiederholungen unter Sperre) : un cache de géocodage n'entre pas dans la file — refusé ou coupé, il se refait au prochain calcul ; seul ce préfixe, les autres clés inchangées
// ============================================================
//  24.09.2026 — L'ARCHIVE DU JOURNAL NE VIT QUE SUR LE SERVEUR.
//
//  Mesuré sur le staging (Diagnose › System-Health : « Speicher 100 % ») :
//  le miroir local pesait 4,7 Mo à l'ouverture, dont 2,6 Mo pour la SEULE
//  copie de `state:eventlog_archiv` — l'histoire ancienne du Verlauf, que
//  personne ne consulte hors ligne. Le quota localStorage est d'environ
//  5 Mo : au-delà, `spiegel` échoue en silence (« quota plein → tant pis »)
//  et ce sont les clés VIVANTES qui cessent d'être recopiées.
//
//  Liste DISTINCTE de SPIEGEL_AUS, et c'est voulu : SPIEGEL_AUS dit aussi
//  « cette écriture ne peut pas attendre en file » (n°416, un binaire), et
//  sa lecture hors ligne rend le repli. Ici seule la COPIE LOCALE disparaît :
//  la file, la version datée (S50) et le refus restent ceux de toute clé.
//  L'écrivain de l'archive (lib/verlauf.js) ne la touche plus que sur une
//  lecture FRAÎCHE du serveur (`frischGelesen`) : un repli vide ne peut
//  donc jamais être réécrit par-dessus l'archive réelle.
// ============================================================
const SPIEGEL_NUR_SERVER=new Set(["state:eventlog_archiv"]);
// ============================================================
//  08.10.2026 · clause 480 — LES TRANCHES DE JOUR DU JOURNAL SUIVENT LA MÊME
//  RÈGLE QUE L'ARCHIVE DONT ELLES SORTENT.
//
//  L'archive cesse d'être UNE valeur géante et devient une tranche par jour
//  (`state:eventlog_archiv_2026-10-08`, voir `lib/verlauf.js`). La raison de
//  l'en-tête du 24.09 ne change pas d'un iota : c'est la même histoire
//  ancienne, que personne ne consulte hors ligne, et la recopier au miroir
//  rendrait au localStorage les méga-octets qu'on venait de lui retirer —
//  pire qu'avant, puisque les tranches, elles, ne cessent jamais de naître.
//  Une famille se nomme donc par PRÉFIXE, et pas clef par clef : aucune liste
//  à tenir à jour, et une tranche née demain est couverte dès sa naissance.
//
//  `SPIEGEL_NUR_SERVER` reste pour ce qu'il nomme exactement (l'ancienne
//  clef unique, qui existe encore et se lit encore) ; le préfixe s'y ajoute.
// ============================================================
const SPIEGEL_NUR_SERVER_PRAEFIXE=["state:eventlog_archiv_"];
const NUR_SERVER=(k)=>SPIEGEL_NUR_SERVER.has(k)
  ||SPIEGEL_NUR_SERVER_PRAEFIXE.some((p)=>k.startsWith(p));
// La vieille copie part À LA PREMIÈRE LECTURE, de n'importe quelle clé — donc
// au démarrage, puisque toute session lit en ouvrant. La première version
// attendait une lecture de l'ARCHIVE : mesuré au staging juste après la
// bascule du 24.09 (index-C6cFlrZZ), les 2 589 k étaient toujours là — qui
// n'ouvre jamais l'archive ne la relit jamais. Pas au chargement du module :
// storage.js est importé partout, et un effet de bord à l'import touchait le
// localStorage de modules qui n'avaient encore rien demandé (backendFlag).
let altlastenGeprueft=false;
const spiegelAltlastenEntfernen=()=>{if(altlastenGeprueft)return;altlastenGeprueft=true;
  try{if(typeof localStorage!=="undefined"){
    for(const k of SPIEGEL_NUR_SERVER)localStorage.removeItem("spiegel:"+k);
    // 08.10.2026 — et les tranches de jour qu'une version d'avant ce correctif
    // aurait pu recopier. On balaie par préfixe, sur une COPIE des clefs :
    // `localStorage.key(i)` se décale quand on retire pendant la boucle.
    const weg=[];
    for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);
      if(k&&SPIEGEL_NUR_SERVER_PRAEFIXE.some((p)=>k.startsWith("spiegel:"+p)))weg.push(k);}
    for(const k of weg)localStorage.removeItem(k);platzRaeumen();
  }}
  catch{/* pas de disque : rien à nettoyer */}};
const spiegel=(k,json)=>{if(SPIEGEL_AUS(k))return;
  if(NUR_SERVER(k)){try{localStorage.removeItem("spiegel:"+k);}catch{/* pas de miroir */}return;}
  try{if(platzAn()){kopieAblegen(k,json);return;}localStorage.setItem("spiegel:"+k,json);}catch{/* quota plein → tant pis */}};const spiegelGelesen=(k,json)=>{try{if(!SPIEGEL_AUS(k)&&!NUR_SERVER(k)&&(grossLesen(k)??localStorage.getItem("spiegel:"+k))===json)return;}catch{/* pas de disque */}spiegel(k,json);};   // W2 P05 (26.10.2026) : une LECTURE qui rapporte l'octet près ce que le miroir porte déjà ne le réécrit plus (state:dokumente : 6 Mo recopiés à chaque lecture). Jugé sur le CONTENU et non sur la version : une saisie hors ligne posée au miroir sous la même version n'est jamais prise pour la valeur du serveur.
const spiegelLesen=(k,fb)=>{if(SPIEGEL_AUS(k)||NUR_SERVER(k))return repliKopie(fb);
  try{const v=grossLesen(k)??localStorage.getItem("spiegel:"+k);return v!=null?withFallback(JSON.parse(v),fb):repliKopie(fb);}catch{return repliKopie(fb);}};
// ============================================================
//  05.09.2026 · S50 — LA SAISIE COMPOSÉE ENTIÈREMENT HORS LIGNE REPARTAIT
//  SANS GARDE, ET EFFAÇAIT LE TRAVAIL DES AUTRES.
//
//  MESURÉ, banc `agenten-rest-pwa-s50-anfrage-durch-den-tunnel` ② (et avant
//  lui la sonde jetable du correcteur de S50, dont c'est le relevé) : à 5 h,
//  le téléphone lit `state:fuelreq` HORS LIGNE (miroir), la Kraftstoff-Anfrage
//  s'écrit dessus, la file la prend — jusque-là tout est juste. Pendant le
//  tunnel, le Leitstand enregistre une AUTRE demande. Au retour du réseau, le
//  rejeu écrase : la demande du bureau disparaît, sans un mot, sans une ligne.
//
//  LA CAUSE, EN UNE LIGNE. `ausstandMerken` fait voyager la version LUE avec
//  la saisie (03.09, « la file porte la version lue ») — mais une lecture
//  TOMBÉE fait `versionen.delete(key)` (l.197, et c'est juste : la version du
//  serveur est inconnue). `versionen.get(key)` rend alors `undefined`, aucune
//  `erw` n'est posée, et `supabase.js` retombe sur l'`upsert` INCONDITIONNEL
//  (l.242). La garde du 03.09 ne couvrait donc QUE la coupure qui survient
//  après une lecture réussie — jamais le démarrage à froid sans réseau, qui
//  est le cas du chantier (S85 : « 5 Uhr morgens, kein Netz im Tunnel »).
//
//  CE QU'ON SAIT MALGRÉ TOUT, ET QU'ON JETAIT. Le miroir n'est pas tombé du
//  ciel : il vient d'une lecture (ou d'une écriture) qui, elle, a réussi, et
//  qui connaissait sa version. On la garde donc sur le disque, à côté du
//  miroir qu'elle date. La saisie hors ligne repart alors AVEC l'attente de
//  l'état sur lequel elle a été composée : le serveur l'accepte si personne
//  n'a bougé, la REFUSE sinon — et le refus est déjà traité, mot pour mot,
//  par le chemin de la collision (`ausstandGrundSetzen(key,"kollision")`) :
//  la saisie reste en file, visible, et attend un geste. Rien ne se perd,
//  rien n'écrase.
//
//  CE QUE ÇA NE FAIT PAS : `versionen` n'est pas rechargé depuis le disque.
//  Une lecture tombée reste une version INCONNUE pour l'écriture EN LIGNE
//  suivante (n°428 et la garde `nachKollision` ne bougent pas d'un pouce) ;
//  le souvenir ne sert qu'à la FILE, c'est-à-dire à ce qui repart plus tard.
//  Et une clef jamais lue avec succès sur cet appareil n'a rien à opposer :
//  elle repart comme avant, sans `erw`.
// ============================================================
const SPIEGELSTAND=(k)=>"spiegelstand:"+k;
const spiegelStandMerken=(k,erw)=>{
  if(SPIEGEL_AUS(k)||!erw||typeof erw!=="object")return;
  try{localStorage.setItem(SPIEGELSTAND(k),
    JSON.stringify({da:!!erw.da,v:erw.v==null?null:erw.v,am:Date.now()}));}catch{/* quota plein → tant pis */}
};
/** La version que portait le dernier état LU ou ÉCRIT avec succès sur cet
 *  appareil — `null` quand cette clef n'a jamais abouti ici. */
const spiegelStandLesen=(k)=>{
  if(SPIEGEL_AUS(k))return null;
  try{const v=localStorage.getItem(SPIEGELSTAND(k));
    if(v==null)return null;
    const o=JSON.parse(v);
    return o&&typeof o==="object"?{da:!!o.da,v:o.v==null?null:o.v}:null;}
  catch{return null;}
};
// ============================================================
//  DÉMO GLOBALE (Wortlaut 42, Bloc 6.2) : « quand le master la branche,
//  tout ceux qui se connectent sont automatiquement dans une version démo
//  et tout ce qu'ils font ne compte pas ». Mécanique : un préfixe demo:
//  devant chaque clé d'exploitation — les écritures partent dans un monde
//  parallèle EN LIGNE (partagé entre tous), le réel reste intact.
//  Les comptes, invitations et préférences d'interface restent réels.
// ============================================================
let GLOBAL_DEMO=false;
export function setGlobalDemo(v){GLOBAL_DEMO=!!v;}   /* 04.11.2026 · AUD-X-003 (lot perf-transverse) — lib/rohLesung.js : les lectures d'un même instant partent groupées, une clef en vol n'est pas relue ; allumé par main.jsx (`lesenBuendeln(true)`), éteint par défaut */ let lesenGebuendelt=false,ROH_BUENDEL=null; export function lesenBuendeln(an=true){lesenGebuendelt=!!an;if(!an)ROH_BUENDEL=null;} export function leseImFlugVergessen(rohKey){if(ROH_BUENDEL)ROH_BUENDEL.vergessen(typeof rohKey==="string"&&rohKey?echteKey(rohKey):null);} function rohBuendel(){if(!ROH_BUENDEL)ROH_BUENDEL=rohLeseBuendel({einzeln:(k)=>mitLeseFrist((signal)=>window.storage.get(k,true,{signal}),k),viele:(ks)=>mitLeseFrist((signal)=>window.storage.getViele(ks,{signal}),ks[0]+"…"),max:Number(window.storage.VIELE_MAX)||60,geschriebenSeit:(k,t)=>seitherGeschrieben(k,t),vorn:ketteVorn});return ROH_BUENDEL;}
export function istGlobalDemo(){return GLOBAL_DEMO;}
const GLOBAL_DEMO_PREFIX="demo:";
// Bloc 27c (audit 06.08) : `foto:` MANQUAIT — une photo de profil changée
// pendant la démo écrasait la vraie et SURVIVAIT à la sortie du mode démo.
// Or « quand on va enlever le mode démo, toutes les données des tests ne
// doivent pas être considérées » (Wortlaut 68). Même nature que `file:`,
// même isolement.
// 13.10.2026 (M7, fenêtre des 42) : `geo:`/`route:` MANQUAIENT — le même
// trou que `foto:`. lib/geo.js écrit ces clés par sGet/sSet comme tout
// module, sans jamais consulter GLOBAL_DEMO : une estimation de trajet
// calculée EN DÉMO GLOBALE (Kraftstoff-Anfrage → distanceKm) écrivait
// directement le magasin RÉEL. Ni commentaire ni banc ne disait ce partage
// voulu ; aucune autre famille `geo:`/`route:` ne vit ailleurs dans l'app
// (seul producteur : cacheSchluessel, geo.js). Un cache n'a pas besoin
// d'être recopié à l'activation de la démo (il se remplit de nouveau au
// premier calcul manqué) : l'isolement par préfixe suffit, pas de liste
// supplémentaire à tenir dans modules/demo/global.js.
const inDemoWelt=(key)=>GLOBAL_DEMO&&/^(state:|plan:|app:stammdaten$|chat:|file:|foto:|backup:|geo:|route:|projektierung:)/.test(key)
  &&!key.startsWith(GLOBAL_DEMO_PREFIX);
const echteKey=(key)=>inDemoWelt(key)?GLOBAL_DEMO_PREFIX+key:key;

// ---------- Versions lues, pour le compare-and-swap (06.08) ----------
// Ce que CETTE page a lu pour chaque clé : { da, v }. L'écriture le renvoie au
// serveur, qui refuse si la version a bougé — c'est ainsi qu'on détecte qu'un
// AUTRE navigateur est passé entre notre lecture et notre écriture.
const zuletztBekannt=new Map(),versionen=new (class extends Map{delete(k){if(this.parken===k){this.parken=null;const v=super.get(k);if(v&&v.da&&v.v!=null)zuletztBekannt.set(k,v);}else zuletztBekannt.delete(k);return super.delete(k);}})(),memUnsicher=new Set(),memVersion=new Map();   // EXT-19 (3.5.2) memUnsicher : state:dokumente servi depuis MEM hors ligne — la version garée n'est pas celle de cette valeur (EXT-18 ②) · SIM5 conf2 : la derniere version LUE survit a une lecture tombee, a part ; tout AUTRE oubli (versionVergessen, collision) l'oublie aussi ; une version null n'est jamais gardee (base sans colonne version : aucune condition possible) · 3.5.4 (Listen-Wache) memVersion : la version dont la valeur de MEM est issue (écriture aboutie) — servie hors ligne sous une AUTRE version garée, MEM est « unsicher » pour TOUTE clé
const vergessenRelesen=new Map();export function versionVergessen(key,relesen=true){versionen.delete(key);zuletztBekannt.delete(key);leseOhneVersion.delete(key);try{localStorage.removeItem(SPIEGELSTAND(key));}catch{/* disque privé : rien à retirer */}if(relesen===false)return;const lauf=(vergessenRelesen.get(key)||Promise.resolve()).then(()=>sGet(key,null)).catch(()=>{}).then(()=>{if(vergessenRelesen.get(key)===lauf)vergessenRelesen.delete(key);});vergessenRelesen.set(key,lauf);}   // P091-2 (11.11.2026) : l'oubli vaut AUSSI pour la version datée du miroir (`spiegelstand:`), sinon le dépôt pré-réseau (schreibungVormerken, sSet) la reprenait, périmée, et la saisie se garait au retour sur MA propre écriture (« Jemand anderes hat inzwischen gespeichert ») ; puis la version du serveur est RELUE en fond, valeur et version ensemble (EXT-19), une relecture à la fois par clé (`relesen:false` : l'oubli seul, pour un banc qui tient lui-même le réseau) — banc src/__tests__/parcours-091-1111/plan-vorab-falsche-kollision.test.js · H2-bis : le geste EXPLICITE « repars sans attente » l'emporte sur le repli de H2 · 492 (version du miroir après une lecture tombée). Appelant de production : planung.js kvVomServerMerken (D9, le serveur a écrit la copie plan:week:<tag> lui-même) — banc src/__tests__/h2bis/h2bis-7-version-vergessen-d9.test.js
/**
 *  01.10.2026 · concept LN digital §6.3 — LA RÉVISION QU'UNE PAGE A LUE.
 *
 *  « Une collision de version affiche le changement et exige une nouvelle
 *  lecture avant un nouveau geste. » Le compteur existe DÉJÀ : c'est celui du
 *  compare-and-swap du n°428, tenu ici à chaque lecture et à chaque écriture.
 *  Il lui manquait seulement de pouvoir se LIRE : un appelant qui veut dire
 *  « je travaille sur ce que j'ai lu » aurait dû inventer un second compteur,
 *  et deux compteurs finissent par se contredire.
 *
 *  Rend `{ da, v }` tel que le magasin l'a posé, ou `null` quand cette page n'a
 *  pas de lecture fraîche de cette clé — et `null` n'est PAS la version 0 : il
 *  dit « je ne sais pas », et personne ne doit le lire comme « tout neuf ».
 */
export function gelesenVersion(rohKey){
  const k=echteKey(rohKey);werteKontoAngleichen();
  const r=versionen.get(k);
  return r?{da:!!r.da,v:r.v==null?null:r.v}:null;
}
/** 24.09.2026 — la dernière lecture (ou écriture) de cette clé a-t-elle
 *  abouti AU SERVEUR ? Faux après une lecture tombée hors ligne : `sGet` a
 *  alors rendu le miroir ou le repli, et oublié la version. Un écrivain qui
 *  AJOUTE à ce qu'il a lu (l'archive du journal) s'en sert pour ne jamais
 *  réécrire un repli par-dessus la valeur réelle. Hors mode équipe, et en
 *  démo, la mémoire locale fait foi : vrai. */
export function frischGelesen(rohKey){
  if(DEMO||!istTeamModus())return true;
  werteKontoAngleichen();return versionen.has(echteKey(rohKey));
}
export const istKollision=(e)=>!!(e&&e.kollision);
// ============================================================
//  29.08 · DEFAUT n°428 — APRES UN REFUS, LA PAGE PERIMEE REECRIVAIT SANS
//  CONDITION, ET EFFACAIT EN SILENCE CE QUE L'AUTRE AVAIT ENREGISTRE.
//
//  MESURE EN PRODUCTION, deux fois, roles inverses (29.08, Stundenlöhne,
//  deux onglets d'une meme session) : l'onglet perdant recoit son refus et
//  ses deux toasts — c'est juste. Mais son ecran reste PERIME (il affiche
//  encore la valeur d'AVANT pour le Mitarbeiter que l'autre vient de
//  regler), et le toast invite precisement a REFAIRE le geste. Ce second
//  geste, lui, passait : la collision avait fait `versionen.delete(key)`,
//  donc `kannCas` etait faux (supabase.js) et l'ecriture retombait sur
//  l'`upsert` INCONDITIONNEL. Relevé : le taux 19 que le serveur avait
//  accepte de l'autre onglet est revenu a 18, sans un toast d'aucun cote.
//
//  LA REGLE N'EST PAS NEUVE — elle est ecrite plus bas, au-dessus de
//  `mitWiederholung` : « il faut refaire la LECTURE aussi : rejouer la
//  seule ecriture reappliquerait l'etat perime, c'est-a-dire le bug qu'on
//  pretend corriger. » Les repositories la respectent (leur mutation relit
//  dans la file) ; le chemin des Stammdaten, lui, ne rejoue rien du tout
//  (App.jsx : « Ces setters-ci ne se rejouent PAS ») — personne ne refaisait
//  donc la lecture, et la seconde ecriture partait perimee ET sans garde.
//
//  ON NE DEVINE PAS A LA PLACE DES GENS : tant que cette page n'a pas RELU
//  la cle, sa reecriture est refusee comme la premiere, avec le meme fait
//  (`kollision`) — l'appelant a deja son message, et l'ecran ne ment pas
//  davantage qu'avant. La garde se leve d'elle-meme a la premiere lecture
//  fraiche (temps reel, filet des 15 s, ou reprise de la file) : ce n'est
//  pas un cul-de-sac, c'est une attente d'une seconde.
//
//  CE QUE CETTE GARDE NE COUVRE PAS, et il faut le savoir en la lisant :
//  une LECTURE tombee (hors ligne, session morte) oublie aussi la version
//  — `sGet` l'ecrit trois lignes plus bas. La suite y est deja tranchee
//  autrement : la saisie part dans la file d'attente et repart au retour du
//  reseau. Ce banc-la n'a pas ete joue ; ce commentaire ne promet donc rien
//  sur lui.
// ============================================================
const nachKollision=new Set(),leseOhneVersion=new Set();   // H2 · storage.js:492 (06.11.2026) : clés dont la DERNIÈRE lecture de cet onglet est tombée (hors session morte) — la valeur servie (miroir, MEM, repli) n'a pas de version lue ; levée par la lecture réussie suivante
// §14.3 (Konzept Optimierung 08.08) : « conflit → Daten wurden
// zwischenzeitlich geändert. Bitte prüfen Sie die neue Version. »
// Ce message n'arrive QU'APRÈS les dix reprises : dans la vie normale, la
// mutation est rejouée sur l'état frais et l'utilisateur ne voit rien. Il
// ne se lit donc que quand la reprise a vraiment renoncé — et alors une
// erreur technique ne dirait rien à personne.
export const KOLLISION_MELDUNG =
  "Daten wurden zwischenzeitlich geändert. Bitte prüfen Sie die neue Version.";
/** Le message à montrer pour une erreur d'écriture : humain si c'est une
 *  collision, l'erreur d'origine sinon (on ne masque pas les vrais bugs). */
export const schreibFehlerText=(e)=>istKollision(e)
  ? KOLLISION_MELDUNG : (e && e.message) || "Speichern fehlgeschlagen";

// ============================================================
//  05.09.2026 (soir) · S10 — LA SAISIE QUI ATTEND SON TOUR N'EST PAS UNE
//  SAISIE QUI N'EXISTE PAS.
//
//  La file P8 promet trois choses : survivre au tunnel, au rechargement et à
//  la fermeture. Elle tenait la première ; les deux autres s'arrêtaient au
//  disque — la valeur était bien là, mais `sGet` ne la regardait jamais, et
//  une lecture réussie servait l'état d'AVANT. Au retour de page, la cellule
//  redevenait vide sous les yeux de celui qui venait de la remplir, puis se
//  remplissait toute seule quelques secondes plus tard, au rejeu.
//
//  TROIS BORNES, et chacune protège quelqu'un :
//   · une entrée RETENUE (session morte, collision, refus — `HALTEGRUENDE`)
//     n'est PAS servie : elle attend un geste humain, et ce geste se prend
//     devant l'état RÉEL du serveur, pas devant sa propre saisie (n°404) ;
//   · une entrée signée d'un AUTRE compte n'est jamais servie à celui-ci
//     (R24/A10⑧ — le téléphone qui passe de main en main) ;
//   · un contenu illisible ne remplace rien : le doute ne sert jamais.
// ============================================================
/** La valeur encore en file pour cette clé, ou `null`. */
function ausstandWert(key){
  const e=ausstandLesen()[key];
  if(!e||typeof e.json!=="string")return null;
  if(HALTEGRUENDE.has(e.grund))return null;
  if(e.konto){const jetzt=kontoJetzt();if(jetzt&&e.konto!==jetzt)return null;}
  return e.json;
}function wartendBasisVerloren(key,stand){teilUmfangPruefen(key,true);/* H2-ter · 4 : une part composée avant un changement de droits est GARÉE, sGet sert le serveur */if(!stand)return false;const e=ausstandLesen()[key];if(!e||ausstandWert(key)==null||e.grund==="bestaetigt")return false;const erw=e.erw&&typeof e.erw==="object"?e.erw:null;if(erw?(!!erw.da===!!stand.da&&(erw.v==null?null:erw.v)===(stand.v==null?null:stand.v)):!stand.da)return false;if(!H2_SCHON_ZURUECKGEHALTEN.has(e.grund))ausstandGrundSetzen(key,"kollision");nachKollision.add(key);return true;}   // H2 · storage.js:484 (06.11.2026) : la saisie servie depuis la file a été composée sur `erw` ; la lecture rapporte une AUTRE version (ou la ligne existe et aucune base n'est notée) → elle est GARÉE (« kollision », conservée, visible) et la version lue n'est PAS posée : le geste suivant ne passe pas le CAS par-dessus l'autre (garde n°428, il est gardé avec elle). Confirmée (« bestaetigt ») : la personne a tranché, inchangé · H2 · supabase.js:353 (06.11.2026) : une saisie composée sur une PART (notée au dépôt, `teil`, inconnue = part) ne s'écrit jamais comme valeur ENTIÈRE quand la clé n'est plus lue en part (droits accordés, rechargement) — GARÉE « teil_umfang » : conservée, visible, jamais servie ni rejouée seule ; ausstandVerwerfen la met au Papierkorb

// ============================================================
//  28.09 · DÉFAUT n°460 ② — UNE LECTURE PARTIE AVANT NOTRE ÉCRITURE
//  RAJEUNISSAIT LA VERSION D'HIER, ET L'ÉCRITURE SUIVANTE ÉTAIT REFUSÉE.
//
//  Le cycle temps réel relit une vingtaine de clés à chaque écho, et le filet
//  les relit toutes les deux minutes. Une de ces lectures part AVANT que la
//  personne enregistre et revient APRÈS : elle porte la version d'avant.
//  `sGet` la posait sans condition dans `versionen` — et le geste suivant
//  partait avec un numéro que le serveur avait déjà dépassé. Le serveur
//  refusait, et l'écran annonçait « Ein anderes Gerät war schneller » alors
//  qu'aucun autre appareil n'existait : l'autre appareil, c'était nous.
//
//  Le n°283 avait posé exactement cette garde pour la VALEUR
//  (`antwortAnwenden`) ; la VERSION était restée dehors.
//
//  LA RÈGLE, et elle tient en une phrase : UNE LECTURE NE FAIT JAMAIS
//  REDESCENDRE CE QUE L'ON SAIT. Un numéro plus HAUT vient forcément d'un
//  autre écrivain — on le prend, c'est l'information même que le
//  compare-and-swap attend. Un numéro plus BAS ne peut être que l'écho d'un
//  état que nous avons nous-mêmes dépassé, et il n'apprend rien à personne.
//
//  CE QUE ÇA NE COUVRE PAS, et il faut le savoir : une ligne EFFACÉE puis
//  recréée au serveur repart à la version 1. Cette lecture-là est acceptée
//  (`da` retombe), parce que la disparition d'une ligne est un fait, pas un
//  écho — et le chemin d'insertion reprend la main à l'écriture suivante.
// ============================================================
/** La version à retenir après une lecture, et si elle apprend quelque chose.
 *  `losAm` : l'instant où la lecture est PARTIE (n°283, même doctrine). */
const GESENDET_AM=new Map();function seitherGesendet(key,losZ){const t=GESENDET_AM.get(key);return t!=null&&losZ!=null&&losZ<t;}function versionAusLesung(key,r,losAm,losZ){   // A5 24.12 : une saisie en file vient de partir (panne finie) ; une lecture commencée AVANT porte l'état d'avant — « Krank gemeldet » disparaissait 13 s de Heute
  const neu={da:!!r,v:r&&r.version!=null?r.version:null};
  const alt=versionen.get(key);
  if(zeileVeraltet(key,losZ))return{stand:alt||null,frisch:false};   // K1-UMZUG-U1 v2c ④ (K2) : partie AVANT notre ligne écrite — elle ne rend rien frais (n°460 ②), sa version n'est pas prise
  if(!alt)return seitherGesendet(key,losZ)?{stand:null,frisch:false}:{stand:neu,frisch:true};            // rien de connu : la lecture fait foi — sauf partie avant notre envoi réussi (A5 24.12)
  if(!neu.da)return seitherGesendet(key,losZ)?{stand:alt,frisch:false}:{stand:neu,frisch:true};         // la ligne a disparu : c'est un fait — sauf si nous venons de la créer (A5 24.12)
  // Sans numéro des deux côtés, rien à comparer : on s'en remet à la garde du
  // n°283 — notre propre saisie est-elle partie pendant l'aller-retour ?
  if(alt.v==null||neu.v==null)
    return seitherGeschrieben(key,losAm)||seitherGesendet(key,losZ)?{stand:alt,frisch:false}:{stand:neu,frisch:true};
  if(neu.v<alt.v)return{stand:alt,frisch:false};    // plus vieux que ce qu'on tient : écho
  return{stand:neu,frisch:true};
}

// ============================================================
//  29.10.2026 · EGRESS-WEITERE — LIRE SEULEMENT CE QUI A CHANGÉ.
//
//  Rapport EGRESS (#43) : `state:fuhrpark` (66 080 lectures en 7 jours),
//  `state:fuelreq`, `state:koordination`, `state:conf`, `state:verwaltung`
//  (196 kB) se relisaient EN ENTIER à chaque passe, inchangés. Pour ces
//  clefs, `sGet` garde la dernière valeur lue avec sa version et son heure
//  (`updated_at`) ; la lecture suivante demande d'abord la tête (`sKopf`,
//  quelques octets) et rend la valeur gardée si version ET heure sont les
//  mêmes, et si la version connue pour l'écriture (CAS) est encore celle-là.
//  L'heure compte : l'upsert inconditionnel change la valeur sans la version.
//  Tête inconnue (`null` : démo, hôte sans `kopf`, saisie en file, lecture
//  tombée), heure absente, quoi que ce soit de différent : lecture pleine,
//  comme avant. Rien n'est gardé sur disque.
//  EGRESS-NOTIF-2 (29.10.2026, #43 6501224852) : `state:notifv2` (50 717
//  lectures en 7 jours) et `state:conf2` (42 162) rejoignent la liste, et la
//  lecture GROUPÉE (`sGetViele` : démarrage, filet `leseBuendel`) applique la
//  même règle — elle relisait ces valeurs en entier à chaque passe.
// ============================================================
const VERSIONS_GEPRUEFT=new Set(["state:fuhrpark","state:fuelreq","state:koordination","state:conf","state:verwaltung","state:notifv2","state:conf2","state:dokumente","state:material","app:stammdaten","state:personalakte","state:lohnsaetze"]);   // EGRESS-NOTIF-2 : notifv2 (299 kB), conf2 (120 kB) — et `sGetViele` suit la même règle (plus bas) · K3-FIX-W1C-VERSIONEN (30.10.2026, Audit « Muster A ») : + dokumente (4,4–11,9 Mo, relu à chaque signature), material, stammdaten, personalakte — `dokument_setzen` et `dokumente_entfernen` montent version et heure
const geprueftWerte=new Map();
// LOT H (03.11.2026) — LA CLÉ ABSENTE NE SE RELIT PAS À CHAQUE PASSE. Prod : 26 % des GET app_state visaient une clé qui
// n'existe pas (368/1 396). Une clé lue ABSENTE (lecture fraîche, ligne inexistante) est rendue absente sans aller-retour
// seulement si TOUT tient : même compte, moins de ABWESEND_MS depuis le départ de cette lecture, la version connue est
// TOUJOURS celle de la lecture (aucune écriture d'ici, aucune collision, aucun oubli depuis), rien en file ni en vol, et
// l'hôte atteste (`window.storage.abwesendStillSeit`) que son canal temps réel est vivant depuis AVANT la lecture sans
// aucun signal de la clé depuis — un autre qui la crée pose un signal (app_state_signal, même garde de lecture que la
// valeur) : la lecture suivante repart au serveur. Hôte sans attestation (démo, poste seul, doublure, canal fermé) :
// chaque lecture part, comme avant. Ni disque, ni miroir : la mémoire de l'onglet seulement.
const ABWESEND_MS=120000,abwesend=new Map();
function abwesendMerken(key,stand,frisch,ab){if(stand&&stand.da===false)leerMelden(key);if(frisch&&stand&&stand.da===false&&Number.isFinite(ab))abwesend.set(key,{stand,ab,konto:kontoJetzt()});else abwesend.delete(key);}
function abwesendGilt(key){const a=abwesend.get(key);if(!a)return false;let ok;
  try{const s=typeof window!=="undefined"?window.storage:null;
    ok=Date.now()-a.ab<=ABWESEND_MS&&a.konto===kontoJetzt()&&versionen.get(key)===a.stand&&ausstandWert(key)==null&&!ausstandHat(key)&&!nachKollision.has(key)&&!memUnsicher.has(key)
      &&!!s&&typeof s.abwesendStillSeit==="function"&&s.abwesendStillSeit(key,a.ab)===true;}catch{ok=false;}
  if(!ok)abwesend.delete(key);return ok;}
/** MA-1 24.12 : « Erneut laden » fragt den Server wirklich — was leer ankam (abgelehnt oder gestört : 200, ohne Zeile), gilt nicht zwei Minuten als « gibt es nicht ». */export function abwesendVergessen(praefix){for(const k of [...abwesend.keys()])if(k.startsWith(praefix))abwesend.delete(k);}export function _abwesendFuerBank(){return{ABWESEND_MS,n:abwesend.size,hat:(k)=>abwesend.has(k)};}
function versionWertMerken(key,r,stand,ab){
  if(!VERSIONS_GEPRUEFT.has(key))return;   // PERF-0311 ② (03.11) : + `ab` (départ de la lecture) et le compte — la copie sert sans aller-retour tant que la Echtzeit n'a rien dit de la clé (gleicheVersion) ; sans `am` (part du MA, porte des tables) elle ne sert QUE par ce chemin
  if(r&&typeof r.value==="string"&&stand&&stand.da&&stand.v!=null&&stand.v===r.version)geprueftWerte.set(key,{v:stand.v,am:r.am||null,raw:r.value,ab:Number.isFinite(ab)?ab:0,konto:kontoJetzt(),nurFrisch:!r.am});else geprueftWerte.delete(key);}
async function gleicheVersion(key){
  const g=geprueftWerte.get(key);if(!g)return undefined;
  const vorher=versionen.get(key);if(!vorher||vorher.v!==g.v){geprueftWerte.delete(key);return undefined;}if(echtzeitStill(key,g)){try{return JSON.parse(g.raw);}catch{geprueftWerte.delete(key);return undefined;}}if(g.nurFrisch||!g.am){geprueftWerte.delete(key);return undefined;}const kopfAb=Date.now();const k=await sKopf(key);if(k&&k.da&&k.v===g.v&&k.am===g.am)g.ab=kopfAb;   // PERF-0311 ② : la Echtzeit muette depuis la dernière confirmation (≤ FRISCH_MS) → la copie, sans tête ; la tête confirmée repousse la confirmation   // W1-c : eigene Schreibung (Version schon anders) → kein Kopf-Rundweg, gleich die volle Lesung
  const bekannt=versionen.get(key);
  if(!k||!k.da||k.v==null||k.v!==g.v||k.am!==g.am||!bekannt||bekannt.v!==g.v){geprueftWerte.delete(key);return undefined;}
  try{return JSON.parse(g.raw);}catch{geprueftWerte.delete(key);return undefined;}}
// L'autre moitié, pour `state:verwaltung` seulement (rapport EGRESS : sa
// version changeait à chaque écriture de document) : une écriture qui rend
// EXACTEMENT la valeur lue, sur la version lue, sans rien en file ni en vol
// (`ausstandHat`), sans collision ni retrait annoncé, ne part pas — elle ne
// changerait rien au serveur, sauf la version, qui ferait relire les autres.
function gleichGeschrieben(key,json,ent,teil){
  if(key!=="state:verwaltung"||ent||(teil&&teil.dok))return false;
  const g=geprueftWerte.get(key);const bekannt=versionen.get(key);
  return !!(g&&g.raw===json&&bekannt&&bekannt.v===g.v&&!ausstandHat(key)&&!nachKollision.has(key)&&!memUnsicher.has(key));}
const ohneNetzJetzt=()=>(typeof navigator!=="undefined"&&navigator.onLine===false)||netzTotJetzt();   /* PR-off-l-03 suite (12.11) : réseau mort, onLine vrai — src/data/netzTot.js, interrupteur AUS */   /* revue 11.11 (P020-F5) : hors ligne, la lecture ne part pas — le catch sert le miroir, comme après un « Failed to fetch » */export async function sGet(rohKey,fb,aus,intern){const key=echteKey(rohKey);spiegelAltlastenEntfernen();werteKontoAngleichen();const gen=kontoGen;
  if(DEMO)return withFallback(MEM[key],fb);
  if(istTeamModus()){const fremdImGeste=intern?intern.fremd:gesteFremd(key);   // PR-dispo-c-08 (11.11) : un geste `sSeriell` est ouvert sur la clé et sa lecture est déjà partie — CETTE lecture (relecture d'écran) ne touche pas sa version
    if(VERSIONS_GEPRUEFT.has(key)&&!ohneNetzJetzt()){const g=await gleicheVersion(key);if(g!==undefined)return zeileHerkunft(key,withFallback(g,fb));}   // EGRESS-WEITERE (29.10.2026) : version inchangée → la valeur gardée, pas de lecture pleine
    if(abwesendGilt(key))return repliKopie(fb);   // LOT H : absente, attestée par la Echtzeit — aucun aller-retour
    const losAm=Date.now(),losZ=zeileUhr();   // n°460 ② — l'instant où CETTE lecture est partie (losZ : le même en ordre strict, pour la porte de la ligne)
    try{if(ohneNetzJetzt())throw new TypeError("Failed to fetch (offline)");const r=await (lesenGebuendelt&&typeof window.storage.getViele==="function"?mitLeseFrist(()=>rohBuendel().lies(key),key):mitLeseFrist((signal)=>window.storage.get(key,true,{signal}),key));if(gen!==kontoGen||kontoJetzt()!==werteKonto)return sGet(rohKey,fb,aus,{fremd:fremdImGeste,nochmal:!!(intern&&intern.nochmal)});   // ABW-PERSISTANCE (25.10) : une lecture qui ne répond JAMAIS garait toute la clef — la borne est en fin de fichier
      sitzungWiederDa();leseFehlerFrei(key);leseOhneVersion.delete(key);       // la lecture est passée : la session est vivante (G6 : le Lesefehler aussi)
      const {stand,frisch}=versionAusLesung(key,r,losAm,losZ);if(!frisch&&!(intern&&intern.nochmal)&&(!zeilenTuerZu(key)||seitherGesendet(key,losZ)))return sGet(rohKey,fb,aus,{fremd:fremdImGeste,nochmal:true});   // R24-09 (M1.r24, BLOQUANT) : partie avant notre écriture, revenue après — sa VALEUR est d'avant, la version gardée d'après : on relit UNE fois (la valeur d'avant ne sert ni au geste ni au miroir) — hors clés à porte de ligne : là, la lecture d'avant notre ligne est le contrat K2 (umzug/kern-schreib-zeile-pglite (y)/(k2))
      if(frisch)fichenNachziehen(key,r,stand);const basisWeg=wartendBasisVerloren(key,stand);if(fremdImGeste){if(!basisWeg&&stand)fremdImGeste.park=stand;}else if(basisWeg)versionen.delete(key);else if(stand)versionen.set(key,stand);memUnsicher.delete(key);   // EXT-19 : valeur et version viennent ensemble du serveur
      if(stand&&!basisWeg)spiegelStandMerken(key,stand);   // S50 : le miroir est daté
      // n°428 : l'état est frais, l'écriture rouvre. n°460 ② : une réponse
      // que l'on vient d'écarter comme périmée ne déclare RIEN de frais —
      // elle porte l'état d'avant notre propre écriture.
      if(frisch&&!basisWeg)nachKollision.delete(key);
      // 05.09.2026 (soir) · S10 — CE QUI ATTEND ENCORE DE PARTIR EST CE QUE
      // LA PERSONNE DOIT REVOIR. Sans cette ligne, la moitié de la promesse
      // P8 restait due : la frappe n'était plus PERDUE (elle est en file), et
      // pourtant l'écran la faisait disparaître au rechargement — le serveur
      // porte encore l'état d'AVANT, et il le sert avec l'aplomb du frais.
      // Le rejeu la remettrait quelques secondes plus tard ; entre les deux,
      // on aurait montré à quelqu'un que sa saisie n'existe pas.
      const wartend=basisWeg?ausstandLesen()[key].json:ausstandWert(key);
      if(wartend!=null)return zeileHerkunft(key,withFallback(JSON.parse(wartend),fb),null,null,true);
      if(r&&r.value!=null){abwesend.delete(key);leerWeg(key);spiegelGelesen(key,r.value);versionWertMerken(key,r,stand,losAm);if(frisch){zeileGelesen(key,r.value,losZ);zeileBeobachtet(key,r.value,false);}zeileTextV(key,r.value,r.version);return zeileHerkunft(key,withFallback(JSON.parse(r.value),fb),r.value,losZ);}
      geprueftWerte.delete(key);abwesendMerken(key,stand,frisch,losAm);return repliKopie(fb);   // 03.09 (14 h) : « clé absente » — un repli par appelant · LOT H : retenue absente (abwesendGilt)
    }catch(e){if(grossFehlt(key))await grossHolen(key); // hors ligne / réseau : dernier état connu (25.12 : une grande copie se cherche en IndexedDB)
      // n°339 — SAUF quand ce n'est pas le réseau. Un 401 arrivait ici et
      // repartait sans avoir été lu : l'app servait alors son MIROIR périmé
      // avec l'aplomb d'une donnée fraîche, et la personne décidait dessus.
      if(istSitzungTot(e)){sitzungTotMelden();if(aus&&typeof aus==="object")aus.gefallen="sitzung";}else{leseFehlerMelden(key,e,kopieDa(key));leseOhneVersion.add(key);if(aus&&typeof aus==="object")aus.gefallen="netz";}   // F27 (11.11.2026) : la chute se dit AUSSI à l'appelant qui la demande (`sGetStand`) · G6 (30.10) : la lecture tombée se DIT (lib/leseFehler.js), l'écran ne montre plus « rien » · H2 · 492 : et elle est notée sans version (un seul `istSitzungTot` par attrapeur, n339 ⑲)
      if(!fremdImGeste)versionen.parken=key;if(!fremdImGeste)versionen.delete(key);   // version inconnue → pas de CAS au prochain write · PR-dispo-c-08 : la chute d'une relecture d'écran n'efface pas la version du geste en cours
      // S085-5 — LE REPLI HORS LIGNE RENDAIT LE MAGASIN LUI-MEME. Tous les
      // autres chemins de `sGet` rendent une valeur FRAICHE (`JSON.parse`,
      // `repliKopie`) ; celui-ci rendait `MEM[key]` par reference. Un appelant
      // qui modifie ce qu'il a lu — et la maison le fait, `{...m, audit: []}`
      // mis a part — changeait le magasin en memoire sans jamais ecrire, donc
      // sans version, sans file d'attente et sans trace. Et il ne passait pas
      // non plus par `withFallback`.
      if(MEM[key]!=null){if(SCHRUMPF_SCHLUESSEL.test(key)||(zuletztBekannt.has(key)&&memVersion.get(key)!==zuletztBekannt.get(key).v))memUnsicher.add(key);return zeileHerkunft(key,withFallback(repliKopie(MEM[key]),fb));}   // EXT-19 (3.5.2) : la liste de l'onglet n'est pas celle de la version garée
      {const w=ausstandWert(key);if(w!=null){try{return zeileHerkunft(key,withFallback(JSON.parse(w),fb),null,null,true);}catch{/* illisible : le miroir */}}}return zeileHerkunft(key,spiegelLesen(key,fb));}}   // R24-10 (M1.r24) : rouverte sans réseau, la saisie qui attend en file passe devant le miroir (S10), comme en ligne
  try{const v=localStorage.getItem(key);return v!=null?withFallback(JSON.parse(v),fb):repliKopie(fb);}catch{return MEM[key]??repliKopie(fb);}}
/** F27 (11.11.2026, revue 09) — LA LECTURE QUI DIT SI ELLE EST TOMBÉE. `sGet` rend le repli quand la lecture tombe
 *  (hors ligne, réseau, session morte) : pour une clé sans miroir (`file:<id>`), c'est `null`, et l'appelant ne
 *  distingue pas « absent » de « injoignable ». Ici : `{ wert, gefallen }` — `wert` est exactement ce que `sGet`
 *  rend ; `gefallen` vaut `null` (lue au serveur, ou démo / poste seul), `"netz"` (lecture tombée : `wert` est le
 *  miroir ou le repli) ou `"sitzung"` (session morte). Banc : src/__tests__/l-storage-1111/f27-sget-stand-sagt-gefallen.test.js */
export async function sGetStand(rohKey,fb){const aus={gefallen:null};const wert=await sGet(rohKey,fb,aus);return{wert,gefallen:aus.gefallen};}/** MA-1 24.12 : l'heure du dernier échange réussi (lu ou écrit) de cette clé sur cet appareil, en ms ; `null` si inconnue. */export function kopieVom(rohKey){const key=echteKey(rohKey);if(SPIEGEL_AUS(key))return null;try{const o=JSON.parse(localStorage.getItem(SPIEGELSTAND(key))||"null");return o&&Number.isFinite(o.am)?o.am:null;}catch{return null;}}function kopieDa(key){try{return MEM[key]!=null||ausstandWert(key)!=null||spiegelLesen(key,undefined)!=null;}catch{return false;}}   // MA-1 24.12 : la lecture tombée dit s'il reste une copie sur l'appareil (sans copie, l'écran ne montre que le repli)
// ============================================================
//  26.10.2026 · PERF WP3 — LIRE PLUSIEURS CLEFS NOMMÉES D'UN COUP.
//
//  Mesuré au repos (staging, Admin) : 126 lectures `foto:<id>`, une par
//  avatar, la plupart vides. `sGetViele` les rend en UN aller-retour quand le
//  magasin sait le faire (`window.storage.getViele`), avec, clef par clef,
//  EXACTEMENT ce que `sGet` aurait posé : la version lue (compare-and-swap),
//  le miroir daté, la saisie en file qui passe devant le serveur. Sans cette
//  porte (démo, poste seul, doublure de banc) ou si la lecture groupée tombe,
//  chaque clef repart par `sGet` — même repli, mêmes gardes qu'avant.
//  Rend `{ [rohKey]: valeur }`.
// ============================================================
export const EINZELN_PARALLEL=6;export async function sGetViele(rohKeys,fb){
  const roh=[...new Set((Array.isArray(rohKeys)?rohKeys:[]).filter(k=>typeof k==="string"&&k))];
  const aus={};
  const einzeln=async(liste)=>{const q=[...liste];const lauf=async()=>{while(q.length){const k=q.shift();aus[k]=await sGet(k,fb);}};await Promise.all(Array.from({length:Math.min(typeof window!=="undefined"&&window.storage&&window.storage.sammelt===true?q.length:EINZELN_PARALLEL,q.length)},lauf));return aus;};   // HOTFIX 25.12 : sammelt der Speicher unten (data/leseSammler.js), starten alle zusammen und reisen in einer Anfrage · AUDIT-FONCTIONS 09.11 (Lesefehler chat:* ≈60, Administrator au téléphone) : un lot tombé repart en FILE de EINZELN_PARALLEL, plus en 60 lectures d'un coup
  if(!roh.length)return aus;werteKontoAngleichen();const gen=kontoGen;
  if(DEMO||!istTeamModus()||typeof window.storage.getViele!=="function"||ohneNetzJetzt())return einzeln(roh);   // revue 11.11 (P020-F5) : hors ligne, chaque clef sert son miroir tout de suite (sGet), sans attendre les réessais du réseau
  spiegelAltlastenEntfernen();
  // EGRESS-NOTIF-2 (29.10.2026) : une clef de VERSIONS_GEPRUEFT déjà gardée demande sa tête (`gleicheVersion`, comme `sGet`)
  // PENDANT que le reste part groupé ; version et heure inchangées → la valeur gardée ; sinon elle repart, groupée, avec les autres.
  const offen=[];for(const k of roh){if(abwesendGilt(echteKey(k)))aus[k]=repliKopie(fb);else offen.push(k);}   // LOT H : les absentes attestées ne repartent pas
  const gardees=offen.filter(k=>geprueftWerte.has(echteKey(k)));
  const proben=Promise.all(gardees.map(async k=>[k,await gleicheVersion(echteKey(k))]));
  await gruppenLesen(offen.filter(k=>!gardees.includes(k)));
  const nochmal=[];for(const [k,g] of await proben){if(g!==undefined)aus[k]=withFallback(g,fb);else nochmal.push(k);}
  await gruppenLesen(nochmal);
  return aus;
  async function gruppenLesen(liste){
  const max=Number(window.storage.VIELE_MAX)||60;
  const lose=[];for(let i=0;i<liste.length;i+=max)lose.push(i);const einLos=async(los)=>{for(const i of [los]){   // HOTFIX 15.11 (lenteur, chaîne du journal de prod 12:24Z) : les lots de 60 partent GRUPPEN_PARALLEL à la fois, plus l'un après l'autre (16 lots de fils de chat en série ≈ 6,5 s au téléphone)
    const teil=liste.slice(i,i+max);
    const echt=teil.map(echteKey);
    const losAm=Date.now(),losZ=zeileUhr();const fremde=echt.map(key=>gesteFremd(key));   // PR-dispo-c-08 : le rôle (geste / relecture) se décide au DÉPART de la lecture, comme dans `sGet`
    let r;
    try{r=await mitLeseFrist((signal)=>window.storage.getViele(echt,{signal}),echt[0]+"…");if(gen!==kontoGen||kontoJetzt()!==werteKonto){gesteZurueck(echt,fremde);await einzeln(teil);continue;}sitzungWiederDa();}
    catch(e){if(istSitzungTot(e))sitzungTotMelden();gesteZurueck(echt,fremde);await einzeln(teil);continue;}
    const nachlesen=[];teil.forEach((k,j)=>{const key=echt[j];leseFehlerFrei(key);const z=(r&&r[key])||null;const fremdImGeste=fremde[j];   /* HOTFIX 10.11 (Quelle fehlt) : la lecture groupée passée efface le Lesefehler, comme `sGet` — l'actualisation (leseBuendel) passe par ici */
      const {stand,frisch}=versionAusLesung(key,z,losAm,losZ);if(!frisch&&(!zeilenTuerZu(key)||seitherGesendet(key,losZ))){if(fremdImGeste===null){const g=gesten.get(key);if(g)g.gelesen=false;}nachlesen.push(k);return;}   // R24-09 (sGetViele) : même règle que `sGet` — la clé périmée repart seule
      if(frisch)fichenNachziehen(key,z,stand);const basisWeg=wartendBasisVerloren(key,stand);if(fremdImGeste){if(!basisWeg&&stand)fremdImGeste.park=stand;}else if(basisWeg)versionen.delete(key);else if(stand){versionen.set(key,stand);spiegelStandMerken(key,stand);}
      if(frisch&&!basisWeg)nachKollision.delete(key);
      const wartend=basisWeg?ausstandLesen()[key].json:ausstandWert(key);   // H2 · storage.js:484 : même règle que `sGet`
      if(wartend!=null){aus[k]=zeileHerkunft(key,withFallback(JSON.parse(wartend),fb),null,null,true);return;}
      if(z&&z.value!=null){abwesend.delete(key);leerWeg(key);spiegelGelesen(key,z.value);versionWertMerken(key,z,stand,losAm);if(frisch){zeileGelesen(key,z.value,losZ);zeileBeobachtet(key,z.value,false);}zeileTextV(key,z.value,z.version);aus[k]=zeileHerkunft(key,withFallback(JSON.parse(z.value),fb),z.value,losZ);return;}   // EGRESS-NOTIF-2 : gardée avec version et heure (`am`), comme dans `sGet`
      geprueftWerte.delete(key);abwesendMerken(key,stand,frisch,losAm);aus[k]=repliKopie(fb);});if(nachlesen.length)await einzeln(nachlesen);
  }};const warten=[...lose];await Promise.all(Array.from({length:Math.min(GRUPPEN_PARALLEL,warten.length)},async()=>{while(warten.length)await einLos(warten.shift());}));}}const kopfImFlug=new Map();   // PR-tl-l-03 (M2.p-tl-l, 11.11) : la tête d'une clé déjà demandée et pas encore rendue se PARTAGE (connexion : 3 à 5 têtes de state:dokumente dans la même seconde → 1)
export function sKopf(rohKey){const key=echteKey(rohKey);if(DEMO||!istTeamModus()||typeof window.storage.kopf!=="function"||ausstandWert(key)!=null)return Promise.resolve(null);if(key===FRISCHE_KOPF&&frischeAn())return frischLesen("kv:kopf:"+key,()=>sKopfGeteilt(key));return sKopfGeteilt(key);}const FRISCHE_KOPF="state:dokumente";   // LOT FRAÎCHEUR (PR-tl-l-03, 11.11) : interrupteur lesen:frische_15s allumé, la tête de state:dokumente rendue est resservie ≤ 15 s (src/lib/frische.js) ; éteint, le partage en vol seul, comme avant
function sKopfGeteilt(key){const fl=kopfImFlug.get(key);if(fl&&fl.konto===kontoGen)return fl.p.then(r=>r&&{...r});const p=sKopfRoh(key).finally(()=>{if(kopfImFlug.get(key)===eintrag)kopfImFlug.delete(key);});const eintrag={p,konto:kontoGen};kopfImFlug.set(key,eintrag);return p;}
async function sKopfRoh(key){try{const r=await mitLeseFrist(window.storage.kopf(key),key);if(!r||typeof r!=="object")return null;return{key,da:!!r.da,v:r.version!=null?r.version:null,am:r.am||null};}catch{return null;}}   // W2 P05/P09 (26.10.2026) : la VERSION d'une clef, sans sa valeur ({key,da,v,am}, `da` = une valeur non nulle, `am` = updated_at). `null` = « je ne sais pas » (démo, poste seul, hôte sans `kopf`, saisie en file, lecture tombée) : l'appelant relit alors par `sGet`. Ne touche NI `versionen` NI le miroir — rien n'a été lu.
// ============================================================
//  08.10.2026 · clause 480 — LIRE TOUTE UNE FAMILLE DE CLEFS.
//
//  POURQUOI. Le journal archivé s'écrit par tranches de jour (lib/verlauf.js)
//  pour ne plus réécrire 1,46 Mo à chaque acte. La lecture, elle, doit rester
//  CE QU'ELLE ÉTAIT pour les quatre écrans qui lisent le Verlauf : un tableau
//  complet. Il faut donc un moyen de ramener toutes les tranches d'un coup,
//  dans les TROIS mondes où `sGet` sait vivre — l'équipe (serveur), la démo
//  (mémoire) et le poste seul (localStorage) — sinon la démo et le mode local
//  perdraient l'archive en silence, et c'est le piège « source absente lue
//  comme un zéro » que la maison connaît.
//
//  CE QU'ELLE REND : `{ zeilen: [{ key, wert }], abgeschnitten }`, clefs
//  TRIÉES, le préfixe inclus dans `key`. `abgeschnitten` dit que le plafond
//  du serveur a été touché et que la réponse est donc INCOMPLÈTE — un
//  appelant qui l'ignore afficherait une archive tronquée en la croyant
//  entière. Aucune version n'est retenue et aucun miroir n'est écrit : cette
//  porte est en LECTURE SEULE, et ce qu'on écrit encore (la tranche du jour)
//  passe par `sGet`/`sSet`, avec sa version et ses gardes.
//
//  HORS LIGNE, elle LÈVE. Rendre `[]` ferait lire « aucune archive » là où il
//  faut lire « je n'ai pas pu savoir » : c'est l'appelant qui décide quoi
//  faire de son ignorance, jamais cette fonction à sa place.
// ============================================================
export async function sGetPraefix(rohPraefix){werteKontoAngleichen();
  if(typeof rohPraefix!=="string"||!rohPraefix)throw new Error("sGetPraefix : préfixe vide");
  const praefix=echteKey(rohPraefix);
  // LES CLEFS RENDUES SONT DES CLEFS *ROH*, comme celles que `sGet` et `sSet`
  // prennent. Dans le monde de démonstration, `echteKey` préfixe tout par
  // `demo:` ; rendre ce nom-là ferait écrire l'appelant dans un espace qu'il
  // n'a pas demandé, et la sauvegarde mélangerait deux façons de nommer la
  // même clef. On retire donc exactement ce que `echteKey` a ajouté.
  const zusatz=praefix.length-rohPraefix.length;
  const rohVon=(k)=>(zusatz?k.slice(zusatz):k);
  const ausSpeicher=(hole,schluessel)=>{
    const zeilen=[];
    for(const k of schluessel){
      if(!k||!k.startsWith(praefix))continue;
      const roh=hole(k);
      if(roh==null)continue;
      try{zeilen.push({key:rohVon(k),wert:typeof roh==="string"?JSON.parse(roh):roh});}
      catch{/* valeur illisible : une tranche abîmée ne fait pas tomber les autres */}
    }
    zeilen.sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);
    return {zeilen,abgeschnitten:false};
  };
  if(DEMO)return ausSpeicher((k)=>MEM[k],Object.keys(MEM));
  if(istTeamModus()){
    // Le poste qui tourne sur un backend sans cette porte (une version
    // antérieure du bundle, un banc avec une doublure partielle) ne doit pas
    // mourir : on le DIT, et l'appelant retombe sur ce qu'il sait faire.
    if(typeof window.storage.getPraefix!=="function"){
      throw new Error("sGetPraefix : ce backend ne sait pas lire par préfixe");
    }
    // I3 (14.11.2026) — UNE LECTURE DE FAMILLE TOMBÉE SE DIT, comme dans
    // `sGet` : `leseFehler.js` la garde sous la clef « <prefixe>* », l'écran
    // peut donc dire « Konnte nicht geladen werden » au lieu de montrer une
    // liste vide. Elle LÈVE ENSUITE comme avant — rien ne change pour
    // l'appelant : c'est lui qui décide quoi faire de son ignorance, et
    // l'archive tronquée reste interdite. Une lecture réussie efface le
    // Lesefehler de la famille, toujours comme `sGet`.
    let r;
    try{r=await window.storage.getPraefix(praefix);}
    catch(e){if(istSitzungTot(e))sitzungTotMelden();else leseFehlerMelden(praefix+"*",e);throw e;}
    sitzungWiederDa();leseFehlerFrei(praefix+"*");
    const zeilen=[];
    for(const z of (r&&Array.isArray(r.zeilen)?r.zeilen:[])){
      if(!z||typeof z.key!=="string"||z.value==null)continue;
      try{zeilen.push({key:rohVon(z.key),wert:typeof z.value==="string"?JSON.parse(z.value):z.value});}
      catch{/* idem : une tranche abîmée n'emporte pas la lecture */}
    }
    return {zeilen,abgeschnitten:!!(r&&r.abgeschnitten)};
  }
  try{
    const schluessel=[];
    for(let i=0;i<localStorage.length;i++)schluessel.push(localStorage.key(i));
    return ausSpeicher((k)=>localStorage.getItem(k),schluessel);
  }catch{return ausSpeicher((k)=>MEM[k],Object.keys(MEM));}
}
/** S-INDEX-16 (11.11.2026) — LES CLÉS D'UNE FAMILLE, SANS LEURS VALEURS. `{ zeilen: [{ key }], abgeschnitten }`,
 *  mêmes gardes et mêmes noms de clés (roh) que `sGetPraefix`. En équipe, quand l'hôte sait rendre les clés seules
 *  (`window.storage.schluesselPraefix(praefix)` → `{ schluessel, abgeschnitten }`), aucune valeur ne voyage ; sinon
 *  le repli lit par `sGetPraefix`, comme avant. Une lecture tombée LÈVE : illisible n'est pas vide.
 *  Banc : src/__tests__/l-storage-1111/s-index-16-schluessel-praefix.test.js */
export async function sSchluesselPraefix(rohPraefix){
  if(typeof rohPraefix!=="string"||!rohPraefix)throw new Error("sSchluesselPraefix : préfixe vide");
  if(!DEMO&&istTeamModus()&&typeof window.storage.schluesselPraefix==="function"){werteKontoAngleichen();
    const praefix=echteKey(rohPraefix),zusatz=praefix.length-rohPraefix.length;
    const r=await window.storage.schluesselPraefix(praefix);sitzungWiederDa();
    const keys=(r&&Array.isArray(r.schluessel)?r.schluessel:[]).filter((k)=>typeof k==="string"&&k.startsWith(praefix)).map((k)=>(zusatz?k.slice(zusatz):k)).sort();
    return{zeilen:keys.map((key)=>({key})),abgeschnitten:!!(r&&r.abgeschnitten)};
  }
  const r=await sGetPraefix(rohPraefix);
  return{zeilen:r.zeilen.map((z)=>({key:z.key})),abgeschnitten:r.abgeschnitten};
}
// ---------- Bus d'écritures LOCALES (24.07) ----------
// Wortlaut : « le datencenter devrait être DYNAMIQUE et SYNCHRONE avec toute
// l'application ». Les écritures d'un AUTRE navigateur arrivent déjà par le
// temps réel (window.storage.subscribe) ; les écritures de CELUI-CI n'étaient
// visibles que si le module concerné pensait à invalider son cache — ce que
// tous ne font pas (p. ex. fahrzeugDokumentAnlegen). sSet étant le point de
// passage UNIQUE de toute écriture, on notifie ici : n'importe quel écran peut
// réagir à n'importe quelle écriture, sans rien câbler dans chaque repository.
const schreibHorcher=new Set();const ficheHorcher=new Set();export function aufFicheGeschrieben(fn){if(typeof fn!=="function")return()=>{};ficheHorcher.add(fn);return()=>ficheHorcher.delete(fn);}function ficheMelden(key,dok,vor,r){for(const fn of ficheHorcher){try{fn({key,dok,vor:vor&&vor.v!=null?vor.v:null,nach:r.version,konto:kontoJetzt()});}catch(e){console.warn("[storage] Fiche-Horcher",e);}}}   // K4-WELLE 30.10 (Audit 33 H2) : une fiche posée par dokument_setzen (`r.teil`), avec la version d'avant et d'après — kopfStand.js en recoud la tête sans relire le stand
export function aufSchreiben(fn){
  if(typeof fn!=="function")return()=>{};
  schreibHorcher.add(fn);
  return()=>schreibHorcher.delete(fn);
}
// ---------- Écho de nos PROPRES écritures (correctif saisie 24.07) ----------
// Le temps réel renvoie AUSSI nos propres écritures. Si l'app relit alors le
// serveur pendant qu'on tape, elle remplace l'écran par la version d'AVANT les
// dernières lettres (encore non sauvegardées) : les caractères sautent.
// On horodate chaque clé écrite ici pour pouvoir ignorer notre propre écho.
const eigeneSchreibungen=new Map();
export function istEigeneSchreibung(key,fensterMs=4000){
  const t=eigeneSchreibungen.get(key);
  return !!t&&(Date.now()-t)<fensterMs;
}

function meldeSchreiben(key){
  eigeneSchreibungen.set(key,Date.now());abwesend.delete(key);   // LOT H
  if(eigeneSchreibungen.size>200){ // borne mémoire : on purge les plus vieilles
    const grenze=Date.now()-30000;
    for(const [k,t] of eigeneSchreibungen)if(t<grenze)eigeneSchreibungen.delete(k);
  }
  for(const fn of schreibHorcher){
    try{fn(key);}catch(e){console.warn("[storage] Horcher",e);} // un abonné ne bloque jamais l'écriture
  }
}

// ============================================================
//  GARDE ANTI-ÉCHO (06.08, bug réel signalé par Proprietaire : « la saisie est
//  compromise et s'efface seule »). Chaque écriture LOCALE est horodatée ;
//  le cycle temps réel d'App consulte kuerzlichGeschrieben() et NE recharge
//  PAS une clé que CE client vient d'écrire — l'écho du serveur arrivait
//  pendant la frappe et écrasait les caractères suivants. Une écriture
//  distante réelle est rattrapée : le planificateur temps réel REPORTE le
//  signal reçu dans la fenêtre (relance à 1700 ms, src/lib/echtzeitAbgleich.js,
//  PR-ma-c-01, 11.11) au lieu de le jeter. Ne pas changer les 1600 ms.
// ============================================================
const LETZTE_LOKALE_SCHREIBUNG={};
export function kuerzlichGeschrieben(rohKey,fensterMs=1600){
  const t=LETZTE_LOKALE_SCHREIBUNG[echteKey(rohKey)];
  return !!t&&(Date.now()-t)<fensterMs;
}
// ============================================================
//  28.09 · DÉFAUT n°460 ③ — UNE COLLISION EN FABRIQUAIT D'AUTRES PENDANT
//  DEUX MINUTES.
//
//  Après un refus, `sSet` oublie la version et marque la clé (`nachKollision`)
//  : plus rien ne s'écrit dessus tant qu'une LECTURE n'a pas rapporté l'état
//  frais. Juste — sauf que la garde anti-écho ci-dessus, elle, empêchait
//  précisément cette lecture : la clé venait d'être écrite (l'horodatage est
//  posé AVANT le réseau, donc même une écriture refusée le pose), et le cycle
//  de rafraîchissement la SAUTAIT. La clé restait donc fermée jusqu'au filet
//  des deux minutes ou au prochain écho d'un autre appareil — et d'ici là,
//  CHAQUE geste de la personne recevait « deine Änderung wurde NICHT
//  gespeichert ». Une collision en produisait vingt.
//
//  La garde anti-écho protège UNE SAISIE QUI A TENU. Une saisie que le
//  serveur vient de refuser n'a rien à protéger : ce qu'il faut, c'est la
//  relire. On retire donc la marque, et seulement dans ce cas-là.
// ============================================================
/** Oublier qu'on vient d'écrire cette clé — pour qu'une relecture immédiate
 *  ne soit plus sautée par la garde anti-écho. */
export function schreibMarkeVergessen(rohKey){
  delete LETZTE_LOKALE_SCHREIBUNG[echteKey(rohKey)];
}
// ============================================================
//  20.08 · DÉFAUT n°283 — LA GARDE ÉTAIT JUGÉE AVANT L'ALLER-RETOUR.
//
//  `kuerzlichGeschrieben` répond à « vient-on d'écrire ? » MAINTENANT. Le
//  cycle de rafraîchissement la consultait AVANT son `await`, puis appliquait
//  la réponse sans plus rien demander. Une lecture partie AVANT la saisie
//  revenait donc APRÈS elle, portait l'état d'AVANT, et l'écrasait.
//
//  Une fenêtre en millisecondes ne peut pas trancher cela : la question n'est
//  pas « l'écriture est-elle récente ? » mais « l'écriture est-elle partie
//  PENDANT cette lecture-ci ? ». Il faut donc l'instant où la lecture a
//  commencé, pas une durée forfaitaire.
// ============================================================
/** Une écriture LOCALE de cette clé est-elle partie depuis l'instant `seit`
 *  (horodatage `Date.now()` pris AVANT la lecture) ? */
export function seitherGeschrieben(rohKey,seit){
  const t=LETZTE_LOKALE_SCHREIBUNG[echteKey(rohKey)];
  return !!t&&t>=seit;
}
/** Faut-il APPLIQUER la réponse d'une lecture commencée à `gestartetAm` ?
 *  Non si notre propre saisie est partie pendant l'aller-retour — la réponse
 *  est alors périmée par construction, quel que soit son âge. */
export function antwortAnwenden(rohKey,gestartetAm){
  return !seitherGeschrieben(rohKey,gestartetAm);
}
// ============================================================
//  02.09 · DÉFAUT n°431 (le résidu) — LA GARDE COUVRE LA CLÉ, PAS LA SAISIE.
//
//  `sSet` horodate AVANT de partir sur le réseau : tant qu'une saisie écrivait
//  UNE clé, l'horodatage et la saisie étaient au même instant, et la garde du
//  n°283 tenait. Depuis n°370, une saisie de Stammdaten écrit DEUX clés, la
//  seconde seulement une fois la première revenue du serveur (garde-fou ② :
//  jamais le blob avant les taux). L'horodatage de la SECONDE clé arrive donc
//  un aller-retour APRÈS la saisie qui l'a causée — et pendant cet intervalle
//  la garde répond « aucune écriture locale », alors qu'il y en a une en cours.
//
//  D'où ce crochet : marquer une clé comme LOCALEMENT ÉCRITE à l'instant de la
//  saisie, sans attendre son tour d'écriture. Ce n'est pas une écriture (rien
//  n'est déposé, rien n'est diffusé) : c'est la garde, rendue à l'instant
//  qu'elle prétend protéger.
//
//  Le coût, nommé : si l'écriture échoue ensuite, un vrai changement distant
//  sur cette clé est ignoré pendant la fenêtre de `kuerzlichGeschrieben`, et
//  rattrapé au filet des 15 s — le même coût que toute écriture locale, déjà
//  accepté partout ailleurs dans ce fichier.
// ============================================================
export function schreibAbsichtMerken(rohKey){
  LETZTE_LOKALE_SCHREIBUNG[echteKey(rohKey)]=Date.now();
}

// n°V10-B4 — LE POINT D'ACCROCHE DE LA SENTINELLE (concept 6.3). Le
// storage n'importe JAMAIS la Sentinelle (cycle) : il expose ce crochet,
// elle s'y inscrit au démarrage. Un observateur qui casse ne casse pas
// l'écriture : l'appel est sous try vide, le témoin n'est pas un acteur.
let schreibBeobachter = null;
export function setzeSchreibBeobachter(fn){ schreibBeobachter = typeof fn === "function" ? fn : null; }

// ============================================================
//  28.09 · DÉFAUT n°460 ① — DEUX GESTES RAPPROCHÉS SUR LA MÊME CLÉ SE
//  REFUSAIENT L'UN L'AUTRE, ET L'ÉCRAN ACCUSAIT UN APPAREIL ABSENT.
//
//  LE FAIT (Proprietaire, 28.09.2026) : « a peine on change quelque choses dans
//  l app il ya ce genre d erreur ».
//
//  `spiegelSchreiben` (App.jsx) écrit l'état React tel quel, hors de la file
//  `sSeriell` — et c'est délibéré : sa valeur est déjà calculée, la rejouer
//  réappliquerait un état périmé (n°119). Mais rien ne l'empêchait de PARTIR
//  DEUX FOIS EN MÊME TEMPS sur la même clé. Les deux lisaient alors la même
//  entrée de `versionen`, et le serveur refusait la seconde : la personne
//  voyait « Ein anderes Gerät war schneller » à cause de son propre geste
//  d'une demi-seconde plus tôt.
//
//  LE REMÈDE, et il ne décide à la place de personne : les écritures d'une
//  MÊME clé se suivent au lieu de se chevaucher. La seconde lit la version
//  que la première vient d'obtenir — le compare-and-swap voit alors la suite
//  qu'il attend. Rien n'est rejoué, rien n'est fusionné, rien n'est deviné :
//  c'est le même ordre qu'à l'écran, simplement tenu jusqu'au réseau.
//
//  POURQUOI UNE FILE À PART DE `sSeriell` : un repository tient déjà le
//  maillon de `sSeriell` pendant que son corps appelle `sSet`. Partager la
//  file, ce serait l'attendre soi-même. Celle-ci ne retient que la section
//  réseau, que personne ne rappelle de l'intérieur.
//
//  CE QUE ÇA NE FAIT PAS : ça ne rend pas une collision RÉELLE silencieuse.
//  Un autre appareil qui écrit entre-temps est refusé comme avant, dit comme
//  avant, et sa valeur est préservée comme avant.
// ============================================================
/* LOT B 03.11.2026 : Lese-Tür und Nachzug geben den Text in der Schlüsselreihenfolge von jsonb — verglichen wird der INHALT (Schlüssel sortiert) */ const dokStabilW=(v)=>(Array.isArray(v)?v.map(dokStabilW):v&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map((k)=>[k,dokStabilW(v[k])])):v);const dokStabil=(d)=>JSON.stringify(dokStabilW(d));const dokStabilText=(s)=>{if(s==null)return s;try{return dokStabil(JSON.parse(s));}catch{return s;}};const schreibSchlangen=new Map();async function dokumenteNachspielen(key,json,erw,fb){const kol=(id)=>{const k=new Error(id?"Kollision: Dokument "+id+" wurde inzwischen von jemand anderem geändert — die wartende Änderung wurde NICHT darübergeschrieben":"Kollision: "+key);k.kollision=true;if(id)k.ficheKonflikt=id;return k;};let liste;try{liste=JSON.parse(json);}catch{liste=null;}if(!Array.isArray(liste))throw kol();const eigen=fb&&Array.isArray(fb.e)?new Set(fb.e.map(String)):null,basis=eigen&&fb.b&&typeof fb.b==="object"?fb.b:null,abgelehnt=new Set(),unser=(id,da)=>{const g=eigen&&fb.g&&fb.g[id];return !!g&&da.has(id)&&g.includes(h2bisHash(da.get(id)));},hat=(o,id)=>!!o&&Object.prototype.hasOwnProperty.call(o,id),wz=(d)=>String((d&&(d.wurzel||d.id))||""),geschrieben=new Set(),schonMeins=(id,da)=>{const m=liste.find((d)=>d&&d.id===id);return !!m&&da.get(id)===dokStabil(m);};let fiche=false,nein=null;const setz=async(d,v)=>{try{return await window.storage.dokSetzen(key,d,v);}catch(x){if(!eigen||eigen.size<2||!istVerweigert(x))throw x;abgelehnt.add(d.id);nein=nein||x;return{abgelehnt:true};}};for(let runde=0;;runde++){const frisch=await window.storage.get(key,true);let server;try{server=frisch&&frisch.value!=null?JSON.parse(frisch.value):[];}catch{throw kol();}if(!Array.isArray(server))server=[];const da=new Map(server.filter((d)=>d&&d.id).map((d)=>[d.id,dokStabil(d)]));const bewegt=!!(erw&&erw.v!=null&&frisch&&frisch.version!=null&&frisch.version!==erw.v);let v=frisch?frisch.version:null,offen=false,nochmal=false,streit=null;if(bewegt)fiche=true;for(const d of liste){if(!d||typeof d!=="object"||!d.id||geschrieben.has(d.id)||abgelehnt.has(d.id)||eigen&&!eigen.has(String(d.id))||da.get(d.id)===dokStabil(d))continue;if(!bewegt&&!hat(basis,d.id)){const r=await setz(d,v);if(r&&r.abgelehnt)continue;if(!r||!r.ok)throw kol();v=r.version;geschrieben.add(d.id);ficheAngekommen(key,d);if(r.cas==="fiche")fiche=true;continue;}if(hat(basis,d.id)){const w=wz(d);if((da.has(d.id)?da.get(d.id):null)!==dokStabilText(basis[d.id])&&!unser(d.id,da)||server.some((x)=>x&&x.id&&wz(x)===w&&!geschrieben.has(x.id)&&(!hat(basis,x.id)||da.get(x.id)!==dokStabilText(basis[x.id]))&&!schonMeins(x.id,da)&&!unser(x.id,da))){streit=streit||d.id;continue;}const r=await setz(d,v);if(r&&r.abgelehnt)continue;if(r&&r.ok){v=r.version;geschrieben.add(d.id);ficheAngekommen(key,d);if(r.cas==="fiche")fiche=true;continue;}if(r&&r.grund==="kollision"){nochmal=true;break;}throw kol(d.id);}let r=null;for(let i=0;i<NACHSPIEL_RUNDEN&&!(r&&r.ok);i++){r=await window.storage.dokSetzen(key,d,erw.v);if(!r||r.grund!=="kollision")break;}if(r&&r.ok){v=r.version;geschrieben.add(d.id);continue;}if(!r||r.grund!=="kollision")throw kol();if(eigen)throw kol(d.id);offen=true;}if(nochmal){if(runde>=WETTLAUF_RUNDEN)throw new Error("Wettlauf: "+key);if(runde>=NACHSPIEL_RUNDEN)await new Promise((f)=>setTimeout(f,100*(runde-1)+Math.random()*150));continue;}if(streit)throw kol(streit);if(nein)throw nein;if(offen)throw kol();return fiche?{version:v,cas:"fiche"}:{version:v};}}const NACHSPIEL_RUNDEN=3,WETTLAUF_RUNDEN=8;/* A5 · 24.12.2026 : au retour du serveur, d'autres documents s'écrivent sans arrêt et la version de la liste avance entre la lecture et l'envoi. NOTRE document, lui, est resté celui d'avant la panne : ce n'est pas un conflit. On relit et on renvoie ; après WETTLAUF_RUNDEN l'erreur n'est PAS une collision, l'entrée garde « netz » et repart seule. Un document vraiment changé par quelqu'un reste retenu (kol). Et seuls les documents touchés pendant la panne partent (`fb.e`), que la liste ait bougé ou non : une liste lue par l'écran porte des champs remplis d'office, et la file renvoyait 983 fiches une à une. */function ficheBasisVorher(key,teil){if(!SCHRUMPF_SCHLUESSEL.test(key))return undefined;const alt=ausstandLesen()[key];return alt?fichenGesendet(alt,teil):undefined;}function ficheBasisMerken(key,teil,fbAlt){if(!SCHRUMPF_SCHLUESSEL.test(key)||fbAlt===null)return;const o=ausstandLesen();if(!o[key])return;const id=teil&&teil.dok&&typeof teil.dok==="object"&&teil.dok.id?String(teil.dok.id):"";if(!id){if(o[key].fb){const n={...o[key]};delete n.fb;ausstandSchreiben({...o,[key]:n});}return;}const fb={e:[...new Set([...(fbAlt&&Array.isArray(fbAlt.e)?fbAlt.e:[]),id])]};if(fbAlt&&fbAlt.b&&typeof fbAlt.b==="object"){fb.b={...fbAlt.b};if(!fbAlt.e.map(String).includes(id))delete fb.b[id];}if(fbAlt&&fbAlt.g)fb.g=fbAlt.g;ausstandSchreiben({...o,[key]:{...o[key],fb}});}function ficheBasisNachtragen(key,teil){const o=ausstandLesen(),fb=o[key]&&o[key].fb,id=teil&&teil.dok&&typeof teil.dok==="object"&&teil.dok.id?String(teil.dok.id):"";if(!SCHRUMPF_SCHLUESSEL.test(key)||!fb||!Array.isArray(fb.e)||!id||!fb.e.includes(id)||(fb.b&&Object.prototype.hasOwnProperty.call(fb.b,id)))return;let l;try{l=JSON.parse(localStorage.getItem("spiegel:"+key)||"null");}catch{l=null;}if(!Array.isArray(l))return;const b={...(fb.b||{})},w=String(teil.dok.wurzel||id);for(const x of l)if(x&&x.id&&(x.id===id||String(x.wurzel||x.id)===w)&&!Object.prototype.hasOwnProperty.call(b,x.id))b[x.id]=JSON.stringify(x);if(!Object.prototype.hasOwnProperty.call(b,id))b[id]=null;ausstandSchreiben({...o,[key]:{...o[key],fb:{...fb,b}}});}export async function sEntfernen(rohKey,ids){const key=echteKey(rohKey);if(!SCHRUMPF_SCHLUESSEL.test(key))throw new Error("sEntfernen: "+key);const weg=[...new Set((ids||[]).filter(Boolean))];if(!weg.length)return{ok:true,entfernt:[]};if(DEMO||!istTeamModus()||typeof window.storage.entfernen!=="function"){const alt=await sGet(key,[]);await sSet(key,(Array.isArray(alt)?alt:[]).filter((d)=>!(d&&weg.includes(d.id))));return{ok:true,entfernt:weg};}return seriellSchreiben(key,async()=>{let r=null;for(let i=0;i<2&&!(r&&r.ok);i++){await sGet(key,[]);r=await window.storage.entfernen(key,weg,versionen.get(key));if(r&&r.grund==="kollision")kollisionMerken(key);versionen.delete(key);}await sGet(key,[]);meldeSchreiben(key);if(!r||!r.ok){const k=new Error("Kollision: "+key);k.kollision=true;throw k;}return r;});}   // EXT-19 (3.5.2) : LA GESTE DE SUPPRESSION — seule porte qui retire des fiches de state:dokumente (RPC dokumente_entfernen, ids nommés) . La liste est relue ensuite. Les gestes qui l'emploient : lib/dokument/loeschGeste.js. dokumenteNachspielen : le rejeu de la file pour state:dokumente — FICHE PAR FICHE (dokument_setzen), les fiches qui diffèrent du serveur ; jamais la liste entière, jamais un retrait
function seriellSchreiben(key,fn){
  const vorher=schreibSchlangen.get(key)||Promise.resolve();
  const starten=()=>mitKvSperre("josan-kv:"+key,()=>mitSchreibFrist(fn(),key)),lauf=vorher.then(starten,starten);   // PERF-0311 Zusatz ② : le même ordre entre les onglets (lib/kvSperre.js)   // un échec précédent ne bloque jamais la file ; la BORNE est en fin de fichier
  // La file ne retient que l'ACHÈVEMENT, jamais l'erreur : sinon un rejet non
  // capturé remonterait à chaque maillon suivant (même doctrine que sSeriell).
  schreibSchlangen.set(key,lauf.then(()=>{},()=>{}));
  return lauf;
}

export async function sSet(rohKey,val,teil){const key=echteKey(rohKey);val=fichenMitnehmen(key,val,teil);abwesend.delete(key);werteKontoAngleichen();const kGen=kontoGen;const tuer=zeilenTuerZu(key);const zb=tuer?zeileErzeugungsBasis(key,val):null;if(zb&&typeof zb==="object"){const k=new Error("Kollision: Ein Eintrag wurde gerade von jemand anderem geändert — nichts wurde überschrieben. Bitte den aktuellen Stand ansehen und erneut eintragen.");k.schluessel=key;try{console.warn("[kollision mehrdeutig]",key,zb.mehrdeutig);}catch{/* console absente */}k.kollision=true;k.mehrdeutig=zb.mehrdeutig;k.zeilenKonflikt={teil:"",id:zb.mehrdeutig};throw k;}const zp=tuer?zeilePruefenListe(key,teil):null;const ent=listenFormen(key)?entfernenNehmen(key,teil):null;   // K1-UMZUG-U1 KERN v2 (K3) : la porte de la ligne passe DANS la file de la clé, après le dépôt (plus bas) ; les retraits annoncés vont avec elle (⑦)
     // R3.3 P3 : `teil` = { dok } — la SEULE fiche qui change d'une clé-liste ; l'hôte peut l'écrire seule (window.storage.setTeil), le reste de sSet est inchangé (MEM, file, version, miroir portent la valeur entière) · 3.5.4 (Listen-Wache) `ent` : les entrées que CETTE écriture retire, annoncées (`teil.entfernen` ou `entfernenAnkuendigen`) — elles partent par la geste app_state_setzen_mit_entfernen
  // n°428 : refusée par le serveur, et rien relu depuis — écrire maintenant,
  // c'est écrire l'état périmé SANS condition. On refuse, avec le même fait
  // qu'une vraie collision. (Avant `MEM` et avant l'horodatage : ce refus ne
  // doit ni figer le miroir sur une valeur qui n'existe nulle part, ni
  // retarder la relecture qui lèvera la garde.)
  if(!tuer)if(!DEMO&&istTeamModus()&&nachKollision.has(key)&&!versionen.has(key)){   // KERN v2 : sous la porte, le CAS est celui de la LIGNE (n°460 rejuge plus bas si elle passe la main)
    
    // 02.09.2026, agents — « hors ligne après une collision, la saisie n'entre
    // pas dans la file : elle disparaît ». Le banc que la source déclarait non
    // joué (l.99-104) a été joué : dans le tunnel, la lecture tombée oublie la
    // version sans toucher `nachKollision`, la garde devient vraie POUR
    // TOUJOURS, et le refus partait avant `MEM`, avant l'horodatage et avant
    // `ausstandMerken` — la cellule posée n'existait ni en mémoire, ni au
    // miroir, ni dans la file, ni au serveur. Le REFUS reste (rejouer une
    // écriture périmée est le défaut n°428 lui-même), mais la saisie est
    // gardée : comme au n°404, ce qui ne peut pas repartir seul attend un
    // geste (`ausstandBestaetigen`) et ne s'envoie jamais tout seul par-dessus
    // l'écriture de l'autre onglet.
    const warSchon428=ausstandHat(key);ausstandMerken(key,JSON.stringify(val),"kollision");ausstandBasisMerken(key,spiegelLesen(key,undefined),warSchon428);
    const k=new Error("Kollision (veraltet): "+key);k.kollision=true;if(veraltetOhneNetz()){MEM[key]=val;meldeSchreiben(key);return;}throw k;}
  const memGab=Object.prototype.hasOwnProperty.call(MEM,key),memVorher=MEM[key];
  MEM[key]=val;
  if(DEMO)DEMO_GESCHRIEBEN.add(key);   // Wortlaut 68 : la démo s'oublie à sa sortie
  try{ if(schreibBeobachter) schreibBeobachter(rohKey); }catch{ /* témoin */ }
  LETZTE_LOKALE_SCHREIBUNG[key]=Date.now();
  if(DEMO){meldeSchreiben(key);return;}
  if(istTeamModus()){
    const json=JSON.stringify(val);
    if(gleichGeschrieben(key,json,ent,teil))return;   // EGRESS-WEITERE (29.10.2026) : `state:verwaltung` réécrit à l'identique → rien ne part, la version ne bouge pas, personne ne relit
    const h2bisVor=h2bisHaltVorher(key);const warVorher=ausstandWert(key)!=null;const fbAlt=ficheBasisVorher(key,teil);ausstandMerken(key,json,"netz",versionen.get(key)||spiegelStandLesen(key),true);if(ent)ausstandEntfernenMerken(key,ent);ficheBasisMerken(key,teil,fbAlt);if(tuer)zeileBasisMerken(key,zb,zp);return gesteNichtWarten(key,json,teil,async()=>{if(outboxIdbAn())await outboxDepot();if(tuer){const zt=await zeilenTuerInDerSchlange(key,val,json,ent,memGab,memVorher,zb,zp,teil).catch((f)=>{h2bisHaltZurueck(key,h2bisVor);throw f;});if(zt!==ZEILE_BLOB)return zt;}   // KERN v2 (K3) : déposé (localStorage + IndexedDB) PUIS la porte, dans l'ordre de la clé et sous sa borne — onglet fermé pendant la RPC = la ligne repart de la file (zeileBasis)
       // EXT-31 P06 : déposé en IndexedDB avant le réseau. SIM5 : DEPOSER AVANT D'ATTENDRE (doctrine B). Un geste retenu DEVANT le reseau n'existait que dans la memoire de l'onglet : le fermer perdait la saisie. C'est mot pour mot la doctrine de `schreibungVormerken` (plus bas) — `localStorage` est synchrone, il est ecrit avant que la page ne meure — et le depot ne fait jamais doublon : `ausstandErledigt(key)` le retire des que l'ecriture aboutit. Pose SUR CETTE LIGNE et non au-dessus : `storage.js` est cite par numero de ligne par le LAUF 4.
    // n°460 ① — LE REFUS D'UNE ÉCRITURE PRÉCÉDENTE DE CETTE MÊME CLÉ N'EST
    // CONNU QU'ICI. La garde du n°428 en tête de `sSet` se juge à l'entrée,
    // donc AVANT que celle qui nous précède dans la file ait répondu. On la
    // rejuge devant le réseau, sur l'état que la file vient de produire :
    // même refus, même mise en file, même doctrine.
    if(memUnsicher.has(key)&&!(teil&&teil.dok))nachKollision.add(key);if(!versionen.has(key)&&!nachKollision.has(key)&&zuletztBekannt.has(key)){versionen.set(key,zuletztBekannt.get(key));if(memVersionGeparktAn())memVersion.set(key,versionen.get(key).v);}zuletztBekannt.delete(key);/* n°233 (AUS) : l'écriture prend la version garée — la valeur de MEM qu'elle envoie en est issue (lib/memVersionGeparkt.js) */let ausSpiegel=false;if(!versionen.has(key)&&!nachKollision.has(key)&&leseOhneVersion.has(key)){const sp=spiegelStandLesen(key);if(sp&&(sp.da===false||sp.v!=null)){versionen.set(key,sp);ausSpiegel=true;}else if(spiegelLesen(key,undefined)!==undefined&&!(sp&&sp.da===true&&sp.v==null))nachKollision.add(key);}/* H2 · 492 tour 2 : la lecture tombée a servi le MIROIR → l'écriture se pose sous le CAS de sa version datée, sinon rien ne part. Sans miroir servi (clé jamais lue ici), ou lue ici sans version (hôte sans colonne version), il n'y a rien à garder : comme ca85 (szenario.17 ⑥, S41 ⑤⑨⑩ : un refus RLS reste « verweigert », le tunnel ne jette pas) */if(nachKollision.has(key)&&!versionen.has(key)){   // SIM5 conf2 : jamais d'upsert aveugle sur une cle deja lue
      const warSchon460=ausstandHat(key);ausstandMerken(key,json,"kollision");ausstandBasisMerken(key,spiegelLesen(key,undefined),warSchon460);
      const k=new Error("Kollision (veraltet): "+key);k.kollision=true;throw k;}
    try{const vorV=versionen.get(key);const r=ent&&typeof window.storage.setMitEntfernen==="function"?await window.storage.setMitEntfernen(key,json,versionen.get(key),ent.ids,ent.grund):teil&&teil.dok&&typeof window.storage.setTeil==="function"?await window.storage.setTeil(key,json,versionen.get(key),teil):await window.storage.set(key,json,versionen.get(key));
      sitzungWiederDa();       // l'écriture est passée : la session est vivante
      // Notre écriture devient la nouvelle référence : deux écritures de suite
      // dans le même onglet passent sans relire.
      const fremdKonto=kGen!==kontoGen||kontoJetzt()!==werteKonto;if(!fremdKonto){leseOhneVersion.delete(key);versionen.set(key,{da:true,v:r&&r.version!=null?r.version:null});memVersion.set(key,versionen.get(key).v);memUnsicher.delete(key);}if(!fremdKonto&&!ent&&teil&&teil.dok&&r&&r.teil===true)ficheMelden(key,teil.dok,vorV,r);   // K4-WELLE (Köpfe-Delta)
      if(!fremdKonto)spiegelStandMerken(key,versionen.get(key));   // S50 : le miroir est daté
      if(!fremdKonto)spiegel(key,json);if(!fichenBehalten(key,json,teil,r))ausstandErledigt(key,json);fichenAbgelehnteDazu(key,h2bisVor,teil);if(!fremdKonto){zeileBlobGeschrieben(key,json);zeileTextV(key,json,r&&r.version);zeileHerkunft(key,val,json,zeileUhr());zeileBeobachtet(key,json,true);}if(!fremdKonto&&r&&r.cas==="fiche"){versionen.delete(key);memUnsicher.add(key);nachKollision.add(key);await sGet(key);}}   /* EXT-28 D2 : écrite par le CAS de la fiche (read_from["dokumente:cas"]) — la version neuve porte les fiches des autres, que `json` n'a pas : relire la clé, valeur et version ensemble */   // S010 : `json` À DESSEIN — une réponse qui arrive APRÈS sa borne ne retire que CE QU'ELLE A ENVOYÉ, jamais la saisie suivante (le garde est l.1186). Sur le chemin normal, le dépôt de la l.711 EST ce `json` : il sort comme avant.
    catch(e){
      // COLLISION ≠ hors ligne. Quelqu'un a écrit entre notre lecture et notre
      // écriture : surtout ne pas mettre en file (on réécrirait l'état périmé).
      // On oublie la version et on remonte — sSeriell rejoue la mutation
      // entière sur l'état frais.
      // 03.09.2026, agents — la valeur REFUSEE sort de `MEM` (voir `memZurueck`).
      // Ligne separee a dessein : la phrase suivante est epinglee mot pour mot
      // par un banc voisin (agenten-speicher-kollision, ⑥ SOURCE).
      if((ausSpiegel||(e&&e.leseGefallen))&&istKollision(e)){memZurueck(key,memGab,memVorher);ausstandGrundSetzen(key,"kollision");versionen.delete(key);nachKollision.add(key);throw e;}if(ausSpiegel)versionen.delete(key);if(istKollision(e)){memZurueck(key,memGab,memVorher);ausstandErledigt(key,json,"kollision_raus");h2bisHaltZurueck(key,h2bisVor);}   // lot A : le dépôt préventif d'O2 sort de la file sur une VRAIE collision · H2 · storage.js:492 (06.11.2026) : le CAS posé sur la version du MIROIR (lecture tombée) refusé → la saisie RESTE en file, retenue « kollision » (personne ne l'a relue : jamais retirée) ; tombé autrement → la version redevient inconnue (le dépôt porte celle du miroir)
      if(istKollision(e)){versionen.delete(key);nachKollision.add(key);throw e;}if(istSchrumpfRefus(e)){memZurueck(key,memGab,memVorher);ausstandErledigt(key,json,"schrumpf_raus");h2bisHaltZurueck(key,h2bisVor);versionen.delete(key);nachKollision.add(key);e.schrumpf=true;schrumpfRefusMelden(key);throw e;}   // EXT-19 (3.5.2) : la Schrumpf-Wache a refusé — NEU LADEN, jamais réécrire (ni file, ni miroir : la liste tenue était partielle)
      // n°339 — SESSION MORTE ≠ TUNNEL. La file d'attente ci-dessous promet
      // « rien n'est perdu, ils sont envoyés automatiquement » : c'est vrai
      // sous un tunnel, et faux sur un 401 — le réseau est là, il n'y a plus
      // personne pour signer. Mesuré le 22.08 : le bandeau annonçait « De
      // nouveau en ligne » pendant que 232 lectures se faisaient refuser.
      // On garde la saisie (rien ne se perd), mais on cesse de mentir sur la
      // cause, et l'écran de connexion reprend la main.
      const tot=istSitzungTot(e);
      // 02.09.2026, agents — « un 403 (droits refusés) est nommé hors ligne :
      // sSet résout sans erreur, l'écran dit “enregistré” ». `sitzung-tot.js`
      // l.99 tranche déjà `if (st === 403) return false;` — « ses droits, pas
      // sa session » — et tout ce qui n'était ni collision ni 401 tombait donc
      // dans la branche du tunnel : la promesse resolvait, l'écran affichait
      // « gespeichert », et la file annonçait « rien n'est perdu, ils sont
      // envoyés automatiquement » pour une écriture que le serveur avait
      // refusée POUR DE BON. Un refus définitif se dit à l'appelant, et il
      // attend un geste au lieu de repartir à chaque retour de réseau.
      const verweigert=!tot&&istVerweigert(e);
      if(tot){sitzungTotMelden();console.warn("[storage] Sitzung abgelaufen — nicht gesendet:",key);}
      else if(verweigert)console.warn("[storage] vom Server abgelehnt — nicht gesendet:",key);
      // HORS LIGNE (P8) : la saisie n'est PAS perdue. Elle est mise en attente
      // et repartira dès le retour du réseau. Sans cette file, un Mitarbeiter
      // qui note son Tankbeleg dans un tunnel voyait son écran dire « ok » et
      // retrouvait l'écran vide au rechargement. On lui aurait menti.
      else console.warn("[storage] hors ligne — mis en attente:",key);
      // n°404 — LA FILE PORTE LA CAUSE. Le message ci-dessus disait « nicht
      // gesendet » et la file, elle, renvoyait quand même à la reconnexion :
      // mesuré le 28.08 (r01-a7-echt-401-probe), un Grundlohn saisi pendant un
      // vrai 401 est reparti seul, sans que personne ne le revoie. Ce qu'une
      // session morte a refusé attend désormais une reconfirmation explicite
      // (`ausstandBestaetigen`) ; ce qu'un tunnel a retenu repart seul, comme avant.
      // n°416 (K-0263, mesuré en production) : un BINAIRE (file:/foto:) ne
      // passe ni par la file ni par le miroir — hors ligne, il était perdu en
      // silence pendant que sa métadonnée, elle, repartait : une carte de
      // document sans fichier derrière. Ce qui ne peut pas attendre ne fait
      // pas semblant : l'appelant reçoit l'erreur, et n'écrit pas la suite.
      if(SPIEGEL_AUS(key)){console.warn("[storage] Datei nicht gesendet — kann nicht warten:",key);throw e;}
      // 03.09.2026, agents — LA SAISIE PART EN FILE AVEC LA VERSION QU'ELLE A
      // LUE. Sans elle, le rejeu ecrasait sans condition ce qu'un AUTRE avait
      // fait enregistrer pendant la coupure (banc speicher-warteschlange ③).
      // C'est la version d'AVANT la coupure qui compte, pas celle qu'une
      // lecture d'apres aurait rafraichie : elle voyage donc avec l'entree.
      if(teil&&!tot&&(teil.ohneGeste?verweigert||!teil.dok:teil.nurAnhang&&verweigert)){memZurueck(key,memGab,memVorher);ausstandErledigt(key,json,"ohne_geste_raus");h2bisHaltZurueck(key,h2bisVor);meldeSchreiben(key);throw e;}   /* R3.5.4 (EXT-25, Koordinator 17:43Z, Zusatz B) : une écriture SANS GESTE (dépôt d'ouverture) refusée sort de la file (le dépôt préventif « netz » compris) et la mémoire revient — ni timer ni démarrage ne la rejouent ; l'ouverture suivante recalcule  — 29.10.2026 (Koordinator #36 6498012217, H1 PRÜFER-6) : AUSSI au réseau coupé (rien n'est arrivé : l'appelant le sait, pas de Verlauf menteur) ; sauf une naissance de DOCUMENT (planFolger, einmalJeTab) qui garde sa file, et une session morte qui garde la sienne */ const warSchonNetz=warVorher;   /* R24-08 (M1.r24) : lu AVANT le dépôt préventif — une base laissée par une saisie sortie de la file (Verwerfen, garée, autre compte) ne sert plus */ausstandMerken(key,json,tot?"sitzung":verweigert?"verweigert":"netz");ausstandBasisMerken(key,spiegelLesen(key,undefined),warSchonNetz);
      // S50 (05.09) — À DÉFAUT DE LA VERSION LUE À L'INSTANT, CELLE QUI DATE
      // LE MIROIR SUR LEQUEL LA SAISIE A ÉTÉ COMPOSÉE. Sans elle, un
      // démarrage à froid sans réseau produisait une entrée de file SANS
      // attente — donc un rejeu inconditionnel, qui écrase (en-tête plus
      // haut, `spiegelStandLesen`).
      const gemerkt=ausstandErwartungMerken(key,versionen.get(key)||spiegelStandLesen(key));if(teil&&teil.dok){ficheBasisNachtragen(key,teil);fichenAbgelehnteDazu(key,h2bisVor,teil);}
      spiegel(key,json);   // l'écran garde ce que l'utilisateur vient de saisir
      // Le refus définitif est ANNONCÉ, après la mise en file : rien n'est
      // perdu, mais l'écran ne dira pas « enregistré » pour un « non » ferme.
      if(verweigert){meldeSchreiben(key);throw e;}
      // 03.09.2026, agents — « la file annonce “en attente” ce qu'aucun
      // rechargement ne retrouvera » (banc speicher-warteschlange ⑪). Quand le
      // localStorage est plein, `ausstandSchreiben` gardait la copie memoire et
      // se taisait : le bandeau comptait une saisie que la fermeture de l'app
      // emportait. La promesse du P8 (« survivre au rechargement ») n'est plus
      // tenue : on le dit a l'appelant, comme pour un binaire (n°416).
      if(!gemerkt){console.warn("[storage] Warteschlange nicht auf der Platte — nur im Speicher:",key);meldeSchreiben(key);throw e;}
    }
    meldeSchreiben(key);});}
  // 03.09.2026, agents — MODE LOKAL, DISQUE PLEIN : `sSet` se terminait sans
  // erreur et la saisie n'existait NULLE PART (banc speicher-warteschlange ⑨) —
  // `MEM` la garde, mais `sGet` en mode local ne le consulte jamais quand
  // `localStorage.getItem` repond. Une ecriture qui n'ecrit rien le dit.
  // Nuance mesuree le meme jour, et elle compte : SANS localStorage du tout
  // (rendu serveur, banc sans DOM), `sGet` retombe deja sur `MEM` — la valeur
  // est relisible, rien n'est perdu, il n'y a donc rien a annoncer. Ce qui se
  // dit, c'est le disque qui EXISTE et qui REFUSE : la relecture rend alors le
  // fallback, et personne d'autre ne le dirait.
  if(typeof localStorage==="undefined"){meldeSchreiben(key);return;}
  try{localStorage.setItem(key,JSON.stringify(val));}
  catch(e){meldeSchreiben(key);throw e;}
  meldeSchreiben(key);}

// ---------- FILE D'ATTENTE HORS LIGNE (P8) ----------
//  Sur un chantier, le réseau tombe. Ce qui est saisi doit survivre au tunnel,
//  au rechargement de la page et à la fermeture de l'app — sinon on demande
//  aux gens de tout retaper, et ils cessent de saisir.
//
//  UNE ENTRÉE PAR CLÉ, jamais un journal : si la même clé est réécrite dix
//  fois hors ligne, seule la DERNIÈRE valeur compte — c'est l'état, pas
//  l'historique, qu'on veut rétablir. Rejouer les dix serait plus lent et
//  donnerait exactement le même résultat.
const AUSSTAND_KEY="ausstand:schreiben";
let ausstandCache=null;let ausstandRoh;   // H2 · 934 : le texte du disque derrière la copie mémoire

function ausstandLesen(){
  if(ausstandCache&&!plattePruefen(AUSSTAND_KEY,ausstandRoh,ausstandAufPlatte))return ausstandCache;   // H2 · 934 : un autre onglet a changé la file → relue (fin du fichier)
  try{const v=localStorage.getItem(AUSSTAND_KEY);ausstandRoh=v;ausstandCache=v?JSON.parse(v):{};}
  catch{ausstandCache={};}
  outboxAnstossen();
  return ausstandCache;
}
// 28.10.2026 · EXT-31 P06 — Schalter `v2:outbox_idb` (éteint par défaut) : la file
// vit en IndexedDB, une entrée par clé (lib/outboxIdb.js). Éteint, rien ne change.
let outboxGestartet=false;
function outboxAnstossen(){if(outboxGestartet)return;outboxGestartet=true;
  outboxStarten({key:AUSSTAND_KEY,lesen:()=>ausstandLesen(),setzen:(o)=>{ausstandCache=o;},
    lsSchreiben:(o)=>{try{const t=JSON.stringify(o);localStorage.setItem(AUSSTAND_KEY,t);ausstandRoh=t;ausstandAufPlatte=true;return true;}catch{ausstandAufPlatte=false;return false;}}});}
// 03.09.2026, agents — LE DISQUE A-T-IL PRIS LA FILE ? Le quota plein etait
// avale ici en silence, et `ausstehendeSchreibungen()` annoncait quand meme
// « en attente » : la copie memoire ne survit ni au rechargement ni a la
// fermeture, c'est-a-dire exactement les deux promesses du P8 ci-dessus.
let ausstandAufPlatte=true;
function ausstandSchreiben(o){
  ausstandCache=o;
  if(outboxSchreiben()){ausstandAufPlatte=true;return true;}   // EXT-31 P06 : Schalter allumé, IndexedDB prend la file
  try{const t=JSON.stringify(o);localStorage.setItem(AUSSTAND_KEY,t);ausstandRoh=t;ausstandAufPlatte=true;return true;}
  catch{ausstandAufPlatte=false;return false;/* quota : on garde au moins la copie mémoire */}
}
// ============================================================
//  03.09.2026, agents — LA FILE PORTE LE COMPTE QUI L'A PRODUITE (R24 · A10⑧).
//
//  MESURE (banc agenten-axe-r24-a2, A10⑧) : `AUSSTAND_KEY` est une clef
//  GLOBALE du téléphone, et `sitzungBeenden()` ne la touche pas. Sur un
//  téléphone de chantier qui passe de main en main, la saisie hors ligne de
//  l'homme d'AVANT repartait au démarrage suivant SOUS LA SESSION de celui
//  d'APRÈS — signée par quelqu'un qui ne l'a jamais tapée.
//
//  LA RÈGLE POSÉE. Chaque entrée porte l'identifiant du compte connecté à
//  l'instant de l'écriture (`konto`). Au rejeu, SEULES les entrées du compte
//  connecté partent. Celles d'un autre compte ne sont ni envoyées ni jetées :
//  elles sont GARÉES (`ausstand:fremd`, une case par compte), restent
//  visibles (`ausstehendeFremdeKonten()` → compte + nombre), et reviennent
//  dans la file active dès que CE compte revient. Un changement de compte ne
//  perd rien et ne mélange rien.
//
//  CE QUI NE CHANGE PAS. Sans compte connu (mode local, banc sans auth, page
//  d'avant ce jour), aucune entrée n'est marquée : la file se comporte
//  exactement comme avant. L'identité vient de `window.storage.kontoId()` —
//  ce module n'importe JAMAIS le client Supabase (défaut n°98).
// ============================================================
const AUSSTAND_FREMD_KEY="ausstand:fremd";
let fremdCache=null;let fremdRoh;   // H2 · 934
let letztesKonto=null;
/** Le compte connecté MAINTENANT, ou null si personne / si l'hôte ne sait pas. */
function kontoJetzt(){
  try{
    if(typeof window==="undefined"||!window.storage)return null;
    const f=window.storage.kontoId;
    if(typeof f!=="function")return null;
    const id=f.call(window.storage);
    return typeof id==="string"&&id?id:null;
  }catch{return null;/* un hôte qui jette ne fait pas tomber une écriture */}
}
/** 01.10.2026 · L6 — LE COMPTE CONNECTÉ, LU COMME LA FILE LE LIT. La Mappe du
 *  jour et la file des gestes sans réseau (lib/unterwegs-mappe.js) portent le
 *  compte qui les a produites, avec la MÊME source que la file P8 : une
 *  seconde lecture de l'identité finirait par dire un autre compte. */
export function kontoAktuell(){return kontoJetzt();}
function fremdLesen(){
  if(fremdCache&&!plattePruefen(AUSSTAND_FREMD_KEY,fremdRoh,true))return fremdCache;   // H2 · 934
  try{const v=localStorage.getItem(AUSSTAND_FREMD_KEY);fremdRoh=v;fremdCache=v?JSON.parse(v):{};}
  catch{fremdCache={};}
  return fremdCache;
}
// Le dépôt ne vit QUE sur le disque : la copie mémoire n'est prise qu'une fois
// l'écriture acceptée. Sinon l'entrée serait comptée deux fois — garée ici et
// toujours dans la file active, qu'on n'a alors pas le droit de vider.
function fremdSchreiben(o){
  try{const t=JSON.stringify(o);localStorage.setItem(AUSSTAND_FREMD_KEY,t);fremdRoh=t;fremdCache=o;return true;}
  catch{return false;/* quota : on ne GARE rien, donc on ne retire rien */}
}
/** Remet la file active en face du compte connecté : ce qui est à un autre
 *  sort, ce qui est à lui revient. Rendu : l'identifiant du compte, ou null. */
function kontoAngleichen(){
  const id=kontoJetzt();
  if(!id||id===letztesKonto)return id;
  const aktiv={...ausstandLesen()};
  const fremd={...fremdLesen()};
  let fremdGeaendert=false,aktivGeaendert=false;
  for(const k of Object.keys(aktiv)){
    const kt=aktiv[k]&&aktiv[k].konto;
    if(!kt){if(!h2Geparkt(aktiv[k])){aktiv[k]={...aktiv[k]};kontoUnbekanntParken(aktiv[k]);aktivGeaendert=true;}continue;}if(kt===id)continue;   // H2-ter · 3/6 : sans signature = GARÉE (konto_unbekannt), jamais rangée sous le compte connecté ni dans un dépôt « ? »
    fremd[kt]={...(fremd[kt]||{}),[k]:aktiv[k]};fremdGeaendert=true;
  }
  const meins=fremd[id];
  if(meins&&Object.keys(meins).length){
    for(const [k,e] of Object.entries(meins)){
      const da=aktiv[k];
      // UNE entrée par clé (n°404) : la plus RÉCENTE fait foi, comme partout ici.
      if(!da||((e&&e.ts)||0)>=((da&&da.ts)||0)){aktiv[k]=rueckkehrGeschuetzt(e)?e:kontoRueckkehrParken(e);aktivGeaendert=true;}   // H2-ter · 1 : revenue GARÉE (konto_rueckkehr) — jamais renvoyée seule, sans regard · PR-off-c-01 (11.11.2026) : SAUF celle qui porte sa version attendue (envoi conditionnel + fusion la protègent comme toute saisie hors ligne)
    }
    delete fremd[id];fremdGeaendert=true;
  }
  // Le dépôt est écrit AVANT le retrait : si le disque refuse, rien ne sort de
  // la file active — donc rien n'est perdu, et le garde du rejeu suffit.
  if(fremdGeaendert&&!fremdSchreiben(fremd))return id;
  if(fremdGeaendert)for(const k of Object.keys(aktiv)){
    const kt=aktiv[k]&&aktiv[k].konto;
    if(kt&&kt!==id){fileJournal("fremd_geparkt",k,aktiv[k]);delete aktiv[k];aktivGeaendert=true;}
  }
  if(aktivGeaendert)ausstandSchreiben(aktiv);
  letztesKonto=id;
  return id;
}
/** Ce qui attend pour un AUTRE compte — pour le DIRE, sans jamais l'envoyer.
 *  Rendu : [{ konto, anzahl }]. */
export function ausstehendeFremdeKonten(){
  const id=kontoAngleichen();
  const zaehler={};
  for(const [kt,eintraege] of Object.entries(fremdLesen())){
    const n=eintraege?Object.keys(eintraege).length:0;
    if(n&&kt!==id)zaehler[kt]=(zaehler[kt]||0)+n;
  }
  // Ce que le disque n'a pas pu garer reste visible là où il est.
  for(const e of Object.values(ausstandLesen())){
    const kt=e&&e.konto;
    if(kt&&kt!==id)zaehler[kt]=(zaehler[kt]||0)+1;
  }
  return Object.entries(zaehler).map(([konto,anzahl])=>({konto,anzahl}));
}
// ============================================================
//  04.09.2026, ronde ABC — LA COUPURE DU REJEU SE DIT, SANS SE REMETTRE
//  DANS LA FILE QU'ELLE VIENT DE VIDER (liste B, [lib]).
//
//  CE QUI ETAIT MESURE. `ausstandSendenIntern` s'ARRETE sur une session
//  morte (`break`, n°339) et RETIENT sur une collision — deux coupures qui
//  laissent des saisies non parties. Aucune n'ecrivait une ligne de Verlauf :
//  le seul temoin etait un `console.warn` que personne ne relit, et le
//  bandeau « n Aenderungen warten », qui ne dit ni QUAND ni POURQUOI le rejeu
//  s'est arrete.
//
//  ET LE PIEGE QUI EXPLIQUE POURQUOI ELLE N'Y ETAIT PAS. `logEreignis` ecrit
//  `state:eventlog` par `sSet` — c'est-a-dire par le MEME chemin qui, hors
//  ligne ou sur une session morte, met en file. Tracer la coupure DANS la
//  boucle remettrait donc un evenement dans la file qu'on est en train de
//  vider : au rejeu suivant, `state:eventlog` echoue, on trace, on remet —
//  une file qui ne peut plus jamais se vider, et qui GROSSIT d'un cran a
//  chaque tentative. Une trace qui fabrique la panne qu'elle raconte.
//
//  LES DEUX REGLES, et le banc les joue toutes les deux :
//   ① la ligne s'ecrit APRES la boucle, quand la file est deja dans son etat
//     final : elle raconte un fait accompli, elle n'y participe pas ;
//   ② pendant cette ecriture-la, `state:eventlog` N'ENTRE PAS dans la file
//     (`spurOhneWarteschlange`). Elle reste ecrite en memoire et au miroir —
//     donc RELISIBLE a l'ecran Verlauf — mais elle ne partira pas au serveur,
//     et elle ne fera pas naitre le cycle. Le fait est DIT (`console.warn`),
//     jamais avale.
//  LE COUT, NOMME : une ecriture de `state:eventlog` venue d'ailleurs et
//  tombee EXACTEMENT dans cette fenetre (le temps d'un `import()` et d'un
//  `sSeriell`) ne serait pas mise en file non plus. C'est etroit, c'est dit
//  ici, et c'est infiniment moins grave qu'une file qui ne se vide plus.
// ============================================================
let spurOhneWarteschlange=0;
/** Le journal de la maison, nomme ici EN CLAIR : `storage.js` est la primitive
 *  la plus basse et n'importe jamais `verlauf.js` en statique (cycle, cf.
 *  l'en-tete de `ausstandSpur`). La clef voyage donc comme les autres `state:`
 *  de ce fichier ; `echteKey` peut la prefixer (monde demo), d'ou `endsWith`. */
const VERLAUF_KEY="state:eventlog";
const istVerlaufKey=(key)=>String(key||"").endsWith(VERLAUF_KEY);
function ausstandMerken(key,json,grund="netz",erwartung=undefined,vorab=false){   // H2 · 819 : `vorab` = dépôt pré-réseau / pagehide, sans lecture de départ
  // Les binaires ne passent pas par la file : un PDF de 4 Mo la ferait tomber
  // entière, et avec elle tout ce qui attendait.
  if(SPIEGEL_AUS(key))return true;if(CACHE_WARTET_NICHT(key))return true;
  // Ronde ABC ② — la ligne qui RACONTE la coupure n'entre pas dans la file
  // qu'elle raconte. Dit, jamais avalé.
  if(spurOhneWarteschlange>0&&istVerlaufKey(key)){
    console.warn("[storage] Abbruch-Spur bleibt lokal — sie geht NICHT in die Warteschlange:",key);
    if(erwartung!==undefined)ausstandErwartungMerken(key,erwartung);return true;
  }
  const konto=kontoAngleichen();
  const o={...ausstandLesen()};
  // n°404 : UNE entrée par clé, et la cause de la DERNIÈRE écriture fait foi.
  const vor=o[key];if(vor&&h2Geparkt(vor)&&vor.json!==json&&!korbAnhaengen(key,{...vor,verworfenAm:Date.now(),verworfenGrund:H2_UEBERHOLT,verworfenVon:null,gesehen:false}))console.warn("[storage] Papierkorb voll — die zurückgehaltene Eingabe wird von der neuen ersetzt:",key);/* H2 · fusion tour 5 : Papierkorb plein → la NOUVELLE saisie entre quand même (comme ca85), jamais perdue en silence */o[key]={json,ts:vor&&vor.json===json&&Number.isFinite(vor.ts)?vor.ts:Date.now(),grund:BEKANNTE_GRUENDE.has(grund)?grund:"netz"};if(vorab)o[key].vorab=true;if(vor&&vor.entschieden&&vor.json===json){o[key].entschieden=true;if(vor.entschiedenAuf!==undefined)o[key].entschiedenAuf=vor.entschiedenAuf;}/* tour 7 : la décision survit au redépôt de la MÊME saisie */if(vor&&h2Geparkt(vor)&&vor.json===json){o[key].grund=vor.grund;o[key].geparkt=vor.geparkt;if(vor.rf)o[key].rf=vor.rf;}/* H2 · fusion (tour 2) : la MÊME saisie redéposée reste GARÉE — jamais rendue au rejeu sans décision */if(o[key].grund==="verweigert"&&!o[key].rf)o[key].rf=rechteFp();   // H2 · 819 : la MÊME saisie redéposée garde l'heure de sa décision (pagehide) · H2 · supabase.js:353 : la portée de lecture voyage avec la saisie (part, ou inconnue = part) · H2 · 888 : l'empreinte des droits du refus (fin du fichier)
  // R24/A10⑧ : la signature du compte, seulement quand elle est CONNUE.
  if(konto)o[key].konto=konto;else if(vor&&vor.konto&&vor.json===json)o[key].konto=vor.konto;/* h2-mineurs-reprise (S10) : la MÊME saisie déjà signée garde sa signature si la session tombe entre dépôt et catch */else kontoUnbekanntParken(o[key]);teilMerken(o[key],key,vor,json);/* H2-ter · 4 : la portée « part » (LUE) et sa base voyagent avec la saisie *//* H2-ter · 2 : sans compte connu, GARÉE (jamais envoyée sous le compte suivant) */{const alt=ausstandLesen()[key];const i=schreibQuittungAn()?(alt&&alt.intent&&alt.json===json?alt.intent:neueIntent()):null;if(i)o[key].intent=i;}/* EXT-33 S03 : l'intention naît au dépôt (même saisie, même intention) */if(ausstandLesen()[key]&&ausstandLesen()[key].entfernen)o[key].entfernen=ausstandLesen()[key].entfernen;{const a=ausstandLesen()[key];if(a&&a.fb&&a.json===json)o[key].fb=a.fb;}/* K4-NACHSPIELEN (r363.1) : la base des fiches reste avec la MÊME saisie */if(erwartung&&typeof erwartung==="object")o[key].erw={da:!!erwartung.da,v:erwartung.v==null?null:erwartung.v};   // W2 P06 (26.10.2026) : l'attente voyage dans le MÊME dépôt — une écriture de la file globale par saisie au lieu de deux (en ligne : dépôt + retrait, plus trois). SUITE NOMMÉE, pas cette vague : la file dans IndexedDB, une entrée par clef, avec reprise de la file `ausstand:schreiben` existante
  {const ok=ausstandSchreiben(o);h2bisMerkJournal(key,vor,o[key],vorab);return ok;}   // H2-bis · 3 : mise en file / remplacement au journal
}function ausstandEntfernenMerken(key,ent){const o={...ausstandLesen()};if(!o[key])return;const alt=o[key].entfernen;o[key]={...o[key],entfernen:{ids:[...new Set([...(alt?alt.ids:[]),...ent.ids])],grund:ent.grund!=null?ent.grund:alt?alt.grund:null}};ausstandSchreiben(o);}   // 3.5.4 (Listen-Wache) : la file garde les entrées annoncées — le rejeu repart par la geste, jamais par une écriture entière qui perd
// 03.09.2026, agents — LA VERSION LUE VOYAGE AVEC LA SAISIE (`erw`), et le
// rejeu l'oppose au serveur au lieu d'ecraser sans condition. Geste separe de
// `ausstandMerken` a dessein : l'appel ci-dessus est epingle mot pour mot par
// un banc voisin (n°404 ⑥ KETTE). Une entree d'avant ce jour n'a pas d'`erw` :
// elle repart comme avant.
function ausstandErwartungMerken(key,erwartung){
  const o=ausstandLesen();
  if(!o[key]||!erwartung||typeof erwartung!=="object")return ausstandAufPlatte;
  return ausstandSchreiben({...o,[key]:{...o[key],
    erw:{da:!!erwartung.da,v:erwartung.v==null?null:erwartung.v}}});
}
/** n°404/03.09 — changer la CAUSE d'une entrée sans toucher à sa valeur. */
function ausstandGrundSetzen(key,grund){
  const o=ausstandLesen();
  if(!o[key])return;
  const n={...o[key],grund};if(grund==="verweigert"){n.rf=rechteFp();delete n.rfFrei;}   // H2 · 888
  ausstandSchreiben({...o,[key]:n});
}
/** n°404 — la reconfirmation est un GESTE, jamais un effet de bord : seule
 *  une entrée retenue pour session morte se libère, et c'est l'appelant
 *  (l'écran, après que la personne a relu sa saisie) qui le dit. */
export function ausstandBestaetigen(key){
  const o=ausstandLesen();
  if(!o[key]||!HALTEGRUENDE.has(o[key].grund))return false;if(h2Geparkt(o[key])&&o[key].geparkt.ursache==="spur_zu_gross")return false;/* tour 5 · B-1 : jamais envoyée, décidée ou non */schleifeVergessen(key);   // H2-bis · M2 : la décision rouvre CINQ fusions, pas une infinité (tour 3 · m2 : seulement sur une entrée RETENUE)
  if(h2Geparkt(o[key])){const{geparkt,...rest}=o[key];ausstandSchreiben({...o,[key]:{...rest,...geparktKontoSignieren(rest),grund:"bestaetigt",entschieden:true,...(geparkt&&geparkt.ursache==="sensibel"?{meinsGilt:true}:{}),...(geparkt&&geparkt.sv!==undefined?{entschiedenAuf:geparkt.sv}:{})}});/* tour 5 · (3) : décidée SUR cette version du serveur */meldeSchreiben(key);return true;}   // H2 · fusion tours 6-7 : décider sur une entrée GARÉE = « bestaetigt » comme ca85 (servie à l'écran), erw gardée et marque `entschieden` : une collision passe par la fusion à trois voies TRACÉE, jamais un upsert aveugle de la clé entière
  // 03.09.2026, agents — la reconfirmation EST le geste qui tranche. La version
  // lue avant la coupure a fait son travail : elle a ARRETE le rejeu aveugle et
  // fait revenir la personne sur sa saisie. La garder maintenant ferait refuser
  // l'envoi en boucle, pour un geste que quelqu'un vient d'assumer.
  const{erw,geparkt,...ohneErwartung}=o[key];void erw;void geparkt;   // H2 · fusion tour 5 : la décision efface aussi la marque `geparkt`
  ausstandSchreiben({...o,[key]:{...ohneErwartung,grund:"bestaetigt"}});
  return true;
}
// ============================================================
//  04.09.2026, ronde 7 · S97 — ABANDONNER UNE SAISIE RETENUE, SANS LA PERDRE.
//
//  CE QUI ÉTAIT MESURÉ (ronde-6-offen, [app-jsx]) : « AUCUNE PORTE
//  N'ABANDONNE une entrée retenue de la file ». `ausstandBestaetigen`
//  (ci-dessus) est le seul geste offert — REJOUER. Une saisie que le serveur
//  a REFUSÉE (`verweigert` : RLS, contrainte violée) ne repartira jamais :
//  la reconfirmer, c'est la faire refuser une seconde fois, et le bandeau
//  « 3 Änderungen warten » reste allumé pour toujours. La personne n'avait
//  aucun moyen de dire « celle-ci, je la laisse tomber » — sinon vider
//  localStorage, ce qui emporte tout le reste.
//
//  LA DOCTRINE DE LA MAISON S'APPLIQUE ENTIÈREMENT ICI. Une entrée de la
//  file EST une pièce qui porte de l'argent ou une preuve : c'est une
//  écriture que quelqu'un a tapée et que personne n'a encore lue. Elle ne
//  se `delete` donc pas — elle va au PAPIERKORB (`ausstand:papierkorb`),
//  d'où `ausstandWiederherstellen` la ramène. Ce qui est abandonné reste
//  relisible, et reste RÉCUPÉRABLE.
//
//  LES QUATRE RÈGLES, dans l'ordre où elles se posent :
//   ① SEULE une entrée RETENUE s'abandonne (`HALTEGRUENDE`). Ce qui attend
//     le réseau repart tout seul dès le prochain tunnel : l'abandonner
//     serait perdre une saisie que rien ne menace.
//   ② le MOTIF est obligatoire — abandonner une saisie est une décision.
//   ③ la ligne de Verlauf est écrite AVANT le retrait. Si le journal
//     tombe, rien n'est retiré : on ne jette pas ce qu'on n'a pas pu dire.
//   ④ le dépôt est écrit AVANT le retrait (même discipline que
//     `kontoAngleichen`, l.520) : quota plein → l'entrée reste dans la file.
//
//  LE JOURNAL, SANS CYCLE. `verlauf.js` importe CE module ; l'inverse en
//  static ferait de `storage.js` — la primitive la plus basse — un porteur
//  de `queryClient` et de `roles`. L'import est donc fait À L'APPEL, quand
//  le graphe est déjà monté : le module ne dépend de rien, la porte trace.
// ============================================================
const AUSSTAND_KORB_KEY="ausstand:papierkorb";
let korbCache=null;let korbListenCache=null;let korbRoh;   // H2 · 934
// K1-BAU-MAT3 · 31.10.2026 (Auflage M1, Deploy) — LE PAPIERKORB EN LISTE PAR CLÉ, comme `ueberschriebeneWerte`.
// Avant : `korb[key] = eintrag` — une deuxième mise de côté de la même clé écrasait la première (Prod 30.10 : 3 × state:material,
// seule la dernière restait). Désormais chaque clé porte la LISTE de ses entrées, la plus récente en dernier ; une ancienne
// valeur unique se lit comme une liste d'un seul élément. Sur le disque, une liste d'UN élément reste écrite comme avant
// (l'objet seul : rien ne change tant qu'il n'y a qu'une entrée). Rien n'est jamais retiré d'autre que l'entrée qu'on règle.
function korbListenLesen(){
  if(korbListenCache&&!plattePruefen(AUSSTAND_KORB_KEY,korbRoh,true))return korbListenCache;   // H2 · 934
  korbCache=null;let o;
  try{const v=localStorage.getItem(AUSSTAND_KORB_KEY);korbRoh=v;const x=v?JSON.parse(v):{};o=x&&typeof x==="object"&&!Array.isArray(x)?x:{};}
  catch{o={};}
  const l={};
  for(const k of Object.keys(o)){const x=o[k];const a=(Array.isArray(x)?x:[x]).filter((e)=>e&&typeof e==="object");if(a.length)l[k]=a;}
  korbListenCache=l;return l;
}
/** La vue d'avant : clé → l'entrée la PLUS RÉCENTE (tous les lecteurs d'avant restent tels quels). */
function korbLesen(){
  const l=korbListenLesen();   // H2 · 934 : d'abord la fraîcheur du disque (remet korbCache à null s'il a changé)
  if(korbCache)return korbCache;const o={};
  for(const k of Object.keys(l))o[k]=l[k][l[k].length-1];
  korbCache=o;return o;
}
function korbListenSchreiben(l){
  const roh={};for(const k of Object.keys(l))if(l[k]&&l[k].length)roh[k]=l[k].length===1?l[k][0]:l[k];
  try{const t=JSON.stringify(roh);localStorage.setItem(AUSSTAND_KORB_KEY,t);korbRoh=t;korbListenCache=l;korbCache=null;return true;}
  catch{return false;/* quota : on ne DÉPOSE rien, donc on ne retire rien */}
}
/** Écrit la vue « la plus récente par clé » : une clé présente remplace SA dernière entrée, une clé absente perd SA dernière
 *  entrée seulement (Wiederherstellen) — les entrées plus anciennes de la même clé restent. */
function korbSchreiben(o){
  const alt=korbListenLesen();const l={};
  for(const k of new Set([...Object.keys(alt),...Object.keys(o)])){
    const a=alt[k]||[];
    if(o[k]&&typeof o[k]==="object")l[k]=a.length?[...a.slice(0,-1),o[k]]:[o[k]];
    else if(a.length>1)l[k]=a.slice(0,-1);
  }
  return korbListenSchreiben(l);
}
/** M1 — dépose UNE entrée de plus sous la clé, sans toucher les précédentes. */
function korbAnhaengen(key,eintrag){const alt=korbListenLesen();return korbListenSchreiben({...alt,[key]:[...(alt[key]||[]),eintrag]});}
/** Le Papierkorb complet : clé → liste (copie), la plus récente en dernier. */
export function papierkorbListen(){const l=korbListenLesen();const o={};for(const k of Object.keys(l))o[k]=l[k].map((e)=>({...e}));return o;}
/** La ligne de Verlauf de la file — écrite par le journal de la maison, jamais
 *  par une copie locale de son format. Un journal indisponible JETTE : c'est
 *  l'appelant qui décide alors de ne rien retirer (règle ③). */
async function ausstandSpur(aktion,key,eintrag,grund,akteur){
  const{logEreignis}=await import("./verlauf.js");
  await logEreignis({domaene:"system",aktion,akteur:akteur||null,ref:key,grund:grund||null,
    vorher:(eintrag&&eintrag.grund)||"netz",
    nachher:aktion==="ausstand_verworfen"?"verworfen":"wartet",
    details:{key,konto:(eintrag&&eintrag.konto)||null,ts:(eintrag&&eintrag.ts)||null}});
}
/** S97 — abandonner explicitement une entrée RETENUE. Rendu :
 *  `{ok:true,key}` ou `{ok:false,fehler:"…"}` — jamais une exception muette,
 *  parce que l'appelant est un pied de menu, pas un repository. */
export async function ausstandVerwerfen(key,grund,akteur){
  const motiv=String(grund||"").trim();
  if(!motiv)return{ok:false,fehler:"Grund ist Pflicht — eine verworfene Eingabe wird niemandem angezeigt"};
  const id=kontoAngleichen();
  const o=ausstandLesen();
  const e=o[key];
  if(!e)return{ok:false,fehler:"Dieser Eintrag wartet nicht mehr"};
  // R24/A10⑧ : `kontoAngleichen` gare normalement ce qui est à un autre — mais
  // pas quand le disque a refusé de le garer (quota, l.520). Ce cas-là existe :
  // on ne décide pas du sort de la saisie de quelqu'un d'autre.
  if(e.konto&&id&&e.konto!==id)
    return{ok:false,fehler:"Dieser Eintrag gehört einem anderen Konto"};
  // ① ce qui attend le réseau repart seul : on ne l'abandonne pas.
  if(!HALTEGRUENDE.has(e.grund))
    return{ok:false,fehler:"Nur ein zurückgehaltener Eintrag wird verworfen — was auf das Netz wartet, geht von selbst"};
  // ③ la trace d'abord : ce qui n'a pas pu être dit n'est pas retiré.
  // La PHRASE reste entière (elle passe par tt() à l'écran) ; la cause
  // technique voyage à côté, dans `ursache` — jamais collée au message.
  try{await ausstandSpur("ausstand_verworfen",key,e,motiv,akteur);}
  catch(f){return{ok:false,fehler:"Verlauf nicht erreichbar — nichts wurde verworfen",
    ursache:String(f&&f.message||f)};}
  // ④ le dépôt d'abord : quota plein → l'entrée reste où elle est.
  if(!korbAnhaengen(key,{...e,verworfenAm:Date.now(),verworfenGrund:motiv,verworfenVon:akteur||null}))   // M1 : en liste, jamais par-dessus une entrée précédente
    return{ok:false,fehler:"Kein Platz im Papierkorb — der Eintrag bleibt in der Warteschlange"};
  const n={...o};delete n[key];fileJournal("verworfen",key,e,fileGrundHash(motiv));
  ausstandSchreiben(n);
  return{ok:true,key};
}
/** Ce que le Papierkorb de la file porte — pour le DIRE et pour le rendre.
 *
 *  R24/A10⑧ TIENT AUSSI ICI. Une saisie abandonnée garde la marque du compte
 *  qui l'a produite. Sur un téléphone de chantier qui passe de main en main,
 *  la montrer à CELUI D'APRÈS serait exactement le défaut que `ausstand:fremd`
 *  répare pour la file active : le pied de menu dirait « 3 verworfene
 *  Eingaben » avec les clés d'Osman sous les yeux d'Ibrahim, et le bouton
 *  « Wiederherstellen » remettrait dans SA file une saisie qu'il n'a jamais
 *  tapée. Ce qui appartient à un autre n'est ni montré, ni jeté : il reste au
 *  dépôt et revient quand SON compte revient.
 *
 *  Sans compte connu (mode local, banc sans auth, page d'avant ce jour),
 *  rien n'est marqué et rien n'est filtré — même doctrine que la file active. */
/** K3-FIX-BEISEITE · 29.10.2026 — ce que la file a mis de côté SEULE (refus de droit, `verweigertBeiseitelegen`) et que personne n'a encore vu : la Leiste le dit, avec la saisie (`json`) pour la copier. `beiseiteGesehen` éteint le mot, jamais l'entrée (elle reste au Papierkorb). */ const BEISEITE_GRUND="Vom Server abgelehnt (keine Berechtigung) — automatisch beiseitegelegt"; export function beiseiteGelegteSchreibungen(){const id=kontoAngleichen();return Object.entries(korbLesen()).filter(([,v])=>v&&v.verworfenGrund===BEISEITE_GRUND&&v.gesehen!==true&&(!v.konto||!id||v.konto===id)).map(([key,v])=>({key,json:typeof v.json==="string"?v.json:null,ts:v.ts||null,verworfenAm:v.verworfenAm||null,...(v.serverGrund?{serverGrund:v.serverGrund}:{})}));} export function beiseiteGesehen(key){const k={...korbLesen()};if(!k[key])return false;k[key]={...k[key],gesehen:true};const ok=korbSchreiben(k);if(ok)meldeSchreiben(key);return ok;} export function verworfeneSchreibungen(){
  const id=kontoAngleichen();
  return Object.entries(korbLesen())
    .filter(([,v])=>{const kt=v&&v.konto;return !kt||!id||kt===id;})
    .map(([key,v])=>({key,
      ts:(v&&v.ts)||null,verworfenAm:(v&&v.verworfenAm)||null,
      grund:(v&&v.verworfenGrund)||null,verworfenVon:(v&&v.verworfenVon)||null,
      konto:(v&&v.konto)||null}));
}
/** Ramener une entrée abandonnée dans la file. Elle revient RETENUE — jamais
 *  « prête à partir » : c'est le même geste qu'avant (`ausstandBestaetigen`)
 *  qui la relâchera, après que la personne a relu sa saisie. */
export async function ausstandWiederherstellen(key,akteur){
  const id=kontoAngleichen();
  const korb=korbLesen();
  const e=korb[key];
  if(!e)return{ok:false,fehler:"Dieser Eintrag liegt nicht im Papierkorb"};
  // R24/A10⑧ : on ne remet JAMAIS dans sa propre file la saisie d'un autre —
  // elle repartirait signée par quelqu'un qui ne l'a pas tapée.
  if(e.konto&&id&&e.konto!==id)
    return{ok:false,fehler:"Dieser Eintrag gehört einem anderen Konto"};
  const aktiv=ausstandLesen();
  if(aktiv[key])return{ok:false,fehler:"Für diesen Schlüssel wartet bereits eine neuere Eingabe"};
  try{await ausstandSpur("ausstand_wiederhergestellt",key,e,e.verworfenGrund||null,akteur);}
  catch(f){return{ok:false,fehler:"Verlauf nicht erreichbar — nichts wurde wiederhergestellt",
    ursache:String(f&&f.message||f)};}
  // Les trois marques du Papierkorb ne remontent pas dans la file : l'entrée
  // qui revient est celle qui était partie. (Même geste que `ausstandBestaetigen`
  // pour `erw` : on nomme ce qu'on écarte, au lieu de le taire.)
  const{verworfenAm,verworfenGrund,verworfenVon,...ohneKorb}=e;
  void verworfenAm;void verworfenGrund;void verworfenVon;delete ohneKorb.gesehen;ohneKorb.rfFrei=true;   // H2 · 888 : le geste de la personne relâche l'empreinte
  if(!ausstandSchreiben({...aktiv,[key]:ohneKorb}))
    return{ok:false,fehler:"Kein Platz in der Warteschlange — der Eintrag bleibt im Papierkorb"};
  const n={...korb};delete n[key];
  korbSchreiben(n);fileJournal("wiederhergestellt",key,ohneKorb,fileAkteurHash(akteur));   // H2-bis tour 3 · m5 (tour 4 · mi-4 : la personne HACHÉE)
  return{ok:true,key};
}

/** Retire l'entree de la file.
 *
 *  S085-4 — LE REJEU EFFACAIT UNE SAISIE PLUS RECENTE. Entre le moment ou le
 *  rejeu prend `o[key].json` et le moment ou il revient du reseau, l'ecran
 *  peut avoir garE une valeur NEUVE sous la meme clef (`sSet` hors ligne,
 *  `schreibungVormerken`). L'effacement sans condition emportait cette
 *  nouvelle valeur : elle n'etait jamais envoyee, et rien ne le disait.
 *
 *  `gesendetJson` — ce qui a REELLEMENT ete envoye — rend l'effacement
 *  conditionnel : l'entree ne part que si elle porte encore la meme valeur.
 *  Sans argument, le comportement d'avant (pour les appelants qui retirent une
 *  entree quelle qu'elle soit). */
const REJEU_HOERER=new Set();export function aufRejeu(f){REJEU_HOERER.add(f);return()=>REJEU_HOERER.delete(f);}function rejeuMelden(key,json){for(const f of[...REJEU_HOERER]){try{Promise.resolve(f(key,json)).catch((e)=>console.warn("[storage] rejeu",key,e));}catch(e){console.warn("[storage] rejeu",key,e);}}}function ausstandErledigt(key,gesendetJson=undefined,art="gesendet"){   // R3.4 (27.10.2026) : aufRejeu, à gauche sur cette ligne (storage.js est cité par numéro de ligne)
  const o=ausstandLesen();
  if(!o[key])return;
  if(gesendetJson!==undefined&&o[key].json!==gesendetJson)return;
  const n={...o};delete n[key];if(art==="gesendet")GESENDET_AM.set(key,zeileUhr());basisVergessen(key);fileJournal(art,key,o[key]);   // H2-bis · 3 : la sortie au journal
  ausstandSchreiben(n);
}

// ============================================================
//  05.09.2026 · S10 (confirmation KONF2) — LE DERNIER SOUFFLE N'ÉCRIT PAS
//  SUR LE RÉSEAU : IL DÉPOSE.
//
//  MESURÉ À L'ÉCRAN, trois lauf de suite (S10.confirm.json, repariert[1]) :
//  un nom posé sur une cellule vide du Kasten « BS-KETTE-NORD », Tab, puis
//  rechargement IMMÉDIAT — le nom n'est nulle part au retour. La file du
//  matin (src/lib/schreibfile.js) VIDAIT pourtant bien : `pagehide` →
//  `spuelen()` → `writeWeek` → `sSet`. Elle vidait dans le vide.
//
//  LA CAUSE, ET ELLE EST DE NATURE. `sSet` en mode équipe attend l'hôte —
//  `await window.storage.set …` : une requête RÉSEAU. Une requête lancée
//  PENDANT `pagehide` meurt avec le document — le navigateur détruit la page
//  sans l'attendre, la promesse n'est jamais reprise, et le `catch` qui met
//  en file (P8, « hors ligne — mis en attente ») n'est pas atteint non plus.
//  Le dernier souffle empruntait donc le SEUL chemin qu'un dernier souffle
//  ne peut pas prendre. Rien n'était perdu par la faute du réseau : c'est la
//  page qui partait avant lui.
//
//  LE REMÈDE EXISTE DÉJÀ DANS CETTE MAISON : on ne tente pas le réseau, ON
//  DÉPOSE. `localStorage` est SYNCHRONE — il est écrit avant que la page ne
//  meure, par construction. La saisie entre dans la file P8 exactement comme
//  un tunnel l'y met, la version lue voyage avec elle (n°404 / 03.09), et
//  `ausstandBeimStart()` la renvoie au chargement suivant. Le miroir garde
//  ce que la personne vient de taper : elle le REVOIT au rechargement au
//  lieu de le chercher.
//
//  ET SI LA PAGE SURVIT (arrière-plan, démontage d'écran) ? L'écriture
//  réseau part quand même juste après ; quand elle aboutit, `ausstandErledigt`
//  retire l'entrée — le dépôt ne fait jamais doublon.
//
//  CE QUE ÇA NE FAIT PAS : ni binaire (n°416 — un PDF n'attend pas), ni
//  démo, ni mode local (là, `sSet` écrit `localStorage` en synchrone : le
//  dernier souffle n'a jamais rien perdu).
// ============================================================
/** Déposer MAINTENANT, sans réseau et sans `await`, ce qu'une page qui s'en
 *  va n'aura pas le temps d'envoyer. Rendu : `true` si le disque a pris. */
export function schreibungVormerken(rohKey,val){
  if(DEMO||!istTeamModus())return false;
  const key=echteKey(rohKey);
  if(SPIEGEL_AUS(key))return false;if(CACHE_WARTET_NICHT(key))return false;          // n°416 : un binaire n'attend pas
  let json;
  try{json=JSON.stringify(val);}catch{return false;}
  // n°428 — une clé que le serveur a refusée et que rien n'a relue depuis ne
  // repart pas toute seule : elle attend un geste (`ausstandBestaetigen`),
  // exactement comme dans `sSet`. On la GARDE, on ne l'arme pas.
  const grund=(nachKollision.has(key)&&!versionen.has(key))?"kollision":"netz";
  const gemerkt=ausstandMerken(key,json,grund,versionen.get(key)||spiegelStandLesen(key),true);   // H2 · 819 : dépôt sans lecture de départ, marqué
  // W2 P06 (26.10.2026) : la version lue entre dans le dépôt ci-dessus, en une seule écriture de la file.
  spiegel(key,json);   // l'écran retrouve au retour ce qui vient d'être tapé
  return gemerkt;
}

/** Ce qui attend encore d'être envoyé — pour le dire à l'utilisateur. */
export function ausstehendeSchreibungen(){
  // R24/A10⑧ : le bandeau compte ce qui attend POUR LE COMPTE CONNECTÉ. Ce qui
  // est à un autre est garé et se dit ailleurs (`ausstehendeFremdeKonten`).
  kontoAngleichen();
  const o=ausstandLesen();
  // n°404 : une entrée sans `grund` vient d'avant — un tunnel, elle repart seule.
  return Object.entries(o).map(([key,v])=>({key,ts:v&&v.ts||null,
    grund:(v&&v.grund)||"netz",wartetAufBestaetigung:h2Geparkt(v),...(h2Geparkt(v)?{geparkt:v.geparkt}:{}),   // H2 · fusion : seule une entrée GARÉE attend une décision ; le champ `geparkt` n'apparaît QUE sur elle (contrat R24 A13⑤ des autres entrées inchangé)
      // 22.10 : rien n'attend plus un OK (fin du fichier)
    // 03.09.2026, agents — ce qui n'a pas pu etre depose sur le disque ne
    // survivra pas au rechargement : la file le dit au lieu de le taire.
    nurImSpeicher:!ausstandAufPlatte}));
}

// 02.09.2026, agents — « ausstandSenden n'est pas réentrant : la même saisie
// part deux fois et se compte deux fois ». `Object.keys(o)` fige l'instantané
// de la file, et aucun verrou ne protégeait la fonction : les trois
// déclencheurs (l'écouteur `online`, `ausstandBeimStart`, le bouton « Jetzt
// senden ») pouvaient tomber dans le même tick — la vie d'un téléphone qui
// sort d'un tunnel pendant que l'app se recharge. Le rejeu étant un upsert
// INCONDITIONNEL, le second envoi ré-écrasait une écriture tierce arrivée
// entre les deux et faisait monter la version de DEUX pas pour un seul geste
// humain, ce que R08 §IV interdit nommément. UN SEUL envoi à la fois : celui
// qui arrive pendant qu'un autre travaille attend son résultat et n'envoie
// rien — il n'a donc rien envoyé à annoncer (gesendet:0).
let versandLaeuft=null;const UEBERHOLT=Symbol("ueberholt");
/** Rejouer la file. Rendu : { gesendet, offen }. Un échec ne vide jamais la
 *  file — ce qui n'est pas parti reste, et repartira au prochain essai. */
export async function ausstandSenden(){
  if(outboxIdbAn()){ausstandLesen();await outboxBereit();}   // EXT-31 P06 : la file chargée de la base avant de compter
  if(versandLaeuft){
    const r=await versandLaeuft.catch(()=>null);
    return{gesendet:0,offen:r?r.offen:ausstehendeSchreibungen().length,
      // S41 (KONF2) : celui qui se greffe sur un envoi en cours n'a rien envoyé,
      // mais il hérite du RÉSULTAT de cet envoi — y compris de ce qui l'a coupé.
      // Un geste humain plié dans un rejeu mort doit l'apprendre comme les autres.
      zurueckgehalten:r?r.zurueckgehalten:0,fremd:r?r.fremd||0:0,
      abbruchGrund:r?r.abbruchGrund||null:null,schonUnterwegs:true};
  }
  versandLaeuft=ausstandSendenIntern();
  try{return await versandLaeuft;}finally{versandLaeuft=null;}
}
/** Ronde ABC — la ligne de la COUPURE. Ecrite APRES la boucle (regle ①) et
 *  hors file (regle ②) : voir l'en-tete au-dessus de `ausstandMerken`.
 *  Elle ne jette JAMAIS : un journal indisponible ne doit pas transformer un
 *  rejeu partiel en echec — ce qui est parti est parti. */
async function ausstandAbbruchSpur(abbruch,ergebnis){
  spurOhneWarteschlange+=1;
  try{fileJournalAbbruch(abbruch);   // H2-bis · 3 : le journal local d'abord (un Verlauf injoignable ne le retient pas)
    const{logEreignis}=await import("./verlauf.js");
    await logEreignis({domaene:"system",aktion:"ausstand_nachsenden_abgebrochen",
      akteur:null,ref:abbruch.key||null,grund:abbruch.grund,
      vorher:"nachsenden",nachher:"abgebrochen",
      details:{key:abbruch.key||null,grund:abbruch.grund,
        gesendet:ergebnis.gesendet,offen:ergebnis.offen,
        zurueckgehalten:ergebnis.zurueckgehalten,fremd:ergebnis.fremd,retenues:fileRetenues()}});   // H2-bis · 3 : TOUTES les clés retenues, sans valeur
  }catch(e){
    console.warn("[storage] Abbruch des Nachsendens konnte nicht protokolliert werden:",
      String(e&&e.message||e));
  }finally{spurOhneWarteschlange-=1;}
}
async function ausstandSendenIntern(){
  if(DEMO||!istTeamModus())return{gesendet:0,offen:0};void spurNachholen();   // 22.10 : les lignes de Verlauf en attente repartent
  const konto=kontoAngleichen();
  const o=ausstandLesen();
  const keys=Object.keys(o);
  if(!keys.length)return{gesendet:0,offen:0};if(keys.some(istEventlogFamilie))await eventlogTuerLaden();   // PERF-0311 Zusatz ⑤ : la porte du journal posée AVANT le rejeu (verlauf = tables : vers verlauf_anhaengen, jamais vers le KV)
  const vorab=quittungenVorab(keys.filter(k=>o[k]&&!(o[k].konto&&o[k].konto!==konto)&&!HALTEGRUENDE.has(o[k].grund)).map(k=>[k,o[k]]));   // PR-off-l-01 (complément M2) : les quittances partent ENSEMBLE (6 à la fois), plus une à une devant chaque envoi
  let gesendet=0,zurueckgehalten=0,fremd=0;
  // Ronde ABC — CE QUI A COUPE LE REJEU, retenu ici et dit APRES la boucle.
  let abbruch=null;
  // ============================================================
  //  05.09.2026 — S89 · LE TUNNEL QUI SE COUPE AU MILIEU DU REJEU ETAIT MUET.
  //
  //  MESURE (S89, ligne « Verlauf » de son tableau d'impact : « la coupure est
  //  tracee, pas muette » ; signature d'echec nommee : « la coupure absente du
  //  Verlauf »). Deux coupures savaient se dire — la session morte (n°339) et
  //  la collision (n°428). La TROISIEME, celle que le recit joue et la plus
  //  frequente sur un chantier, ne disait RIEN : le rejeu part, la premiere
  //  saisie passe, le reseau lache a 07:05:40, les deux suivantes retombent
  //  dans le `catch` sans motif propre et restent en file marquees « netz ».
  //  La file etait juste, le bandeau etait juste — et le Verlauf ne portait
  //  aucune ligne. Personne ne pouvait relire, le lendemain, POURQUOI deux
  //  saisies etaient parties sept minutes apres la premiere.
  //
  //  LA REGLE, ETROITE EXPRES. On ne trace que le rejeu qui a COMMENCE puis
  //  s'est coupe : au moins une saisie partie (`gesendet>0`) ET au moins une
  //  tombee sur le reseau. Un tunnel qui DURE (rien ne part, tout echoue) n'est
  //  pas une coupure — c'est l'attente normale, elle repart seule, et le banc
  //  ④ de `agenten-bauB-abbruch-des-nachsendens` exige nommement qu'elle reste
  //  muette. Sans ce garde, chaque tentative sous un tunnel long ecrirait une
  //  ligne, et l'ecouteur `online` en ecrit une par transition.
  //
  //  La PREMIERE clef tombee fait foi (meme regle que la collision) : la ligne
  //  raconte l'ARRET, pas chaque clef. Une session morte ou une collision
  //  gardent la priorite — elles retiennent une saisie, ce que le reseau ne
  //  fait pas. Et `abbruch` n'est arme qu'APRES la boucle : la ligne s'ecrit
  //  hors file, sur un etat final (regles ① et ②).
  // ============================================================
  let netzFehler=null;
  for(const key of keys){
    // 03.09.2026, agents — RIEN NE PART SOUS LE MAUVAIS COMPTE (R24 · A10⑧).
    // `kontoAngleichen` a normalement déjà garé ces entrées ; ce garde tient le
    // cas où il n'a pas pu (disque plein) ou ne sait pas qui est là (personne
    // n'est connecté). Elles restent entières et repartiront pour LEUR compte.
    if(o[key]&&o[key].konto&&o[key].konto!==konto){fremd++;continue;}if(rejeuTorAn(key)&&await rejeuTorHaelt(key)){if(ausstandLesen()[key])zurueckgehalten++;continue;}   // CONF2-1 (21.11) : la porte du module avant le renvoi (fin du fichier)
    // K1-UMZUG-U1 KERN v2c (Review ③) : la porte de la ligne est PLUS BAS — derrière teilWartet, HALTEGRUENDE et quittungErledigt
    // n°404 : ce qu'une session morte a refusé ne repart pas seul. Il reste
    // dans la file (rien n'est perdu), visible (`wartetAufBestaetigung`), et
    // part au premier `ausstandSenden` qui suit `ausstandBestaetigen(key)`.
    /* QCM O3 : zu alt → festhalten, NICHT senden, und nicht in den Selbst-Erledigen-Zweig unten fallen (der fuehrt zusammen und SENDET). Sie wartet auf `ausstandBestaetigen`, wie eine Kollision. G5 : hinter dem Schalter offline:ausstand_verfall (AUS) — AUS bleibt der Rejeu genau der heutige. DIE REINE FRAGE KOMMT ZUERST, der Schalter danach — und das ist kein Geschmack : `ausstandVerfallAn()` liest ueber backendFlag.schalterAnGemerkt, und das ruft `ladeKonfig()`, das eine ASYNCHRONE Kartenlesung anstoesst. Bei jedem Rejeu gefragt, faerbte das einen Bank eines anderen Korridors rot (lib/__tests__/agenten-konf2-S10 : `window.storage` blieb stehen, `vormerkenWeek` gab true statt false — gemessen 14.11). So gefragt, wird der Schalter nur beruehrt, wenn wirklich eine Zeile zu alt ist. */ if(o[key]&&o[key].grund!=="veraltet"&&ausstandVeraltet(o[key])&&ausstandVerfallAn()){ausstandGrundSetzen(key,"veraltet");o[key]={...o[key],grund:"veraltet"};} if(o[key]&&o[key].grund==="veraltet"&&ausstandVerfallAn())continue; if(o[key]&&teilWartet(o[key]))continue;if(o[key]&&haltWegGeraeumt(key,o[key]))continue;/* H2 · 934 (tour 2 : AVANT la garde 888, qui sinon jetait au Papierkorb un cliché périmé et retirait de la file la saisie neuve d'un autre onglet) */if(o[key]&&o[key].grund==="verweigert"&&!rechteUnveraendert(o[key])){let sort="offen";try{sort=await ausstandSelbstErledigen(key,o[key],{schonAbgelehnt:true});}catch{/* la corbeille n'a pas pris : l'entrée reste en file, retenue */}if(sort!=="beiseitegelegt")zurueckgehalten++;continue;}   /* H2 · 888 : droits changés (ou inconnus) depuis le refus → PAS de nouvel essai : mise de côté (Papierkorb, visible, « Wiederherstellen »), sinon retenue en file */
    if(o[key]&&HALTEGRUENDE.has(o[key].grund)){try{if(await ausstandSelbstErledigen(key,o[key])==="gesendet")gesendet++;}catch(f){if(istSitzungTot(f)){sitzungTotMelden();ausstandGrundSetzen(key,"sitzung");abbruch={grund:"sitzung_tot",key};break;}if(!netzFehler)netzFehler=key;}continue;}
    try{if(await quittungErledigt(key,o[key],vorab.get(key))){gesendet++;continue;}if(zeilenTuerZu(key)){try{if(await seriellSchreiben(key,()=>zeilenTuerNachsenden(key,ausstandLesen()[key]))){gesendet++;continue;}}catch(f){if(f&&f.kollision){zeileBasisVerwerfen(key);ausstandGrundSetzen(key,"kollision");zurueckgehalten++;continue;}if(istSitzungTot(f)){sitzungTotMelden();ausstandGrundSetzen(key,"sitzung");abbruch={grund:"sitzung_tot",key};break;}if(istVerweigert(f)){if(teilSchluessel(key))teilVerweigertMerken(key,f);else ausstandGrundSetzen(key,"verweigert");zurueckgehalten++;if(!abbruch)abbruch={grund:"verweigert",key};console.warn("[storage] Zeilen-Tür lehnt ab — nicht erneut automatisch:",key);continue;}if(!netzFehler)netzFehler=f;continue;}}   /* PERF-0311 Zusatz ④ (03.11) : un refus définitif (42501/4xx) de la porte de la ligne n'est plus pris pour le réseau — la clé à part suit teil_verweigert (borné, bandeau), les autres sont retenues « verweigert » */   // EXT-33 S03 : arrivée malgré la borne → pas de rejeu contre soi-même · K1-UMZUG-U1 KERN : ce qui attend part ensuite par la porte de la ligne ; collision = la base d'attente tombe, l'entrée est retenue (v2c ③, fin du fichier)
      // 03.09.2026, agents — LE REJEU PORTE LA VERSION LUE, PLUS UN BOOLEEN.
      // `true` ne satisfaisait ni `erwartung.v != null` ni `erwartung.da`
      // (supabase.js l.113) : l'envoi retombait sur l'`upsert` INCONDITIONNEL
      // et effacait, sans un mot, le taux qu'un autre avait fait enregistrer
      // pendant la coupure. Mesure : 18 lu, 20 saisi dans le tunnel, 19 accorde
      // au bureau — au retour du reseau, le 19 disparaissait sous le 20.
      // Une entree d'avant ce jour n'a pas d'`erw` : elle repart comme avant.
      // n°460 ① — le rejeu passe par la MÊME file que `sSet` : sans elle, une
      // saisie de l'écran et le renvoi de la file partaient ensemble sur la
      // même clé, avec la même version, et l'une des deux se faisait refuser.
      // S085-4 : on retient CE qu'on envoie, pour ne retirer de la file que
      // cela — et pas une saisie arrivee entre-temps.
      const gesendetJson=o[key].json;
      const r=await seriellSchreiben(key,async()=>{await teilVorlesen(key);const jetzt=ausstandLesen()[key];if(!jetzt||jetzt.json!==gesendetJson)return UEBERHOLT;{const t=teilUmfangPruefen(key,false);if(t)return t;}/* H2-ter · 4 */if(teilOhneStand(key,jetzt)&&await teilOhneStandSenden(key,jetzt))return TEIL_VEREINT;/* MA-TELEFON 23.12 : jamais lue ici → ajoutée à la part du serveur (fin du fichier) */return o[key].entfernen&&typeof window.storage.setMitEntfernen==="function"?await window.storage.setMitEntfernen(key,o[key].json,o[key].erw&&o[key].erw.v!=null?o[key].erw:null,o[key].entfernen.ids,o[key].entfernen.grund):SCHRUMPF_SCHLUESSEL.test(key)&&typeof window.storage.dokSetzen==="function"?await dokumenteNachspielen(key,o[key].json,o[key].erw,o[key].fb):await window.storage.set(key,o[key].json,o[key].erw);});if(r===UEBERHOLT)continue;if(r===TEIL_VEREINT){gesendet++;continue;}if(r===TEIL_GEPARKT){zurueckgehalten++;continue;}if(r===TEIL_FUSION){if((await teilFusion(key))==="gesendet")gesendet++;else zurueckgehalten++;continue;}/* H2-ter · 4 : garée, ou décidée → fusion à trois voies sur la part lue, jamais un CAS de la part sur la valeur entière */   // r35 : la part d'abord (fin du fichier). R3.4 (Kraftstoff zu langsam) : `sSet` dépose AVANT le réseau ; le rejeu qui tombe pendant voyait ce dépôt et le RENVOYAIT (même valeur, même version → 2e PATCH à 0 ligne / PT409, puis fusion et 3e écriture). Jugé À SON TOUR dans la file de la clé, APRÈS la lecture de la part et juste avant l'envoi : ce que l'écriture vivante a déjà envoyé (ou remplacé) n'est plus à nous.
      // S50 (05.09) — le rejeu qui PASSE fait avancer la version du serveur.
      // Sans ce souvenir, une seconde saisie hors ligne sur la même clef
      // repartirait avec l'attente d'AVANT le rejeu et se ferait refuser pour
      // rien. Même geste que `sSet` quand l'écriture aboutit (ce chemin-ci ne
      // passe pas par lui).
      versionen.set(key,{da:true,v:r&&r.version!=null?r.version:null});if(MEM[key]!==undefined&&JSON.stringify(MEM[key])===gesendetJson)memVersion.set(key,versionen.get(key).v);
      spiegelStandMerken(key,versionen.get(key));if(r&&r.cas==="fiche"){versionen.delete(key);memUnsicher.add(key);nachKollision.add(key);ausstandErledigt(key,gesendetJson);await sGet(key);}   // A5 24.12 : retirée AVANT la relecture, qui poserait sinon la saisie déjà arrivée sur la liste neuve · EXT-28 D2 : le rejeu écrit par le CAS de la fiche — relire la clé
      sitzungWiederDa();       // ce chemin ne passe PAS par sSet : sans ceci, une
                               // file repartie laissait le garde armé, et la mort
                               // SUIVANTE ne se serait plus dite (trouvé au banc).
      ausstandErledigt(key,gesendetJson);rejeuMelden(key,gesendetJson);   // R3.4 : ce qui repart de la file se dit (planung : la semaine rejouée rejoint les tables, sans lecture qui répare)
      gesendet++;
    }catch(e){
      // n°339 — marteler une session morte ne renvoie rien : chaque clé
      // repartait en 401, en boucle, sans que personne ne le sache. On la
      // signale UNE fois et on s'arrête ; la file reste entière et repartira
      // après reconnexion.
      // Ronde ABC : l'arret est RETENU, pas trace ici — tracer dans la boucle
      // remettrait `state:eventlog` dans la file qu'on vide (en-tete plus haut).
      // ============================================================
      //  05.09.2026 · S41 (confirmation KONF2, ROUGE sur `repariert[3]`) —
      //  CE QUE LA SESSION VIENT DE REFUSER NE REPART PAS SEUL NON PLUS.
      //
      //  `sSet` gare la saisie avec sa cause (`ausstandMerken(key,json,
      //  tot?"sitzung":…)`, plus haut) : c'est la règle du n°404. CE chemin-ci
      //  — le REJEU — ne la tenait pas. Conséquence, sur le geste même que S41
      //  raconte : la personne clique « Prüfen & senden », `ausstandBestaetigen`
      //  met la file à « bestaetigt », le rejeu part, la session est TOUJOURS
      //  morte — et la clef restait « bestaetigt ». Donc : plus de
      //  `wartetAufBestaetigung`, plus de bouton « Prüfen & senden », plus la
      //  ligne « 1 wartet auf dein OK » — et un rejeu AUTOMATIQUE au prochain
      //  `online` contre une session morte, ce que le n°339 interdit nommément
      //  (« marteler une session morte »). Le mot du bandeau promet en outre
      //  « Die Eingabe wartet im Banner auf dein OK » : sans ce regarage, la
      //  promesse était fausse au moment même où elle s'affichait.
      //
      //  La règle vaut des DEUX côtés de la porte : une saisie qu'une session
      //  morte a refusée attend un geste. Elle est donc REGARÉE ici, avec la
      //  même cause (« sitzung », déjà dans `HALTEGRUENDE`), et comptée comme
      //  retenue — parce qu'elle l'est.
      // ============================================================
      if(istSitzungTot(e)){sitzungTotMelden();ausstandGrundSetzen(key,"sitzung");zurueckgehalten++;
        abbruch={grund:"sitzung_tot",key};break;}
      // 03.09.2026, agents — QUELQU'UN A ECRIT PENDANT LA COUPURE. Le serveur
      // refuse notre saisie : la rejouer sans condition serait le defaut n°428
      // en differe. Elle reste dans la file (rien n'est perdu), elle porte
      // desormais son motif, et — comme au n°404 — elle attend un geste
      // (`ausstandBestaetigen`) au lieu de repartir seule par-dessus l'autre.
      if(istKollision(e)&&e.ficheKonflikt){teilVerweigertMerken(key,{kollision:true});zurueckgehalten++;if(!abbruch)abbruch={grund:"kollision",key};console.warn("[storage] "+e.message+":",key);continue;}if(istKollision(e)){ausstandGrundSetzen(key,"kollision");try{if(await ausstandSelbstErledigen(key,{...o[key],grund:"kollision"},{serverStand:e.serverStand||null})==="gesendet"){gesendet++;continue;}}catch{/* repart seule au tour suivant */}zurueckgehalten++;
        // La collision RETIENT une saisie qui ne repartira plus seule : c'est
        // une coupure, même si la boucle continue. La PREMIÈRE fait foi — la
        // ligne raconte l'arrêt, elle ne compte pas les clés une à une.
        if(!abbruch)abbruch={grund:"kollision",key};
        console.warn("[storage] Kollision beim Nachsenden — wartet auf Bestaetigung:",key);continue;}
      if(istSchrumpfRefus(e))schrumpfRefusMelden(key);if(istVerweigert(e)&&teilSchluessel(key)){teilVerweigertMerken(key,e);zurueckgehalten++;if(!abbruch)abbruch={grund:"verweigert",key};continue;}if(istVerweigert(e)){let sort="offen";try{const da=ausstandLesen()[key];sort=await ausstandSelbstErledigen(key,{...(da&&da.json===o[key].json?da:o[key]),grund:"verweigert"},{schonAbgelehnt:true,fehler:e});}catch{/* la corbeille n'a pas pris : le filet prend la suite */}if(sort!=="beiseitegelegt"){ausstandGrundSetzen(key,"verweigert");zurueckgehalten++;if(!abbruch)abbruch={grund:"verweigert",key};console.warn("[storage] vom Server abgelehnt beim Nachsenden — wartet auf Bestaetigung:",key);}continue;}   /* ABW-REFUS-MUET-NACHSENDEN-01 : le filet, borné au cas où la corbeille n'a pas pris — voir en fin de fichier */
      // S89 — la clef reste en file avec son motif « netz » (rien n'est perdu,
      // rien n'est envoyé deux fois) ; on retient seulement LAQUELLE a lâché.
      if(!netzFehler)netzFehler=key;
    }
  }
  // S89 — LA COUPURE DU TUNNEL SE DIT, une fois la file dans son etat final.
  // Le garde `gesendet>0` fait toute la difference entre une coupure (le rejeu
  // avait commence) et un tunnel qui dure (il n'a jamais commence).
  if(!abbruch&&netzFehler&&gesendet>0)abbruch={grund:"netz",key:netzFehler};
  // ============================================================
  //  05.09.2026 · S41 (confirmation KONF2) — LE MOTIF DE L'ARRÊT SORT AUSSI
  //  PAR LA PORTE, il ne va plus SEULEMENT au journal.
  //
  //  `zurueckgehalten` mélange deux faits que l'appelant doit distinguer :
  //  ce qui était DÉJÀ garé et n'a même pas été tenté ce tour-ci (le
  //  `continue` de `HALTEGRUENDE`, plus haut) et ce que CE rejeu vient de
  //  retenir. Un bandeau qui lit le compte dit donc « ton geste a échoué »
  //  pour une saisie garée hier et jamais touchée — l'alarme criait sur un
  //  fait qui n'avait pas eu lieu — et se taisait, elle, quand la session
  //  mourait pendant le geste (rien n'incrémentait le compte sur ce chemin).
  //  `abbruchGrund` ne parle QUE de ce rejeu-ci : `sitzung_tot`, `kollision`,
  //  `netz`, ou `null` quand rien ne l'a coupé. Il est déjà calculé et déjà
  //  écrit au Verlauf ci-dessous — il n'est ni nouveau ni cher.
  // ============================================================
  const ergebnis={gesendet,offen:Object.keys(ausstandLesen()).length,zurueckgehalten,fremd,
    abbruchGrund:abbruch?abbruch.grund:null};
  // Ronde ABC, règle ① : la file est DÉJÀ dans son état final quand la ligne
  // s'écrit. Elle raconte un fait accompli, elle n'y participe pas.
  if(abbruch)await mitFrist(ausstandAbbruchSpur(abbruch,ergebnis),SPUR_FRIST_MS,undefined);   // borné : un Verlauf figé ne retient plus le rejeu (essai réel 22.10)
  return ergebnis;
}

// Le retour du réseau vide la file tout seul — personne n'a à y penser.
if(typeof window!=="undefined"&&window.addEventListener){
  window.addEventListener("online",()=>{
    ausstandSenden().then((r)=>{
      if(r.gesendet)console.info(`[storage] ${r.gesendet} Aenderung(en) nachgesendet`);
    }).catch(()=>{});
  });
}

// ============================================================
//  TEST 8 · DÉFAUT n°166 — AU DÉMARRAGE, PERSONNE NE ROUVRAIT LA FILE.
//
//  `online` est un événement de TRANSITION. Une application qui DÉMARRE déjà
//  en ligne n'en reçoit jamais — et c'est le cas le plus fréquent sur un
//  chantier : on saisit dans le tunnel, on ferme l'app, on la rouvre au
//  bureau. Mesuré en production le 15.08 : le bandeau annonçait « 2 Änderungen
//  warten — sie werden automatisch gesendet », et trente-quatre secondes plus
//  tard rien n'était parti. Le bouton « Jetzt senden » les envoyait aussitôt :
//  le chemin d'envoi était bon, c'est le DÉCLENCHEUR qui manquait.
//
//  Ce module ne peut pas s'en charger tout seul : il est ÉVALUÉ avant le
//  corps qui installe `window.storage` (défaut n°98). Appelé ici, à la
//  définition, il conclurait « pas de mode équipe » et ne ferait rien.
//  C'est donc l'application MONTÉE qui appelle ceci — une fois par page.
// ============================================================

/** La décision, séparée de son exécution pour qu'un test la lise sans DOM
 *  ni réseau : faut-il rouvrir la file MAINTENANT ? */
export function beimStartSenden({team=false,online=true,offen=0,schonGesendet=false}={}){
  if(schonGesendet)return false;      // une fois par page suffit
  if(!team)return false;              // mode local : rien n'attend un réseau
  if(online===false)return false;     // l'événement `online` s'en chargera
  return offen>0;                     // ne rien réveiller quand il n'y a rien
}

let startGesendet=false;
/** À appeler une fois l'app montée. Rendu : { gesendet, offen }. */
export async function ausstandBeimStart(){
  if(outboxIdbAn()){ausstandLesen();await outboxBereit();}   // EXT-31 P06
  const noch=beimStartSenden({
    team:istTeamModus(),
    online:typeof navigator==="undefined"?true:navigator.onLine!==false,
    offen:ausstehendeSchreibungen().length,
    schonGesendet:startGesendet,
  });
  if(!noch)return{gesendet:0,offen:ausstehendeSchreibungen().length};
  startGesendet=true;
  const r=await ausstandSenden();
  if(r.gesendet)console.info(`[storage] ${r.gesendet} Aenderung(en) beim Start nachgesendet`);
  return r;
}
// ---------- Écrasements concurrents (25.07) ----------
// Wortlaut : « la synchronisation des taches qui se passe au meme moment pour
// eviter au maximum les ecrasements … par l optimisation du code ».
//
// LE PROBLÈME. Chaque repository travaille en lire-modifier-écrire sur UN seul
// objet KV : `const S = await sGet(K); … await sSet(K, {...S, neu})`. Entre le
// `await sGet` et le `await sSet`, l'exécution rend la main. Si une seconde
// action part pendant ce temps, elle lit le MÊME état d'avant et le réécrit :
// la première disparaît sans bruit. Mesuré le 25.07 : sur cinq enregistrements
// lancés en même temps, **un seul** survivait — dans neuf domaines sur dix.
// Personne ne s'en apercevait : rien ne plante, la donnée manque, c'est tout.
// En équipe (deux écrans, une tablette de chantier), la fenêtre n'est plus de
// quelques microsecondes mais d'un aller-retour réseau.
//
// LE REMÈDE. Une file d'attente par clé : deux actions qui touchent le même
// magasin ne se chevauchent plus, la seconde relit ce que la première a écrit.
// Le corps des repositories n'a pas changé d'une ligne — c'est l'ENTRÉE qui
// est sérialisée. Les appels internes (`this.autreMethode()`) passent par
// l'objet brut, jamais par la file : aucune ré-entrance, donc aucun blocage.
//
// CE QUE LA FILE NE POUVAIT PAS FAIRE (06.08). Elle ne connaît qu'UN onglet.
// À deux écrans, les deux lisent le même état et le réécrivent : le premier
// disparaît, exactement comme avant, et aucune file locale n'y peut rien.
// D'où le compare-and-swap : l'écriture porte la version lue, le serveur la
// refuse si elle a bougé, et ON REJOUE ICI la mutation entière. La reprise
// vit dans la file — et non dans sSet — parce qu'il faut refaire la LECTURE
// aussi : rejouer la seule écriture réappliquerait l'état périmé, c'est-à-dire
// le bug qu'on prétend corriger.
// Combien de reprises ? Avec N navigateurs sur la MÊME clé au même instant, le
// dernier servi peut se faire refuser N−1 fois avant de passer. À 4 essais, le
// banc à cinq navigateurs échouait — mesuré, pas supposé. On monte à 10 : c'est
// gratuit quand personne ne se percute, et ça couvre largement le pire cas réel
// (deux planificateurs et une tablette de chantier sur la même semaine).
const KOLLISION_VERSUCHE=10;
async function mitWiederholung(key,fn,versuche=KOLLISION_VERSUCHE){   // R3.4 : `versuche` par magasin (Kraftstoff : 2 = relire une fois, rejouer une fois, jamais de boucle)
  for(let i=0;i<versuche;i++){
    const geste=gesteAuf(key);
    try{try{return await fn();}finally{gesteZu(key,geste);}}
    catch(e){
      if(istKollision(e))kollisionMerken(key);if(!istKollision(e)||i===versuche-1)throw e;   // 29.10 Kollisions-Spur (lib/kollisionSpur.js) : le NOM de la clé seul, Schalter AUS = rien
      versionen.delete(key);
      // Petit décalage croissant : deux clients qui se percutent ne repartent
      // pas au même instant pour se percuter encore.
      await new Promise(r=>setTimeout(r,25*(i+1)+Math.floor(Math.random()*25)));
    }
  }
}
// PR-dispo-c-08 (11.11.2026, M2.p-dispo-c, BLOQUANT) — LA VERSION EST CELLE DE LA LECTURE DU GESTE.
// `sSet` envoie `versionen.get(key)` ; toute lecture de l'onglet la reposait. Une relecture d'écran
// (signal temps réel → refetch) glissée entre le `sGet` d'un geste et son `sSet` (un `await` lent au
// milieu : Monatsabschluss) avançait la version attendue jusqu'à celle du collègue : le CAS passait avec
// une liste lue AVANT lui, sa ligne disparaissait, deux « ✓ ». Ici : pendant un geste `sSeriell`, la
// PREMIÈRE lecture de la clé PARTIE après l'ouverture du geste est celle du geste (elle pose la version) ;
// toute autre lecture qui revient pendant le geste range sa version à part (`park`), sans toucher celle
// du geste, et ne l'efface pas en tombant. À la fermeture, la version rangée n'est reprise que si elle est
// plus récente que celle qui reste. Une relecture partie AVANT le geste ne peut donc plus avancer sa
// version ; une lecture d'écran qui partirait avant celle du geste poserait au pire une version PLUS
// ANCIENNE : le CAS refuse, `mitWiederholung` relit et rejoue — jamais d'écrasement.
// Banc : src/__tests__/l-storage-1111/pr-dispo-c-08-version-der-gesten-lesung.test.js
const gesten=new Map();
function gesteAuf(key){const g={gelesen:false,park:null};gesten.set(key,g);return g;}
function gesteFremd(key){const g=gesten.get(key);if(!g)return null;if(!g.gelesen){g.gelesen=true;return null;}return g;}
function gesteZurueck(keys,fremde){keys.forEach((k,j)=>{const g=gesten.get(k);if(g&&fremde[j]===null)g.gelesen=false;});}   // la lecture groupée retombe sur `sGet` clé par clé : le geste rend sa place de lecteur
function standNeuer(a,b){const x=Number(a&&a.v),y=Number(b&&b.v);return Number.isFinite(x)&&Number.isFinite(y)&&x>y;}
function gesteZu(key,g){if(gesten.get(key)!==g)return;gesten.delete(key);const p=g.park;if(!p)return;const jetzt=versionen.get(key);if(!jetzt||standNeuer(p,jetzt))versionen.set(key,p);}
const schlangen=new Map();
export function sSeriell(key,fn){const versuche=arguments[2];   // R3.4 : 3e argument facultatif, le nombre d'essais du magasin (seriellesRepository `versuche`)
  const lauf1=()=>mitKvSperre("josan-kv-geste:"+key,()=>mitWiederholung(key,fn,versuche));   // PERF-0311 Zusatz ② : le geste entier, un onglet à la fois
  const vorher=schlangen.get(key)||Promise.resolve();
  const lauf=vorher.then(lauf1,lauf1); // un échec précédent ne bloque jamais la file
  // La file ne retient que l'ACHÈVEMENT, jamais l'erreur : sinon un rejet
  // non capturé remonterait à chaque maillon suivant.
  schlangen.set(key,lauf.then(()=>{},()=>{}));
  return lauf;
}
/** Sérialise les écritures d'un repository sur SA clé. `nurLesen` : méthodes
 *  laissées hors file (lectures pures, très fréquentes).
 *
 *  17.09.2026 — `wache` : LA GARDE DU DROIT, DEVANT LE MAGASIN. Elle vient de
 *  `lib/torwache.js` (`torWache("<bereich>")`) et rend un message de refus ou
 *  `null`. Elle est appelée AVANT le geste, avec le NOM de la porte, et le
 *  refus lève : rien n'est écrit, rien n'est tracé comme fait. Elle est posée
 *  ICI et non dans chaque geste parce qu'une vérification recopiée trois cents
 *  fois s'oublie à la trois-cent-unième. Elle ne touche pas les lectures, et
 *  hors session (pas de profil Dispo) elle se tait — voir l'en-tête de
 *  torwache.js. Sans l'option, ce wrapper est mot pour mot celui d'hier.
 *
 *  01.10.2026 · clause 301 — `verweigert(grund)` : LE REFUS DANS LA FORME DU
 *  MAGASIN. Certains magasins ne lèvent pas devant un refus : ils RENDENT un
 *  objet (`dokumentAblage` rend `{ refus: refus("keine_berechtigung", …) }`, et
 *  ses écrans comme ses bancs lisent `r.refus.code`). Leur passer la garde ici
 *  sans cette option aurait changé un refus rendu en exception levée. Fournie,
 *  la fonction reçoit le message de la garde et SA valeur est rendue à la place
 *  du geste — rien n'est écrit, exactement comme quand la garde lève. Absente,
 *  le refus lève comme hier : `new Error(fehler)`, même message, même chemin
 *  (banc `storage.serielles-verweigert`). Une valeur qui n'est pas une fonction
 *  est refusée à la construction : une option mal tapée ne doit pas se taire. */
export function seriellesRepository(key,repo,{nurLesen=[],wache=null,verweigert=null,still=[],versuche}={}){   // W4 · 27.10.2026 : `still` = gestes de fond, sautés sans trace sans le droit (torwache.js, fin)
  if(verweigert!=null&&typeof verweigert!=="function")
    throw new TypeError("seriellesRepository: verweigert doit être une fonction ("+key+")");
  const raus={};
  for(const name of Object.keys(repo)){
    const wert=repo[name];
    if(typeof wert!=="function"){raus[name]=wert;continue;}
    if(nurLesen.includes(name)){raus[name]=(...a)=>wert.apply(repo,a);continue;}
    raus[name]=(...a)=>sSeriell(key,()=>{
      if(wache){if(still.includes(name)&&wache.still&&wache.still(name))return {gesetzt:false,still:true};const fehler=wache(name);if(fehler){if(verweigert)return verweigert(fehler);throw new Error(fehler);}}
      return wert.apply(repo,a);
    },versuche);
  }
  return pontFrueh(raus);   // K7 25.12 : un geste fait avant le pont des Abläufe attend dans sa file
}
// ---------- Bascule tables (24.07) : Doppelschreiben par défaut ----------
// En mode ÉQUIPE, les repositories font AUSSI leur miroir tables (best-effort,
// jamais bloquant) à chaque écriture — le KV reste la vérité LUE tant que la
// recette v2:read_from=tables n'a pas validé le module. Kill-switch sans
// redéploiement : localStorage v2:write_to = "kv" coupe tous les miroirs.
// ROLLBACK 24.07 (Wortlaut : « tout les demenagement des kv tables … doit
// etre storniert par raport a la synchronisation pour chaque cathegorie ..
// tout revient centraliser comme avant le demenagement ») : le miroir vers
// les tables est COUPÉ par défaut. Le KV redevient l'unique magasin, comme
// avant la bascule. Réactivation volontaire, navigateur par navigateur :
//   localStorage.setItem("v2:write_to","tables")
// (les tables et le backfill restent en place pour refaire la bascule plus
//  tard — rien n'a été détruit.)
export function dualSchreiben(){
  if(DEMO||typeof window==="undefined"||!window.storage)return false;
  try{if(typeof localStorage!=="undefined"&&localStorage.getItem("v2:write_to")==="tables")return true;}
  catch{/* localStorage indisponible */}
  return false;
}
// ============================================================
//  01.10.2026 · F3 (update 14, clauses 218 a 220) — LA TROISIEME VALEUR DU
//  MEME DRAPEAU : « zeilen », l'ecriture LIGNE PAR LIGNE, ET D'ABORD.
//
//  POURQUOI UNE VALEUR DE PLUS, ET NON UN SENS NOUVEAU POUR « tables ».
//  `v2:write_to = "tables"` veut dire, depuis le 24.07, « le KV ecrit, puis
//  les tables recoivent une copie, best-effort ». Trois gardes mesurees
//  reposent sur CE sens-la, et le banc `f3-der-hebel-liest-und-spiegelt` les
//  epingle : le miroir part APRES le KV et jamais avant ; un KV refuse n'est
//  PAS miroite ; une ligne refusee ne fait pas echouer la saisie. Donner a
//  « tables » le sens inverse aurait efface ces trois gardes d'un mot.
//
//  « zeilen » DIT L'AUTRE MONDE, celui que la section F3 decrit : la LIGNE
//  est la source, le bloc est son miroir. Les lignes partent d'abord, un
//  echec de ligne JETTE (doctrine B), et le bloc se depose ensuite parce
//  qu'un lecteur le lit encore. Les deux valeurs ne se melangent pas, et
//  aucun poste ne change de comportement : la valeur par defaut reste
//  l'absence, donc `kv`.
//
//  AVANT DE BASCULER `read_from.verwaltung` A `tables`, LE DRAPEAU
//  D'ECRITURE DOIT VALOIR « zeilen », jamais « tables » : lire les lignes
//  pendant que le miroir avale ses echecs, c'est exactement le defaut que le
//  concept nomme — « une ecriture au KV suivie d'un miroir en echec
//  montrerait la valeur d'avant ».
// ============================================================
export function zeilenZuerst(){
  if(DEMO||typeof window==="undefined"||!window.storage)return false;
  try{if(typeof localStorage!=="undefined"&&localStorage.getItem("v2:write_to")==="zeilen")return true;}
  catch{/* localStorage indisponible */}
  return false;
}

// ============================================================
//  22.10.2026 · S010/S013 — UNE ÉCRITURE QUI NE RÉPOND JAMAIS TENAIT SA CLEF
//  POUR TOUJOURS, ET TOUT CE QUI SUIVAIT ATTENDAIT EN SILENCE.
//
//  MESURÉ À L'ÉCRAN (S1-bureau, `ist/diag-s010.json`, build index-DDW1eYaE.js)
//  sous `p-rolle-verwaltung` : « ＋ Typ » puis Speichern, et « Dokument
//  hinzufügen » puis Speichern, ne rendent AUCUN toast — ni succès ni erreur —,
//  aucune ligne n'apparaît, le formulaire reste ouvert, et le réseau ne porte
//  AUCUNE écriture vers `state:verwaltung`.
//
//  LA CAUSE. `seriellSchreiben` (plus haut) chaîne chaque écriture d'une même
//  clef sur `vorher.then(fn,fn)`. Un ÉCHEC ne bloque jamais la file — c'est
//  voulu, c'est écrit là-haut, et un banc voisin l'épingle. Mais une promesse
//  qui ne se tient pas n'est NI un succès NI un échec : `then` n'est jamais
//  appelé. Le maillon reste en cours pour toujours, `schreibSchlangen` garde
//  une promesse qui ne se résoudra jamais, et le maillon SUIVANT de cette clef
//  — le clic sur Speichern — attend un achèvement qui ne viendra pas.
//
//  QUE CELA ARRIVE N'EST PAS UNE SUPPOSITION : cette maison l'a déjà écrit
//  pour `pagehide` (« la promesse n'est jamais reprise, et le `catch` qui met
//  en file n'est pas atteint non plus »), et au staging
//  `plan_woche_schreiben` culmine à 7,46 s pour un budget serveur de 8 s.
//
//  LA BORNE EST POSÉE DANS LA FILE ELLE-MÊME, et non chez chaque appelant :
//  c'est le plus petit endroit qui tient les quatre exigences à la fois.
//   ① toute écriture en file reçoit une borne — les DEUX appelants de
//     `seriellSchreiben` en héritent, `sSet` comme le renvoi d'`ausstandSenden`
//     (un renvoi muet tenait la clef pour les saisies de l'écran) ;
//   ② à l'expiration, l'appelant reçoit une ERREUR qu'un écran sait montrer,
//     au lieu d'un silence dont il ne peut rien dire ;
//   ③ LA CLEF EST LIBÉRÉE : le maillon se tient enfin, donc `schreibSchlangen`
//     avance, donc le maillon de `sSeriell` se tient, donc la clef repart ;
//   ④ LA SAISIE N'EST JAMAIS LÂCHÉE (doctrine B). `status: 408` n'est ni une
//     collision (`istKollision` ne lit que le drapeau `kollision`), ni une
//     session morte, ni un refus — `istVerweigert` (en tête de ce fichier)
//     EXCLUT NOMMÉMENT 408, « un 408/429 reste un réessaie, donc un tunnel ».
//     Et le dépôt de `sSet` est fait AVANT la requête : la saisie attend déjà
//     dans `ausstand:*` quand la borne tombe, et repart seule au réseau.
//
//  AUCUNE SÉMANTIQUE DE COLLISION NE BOUGE, à la lettre : `istKollision`,
//  `mitWiederholung`, `KOLLISION_VERSUCHE`, `nachKollision`, `versionen` et
//  les chemins `kollision`/`sitzung`/`verweigert` sont intacts.
//
//  LE CHIFFRE, ET SA RAISON. Le budget du serveur est de 8 s (7,46 s mesurées
//  au staging pour ce budget). La borne est à ~4× ce budget : une écriture
//  lente mais RÉELLE n'est jamais coupée, et une écriture qui n'a pas répondu
//  après trente secondes n'arrivera plus. C'est l'ordre de grandeur que la
//  fenêtre « Problème CPU » a posé sur les écritures de son lot.
//
//  ⚠ ÉCRITE EN FIN DE FICHIER À DESSEIN, et appelée depuis la SEULE ligne
//  remplacée du corps : `storage.js` est cité PAR NUMÉRO DE LIGNE par les
//  artefacts du LAUF 4 (la reprise de collision y est épinglée à la ligne).
//  La poser près de `seriellSchreiben` aurait décalé toutes ces citations.
//
//  ELLE NE CRÉE AUCUN COMPTEUR SUR LE CHEMIN NORMAL : la montre est armée puis
//  ÉTEINTE dès que l'écriture se tient, dans un sens ou dans l'autre.
// ============================================================
const SCHREIB_FRIST_MS=30000;
const SCHREIB_FRIST_TEXT="Schreiben hat nicht geantwortet";
function mitSchreibFrist(lauf,key){
  let uhr=null;
  const aus=()=>{if(uhr!=null){clearTimeout(uhr);uhr=null;}};
  return Promise.race([
    Promise.resolve(lauf).then((w)=>{aus();return w;},(e)=>{aus();throw e;}),
    new Promise((_,ablehnen)=>{uhr=setTimeout(()=>{
      const e=new Error(SCHREIB_FRIST_TEXT+": "+key);e.status=408;e.frist=true;ablehnen(e);
    },SCHREIB_FRIST_MS);}),
  ]);
}

// ============================================================
//  21.10.2026 · X14 — LE MIROIR NE CHANGE PAS DE PROPRIÉTAIRE AVEC LE COMPTE.
//
//  ROUTAGE D'O1 (`ABW-X14-ACCOUNT-01`, mesuré à l'écran) : en changeant de
//  compte sur le même appareil, le miroir du compte précédent restait sur le
//  disque. `spiegel:` (l.162) et `spiegelstand:` (l.206) ne sont écrits QUE
//  dans ce fichier, et aucun export ne savait les oublier —
//  `spiegelAltlastenEntfernen` (l.148) est privée et ne vise que les tranches
//  `state:eventlog_archiv*`.
//
//  POURQUOI L'EFFACEUR EST ICI, ET PAS DANS LA COQUE. Balayer ces préfixes
//  depuis `AuthGate.jsx` ferait de la coque la TROISIÈME autorité sur un nom
//  qui n'en veut qu'une : le jour où le préfixe change, le balayage reste sur
//  l'ancien et n'efface plus rien, EN SILENCE. C'est le défaut dont
//  `geraete-schluessel.js` l.18-23 est né. L'effaceur appartient à l'écrivain.
//  `SPIEGELSTAND("")` est donc lu à sa source plutôt que recopié.
//
//  CE QU'ELLE NE TOUCHE PAS, ET C'EST LE POINT QUI COÛTE :
//   · `ausstand:*` — DOCTRINE B, une écriture échouée ne s'oublie pas. Elle
//     attend le réseau ; l'oublier perdrait la saisie d'un homme sur un
//     chantier, sans un mot. Le compte change, la file reste.
//   · les décisions propres à L'APPAREIL (`v2:write_to`, le drapeau
//     « nur dieses Gerät »…) : elles ne sont pas du miroir d'un compte.
//
//  LE BALAYAGE SE FAIT SUR UNE COPIE DES CLEFS. `localStorage.key(i)` lit un
//  index VIVANT : retirer pendant la boucle décale ce qui suit, et une clef
//  sur deux survivrait. La leçon est déjà écrite l.151-157, et elle vaut ici.
//
//  ⚠ ÉCRITE EN FIN DE FICHIER À DESSEIN. `storage.js` est cité PAR NUMÉRO DE
//  LIGNE par les artefacts du LAUF 4 (l.160, 235, 319, 329, 1003, 1215…) :
//  poser cette fonction à côté de `spiegel` aurait décalé seize citations.
//  Elle appartient à la famille du miroir ; sa place dans le fichier, non.
//
//  Elle rend le NOMBRE de clefs retirées — ce qu'elle a fait, pas ce qu'elle
//  comptait faire. Sans disque elle rend zéro et ne lève pas : un appareil
//  sans `localStorage` doit pouvoir se déconnecter quand même.
// ============================================================
export function spiegelVergessen(){
  if(typeof localStorage==="undefined")return 0;
  try{
    const praefixe=["spiegel:",SPIEGELSTAND(""),"josan:ma:letzter_plan","josan:ma:heute"];   /* MA-1 23.12 : les Schichten gardées pour une panne partent avec leur compte ; josan:ma:status_wartet (un geste pas encore envoyé) reste */
    const weg=[];
    for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);
      if(k&&praefixe.some((p)=>k.startsWith(p)))weg.push(k);}
    for(const k of weg)localStorage.removeItem(k);grossVergessen();
    return weg.length;
  }catch{return 0;}
}

// ============================================================
//  ABW-REFUS-SANS-STATUT-NOMME-HORS-LIGNE — UN REFUS NOMMÉ EST UN REFUS.
//  23.10.2026 · O4 · périmètre étendu par écrit (CONSIGNES §0 bis, 8aff7d93a)
//
//  Pourquoi la règle vit en haut et son explication ici : une soixantaine de
//  lignes de ce fichier sont citées par numéro dans les documents de la
//  campagne (`storage.js:19`, `:31`, `:40`, `:43`, …). La ligne 15 est donc
//  REMPLACÉE une pour une, et ce paragraphe s'ajoute après la dernière ligne,
//  où il ne bouscule rien.
//
//  LE DÉFAUT. `istVerweigert` ne reconnaissait un refus que par un `status`
//  4xx NUMÉRIQUE. Son propre commentaire nommait pourtant le cas — « RLS qui
//  refuse l'écriture à ce rôle (403 / 42501) » : il NOMMAIT 42501 et ne le
//  TESTAIT pas. Or supabase-js rend une erreur de base SANS `status` :
//  `{ code: "42501", message, details, hint }`. Elle tombait donc dans la
//  branche du tunnel, la saisie partait en file et se rejouait à chaque retour
//  de réseau, et la personne lisait « hors ligne » là où le serveur avait dit
//  NON.
//
//  CE N'EST PAS UNE INTENTION NEUVE : c'est celle que l'unique appelant
//  (`:754`) a déjà écrite, pour le cas que le prédicat manquait — « tout ce
//  qui n'était ni collision ni 401 tombait donc dans la branche du tunnel :
//  la file annonçait “rien n'est perdu” pour une écriture que le serveur avait
//  refusée POUR DE BON. Un refus définitif se dit à l'appelant. »
//
//  ET LA MAISON SAVAIT DÉJÀ LE RECONNAÎTRE : `istRechtRefus`
//  (`src/data/repositories/planung.js:506-511`) le fait par `42501` OU
//  « Keine Berechtigung ». Deux prédicats pour un même refus, et c'était le
//  plus permissif qui gardait la saisie en otage. Ils disent maintenant la
//  même chose — le banc le vérifie cas par cas, les deux côte à côte.
//
//  SANS IMPORT, à dessein : l'en-tête de ce fichier le demande (« la règle de
//  reconnaissance vit à côté, sans import, pour rester relisible »), et une
//  lib n'importe pas d'un repository.
//
//  CE QUI NE CHANGE PAS. Un 408 ou un 429 reste un « réessaie », un 401 reste
//  une session, un `Failed to fetch` reste un vrai hors ligne, et une session
//  morte garde le dernier mot (`!istSitzungTot`).
//
//  CE QUE JE N'AI PAS TOUCHÉ, ET QUI MÉRITE D'ÊTRE NOMMÉ — BLANC-O4-X05-06 :
//  une collision qui porte un `status` 4xx (par exemple 409) est classée
//  `verweigert` par ce prédicat, puisque `istSitzungTot` rend `false` sur
//  `e.kollision` et que 409 est dans la plage. Les deux motifs retiennent la
//  file (`HALTEGRUENDE`), donc rien n'est perdu ; mais ce n'est pas le même
//  mot, et ce n'est pas l'un des deux écarts qu'on m'a confiés. Mesuré par le
//  banc, pas corrigé.
//
//  Banc : src/lib/__tests__/sim5-x05-zwei-stille-verweigerungen.test.js
// ============================================================

// ============================================================
//  SIM5 · OPT-01 (23.10.2026, O4) — LIRE UNE FAMILLE DE TRANCHES SUR UNE
//  PLAGE, ET NON EN ENTIER.
//
//  `sGetPraefix` (l.468) ramène TOUTE la famille. Pour les deux familles du
//  journal — une tranche par jour, depuis le 08.10 — cela veut dire relire
//  des centaines de jours pour en montrer un mois. La requête correspondante
//  est la seule de l'app au-dessus de 100 ms au staging (`select key, value
//  from app_state where key like $1`, 213 appels, 274 ms de moyenne, 737 ms
//  au pire, relevée par la coordination principale dans pg_stat_statements).
//
//  CETTE PORTE EST UNE BORNE, PAS UN FILTRE QUI ARRIVE TROP TARD : quand le
//  backend sait la servir, les octets des jours non demandés NE PARTENT PAS
//  de la base. C'est ce que le banc OPT-01 compte.
//
//  LE REPLI EST COMPLET ET IL EST VOULU — trois cas y tombent, et dans aucun
//  rien ne se perd : le monde de DÉMONSTRATION, le poste en localStorage, et
//  le backend qui ne connaît pas encore la porte (un bundle antérieur, une
//  doublure de banc partielle). Dans ces trois cas on relit par préfixe, puis
//  on applique EXACTEMENT la même borne en mémoire : plus lent, jamais faux.
//  C'est le même choix que `sGetPraefix` fait à sa ligne 495, et pour la même
//  raison : « on le DIT, et l'appelant retombe sur ce qu'il sait faire ».
//
//  LES BORNES SE COMPARENT SUR LA QUEUE DE LA CLEF, c'est-à-dire sur ce qui
//  suit le préfixe — le jour. En monde DÉMO, `echteKey` préfixe tout par
//  `demo:` ; c'est `sGetPraefix` qui le retire déjà dans les clefs qu'il rend,
//  donc la queue se lit de la même façon des deux côtés du repli.
// ============================================================
export async function sGetBereich(rohPraefix, von, bis) { werteKontoAngleichen();
  const a = String(von == null ? "" : von), b = String(bis == null ? "" : bis);
  if (!a || !b || a > b) {
    throw new Error("sGetBereich : bornes absentes ou inversées : " + a + " … " + b);
  }
  const queue = (k) => String(k).slice(String(rohPraefix).length);
  const imBereich = (k) => { const t = queue(k); return t >= a && t <= b; };
  if (!DEMO && istTeamModus() && typeof window.storage.getBereich === "function") {
    const r = await window.storage.getBereich(echteKey(rohPraefix), a, b);
    sitzungWiederDa();
    const praefix = echteKey(rohPraefix);
    const zusatz = praefix.length - String(rohPraefix).length;
    const zeilen = [];
    for (const z of (r && Array.isArray(r.zeilen) ? r.zeilen : [])) {
      if (!z || typeof z.key !== "string" || z.value == null) continue;
      try {
        zeilen.push({ key: zusatz ? z.key.slice(zusatz) : z.key,
          wert: typeof z.value === "string" ? JSON.parse(z.value) : z.value });
      } catch { /* idem `sGetPraefix` : une tranche abîmée n'emporte pas la lecture */ }
    }
    return { zeilen, abgeschnitten: !!(r && r.abgeschnitten) };
  }
  const r = await sGetPraefix(rohPraefix);
  return { zeilen: r.zeilen.filter((z) => imBereich(z.key)), abgeschnitten: r.abgeschnitten };
}

// ============================================================
//  ABW-REFUS-MUET-NACHSENDEN-01 — LE REFUS ESSUYÉ AU REJEU SE DIT AUSSI.
//  23.10.2026 · SIM5 train 5, §9.3 « refus muets » (storage.js restait).
//
//  Pourquoi la règle vit dans la boucle et son explication ici : ce fichier
//  est cité par numéro de ligne (LAUF 4, campagne SIM5). La ligne du
//  commentaire « toujours hors ligne : on garde, on réessaiera » est donc
//  REMPLACÉE une pour une — le commentaire y reste, la règle le précède — et
//  ce paragraphe s'ajoute après la dernière ligne.
//
//  LE DÉFAUT. `sSet` classe déjà un refus de droit (`istVerweigert` : 403,
//  42501, « Keine Berechtigung ») : la saisie est gardée sous `verweigert`,
//  retenue (`HALTEGRUENDE`), et le bandeau la DIT (`haltGrundSatz`, cinq
//  langues). Le REJEU ne connaissait que la session morte et la collision :
//  un refus essuyé en renvoyant la file tombait dans la branche du tunnel.
//  La saisie gardait `netz` (ou `bestaetigt`, si la personne l'avait
//  relâchée), donc `wartetAufBestaetigung: false` — et EN LIGNE le bandeau
//  ne se lève plus pour une file automatique (OfflineLeiste, ordre du
//  16.10). `automatischSenden` la renvoyait toutes les dix secondes, refusée
//  à chaque fois, sans un mot. Le serveur avait dit NON ; l'écran disait
//  « elle partira toute seule ».
//
//  L'INTENTION ÉTAIT ÉCRITE DEUX FOIS DANS CE FICHIER : dans `sSet` (« un
//  refus définitif se dit à l'appelant, et il attend un geste au lieu de
//  repartir à chaque retour de réseau ») et dans S97 (« une saisie que le
//  serveur a REFUSÉE ne repartira jamais »). Le rejeu ne la tenait pas.
//
//  LE CORRECTIF EST LE GESTE DE LA COLLISION, MOT POUR MOT : motif posé sur
//  l'entrée, comptée retenue, première coupure nommée (`abbruchGrund:
//  "verweigert"`, écrite au Verlauf par `ausstandAbbruchSpur` comme les
//  autres). Rien n'est perdu : la saisie reste en file, et S97
//  (`ausstandVerwerfen`) ou « Prüfen & senden » restent les deux gestes.
//  Aucune phrase neuve : celle du bandeau existe dans les cinq langues.
//
//  CE QUI NE CHANGE PAS. L'ordre des trois tests garde la priorité : session
//  morte d'abord, collision ensuite (une collision à status 409 reste donc
//  une collision ici — BLANC-O4-X05-06 ne s'y applique pas), puis le refus.
//  Un 408 (la borne des trente secondes), un 429 et un `Failed to fetch`
//  restent un tunnel, et repartent seuls.
//
//  Banc : src/lib/__tests__/sim5-t5-refus-muet-beim-nachsenden.test.js
// ============================================================
//  22.10.2026 — TROISIÈME ORDRE DE PROPRIETAIRE : RIEN N'ATTEND PLUS UN OK.
//
//  « on a pas besoin de bestätigen un changement ça doit se faire tout seul »
//  (14.10) ; « je ne veux plus voir cette ligne jaune » (16.10) ; « je ne veux
//  plus voir ces bandes jaunes. tout doit se faire automatiquement, sans qu'on
//  ne clique sur ok » (22.10, sur la capture « 1 wartet auf dein OK — Jemand
//  anderes hat inzwischen gespeichert »).
//
//  LA MOITIÉ QUI MANQUAIT. Le 14.10 a libéré la session morte ; deux motifs
//  retenaient encore une saisie derrière un clic : la COLLISION (quelqu'un a
//  enregistré entre ta lecture et ton envoi) et le REFUS DE DROIT. Les deux se
//  règlent maintenant seuls, dans le renvoi de la file (`ausstandSendenIntern`).
//
//  LA COLLISION SE FUSIONNE, ELLE NE S'ÉCRASE PAS. Renvoyer la saisie telle
//  quelle effacerait ce que l'autre a enregistré ailleurs dans la même clé
//  (une semaine entière, les quatre-vingt-dix fiches) : c'est le défaut n°428.
//  On relit la valeur du serveur, et on y pose CE QUE TU AS CHANGÉ depuis ta
//  lecture (fusion à trois voies : ta lecture `basis`, ta saisie `meins`, le
//  serveur `server`). Ce que l'autre a changé ailleurs reste. Sur un champ que
//  les deux ont changé, LA DÉCISION LA PLUS RÉCENTE GAGNE : ta saisie, sauf si
//  le serveur a été écrit APRÈS elle (heure portée par la collision,
//  `serverStand.updated_at`) ; sans heure connue, ta saisie (doctrine B du
//  10.09). Le côté qui perd est écrit au Verlauf et gardé sur l'appareil
//  (`ausstand:ueberschrieben`), donc récupérable. Mesuré au banc : un taux
//  saisi dans le tunnel à 08h13 ne recouvre plus celui du bureau de 08h30.
//
//  LE REFUS DE DROIT NE SE REJOUE PAS. Il ne passera jamais pour ce compte : le
//  renvoyer toutes les dix secondes serait marteler le serveur (la panne de
//  CPU de la nuit du 21.10 avait cette forme). La saisie va à la corbeille de
//  la file, récupérable (`verworfeneSchreibungen`, `ausstandWiederherstellen`),
//  avec sa ligne au Verlauf.
// ============================================================
const AUSSTAND_BASIS_KEY="ausstand:basis";
const AUSSTAND_UEBERSCHRIEBEN_KEY="ausstand:ueberschrieben";
const BASIS_GRENZE=1500000;   // au-delà, la lecture de départ ne tient pas avec la file sur le disque
let basisCache=null;let basisRoh;let basisAufPlatte=true;   // H2-bis · 1 : comme la file (H2 · 934), le texte du disque derrière la copie
function basisLesen(){
  if(basisCache&&!plattePruefen(AUSSTAND_BASIS_KEY,basisRoh,basisAufPlatte))return basisCache;   // H2-bis · 1 : un autre onglet a changé les bases → relues
  try{const v=localStorage.getItem(AUSSTAND_BASIS_KEY);basisRoh=v;basisCache=v?JSON.parse(v):{};}
  catch{basisCache={};}
  return basisCache;
}
function basisSchreiben(o){
  basisCache=o;
  try{const t=JSON.stringify(o);localStorage.setItem(AUSSTAND_BASIS_KEY,t);basisRoh=t;basisAufPlatte=true;return true;}
  catch{basisAufPlatte=false;return false;/* quota : la fusion retombera sur « ta saisie entière » */}
}
/** La clé a-t-elle DÉJÀ une saisie en file ? (lu juste avant `ausstandMerken`). */
function ausstandHat(key){return !!ausstandLesen()[key];}
/** La lecture de départ d'une saisie mise en file : ce que l'écran avait AVANT
 *  la première saisie non envoyée. Une seconde saisie sur la même clé garde la
 *  base de la première (`warSchon`) : sinon la fusion prendrait ta propre
 *  saisie pour l'état du serveur. */
function ausstandBasisMerken(key,basisWert,warSchon){
  const o={...basisLesen()};
  if(warSchon&&Object.prototype.hasOwnProperty.call(o,key))return;
  if(basisWert===undefined){delete o[key];basisSchreiben(o);return;}
  let json;try{json=JSON.stringify(basisWert);}catch{return;}
  if(typeof json!=="string"||json.length>BASIS_GRENZE){delete o[key];basisSchreiben(o);return;}
  o[key]=json;basisSchreiben(o);
}
function basisVergessen(key){
  const o=basisLesen();
  if(!Object.prototype.hasOwnProperty.call(o,key))return;
  const n={...o};delete n[key];basisSchreiben(n);
}
const kanonisch=(x)=>Array.isArray(x)?x.map(kanonisch)
  :(x&&typeof x==="object")?Object.fromEntries(Object.keys(x).sort().map((k)=>[k,kanonisch(x[k])])):x;
const gleichwertig=(a,b)=>JSON.stringify(kanonisch(a))===JSON.stringify(kanonisch(b));
const istObjekt=(x)=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const kennung=elementKennung;   // LOT C (11.11.2026) : `sid` d'élément (e1-…) d'abord, sinon id ?? sid ?? tag comme avant (lib/elementSid.js)
const istKennungsListe=(a,k=kennung)=>Array.isArray(a)&&a.length>0&&a.every((e)=>k(e)!=null)
  &&new Set(a.map((e)=>String(k(e)))).size===a.length;
/** Fusion à trois voies, PURE. `basis` = ta lecture, `meins` = ta saisie,
 *  `server` = ce que le serveur porte maintenant. Rend `{wert, konflikte}` :
 *  `konflikte` liste les chemins changés des deux côtés, avec les deux valeurs
 *  et celle qui a gagné (`gewinner`). Sur un tel chemin, `meinsGewinnt` dit
 *  quel côté reste (l'appelant le tranche à l'heure : la décision la plus
 *  récente). Objets : clé par clé. Listes d'objets identifiés (`id`, `sid`,
 *  `tag`) : élément par élément, dans ton ordre, les ajouts de l'autre à la
 *  suite. Toute autre liste est un bloc. */
// 22.10.2026, ESSAI RÉEL ② : les clés À LIGNES AJOUTÉES (state:eventlog, ses tranches,
// les archives) arrivaient ici SANS lecture de départ (les archives n'ont pas de miroir,
// `SPIEGEL_NUR_SERVER_PRAEFIXE`) et la clé ENTIÈRE allait au plus récent : la ligne de
// l'un effaçait celles de l'autre. Sans lecture de départ, deux listes de lignes à
// numéro se fusionnent par UNION : rien n'y est jamais retiré en douce (une liste vide
// en est une : la rotation du jour la vide). Le prix, nommé : une ligne que l'autre
// côté a déplacée vers une tranche peut y figurer deux fois — un doublon vaut mieux
// qu'une perte.
const zeilenListe=(a,k=kennung)=>Array.isArray(a)&&(a.length===0||istKennungsListe(a,k));
export function zeilenVereinigen(meins,server,{meinsGewinnt=true}={}){
  const konflikte=[];const kennung=elementSchluessel(meins,server);const m=new Map(meins.map((e)=>[String(kennung(e)),e]));
  const wert=server.map((s)=>{
    const id=String(kennung(s));if(!m.has(id))return s;
    const e=m.get(id);m.delete(id);if(gleichwertig(e,s))return s;
    konflikte.push({pfad:`[${id}]`,server:s,meins:e,gewinner:meinsGewinnt?"meins":"server"});
    return meinsGewinnt?e:s;
  });
  return{wert:idsEntkollidieren([...wert,...m.values()],((r)=>(e)=>!r.has(e))(new Set(m.values()))),konflikte};   // LOT C : deux naissances, la même id calculée, deux sid → deux éléments
}
// Les compteurs de ces listes ({anzahl, stand}) ne se choisissent pas : ils
// s'ADDITIONNENT. Avec la lecture de départ, le serveur plus ce que ta saisie y
// a ajouté ; sans elle, le serveur (on ne devine pas un chiffre — piège connu).
const ZAEHLER_SCHLUESSEL=new Set(["state:eventlog_stand","state:eventlog_archiv_stand"]);
function zaehlerZusammenfuehren(basis,meins,server){
  const zahl=(x)=>{const n=istObjekt(x)&&x.anzahl!=null?Number(x.anzahl):NaN;return Number.isFinite(n)?n:null;};
  const b=zahl(basis),m=zahl(meins),s=zahl(server);
  if(s==null)return{wert:meins,konflikte:[]};
  if(b==null||m==null)return{wert:server,konflikte:[]};
  const stand=[meins.stand,server.stand].filter((t)=>typeof t==="string").sort().pop()||null;
  return{wert:{...server,anzahl:Math.max(0,s+(m-b)),stand},konflikte:[]};
}
export function dreiWegeZusammenfuehren(basis,meins,server,{meinsGewinnt=true}={}){
  const konflikte=[];
  const wert=dreiWege(basis,meins,server,"",konflikte,meinsGewinnt);
  return{wert,konflikte};
}
// R6 (audit remontée, 06.11.2026) — UNE PLAGE D'HEURES NE S'ASSEMBLE PAS DE DEUX CÔTÉS.
// Un enregistrement qui porte `von`/`bis` (heure réelle state:ist, présence, absence…)
// est un ATOME : début corrigé hors ligne (06:00-15:00) + fin corrigée en ligne
// (07:00-13:00) donnaient 06:00-13:00 — 390 min payées que personne n'a saisies, et
// seul « ts » se disait en conflit. Changé des DEUX côtés, différemment, il est pris
// ENTIER (règle de `meinsGewinnt`, la même que partout) et le conflit est tracé sur
// l'enregistrement. Changé d'un seul côté : rien ne change (les deux lignes au-dessus).
const zeitAtom=(x)=>istObjekt(x)&&(Object.prototype.hasOwnProperty.call(x,"von")||Object.prototype.hasOwnProperty.call(x,"bis"));
function dreiWege(basis,meins,server,pfad,konflikte,meinsGewinnt){
  if(gleichwertig(meins,basis))return server;
  if(gleichwertig(server,basis)||gleichwertig(server,meins))return meins;
  if(zeitAtom(meins)&&zeitAtom(server)){konflikte.push({pfad:pfad||"(ganz)",server,meins,gewinner:meinsGewinnt?"meins":"server"});return meinsGewinnt?meins:server;}
  if(istObjekt(basis)&&istObjekt(meins)&&istObjekt(server)){
    const wert={};
    for(const k of new Set([...Object.keys(basis),...Object.keys(meins),...Object.keys(server)])){
      const r=dreiWege(basis[k],meins[k],server[k],pfad?pfad+"."+k:k,konflikte,meinsGewinnt);
      if(r!==undefined)wert[k]=r;
    }
    return wert;
  }
  const kennung=Array.isArray(meins)&&Array.isArray(server)?elementSchluessel(basis,meins,server):elementKennung;const basisListe=Array.isArray(basis)&&(basis.length===0||istKennungsListe(basis,kennung));
  // une liste VIDE est une liste de lignes (la rotation du jour vide state:eventlog) :
  // sinon la clé entière allait au plus récent et la ligne ajoutée se perdait (essai réel ②)
  if(zeilenListe(meins,kennung)&&zeilenListe(server,kennung)&&(meins.length||server.length)&&(basis===undefined||basisListe)){
    const b=new Map((Array.isArray(basis)?basis:[]).map((e)=>[String(kennung(e)),e]));
    const m=new Map(meins.map((e)=>[String(kennung(e)),e]));
    const s=new Map(server.map((e)=>[String(kennung(e)),e]));
    const folge=[...m.keys(),...[...s.keys()].filter((id)=>!m.has(id))];
    const wert=[];const srv=new Set();
    for(const id of folge){
      const r=dreiWege(b.get(id),m.get(id),s.get(id),`${pfad}[${id}]`,konflikte,meinsGewinnt);
      if(r!==undefined){wert.push(r);if(s.has(id))srv.add(r);}
    }
    return idsEntkollidieren(wert,(e)=>srv.has(e));   // LOT C : la naissance en attente garde son élément, sa `id` calculée en double est dérivée de sa sid
  }
  konflikte.push({pfad:pfad||"(ganz)",server,meins,gewinner:meinsGewinnt?"meins":"server"});
  return meinsGewinnt?meins:server;
}
// 22.10.2026, relu avant la production (question de la fenêtre CPU : « y a-t-il
// un cas où le côté perdant n'est PAS retenu ? » — il y en avait quatre) :
// une valeur n'est JAMAIS remplacée sans que sa trace soit d'abord assurée.
//  · la trace de l'appareil est une LISTE par clé (une seconde collision
//    n'efface plus la première), écrite AVANT l'envoi ;
//  · la ligne du Verlauf porte les valeurs ENTIÈRES de chaque chemin perdant
//    (jusqu'à VERLAUF_WERT_GRENZE signes), lisible par tout le monde, donc
//    aussi par le collègue dont la saisie a cédé ;
//  · une ligne de Verlauf qui n'a pas pu s'écrire est rejouée au tour suivant
//    (`ausstand:spur-offen`) au lieu d'être perdue ;
//  · si NI l'appareil NI le Verlauf n'ont pu prendre la trace, la fusion n'est
//    PAS envoyée : la saisie reste en file et repart au tour suivant.
const VERLAUF_WERT_GRENZE=20000;
const UEBERSCHRIEBEN_JE_SCHLUESSEL=20;
const SPUR_OFFEN_KEY="ausstand:spur-offen";
const voll=(x)=>{let t;try{t=JSON.stringify(x);}catch{t=String(x);}return t===undefined?null:t;};
const kurz=(x)=>{const t=voll(x);return t===null?null:t.length>VERLAUF_WERT_GRENZE?t.slice(0,VERLAUF_WERT_GRENZE)+"…":t;};
/** La ligne de Verlauf d'un règlement automatique, hors file (même règle que
 *  `ausstandAbbruchSpur`). Ne jette jamais ; rend VRAI si elle est écrite. */
async function ausstandAutomatischSpur(aktion,key,eintrag,details,ganz=false){
  spurOhneWarteschlange+=1;
  try{
    const{logEreignis}=await import("./verlauf.js");
    await logEreignis({domaene:"system",aktion,akteur:null,ref:key,grund:(eintrag&&eintrag.grund)||null,
      vorher:(eintrag&&eintrag.grund)||"netz",nachher:aktion==="ausstand_automatisch_zusammengefuehrt"?"gesendet":aktion==="ausstand_schleife_gestoppt"||aktion==="ausstand_spur_zu_gross"?"geparkt":"beiseitegelegt",
      details:spurDetailsFuer({key,konto:(eintrag&&eintrag.konto)||null,ts:(eintrag&&eintrag.ts)||null,...details},ganz)});   // H2-bis · 4 : coupée sous 60 Kio (la table refuse au-delà de 64)
    return true;
  }catch(e){console.warn("[storage] automatische Regelung nicht protokolliert:",String(e&&e.message||e));return false;}
  finally{spurOhneWarteschlange-=1;}
}
// 22.10.2026, ESSAI RÉEL À DEUX CLIENTS (staging, 09:20-09:37) : le Verlauf ATTENDU dans la
// boucle de renvoi s'est figé (staging en « statement timeout ») et a figé la file ENTIÈRE —
// plus rien ne partait, ni chez A ni chez B. Aucune écriture de journal n'est plus attendue
// sans borne : SPUR_FRIST_MS, puis la ligne attend dans `ausstand:spur-offen`. Et chaque
// règlement automatique est borné (SCHRITT_FRIST_MS) : un pas figé ne retient plus les autres.
// Le prix, nommé : une ligne lente qui finit par passer peut figurer deux fois au Verlauf —
// un doublon vaut mieux qu'une perte.
const SPUR_FRIST_MS=5000;
export const SCHRITT_FRIST_MS=30000;
const mitFrist=(p,ms,sonst)=>{
  let uhr=null;
  if(p&&typeof p.catch==="function")p.catch(()=>{});   // un échec APRÈS la borne n'est pas un rejet orphelin
  return Promise.race([p,new Promise((ok)=>{uhr=setTimeout(()=>ok(sonst),ms);})]).finally(()=>clearTimeout(uhr));
};
const spurBegrenzt=(z,ganz=false)=>mitFrist(ausstandAutomatischSpur(z.aktion,z.key,z.eintrag,z.details,ganz),SPUR_FRIST_MS,false);   // H2-bis · M1 : `ganz` = la trace est la SEULE copie des valeurs — jamais coupée
/** Une ligne de Verlauf attend ici DÈS qu'elle naît, et n'en sort qu'écrite :
 *  un onglet fermé, une borne dépassée ou un journal figé ne la perdent pas. */
let spurNr=0;
const spurId=()=>Date.now().toString(36)+"-"+(spurNr++).toString(36)+"-"+Math.random().toString(36).slice(2,8);
const spurUnterwegs=new Map();   // id → promesse : spurNachholen attend la ligne en route, ne la double pas
function spurListe(){try{const v=localStorage.getItem(SPUR_OFFEN_KEY);const l=v?JSON.parse(v):[];return Array.isArray(l)?l:[];}catch{return[];}}
function spurVormerken(zeile){
  try{const l=spurListe();l.push(zeile);localStorage.setItem(SPUR_OFFEN_KEY,JSON.stringify(l));return true;}catch{return false;}
}
function spurAustragen(id){
  try{localStorage.setItem(SPUR_OFFEN_KEY,JSON.stringify(spurListe().filter((z)=>!z||z.id!==id)));}
  catch{/* elle repartira : un doublon vaut mieux qu'une perte */}
}
function spurSenden(z){
  const p=spurBegrenzt(z).then((ok)=>{if(ok)spurAustragen(z.id);return ok;})
    .finally(()=>{if(spurUnterwegs.get(z.id)===p)spurUnterwegs.delete(z.id);});
  spurUnterwegs.set(z.id,p);
  return p;
}
/** La ligne part sans retenir personne ; tant qu'elle n'est pas écrite, elle attend. */
function spurOhneWarten(zeile){
  const z={...zeile,id:zeile.id||spurId()};
  spurVormerken(z);void spurSenden(z);
}
/** Rejoue les lignes en attente ; une ligne déjà en route est attendue (bornée),
 *  pas doublée. Rend le nombre de lignes écrites pendant l'appel. */
export async function spurNachholen(){
  let n=0;
  for(const ok of await Promise.all([...spurUnterwegs.values()]))if(ok)n++;
  const l=spurListe();
  if(l.some((z)=>z&&typeof z==="object"&&!z.id)){   // lignes d'avant les numéros
    for(const z of l)if(z&&typeof z==="object"&&!z.id)z.id=spurId();
    try{localStorage.setItem(SPUR_OFFEN_KEY,JSON.stringify(l));}catch{return 0;}
  }
  for(const z of l){
    if(!z||typeof z!=="object")continue;
    const unterwegs=spurUnterwegs.get(z.id);
    if(await (unterwegs||spurSenden(z)))n++;
  }
  return n;
}
/** Ce qu'un règlement automatique a laissé de côté — la valeur du serveur
 *  quand ta saisie a gagné, ta saisie quand la décision du serveur était plus
 *  récente —, gardé sur l'appareil, en LISTE par clé (les
 *  UEBERSCHRIEBEN_JE_SCHLUESSEL dernières). Rend VRAI si le disque l'a pris. */
function ueberschriebenMerken(key,eintrag){
  try{
    const v=localStorage.getItem(AUSSTAND_UEBERSCHRIEBEN_KEY);const o=v?JSON.parse(v):{};
    const alt=Array.isArray(o[key])?o[key]:o[key]?[o[key]]:[];
    o[key]=[...alt,{...eintrag,am:Date.now()}].slice(-UEBERSCHRIEBEN_JE_SCHLUESSEL);
    localStorage.setItem(AUSSTAND_UEBERSCHRIEBEN_KEY,JSON.stringify(o));return true;
  }catch{return false;}
}
/** Ce que les règlements automatiques ont laissé de côté : clé → liste, la
 *  plus récente en dernier. */
export function ueberschriebeneWerte(){
  try{const v=localStorage.getItem(AUSSTAND_UEBERSCHRIEBEN_KEY);const o=v?JSON.parse(v):{};
    for(const k of Object.keys(o))if(!Array.isArray(o[k]))o[k]=[o[k]];return o;}catch{return{};}
}
async function verweigertBeiseitelegen(key,eintrag,fehler=null){
  const sg=fehler&&abgelehntGrundAn()?serverGrundAus(fehler):null; const neu={...eintrag,...(sg?{serverGrund:sg}:{}),...(fehler?{teilFehler:teilFehlerArt(fehler)}:{}),verworfenAm:Date.now(),   /* UI-TEXTE 1119 (a50h) : AN = la cause du refus serveur, pour le bandeau */
    verworfenGrund:BEISEITE_GRUND,verworfenVon:null,gesehen:false};   /* K3-FIX-BEISEITE 29.10 : `gesehen:false` — chaque mise de côté se dit (OfflineLeiste), même la deuxième après « Wiederherstellen » */
  if(!korbAnhaengen(key,neu))return"offen";   // K1-BAU-MAT3 (M1) : la 2e et la 3e mise de côté s'ajoutent, la 1re reste
  const n={...ausstandLesen()};fileJournal("beiseitegelegt",key,n[key]);delete n[key];ausstandSchreiben(n);basisVergessen(key);
  spurOhneWarten({aktion:"ausstand_automatisch_beiseitegelegt",key,eintrag:{grund:eintrag.grund,konto:eintrag.konto||null,ts:eintrag.ts||null},details:{ursache:"verweigert"}});meldeSchreiben(key);   // K3-FIX-BEISEITE : le bus réveille la Leiste et le pied du tiroir — la mise de côté n'est plus muette
  return"beiseitegelegt";
}
/** Règle SEULE une saisie que la file retenait. Rend « gesendet »,
 *  « beiseitegelegt » ou « offen » (la clé reste en file et repart au tour
 *  suivant). Jette sur le réseau ou une session morte : l'appelant décide.
 *  Un refus de droit se retente UNE fois (un droit a pu être accordé depuis,
 *  ou la saisie revient de la corbeille) et ne part à la corbeille que si le
 *  serveur refuse encore ; `schonAbgelehnt` : le refus vient d'arriver, on ne
 *  le redemande pas dans la même seconde. `serverStand` : ce que la collision
 *  qui vient de tomber a lu du serveur (supabase.js, `kollisionsFehler`). */
export function ausstandSelbstErledigen(key,eintrag,optionen={}){
  // Borné : un pas figé (réseau, journal, serveur en « statement timeout ») rend « offen »
  // et la boucle continue ; il repartira au tour suivant. L'envoi conditionnel protège
  // d'un second règlement qui croiserait le premier encore en route.
  return mitFrist(ausstandSelbstErledigenRoh(key,eintrag,optionen),SCHRITT_FRIST_MS,"offen");
}
async function ausstandSelbstErledigenRoh(key,eintrag,{schonAbgelehnt=false,serverStand=null,fehler=null}={}){
  if(!eintrag)return"offen";
  if(schonAbgelehnt)return verweigertBeiseitelegen(key,eintrag,fehler);
  if(h2Geparkt(eintrag)&&!geparktNochmal(key,eintrag))return"offen";   // H2 · fusion : garée pour une décision explicite (ausstandBestaetigen / ausstandVerwerfen)
  if(schleifeErreicht(key,eintrag)){fileJournal("schleife",key,eintrag,"schleife: "+SCHLEIFE_MAX+"×");schleifeSpur(key,eintrag);return zurEntscheidungParken(key,eintrag,"schleife");}try{const r=await zusammenfuehrenUndSenden(key,eintrag,serverStand);if(r==="gesendet")schleifeZaehlen(key,eintrag);return r;}
  catch(e){if(istVerweigert(e))return verweigertBeiseitelegen(key,eintrag,e);throw e;}
}
const lies=(t)=>{try{return typeof t==="string"?JSON.parse(t):t;}catch{return t;}};
/** L'état du serveur, avec son heure quand on peut l'avoir : la collision la
 *  porte ; sinon un envoi conditionnel sur la version lue la fait tomber (et
 *  passe tel quel si personne n'a écrit) ; sinon une simple lecture. */
async function serverStandHolen(key,eintrag){
  const erw=eintrag.erw;
  if(erw&&erw.da&&erw.v!=null){
    try{
      const r=await seriellSchreiben(key,async()=>await window.storage.set(key,eintrag.json,erw));
      return{durch:true,r};
    }catch(e){if(!istKollision(e))throw e;if(e.serverStand)return{stand:e.serverStand};}
  }
  const g=await window.storage.get(key);
  return{stand:g?{value:g.value,version:g.version==null?null:g.version,updated_at:g.updated_at||g.am||null}:null};   // H2 · 2353 : `get()` rend l'heure sous `am` (supabase.js:232)
}
async function zusammenfuehrenUndSenden(key,eintrag,serverStand){
  const h=serverStand?{stand:serverStand}:await serverStandHolen(key,eintrag);
  let wert,json,r,konflikte=[],meinsGewinnt=true,basisJson,schonDa=false;   // 04.11.2026 · AUD-D19-G1-010 : `schonDa` = le serveur porte DÉJÀ exactement la saisie en file (page rechargée avant que la file ne l'efface) — ni renvoi, ni ligne « fusion »
  if(h.durch){wert=lies(eintrag.json);json=eintrag.json;r=h.r;}
  else{
    const stand=h.stand;const da=!!(stand&&stand.value!=null);
    const meins=lies(eintrag.json),server=da?lies(stand.value):undefined;
    basisJson=basisLesen()[key];
    // LA DÉCISION LA PLUS RÉCENTE GAGNE, sur un champ changé des deux côtés :
    // si le serveur a été écrit APRÈS ta saisie, sa valeur reste ; sinon (ou
    // sans heure connue), ta saisie gagne — doctrine B. Mesure de la clé
    // entière : un doute laisse en place ce qui est ENREGISTRÉ.
    const serverZeit=da&&(stand.updated_at||stand.am)?Date.parse(stand.updated_at||stand.am):NaN;
    const eg=entschiedenGilt(key,eintrag,stand);meinsGewinnt=eg&&eg.entschieden&&(eg.meinsGilt||eg.serverGilt)?!eg.serverGilt:!(Number.isFinite(serverZeit)&&Number.isFinite(eintrag.ts)&&serverZeit>eintrag.ts);   // LOT G 1 (11.11.2026) : sur une entrée garée « sensibel », c'est le CHOIX de la personne qui tranche, pas l'heure
    const basis=typeof basisJson==="string"?lies(basisJson):undefined;
    const z=!da?{wert:meins,konflikte:[]}
      :ZAEHLER_SCHLUESSEL.has(key)?zaehlerZusammenfuehren(basis,meins,server)
      :basis!==undefined?dreiWegeZusammenfuehren(basis,meins,server,{meinsGewinnt})
      :gleichwertig(meins,server)?{wert:meins,konflikte:[]}
      :zeilenListe(meins)&&zeilenListe(server)?zeilenVereinigen(meins,server,{meinsGewinnt})
      :{wert:meinsGewinnt?meins:server,konflikte:[{pfad:"(ganz, ohne Ausgangsstand)",server,meins,gewinner:meinsGewinnt?"meins":"server"}]};
    wert=z.wert;konflikte=z.konflikte;json=JSON.stringify(wert);schonDa=da&&!konflikte.length&&gleichwertig(meins,server);const leerVorher=basis===undefined&&!!eintrag.erw&&eintrag.erw.da===false,nd=da&&(basis!==undefined||leerVorher)&&!(eg&&eg.entschieden)&&DOPPELT_REGEL?DOPPELT_REGEL.fusion(key,{basis:leerVorher?{}:basis,meins,server,wert}):null;if(nd){wert=nd.wert;konflikte=nd.konflikte||konflikte;if(nd.konflikte&&konflikte.length){meinsGewinnt=konflikte.every((k)=>k.gewinner==="meins");if(!nd.still)try{window.dispatchEvent(new CustomEvent("josan:doppelt-neuere",{detail:{key}}));}catch{/* sans fenêtre */}}json=JSON.stringify(wert);schonDa=!konflikte.length&&gleichwertig(wert,server);if(nd.weg.length)doppeltWeg(key,nd.weg);}   // MA-3 24.12 (ma:zwei_geraete_1224, AUS : null) : le même geste déjà arrivé d'un autre appareil
    {const parken=nd&&nd.sicher?null:h2ParkGrund(key,{da,basis,meins,server,konflikte,eintrag:eg});if(parken)return zurEntscheidungParken(key,eintrag,parken,da?stand.version:null,parken==="sensibel"?sensibleKonflikte(key,konflikte):undefined);}   // H2 · fusion : garée, jamais fusionnée seule (bloc en fin de fichier)
    {if(da&&!schonDa&&!(eg&&eg.entschieden)){const regel=nachPruefungGrund(key,{wert,server,meins,basis});if(regel)return zurEntscheidungParken(key,eintrag,"regel",stand.version,{regel});}}   // PR-verw-c-09 (11.11.2026) : la règle du métier annoncée par le module rejuge la valeur FUSIONNÉE (bloc en fin de fichier)
  }
  const zeile={aktion:"ausstand_automatisch_zusammengefuehrt",key,eintrag:{grund:eintrag.grund,konto:eintrag.konto||null,ts:eintrag.ts||null},
    details:{mitAusgangsstand:typeof basisJson==="string",konflikte:konflikte.length,
      gewonnen:konflikte.length?(meinsGewinnt?"meins":"server"):null,
      ueberschrieben:konflikte.slice(0,200).map((k)=>({pfad:k.pfad,
        vorher:kurz(k.gewinner==="meins"?k.server:k.meins),nachher:kurz(k.gewinner==="meins"?k.meins:k.server)}))}};
  // LA TRACE AVANT L'ENVOI. Sur l'appareil d'abord (liste) ; à défaut, au
  // Verlauf, attendu, et seulement si toutes ses valeurs y tiennent entières.
  // Sans aucune trace, rien ne part : la saisie reste en file.
  let imVerlauf=false;
  if(konflikte.length){
    const stand=h.stand;
    const lokal=ueberschriebenMerken(key,{
      json:meinsGewinnt?(typeof stand.value==="string"?stand.value:JSON.stringify(stand.value)):eintrag.json,
      seite:meinsGewinnt?"server":"meins",pfade:konflikte.map((k)=>k.pfad).slice(0,200)});
    if(!lokal){
      const ganz=konflikte.length<=200&&konflikte.every((k)=>{const t=voll(k.gewinner==="meins"?k.server:k.meins);return t===null||t.length<=VERLAUF_WERT_GRENZE;});
      if(!ganz||spurZuGross(zeile))return spurZuGrossParken(key,eintrag,zeile,stand.version);   /* H2-bis tour 4 · MA-1 : la trace ne peut pas partir ENTIÈRE → garée et dite ; tour 5 · B-1 : décidée ou non, elle ne part JAMAIS */
      else if(!(await spurBegrenzt(zeile,true))){
        console.warn("[storage] Keine Spur moeglich — Zusammenfuehrung bleibt in der Warteschlange:",key);return"offen";} else imVerlauf=true;
    }
  }
  if(!h.durch&&!schonDa)r=await seriellSchreiben(key,async()=>await window.storage.set(key,json,
    {da:!!(h.stand&&h.stand.value!=null),v:h.stand&&h.stand.version!=null?h.stand.version:null}));
  versionen.set(key,{da:true,v:r&&r.version!=null?r.version:(schonDa&&h.stand&&h.stand.version!=null?h.stand.version:null)});
  spiegelStandMerken(key,versionen.get(key));
  nachKollision.delete(key);MEM[key]=wert;memVersion.set(key,versionen.get(key).v);spiegel(key,json);
  sitzungWiederDa();
  ausstandErledigt(key,eintrag.json);basisVergessen(key);rejeuMelden(key,json);   // K1-OFFLINE G36 (Befund 4) : passée par l'envoi conditionnel (`h.durch`), la semaine rejoint AUSSI les tables
  meldeSchreiben(key);if(konflikte.length&&!meinsGewinnt)serverGewonnenNeuLesen(key);   // M3 10.12 : clé sync:server_gewonnen_neu_lesen_1210 (AUS : rien)
  if(!imVerlauf&&!schonDa)spurOhneWarten(zeile);   // le Verlauf ne retient plus la file (essai réel du 22.10)
  return"gesendet";
}
// ============================================================
//  24.10.2026 · LOT CORBEILLE 1424 — DEUX CORRECTIFS JUSTES, POSÉS SUR DEUX
//  BASES QUI NE SE VOYAIENT PAS : LE SECOND N'A JAMAIS TOURNÉ.
//
//  LE FAIT. Le 22.10 à 10:18, Proprietaire écrit `99af3856b` (« le refus de droit
//  va a la corbeille ») : au rejeu de la file, un refus de droit n'attend plus
//  un geste — il part à la corbeille (`verweigertBeiseitelegen`, spure
//  `ausstand_automatisch_beiseitegelegt`), récupérable, et le serveur qui
//  vient de dire NON n'est pas redemandé dans la même seconde
//  (`schonAbgelehnt`). Le 23.10 à 12:54, la fenêtre SIM5 `f0624b714`
//  (ABW-REFUS-MUET-NACHSENDEN-01, bloc ci-dessus) corrige LE MÊME TROU sur
//  une base qui ne portait PAS `99af3856b` — et son correctif est juste pour
//  cette base-là : un refus au rejeu tombait dans « toujours hors ligne : on
//  garde, on réessaiera », gardait `netz`, et repartait toutes les dix
//  secondes, refusé, sans un mot. Les deux lignes se sont retrouvées à la
//  fusion, trois lignes l'une au-dessus de l'autre. La PREMIÈRE `continue` :
//  depuis le 23.10 12:54, la ligne de Proprietaire était DU CODE MORT.
//
//  LA MESURE. Un `throw` planté dans la ligne de Proprietaire laissait 44 bancs et
//  530 essais ENTIÈREMENT VERTS — y compris son propre banc canonique
//  (urgence-2210-nichts-wartet-auf-ok) : sa clause ④ entre par `sSet`, donc
//  la file est déjà garée et c'est le chemin des `HALTEGRUENDE` (plus haut
//  dans la boucle) qui la règle, jamais le corps de la boucle. Le
//  comportement VISIBLE tenait par ce détour, à un tour près :
//    tour 1 — retenue 1, abbruchGrund "verweigert", la saisie reste en file ;
//    tour 2 — un SECOND envoi au serveur qui vient de refuser, puis corbeille.
//  Contre le geste écrit : corbeille au tour 1, retenue 0, abbruchGrund null,
//  un seul envoi. Ce n'était donc pas le même résultat observable, sur quatre
//  points mesurés — et le détour annonçait une coupure (`ausstand_abbruch` au
//  Verlauf) pour une saisie que la file réglait elle-même, ce que la ronde S41
//  interdit nommément (« l'alarme criait sur un fait qui n'avait pas eu lieu »).
//
//  LE RÉTABLISSEMENT, 1:1. La ligne porte maintenant le geste de Proprietaire
//  D'ABORD, et ne retombe sur celui de SIM5 que si la mise de côté n'aboutit
//  PAS (`korbSchreiben` rend `false` sur un disque plein, ou le pas est figé
//  et `mitFrist` rend « offen », ou ça jette) : alors, et alors seulement,
//  motif `verweigert`, comptée retenue, arrêt nommé, une ligne au journal —
//  la raison d'être du `continue` de SIM5, bornée au seul cas qui lui reste.
//  Une seule entrée à la corbeille dans tous les cas : le geste n'est pas
//  doublé. Rien d'autre ne bouge : la ligne de S89 (`netzFehler`) retrouve sa
//  place sous son propre commentaire, et le compte de lignes du fichier est
//  inchangé.
//
//  Bancs : urgence-2210-nichts-wartet-auf-ok ④bis (la clause neuve, rouge
//  d'abord), sim5-t5-refus-muet-beim-nachsenden (dont la clause du disque
//  plein, qui mesure le filet), sim5-t6s-refus-ist-kein-konflikt ⑤.
// ============================================================

// ============================================================
//  25.10.2026 · ABW-S013-S017-S019-S020-PERSISTANCE — LA LECTURE QUI NE
//  RÉPONDAIT JAMAIS GARAIT TOUTES LES ÉCRITURES DE SA CLEF, SANS UN MOT.
//
//  LE FAIT (SIM5, staging, mesuré le 21-22.10, RECONFIRMÉ le 24.10 sur un
//  build bien postérieur — `ist/kapitel-03-04.json`). Quatre gestes
//  Verwaltung échouent IDENTIQUEMENT : S013 (Dokument hinzufügen), S017
//  (+ Schulung), S019 (Medizinisch hochladen), S020 (+ PSA-Artikel). Le
//  type et la personne sont bien choisis, Speichern est bien cliqué, et
//  ensuite : aucun toast, aucune ligne, le bouton reste actif, et ZÉRO
//  requête réseau vers la ressource métier — « seules des écritures
//  annexes glocke_senden/app_state partent ».
//
//  CE DERNIER DÉTAIL NOMME LE MÉCANISME. Si les clefs VOISINES écrivent
//  encore pendant que `state:verwaltung` est muet, ce qui est gelé l'est
//  PAR CLEF. Et les quatre gestes qui échouent sont exactement les quatre
//  que `seriellesRepository` sérialise sur CETTE clef (repository.js:3574) :
//  ils partagent une file, et cette file ne repart plus.
//
//  L'ASYMÉTRIE, ET C'EST TOUT LE DÉFAUT. Ce fichier tient DEUX files, et
//  une seule portait une borne :
//   · `seriellSchreiben` (l.674) — la section RÉSEAU d'une écriture — est
//     bornée à 30 s par `mitSchreibFrist` (l.1707) : une écriture qui ne
//     répond pas lâche la file avec un 408, et la suivante part.
//   · `sSeriell` (l.1551) — la file qui sérialise les MÉTHODES d'un
//     repository — n'a aucune borne : son maillon ne se tient que lorsque
//     le corps de la méthode se tient.
//  Or le corps commence par une LECTURE (`dokumentSpeichern`,
//  repository.js:774, fait `await sGet(VERWALTUNG_KEY, null)`), et `sGet`
//  attendait `window.storage.get` SANS borne. Une seule lecture restée en
//  suspens garait donc définitivement toutes les écritures de sa clef : la
//  borne de 30 s ne protège pas ce qui se passe AVANT elle.
//
//  POURQUOI LA BORNE SUFFIT, ET POURQUOI ELLE NE DÉCIDE RIEN DE NEUF. Le
//  `catch` de `sGet` sait DÉJÀ quoi faire d'une lecture qui n'aboutit pas :
//  il sert le dernier état connu et GARE la version (`versionen.parken`),
//  pour qu'aucun compare-and-swap aveugle ne parte ensuite. Ce chemin
//  existe, il est éprouvé, il est mesuré par ses propres bancs — il n'était
//  simplement jamais atteint quand la lecture ne TOMBAIT pas mais PENDAIT.
//  La borne ne fait que conduire ce cas-là vers le chemin qui l'attendait.
//  Elle ne touche ni les collisions, ni `ausstand`, ni le chemin d'écriture.
//
//  LE CHIFFRE : le MÊME que l'écriture (`SCHREIB_FRIST_MS`, 30 s, ~4× le
//  budget serveur de 8 s). Une lecture lente mais RÉELLE n'est pas coupée ;
//  une lecture sans réponse après trente secondes n'arrivera plus, et la
//  maison a déjà un mot pour cela : hors ligne.
//
//  ⚠ ÉCRITE EN FIN DE FICHIER À DESSEIN, et appelée depuis la SEULE ligne
//  modifiée du corps (l.408) : `storage.js` est cité PAR NUMÉRO DE LIGNE
//  par les artefacts du LAUF 4. Aucun numéro ne bouge.
//
//  Banc : `__tests__/verwaltung-persistenz-die-lesung-die-nie-antwortete.test.js`
// ============================================================
const LESE_FRIST_TEXT="Lesen hat nicht geantwortet";
// 26.10.2026 · W2 S03 — LA BORNE COUPE AUSSI LE RÉSEAU. `Promise.race` seul
// rendait la main à l'appelant mais laissait le fetch courir (audit S03) : une
// lecture pendante tenait sa connexion, et sa réponse tardive arrivait pour
// rien. `lauf` peut désormais être une FONCTION qui reçoit un AbortSignal ;
// l'échéance l'abat avant de rejeter. LECTURES SEULEMENT : les écritures
// gardent `mitSchreibFrist`, sans abandon (un abandon client ne prouve pas
// que le serveur n'a pas validé — doctrine `ausstand`).
function mitLeseFrist(lauf,key){
  let uhr=null;const seit=Date.now();   // une réponse servie par l'appareil (moins de 20 ms) ne prouve pas que le réseau parle
  const ab=typeof AbortController==="function"?new AbortController():null;
  const aus=()=>{if(uhr!=null){uhr();uhr=null;}};   // 23.12.2026 : l'échéance ne compte que le temps éveillé (wachUhr.js) ; un téléphone bloqué n'est pas un serveur muet
  let p;
  try{p=typeof lauf==="function"?lauf(ab?ab.signal:undefined):lauf;}catch(e){p=Promise.reject(e);}
  return Promise.race([
    Promise.resolve(p).then((w)=>{aus();if(netzHatGesprochen(seit))netzStummBis=0;return w;},(e)=>{aus();throw e;}),
    new Promise((_,ablehnen)=>{const ms=leseFristMs(key);const vorbei=()=>{
      if(ms<SCHREIB_FRIST_MS)netzStummBis=Date.now()+NETZ_STUMM_MS;const e=new Error(LESE_FRIST_TEXT+": "+key);e.status=408;e.frist=true;
      if(ab)try{ab.abort(e);}catch{/* rien à couper */}
      ablehnen(e);
    };const zu=wachFrist(vorbei,ms),weg=ms<SCHREIB_FRIST_MS||(gesten.size&&!gesten.has(key))?beimGehen(vorbei):null;uhr=()=>{zu();if(weg)weg();};}),
  ]);
}

// ============================================================
//  26.10.2026 · W2 P16 — LIRE D'UNE FAMILLE LES SEULES TRANCHES QUI PORTENT
//  UN JETON (code d'action, identifiant d'entrée).
//
//  Pour la marque de rectification et la carte Erfahrung, qui lisaient
//  l'archive ENTIÈRE (≈ 33 Mo logiques) pour en garder une poignée d'entrées.
//  Le contrat est un SUR-ENSEMBLE : au moins chaque tranche dont le texte
//  porte un des jetons, et l'appelant trie au jeton près. C'est ce qui rend
//  le repli trivial et jamais faux : démo, poste seul, backend sans la porte
//  — on relit la famille entière par `sGetPraefix`, comme avant.
//  Même forme de retour que `sGetPraefix`, mêmes clefs ROH, même levée.
//  En fin de fichier : `storage.js` est cité par numéro de ligne.
// ============================================================
export async function sGetPraefixMit(rohPraefix, jetons){werteKontoAngleichen();
  if(typeof rohPraefix!=="string"||!rohPraefix)throw new Error("sGetPraefixMit : préfixe vide");
  if(DEMO||!istTeamModus()||typeof window.storage.getPraefixMit!=="function")return sGetPraefix(rohPraefix);
  const praefix=echteKey(rohPraefix);
  const zusatz=praefix.length-rohPraefix.length;
  const r=await window.storage.getPraefixMit(praefix,jetons);
  sitzungWiederDa();
  const zeilen=[];
  for(const z of (r&&Array.isArray(r.zeilen)?r.zeilen:[])){
    if(!z||typeof z.key!=="string"||z.value==null)continue;
    try{zeilen.push({key:zusatz?z.key.slice(zusatz):z.key,wert:typeof z.value==="string"?JSON.parse(z.value):z.value});}
    catch{/* idem `sGetPraefix` : une tranche abîmée n'emporte pas la lecture */}
  }
  return {zeilen,abgeschnitten:!!(r&&r.abgeschnitten)};
}

// ============================================================
//  r35 (27.10.2026) — LA FILE D'UNE CLÉ « À PART » NE SE PERD PLUS.
//
//  Depuis 20261029180000, le Mitarbeiter lit plan:week, msgs, material,
//  anwesen, ln, psaq… par SA part (lib/kvEigen.js) et y écrit par
//  `app_state_eigen_schreiben` — à condition que la session SACHE qu'elle a lu
//  la part (mémoire `eigenGelesen` de supabase.js, en mémoire seulement). Un
//  rechargement l'efface : une saisie hors ligne (LN, matériel, demande)
//  rejouée AVANT toute lecture partait par REST, la ligne lui est cachée, le
//  serveur refusait — et la corbeille la mettait de côté. Sur un chantier,
//  c'est une saisie perdue.
//   ① avant de rejouer une telle clé, on lit la part une fois
//     (`window.storage.teilVorlesen`) : la mémoire est posée, l'envoi passe ;
//   ② refusée quand même : elle RESTE dans la file, motif `teil_verweigert`,
//     visible au bandeau (« konnte nicht gesendet werden — erneut
//     versuchen »), jamais à la corbeille ; elle repart seule après
//     TEIL_PAUSE_MS, ou tout de suite par `teilErneutSenden`.
//  En fin de fichier : `storage.js` est cité par numéro de ligne.
//  Banc : lib/__tests__/r35-offline-teil-nachsenden.test.js
// ============================================================
const TEIL_PAUSE_MS=5*60*1000;
function teilSchluessel(key){
  const s=typeof window!=="undefined"?window.storage:null;
  return !!(s&&typeof s.teilSchluessel==="function"&&s.teilSchluessel(key));
}
async function teilVorlesen(key){
  const s=typeof window!=="undefined"?window.storage:null;
  if(s&&typeof s.teilVorlesen==="function"&&teilSchluessel(key))await s.teilVorlesen(key);
}
function teilWartet(eintrag){
  return !!eintrag&&eintrag.grund==="teil_verweigert"&&(teilRechteGewechselt(eintrag)||teilAutoAus(eintrag)||Number.isFinite(eintrag.teilAm)&&Date.now()-eintrag.teilAm<TEIL_PAUSE_MS);   // K4-TEIL-ABGELEHNT : après TEIL_AUTO_MAX refus, plus de relance seule (fin du fichier)
}
function teilVerweigertMerken(key,e){
  const o=ausstandLesen();
  if(!o[key])return;
  const n={...o[key],grund:"teil_verweigert",teilAm:Date.now(),teilFehler:teilFehlerArt(e),teilVersuche:(Number(o[key].teilVersuche)||0)+1,rf:rechteFp()};delete n.rfFrei;   // H2 · 888 : l'empreinte des droits du refus
  ausstandSchreiben({...o,[key]:n});
  console.warn("[storage] Teil-Schreibung abgelehnt — bleibt in der Warteschlange:",key);
}
/** Les saisies d'une clé « à part » que le serveur a refusées : elles restent
 *  dans la file, le bandeau les dit. */
export function teilAbgelehnteSchreibungen(){
  return ausstehendeSchreibungen().filter((x)=>x.grund==="teil_verweigert").map(teilMitGrund);   // K4-TEIL-ABGELEHNT : avec le motif en allemand (fin du fichier)
}
/** « Erneut versuchen » : la pause tombe, la file repart maintenant. */
export async function teilErneutSenden(){
  const o=ausstandLesen();let n=false;
  for(const k of Object.keys(o))if(o[k]&&o[k].grund==="teil_verweigert"){o[k]={...o[k],teilAm:0,teilVersuche:0,rfFrei:true};n=true;}
  if(n)ausstandSchreiben({...o});
  return ausstandSenden();
}

// ============================================================
//  28.10.2026 · EXT-33 · S03 (Audit 26.10 ; Koordinator #20, point 6) —
//  L'INTENTION D'ÉCRITURE ET SA QUITTANCE. Schalter `v2:schreib_quittung`
//  (localStorage "1", ou app_config `schreib_quittung`="an" ; "aus" freine tout), ÉTEINT par défaut : éteint, aucune intention ne naît
//  (aucun en-tête) et `quittungErledigt` ne demande rien — le chemin
//  d'aujourd'hui, à l'identique.
//  Allumé : chaque écriture de la file porte une intention stable (`intent`, née
//  au dépôt dans `ausstandMerken`), envoyée à `app_state` en en-tête (supabase.js) ; le
//  serveur pose la quittance DANS LA TRANSACTION de l'écriture
//  (20261030400100). Une écriture dont la réponse s'est perdue (borne de 30 s,
//  réseau) reste en file comme aujourd'hui ; AVANT de la rejouer, on demande
//  « est-elle arrivée ? ». Oui : la version du serveur est reprise, l'entrée
//  sort de la file — plus de rejeu qui tombe sur SA PROPRE écriture et se dit
//  « Kollision ». Non, ou question sans réponse : le rejeu d'aujourd'hui.
//  Banc : __tests__/ext33-s03-schreib-quittung.test.js
// ============================================================
const SCHREIB_QUITTUNG_SCHALTER="v2:schreib_quittung";
let schreibQuittungTeam=null;export function schreibQuittungTeamSetzen(w){schreibQuittungTeam=w==="an"?"an":w==="aus"?"aus":null;}function schreibQuittungAn(){if(schreibQuittungTeam==="aus")return false;let l;try{l=typeof localStorage!=="undefined"?localStorage.getItem(SCHREIB_QUITTUNG_SCHALTER):null;}catch{l=null;}return l==="1"||(schreibQuittungTeam==="an"&&l!=="0");}   // K3-GPT-S03 (30.10) : + le Schalter d'ÉQUIPE app_config `schreib_quittung` (backendFlag.js) — "aus" = frein pour tous, prime sur le local ; absent = le local seul, comme avant
function neueIntent(){try{return typeof crypto!=="undefined"&&typeof crypto.randomUUID==="function"?crypto.randomUUID():null;}catch{return null;}}
// L'adaptateur (supabase.js) lit l'intention de la clé au moment d'écrire ; Schalter éteint : rien.
intentQuelleSetzen((key,wert)=>{if(!schreibQuittungAn())return null;const e=ausstandLesen()[key];return e&&e.intent&&e.json===wert?e.intent:null;});   // seule la saisie de CETTE intention la porte
import { mitKvSperre } from "./kvSperre.js"; import { leerMelden, leerWeg, leerVergessen } from "./leereAntwort.js"; import { intentQuelleSetzen } from "./schreibIntent.js"; import { kollisionMerken } from "./kollisionSpur.js"; import { leseFehlerMelden, leseFehlerFrei, leseFehlerLeserSetzen, zustandNeuLesen } from "./leseFehler.js"; import { schalterAn as gewonnenSchalterAn } from "./schalterKarte.js"; leseFehlerLeserSetzen((k,fb)=>k.endsWith("*")?sGetPraefix(k.slice(0,-1)):sGet(k,fb));   // I3 : « Erneut laden » d'une FAMILLE relit par prefixe (clef « plan:week:* »), pas par clef unique   // 29.10 Kollisions-Spur · 30.10 G6 Lesefehler (ligne neutre)
// PR-off-l-01 (complément, 11.11.2026, M2.p-off-l : « rejeu séquentiel, 2 requêtes par entrée », 500 entrées ≈ 100 s
// à 100 ms d'aller-retour) — la quittance (« cette saisie est-elle déjà arrivée ? ») ne change pas : c'est la garantie
// qu'une saisie arrivée ne repart pas. Elle est seulement DEMANDÉE D'AVANCE, QUITTUNG_PARALLEL à la fois, pendant que
// les envois partent dans l'ordre : N allers-retours séquentiels de moins. Un appel tombé rend `null` = « je ne sais
// pas » → l'envoi suit son cours (CAS), comme avant. Banc : l-storage-1111/pr-off-l-01-quittung-vorab.test.js
export const QUITTUNG_PARALLEL=6;
function quittungenVorab(paare){
  const aus=new Map();
  if(!schreibQuittungAn()||typeof window==="undefined"||!window.storage||typeof window.storage.quittung!=="function")return aus;
  const q=paare.filter(([,e])=>e&&e.intent);const tore=[];let frei=QUITTUNG_PARALLEL;
  const los=()=>{if(frei>0){frei--;return Promise.resolve();}return new Promise(r=>tore.push(r));};
  const fertig=()=>{const t=tore.shift();if(t)t();else frei++;};
  for(const [k,e] of q)aus.set(k,los().then(()=>window.storage.quittung(e.intent)).then(r=>{fertig();return r;},()=>{fertig();return null;}));
  return aus;
}
async function quittungErledigt(key,e,vorab){
  if(!schreibQuittungAn()||!e||!e.intent||typeof window==="undefined"||!window.storage||typeof window.storage.quittung!=="function")return false;
  let q;try{q=vorab?await vorab:await window.storage.quittung(e.intent);}catch{return false;}
  if(!q||q.angekommen!==true||q.key!==key)return false;
  versionen.set(key,{da:true,v:q.version!=null?Number(q.version):null});
  if(MEM[key]!==undefined&&JSON.stringify(MEM[key])===e.json)memVersion.set(key,versionen.get(key).v);
  spiegelStandMerken(key,versionen.get(key));
  ausstandErledigt(key,e.json);rejeuMelden(key,e.json);
  return true;
}
// EXT-32 (28.10.2026, audit P08) : les MÉTADONNÉES de pièces `file:<id>` (name, typ, groesse, sha256) sans leurs octets,
// par `window.storage.dateiMeta` (RPC app_state_datei_meta, SECURITY INVOKER : la RLS d'un GET). Rend `{ [rohKey]: meta }`
// pour les clés que le serveur a rendues, ou `null` = « je ne sais pas » (démo, poste seul, hôte sans meta, appel tombé) ;
// une clé absente de la réponse (refusée, inexistante, saisie en file) se lit par le chemin d'avant. Ne touche ni versions ni miroir.
export async function sDateiMeta(rohKeys){if(DEMO||!istTeamModus()||typeof window.storage.dateiMeta!=="function")return null;const zu=new Map();for(const k of rohKeys||[]){const key=echteKey(k);if(ausstandWert(key)==null)zu.set(key,k);}if(!zu.size)return {};try{const r=await mitLeseFrist(window.storage.dateiMeta([...zu.keys()]),"file:meta");if(!Array.isArray(r))return null;const aus={};for(const z of r){if(z&&zu.has(z.key))aus[zu.get(z.key)]={name:z.name??null,typ:z.typ??null,groesse:z.groesse!=null?Number(z.groesse):null,sha256:z.sha256??null};}return aus;}catch{return null;}}
// EXT-32 (28.10.2026, audit P10/P11) : le BILAN de fils de chat, calculé au serveur (`window.storage.chatBilanz`, rpc
// chat_faden_bilanz, SECURITY INVOKER : la RLS d'un GET), sans leur contenu. `rohGruppen` = liste de groupes de clés
// (un fil et ses fragments). Rend un tableau aligné sur les groupes : `{ da, anzahl, ungelesen, letzte, vonMa,
// archiviertAm, archiviertVon }` (`da:false` = aucune clé du groupe n'existe pour ce lecteur), ou `null` pour un groupe
// que le serveur ne peut pas juger (une clé en file d'écriture, une part propre au salarié, une clé lue par une table) ;
// `null` en entier = « je ne sais pas » (démo, poste seul, hôte sans bilan, appel tombé). Ne touche ni versions ni
// miroir : rien n'a été lu. 200 groupes par appel.
export async function sChatBilanz(rohGruppen,mich=null,dedup=true){if(DEMO||!istTeamModus()||typeof window.storage.chatBilanz!=="function")return null;const gruppen=(Array.isArray(rohGruppen)?rohGruppen:[]).map((g)=>(Array.isArray(g)?g:[]).map(echteKey));const aus=gruppen.map(()=>null);try{for(let i=0;i<gruppen.length;i+=200){const teil=gruppen.slice(i,i+200).map((g)=>(g.some((k)=>ausstandWert(k)!=null)?[]:g));const r=await mitLeseFrist(window.storage.chatBilanz(teil,mich,dedup),"chat:bilanz");if(!r||!Array.isArray(r.zeilen))return null;const unsicher=new Set(Array.isArray(r.unsicher)?r.unsicher:[]);const zeilen=new Map(r.zeilen.map((z)=>[Number(z.gruppe),z]));teil.forEach((g,j)=>{if(!g.length||unsicher.has(j))return;const z=zeilen.get(j);aus[i+j]=z?{da:true,anzahl:Number(z.anzahl)||0,ungelesen:Number(z.ungelesen)||0,letzte:z.letzte||null,vonMa:Array.isArray(z.von_ma)?z.von_ma:[],archiviertAm:z.archiviert_am??null,archiviertVon:z.archiviert_von??null}:{da:false,anzahl:0,ungelesen:0,letzte:null,vonMa:[],archiviertAm:null,archiviertVon:null};});}return aus;}catch{return null;}}
// ============================================================
//  29.10.2026 · K3-STORAGE-ABMELDEN (r359, Befund 1 PRÜFER-11) — CE QUE CETTE
//  PAGE A LU APPARTIENT AU COMPTE QUI L'A LU.
//
//  `versionen` (le compare-and-swap, l.254), `zuletztBekannt` (la version garée
//  d'une lecture tombée) et `geprueftWerte` (EGRESS-WEITERE, l.421) n'étaient
//  rangés que par clé. Sur un même appareil, B héritait des versions et des
//  valeurs gardées de A : une ligne de même version et même heure (la part
//  propre d'un salarié, `eigenTeil` dans supabase.js) rendait à B la copie de A
//  sans lecture pleine, et l'écriture identique de `verwaltung` pouvait être
//  avalée sur la foi d'une lecture de A.
//
//  LE COMPTE EST LU À LA MÊME SOURCE QUE LA FILE (`kontoJetzt`, l.950) — comme
//  `lesePuffer` dans supabase.js (l.847) : tout changement (A → B, A → personne)
//  oublie tout, et la lecture suivante est pleine. `kontoWerteVergessen` est
//  l'oubli explicite de la déconnexion (AuthGate.jsx, à côté de
//  `spiegelVergessen`). Ne touche NI la file `ausstand:*` (DOCTRINE B), NI
//  `MEM`, NI le miroir (`spiegelVergessen` s'en charge).
//
//  ⚠ EN FIN DE FICHIER À DESSEIN : `storage.js` est cité par numéro de ligne.
//  `Map.prototype.clear` et non `versionen.clear()` détourné : le `delete`
//  surchargé de `versionen` garerait des versions de A dans `zuletztBekannt`.
// ============================================================
//  Delta (ROT PRÜFER-21) : `kontoGen` compte les oublis — une lecture partie
//  sous A et revenue après l'oubli ne pose rien, `sGet` relit sous B (P1/P1b) ;
//  les lectures groupées, `gelesenVersion` et `frischGelesen` s'alignent aussi
//  (P2/P3, H1). H3 (Koordinator) : quitter un compte CONNU (A → B, A → personne)
//  oublie aussi `MEM` et le miroir — le repli hors ligne de B n'est pas A.
let werteKonto=null,kontoGen=0;
export function kontoWerteVergessen(){kontoGen++;try{frischSitzungWechsel();}catch{/* LOT FRAÎCHEUR */}if(ROH_BUENDEL)ROH_BUENDEL.vergessen();geprueftWerte.clear();abwesend.clear();leerVergessen();Map.prototype.clear.call(versionen);versionen.parken=null;zuletztBekannt.clear();}
function werteKontoAngleichen(){const id=kontoJetzt();if(id===werteKonto)return;const vorher=werteKonto;werteKonto=id;kontoWerteVergessen();if(vorher!==null){for(const k of Object.keys(MEM))delete MEM[k];memVersion.clear();memUnsicher.clear();spiegelVergessen();}}
// ============================================================
//  30.10.2026 · K4-TEIL-ABGELEHNT (r363.1, Koordinator #43 6522210824 /
//  6522328030) — LE BANDEAU DIT POURQUOI, ET LA FILE NE MARTÈLE PLUS.
//  « 1 Eingabe konnte nicht gesendet werden — Material » ne disait que la clé.
//  `teil_verweigert` naît à UN seul endroit : le rejeu d'une clé « à part »
//  (kvEigen.js, EIGEN_SCHLUESSEL) que le serveur refuse par un 4xx
//  (`istVerweigert`, dans `ausstandSenden`). On garde désormais la NATURE du
//  refus (code et statut, jamais le texte du serveur) et le bandeau la dit en
//  allemand. Un refus qui revient TEIL_AUTO_MAX fois ne repart plus seul
//  (« Automatisch wird es nicht mehr versucht ») ; « Erneut versuchen »
//  remet le compteur à zéro. Une collision n'arrive pas ici (`istKollision`
//  passe avant) ; `state:dokumente` et `state:lohnsaetze` ne sont pas des clés
//  « à part ». Banc : lib/__tests__/k4-teil-abgelehnt-grund.test.js
// ============================================================
export const TEIL_AUTO_MAX=3;
function teilAutoAus(eintrag){return !!eintrag&&(Number(eintrag.teilVersuche)||0)>=TEIL_AUTO_MAX;}
function teilFehlerArt(e){
  const code=String(e&&e.code||"").slice(0,12),st=Number(e&&e.status),msg=String(e&&e.message||"");
  const art=e&&e.kollision?"kollision":/_monat_zu\b/.test(String(e&&e.hint||e&&e.cause&&e.cause.hint||""))||/Monat\b.*(ab)?geschlossen/i.test(msg)?"monat_zu":code==="42501"||st===403||/Keine Berechtigung/i.test(msg)?"recht"
    :code==="PGRST202"||code==="42883"||st===404?"fehlt":code==="54000"||st===413?"zu_gross"
    :/^(22|23)/.test(code)?"form":"sonst";
  return {art,code:code||null,status:Number.isFinite(st)?st:null};
}
const TEIL_GRUND_TEXT={monat_zu:"Der Monat ist abgeschlossen",recht:"keine Berechtigung für diesen Eintrag",kollision:"jemand anderes hat diesen Eintrag geändert",
  form:"der Server hat den Inhalt als ungültig abgelehnt",zu_gross:"die Eingabe ist für den Server zu groß",
  fehlt:"die Server-Funktion fehlt noch (Update ausstehend)"};
/** 24.12 · A5 : le motif d'une saisie refusée (en file ou mise de côté), en allemand ; « » s'il n'y en a pas. */ export function refusText(e){const f=e&&e.teilFehler;return f&&f.art?TEIL_GRUND_TEXT[f.art]||"":"";} function teilMitGrund(x){
  const e=ausstandLesen()[x.key]||{},f=e.teilFehler||null;
  const art=f&&f.art?f.art:null;
  const teilText=!art?"vom Server abgelehnt":TEIL_GRUND_TEXT[art]||`vom Server abgelehnt (Code ${f.code||f.status||"?"})`;
  return {...x,teilGrund:art,teilText,teilVersuche:Number(e.teilVersuche)||0,teilAutoAus:teilAutoAus(e)};
}
// K1-MATERIAL-FIX (31.10.2026, Teil A) — l'entrée en file d'une clé pour le compte connecté : `{ json, grund, teilVersuche, server }`
// (server = le dernier état lu du serveur, le miroir) ou null ; sans entrée en file, la saisie « automatisch beiseitegelegt » au Papierkorb
// (grund « beiseitegelegt », K1-MATERIAL-FIX-2 : c'est là que Prod les a mises, 3 × le 30.10). Lecture seule : ni la file ni le Papierkorb ne sont touchés.
// K1-BAU-MAT3 (M1) : le Papierkorb est une liste par clé — `alle` porte les AUTRES saisies mises de côté de la clé (la plus récente reste `json`).
export function ausstandEintrag(rohKey){if(DEMO||!istTeamModus())return null;const key=echteKey(rohKey);const id=kontoAngleichen();const beiseite=(korbListenLesen()[key]||[]).filter((k)=>k.verworfenGrund===BEISEITE_GRUND&&typeof k.json==="string"&&(!k.konto||!id||k.konto===id));let e=ausstandLesen()[key];if(!e||typeof e.json!=="string"){const k=beiseite[beiseite.length-1];e=k?{...k,grund:"beiseitegelegt"}:null;}if(!e)return null;const alle=beiseite.map((k)=>k.json).filter((j)=>j!==e.json);let server=null;try{server=typeof localStorage!=="undefined"?localStorage.getItem("spiegel:"+key):null;}catch{/* miroir illisible : server reste null */}return {json:e.json,grund:e.grund||"netz",teilVersuche:Number(e.teilVersuche)||0,server,alle,...(e.vorab?{vorab:true}:{}),...(e.teilFehler?{teilFehler:e.teilFehler}:{})};}

// ============================================================
//  K1-UMZUG-U1 · KERN (31.10.2026, Koordinator #43 6541892984, KV-PLAN
//  « Étape 6 ») — LA PORTE DE LA LIGNE, POUR CHAQUE DOMAINE.
//
//  Inhaber 31.10 (#43 6541726201) : « chaque domaine doit avoir sa ligne ».
//  Mesuré (Deploy #43 6541757205) : les collisions viennent de ce que le
//  client écrit la valeur ENTIÈRE avec le CAS de la clé.
//
//  UN domaine s'annonce ici (`zeilenTuerSetzen`) avec :
//    · passt(key)  — les clés qui sont les siennes ;
//    · an()        — son interrupteur (`read_from["schreib_zeile.<d>"]`,
//                    backendFlag.schreibZeile), STANDARD AUS ;
//    · schreiben(key, val, basis, ent) — la ligne part par SA porte (RPC),
//      `ent` = les retraits annoncés de ce geste ({ids, grund} ou null) ; rend
//      ZEILE_BLOB quand le geste ne s'exprime pas en lignes (alors le chemin
//      d'aujourd'hui, inchangé) ; `{ nachlesen: true }` = la clé porte
//      d'autres lignes que les nôtres : sa version n'est plus la nôtre
//      (même doctrine que `cas: "fiche"`, EXT-28 D2). Le geste suivant se
//      calcule contre ce que CE navigateur a lu ou écrit en dernier
//      (`ZEILE_STAND`), jamais contre une relecture : une ligne d'un autre
//      poste qu'on n'a pas vue n'est ni effacée ni réécrite ; ZEILE_WARTET = réseau tombé : la valeur
//      entre dans la file (comme aujourd'hui) et repart par `nachsenden` ;
//    · nachsenden(key, json) — facultatif : ce qui attendait dans la file part
//      par la porte au lieu du blob.
//  Interrupteur AUS, ou aucune porte annoncée : `sSet` et le rejeu font
//  EXACTEMENT ce qu'ils faisaient (la seule différence est un test faux).
//  Générique (kv_zeilen_setzen) : lib/schreibZeile.js. eventlog : lib/verlauf.js.
// ============================================================
export const ZEILE_BLOB=Symbol("zeile-blob"),ZEILE_WARTET=Symbol("zeile-wartet");
const ZEILEN_TUEREN=[];
export function zeilenTuerSetzen(t){if(!t||!t.domaene)return;const i=ZEILEN_TUEREN.findIndex((x)=>x.domaene===t.domaene);if(i>=0)ZEILEN_TUEREN.splice(i,1,t);else ZEILEN_TUEREN.push(t);}
// v2c : la base est PAR COMPTE (un téléphone de chantier change de main) ; une clé lue « en part » (Eigen) n'a jamais de porte.
let zeileKonto;function zeileKontoPruefen(){const k=kontoJetzt();if(k!==zeileKonto){ZEILE_STAND.clear();ZEILE_ZEIT.clear();ZEILE_NACH.clear();zeileKonto=k;}}
function zeileEigen(key){try{return typeof window.storage.alsTeilGelesen==="function"&&!!window.storage.alsTeilGelesen(key);}catch{return true;}}   // PFLICHT (Deploy D6 #43 6542491639) : la part de CE compte s'écrit par app_state_eigen_schreiben, jamais par la porte
function zeilenTuerAngemeldet(key){for(const t of ZEILEN_TUEREN){try{if(t.passt(key))return t;}catch{/* */}}return null;}
function zeilenTuerFuer(key){if(DEMO||!istTeamModus())return null;zeileKontoPruefen();for(const t of ZEILEN_TUEREN){try{if(t.passt(key)&&t.an())return zeileEigen(key)?null:t;}catch{/* porte fermée = chemin d'aujourd'hui */}}return null;}   // r363.6 FEHLER-1 Nr. 1 : l'hôte (alsTeilGelesen) n'est interrogé que pour une clé dont une porte est annoncée ET ouverte — interrupteur AUS = aucun appel de plus qu'avant le KERN (« Lesen schreibt nie »)
function zeilenTuerZu(key){return ZEILEN_TUEREN.length>0&&!!zeilenTuerFuer(key);}
function zeileUhr(){zeileUhr.n=(zeileUhr.n||0)+1;return zeileUhr.n;}   // v2c ④ : horloge strictement croissante (deux instants de la même milliseconde restent ordonnés)
function zeileVeraltet(key,losZ){return losZ!=null&&ZEILE_NACH.has(key)&&ZEILE_ZEIT.has(key)&&losZ<ZEILE_ZEIT.get(key);}   // v2c ④ : seulement après une ligne écrite par la porte (EIN) — AUS ne passe jamais ici
const ZEILE_STAND=new Map(),ZEILE_NACH=new Set();function zeileGelesen(key,json,losAm){try{if(!ZEILEN_TUEREN.length||DEMO||!istTeamModus())return;zeileKontoPruefen();if(losAm!=null&&ZEILE_ZEIT.has(key)&&losAm<ZEILE_ZEIT.get(key))return;   /* K2 : une lecture partie AVANT notre dernière ligne écrite ne dit rien de la base */if(!zeilenTuerAngemeldet(key)||zeileEigen(key))return;if(ZEILE_NACH.has(key)){ZEILE_NACH.delete(key);nachKollision.delete(key);}ZEILE_STAND.set(key,json);}catch{/* témoin */}}   // v2c ① : toute lecture fraîche d'une clé ANNONCÉE (porte ouverte ou non) — un interrupteur posé en cours de session part de la lecture d'où vient la valeur
function zeileBlobGeschrieben(key,json){try{if(!ZEILEN_TUEREN.length)return;zeileKontoPruefen();if(!zeilenTuerAngemeldet(key)||zeileEigen(key))return;ZEILE_STAND.set(key,json);ZEILE_ZEIT.set(key,zeileUhr());}catch{/* témoin */}}   // v2c : le blob écrit EST la base suivante   // v2 (D9 c) : une lecture serveur après la porte rouvre le blob (valeur ET version viennent d'être lues)
// v2c ⑤ (Deploy, D7-Review — même classe que la « remise à zéro silencieuse ») : LA BASE DE GÉNÉRATION.
// Les setters de valeur entière (setLohn, setLohnAb, setLnState…) bâtissent leur valeur depuis un état React
// qui peut être PLUS VIEUX que le dernier lu. Les comparer au dernier lu remettrait en silence les lignes que
// d'autres ont écrites entre-temps. On retient donc, pour chaque valeur RENDUE par sGet/sGetViele (et chaque
// valeur écrite), de quel texte serveur viennent ses nœuds (WeakMap, profondeur ≤ 3, aucune copie) ; la valeur
// écrite garde ces mêmes objets pour ce qu'elle ne change pas — sa base est la lecture la plus ANCIENNE
// reconnue en elle. Rien de reconnu : base vide si le dernier lu est vide (rien à remettre), sinon le chemin
// d'aujourd'hui (ZEILE_BLOB). App.jsx inchangé.
const ZEILE_HERKUNFT=new WeakMap();
const zeileKnoten=(v)=>v!==null&&typeof v==="object";
function zeileHerkunft(key,wert,json,nr,ausWarte){try{
  if(!ZEILEN_TUEREN.length||DEMO||!istTeamModus()||!zeileKnoten(wert)||!zeilenTuerAngemeldet(key))return wert;
  if(ausWarte){const e=ausstandLesen()[key];json=e&&zeileKontoPasst(e)&&typeof e.zeileBasis==="string"?e.zeileBasis:null;nr=zeileUhr();}   // la saisie en file : sa base est celle de l'attente
  else if(json==null){const st=ZEILE_STAND.get(key);if(typeof st!=="string"||JSON.stringify(wert)!==st)return wert;json=st;nr=zeileUhr();}   // miroir, copie de l'onglet, valeur gardée : seulement si c'est EXACTEMENT le dernier lu
  if(typeof json!=="string")return wert;
  const h={key,nr:nr==null?zeileUhr():nr,json};
  const lauf=(v,t)=>{if(!zeileKnoten(v))return;ZEILE_HERKUNFT.set(v,h);if(t>=3)return;for(const k of Object.keys(v))lauf(v[k],t+1);};
  lauf(wert,0);
}catch{/* témoin */}return wert;}
function zeileErzeugungsBasis(key,val){try{
  let best=null;
  const lauf=(v,t)=>{if(!zeileKnoten(v))return;const h=ZEILE_HERKUNFT.get(v);if(h&&h.key===key){if(!best||h.nr<best.nr)best=h;return;}if(t>=3)return;for(const k of Object.keys(v))lauf(v[k],t+1);};
  lauf(val,0);
  if(best)return best.json;
  const st=ZEILE_STAND.get(key);if(typeof st!=="string")return null;
  const w=JSON.parse(st);
  if((Array.isArray(w)&&w.length===0)||(zeileKnoten(w)&&!Array.isArray(w)&&Object.keys(w).length===0))return st;   // rien à remettre : la base vide
  return zeileBasisAusVerlauf(key,st,val);   // v2g (A) : valeurs simples / listes de textes / copies — la règle des lignes (fin du fichier)   // rien de reconnu et rien à remettre : la base vide ; sinon le chemin d'aujourd'hui
}catch{return null;}}
// KERN v2 (K3/e) : la base de la ligne entre dans la file AVEC la valeur — la première attente garde la sienne.
function zeileBasisVerwerfen(key){try{ZEILE_STAND.delete(key);const o=ausstandLesen();if(!o[key]||typeof o[key].zeileBasis!=="string")return;const n={...o[key]};delete n.zeileBasis;ausstandSchreiben({...o,[key]:n});}catch{/* témoin */}}   // v2c ③ (U3-Review) : après une collision la base d'attente ne vaut plus rien — sinon l'attente retombe sans fin sur elle, même après rechargement
function zeileKontoPasst(e){const k=kontoJetzt();return !e||!e.konto||!k||e.konto===k;}   // v2c ③ : l'attente d'un AUTRE compte n'est ni reprise, ni rebasée, ni retirée par la porte
function zeileBasisMerken(key,zb,zp){try{const o=ausstandLesen();if(!o[key])return;const n={...o[key]};if(typeof n.zeileBasis!=="string"&&typeof zb==="string"){n.zeileBasis=zb;n.zeileBasisV=zeileTextVersion(key,zb);}if(!n.zeileGeste)n.zeileGeste=zeileGesteNeu();if(zp&&zp.length)n.zeilePruefen=zp;else delete n.zeilePruefen;if(n.zeileBasis===o[key].zeileBasis&&n.zeileGeste===o[key].zeileGeste&&JSON.stringify(n.zeilePruefen)===JSON.stringify(o[key].zeilePruefen))return;ausstandSchreiben({...o,[key]:n});}catch{/* témoin */}}
// v2e (Write-Skew) : les lignes de contrôle de la geste (`sSet(key, wert, { pruefen: [{teil, id, alt?}] })`), PLUS celles d'une attente plus ancienne de la même clé (sa valeur est reprise, sa règle aussi)
function zeilePruefenListe(key,teil){try{const alt=ausstandLesen()[key];const a=alt&&zeileKontoPasst(alt)&&Array.isArray(alt.zeilePruefen)?alt.zeilePruefen:[];const n=teil&&Array.isArray(teil.pruefen)?teil.pruefen.filter((p)=>p&&(p.id!=null||p.teil==="*blob")).map((p)=>({teil:p.teil||"",id:String(p.id),...(p.alt!==undefined?{alt:p.alt}:{})})):[];const m=new Map();for(const p of[...a,...n])m.set(p.teil+"\u0000"+p.id,p);return m.size?[...m.values()]:null;}catch{return null;}}
// KERN v2 (K3) : la porte, DANS seriellSchreiben, après outboxDepot. Rend ZEILE_BLOB pour que la suite (n°460, réseau) fasse le chemin d'aujourd'hui.
async function zeilenTuerInDerSchlange(key,val,json,ent,memGab,memVorher,zb,zp,teil){
  const t=zeilenTuerFuer(key);if(!t)return ZEILE_BLOB;
  const wart=ausstandLesen()[key];
  const basisJson=wart&&zeileKontoPasst(wart)&&typeof wart.zeileBasis==="string"?wart.zeileBasis:typeof zb==="string"?zb:null;   // v2c ⑤ (D7-Review) : la base D'OÙ VIENT la valeur (sa génération), jamais « le dernier lu »
  const ohne=basisJson==null&&t.basisNoetig!==false;if(ohne&&typeof t.ohneBasis!=="function")return ZEILE_BLOB;   /* r363.7.1 (Deploy LOW 1, #43 6543585902) : sans base la porte n'écrit JAMAIS ; `ohneBasis` = ce que le domaine fait d'aujourd'hui AVANT le blob (lohnsaetze : les taux par lohnsatz_schreiben), mêmes refus que la porte */   // v2c (Deploy-Review KERN v2 ① HOCH) : pas de base connue = le chemin d'aujourd'hui, JAMAIS une relecture comme base (elle effacerait en silence ce que d'autres ont écrit depuis la lecture d'où vient la valeur)
  const basis=basisJson!=null?JSON.parse(basisJson):undefined;   // une porte sans base (append-only, eventlog : basisNoetig:false) n'en a pas besoin
  let r;
  try{ZEILE_GESTE.jetzt=(wart&&zeileKontoPasst(wart)&&wart.zeileGeste)||zeileGesteNeu();ZEILE_GESTE.basisV=wart&&zeileKontoPasst(wart)&&typeof wart.zeileBasis==="string"&&wart.zeileBasisV!=null?wart.zeileBasisV:zeileTextVersion(key,basisJson);const lauf=ohne?t.ohneBasis(key,val,teil,ent):t.schreiben(key,val,basis,ent,wart&&Array.isArray(wart.zeilePruefen)?wart.zeilePruefen:zp);ZEILE_GESTE.jetzt=null;ZEILE_GESTE.basisV=null;r=await lauf;}
  catch(e){
    if(istKollision(e)){memZurueck(key,memGab,memVorher);ausstandErledigt(key,json,"kollision_raus");zeileBasisVerwerfen(key);throw e;}   // comme une VRAIE collision d'aujourd'hui : rien n'est écrit, le geste le sait
    if(istSchrumpfRefus(e)){memZurueck(key,memGab,memVorher);ausstandErledigt(key,json,"schrumpf_raus");e.schrumpf=true;schrumpfRefusMelden(key);throw e;}
    if(istSitzungTot(e)){sitzungTotMelden();ausstandGrundSetzen(key,"sitzung");throw e;}
    ausstandGrundSetzen(key,"verweigert");throw e;   // refus du serveur (droit, forme) : l'attente reste, nommée
  }
  if(r===ZEILE_BLOB||(ohne&&!(r&&r.ok===true&&r.ohneBasisZeile===true)))return ZEILE_BLOB;   // r363.7.1 : sans base, le chemin d'aujourd'hui — SAUF une ligne que `ohneBasis` a écrite PAR LA PORTE avec l'`alt` du domaine (KOLLISION 03.11, state:dokumente : lib/dokument/zeilenTuer.js — CAS de la fiche au lieu de la version de la clé)
  if(r===ZEILE_WARTET){console.warn("[storage] hors ligne — la ligne attend dans la file:",key);return;}
  if(r&&r.nachlesen){versionen.delete(key);nachKollision.add(key);ZEILE_NACH.add(key);}
  const gespeichert=r&&typeof r.basis==="string"?r.basis:json;spiegel(key,json);zeileTextV(key,gespeichert,r&&r.version);zeileGeschrieben(key,json,gespeichert,r&&r.version);zeileBeobachtet(key,gespeichert,true);   /* v2e (LOW) : le miroir suit la ligne écrite, comme le blob */zeileHerkunft(key,val,gespeichert,zeileUhr());   // K1-UMZUG-U2 (cd46da526) + B5 + v2f (R13 B1) : `basis` d'une porte = l'ENVOYÉ où SEULES les lignes de la geste portent leur texte stocké (contrat des portes, kvEintraege.basisMitGespeichert ; la porte U2 le tient déjà) — jamais les lignes étrangères d'une projection. C'est la base suivante : ZEILE_STAND, attente plus récente, génération de `val`
  return r;
}
// KERN v2b : la ligne est écrite. La base devient `json` — pour CE navigateur (ZEILE_STAND, et pas une
// lecture partie avant : K2) ET pour une attente plus récente de la même clé (K3 : elle ne repart que
// de ce qui n'est pas encore écrit).
const ZEILE_ZEIT=new Map();
function zeileGeschrieben(key,json,gespeichert,v){
  const b=typeof gespeichert==="string"?gespeichert:json;   // B5 / v2f : la base que la porte rend (contrat)
  ZEILE_STAND.set(key,b);ZEILE_ZEIT.set(key,zeileUhr());
  const o=ausstandLesen();if(!o[key]||!zeileKontoPasst(o[key]))return;
  if(o[key].json===json){ausstandErledigt(key,json);return;}
  ausstandSchreiben({...o,[key]:{...o[key],zeileBasis:b,zeileBasisV:v!=null?Number(v):null}});   // v2h : avec sa version KV · v2f : la base de la porte (contrat : sans lignes étrangères)
}
async function zeilenTuerNachsenden(key,eintrag){
  if(!eintrag)return true;   // l'attente est déjà partie (un geste vivant l'a emportée, K3)
  if(!zeileKontoPasst(eintrag))return false;   // v2c ③ : pas pour ce compte — le chemin d'aujourd'hui (qui la garde de côté)
  const t=zeilenTuerFuer(key);if(!t||typeof t.nachsenden!=="function")return false;
  ZEILE_GESTE.jetzt=eintrag.zeileGeste||null;ZEILE_GESTE.basisV=eintrag.zeileBasisV!=null?eintrag.zeileBasisV:zeileTextVersion(key,eintrag.zeileBasis);const lauf=t.nachsenden(key,eintrag.json,eintrag);ZEILE_GESTE.jetzt=null;ZEILE_GESTE.basisV=null;const r=await lauf;   // v2g (C) : la MÊME geste (son identifiant) — l'idempotence du serveur ne vaut que pour elle
  if(r===ZEILE_BLOB||r===false)return false;   // pas de base de ligne (attente d'avant la porte) ou porte absente : le rejeu d'aujourd'hui
  if(r===ZEILE_WARTET)throw new TypeError("Failed to fetch");   // toujours hors ligne : l'attente reste
  if(r&&r.nachlesen){versionen.delete(key);nachKollision.add(key);ZEILE_NACH.add(key);}
  if(r&&r.verworfen){const o=ausstandLesen();if(o[key]&&zeileKontoPasst(o[key])&&o[key].json===eintrag.json)ausstandErledigt(key,eintrag.json);return true;}{const g=r&&typeof r.basis==="string"?r.basis:eintrag.json;zeileTextV(key,g,r&&r.version);zeileGeschrieben(key,eintrag.json,g,r&&r.version);}return true;   // K1-UMZUG-U2 + B5 : `basis` comme plus haut · r363.7.1 (Deploy LOW 4) : une attente VERWORFEN n'a rien écrit — elle sort de la file, mais ne devient JAMAIS la base (ZEILE_STAND reste le dernier lu)
}

// ============================================================
//  K1-UMZUG-U1 KERN v2g (A) — L'ORIGINE DES VALEURS SIMPLES (Koordinator 13:38Z, D6/D7/D9).
//  Une valeur aux lignes SIMPLES (textes, nombres, horodatages : state:conf, state:wa, state:hinweise ;
//  listes de textes : plan:index, fileindex, chatindex) ne dit pas de quelle lecture elle vient. (Des lignes
//  OBJETS sans nœud lu — copie profonde, fichier — vont, elles, en valeur entière avec CAS : Deploy c1b.)
//  Règle des LIGNES (sans spécification : liste d'objets à `id` → par id, sinon par contenu ; objet → par
//  clé) : chaque lecture fraîche et chaque écriture propre sont OBSERVÉES ligne par ligne. Une ligne
//  dont une LECTURE a montré un changement qui n'est pas le nôtre (`wechsel`) depuis moins de
//  ZEILE_FENSTER_MS (le filet de 120 s d'echtzeitAbgleich : au-delà, tout écran a relu) est AMBIGUË.
//    · la geste ne touche aucune ligne ambiguë → la base = le dernier lu (la porte calcule ses lignes) ;
//    · elle en touche une → collision NOMMÉE (« mehrdeutig »), rien n'est écrit — jamais une remise
//      silencieuse d'une ligne qu'un autre vient d'écrire ;
//    · valeur vide, ou aucune ligne commune avec le dernier lu (« tout neuf », restauration d'un
//      fichier, décision Deploy c1b), ou pas exprimable → le chemin d'aujourd'hui (valeur entière, CAS).
//  Limite nommée : un état React plus vieux que la fenêtre et qu'aucune lecture n'a rafraîchi.
// ============================================================
const ZEILE_FENSTER_MS=120000;
const ZEILE_VERLAUF=new Map();
const ZEILE_GESTE={jetzt:null,basisV:null};
export function zeileGeste(){return ZEILE_GESTE.jetzt;}
export function zeileBasisVersion(){return ZEILE_GESTE.basisV;}   // v2h (D) : la version KV de la base de génération, lue par la porte avant tout await
const ZEILE_TEXT_V=new Map();
function zeileTextV(key,text,v){try{if(!ZEILEN_TUEREN.length||typeof text!=="string"||v==null||!Number.isFinite(Number(v)))return;let m=ZEILE_TEXT_V.get(key);if(!m){m=new Map();ZEILE_TEXT_V.set(key,m);}m.delete(text);m.set(text,Number(v));while(m.size>8)m.delete(m.keys().next().value);}catch{/* témoin */}}
function zeileTextVersion(key,text){const m=ZEILE_TEXT_V.get(key);return m&&typeof text==="string"&&m.has(text)?m.get(text):null;}   // lu par la porte (schreibZeile.js) au moment de l'appel, avant tout await
function zeileGesteNeu(){return neueIntent()||("g"+Date.now().toString(36)+Math.random().toString(36).slice(2,10));}
function zeileKanon(x){return JSON.stringify(x,(k,v)=>(v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map((y)=>[y,v[y]])):v));}
function zeileGrob(text){let v;try{v=typeof text==="string"?JSON.parse(text):text;}catch{return null;}const m=new Map();
  if(Array.isArray(v)){const n=new Map();for(const e of v){const t=zeileKanon(e);let k;if(zeileKnoten(e)&&!Array.isArray(e)&&(typeof e.id==="string"||typeof e.id==="number"))k="i:"+String(e.id);else{const c=(n.get(t)||0)+1;n.set(t,c);k="w:"+t+"#"+c;}if(m.has(k))return null;m.set(k,t);}return m;}
  if(zeileKnoten(v)){for(const k of Object.keys(v))m.set("k:"+k,zeileKanon(v[k]));return m;}
  return null;}
function zeileBeobachtet(key,text,eigen){try{
  if(!ZEILEN_TUEREN.length||typeof text!=="string"||!zeilenTuerAngemeldet(key)||zeileEigen(key))return;
  let h=ZEILE_VERLAUF.get(key);const rows=h&&h.text===text?h.grob:zeileGrob(text);if(!rows)return;   // K11 23.12 : la copie, puis le serveur, rendent souvent le même texte : ses lignes ne se refont pas
  const erst=!h;if(!h){h={rows:new Map()};ZEILE_VERLAUF.set(key,h);}h.text=text;h.grob=rows;
  const jetzt=Date.now();
  for(const rk of new Set([...rows.keys(),...h.rows.keys()])){
    const neu=rows.has(rk)?rows.get(rk):null;let e=h.rows.get(rk);
    if(!e){e={t:null,wechsel:0,eigen:[]};h.rows.set(rk,e);if(!erst&&!eigen)e.wechsel=jetzt;}   // une ligne APPARUE à une lecture (pas la première) : un changement d'un autre
    else if(e.t!==neu){if(eigen)e.eigen=[neu,...e.eigen.filter((x)=>x!==neu)].slice(0,4);else if(!e.eigen.includes(neu))e.wechsel=jetzt;}
    else if(eigen&&!e.eigen.includes(neu))e.eigen=[neu,...e.eigen].slice(0,4);
    e.t=neu;
    if(neu===null&&jetzt-e.wechsel>ZEILE_FENSTER_MS&&!eigen)h.rows.delete(rk);
  }
}catch{/* témoin */}}
function zeileBasisAusVerlauf(key,st,val){try{
  const rk=zeileGrob(st),rv=zeileGrob(JSON.stringify(val));if(!rk||!rv)return null;
  if(!rv.size)return null;   // (e) une valeur vide toute neuve : la valeur entière, exprès (CAS de la clé)
  for(const t of rv.values())if(t[0]==="{"||t[0]==="[")return null;   // Deploy c1b : des lignes OBJETS sans aucun nœud lu (copie profonde, fichier) = la valeur entière avec CAS ; la règle des lignes ne vaut que pour les valeurs SIMPLES
  const h=ZEILE_VERLAUF.get(key);const jetzt=Date.now();
  for(const k of new Set([...rk.keys(),...rv.keys()])){   // D'ABORD l'ambiguïté : elle vaut aussi pour le chemin de la valeur entière (qui remettrait la ligne en silence)
    if(rk.get(k)===rv.get(k))continue;
    const e=h&&h.rows.get(k);
    if(e&&e.wechsel&&jetzt-e.wechsel<ZEILE_FENSTER_MS)return{mehrdeutig:k.slice(2).replace(/#\d+$/,"")};
  }
  let gemeinsam=0;for(const [k,t] of rv)if(rk.get(k)===t)gemeinsam++;
  if(!gemeinsam)return null;   // rien en commun avec le dernier lu (tout neuf, fichier) : la valeur entière avec CAS (Deploy c1b)
  return st;
}catch{return null;}}
export function _zeileFensterFuerBank(ms){/* banc : le temps passe */for(const h of ZEILE_VERLAUF.values())for(const e of h.rows.values())if(e.wechsel)e.wechsel-=ms;}
export function zeileStandLesen(key){/* KOLLISION 03.11 : le dernier lu/écrit de la clé (ZEILE_STAND), COPIE analysée ; undefined = aucun ou illisible — pour la porte sans base (lib/dokument/zeilenTuer.js) */try{if(DEMO||!istTeamModus())return undefined;zeileKontoPruefen();const st=ZEILE_STAND.get(key);return typeof st==="string"?JSON.parse(st):undefined;}catch{return undefined;}}export function zeileStandEintrag(key,id,idFeld="id"){/* une fiche du dernier lu : undefined = pas de dernier lu (ou pas une liste), null = absente (naissance), sinon une copie */const l=zeileStandLesen(key);if(!Array.isArray(l))return undefined;const e=l.find((x)=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&x[idFeld]===id);return e===undefined?null:e;}export function _zeileStandFuerBank(key){/* banc (r363.7.1, LOW 4) : lecture seule de la base de ligne */return ZEILE_STAND.get(key);}
// ============================================================
//  03.11.2026 · PERF-0311 ② — CE QUI EST FRAIS NE SE RELIT PAS AVANT CHAQUE GESTE.
//  Kraftstoff relisait `state:fuelreq` (et le Fuhrpark, conf, conf2) avant chaque geste, juste après que l'écran les
//  avait lus ; chez le Mitarbeiter, c'est `app_state_eigen_lesen` (Prod : 31 720 appels, 159 ms) à chaque fois.
//  La copie de VERSIONS_GEPRUEFT sert SANS aller-retour seulement si TOUT tient : même compte, lue ou confirmée par la
//  tête il y a moins de FRISCH_MS, la version connue pour le CAS est la sienne, rien en file ni en vol, pas de
//  collision, et l'hôte atteste que son canal temps réel (app_state_signal) est vivant depuis AVANT la confirmation
//  sans aucun changement de la clé depuis (`window.storage.stillSeit`). Sinon : la tête, ou la lecture, comme avant.
//  Le CAS ne bouge pas : l'écriture part de la version connue ; une écriture d'ailleurs que la Echtzeit n'a pas
//  encore dite fait refuser le CAS — la collision oublie la version, et le rejeu relit en entier.
// ============================================================
const FRISCH_MS=15000;
function echtzeitStill(key,g){
  if(!g||!Number.isFinite(g.ab)||g.ab<=0||Date.now()-g.ab>FRISCH_MS||g.konto!==kontoJetzt())return false;
  if(ausstandWert(key)!=null||ausstandHat(key)||nachKollision.has(key)||memUnsicher.has(key))return false;
  const s=typeof window!=="undefined"?window.storage:null;
  try{return !!(s&&typeof s.stillSeit==="function"&&s.stillSeit(key,g.ab)===true);}catch{return false;}
}
// ============================================================
//  03.11.2026 · PERF-0311 Zusatz ⑤ — LA FILE NE RENVOIE PLUS LE JOURNAL AU KV
//  QUAND IL VIT EN TABLES.
//  Une écriture de state:eventlog* mise en file AVANT le passage à
//  `read_from.verlauf = "tables"` repartait par `window.storage.set` vers le
//  KV. La porte de la famille (lib/verlauf.js, zeilenTuerSetzen « eventlog »)
//  s'ouvre désormais aussi en « tables » (lib/verlaufTabelle.js
//  verlaufZeileSchreiben) : les entrées partent par `verlauf_anhaengen`
//  (idempotent par l'id : une entrée déjà là compte « bereits », rien n'est
//  doublé ni perdu), le compteur et ce qui n'est pas une liste sortent de la
//  file sans toucher le KV. Il suffit que la porte soit POSÉE quand la file
//  repart : `verlauf.js` est chargé ici, à la demande (pas d'import statique,
//  cycle n°98), seulement si la file porte une clé de la famille.
// ============================================================
function istEventlogFamilie(k){return /^(demo:)?state:eventlog(_|$)/.test(String(k||""));}
async function eventlogTuerLaden(){try{await import("./verlauf.js");}catch(e){console.warn("[storage] verlauf.js nicht ladbar — die Warteschlange des Journals wartet",e);}}

// ============================================================
//  H2 · grappe « fusion » (06.11.2026, AUDIT-H2 storage.js:2205 / :2183 /
//  :2374 / :819) — CE QUI NE SE FUSIONNE PAS SEUL EST GARÉ.
//
//  LE FAIT (staging, 06.11 01:07Z) : après une cascade de Baustelle, les données
//  POSITIONNELLES (index du Kasten dans la clé ou dans la valeur, listes sans
//  id) ont été décalées ; la fusion automatique de la file, qui les prend pour
//  de simples valeurs, rejoue alors une saisie sur le MAUVAIS Kasten.
//
//  LA RÈGLE, fermée en cas d'échec : quand la fusion ne peut pas être sûre,
//  RIEN n'est écrit. L'entrée est GARÉE — elle reste dans la file, entière,
//  motif « kollision » + `geparkt` (cause, heure), visible
//  (`ausstehendeSchreibungen` : `wartetAufBestaetigung`), et n'en sort que par
//  une décision explicite : `ausstandBestaetigen` (envoyer) ou
//  `ausstandVerwerfen` (corbeille, récupérable). Jamais supprimée.
// ============================================================
import { D6_WERT_INDEX_SCHLUESSEL as H2_D6_WERT, D6_POSITIONS_SCHLUESSEL as H2_D6_POS } from "./umzug/d6Ziele.js"; import { sensibleKonflikte, nurServerStempel } from "./offlineSensibel.js";   // LOT G 1 (11.11.2026) : champs sensibles, module pur
const H2_POSITIONELL=new Set([...H2_D6_WERT,...H2_D6_POS]);   // 2183 : index du Kasten dans la CLÉ (ist, anwesen, psaq, hinweise, elkontrolle)
const h2Positionell=(key)=>H2_POSITIONELL.has(String(key||"").replace(/^demo:/,""));
const h2Block=(k)=>!!k&&(Array.isArray(k.server)||Array.isArray(k.meins));
const H2_UEBERHOLT="Automatisch zurückgehalten (Zusammenführung unsicher), dann von einer neuen Eingabe abgelöst — hier aufbewahrt";   // une saisie garée qu'une nouvelle remplace va au Papierkorb, jamais à la trappe ; quota plein → elle reste en file
function h2Geparkt(e){return !!(e&&e.geparkt&&HALTEGRUENDE.has(e.grund)&&!nurServerStempel(e.geparkt));} const h2Sensibel=(key,konflikte)=>offlineSensibelAn&&!istEventlogFamilie(key)&&!ZAEHLER_SCHLUESSEL.has(key)&&sensibleKonflikte(key,konflikte).felder.length>0;   // LOT G 1 : un champ sensible (heures, paie, argent, quantités, statut) changé des DEUX côtés ne se tranche jamais seul — derrière l'interrupteur read_from["offline_sensibel"] (AUS par défaut : l'ordre du 22.10 « tout automatiquement, sans OK » reste la règle ; fin du fichier)
/** Le jeu des chemins (index compris) de deux valeurs est-il le même ? Une ré-indexation retire, ajoute ou décale des chemins. */
function h2Pfade(v,pre="",aus=new Set()){if(v&&typeof v==="object"){const k=Object.keys(v);if(!k.length)aus.add(pre+"{}");for(const x of k)h2Pfade(v[x],pre+"/"+x,aus);}else aus.add(pre);return aus;}
function h2GleicheIndizes(a,b){const x=h2Pfade(a),y=h2Pfade(b);if(x.size!==y.size)return false;for(const p of x)if(!y.has(p))return false;return true;}
/** La cause qui interdit la fusion automatique, ou null. */
function h2ParkGrund(key,{da,basis,meins,server,konflikte,eintrag}){
  if(!da||gleichwertig(meins,server)||(eintrag&&eintrag.entschieden))return null;   // tour 6 : la personne a décidé → la fusion de ca85                     // rien à écraser / déjà là
  if(h2Positionell(key))return basis!==undefined&&(gleichwertig(server,basis)||h2GleicheIndizes(basis,server))?(h2Sensibel(key,konflikte)?"sensibel":null):"positionell";   // 2205 / 2183 : index du Kasten dans la valeur ou dans la clé — les gardes D6 ne passent pas par ici · tour 4 : garée seulement si les INDEX ont bougé (jeu de chemins différent) ; mêmes index → fusion à trois voies, comme ca85
  if(konflikte.some(h2Block))return"liste_ohne_id";                   // 2205 : une liste sans id ne se tranche pas en bloc
  if(basis===undefined&&eintrag&&eintrag.vorab&&!istEventlogFamilie(key))return"vorab_ohne_ausgangsstand";   // 819 : dépôt pré-réseau / pagehide mort avant la réponse — copie peut-être périmée, aucune base : jamais la clé entière
  if(basis===undefined&&zeilenListe(meins)&&zeilenListe(server)&&!istEventlogFamilie(key))return"ohne_ausgangsstand";   // 2374 : l'union sans lecture de départ ressuscite ce que l'autre a supprimé — réservée aux clés à lignes ajoutées (state:eventlog*)
  return h2Sensibel(key,konflikte)?"sensibel":null;   // LOT G 1 (11.11.2026) : garée avec les deux valeurs, la personne choisit
}
/** Garer : la saisie reste en file, entière ; rien n'est écrit ni retiré. */
function zurEntscheidungParken(key,eintrag,ursache,sv,mehr){
  const o=ausstandLesen();const e=o[key];
  if(!e||e.json!==eintrag.json)return"offen";                          // une saisie plus récente a pris la place : jugée à son tour
  if(!h2Geparkt(e)){const{entschieden,entschiedenAuf,meinsGilt,serverGilt,...r}=e;void entschieden;void entschiedenAuf;void meinsGilt;void serverGilt;ausstandSchreiben({...o,[key]:{...r,grund:"kollision",geparkt:{ursache,am:Date.now(),...(sv!==undefined?{sv}:{}),...(mehr&&typeof mehr==="object"?mehr:{})}}});}   // tour 5 · (3) : la version du serveur VUE ; garée, une décision passée ne vaut plus
  console.warn("[storage] Zusammenfuehrung nicht automatisch — wartet auf Entscheidung:",key,ursache);
  meldeSchreiben(key);
  return"offen";
}
// ============================================================
//  LOT H2 · storage.js:888 (06.11.2026) — UN REFUS DE DROIT NE PASSE PAS
//  TOUT SEUL QUAND LES DROITS CHANGENT.
//  Une écriture refusée (RLS, 403 : « verweigert », « teil_verweigert »)
//  était retentée automatiquement, et passait dès qu'un admin donnait le
//  droit — sous des droits que la saisie n'avait pas. L'entrée porte
//  maintenant l'empreinte des droits du refus (`rf` : la table vivante
//  `role_permissions` + catalogue + le rôle de l'appareil). Le rejeu
//  automatique ne la retente que si l'empreinte est CONNUE et INCHANGÉE (le
//  comportement d'avant) ; sinon elle reste garée dans la file, visible, et
//  seul un geste la relâche : `ausstandBestaetigen`, `teilErneutSenden`,
//  `ausstandWiederherstellen` (`rfFrei`). Empreinte inconnue = doute = garée.
// ============================================================
import { rechteGeladen, rechteStand, rechteRoh } from "./rechteSpeicher.js"; import { abgelehntGrundAn, serverGrundAus } from "./abgelehntGrund.js"; import { memVersionGeparktAn } from "./memVersionGeparkt.js"; import { schalterWertGemerkt } from "./schalterKarte.js";   /* n°233 */   /* UI-TEXTE 1119 (a50h) */ import { letzteRolleLesen } from "./letzteRolle.js";
let rfCache=null;
function rechteFp(){
  try{
    if(!rechteGeladen())return null;
    const stand=rechteStand(),rolle=letzteRolleLesen()||"";
    if(rfCache&&rfCache.stand===stand&&rfCache.rolle===rolle)return rfCache.fp;
    const roh=rechteRoh()||{};
    const z=(Array.isArray(roh.zeilen)?roh.zeilen:[]).map((x)=>String(x&&x.rolle)+"|"+String(x&&x.permission)).sort();
    const kat=(Array.isArray(roh.katalog)?roh.katalog:[]).map(String).sort();
    const text=rolle+"#"+z.join(",")+"#"+kat.join(",");
    let h=0x811c9dc5;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}
    const fp=rolle+":"+z.length+":"+h.toString(36);
    rfCache={stand,rolle,fp};return fp;
  }catch{return null;}
}
/** « teil_verweigert » (jamais à la corbeille, relance bornée) : retenue dès que
 *  l'empreinte du refus est connue et que celle d'aujourd'hui diffère ou manque,
 *  ou que le refus est sans empreinte et qu'une table est lue maintenant. Seul
 *  cas laissé au comportement d'avant : aucune table, ni au refus ni maintenant. */
function teilRechteGewechselt(e){
  if(!e||e.rfFrei)return false;
  const jetzt=rechteFp(),rf=e.rf==null?null:e.rf;
  return rf!==jetzt;
}
function rechteUnveraendert(e){
  if(!e)return false;
  if(e.rfFrei)return true;
  const jetzt=rechteFp();
  return jetzt!=null&&e.rf===jetzt;
}
// ============================================================
//  LOT H2 · storage.js:934 (06.11.2026) — UN ONGLET PÉRIMÉ NE RAMÈNE NI NE
//  REJOUE CE QU'UN AUTRE A ÉCARTÉ.
//  La file (`ausstand:schreiben`), le dépôt des autres comptes
//  (`ausstand:fremd`) et le Papierkorb étaient lus UNE fois par onglet, puis
//  réécrits en entier depuis cette copie : un second onglet rejouait une
//  saisie écartée ailleurs, la remettait sur le disque, et effaçait du
//  Papierkorb ce qu'un autre venait d'y déposer. Chaque lecture compare
//  maintenant le texte du disque à celui que cet onglet a lu ou écrit en
//  dernier ; s'il a changé, la copie est relue avant toute décision. Le rejeu
//  d'une entrée retenue revérifie qu'elle est toujours là, inchangée.
//  Exceptions fermées : file en IndexedDB (le disque localStorage n'y fait pas
//  foi) et copie mémoire que le disque a refusée (quota) — on garde alors la
//  copie de l'onglet plutôt que de perdre ce qu'elle seule porte.
// ============================================================
function plattePruefen(k,roh,aufPlatte){
  try{
    if(!aufPlatte||roh===undefined)return false;   // jamais lu par cet onglet : la copie vient d'ailleurs (IndexedDB), on ne la remplace pas
    if(k===AUSSTAND_KEY&&outboxIdbAn())return false;
    const jetzt=localStorage.getItem(k);
    return jetzt!=null&&jetzt!==roh;   // un disque qui ne rend RIEN ne vide pas la copie de l'onglet (aucun onglet n'efface ces clés : il y écrit « {} »)
  }catch{return false;}
}
function haltWegGeraeumt(key,e){if(!HALTEGRUENDE.has(e.grund))return false;const jetzt=ausstandLesen()[key];return !jetzt||jetzt.json!==e.json;}
// ============================================================
//  LOT H2 · assemblage (storage.js:484 × 888 / porte Material) — une entrée
//  DÉJÀ retenue (« teil_verweigert », « verweigert ») garde
//  son motif quand une lecture voit une autre version : la garde 484 ne pose
//  toujours pas la version fraîche (CAS fermé, `nachKollision`), mais ne
//  déguise plus le refus en « kollision » — la garde des droits (888) et la
//  porte Material (GEPARKT_GRUENDE) continuent de la voir.
//  Banc : src/__tests__/h2/h2-484-haltegrund-bleibt.test.js
// ============================================================
var H2_SCHON_ZURUECKGEHALTEN=new Set(["teil_verweigert","verweigert"]);
// ============================================================
//  H2-bis · 2 (06.11.2026) — UNE COLLISION NE PERD NI R NI S.
//  R est retenue sur K ; la saisie S remplace R au dépôt pré-réseau (une
//  entrée par clé, n°404 ; R garée part au Papierkorb, H2 · fusion) ; le
//  serveur refuse S (collision vraie ou Schrumpf-Wache) et la sortie retire
//  S de la file : il ne restait rien. On rend alors R à la file, telle
//  qu'elle était (et sa lecture de départ), et on la reprend du Papierkorb
//  si ce même dépôt l'y avait mise. S, elle, remonte à l'appelant (sSeriell).
//  Banc : src/__tests__/h2bis/h2bis-2-kollision-retenue.test.js
// ============================================================
function h2bisHaltVorher(key){try{const v=ausstandLesen()[key];if(!v||!HALTEGRUENDE.has(v.grund)&&!(SCHRUMPF_SCHLUESSEL.test(key)&&v.fb))return null;/* A5 24.12 : aussi les fiches qui attendent (fin du fichier) */return{e:{...v},b:basisLesen()[key]};}catch{return null;}}
function h2bisHaltZurueck(key,vor){
  if(!vor)return;
  const o=ausstandLesen();if(o[key])return;   // quelque chose est encore en file pour K : on n'y touche pas
  if(h2Geparkt(vor.e)){const l=korbListenLesen();const a=l[key]||[];const i=a.findIndex((x)=>x&&x.json===vor.e.json&&x.verworfenGrund===H2_UEBERHOLT);if(i>=0)korbListenSchreiben({...l,[key]:[...a.slice(0,i),...a.slice(i+1)]});}
  ausstandSchreiben({...o,[key]:vor.e});
  if(typeof vor.b==="string")basisSchreiben({...basisLesen(),[key]:vor.b});
}
// ============================================================
//  H2-bis · 3 (06.11.2026) — LE JOURNAL DES SORTIES DE FILE.
//  Avant : une seule ligne `system.ausstand_nachsenden_abgebrochen` par tour,
//  qui ne nommait que la PREMIÈRE clé. Désormais :
//   · la ligne d'abandon porte `retenues` : TOUTES les entrées retenues de la
//     file à la fin du tour (clé, ts, compte HACHÉ, motif, empreinte) ;
//   · un journal local borné (`ausstand:journal`, FILE_JOURNAL_MAX lignes,
//     les plus anciennes tombent) garde chaque mouvement : eingereiht,
//     ersetzt, gesendet, verworfen, beiseitegelegt, fremd_geparkt,
//     kollision_raus, schrumpf_raus, ohne_geste_raus, abgebrochen.
//  JAMAIS une valeur : l'empreinte est un hachage du texte et sa longueur,
//  le compte est haché. Un journal plein ou refusé (quota) ne bloque rien.
//  Banc : src/__tests__/h2bis/h2bis-3-file-journal.test.js
// ============================================================
const FILE_JOURNAL_KEY="ausstand:journal2";const FILE_JOURNAL_MAX=500;   // tour 3 · m4 : CLÉ NEUVE — un onglet d'avant (tableau JSON) lisait les lignes comme [] et écrasait l'historique ; l'ancienne clé est ignorée
function h2bisHash(t){let a=0x811c9dc5,b=0x9747b28c;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,0x01000193)>>>0;b=Math.imul(b^c,0x5bd1e995)>>>0;b=(b^(b>>>15))>>>0;}return a.toString(16).padStart(8,"0")+b.toString(16).padStart(8,"0");}
function fileKontoHash(k){return k?"k-"+h2bisHash("josan-konto:"+k):null;}
function fileEmpreinte(json){return typeof json==="string"?"f-"+h2bisHash(json)+"-"+json.length:null;}
// Relecture du coordinateur : « eingereiht » s'écrit AU DÉPÔT, avant l'envoi (un onglet qui meurt pendant la
// requête laissait « gesendet » sans « eingereiht »). Tour 3 · m4 : le journal est en LIGNES (une ligne JSON par
// mouvement), JAMAIS plus de FILE_JOURNAL_MAX, et une écriture de saisie ne coûte qu'UNE lecture et UNE écriture :
// seuls « ersetzt » (suivi aussitôt de « eingereiht ») et « gesendet » attendent en mémoire (jusqu'à la prochaine écriture du
// journal, pagehide ou onglet caché) ; tout autre mouvement (eingereiht, verworfen, geparkt, …) est écrit sur-le-champ. Pourquoi « gesendet » attend : tour 4, fin du fichier.
// Banc : src/__tests__/h2bis/h2bis-tour3.test.js (m4).
const FILE_JOURNAL_SPAETER=new Set(["ersetzt","gesendet"]);let fileJournalWartend="";
function fileJournalRoh(){
  try{const v=(localStorage.getItem(FILE_JOURNAL_KEY)||"")+fileJournalWartend;if(!v)return[];
    const l=[];for(const t of v.split("\n")){if(!t)continue;try{l.push(JSON.parse(t));}catch{/* ligne coupée */}}
    return l.slice(-FILE_JOURNAL_MAX);}
  catch{return[];}
}
function fileJournal(ev,key,e,motiv){
  try{
    const z={ev,am:Date.now(),key:key==null?null:String(key),ts:(e&&Number.isFinite(e.ts))?e.ts:null,
      konto:fileKontoHash((e&&e.konto)||null),motiv:motiv!=null?String(motiv).slice(0,200):(e&&e.grund)||null,fp:fileEmpreinte(e&&e.json)};
    fileJournalWartend+=JSON.stringify(z)+"\n";
    if(!FILE_JOURNAL_SPAETER.has(ev))fileJournalLeeren();
    // tour 5 : pas de minuteur — une écriture différée tombait au milieu d'une passe sans rapport (k4-lesen-schreibt-nie-dokumente ⑤)
  }catch{/* quota : le journal ne retient jamais la file */}
}
function h2bisMerkJournal(key,vor,neu){
  if(!neu)return;
  if(vor&&vor.json!==neu.json)fileJournal("ersetzt",key,vor,"ersetzt durch "+fileEmpreinte(neu.json));
  if(!vor||vor.json!==neu.json)fileJournal("eingereiht",key,neu);
}
function fileRetenues(){try{const o=ausstandLesen();return Object.keys(o).filter((k)=>o[k]&&HALTEGRUENDE.has(o[k].grund)).slice(0,200).map((k)=>({key:k,ts:Number.isFinite(o[k].ts)?o[k].ts:null,konto:fileKontoHash(o[k].konto||null),grund:o[k].grund,fp:fileEmpreinte(o[k].json)}));}catch{return[];}}
function fileJournalAbbruch(abbruch){try{const o=ausstandLesen();for(const k of Object.keys(o))if(o[k]&&HALTEGRUENDE.has(o[k].grund))fileJournal("abgebrochen",k,o[k],abbruch&&abbruch.grund);}catch{/* témoin */}}
/** Le journal des mouvements de la file (sans valeur), le plus récent en dernier. */
export function ausstandJournal(){return fileJournalRoh().map((z)=>({...z}));}
// ============================================================
//  H2-bis · 4 (06.11.2026) — UNE TRACE DE FUSION TIENT DANS LA TABLE.
//  verlauf_anhaengen refuse `details` au-delà de 65 536 octets : la ligne
//  restait dans `ausstand:spur-offen`, rejouée et refusée à chaque tour.
//  Au-delà de SPUR_DETAILS_GRENZE (60 Kio), on garde les chemins (`pfad`,
//  chacun coupé à 512 signes) et le nombre de champs écrasés, et on retire
//  les valeurs (`vorher`/`nachher`) ; ce qui reste trop lourd est remplacé
//  par sa taille. La coupe est DITE (`gekappt`). Les valeurs, elles, restent
//  sur l'appareil (`ausstand:ueberschrieben`).
//  Banc : src/__tests__/h2bis/h2bis-4-spur-gross.test.js
// ============================================================
const SPUR_DETAILS_GRENZE=60*1024;
function spurBytes(x){try{return new TextEncoder().encode(JSON.stringify(x===undefined?null:x)).length;}catch{return Infinity;}}
function spurDetailsKappen(d){
  const roh=spurBytes(d);if(roh<=SPUR_DETAILS_GRENZE||!d||typeof d!=="object")return d;
  const u=Array.isArray(d.ueberschrieben)?d.ueberschrieben:[];
  const out={...d,ueberschrieben:u.map((k)=>({pfad:String(k&&k.pfad!=null?k.pfad:"").slice(0,512)})),gekappt:{bytes:roh,ueberschriebenAnzahl:u.length}};
  for(const f of Object.keys(out))if(f!=="ueberschrieben"&&f!=="gekappt"&&spurBytes(out[f])>4096)out[f]={gekappt:true,bytes:spurBytes(out[f])};
  while(spurBytes(out)>SPUR_DETAILS_GRENZE&&out.ueberschrieben.length){out.ueberschrieben=out.ueberschrieben.slice(0,Math.floor(out.ueberschrieben.length/2));out.gekappt.pfadeGezeigt=out.ueberschrieben.length;}
  return out;
}
// ============================================================
//  H2-bis · 5 (06.11.2026) — UNE BORNE CONTRE LA BOUCLE DE FUSION.
//  Observé : state:dokumente refusionnée 283 fois en 76 min, kaskade_journal
//  90 fois (« ganz, ohne Ausgangsstand »). Chaque fusion ABOUTIE d'une même
//  (clé, ts) est comptée sur le disque (`ausstand:fusionen`, survit au
//  rechargement) ; à SCHLEIFE_MAX, l'entrée n'est plus fusionnée : elle est
//  garée (`geparkt.ursache = "schleife"`), visible, et attend un geste
//  (ausstandBestaetigen / ausstandVerwerfen). Un tour tombé au réseau ne
//  compte pas. Un autre ts (nouvelle saisie) remet le compte à zéro.
//  Banc : src/__tests__/h2bis/h2bis-5-schleife.test.js
// ============================================================
const SCHLEIFE_KEY="ausstand:fusionen";const SCHLEIFE_MAX=5;
function schleifeLesen(){try{const v=localStorage.getItem(SCHLEIFE_KEY);const o=v?JSON.parse(v):{};return o&&typeof o==="object"&&!Array.isArray(o)?o:{};}catch{return{};}}
function schleifeErreicht(key,e){const z=schleifeLesen()[key];return !!(z&&e&&z.ts===e.ts&&z.n>=SCHLEIFE_MAX);}   // M2 : pas d'exemption définitive — c'est la décision (ausstandBestaetigen) qui remet le compte à zéro
function schleifeZaehlen(key,e){
  try{
    const o=schleifeLesen();const z=o[key];
    o[key]=z&&e&&z.ts===e.ts?{ts:z.ts,n:z.n+1}:{ts:e?e.ts:null,n:1};
    const ks=Object.keys(o);if(ks.length>200)for(const k of ks.slice(0,ks.length-200))delete o[k];
    localStorage.setItem(SCHLEIFE_KEY,JSON.stringify(o));
  }catch{/* quota : pas de borne, comme avant */}
}
// H2-bis · M1 (relecture du coordinateur) — LA COUPE NE SERT QU'À `spur-offen`, QUAND LA COPIE LOCALE EXISTE.
// Dans la branche `imVerlauf` de zusammenfuehrenUndSenden, la trace est la SEULE copie des valeurs écrasées :
// une trace coupée déclarée écrite laissait partir la fusion, et les valeurs n'étaient plus nulle part. Là, la
// ligne part ENTIÈRE ou ne part pas (au-delà de la borne de la table, rien n'est envoyé : l'entrée reste en file,
// comme à la base). Banc : src/__tests__/h2bis/zz-spur-kappe-verlust.test.js
const SPUR_TABELLE_GRENZE=65536;
function spurDetailsFuer(d,ganz){
  if(!ganz)return spurDetailsKappen(d);
  if(spurPgBytes(d)>SPUR_TABELLE_GRENZE)throw new Error("Spur zu groß für den Verlauf — nichts gesendet, der Eintrag bleibt in der Warteschlange");
  return d;
}
// H2-bis · M2 (relecture du coordinateur) — la décision humaine remet le compte de la clé à zéro (la borne rejoue
// après SCHLEIFE_MAX nouvelles fusions, et l'on redemande), et l'arrêt est DIT au serveur : une ligne au Verlauf
// (clé, motif, compte, empreinte — jamais la valeur), par la même voie que les traces de fusion (spur-offen).
// Bancs : src/__tests__/h2bis/zz-schleife-entschieden.test.js, h2bis-5-schleife.test.js
function schleifeVergessen(key){try{const o=schleifeLesen();if(!Object.prototype.hasOwnProperty.call(o,key))return;delete o[key];localStorage.setItem(SCHLEIFE_KEY,JSON.stringify(o));}catch{/* quota : la borne garde son compte */}}
function schleifeSpur(key,e){try{spurOhneWarten({aktion:"ausstand_schleife_gestoppt",key,eintrag:{grund:(e&&e.grund)||null,konto:(e&&e.konto)||null,ts:(e&&e.ts)||null},details:{motiv:"schleife",fusionen:SCHLEIFE_MAX,fp:fileEmpreinte(e&&e.json)}});}catch{/* la ligne attendra : spur-offen */}}
// ============================================================
//  H2-bis · TOUR 3 (06.11.2026) — ajouts de fin de fichier (les numéros de ligne de 57734cf9b restent).
//  m1 : la trace ENTIÈRE d'une fusion sans copie locale dépasse la table (64 Kio) → l'entrée est garée sous
//       `spur_zu_gross` (visible dans la Tafel), jamais comptée comme boucle.
//  m4 : vidage du journal en mémoire — une lecture, une écriture, au plus FILE_JOURNAL_MAX lignes.
//  Banc : src/__tests__/h2bis/h2bis-tour3.test.js
// ============================================================
function spurZuGross(z){const e=z.eintrag||{};return spurPgBytes({key:z.key,konto:e.konto||null,ts:e.ts||null,...z.details})>SPUR_TABELLE_GRENZE;}
function fileJournalLeeren(){
  if(!fileJournalWartend)return;
  const neu=fileJournalWartend;fileJournalWartend="";const ls=localStorage;
  try{
    if(!fileJournalAltWeg){fileJournalAltWeg=true;try{ls.removeItem("ausstand:journal");}catch{/* elle restera */}}   // tour 4 · mi-6 : l'ancienne clé, purgée une fois
    let alt=ls.getItem(FILE_JOURNAL_KEY)||"";if(alt&&alt[alt.length-1]!=="\n")alt+="\n";   // tour 4 · mi-2 : une fin coupée ne mange pas la ligne suivante
    let v=alt+neu;
    let n=0;for(let i=v.indexOf("\n");i!==-1;i=v.indexOf("\n",i+1))n++;
    if(n>FILE_JOURNAL_MAX){let i=-1;for(let k=n-FILE_JOURNAL_MAX;k>0;k--)i=v.indexOf("\n",i+1);v=v.slice(i+1);}
    ls.setItem(FILE_JOURNAL_KEY,v);
  }catch{/* quota : le journal ne retient jamais la file */}
}
if(typeof window!=="undefined"&&window&&typeof window.addEventListener==="function")window.addEventListener("pagehide",fileJournalLeeren);
if(typeof document!=="undefined"&&document&&typeof document.addEventListener==="function")document.addEventListener("visibilitychange",()=>{gehenMelden();if(document.visibilityState==="hidden")fileJournalLeeren();});   // tour 5 : l'onglet caché (mobile) vide aussi
// ============================================================
//  H2-bis · TOUR 4 (06.11.2026) — rejet de 2097587ee. Banc : src/__tests__/h2bis/h2bis-tour4.test.js
//  MA-1 : sans copie locale, la trace part ENTIÈRE ou l'entrée est garée `spur_zu_gross` au premier tour :
//         plus de 200 conflits, une valeur au-delà de VERLAUF_WERT_GRENZE, ou plus de 65 536 octets MESURÉS
//         COMME LA TABLE (octet_length(details::jsonb::text) : une espace après « : » et « , »). Le parcage est
//         dit : une ligne au journal (« geparkt », motif spur_zu_gross) et une au Verlauf (ausstand_spur_zu_gross,
//         sans valeur). Une fusion qui ne part pas n'est jamais comptée comme boucle.
//  mi-5 : après la décision (ausstandBestaetigen → `entschieden`), la saisie part ; la trace suit l'envoi, coupée
//         (chemins gardés), comme quand la copie locale existe.
//  mi-3 : « gesendet » attend en mémoire (prochaine écriture du journal, pagehide, onglet caché) — c'est ce qui tient UNE
//         écriture du journal par écriture de saisie (m4). Le perdre sur un plantage ne perd rien de vrai : la file
//         (`ausstand:schreiben`) ne porte plus l'entrée, le serveur a la valeur, et « eingereiht » est sur le disque.
//         verworfen, geparkt, wiederhergestellt et les autres sorties partent sur-le-champ.
// ============================================================
let fileJournalAltWeg=false;
function spurPgBytes(x){
  let t;try{t=JSON.stringify(x===undefined?null:x);}catch{return Infinity;}
  let n=0,inS=false;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);if(inS){if(c===92)i++;else if(c===34)inS=false;}else if(c===34)inS=true;else if(c===58||c===44)n++;}
  return new TextEncoder().encode(t).length+n;
}
function fileAkteurHash(a){return a?"a-"+h2bisHash("josan-akteur:"+String(a)):null;}
function spurZuGrossParken(key,eintrag,zeile,sv){
  const r=zurEntscheidungParken(key,eintrag,"spur_zu_gross",sv);
  const e=ausstandLesen()[key];
  if(e&&e.json===eintrag.json&&e.geparkt&&e.geparkt.ursache==="spur_zu_gross"){
    fileJournal("geparkt",key,eintrag,"spur_zu_gross");
    try{spurOhneWarten({aktion:"ausstand_spur_zu_gross",key,eintrag:{grund:eintrag.grund||null,konto:eintrag.konto||null,ts:eintrag.ts||null},
      details:{motiv:"spur_zu_gross",konflikte:(zeile.details&&zeile.details.konflikte)||0,fp:fileEmpreinte(eintrag.json)}});}catch{/* la ligne attendra : spur-offen */}
  }
  return r;
}
// ============================================================
//  H2-bis · TOUR 5 (06.11.2026) — rejet de bf019f459 (B-1) et décision du coordinateur.
//  (1) Une entrée garée `spur_zu_gross` n'écrase JAMAIS le serveur : les valeurs du collègue n'ont aucun lieu
//      sûr au-delà de 64 Kio. ausstandBestaetigen la refuse ; deux gestes seulement : ausstandVerwerfen
//      (« Version des Kollegen behalten ») et ausstandAlsDatei (« Meine Version als Datei sichern », puis la
//      même mise au Papierkorb).
//  (3) La décision vaut pour la version du serveur VUE au parcage (`geparkt.sv` → `entschiedenAuf`) : si le
//      serveur a changé avant l'envoi, la décision s'efface et l'entrée est rejugée sur l'état nouveau.
//  Mineur : le motif d'un rejet est haché au journal (le Papierkorb et le Verlauf gardent le texte).
//  Banc : src/__tests__/h2bis/h2bis-tour5.test.js
// ============================================================
function fileGrundHash(g){return g?"g-"+h2bisHash("josan-grund:"+String(g)):null;}
/** L'entrée telle que la fusion doit la juger : décidée seulement sur la version décidée. */
function entschiedenGilt(key,eintrag,stand){
  if(!eintrag||!eintrag.entschieden||eintrag.entschiedenAuf===undefined)return eintrag;
  const jetzt=stand&&stand.value!=null&&stand.version!=null?stand.version:null;
  if(jetzt===eintrag.entschiedenAuf)return eintrag;
  try{const o=ausstandLesen();const e=o[key];
    if(e&&e.json===eintrag.json&&e.entschieden){const{entschieden,entschiedenAuf,...r}=e;void entschieden;void entschiedenAuf;ausstandSchreiben({...o,[key]:r});}}
  catch{/* la décision ne vaut pas, écrite ou non */}
  const{entschieden,entschiedenAuf,...ohne}=eintrag;void entschieden;void entschiedenAuf;
  return ohne;
}
/** « Meine Version als Datei sichern » : MES valeurs, entières, en JSON — jamais celles d'un autre compte. */
export function ausstandAlsDatei(key){
  const id=kontoAngleichen();
  const e=ausstandLesen()[key];
  if(!e||typeof e.json!=="string")return{ok:false,fehler:"Dieser Eintrag wartet nicht mehr"};
  if(!id||(e.konto&&e.konto!==id))return{ok:false,fehler:"Dieser Eintrag gehört einem anderen Konto"};   // tour 6 · 4 : compte inconnu = refusé
  let wert;try{wert=JSON.parse(e.json);}catch{wert=e.json;}
  const sicher=h2bisHash("josan-datei:"+String(key)).slice(0,8);   // tour 6 · 3 : jamais la clé en clair dans un nom de fichier (elle reste DANS le fichier)
  return{ok:true,dateiname:"meine-version-"+sicher+"-"+(Number.isFinite(e.ts)?e.ts:Date.now())+".json",
    inhalt:JSON.stringify({key,ts:Number.isFinite(e.ts)?e.ts:null,gesichertAm:new Date().toISOString(),wert},null,2)};
}
// ============================================================
//  H2-bis · TOUR 6 (06.11.2026) — LIMITE DÉCLARÉE (tour 6 · 6), sans changement de comportement.
//  La borne de boucle (storage.js:2342, `schleifeErreicht` → zurEntscheidungParken(…,"schleife")) gare SANS
//  lire le serveur : le parcage « schleife » ne porte pas `geparkt.sv`, et sa décision (ausstandBestaetigen)
//  ne porte donc pas `entschiedenAuf`. Le point (3) du tour 5 ne la couvre pas : une décision sur une entrée
//  garée « schleife » survit à un changement du serveur. Aucune perte : la fusion qui suit reste tracée
//  entière (copie locale ou Verlauf), ou elle est garée `spur_zu_gross`.
//  Banc : src/__tests__/h2bis/h2bis-tour6.test.js (6)
// ============================================================

// ============================================================
//  H2-ter (06.11.2026, §13.8 · 1, 2, 3, 6) — LA FILE ET LES COMPTES. Une entrée dont le compte n'est pas sûr
//  (déposée sans compte connu, sans signature, ou revenue d'un autre compte) est GARÉE comme une collision
//  (`kollision` + `geparkt.ursache`) : conservée, visible, jamais envoyée seule. Ses sorties sont celles qui
//  existent : « Prüfen & senden » (ausstandBestaetigen : le compte CONNECTÉ l'assume et la signe) et
//  « Verwerfen » (Papierkorb). Aucun dépôt « ? ». Seulement quand l'hôte CONNAÎT les comptes (`kontoId`) :
//  un poste sans identité (local, démo) garde son comportement. Bancs : src/__tests__/h2ter/.
// ============================================================
function hostKenntKonten(){try{return typeof window!=="undefined"&&!!window.storage&&typeof window.storage.kontoId==="function";}catch{return false;}}
function kontoUnbekanntParken(e){if(!e||!hostKenntKonten()||h2Geparkt(e))return;e.grund=HALTEGRUENDE.has(e.grund)?e.grund:"kollision";e.geparkt={ursache:"konto_unbekannt",am:Date.now()};}
function geparktKontoSignieren(e){if(e&&e.konto)return{};const k=kontoJetzt();return k?{konto:k}:{};}
function rueckkehrGeschuetzt(e){return !!(e&&typeof e==="object"&&!e.vorab&&!h2Geparkt(e)&&!HALTEGRUENDE.has(e.grund)&&e.erw&&typeof e.erw==="object"&&e.erw.da===true&&e.erw.v!=null);}   // PR-off-c-01 (11.11.2026) : la raison de H2-ter · 1 est « sans `erw`, la valeur du collègue est écrasée sans regard » — une entrée du compte qui revient, avec la version qu'elle a lue, ni `vorab` ni déjà retenue, repart seule (Proprietaire 16.10 / 22.10 : « tout doit se faire automatiquement ») ; banc src/__tests__/l-storage-1111/off-c-01-rueckkehr-mit-erwartung-geht-allein.test.js
function kontoRueckkehrParken(e){if(!e||typeof e!=="object"||h2Geparkt(e))return e;return{...e,grund:HALTEGRUENDE.has(e.grund)?e.grund:"kollision",geparkt:{ursache:"konto_rueckkehr",am:Date.now()}};}   // H2-ter · 1 : sorties existantes (« Prüfen & senden », « Verwerfen »)
// ------------------------------------------------------------
//  H2-ter · 4 (supabase.js:353) — UNE PART LUE AVANT UN CHANGEMENT DE DROITS. Une saisie composée sur une PART
//  (clé « à part » lue en part : `teil` ; la base de la fusion est celle que le dépôt note déjà) ne s'écrit jamais comme valeur
//  ENTIÈRE quand la clé n'est plus lue en part (droits accordés, rechargement) : elle est GARÉE (« kollision »,
//  geparkt.ursache « teil_umfang »), conservée, visible, sGet sert le serveur. Sorties existantes : « Verwerfen »,
//  ou « Prüfen & senden » → au rejeu, fusion à trois voies (base = la part lue, la mienne, le serveur entier),
//  jamais un CAS de la part sur la valeur entière. Toujours lue en part : elle repart par eigen_schreiben.
//  Reprend c34265b29 / 17b26727c (retirés par 2c107f52c faute de sortie à l'écran). Banc : h2ter-teil-353.
// ------------------------------------------------------------
import { eigenSchluessel as eigenSchluesselLokal } from "./kvEigen.js"; import { frischLesen, frischeAn, frischSitzungWechsel } from "./frische.js"; import { netzTotJetzt } from "../data/netzTot.js"; import { ausstandVerfallAn } from "../data/ausstandVerfall.js";   // G5 : l'interrupteur offline:ausstand_verfall (module-feuille, comme netzTot.js)   // LOT FRAÎCHEUR 11.11
const TEIL_GEPARKT=Symbol("teil-umfang"),TEIL_FUSION=Symbol("teil-fusion");
function alsTeilGelesenJetzt(key){const s=typeof window!=="undefined"?window.storage:null;return !!(s&&typeof s.alsTeilGelesen==="function"&&s.alsTeilGelesen(key)===true);}
function teilMerken(e,key,vor,json){if(!e||!eigenSchluesselLokal(key)||!teilSchluessel(key))return;if(alsTeilGelesenJetzt(key))e.teil=true;else if(vor&&vor.teil&&vor.json===json)e.teil=true;}
function teilUmfangPruefen(key,nurParken){
  const o=ausstandLesen();const e=o[key];
  if(!e||e.teil!==true||typeof e.json!=="string"||h2Geparkt(e)||e.grund==="teil_verweigert"||e.grund==="verweigert"||!eigenSchluesselLokal(key)||!teilSchluessel(key))return null;
  if(e.konto){const j=kontoJetzt();if(j&&e.konto!==j)return null;}
  if(alsTeilGelesenJetzt(key))return null;
  if(e.grund==="bestaetigt")return nurParken?null:TEIL_FUSION;
  ausstandSchreiben({...o,[key]:{...e,grund:"kollision",geparkt:{ursache:"teil_umfang",am:Date.now()}}});meldeSchreiben(key);
  console.warn("[storage] Teil-Eingabe, die Clé wird nicht mehr als Teil gelesen — nicht als ganzer Wert gesendet, wartet:",key);
  return TEIL_GEPARKT;
}
async function teilFusion(key){
  const e=ausstandLesen()[key];if(!e)return"offen";
  const g=await window.storage.get(key);
  const stand=g?{value:g.value,version:g.version==null?null:g.version,updated_at:g.updated_at||g.am||null}:{value:null,version:null,updated_at:null};
  return zusammenfuehrenUndSenden(key,e,stand);
}
// ============================================================
//  11.11.2026 · LOT G 1 — LE SECOND CHOIX D'UNE ENTRÉE GARÉE « sensibel » :
//  « Gespeicherten Wert behalten ». Sur les champs changés des deux côtés,
//  la valeur ENREGISTRÉE reste ; tout le reste de la saisie part (fusion à
//  trois voies, tracée : la valeur écartée est gardée sur l'appareil,
//  `ueberschriebeneWerte`, et au Verlauf). Comme `ausstandBestaetigen`, la
//  décision vaut pour la version du serveur VUE au parcage : si le serveur a
//  encore changé, l'entrée est rejugée (et regarée avec les valeurs fraîches).
//  Le premier choix (« Meine Eingabe senden ») est `ausstandBestaetigen`.
//  Banc : src/__tests__/lot-g-1111/offline-sensibel-file.test.js
// ============================================================
export function ausstandServerBehalten(key){
  const o=ausstandLesen();const e=o[key];
  if(!e||!h2Geparkt(e)||e.geparkt.ursache!=="sensibel")return false;
  schleifeVergessen(key);
  const{geparkt,...rest}=e;
  ausstandSchreiben({...o,[key]:{...rest,...geparktKontoSignieren(rest),grund:"bestaetigt",entschieden:true,serverGilt:true,...(geparkt.sv!==undefined?{entschiedenAuf:geparkt.sv}:{})}});
  meldeSchreiben(key);return true;
}
// ============================================================
//  11.11.2026 · LOT G 1 — L'INTERRUPTEUR. `app_config.read_from["offline_sensibel"] = "ein"`
//  (data/backendFlag.js le pose ici à chaque lecture de la carte ; surcharge locale `v2:read_from`
//  comme partout). Absent ou toute autre valeur : AUS — la file règle seule, à l'heure, tracé, exactement
//  comme depuis le 22.10 (ordre de Proprietaire : « tout doit se faire automatiquement, sans qu'on ne clique
//  sur ok », banc urgence-2210-nichts-wartet-auf-ok). EIN : un champ sensible changé des deux côtés est
//  garé et la personne choisit. Retour : retirer la valeur (relue toutes les 5 minutes) ; une entrée déjà
//  garée reste garée jusqu'à sa décision. Runbook : docs/schalter/offline-sensibel.md
// ============================================================
let offlineSensibelAn=false;
export function offlineSensibelSetzen(w){offlineSensibelAn=w==="ein";}
export function offlineSensibelIstAn(){return offlineSensibelAn;}

// ============================================================
//  PR-verw-c-09 (11.11.2026, M2.p-verw-c) — LA RÈGLE DU MÉTIER REJUGE LA FUSION DU REJEU.
//  Le rejeu de la file fusionne à trois voies (listes unies par `id`) ; il ne connaît aucune règle d'unicité
//  (« une personne, une Fahrgemeinschaft confirmée par jour », « un véhicule, une période ouverte », « une
//  Anfrage, une transaction »). En ligne, le module la vérifie au geste ; hors ligne, la saisie de A et celle
//  qu'un autre a enregistrée entre-temps étaient unies sans regard.
//  LA PORTE : le module annonce `nachPruefungSetzen({ name, passt(key), pruefe({ key, wert, server, meins, basis }) })`.
//  `pruefe` rend un motif (texte) quand la valeur FUSIONNÉE `wert` viole sa règle, sinon rien. Elle n'est appelée
//  que si un AUTRE a écrit depuis la lecture (l'envoi conditionnel passé tel quel ne la rejoue pas : le geste
//  l'a jugée) et que la personne n'a pas déjà décidé (« Prüfen & senden »). Un motif — ou une règle qui jette :
//  fermé en cas d'échec — GARE l'entrée (`kollision`, `geparkt.ursache` « regel », `geparkt.regel` = le motif) :
//  conservée, visible, sorties existantes. Sans règle annoncée pour la clé : le chemin d'avant, rien de plus.
//  À savoir pour le module : la règle doit être annoncée AVANT que la file reparte (fichier chargé au démarrage).
//  Banc : src/__tests__/l-storage-1111/verw-c-09-nachpruefung-parkt.test.js
// ============================================================
const NACH_PRUEFUNGEN=[];
export function nachPruefungSetzen(t){if(!t||!t.name||typeof t.passt!=="function"||typeof t.pruefe!=="function")return;const i=NACH_PRUEFUNGEN.findIndex((x)=>x.name===t.name);if(i>=0)NACH_PRUEFUNGEN.splice(i,1,t);else NACH_PRUEFUNGEN.push(t);}
function nachPruefungGrund(key,lage){
  for(const t of NACH_PRUEFUNGEN){
    let passt;try{passt=!!t.passt(key);}catch{passt=false;}
    if(!passt)continue;
    try{const m=t.pruefe({key,...lage});if(m)return String(m).slice(0,300);}
    catch(e){console.warn("[storage] Nachprüfung nicht ausführbar — die Eingabe wartet auf Entscheidung:",key,t.name,e);return"Regel „"+t.name+"“ nicht prüfbar";}
  }
  return null;
}


// ============================================================
//  QCM O3 (30.10.2026, Entscheid des Inhabers) — EINE SAISIE, DIE ZU LANGE
//  IN DER TASCHE LAG, GEHT NICHT MEHR BLIND RAUS.
//
//  Frage des QCM : « Protection contre les saisies hors ligne périmées ».
//  Antwort : « a) Oui, lot suivant » — LOS-M2 ist dieses Folge-Los.
//
//  WARUM AM DATEIENDE. Diese Datei wird vom LAUF-4-Drehbuch nach ZEILE
//  zitiert (ein Motiv liest sich an `src/lib/storage.js:329`, Banc
//  `__tests__/lauf4/kontrollen.test.js` ⑦). Ein Block oben verschiebt jedes
//  dieser Zitate. Die Regel wohnt darum hier ; oben steht nur, was auf eine
//  bestehende Zeile passte: die zwei Mengen und die Wache im Rejeu.
//
//  BEFUND auf der Basis. Die Datei hielt schon drei Dinge auseinander : eine
//  Kollision, einen Serverrefus und eine tote Sitzung. Alle drei sind
//  ANTWORTEN des Servers. Was nirgends geprüft wurde, ist die ZEIT: eine
//  Eingabe vom Dienstag ging am Freitag genauso raus wie eine von vor fünf
//  Minuten — und ohne Kollision (niemand hatte inzwischen geschrieben)
//  GEWINNT sie sogar, weil sie die letzte Schreibung ist. Ein Telefon, das
//  eine Woche ohne Netz in der Jacke lag, überschrieb damit still alles, was
//  in der Woche richtiggestellt worden war.
//
//  DIE REGEL. Jede Zeile trägt schon ihr `ts` (R24 · A10⑧). Ist sie älter
//  als `AUSSTAND_VERFALL_MS`, wird sie beim Rejeu NICHT gesendet, sondern
//  mit dem Grund « veraltet » festgehalten — ein Haltegrund wie die
//  Kollision: nichts ist verloren, das Band nennt sie (`haltGrundSatz`,
//  lib/kollisionsText.js), und `ausstandBestaetigen(key)` lässt sie raus,
//  sobald der Mensch seine eigene Eingabe noch einmal gesehen hat. Doktrin
//  des Hauses, wörtlich: eine Zeile der Warteschlange ist eine Eingabe, die
//  jemand getippt hat — sie wird nie weggeworfen, sie wartet auf eine Geste.
//
//  ENTSCHIEDEN (die Antwort nennt keine Frist): SIEBEN TAGE. Großzügig
//  genug, dass eine echte Offline-Strecke — Wochenende, Baustelle ohne Netz —
//  nie festgehalten wird, und knapp genug, dass eine wirklich vergessene
//  Eingabe nicht mehr von allein gewinnt. Eine einzige benannte Konstante.
//  Bank : src/__tests__/qcm/o3-veraltete-offline-eingaben.test.js
// ============================================================
export const AUSSTAND_VERFALL_MS=7*24*60*60*1000;
//  G5 (14.11.2026) — RETENIR est un comportement NEUF : il passe par un
//  interrupteur, AUS. AUS, le rejeu est exactement celui d'aujourd'hui (une
//  saisie vieille part comme avant). Le lecteur est pose par backendFlag.js
//  (`schalterAnGemerkt`, memoire de l'appareil) : un telephone reste des jours
//  sans reseau, et c'est la que la regle sert — la carte du serveur, elle,
//  n'est pas lisible dans ces heures-la.
export const AUSSTAND_VERFALL_SCHALTER="offline:ausstand_verfall";
//  L'INTERRUPTEUR vit dans son propre module-feuille,
//  `data/ausstandVerfall.js` : 23 bancs doublent storage.js (`vi.mock`), et
//  un export neuf appele ici par backendFlag.js les casse tous (mesure : 8
//  rouges). Ce fichier ne fait donc que LIRE l'interrupteur.

//  DER DRITTE RAND, und er ist der wichtigste: EIN UNGLAUBWÜRDIGER
//  ZEITSTEMPEL IST KEIN ZEITSTEMPEL. Eine Zeile aus der Zeit vor dieser App
//  (`ts:1`, das Platzhalter-Datum, das eine vor dem Fix n°404 geöffnete Seite
//  hinterließ — bancs n404 ⑤ und r24 ⑦) oder von einem Telefon mit falsch
//  gestellter Uhr trägt keine Zeit, die ein Urteil hergibt. Sie würde auf
//  ewig festgehalten, für ein Alter, das niemand gemessen hat. Vor dieser
//  Schwelle wird darum nicht geurteilt — dieselbe Regel wie ohne `ts`.
export const AUSSTAND_TS_FRUEHESTES=Date.parse("2026-01-01T00:00:00.000Z");
/** O3 — ist diese Zeile zu alt, um noch von allein rauszugehen ? Rein. */
export function ausstandVeraltet(e,jetzt=Date.now(),grenze=AUSSTAND_VERFALL_MS){
  if(!e||typeof e!=="object")return false;
  if(e.grund==="bestaetigt")return false;              // der Mensch hat gerade entschieden
  const ts=Number(e.ts);
  if(!Number.isFinite(ts)||ts<=0)return false;         // ohne Zeitstempel kein Urteil
  if(ts<AUSSTAND_TS_FRUEHESTES)return false;           // unglaubwuerdige Uhr: auch kein Urteil
  return (Number(jetzt)-ts)>Number(grenze);}
/** HOTFIX 15.11 (lenteur) : combien de lots de sGetViele (60 clés chacun) sont en vol à la fois. */
export const GRUPPEN_PARALLEL=6;
// ============================================================
//  21.11.2026 · CONF2-1 — LA PORTE D'UN MODULE DEVANT LE RENVOI DE LA FILE.
//  La file renvoie une VALEUR, pas un geste : une réponse de Schicht donnée
//  hors ligne repartait des heures plus tard sous la clé de position d'alors,
//  sans repasser par la porte du plan (bestaetigung/planTor.js). Un module
//  inscrit ici UNE porte par clé ; elle est interrogée juste avant le renvoi.
//  `true` : la clé ne part pas à ce tour (elle reste en file, ou le module l'a
//  prise pour rejouer ses gestes par sa propre porte). Une porte qui lève ne
//  retient rien : le renvoi d'hier. Sans porte inscrite sur la clé : rien ne
//  change, pas même un tour de boucle d'attente (banc urgence-2210 ⑪ a).
// ============================================================
const REJEU_TORE=new Map();
export function aufRejeuTor(rohKey,f,{an=null}={}){const key=echteKey(rohKey);if(typeof f!=="function")return()=>{};f.an=typeof an==="function"?an:null;REJEU_TORE.set(key,f);return()=>{if(REJEU_TORE.get(key)===f)REJEU_TORE.delete(key);};}
/** La porte est-elle à interroger ? Synchrone : porte absente ou éteinte (`an` du module), le renvoi est celui d'hier, sans un tour d'attente. */
function rejeuTorAn(key){const f=REJEU_TORE.get(key);if(!f)return false;try{return f.an?f.an()===true:true;}catch{return false;}}
async function rejeuTorHaelt(key){const f=REJEU_TORE.get(key);if(!f)return false;try{return(await f(key))===true;}catch(e){console.warn("[storage] Rejeu-Tor",key,String(e&&e.message||e));return false;}}
/** Le module retire SA saisie de la file pour la rejouer geste par geste : elle
 *  va au Papierkorb de la file (jamais perdue en silence), comme une saisie
 *  abandonnée, avec son motif. Rend `false` si rien n'a pu être retiré. */
export function ausstandFuerTorNehmen(rohKey,grund,nurDieseSaisie){
  const key=echteKey(rohKey);const id=kontoAngleichen();const o=ausstandLesen();const e=o[key];
  if(!e||(e.konto&&id&&e.konto!==id))return false;
  if(nurDieseSaisie!==undefined&&e.json!==nurDieseSaisie)return false;   // réserve CTRL (21.11) : seule la saisie que le module a JUGÉE est retirée — changée entre-temps, elle reste telle quelle
  const motiv=String(grund||"").trim()||"rejeu-tor";
  if(!korbAnhaengen(key,{...e,verworfenAm:Date.now(),verworfenGrund:motiv,verworfenVon:null}))return false;
  const n={...o};delete n[key];fileJournal("verworfen",key,e,fileGrundHash(motiv));
  return ausstandSchreiben(n)!==false;
}
/** Réserve CTRL (21.11) : la saisie en file d'une clé pour le compte connecté, telle qu'elle repartirait (`null` : rien n'attend).
 *  Lue par la porte d'un module pour décider si SES gestes notés couvrent tout ce que la file porte. */
export function ausstandSaisieFuerTor(rohKey){
  const key=echteKey(rohKey);const id=kontoAngleichen();const e=ausstandLesen()[key];
  if(!e||(e.konto&&id&&e.konto!==id)||typeof e.json!=="string")return null;
  return e.json;
}

// ============================================================
//  M3 · 10.12.2026 — LE SERVEUR A GAGNÉ : L'ÉCRAN REPREND LE STAND ENREGISTRÉ (clé sync:server_gewonnen_neu_lesen_1210).
//  Prod, 10.12 12:25Z : une saisie en file de « plan:week:07.12-13.12.26 », sans état de départ, a été fusionnée et le
//  SERVEUR a gagné (« (ganz, ohne Ausgangsstand) »). Le magasin portait alors la version du serveur (MEM), mais l'écran
//  gardait la sienne : la relecture saute une clé que la page vient elle-même d'écrire. « Plan senden » comparait l'écran
//  au serveur et refusait — « 3 Schichten sind auf dem Server noch nicht gespeichert », à chaque clic.
//  Sous la clé : la marque d'écriture de la page est oubliée et la clé est relue (la même relecture ciblée que n°460 ③ :
//  état React ET requêtes). La version perdue reste sur l'appareil (ausstand:ueberschrieben), comme avant. AUS : rien.
// ============================================================
export const SERVER_GEWONNEN_SCHALTER="sync:server_gewonnen_neu_lesen_1210";
export function serverGewonnenNeuLesenAn(){try{return gewonnenSchalterAn(SERVER_GEWONNEN_SCHALTER)===true;}catch{return false;}}
function serverGewonnenNeuLesen(key){
  if(!serverGewonnenNeuLesenAn())return false;
  try{schreibMarkeVergessen(key);}catch{/* la relecture décide */}
  setTimeout(()=>{zustandNeuLesen([key]).catch(()=>{});},0);
  console.info("[storage]",key,"— Server hat gewonnen: das Schirm liest den gespeicherten Stand neu");
  return true;
}
/** K11 23.12.2026 (fix:plan_funkloch_1223) : ce que `schreibungVormerken` avait déposé pendant que la page était cachée est arrivé
 *  par l'écriture elle-même → le dépôt s'efface, SEULEMENT s'il porte encore cette valeur. Sinon « 1 wartet auf dein OK » resterait à tort. */
export function vormerkungErledigt(rohKey,val){if(DEMO||!istTeamModus())return;try{ausstandErledigt(echteKey(rohKey),JSON.stringify(val));}catch(e){console.warn("[storage] Vormerkung",e);}}
// ============================================================
//  MA-TELEFON · 23.12.2026 — UNE SAISIE FAITE SANS RÉSEAU SUR UN DOSSIER QUE CE TÉLÉPHONE N'A JAMAIS LU.
//  Mesuré sur l'app montée (Mitarbeiter, 360, réseau coupé, « Ich bin vor Ort ») : `state:sonstige_antraege` et
//  `state:notation` n'avaient pas encore été lus ; la file gardait donc « rien + mon entrée », sans version de départ (`erw`).
//  Au retour du réseau, le serveur y voyait le RETRAIT de tout le reste : 403 (« ne se retire pas ici »), puis
//  « keine Berechtigung » au bandeau pour toujours — et, là où l'on peut retirer ses propres lignes (state:antraege),
//  elles auraient disparu. Ici : la part du serveur, PLUS ce qui a été saisi. Rien n'y est jamais retiré.
//  Seulement les clés lues « en part », et seulement sans version de départ ; tout le reste part comme avant.
//  Banc : src/lib/__tests__/ma-telefon-ohne-stand-1223-pglite.test.js.
// ============================================================
const TEIL_VEREINT=Symbol("teil-vereint");
/** PURE. Le serveur plus ma saisie ; `null` = ne se tranche pas ici (listes sans numéro qui diffèrent). `ersetzt` : les chemins où ma valeur a remplacé la sienne. */
export function ohneStandVereinigen(meins,server,ersetzt=[],pfad=""){
  if(meins===undefined||meins===null)return{wert:server};
  if(server===undefined||server===null||gleichwertig(meins,server))return{wert:meins};
  if(istObjekt(meins)&&istObjekt(server)&&!(zeitAtom(meins)&&zeitAtom(server))){
    const wert={...server};
    for(const k of Object.keys(meins)){const r=ohneStandVereinigen(meins[k],server[k],ersetzt,pfad?pfad+"."+k:k);if(!r)return null;if(r.wert!==undefined)wert[k]=r.wert;}
    return{wert};
  }
  if(Array.isArray(meins)&&Array.isArray(server)){
    if(!meins.length)return{wert:server};if(!server.length)return{wert:meins};
    const k=elementSchluessel(meins,server);if(!zeilenListe(meins,k)||!zeilenListe(server,k))return null;
    const m=new Map(meins.map((e)=>[String(k(e)),e]));const wert=[];
    for(const s of server){const id=String(k(s));if(!m.has(id)){wert.push(s);continue;}const r=ohneStandVereinigen(m.get(id),s,ersetzt,`${pfad}[${id}]`);if(!r)return null;wert.push(r.wert);m.delete(id);}
    return{wert:[...wert,...m.values()]};
  }
  ersetzt.push(pfad||"(ganz)");return{wert:meins};
}
/** Synchrone : les autres clés gardent leur chemin au pas près (aucun `await` de plus). */
const teilOhneStand=(key,e)=>!!e&&!e.entschieden&&!e.entfernen&&!h2Geparkt(e)&&!(e.erw&&e.erw.da)&&typeof e.json==="string"
  &&!!eigenSchluesselLokal(key)&&!!teilSchluessel(key)&&!h2Positionell(key)&&!ZAEHLER_SCHLUESSEL.has(key)&&!istEventlogFamilie(key)&&basisLesen()[key]===undefined;
/** Dans la file de la clé, la part déjà relue. VRAI = réglé ici (envoyé, ou déjà arrivé). */
async function teilOhneStandSenden(key,e){
  for(let n=0;n<3;n++){
    const g=await window.storage.get(key);if(!g||g.value==null)return false;   // rien au serveur : l'envoi d'avant
    const server=lies(g.value),ersetzt=[];const z=ohneStandVereinigen(lies(e.json),server,ersetzt);
    if(!z||!istObjekt(server)&&!Array.isArray(server))return false;
    if(ersetzt.length&&!ueberschriebenMerken(key,{json:typeof g.value==="string"?g.value:JSON.stringify(g.value),seite:"server",pfade:ersetzt.slice(0,200)}))return false;
    const json=JSON.stringify(z.wert);let v=g.version==null?null:g.version;
    if(!gleichwertig(z.wert,server)){
      try{const r=await window.storage.set(key,json,{da:true,v});v=r&&r.version!=null?r.version:null;}
      catch(f){if(istKollision(f)&&n<2)continue;throw f;}
    }
    versionen.set(key,{da:true,v});nachKollision.delete(key);memUnsicher.delete(key);MEM[key]=z.wert;memVersion.set(key,v);spiegelStandMerken(key,versionen.get(key));spiegel(key,json);
    sitzungWiederDa();ausstandErledigt(key,e.json);rejeuMelden(key,json);meldeSchreiben(key);
    return true;
  }
  return false;
}
/** MA-TELEFON 23.12.2026 — CETTE ligne (id) d'une liste attend-elle encore d'être envoyée ? Neuve ou changée par rapport à la lecture de
 *  départ. La liste disait « Eingereicht » pour une demande encore sur le téléphone. */
const wartetGelesen=new Map();   // un fil de 300 bulles demande 300 fois la même valeur : elle ne se lit qu'une fois
const liesGemerkt=(t)=>{if(wartetGelesen.has(t))return wartetGelesen.get(t);const w=lies(t);if(wartetGelesen.size>3)wartetGelesen.clear();wartetGelesen.set(t,w);return w;};
export function zeileWartet(rohKey,id,liste=null){
  if(DEMO||id==null)return false;const key=echteKey(rohKey);const e=ausstandLesen()[key];if(!e||typeof e.json!=="string")return false;
  const finde=(w)=>{const l=liste?w&&w[liste]:w;return Array.isArray(l)?l.find((x)=>x&&String(kennung(x))===String(id)):!liste&&l&&typeof l==="object"?l[id]:undefined;};   // state:ln est une carte { clé: rec }
  const m=finde(liesGemerkt(e.json));if(!m)return false;
  const b=basisLesen()[key];const alt=finde(typeof b==="string"?liesGemerkt(b):standVorSchlange(key,e.json));
  return !alt||!gleichwertig(alt,m);
}let standVor={key:null,json:null,w:undefined};function standVorSchlange(key,json){if(standVor.key!==key||standVor.json!==json){const w=spiegelLesen(key,undefined);standVor={key,json,w:JSON.stringify(w)===json?undefined:w};}return standVor.w;}   // MA-TELEFON 23.12 : pendant l'envoi (dépôt sans lecture de départ) le miroir dit encore l'état du serveur ; sans lui, TOUTES les lignes de la liste passaient pour « wartet auf Netz »
/** MA-TELEFON 23.12.2026 — les lignes NEUVES d'une sous-liste (« anfragen » de state:fuelreq) encore dans la file : leurs `feld`, joints par
 *  « | » (texte stable, fait pour useSyncExternalStore). La file est durable : la marque survit à un rechargement. */
export function neueInDerSchlange(rohKey,liste,feld){
  if(DEMO)return "";const key=echteKey(rohKey);const e=ausstandLesen()[key];if(!e||typeof e.json!=="string")return "";
  const felder=(w)=>((w&&Array.isArray(w[liste]))?w[liste]:[]).map((x)=>x&&x[feld]).filter(Boolean).map(String);
  const b=basisLesen()[key];const alt=new Set(typeof b==="string"?felder(lies(b)):[]);
  return felder(lies(e.json)).filter((x)=>!alt.has(x)).join("|");
}
/** K11 23.12.2026 — ce que la Kette der Stunde attend en haut de la Lage part dans son propre groupe (rohLesung.js ⑤) ; monatsabschluss (ses parts viennent en deux temps) seul. Clé AUS : null, les groupes d'hier. */
const KETTE_VORN=[new Set(["state:ln","state:ist","state:projekte","state:rechnreg","state:rechnungzuordnung","state:nachtraege","state:durchfuehrung","state:anwesen","app:stammdaten"]),new Set(["state:monatsabschluss"])];
function ketteVorn(){try{return gewonnenSchalterAn("josan:zwilling_eins_1223")===true?KETTE_VORN:null;}catch{return null;}}
// ============================================================
//  A5 · 24.12.2026 — UNE DÉCISION QUI ATTEND N'EST JAMAIS REMPLACÉE PAR LA SUIVANTE (state:dokumente).
//  La file garde UNE entrée par clé ; pour la liste des documents, `fb` y nomme les fiches touchées (`e`) et leur état d'avant (`b`).
//  Mesuré (banc a5-annahme-geht-allein ⑨⑩⑪) : une fiche attend, quelqu'un change un AUTRE document, ou le serveur revient, et la
//  personne décide une deuxième fiche : la première quittait la file sans un mot. Ici : la lecture pose les fiches en attente sur la
//  liste du serveur, l'écriture suivante les emporte, et l'arrivée d'une fiche ne retire que CETTE fiche.
//  Le conflit se juge au rejeu, fiche par fiche, contre `b` : rien d'un autre n'est écrasé.
// ============================================================
const eintragMeins=(e)=>{const jetzt=kontoJetzt();return !!e&&typeof e.json==="string"&&!(e.konto&&jetzt&&e.konto!==jetzt);};
const hatFeld=(o,id)=>!!o&&Object.prototype.hasOwnProperty.call(o,id);
/** Les fiches `ids` de `von`, posées sur `liste` (à leur place, sinon à la fin). */
function fichenAuflegen(liste,von,ids){
  const meine=new Map(von.filter((d)=>d&&ids.has(String(d.id))).map((d)=>[String(d.id),d]));
  const aus=liste.map((d)=>{const m=d&&meine.get(String(d.id));if(m)meine.delete(String(d.id));return m||d;});
  return [...aus,...meine.values()];
}
/** La lecture rapporte une liste plus neuve : la saisie en attente se pose dessus, au lieu d'être garée puis oubliée. */
function fichenNachziehen(key,r,stand){
  if(!SCHRUMPF_SCHLUESSEL.test(key)||!stand||stand.v==null||!r||r.value==null)return;
  const o=ausstandLesen(),e=o[key];
  if(!eintragMeins(e)||e.vorab||e.entfernen||h2Geparkt(e)||HALTEGRUENDE.has(e.grund)||e.grund==="bestaetigt")return;
  const fb=e.fb,erw=e.erw;
  if(!fb||!Array.isArray(fb.e)||!fb.e.length||!fb.e.every((id)=>hatFeld(fb.b,id))||!erw||erw.v==null||!(Number(stand.v)>Number(erw.v)))return;
  const server=lies(r.value),meins=lies(e.json);
  if(!Array.isArray(server)||!Array.isArray(meins))return;
  ausstandSchreiben({...o,[key]:{...e,json:JSON.stringify(fichenAuflegen(server,meins,new Set(fb.e.map(String)))),erw:{da:true,v:stand.v}}});
}
/** L'écriture d'UNE fiche emporte celles qui attendent encore (l'appelant a pu lire la liste avant elles). */
function fichenMitnehmen(key,val,teil){
  if(DEMO||!SCHRUMPF_SCHLUESSEL.test(key)||!teil||!teil.dok||!teil.dok.id||!Array.isArray(val))return val;
  const e=ausstandLesen()[key];
  if(!eintragMeins(e)||FICHEN_RUHEN.has(e.grund)||!e.fb||!Array.isArray(e.fb.e))return val;
  const ids=new Set(e.fb.e.map(String).filter((id)=>!e.vorab||hatFeld(e.fb.b,id)));ids.delete(String(teil.dok.id));   // `vorab` : une écriture encore en route n'attend pas, elle répond elle-même (double clic)
  if(!ids.size)return val;
  const meins=lies(e.json);
  return Array.isArray(meins)?fichenAuflegen(val,meins,ids):val;
}
/** Le serveur a pris UNE fiche : les autres restent en file. Rendu : vrai si l'entrée reste. */
function fichenBehalten(key,json,teil,r){
  if(!SCHRUMPF_SCHLUESSEL.test(key)||!teil||!teil.dok||!r||!(r.teil===true||r.cas==="fiche"))return false;   // sinon la liste entière est partie : tout est arrivé
  const o=ausstandLesen(),e=o[key];
  if(!e||e.json!==json||!e.fb||!Array.isArray(e.fb.e))return false;
  const rest=e.fb.e.map(String).filter((id)=>id!==String(teil.dok.id));
  if(!rest.length)return false;
  const n={...e,grund:"netz",fb:fichenErledigt(e.fb,teil.dok,rest)};delete n.vorab;
  ausstandSchreiben({...o,[key]:n});
  return true;
}
/** Pendant le rejeu : cette fiche est arrivée, elle ne repart plus, même si la suivante tombe. */
function ficheAngekommen(key,dok){
  const o=ausstandLesen(),e=o[key];
  if(!e||!e.fb||!Array.isArray(e.fb.e)||e.fb.e.length<2)return;
  const meins=lies(e.json),jetzt=Array.isArray(meins)&&meins.find((d)=>d&&d.id===dok.id);
  if(!jetzt||dokStabil(jetzt)!==dokStabil(dok))return;   // changée entre-temps : la nouvelle version doit encore partir
  ausstandSchreiben({...o,[key]:{...e,fb:fichenErledigt(e.fb,dok,e.fb.e.filter((id)=>String(id)!==String(dok.id)))}});
}
/** Ces motifs attendent la personne : l'écriture suivante ne les remet pas en route. */
const FICHEN_RUHEN=new Set(["verweigert","veraltet"]);
/** Une fiche est arrivée : ce qu'elle est maintenant devient son état d'avant. */
function fichenErledigt(fb,dok,rest){
  const n={...fb,e:rest,b:{...(fb.b||{}),[dok.id]:JSON.stringify(dok)}};
  if(n.g){n.g={...n.g};delete n.g[dok.id];}
  return n;
}
/** ABNAHME-3, cas A : le serveur a écrit la première saisie, seule sa réponse s'est perdue ; la personne change encore LE MÊME document. L'empreinte
 *  de chaque version partie reste en file (`g`) : au rejeu, si le serveur porte l'une d'elles, c'est la nôtre, pas celle d'un autre. */
function fichenGesendet(alt,teil){
  const fb=alt.fb||null,id=teil&&teil.dok&&teil.dok.id?String(teil.dok.id):"";
  if(!fb||!Array.isArray(fb.e)||!id)return fb;
  const dabei=fb.e.map(String).includes(id);
  if(FICHEN_RUHEN.has(alt.grund))return dabei?{...fb,e:[id]}:undefined;   // les autres reviennent avec fichenAbgelehnteDazu
  if(!dabei)return fb;
  const l=lies(alt.json),vor=Array.isArray(l)&&l.find((d)=>d&&String(d.id)===id);
  if(!vor)return fb;
  const h=h2bisHash(dokStabil(vor)),g=(fb.g&&fb.g[id])||[];
  return g.includes(h)?fb:{...fb,g:{...(fb.g||{}),[id]:[...g,h].slice(-20)}};
}
/** ABNAHME-3, cas B : une décision refusée par le serveur reste en file quand la personne décide un autre document (elle sortait sans un mot).
 *  La nouvelle est arrivée : l'entrée d'avant revient, retenue comme avant. La nouvelle attend aussi : elles attendent ensemble. */
function fichenAbgelehnteDazu(key,vor,teil){
  const v=vor&&vor.e;
  if(!SCHRUMPF_SCHLUESSEL.test(key)||!v||!FICHEN_RUHEN.has(v.grund)||!eintragMeins(v)||!v.fb||!Array.isArray(v.fb.e)||!teil||!teil.dok)return;
  const rest=v.fb.e.map(String).filter((id)=>id!==String(teil.dok.id));
  if(!rest.length)return;
  const o=ausstandLesen(),e=o[key];
  if(!e){h2bisHaltZurueck(key,{...vor,e:{...v,fb:{...v.fb,e:rest}}});return;}
  if(e.vorab||!e.fb||!Array.isArray(e.fb.e))return;
  const meins=lies(e.json),alt=lies(v.json);
  if(!Array.isArray(meins)||!Array.isArray(alt))return;
  ausstandSchreiben({...o,[key]:{...e,json:JSON.stringify(fichenAuflegen(meins,alt,new Set(rest))),
    fb:{...e.fb,e:[...new Set([...e.fb.e.map(String),...rest])],b:{...(v.fb.b||{}),...(e.fb.b||{})},...(v.fb.g||e.fb.g?{g:{...(v.fb.g||{}),...(e.fb.g||{})}}:{})}}});
}
// MA-3 24.12.2026 (F2) : le geste ne repart pas, le serveur a déjà le même d'un autre appareil : ses cloches en file ne partent pas non plus, et qui garde
// un avis d'arrivée pour lui l'oublie (événement « josan:doppelt-weg », chat/eingangWarten.js). Règle et fiche : lib/nachsendenDoppelt1224.js,
// annoncée par lib/nachsendenAnbinden1224.js (chargé avec la barre hors ligne), comme `nachPruefungSetzen` : ce fichier n'importe rien de plus.
let DOPPELT_REGEL=null;
export function doppeltRegelSetzen(r){DOPPELT_REGEL=r&&typeof r.fusion==="function"&&typeof r.glocken==="function"&&typeof r.an==="function"?r:null;}
function doppeltWeg(key,weg){
  const o=ausstandLesen(),k=echteKey("state:notifv2"),e=o[k],json=e&&typeof e.json==="string"?DOPPELT_REGEL.glocken(e.json,weg):null;
  if(json){const n={...o};if(json==="[]"&&!basisLesen()[k])delete n[k];else n[k]={...e,json};ausstandSchreiben(n);}
  try{window.dispatchEvent(new CustomEvent("josan:doppelt-weg",{detail:{key,weg}}));}catch{/* sans fenêtre */}
}
/** Une Zusage, une Ist-Zeit ou une Anwesenheit garée hier se rejuge UNE fois par page au contenu ; un doute la laisse garée. */
const nochmalGeprueft=new Set();
function geparktNochmal(key,e){
  if(!["state:conf2","state:ist","state:anwesen","state:psaq","state:zeitbefunde"].includes(key)||!e.geparkt||!(e.geparkt.ursache==="positionell"||(key!=="state:conf2"&&e.geparkt.ursache==="sensibel"))||!DOPPELT_REGEL||!DOPPELT_REGEL.an())return false;
  const m=key+"|"+e.ts;if(nochmalGeprueft.has(m))return false;nochmalGeprueft.add(m);return true;
}
// ============================================================
//  26.12.2026 (Z3) — UNE RÉPONSE LENTE N'EST PAS UN REFUS, ET UN GESTE N'ATTEND PAS LE RÉSEAU.
//  Mesuré au banc, réponse après 30 s : la Krankmeldung était en base, le téléphone disait « Nicht gespeichert » et rendait le bouton (deux envois).
//  La borne des trente secondes faisait échouer `sSet`, alors que la saisie est dans la file de l'appareil, comme hors ligne. Hors ligne, le même
//  geste se termine et l'écran dit « Noch nicht gesendet » : c'est désormais pareil ici. Et sous la clé `netz:nicht_warten_1226` (AUS), l'écran
//  n'attend que GESTE_FRIST_MS ; l'écriture, elle, continue. Une collision qui arrive APRÈS la réponse à l'écran n'a plus personne pour la dire :
//  la saisie retourne dans la file, où la fusion habituelle la juge. Jamais pour un binaire, une écriture sans geste, une file qui ne tient pas
//  sur l'appareil. Fiche : docs/schalter/netz-nicht-warten-1226.md. Banc : src/lib/__tests__/netz-nicht-warten-1226.test.js
// ============================================================
//  LA LECTURE D'UN GESTE NON PLUS (même clé). Mesuré, tunnel puis app fermée : une « Abweichung » meldée disparaissait tout entière. Le geste relit
//  d'abord sa liste, cette lecture restait 30 s sans réponse, et la saisie n'est déposée qu'APRÈS elle. Désormais : GESTE_LESE_MS, puis la copie
//  datée de l'appareil, comme hors ligne ; la date part avec l'écriture, donc une copie dépassée est refusée et rejouée, jamais écrasante.
//  Sans copie datée, ou après une collision (il faut alors la vraie liste) : la borne d'avant. Un silence constaté abrège la suite du même geste.
const GESTE_FRIST_MS=3000,GESTE_LESE_MS=2500,NETZ_STUMM_MS=15000,STUMM_WARTE_MS=400;let netzStummBis=0;
const nichtWartenAn=()=>schalterWertGemerkt("netz:nicht_warten_1226")==="an";
function leseFristMs(key){
  const stumm=Date.now()<netzStummBis;
  if(!gesten.size||!nichtWartenAn()||nachKollision.has(key)||!(key===SPERRE_MONAT()||kopieMitDatum(key)||(stumm&&!gesten.has(key))))return SCHREIB_FRIST_MS;   // le mois clos se lit, il ne se réécrit pas ici : sans copie, le doute reste (abschluss/repository.js), mais il ne coûte pas 30 s
  return stumm?STUMM_WARTE_MS:gesten.has(key)||key===SPERRE_MONAT()?GESTE_LESE_MS:2*GESTE_LESE_MS;   // le geste lit aussi ailleurs avant d'écrire (la Schicht d'un Tausch, dans le plan) : « Wird gesendet … » restait figé 30 s ; silence constaté : une clé qu'il ne fait que lire vaut « tombée », comme sans réseau (« Nicht durchgeführt » lisait la Kontrolle, jamais gardée sur cet appareil)
}
const SPERRE_MONAT=()=>echteKey("state:monatsabschluss");
const kopieMitDatum=(key)=>!!spiegelStandLesen(key)&&spiegelLesen(key,undefined)!==undefined;
/** Le réseau est annoncé mais vient de rester muet pendant un geste, et l'appareil a une copie datée de cette clé : elle fait foi comme hors ligne
 *  (lib/sperrLesung.js, le mois clos). Mesuré : une « Panne » dite dans un tunnel était refusée après 30 s, « Monatsabschluss nicht gelesen », et le texte perdu. */
export function netzStummJetzt(){return !DEMO&&nichtWartenAn()&&Date.now()<netzStummBis;}
export function netzStummMitKopie(rohKey){return netzStummJetzt()&&kopieMitDatum(echteKey(rohKey));}
function gesteNichtWarten(key,json,teil,fn){
  const basis=spiegelLesen(key,undefined);let vorbei=false,uhr=null;
  const zurueckInDieSchlange=(e)=>{   // la fin tardive : la valeur refusée ne disparaît pas
    if(!vorbei||!istKollision(e)||(e&&e.schrumpf))return;const hier=ausstandLesen()[key];if(hier&&hier.json!==json)return;   // une saisie plus récente porte déjà tout
    ausstandMerken(key,json,"kollision");ausstandBasisMerken(key,basis,false);setTimeout(()=>{ausstandSenden().catch(()=>{});},0);};
  const lauf=seriellSchreiben(key,()=>{const innen=fn();Promise.resolve(innen).catch(zurueckInDieSchlange);return innen;});
  if(SPIEGEL_AUS(key)||(teil&&(teil.ohneGeste||teil.nurAnhang)))return lauf;
  const wartet=()=>{const hier=ausstandLesen()[key];if(!hier||HALTEGRUENDE.has(hier.grund)||!ausstandErwartungMerken(key,versionen.get(key)||spiegelStandLesen(key)))return false;vorbei=true;spiegel(key,json);meldeSchreiben(key);return true;};
  return new Promise((ok,nein)=>{let weg=null;const aus=()=>{if(uhr!=null){clearTimeout(uhr);uhr=null;}if(weg){weg();weg=null;}},los=()=>{aus();if(!vorbei&&wartet())ok();};
    if(nichtWartenAn()){weg=beimGehen(los);uhr=setTimeout(los,Date.now()<netzStummBis?STUMM_WARTE_MS:GESTE_FRIST_MS);}
    lauf.then((w)=>{aus();netzStummBis=0;ok(w);},(e)=>{aus();if(e&&e.frist&&!vorbei&&wartet())return ok();if(istKollision(e)&&/^Kollision \(veraltet\)/.test(String(e.message))&&veraltetOhneNetz()&&ausstandHat(key)){MEM[key]=JSON.parse(json);spiegel(key,json);meldeSchreiben(key);return ok();}nein(e);});});
}
// ------------------------------------------------------------
//  LA PERSONNE S'EN VA (même clé). Mesuré : réponse lente, app fermée une seconde après l'appui — la demande arrivait, sa cloche et sa ligne du Verlauf jamais :
//  elles naissent APRÈS la réponse. Un téléphone cache toujours l'app avant de la fermer ; à cet instant, ce qui attend le réseau rend la main, et la suite du
//  geste se dépose sur l'appareil. Pendant GEHT_MS les étapes suivantes n'attendent pas non plus.
// ------------------------------------------------------------
const WARTENDE=new Set(),GEHT_MS=3000;let gehtSeit=0;
export function beimGehen(f){
  if(!nichtWartenAn())return()=>{};
  if(Date.now()-gehtSeit<GEHT_MS){let ab=false;Promise.resolve().then(()=>{if(!ab)f();});return()=>{ab=true;};}
  WARTENDE.add(f);return()=>{WARTENDE.delete(f);};
}
/** Appelé par l'unique écouteur `visibilitychange` de ce fichier (plus haut). */
function gehenMelden(){
  if(document.visibilityState!=="hidden"){gehtSeit=0;return;}
  gehtSeit=Date.now();for(const f of [...WARTENDE]){WARTENDE.delete(f);try{f();}catch{/* les autres quand même */}}
}
/** Mesuré (Sofortmaßnahme sans réseau) : la lecture tombée avait oublié la version, le geste s'entendait dire « Abgelehnt, Daten wurden zwischenzeitlich geändert »
 *  alors que personne n'avait répondu ; la saisie partait plus tard, sa cloche et sa ligne du Verlauf jamais. Sans réseau, ce doute n'est pas un refus : la saisie est
 *  dans la file (« kollision » : elle se fusionne avec l'état du serveur au retour, jamais par-dessus), et le geste finit comme toute saisie hors ligne. */
function veraltetOhneNetz(){return nichtWartenAn()&&(ohneNetzJetzt()||Date.now()<netzStummBis);}
/** Une borne posée par un module dans un geste (la porte du plan, bestaetigung/planTor.js) : même règle que les lectures d'ici. Mesuré : « Nicht durchgeführt » dans un
 *  tunnel attendait le plan 4 s AVANT de déposer quoi que ce soit ; l'app fermée pendant ce temps, le constat n'existait nulle part.
 *  → { p, aus } : `p` se résout à la borne, ou dès que la personne s'en va. AUS : la borne d'avant, rien d'autre. */
export function gesteFrist(ms,{kurzMs=GESTE_LESE_MS,stille=true}={}){   // `stille:false` : la borne ne prouve pas un réseau muet (une photo est longue à envoyer)
  const kurz=nichtWartenAn();let uhr=null,weg=null;
  const p=new Promise((ok)=>{const los=()=>{if(uhr==null)return;aus();if(kurz&&stille)netzStummBis=Date.now()+NETZ_STUMM_MS;ok();};
    uhr=setTimeout(los,kurz?(Date.now()<netzStummBis?STUMM_WARTE_MS:Math.min(ms,kurzMs)):ms);if(kurz)weg=beimGehen(los);});
  function aus(){if(uhr!=null){clearTimeout(uhr);uhr=null;}if(weg){weg();weg=null;}}
  return {p,aus};
}
/** `p`, ou `sonst` quand le réseau se tait (2,5 s) ou que la personne s'en va : pour une vérification d'AVANT le dépôt, qui n'est pas une condition. AUS : `p`.
 *  Mesuré : « Tankgeld anfragen » vérifiait les adresses jusqu'à 30 s dans un tunnel ; l'app fermée, la demande n'était nulle part. */
export async function gesteHoechstens(p,sonst){
  if(!nichtWartenAn())return p;const f=gesteFrist(SCHREIB_FRIST_MS);Promise.resolve(p).catch(()=>{});
  try{return await Promise.race([p,f.p.then(()=>sonst)]);}finally{f.aus();}
}
// Z3 · 26.12.2026 — WER HAT GEANTWORTET, DAS NETZ ODER DAS GERÄT ? Mesuré : « Nicht durchgeführt » dans un tunnel, app fermée après 4 s, perdu une fois sur trois. Le silence était
// constaté (2,5 s) ; la liste suivante venait de l'appareil, mais en 25 ms sur une machine occupée, et passait pour une réponse du réseau : la lecture d'après, sans copie,
// attendait de nouveau 30 s et ne cédait même pas au départ de la personne. Ici : seule une vraie réponse (netzAntwort1226.js, posée par supabase.js) lève le silence ;
// sans ce témoin (doublures, hôte ancien), la règle des 20 ms.
import { letzteNetzAntwort } from "./netzAntwort1226.js";
function netzHatGesprochen(seit){const t=letzteNetzAntwort();return t==null?Date.now()-seit>=20:t>=seit;}
