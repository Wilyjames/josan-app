import { activeLocale, tt } from "../i18n.js"; import { schalterAn } from "./schalterKarte.js";   // fix:dates_berlin_cache_1220 (schalterKarte.js n'importe rien : aucun cycle)

export const DAYS=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];
export const DAYS_S=["Mo","Di","Mi","Do","Fr","Sa","So"];
export const MONATE=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
// ============================================================
//  BUGS-947 · isoWeek (defaut route par le lot L05, 16.10.2026) — LA SEMAINE
//  SE COMPTAIT SUR L'HORLOGE DE LA MACHINE.
//
//  `t.setHours(0,0,0,0)` et `t.getDay()` sont les champs LOCAUX. La maison
//  ecrit ses lundis en clair (« 2026-03-30 ») et les relit par `revDate`, qui
//  en fait MINUIT UTC — un instant stable, exige par les deux etalons (voir
//  l'en-tete du defaut 44, plus bas). Lu a l'OUEST de l'UTC, ce meme instant
//  tombe la VEILLE, donc parfois dans la semaine PRECEDENTE : le numero de
//  KW change de valeur selon la machine qui le calcule.
//
//  Le lot L05 a du le contourner chez l'appelant, en passant MIDI du jour
//  voulu (`lib/dokument/suche.js` l.137 : `new Date(d + "T12:00:00")`). Lecon
//  21 : quand l'appelant doit compenser, la faute n'est pas chez lui.
//
//  LA REPARATION NOMME LE FUSEAU, et elle ne calcule rien de neuf : le JOUR
//  de Berlin vient de `berlinTag` (Intl, jamais un decalage ecrit a la main —
//  l'heure d'ete se deplace), et l'arithmetique ISO se fait ensuite en UTC,
//  ou aucun jour ne dure 23 ni 25 heures. C'est mot pour mot la technique de
//  `berlinTagPlus`.
//
//  POURQUOI CELLE-CI SE REPARE ALORS QUE `isoDay` A ETE REFUSEE : `isoDay`
//  sert aussi de FORMATEUR a des bornes construites en local (`tagStart`,
//  `tagEnde`), et un banc de l'etalon n°252 l'epingle a ce titre. `isoWeek`
//  ne formate rien : elle REPOND A UNE QUESTION DE CALENDRIER — « dans quelle
//  semaine tombe cet instant ? » — et cette question n'a qu'une bonne reponse
//  pour une entreprise de Thuringe.
//
//  MESURE DU 16.10.2026, cinq fuseaux. Sous Berlin, UTC et
//  America/Los_Angeles : le MEME numero pour les deux formes d'entree, le
//  jour nu relu par `revDate` comme la Date construite en local. A l'EST de
//  Berlin (Tokyo, Auckland), une Date construite a MINUIT LOCAL designe un
//  instant qui, a Berlin, appartient encore a la veille, et `isoWeek` rend
//  alors la semaine de cette veille — la consequence assumee d'avoir UNE
//  autorite, la meme que pour `isoDay`, et le depot suppose Europe/Berlin.
//
//  Une date illisible rend toujours `NaN`, comme avant.
// ============================================================
export function isoWeek(d){
  const tag=berlinTag(d instanceof Date?d:DATUM_STRENG&&typeof d==="string"?(revDate(d)||new Date(NaN)):new Date(d));   // D1 (datum_streng, bas du fichier)
  if(!tag)return NaN;
  const[j,mo,t]=tag.split("-").map(Number);
  const x=new Date(Date.UTC(j,mo-1,t));
  x.setUTCDate(x.getUTCDate()+3-((x.getUTCDay()+6)%7));
  const w1=new Date(Date.UTC(x.getUTCFullYear(),0,4));
  return 1+Math.round(((x-w1)/86400000-3+((w1.getUTCDay()+6)%7))/7);}
// ------------------------------------------------------------
//  BUGS-947 · 16.10.2026 — `isoJahr`, LA JUMELLE QUE `isoWeek` N'AVAIT PAS.
//
//  Un numero de KW seul ne range rien : le 29.12.2025 est en KW 1, et de
//  2026. L'annee d'un numero de semaine est celle de son JEUDI, jamais
//  celle de sa date. La maison le sait et l'avait ecrit SIX FOIS, chaque
//  fois sur les champs LOCAUX : `lib/lnw.js` l.209, `lib/bedarfsprognose.js`
//  l.177, `lib/navigation/adresse.js` l.46, `lib/dokument/leser.js` l.109
//  (dans `isoWochenSchluessel`), `lib/dokument/suche.js` l.137 (en clair,
//  `dt.getFullYear()`), `modules/ln/postfach.js` l.132. Six ecritures d'une
//  regle, et toutes avec le defaut que `isoWeek` vient de perdre : lu a
//  l'ouest de l'UTC, un jour nu relu par `revDate` tombe la veille, donc
//  parfois dans l'autre ANNEE ISO.
//
//  Elle se calcule ici exactement comme `isoWeek` — jour de Berlin par
//  `berlinTag`, puis arithmetique en UTC — pour que les deux ne puissent
//  pas se contredire. Une date illisible rend `NaN`, comme sa jumelle.
//
//  DEUX APPELANTS a ce jour (`dokument/leser.js`, `dokument/suche.js`). Les
//  quatre autres copies privees sont signalees au rapport : elles sont dans
//  des fichiers d'autres lots ou deja clos, et ne sont pas reecrites ici.
// ------------------------------------------------------------
/** L'annee ISO (annee de numerotation des semaines) d'un instant : celle du
 *  JEUDI de sa semaine, lue sur le calendrier de Berlin. `NaN` si illisible. */
export function isoJahr(d){
  const tag=berlinTag(d instanceof Date?d:DATUM_STRENG&&typeof d==="string"?(revDate(d)||new Date(NaN)):new Date(d));   // D1 (datum_streng, bas du fichier)
  if(!tag)return NaN;
  const[j,mo,t]=tag.split("-").map(Number);
  const x=new Date(Date.UTC(j,mo-1,t));
  x.setUTCDate(x.getUTCDate()+3-((x.getUTCDay()+6)%7));
  return x.getUTCFullYear();}
export function excelDate(n){return new Date(Math.round((n-25569)*86400*1000));}
const dateTagLabel=(d)=>d instanceof Date&&!isNaN(d)?`${String(d.getDate()).padStart(2,"0")}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getFullYear()).slice(2)}`:"";
// fix:datum_jjjj_1222 (AUS ; C2-CSS-RESSOURCEN P4, règle de la maison TT.MM.JJJJ) : les dates AFFICHÉES par dateLabel() (« 21.12.26 »)
// prennent l'année sur 4 chiffres. Affichage seulement : weekTagFor() (clé de semaine stockée) ne change pas. weekLabel() (« KW 52 ·
// 21.12-27.12.26 », plage du sélecteur de semaine) garde sa forme : mesuré à 390, l'année longue y était coupée (« 27.12.20… »). Clé relue au plus une fois par seconde (comme fix:dates_berlin_cache_1220). AUS : « 2-digit », octet.
export const DATUM_JJJJ="fix:datum_jjjj_1222";let jjjjAnW=false,jjjjBis=0;
export const datumJjjjAn=()=>{const n=Date.now();if(!(n<jjjjBis)){jjjjBis=n+1000;try{jjjjAnW=schalterAn(DATUM_JJJJ)===true;}catch{jjjjAnW=false;}}return jjjjAnW;};
export function _datumJjjjZuruecksetzen(){jjjjBis=0;}
/** L'option `year` d'Intl des dates affichées : "numeric" si fix:datum_jjjj_1222 est « an », sinon "2-digit" (hier). */
export const jahrStelle=()=>datumJjjjAn()?"numeric":"2-digit";
const DTF_PUFFER=new Map(),REV_PUFFER=new Map();export function datumsFormat(loc,schluessel,opt){const k=String(loc)+"\u0001"+schluessel;let f=DTF_PUFFER.get(k);if(!f){f=new Intl.DateTimeFormat(loc,opt);DTF_PUFFER.set(k,f);}return f;};export function dateLabel(d){return d instanceof Date&&!isNaN(d)?(datumJjjjAn()?datumsFormat(activeLocale(),"dateLabelJJJJ",{day:"2-digit",month:"2-digit",year:"numeric"}):datumsFormat(activeLocale(),"dateLabel",{day:"2-digit",month:"2-digit",year:"2-digit"})).format(d):"";}   // R3.3 P5b : profil Staging (CPU×4) — `toLocaleDateString(loc, opts)` reconstruit un formateur Intl À CHAQUE appel (≈ 90 µs) ; le même formateur, gardé par (langue, site), rend la même chaîne (≈ 2 µs). Les sites passent des champs explicites : aucun défaut implicite ne change.
// PERF 03.11.2026 (audit client : monthLabel 45 ms Lohn / 137 ms au démarrage MA, startDatum 73 ms) — le même cache que `datumsFormat`, la clé étant (langue, options) : `d.toLocaleDateString(loc, opt)` ≡ `formatFuer(loc, opt).format(d)` (banc src/__tests__/perf-0311/datums-format.test.js).
const OPT_PUFFER=new Map();export function formatFuer(loc,opt){const k=String(loc)+"\u0002"+JSON.stringify(opt||{});let f=OPT_PUFFER.get(k);if(!f){f=new Intl.DateTimeFormat(loc,opt);if(OPT_PUFFER.size>=200)OPT_PUFFER.clear();OPT_PUFFER.set(k,f);}return f;}
// 03.09 (banc zeit-datumsautoritaet ②) — `instanceof Date` est vrai pour une Date
// INVALIDE : `NaN` traversait les gabarits et `padStart`, et `isoDay` rendait la
// CLÉ « NaN-NaN-NaN ». Ce n'est pas un formateur d'écran, c'est ce qui DATE ce que
// la maison écrit (planung.js l.155, App.jsx l.6220) : même contrat que sa jumelle
// `dateLabel` — une date illisible ne fait pas un jour.
// ============================================================
//  BUGS-947 · isoDay (defaut route par le lot L06, 16.10.2026) — REJETE, ET
//  LA MESURE DU REFUS.
//
//  LE CONSTAT EST JUSTE : `getFullYear/getMonth/getDate` sont les champs
//  LOCAUX. Sous `TZ=America/Los_Angeles`, `isoDay(revDate("2026-03-30"))`
//  rend « 2026-03-29 » — la veille, parce que `revDate` rend minuit UTC.
//
//  CE QUI EST REFUSE, C'EST LA CORRECTION PROPOSEE : faire nommer
//  « Europe/Berlin » a `isoDay` (c'est-a-dire le deleguer a `berlinTag`).
//  MESURE DU 16.10.2026, la correction posee puis retiree, sous `TZ=UTC` :
//    `src/lib/__tests__/agenten-zeit-datumsautoritaet.test.js`, « tagStart /
//    tagEnde ramenent un jour ISO aux bornes LOCALES (11.08, pas 10.08
//    22:00) » devient ROUGE : `isoDay(tagEnde("2026-08-11"))` rend alors
//    « 2026-08-12 », parce que 23:59 UTC vaut 01:59 a Berlin le lendemain.
//    Ce banc est celui de l'etalon n°252 que le constat invoque.
//
//  POURQUOI AUCUN DES DEUX CAMPS N'A TORT. `isoDay` sert DEUX familles
//  d'entrees : des INSTANTS (`new Date()`, le minuit UTC de `revDate`) et des
//  BORNES CONSTRUITES EN LOCAL (`tagStart`, `tagEnde`, `new Date(j,m,t)`,
//  `dayDate`). Nommer Berlin est juste pour la premiere et faux pour la
//  seconde ; lire en local est l'inverse. Une fonction ne peut pas nommer un
//  fuseau pour les deux, et rien dans la valeur recue ne dit de laquelle il
//  s'agit. Sous `TZ=Europe/Berlin` — le seul fuseau que le depot promet — les
//  deux lectures coincident et les deux familles sont justes.
//
//  LA MAISON A DEJA TRANCHE OU METTRE LA REPARATION, et c'est ecrit dans
//  l'en-tete de `berlinTag` (12.10.2026, LAUF 4) : comparer un jour ECRIT a
//  un INSTANT se fait par `berlinTag` / `berlinTageDiff`, AU SITE D'APPEL.
//  C'est la meme voix que le refus du defaut 44 ci-dessous. Le site d'appel
//  que le lot L06 a mesure rouge est donc a corriger CHEZ LUI, avec
//  `berlinTag` ; il est signale a la coordination.
// ============================================================
export function isoDay(d){return d instanceof Date&&!isNaN(d)?`${d.getFullYear()}-${ZWEI[d.getMonth()+1]}-${ZWEI[d.getDate()]}`:"";}const ZWEI=Array.from({length:32},(_,i)=>String(i).padStart(2,"0"));   // r3638 TEMPO (Profil Deploy dates.js:124) : même texte, sans padStart à chaque appel
// 03.09 (banc zeit-datumsautoritaet ⑥) — `mon.getTime()` sans garde levait un
// TypeError sur le `monday` que la maison stocke elle-même en CHAÎNE ISO
// (`monday: …toISOString()`, cf. woche.test.js). `weekLabel`, sa voisine immédiate,
// passait déjà par `revDate` : un seul champ ne peut pas avoir deux contrats.
export function weekTagFor(mon){const m=montagLokal(mon);if(!m)return"";const e=new Date(m.getTime()+6*86400000);return `${dateTagLabel(m).slice(0,5)}-${dateTagLabel(e)}`;}
// ------------------------------------------------------------
//  n°191 — L'INVERSE DE `weekTagFor`, ET LE PIÈGE QU'IL PORTE.
//
//  Un weekTag s'écrit « 17.08-23.08.26 » : jour+mois du LUNDI, puis
//  jour+mois+ANNÉE du DIMANCHE. L'année est donc celle de la FIN de semaine,
//  pas celle du lundi. Sur « 28.12-03.01.27 » le lundi tombe en 20**26** —
//  lire 2027 décale la semaine d'un an entier, en silence. C'est le piège de
//  date payé au n°188, et la seule raison pour laquelle cette fonction vit
//  ICI, dans la maison des dates, plutôt que recopiée chez son appelant.
//
//  Règle : si le mois du lundi est APRÈS celui du dimanche, la semaine est à
//  cheval sur le Nouvel An et le lundi appartient à l'année précédente.
//  Rend une Date locale à minuit — comme `dayDate` — ou null.
// ------------------------------------------------------------
export function montagVonWeekTag(tag){
  const m=/^(\d{1,2})\.(\d{1,2})-(\d{1,2})\.(\d{1,2})\.(\d{2})$/.exec(String(tag||"").trim());
  if(!m)return null;
  const tagMo=Number(m[1]),monMo=Number(m[2]),monSo=Number(m[4]),jahrSo=2000+Number(m[5]);
  const jahrMo=monMo>monSo?jahrSo-1:jahrSo;
  const d=new Date(jahrMo,monMo-1,tagMo);
  return isNaN(d)||d.getMonth()!==monMo-1?null:d;}
export function weekLabel(w){const m=montagLokal(w.monday),e=m?new Date(m.getTime()+6*86400000):null;
  const range=m&&e?`${datumsFormat(activeLocale(),"weekLabelA",{day:"2-digit",month:"2-digit"}).format(m).replace(/\.$/,"")}-${datumsFormat(activeLocale(),"dateLabel",{day:"2-digit",month:"2-digit",year:"2-digit"}).format(e)}`:w.tag;
  return `${tt("KW")} ${m?String(isoWeek(m)).padStart(2,"0"):"?"} · ${range}`;}
// 03.09 (banc zeit-datumsautoritaet ③) — `tag` n'était ni validé ni converti :
// `d.getDate()+"3"` ne s'additionne pas, il CONCATÈNE (10+"3" → "103"), et
// `setDate("103")` portait la Schicht du jeudi 13.08 au samedi 21.11 — trois mois
// plus loin, sans une exception. L'entrée est celle de la maison : les index de
// jour circulent en chaîne (clés `${tag}_${nom}` de format.js, `<select>` de jour),
// et App.jsx l.6414 posait un `+` de rattrapage CHEZ L'APPELANT (leçon 21 : quand
// l'appelant doit compenser, la faute n'est pas chez lui). Un tag illisible
// (undefined, "lundi") ne fabrique plus une Date invalide qui franchit `if(e.date)`.
// MA-TELEFON 24.12.2026 (K7) — LE LUNDI D'UNE SEMAINE EST UN JOUR DE BERLIN. Il est rangé comme « minuit à Berlin » ; un téléphone réglé plus à
// l'ouest (Londres, New York) y lisait dimanche soir : tout Mein Plan glissait d'un jour et les Schichten passaient en « geändert ».
// Ici : ce lundi, à minuit de l'appareil. Minuit de l'appareil déjà (Berlin, ou un lundi posé ici), ou autre chose qu'un lundi minuit : rendu tel quel.
export function montagLokal(x){const d=revDate(x);if(!d||(d.getHours()===0&&d.getMinutes()===0))return d;
  const b=berlinTag(d);if(!b||b===isoDay(d)||berlinTag(new Date(d.getTime()-1))===b)return d;
  const[j,mo,t]=b.split("-").map(Number);const l=new Date(j,mo-1,t);return l.getDay()===1?l:d;}
export function dayDate(mon,tag){const m=montagLokal(mon);if(!m)return null;const t=Number(tag);if(!Number.isFinite(t))return null;const d=new Date(m);d.setDate(d.getDate()+t);return d;}
// 03.09 (banc zeit-datumsautoritaet ①) — la branche CHAÎNE testait `isNaN`, la
// branche DATE ne testait RIEN : elle rendait l'objet tel quel. Le contrat que tous
// ses appelants annoncent — « une Date valide ou null » — n'était donc tenu qu'à
// moitié, et la moitié qui cédait alimentait `dayDate`, `weekLabel`, `tageBis` (NaN
// au lieu de null), `berlinDatum` et `berlinZeit`.
// ============================================================
//  BUGS-947 · defaut 44 (route par L16) — REJETE, ET LA MAISON A DEJA TRANCHE.
//
//  LE CONSTAT EST JUSTE : `new Date("2026-03-30")` rend MINUIT UTC, et a
//  l'ouest de l'UTC ce meme instant est encore le 29. CE QUI EST REFUSE, c'est
//  la correction proposee — faire lire un jour nu en heure LOCALE.
//
//  LA MAISON L'A ESSAYEE ET DEUX ETALONS L'ONT REFUSEE, et c'est ecrit vingt
//  lignes plus bas, dans l'en-tete de `berlinTag` (12.10.2026, LAUF 4) :
//  « La reponse n'est pas de changer `revDate` — on l'a essaye, et les bancs
//  du n°278 et de l'etalon n°252 l'ont refuse d'une meme voix : un jour nu
//  doit rester un instant stable. »
//
//  MESURE DU 16.10.2026, REPRISE ET CORRIGEE le meme jour sur demande de L16
//  (qui avait raison d'exiger les noms). Une premiere redaction de cette note
//  nommait `agenten-zeit-datumsautoritaet.test.js` « ⑫ » : CE FICHIER N'A
//  AUCUN TEST NUMEROTE, la reference etait fausse. Les vrais noms, releves en
//  rejouant tout `src/lib/__tests__` sous TZ=Europe/Berlin, pour CHACUNE des
//  deux formes que la correction peut prendre :
//
//  FORME A — un jour nu lu a MINUIT LOCAL (ce que la maison avait essaye).
//  Deux bancs rouges, et c'est bien « deux etalons d'une meme voix » :
//    · `wortlaut-541-k12-der-nackte-tag-liest-sich-in-berlin.test.js` ⑧
//      « CE QUI NE CHANGE PAS — un jour nu reste l'instant stable que les deux
//      etalons exigent » ;
//    · `wortlaut-541-k14-die-latenten-paare-zaehlen-berliner-tage.test.js` ⑥
//      « LES JOURS RESTANTS — le MEME INSTANT rend le meme compte sous tous
//      les fuseaux (etalon n°252) ».
//
//  FORME B — un jour nu lu a MINUIT A BERLIN, par `berlinInstant`, que ce lot
//  vient de poser. C'est la forme que L16 propose, et ELLE N'EST PAS LA MEME :
//  l'instant devient STABLE (`2026-03-29T22:00:00.000Z` sous Berlin, UTC et
//  Los Angeles). **K14 ⑥ PASSE** — son exigence est precisement celle-la.
//  Un seul banc reste rouge, k12 ⑧, et par UNE SEULE de ses deux assertions :
//      expect(revDate("2026-10-12").toISOString()).toBe("2026-10-12T00:00:00.000Z")
//  L'etalon n'y epingle pas « un instant stable » mais MINUIT UTC, valeur
//  litterale. Sa seconde assertion (le meme instant sous trois fuseaux) est
//  satisfaite par la forme B.
//
//  DONC LE REFUS TIENT, MAIS IL NE TIENT PLUS QUE SUR UNE LIGNE, et cette
//  ligne est un marqueur pose expres — son propre commentaire dit « pour que
//  le prochain qui voudra reparer revDate trouve le refus ecrit ». Le lever
//  est une decision qui DEFAIT un etalon : elle appartient a la maison, pas a
//  un lot, et si elle est prise, k12 ⑧ est a retourner avec.
//
//  POURQUOI L'ETALON A RAISON : un jour ecrit (« 2026-03-30 ») doit rendre le
//  MEME instant pour tous les lecteurs, sinon l'entreprise ne decide plus — le
//  navigateur decide. La fin d'un Einsatz est 23:59:59 A BERLIN, jamais dans
//  le fuseau du lecteur (etalon n°252).
//
//  ET LE VRAI DEFAUT EST AILLEURS, LA OU LA MAISON L'A MIS : comparer un jour
//  ECRIT a l'INSTANT PRESENT se fait par `berlinTag` / `berlinTageDiff`, et
//  `isoDay` juste au-dessus le nomme desormais aussi (defaut route par L06).
// ============================================================
export function revDate(x){if(x instanceof Date)return isNaN(x)?null:x;if(DATUM_STRENG&&typeof x==="string"){const de=deDatumInstant(x,false);if(de!==undefined)return de;}if(typeof x==="string"){let ms=REV_PUFFER.get(x);if(ms===undefined){ms=new Date(x).getTime();if(REV_PUFFER.size>=20000)REV_PUFFER.clear();REV_PUFFER.set(x,ms);}return Number.isNaN(ms)?null:new Date(ms);}return null;}   // R3.3 P5b : la chaîne déjà lue n'est plus re-analysée (profil Staging : dates.js:222 0,4–0,7 s au boot) ; une Date NEUVE à chaque appel, comme avant (l'appelant peut la modifier)
export const today0=()=>{const t=new Date();t.setHours(0,0,0,0);return t;};

// ------------------------------------------------------------
//  n°252 — « QUEL JOUR SOMMES-NOUS ? » NE SE DEMANDE PAS À UTC.
//
//  `new Date().toISOString().slice(0,10)` rend le jour **UTC**. En Allemagne
//  l'heure locale est UTC+2 (été) ou UTC+1 (hiver) : entre **00:00 et 02:00**
//  du matin, UTC est encore la VEILLE. Une application ouverte à 00:30 croit
//  donc être hier — et pas seulement pour l'affichage : elle DATE ce qu'elle
//  écrit.
//
//  Mesuré à l'écran le 18.08 (horloge du navigateur portée à 00:30, jour
//  local 2026-08-18) : le champ date de Fahrgemeinschaft et le `von` du
//  formulaire de contrat d'Unterkunft affichaient tous deux **2026-08-17**.
//  Un contrat signé cette nuit-là commence la veille ; une Verpflegung
//  saisie le 1ᵉʳ à 00:30 tombe dans le mois PRÉCÉDENT, déjà clos.
//
//  Le fait « aujourd'hui » est UN fait : il a UNE autorité. `isoDay` la
//  portait déjà pour un jour d'Einsatz (n°251) ; ces deux fonctions sont la
//  même autorité, nommée pour le jour courant, afin qu'aucun module ne la
//  recalcule dans son coin — c'est ainsi que ~30 sites avaient dérivé.
// ------------------------------------------------------------

// ============================================================
//  BUGS-947 · L04 (famille du defaut route par L06) — « AUJOURD HUI » NOMME
//  SON FUSEAU.
//
//  Ces deux-la ne recoivent RIEN : elles lisent `new Date()`, donc toujours
//  un INSTANT, jamais une borne construite en local. Le choix du fuseau n'a
//  donc ici aucune des deux faces qui empechent `isoDay` de trancher (voir son
//  en-tete) : le jour d'aujourd'hui pour l'entreprise est le jour de BERLIN,
//  et c'est l'etalon n°252 mot pour mot.
//
//  MESURE : `src/lib/__tests__/agenten-zeit-datumsautoritaet.test.js`, « a
//  00:30 le 1er septembre, le jour ET le mois sont ceux de Berlin, pas
//  d'UTC » — rouge sur la base sous `TZ=UTC` et sous
//  `TZ=America/Los_Angeles`, vert sous Berlin. Le banc disait vrai : le jour
//  se lisait sur l'horloge de la MACHINE. Il est vert sous les trois fuseaux
//  desormais, et le fuseau est NOMME, pas suppose.
// ============================================================

/** Le jour courant A BERLIN, en `AAAA-MM-JJ`. */
export const heuteIso=()=>berlinTag(new Date());

/** Le mois courant A BERLIN, en `AAAA-MM`. */
export const heuteMonat=()=>berlinTag(new Date()).slice(0,7);

// ------------------------------------------------------------
//  11.08 — UN LEISTUNGSZEITRAUM DÉSIGNE DES JOURS, PAS DES INSTANTS.
//
//  `new Date("2026-08-11")` vaut minuit **UTC** — soit 02:00 locale en été
//  (CEST). Une Schicht du 11.08, elle, naît de `dayDate()` à minuit
//  **locale**, c'est-à-dire 22:00 UTC la veille. Comparées brutes, la
//  Schicht tombe donc AVANT sa propre borne de début, de deux heures.
//
//  Mesuré : une facture payée dont la période était le jour même de
//  l'Einsatz — le cas que le formulaire pré-remplit — ne trouvait jamais
//  aucune Schicht à créditer.
//
//  Ces deux bornes ramènent la période à ce qu'elle veut dire : du premier
//  instant du jour `von` au dernier instant du jour `bis`, heure locale.
// ------------------------------------------------------------
const zuDatum=(x)=>{
  if(x instanceof Date)return isNaN(x)?null:x;
  const s=String(x==null?"":x).trim();
  if(!s)return null;
  if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)){const t=new Date(s);if(!isNaN(t))return t;}const iso=s.match(/^(\d{4})-(\d{2})-(\d{2})/);   // M10-B2 (04.12) : un horodatage complet garde son instant (comme monatDatum) — l'import du Rechnungsausgang range « 2026-08-10T22:00Z » pour le 11.08 de Berlin
  if(iso){const d=new Date(+iso[1],+iso[2]-1,+iso[3]);return DATUM_STRENG&&(d.getMonth()!==+iso[2]-1||d.getDate()!==+iso[3])?null:d;}   // jour LOCAL, pas UTC · D2 (interrupteur datum_streng, bas du fichier) : le 30.02 n'est pas le 02.03
  if(DATUM_STRENG){const de=deDatumInstant(s,true);if(de!==undefined)return de;}const d=new Date(s);return isNaN(d)?null:d;};   // D1 (datum_streng) : « JJ.MM.AAAA » se lit jour.mois

// ------------------------------------------------------------
//  05.09.2026 · S23 (confirmation KONF2) — UN JOUR DE LA MAISON A DIX
//  CARACTÈRES, ET PAS UN DE PLUS.
//
//  Tout le vocabulaire des dates d'ici tranche à dix (`String(x).slice(0,10)` :
//  abwesenheit/logic.js l.23, verwaltung/logic.js l.804 et l.836…). Une année à
//  CINQ chiffres — ce que le champ date de Chrome écrit quand on lui frappe
//  « 2026-10-05 » segment par segment sur un clavier allemand : jour 20, mois
//  02, année 61005 — devient alors la chaîne « 61005-02- ». Elle n'est jamais
//  invalide : elle compare, elle trie, elle se range, et elle franchit toutes
//  les portes en silence. L'écran de la Verwaltung l'affiche en clair
//  (« 61005-02-20 → 61005-02-20 », mesure KONF2 du 05.09) et aucun compteur ne
//  la voit — l'année filtrée vaut « 6100 ».
//
//  MÊME FAMILLE que `istMonat` (abschluss/logic.js l.33, 02.09 : « la FORME
//  était vérifiée, le MOIS ne l'était pas »). Ici la forme ET le jour : le
//  30 février ne rentre pas non plus.
// ------------------------------------------------------------
/** Vrai seulement pour un JOUR du calendrier écrit `AAAA-MM-JJ`. */
export function istTagesDatum(x){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(x==null?"":x).trim());
  if(!m)return false;
  const j=+m[1],mo=+m[2],t=+m[3];
  const d=new Date(j,mo-1,t);
  return !isNaN(d)&&d.getFullYear()===j&&d.getMonth()===mo-1&&d.getDate()===t;
}

/** Premier instant du jour, heure locale. */
export function tagStart(x){const d=zuDatum(x);if(!d)return null;
  const r=new Date(d);r.setHours(0,0,0,0);return r;}

/** Dernier instant du jour, heure locale. */
export function tagEnde(x){const d=zuDatum(x);if(!d)return null;
  const r=new Date(d);r.setHours(23,59,59,999);return r;}
// ------------------------------------------------------------
//  Test final 09.08 · DISTANCE EN JOURS ≠ DURÉE RESTANTE.
//
//  Mesuré sur l'écran de Mitarbeiter 115 : la carte « nächste Schicht »
//  calculait `Math.floor((start-now)/864e5)` et appelait ça un nombre de
//  jours. Dimanche 23:55 pour une Schicht mercredi 07:00, la durée vaut
//  2 j 7 h — la carte titrait « IN 2 TAGEN », c'est-à-dire mardi.
//
//  Le cas qui coûte est le voisin : une Schicht DEMAIN 06:00, regardée ce
//  soir 23:00, ne laisse que 7 heures — la durée arrondie tombe à 0 et
//  l'écran annonce « HEUTE » la veille au soir.
//
//  « Dans combien de jours » se compte de minuit à minuit. `Math.round`
//  absorbe les journées de 23 ou 25 heures des changements d'heure : sans
//  lui, la nuit du passage à l'heure d'été décalerait tout d'un jour.
// ------------------------------------------------------------
export function tageBis(ziel,jetzt=new Date()){
  const z=revDate(ziel),n=revDate(jetzt);
  if(!z||!n)return null;
  const a=new Date(z);a.setHours(0,0,0,0);
  const b=new Date(n);b.setHours(0,0,0,0);
  return Math.round((a-b)/864e5);}
// Bloc 2 (mission 48) : fuseau Europe/Berlin — « Chaque Verlauf doit contenir
// une date et une heure complètes. » Ces deux formateurs sont LA façon
// d'afficher un horodatage de trace : jamais un jour/mois sans année, jamais
// l'heure du navigateur d'un Mitarbeiter en déplacement.
export const BERLIN_TZ="Europe/Berlin";
// ------------------------------------------------------------
//  12.10.2026, LAUF 4 (relevé du lot K12 sur le rouge S29) — LE JOUR DE
//  BERLIN D'UN INSTANT, et pourquoi il manquait.
//
//  La maison écrit ses jours en clair (« 2026-10-12 ») et les relit par
//  `revDate`, qui en fait MINUIT UTC — un instant qui ne dépend pas du fuseau
//  du lecteur, et c'est voulu : l'étalon n°252 (R11 A12, « la fin de l'Einsatz
//  est 23:59:59 À BERLIN, jamais dans le fuseau du lecteur ») veut que
//  l'entreprise décide, pas le navigateur. Mais minuit UTC vaut 01:00 ou 02:00
//  à Berlin : comparer un JOUR ÉCRIT à l'INSTANT PRÉSENT se trompait donc de
//  jour pendant les deux premières heures de chaque nuit.
//
//  Mesuré le 12.10 à 00:47 : `weekIndexForDate` rendait -1 et le portail du
//  Mitarbeiter ne trouvait plus la semaine du jour (App.jsx l.13432) ; l'homme
//  qui ouvre son plan en rentrant d'une Schicht de nuit voyait un écran sans
//  sa semaine. Le même banc rendait vert sous TZ=UTC, où l'écart est nul.
//
//  La réponse n'est pas de changer `revDate` — on l'a essayé, et les bancs du
//  n°278 et de l'étalon n°252 l'ont refusé d'une même voix : un jour nu doit
//  rester un instant stable. La réponse est de comparer des JOURS DE BERLIN,
//  et c'est ce que rend cette fonction, par la technique déjà éprouvée de
//  `berlinTeile` (material/logic.js, étalon n°252) : Intl, jamais un décalage
//  écrit à la main, parce que l'heure d'été se déplace.
// ------------------------------------------------------------
const BERLIN_TAG_FMT=new Intl.DateTimeFormat("en-CA",{timeZone:BERLIN_TZ,year:"numeric",month:"2-digit",day:"2-digit"});
/** Le jour CALENDAIRE de Berlin auquel un instant appartient, « AAAA-MM-JJ ». */
export function berlinTag(x){const d=revDate(x);if(!d||isNaN(d))return "";
  const ms=d.getTime();const stunde=ms>=BERLIN_MERK_AB&&ms<BERLIN_MERK_BIS?Math.floor(ms/3600000):null;if(stunde!==null){const m=BERLIN_TAG_MERK.get(stunde);if(m!==undefined)return m;}   // r3638 TEMPO (Profil Deploy dates.js:380) : Berlin wechselt Tag und Offset nur zur vollen UTC-Stunde (1980–2100) — eine Stunde, ein Tag
  const p={};for(const t of BERLIN_TAG_FMT.formatToParts(d))if(t.type!=="literal")p[t.type]=t.value;
  const r=`${p.year}-${p.month}-${p.day}`;if(stunde!==null){if(BERLIN_TAG_MERK.size>=50000)BERLIN_TAG_MERK.clear();BERLIN_TAG_MERK.set(stunde,r);}return r;}
const BERLIN_TAG_MERK=new Map(),BERLIN_MERK_AB=Date.UTC(1980,0,1),BERLIN_MERK_BIS=Date.UTC(2100,0,1);
// MA-TELEFON 24.12.2026 — UNE HEURE DE SCHICHT EST UNE HEURE DE BERLIN. `d` porte dans ses champs LOCAUX le jour et l'heure écrits au plan ;
// un téléphone réglé à Londres finissait la Schicht de 15:00 à 16:00 de Berlin. Rend l'instant où il est cette heure-là à Berlin.
// Sur un appareil à l'heure de Berlin : le MÊME instant, toujours (les champs coïncident, changements d'heure compris).
export function alsBerlin(d){if(!(d instanceof Date)||isNaN(d))return d;const b=berlinTeile(d);
  if(!b||(b.jahr===d.getFullYear()&&b.monat===d.getMonth()+1&&b.tag===d.getDate()&&b.stunde===d.getHours()&&b.minute===d.getMinutes()))return d;
  return berlinInstant(d.getFullYear(),d.getMonth()+1,d.getDate(),d.getHours(),d.getMinutes(),d.getSeconds(),d.getMilliseconds())||d;}
/** Un jour de Berlin avancé de `n` jours calendaires. L'arithmétique se fait en
 *  UTC, où aucun jour ne dure 23 ni 25 heures : seule la DATE est en jeu. */
export function berlinTagPlus(tag,n){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tag||""));
  if(!m)return "";const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]+Number(n||0)));
  return isNaN(d)?"":d.toISOString().slice(0,10);}
// ============================================================
//  BUGS-947 · 16.10.2026 — FONDATION POSEE, PAS ENCORE ADOPTEE.
//  `berlinTeile` / `berlinInstant` : les deux portes de l'heure MURALE.
//
//  Signale par le lot L05. Jusqu'ici dates.js savait rendre le JOUR de
//  Berlin (`berlinTag`) et compter des jours (`berlinTagPlus`,
//  `berlinTageDiff`), mais pas rendre L'INSTANT qu'une heure murale de
//  Berlin designe — ni lire les six nombres de cette heure murale. Faute de
//  cette porte, trois modules s'en sont fabrique une :
//
//    · `src/modules/material/logic.js` l.73-98 — `BERLIN_TEILE_FMT`,
//      `berlinTeile`, `berlinOffsetMs` et un `berlinInstant` a deux passes,
//      prives, avec dans son propre en-tete l'aveu de ce manque : « Ce que
//      dates.js n'expose pas encore, c'est l'ARITHMETIQUE de jours DANS ce
//      fuseau ».
//    · `src/lib/dokument/leser.js` l.97 et `lib/dokument/suche.js` l.137 —
//      l'EMPRUNT : `new Date(a + "T12:00:00")`, midi, pour que l'ecart de
//      fuseau ne franchisse pas la frontiere du jour. Ca tient a Berlin et
//      ca tient a Los Angeles ; ca ne dit pas quelle heure il est.
//    · `src/lib/smart/dossierBestand.js` — compare des chaines de jour
//      (`aufschub.bis <= now`), sans fuseau du tout.
//
//  Trois ecritures d'une seule regle de fuseau : une regle, une maison.
//
//  LA FONDATION EST POSEE ICI, AVEC SON BANC, ET ELLE N'A ENCORE AUCUN
//  APPELANT. Les trois consommateurs appartiennent aux lots L05 et L06, qui
//  ont fini : les reecrire depuis L04 serait sortir du perimetre. La
//  coordination fera adopter (voir RAPPORT-L04.md, section « A ROUTER »).
//  Tant que l'adoption n'est pas faite, ces deux exports ne reparent rien —
//  ils rendent la reparation possible sans la recopier une quatrieme fois.
//
//  LA TECHNIQUE : `Intl`, jamais un decalage ecrit a la main, parce que
//  l'heure d'ete se deplace et qu'un « +01:00 » en dur est faux la moitie de
//  l'annee. L'inverse — d'une heure murale vers l'instant — demande DEUX
//  passes : la premiere suppose le decalage du jour vise tel qu'on le
//  devine, la seconde le corrige quand l'heure visee tombe de l'autre cote
//  d'une bascule. Une seule passe se trompe d'une heure les deux nuits de
//  bascule de chaque annee.
//
//  Une date illisible rend `null` : un instant inconnu n'est pas l'epoque.
// ------------------------------------------------------------
const BERLIN_TEILE_FMT=new Intl.DateTimeFormat("en-CA",{timeZone:BERLIN_TZ,hourCycle:"h23",
  year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"});
/** Les six nombres de l'heure MURALE de Berlin pour un instant donne, ou
 *  `null` si l'instant est illisible. */
export function berlinTeile(x){const d=revDate(x);if(!d||isNaN(d))return null;if(berlinCacheAn())return berlinTeileSchnell(d);
  const p={};for(const t of BERLIN_TEILE_FMT.formatToParts(d))if(t.type!=="literal")p[t.type]=t.value;
  return {jahr:+p.year,monat:+p.month,tag:+p.day,stunde:+p.hour%24,minute:+p.minute,sekunde:+p.second};}
// fix:dates_berlin_cache_1220 (AUS ; n°123/124, « l'app est devenue lente ») : Intl.formatToParts coûtait à CHAQUE appel. Clé AN : le
// décalage de Berlin est gardé par HEURE UTC (Berlin bascule à 01:00 UTC pile : le décalage est constant dans chaque heure UTC), puis
// l'heure murale se lit par les getters UTC de (instant + décalage). Un appel Intl par heure UTC vue (puffer borné). Hors 1981–2099 :
// le chemin d'hier. La clé est relue au plus une fois par seconde (la carte se charge après le module ; la lire à chaque appel coûte).
// Fiche : docs/schalter/fix-dates-berlin-cache-1220.md ; banc : src/lib/__tests__/dates-berlin-cache-1220.test.js.
export const DATES_BERLIN_CACHE="fix:dates_berlin_cache_1220";let cacheAn=false,cacheAnBis=0;
const berlinCacheAn=()=>{const n=Date.now();if(!(n<cacheAnBis)){cacheAnBis=n+1000;try{cacheAn=schalterAn(DATES_BERLIN_CACHE)===true;}catch{cacheAn=false;}}return cacheAn;};
const STUNDE_MS=3600000,SCHNELL_VON=Date.UTC(1981,0,1),SCHNELL_BIS=Date.UTC(2100,0,1),VERSATZ_PUFFER=new Map();
function berlinTeileSchnell(d){const t=d.getTime();if(!(t>=SCHNELL_VON&&t<SCHNELL_BIS)){const p={};for(const x of BERLIN_TEILE_FMT.formatToParts(d))if(x.type!=="literal")p[x.type]=x.value;
    return {jahr:+p.year,monat:+p.month,tag:+p.day,stunde:+p.hour%24,minute:+p.minute,sekunde:+p.second};}
  const h=Math.floor(t/STUNDE_MS);let v=VERSATZ_PUFFER.get(h);
  if(v===undefined){const p={};for(const x of BERLIN_TEILE_FMT.formatToParts(new Date(h*STUNDE_MS)))if(x.type!=="literal")p[x.type]=x.value;
    v=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute,+p.second)-h*STUNDE_MS;if(VERSATZ_PUFFER.size>=50000)VERSATZ_PUFFER.clear();VERSATZ_PUFFER.set(h,v);}
  const w=new Date(t+v);return {jahr:w.getUTCFullYear(),monat:w.getUTCMonth()+1,tag:w.getUTCDate(),stunde:w.getUTCHours(),minute:w.getUTCMinutes(),sekunde:w.getUTCSeconds()};}
/** Bancs seulement : relit la clé au prochain appel et vide le puffer. */
export function _berlinCacheZuruecksetzen(){cacheAnBis=0;VERSATZ_PUFFER.clear();}
/** Decalage Berlin <-> UTC, en millisecondes, a un instant donne. Prive :
 *  les deux portes publiques sont la lecture et l'ecriture, pas le detour. */
const berlinOffsetMs=(d)=>{const t=berlinTeile(d);if(!t)return 0;
  return Date.UTC(t.jahr,t.monat-1,t.tag,t.stunde,t.minute,t.sekunde)-Math.floor(d.getTime()/1000)*1000;};
/** L'INSTANT qu'une heure murale de Berlin designe. Les champs debordants
 *  sont normalises comme chez `Date.UTC` (`tag` 32 passe au mois suivant),
 *  ce qui permet d'avancer de N jours CALENDAIRES sans compter des tranches
 *  de 24 h. Un champ non fini rend `null`. */
export function berlinInstant(jahr,monat,tag,stunde=0,minute=0,sekunde=0,ms=0){
  const n=[jahr,monat,tag,stunde,minute,sekunde,ms].map(Number);
  if(!n.every(Number.isFinite))return null;
  const naiv=Date.UTC(n[0],n[1]-1,n[2],n[3],n[4],n[5],n[6]);
  if(!Number.isFinite(naiv))return null;
  const eins=naiv-berlinOffsetMs(new Date(naiv));
  const d=new Date(naiv-berlinOffsetMs(new Date(eins)));
  return isNaN(d)?null:d;}
// 13.10.2026, LAUF 4 (annexe des treize paires du relevé n°101) — COMBIEN DE
// JOURS SÉPARENT DEUX INSTANTS. La soustraction de millisecondes divisée par
// 86 400 000 ne compte pas des jours : elle compte des tranches de 24 h. Deux
// écarts s'y glissent. Le décalage du poste d'abord — un lundi relu en date
// seule vaut minuit UTC, donc 01:00 ou 02:00 à Berlin, et `Math.floor`
// RETRANCHE un jour entier au lieu de l'absorber : la colonne du Cockpit
// désignait la veille DU PREMIER AU DERNIER JOUR de la semaine, pas seulement
// le lundi (annexe, paire n°3). La nuit de bascule ensuite : elle dure 23 ou
// 25 heures, et une tranche de 24 h ne tombe pas juste.
// On compte donc des JOURS DE CALENDRIER à Berlin, par la même porte que le
// reste. Deux jours illisibles rendent `null` — un écart inconnu n'est pas un
// écart de zéro, et l'appelant doit le dire.
export function berlinTageDiff(von,bis){const a=berlinTag(von),b=berlinTag(bis);
  if(!a||!b)return null;
  return Math.round((Date.parse(`${b}T00:00:00Z`)-Date.parse(`${a}T00:00:00Z`))/86400000);}
// revue 11.11 (F34 + suite l-f19) — UNE DATE ÉCRITE À L'ALLEMANDE SE LIT JOUR.MOIS.
// `new Date("05.10.2026")` lit MM.JJ (le 10 mai) et rend Invalid Date dès que le
// jour dépasse 12. `berlinDatum` et `berlinZeit` AFFICHENT : elles lisent donc
// « JJ.MM.AAAA », « J.M.AA » et « JJ.MM.AAAA HH:MM » comme la maison les écrit.
// Une date impossible (31.02.) rend « — ». Un jour écrit seul n'a pas d'heure :
// `berlinZeit` ne lui en invente pas (avant : « 02:00 », le décalage de Berlin).
// Banc : src/__tests__/rev-lib-1111/berlin-datum-de.test.js
const DE_DATUM_RE=/^(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})(?:[ ,T]+(\d{1,2}):(\d{2})(?::\d{2})?(?:\s*Uhr)?)?$/;
const ISO_NUR_TAG_RE=/^(\d{4})-(\d{2})-(\d{2})$/;
/** `{tag,zeit}` (textes prêts à afficher) pour une date allemande ; `false` si
 *  elle en a la forme mais n'existe pas ; `null` si ce n'est pas une date allemande. */
function deDatumText(x){if(typeof x!=="string")return null;const de=DE_DATUM_RE.exec(x.trim());if(!de)return null;
  const t=+de[1],m=+de[2],j=de[3].length===2?2000+(+de[3]):+de[3],pruef=new Date(Date.UTC(j,m-1,t));
  if(pruef.getUTCFullYear()!==j||pruef.getUTCMonth()!==m-1||pruef.getUTCDate()!==t)return false;
  const hatZeit=de[4]!==undefined,h=hatZeit?+de[4]:0,mi=hatZeit?+de[5]:0;if(h>23||mi>59)return false;
  return {tag:`${ZWEI[t]}.${ZWEI[m]}.${j}`,zeit:hatZeit?`${ZWEI[h]}:${ZWEI[mi]}`:""};}
export function berlinDatum(iso){const de=deDatumText(iso);if(de!==null)return de?de.tag:"—";const d=revDate(iso);
  return d?datumsFormat("de-DE","berlinDatum",{timeZone:BERLIN_TZ,day:"2-digit",month:"2-digit",year:"numeric"}).format(d):"—";}
export function berlinZeit(iso){const de=deDatumText(iso);if(de!==null)return de?(de.zeit?`${de.tag}, ${de.zeit}`:de.tag):"—";
  if(typeof iso==="string"&&ISO_NUR_TAG_RE.test(iso.trim()))return berlinDatum(iso.trim());
  const d=revDate(iso);
  return d?datumsFormat("de-DE","berlinZeit",{timeZone:BERLIN_TZ,day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(d):"—";}
// 03.09 (banc zeit-datumsautoritaet ④) — la clé du mois n'avait aucune serrure. Une
// Date invalide rendait « NaN-NaN » : App.jsx l.4906 en fait une ENTRÉE DE MENU,
// l.7663 et l.9683 un seau d'agrégation d'heures et d'euros — de l'argent rangé
// sous un mois qui n'existe pas (rubrique A11). Et la CHAÎNE ISO, la forme sous
// laquelle `monday` dort réellement dans state:wa, faisait lever un TypeError alors
// que tout le reste du module (`revDate`, `tageBis`, `tagStart`) l'accepte.
// Un jour seul (`AAAA-MM-JJ`) se lit LOCAL comme chez `tagStart` ; un horodatage
// complet garde son instant, donc son fuseau.
const monatDatum=(x)=>{
  if(x instanceof Date)return isNaN(x)?null:x;
  const s=String(x==null?"":x).trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s)?zuDatum(s):revDate(s);};
export const monthKey=(d)=>{const x=monatDatum(d);
  return x?`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}`:"";};
// 03.09 (banc zeit-datumsautoritaet ⑤) — aucun garde-fou : nourri du « NaN-NaN »
// ci-dessus, ou d'un monthKey vide (l'état initial de plus d'un `useState`), il
// rendait littéralement le texte « Invalid Date » à l'écran, en dur, non traduit,
// dans les six langues (rubrique A8) ; et « 2026-13 » inventait « Januar 2027 ».
// Un mois qui n'existe pas n'a pas de nom : la fonction rend "" et l'écran se tait.
export const monthLabel=(mk)=>{const m=/^(\d{4})-(\d{1,2})$/.exec(String(mk==null?"":mk).trim());
  if(!m)return"";
  const mo=Number(m[2]);if(mo<1||mo>12)return"";
  return formatFuer(activeLocale(),{month:"long",year:"numeric"}).format(new Date(Number(m[1]),mo-1,1));};
/** « 2026-12 » (ou une date) → « 12.2026 », sans langue ; illisible : tel quel. */
export const monatZahl=(mk)=>{const m=/^(\d{4})-(\d{2})/.exec(String(mk==null?"":mk).trim());return m?`${m[2]}.${m[1]}`:String(mk==null?"":mk);};
export function quartalLabel(data){if(!data?.weeks?.length)return"";
  const set=new Set();
  data.weeks.forEach(w=>{const m=revDate(w.monday);if(!m)return;
    set.add(m.getMonth()+"|"+m.getFullYear());
    const e=new Date(m);e.setDate(e.getDate()+6);set.add(e.getMonth()+"|"+e.getFullYear());});
  const arr=[...set].map(s=>s.split("|").map(Number)).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  if(!arr.length)return"";const f=arr[0],l=arr[arr.length-1];
  const ml=(m,y)=>formatFuer(activeLocale(),{month:"short"}).format(new Date(y,m,1)).replace(/\.$/,"");
  // S047-3 (= defaut 42 route par L16) — A CHEVAL SUR DEUX ANNEES, SEULE LA
  // DERNIERE S'ECRIVAIT : « Dez–Jan 2027 » donnait un decembre 2027 qui n'est
  // pas dans le plan. Quand les deux annees diffErent, chacune porte la sienne.
  if(f[0]===l[0]&&f[1]===l[1])return`${ml(f[0],f[1])} ${f[1]}`;
  if(f[1]!==l[1])return`${ml(f[0],f[1])} ${f[1]}–${ml(l[0],l[1])} ${l[1]}`;
  return`${ml(f[0],f[1])}–${ml(l[0],l[1])} ${l[1]}`;}

// ============================================================
//  n°412 (K-0263, 29.08) — L'ANCRE DU FUTUR. La Wochen-Übersicht proposait ses
//  semaines futures APRÈS LA DERNIÈRE SEMAINE EXISTANTE, quelle qu'elle soit :
//  plan:index portait des tags égarés (14.08.28, 11.08.36, 10.08.76, 2078 …)
//  et, sans un clic, les douze premières semaines proposées étaient en 2078.
//  L'ancre suit la dernière semaine seulement si elle est PROCHE (dans
//  `horizontWochen`, 52 par défaut) et à venir ; sinon c'est le lundi courant.
//  Le Cahier §2 (« jusqu'à 100 ans ») reste tenu : rien n'empêche de CRÉER
//  loin — seule la PROPOSITION suit le présent.
// ============================================================
export function zukunftAnker(letzterMontag, heute = new Date(), horizontWochen = 52) {
  const t = new Date(heute); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  if (!letzterMontag) return t;
  const l = new Date(letzterMontag);
  if (isNaN(l)) return t;
  const abstand = (l.getTime() - t.getTime()) / (7 * 86400000);
  return abstand >= 0 && abstand <= horizontWochen ? l : t;
}

// ============================================================
//  S49 (05.09.2026) — LA SEMAINE QUE PERSONNE NE POUVAIT PLUS CRÉER.
//
//  MESURÉ À L'ÉCRAN (mesureur voie 3, 05.09, Wochenplan, clics réels et
//  répétés sur « › ») : le ruban des semaines saute de
//      « KW 37 · 07.09-13.09.26 »   →   « KW 53 · 28.12-03.01.27 »
//  KW38 (14.09-20.09.26) — la semaine du scénario S49 — n'existe pas, et le
//  geste central du scénario n'a donc pas pu être joué.
//
//  Ce n'est pas seulement un sol manquant : LA PORTE POUR LE SEMER ÉTAIT
//  FERMÉE. La seule porte de création d'une semaine future est la
//  Wochen-Übersicht (colonnes « ＋ KW », doctrine du n°62 : « le futur sans
//  fin vit dans la Wochen-Übersicht »). Or ces colonnes partaient de l'ANCRE
//  de continuité (`zukunftAnker`, n°412) — la DERNIÈRE semaine existante si
//  elle est dans les 52 semaines. Le plan de la maison porte encore la
//  semaine de bascule d'année `28.12-03.01.27` (résidu du TEST 22, cf.
//  n°188) : l'ancre tombait donc sur le 28.12.2026 et les colonnes proposées
//  commençaient au 04.01.2027. Les SEIZE semaines entre aujourd'hui et ce
//  résidu — KW38 comprise — n'avaient plus un seul bouton dans toute
//  l'application. Une ligne de plan égarée en décembre suffisait à rendre
//  septembre inplanifiable.
//
//  La règle, désormais : on propose LES TROUS D'ABORD — les semaines libres
//  à partir de celle où l'on vit — et l'on garde toujours au moins une
//  colonne de CONTINUITÉ après l'ancre du n°412, qui reste ce qu'elle est.
//  Une semaine déjà au plan n'est jamais proposée deux fois.
// ============================================================
export function zukunftsWochen({ vorhandeneTags = [], ab = new Date(), anker = null, anzahl = 12 } = {}) {
  const da = vorhandeneTags instanceof Set ? vorhandeneTags : new Set(vorhandeneTags || []);
  const n = Math.max(1, Number(anzahl) || 1);
  const start = new Date(ab); start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  //  L'ancienne marche avançait en MILLISECONDES (`basis.getTime()+k*7*86400000`).
  //  Une semaine ne dure pas toujours 168 h : au changement d'heure d'octobre
  //  elle en dure 169, et le « lundi » proposé retombait le DIMANCHE 23 h —
  //  un tag de semaine faux, donc une semaine créée sur le mauvais jour. On
  //  avance en JOURS de calendrier, comme `dayDate`.
  const woche = (k) => { const m = new Date(start); m.setDate(m.getDate() + k * 7); return { monday: m, tag: weekTagFor(m) }; };
  // S047-4 — `revDate` REND L'OBJET QU'ON LUI DONNE quand c'est deja une Date.
  // `a.setHours(0,0,0,0)` remettait donc A MINUIT l'ancre DE L'APPELANT, chez
  // lui, pour la suite de son calcul. Aucun appelant d'aujourd'hui ne s'en
  // plaint (ils passent des Dates neuves), et c'est precisement pourquoi cela
  // se repare maintenant : on travaille sur une COPIE.
  const a0 = revDate(anker);
  const a = a0 ? new Date(a0) : null;
  if (a) a.setHours(0, 0, 0, 0);
  const ankerK = a ? Math.max(0, Math.round((a.getTime() - start.getTime()) / (7 * 86400000))) : 0;
  // ① les trous : de la semaine où l'on vit jusqu'à l'ancre (incluse — quand
  //    le plan est vide, l'ancre EST la semaine courante, et elle se propose).
  const luecken = [];
  for (let k = 0; k <= ankerK && luecken.length < n; k++) {
    const w = woche(k); if (w.tag && !da.has(w.tag)) luecken.push(w);
  }
  // ② la continuité : après l'ancre, comme le n°412 l'a posé.
  const fortsetzung = [];
  for (let k = ankerK + 1; fortsetzung.length < n && k < ankerK + n + 120; k++) {
    const w = woche(k); if (w.tag && !da.has(w.tag)) fortsetzung.push(w);
  }
  // Au moins une colonne de continuité survit, même si le trou est immense.
  return [...luecken.slice(0, Math.max(0, n - 1)), ...fortsetzung].slice(0, n);
}

// ============================================================
//  S49 (05.09.2026) — LE MOIS OÙ L'ON VIT DOIT S'OUVRIR, AU LOHN AUSSI.
//
//  Décision de Proprietaire du 02.09 (K-1417), déjà tenue par « Monat & Statistik »
//  (App.jsx, MonatView) : le mois courant entre TOUJOURS dans la barre, même
//  vide — sinon on ne peut pas ouvrir le mois où l'on est, ni y lire le zéro
//  qui est la réponse juste. Le Lohn-Monat, lui, ne l'avait jamais reçue :
//  mesuré à l'écran le 05.09 (rôle Lohnbuchhaltung), la barre atterrissait sur
//  « Februar 2027 » et SEPTEMBRE 2026 N'ÉTAIT PAS DANS LA LISTE — le mois
//  courant, celui du scénario S49 (17.09 payé), était injoignable, donc aussi
//  inexportable (DATEV et CSV portent sur le mois AFFICHÉ, cf. n°188).
//
//  Les mois vides du PASSÉ restent absents : la barre dit ce qui a eu lieu,
//  plus le mois d'aujourd'hui. L'ATTERRISSAGE NE BOUGE PAS — il se décide sur
//  les mois qui portent des données, pas sur cette liste-ci.
// ============================================================
export function monatsLeiste(monateMitDaten = [], heute = new Date()) {
  const jetzt = monthKey(heute);
  const da = [...new Set((monateMitDaten || []).filter(Boolean))];
  return (!jetzt || da.includes(jetzt) ? da : [...da, jetzt]).sort();
}

// ============================================================
//  21.10.2026 · DÉCISION DE PROPRIETAIRE — UNE NUIT DE CHANGEMENT D'HEURE SE
//  COMPTE EN TEMPS RÉELLEMENT ÉCOULÉ, POUR LE REPOS ET POUR LA PAIE.
//
//  « la nuit du 25.10 compte le temps réellement écoulé (la nuit fait 9 h de
//  présence réelle) ». Ce qui est tranché, c'est la DURÉE ; l'attribution du
//  JOUR des majorations reste celle du Wortlaut 455 (lohn.js), en jours du
//  calendrier, et ne bouge pas.
//
//  LA MAISON AVAIT DÉJÀ LA BONNE LECTURE, ÉCRITE À UN SEUL ENDROIT :
//  `ruheVerstoesse` (woche.js, « Ruhezeit-Radar V11 ») pose ses bornes sur de
//  VRAIS instants et mesure des millisecondes écoulées. Trois jumelles
//  comptaient encore à l'horloge — `netMinutes` (lohn.js), `arbzgMessung`
//  (arbzg.js) et `arbzgMap` (planungsAssistent.js) — en additionnant
//  `jour × 1440 + minutes`. Sur une nuit irrégulière les deux lectures
//  divergent d'exactement une heure, DANS LES DEUX SENS : en octobre la
//  lecture horloge paie une heure de moins et crie un faux « <11h Ruhe » ;
//  en mars elle SE TAIT sur un repos qui n'a réellement duré que dix heures.
//  Le second sens est le plus coûteux : le radar est muet pendant une
//  violation réelle.
//
//  CE QUE CETTE FONCTION EST. Le repère commun des quatre lectures : les
//  minutes RÉELLEMENT ÉCOULÉES entre le minuit local de `basis` et l'instant
//  qui porte, `tage` jours plus loin, l'heure d'horloge `minuten`. Une heure
//  de poste est une heure D'HORLOGE : elle se POSE sur le jour (`setMinutes`
//  après minuit), elle ne s'AJOUTE pas au jour en millisecondes — c'est la
//  leçon déjà écrite dans `ruheVerstoesse` l.1108-1110, et la même ici.
//
//  ELLE N'INVENTE RIEN QUAND ELLE NE SAIT PAS. Sans date lisible elle rend
//  `null`, et chaque appelant retombe alors sur `tage * 1440 + minuten`,
//  c'est-à-dire sur le comportement d'avant. Une semaine ordinaire rend
//  exactement le même nombre qu'avant : seule une semaine qui porte un
//  changement d'heure bouge, et c'est précisément là qu'elle doit bouger.
// ============================================================
export function minutenSeitBasis(basis, tage, minuten) {
  // r3638 TEMPO (Profil Deploy dates.js:646) : même basis (texte), mêmes jours, mêmes minutes → même nombre. 23.12 (C2) : une Date vaut son instant (le Nachweis et la paie passent une Date) ; une Date illisible n'est pas retenue.
  const txt = typeof basis === "string" ? basis : basis instanceof Date && !isNaN(basis) ? "\u0002" + basis.getTime() : null; if (txt !== null && typeof tage === "number" && typeof minuten === "number") {
    const k = txt + "\u0001" + tage + "\u0001" + minuten + (datesSchalterAn(MINUTEN_BERLIN) ? "\u0001B" : "");   // audit-1111 ⑦ : la position de l'interrupteur fait partie de la clé
    let r = MINUTEN_MERK.get(k);
    if (r === undefined) { r = minutenSeitBasisRoh(basis, tage, minuten); if (MINUTEN_MERK.size >= 50000) MINUTEN_MERK.clear(); MINUTEN_MERK.set(k, r); }
    return r;
  }
  return minutenSeitBasisRoh(basis, tage, minuten);
}
const MINUTEN_MERK = new Map();
function minutenSeitBasisRoh(basis, tage, minuten) {
  const b = revDate(basis);
  const t = Number(tage), m = Number(minuten);
  if (!b || !Number.isFinite(t) || !Number.isFinite(m)) return null;
  if (datesSchalterAn(MINUTEN_BERLIN)) { const bt = berlinTeile(b); const n0 = bt && berlinInstant(bt.jahr, bt.monat, bt.tag); const z = bt && berlinInstant(bt.jahr, bt.monat, bt.tag + t, 0, m); if (n0 && z) return Math.round((z.getTime() - n0.getTime()) / 60000); } if (DATUM_STRENG) return minutenSeitBasisBerlin(b, t, m); const nullpunkt = new Date(b); nullpunkt.setHours(0, 0, 0, 0);   // D3 (datum_streng) : minuit de BERLIN, pas celui de l'appareil   /* audit-1111 lot 2 ⑦ (interrupteur AUS, 1er if) */
  const ziel = new Date(nullpunkt); ziel.setDate(ziel.getDate() + t); ziel.setMinutes(m);
  return Math.round((ziel.getTime() - nullpunkt.getTime()) / 60000);
}
// ============================================================
//  AUD-D19-G1-007/008/009/015 · AUD-D02-G1-002 (04.11.2026) — LE JOUR TEL QU'ON LE LIT.
//  Les cartes du Kompass, la Lage, l'assistant, le Verlauf et la liste des
//  Konditionen montraient le jour machine (« 2026-11-06 ») et, pour une
//  Aufgabe, l'instant UTC brut (« 2026-09-25T00:00:00.000Z »). `anzeigeTag`
//  rend « TT.MM.JJJJ » (jour de BERLIN pour un instant) ; ce qui n'est pas une
//  date passe tel quel (un nom de chantier n'est pas reformaté).
//  `isoTageLesbar` fait de même pour les jours ISO pris DANS un texte.
// ============================================================
const ISO_TAG_RE=/^\d{4}-\d{2}-\d{2}$/,ISO_ZEIT_RE=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
export function anzeigeTag(x){if(x instanceof Date)return isNaN(x)?"":berlinDatum(x);const s=x==null?"":String(x).trim();
  if(ISO_TAG_RE.test(s)){const[j,m,t]=s.split("-");return `${t}.${m}.${j}`;}
  if(ISO_ZEIT_RE.test(s)){const d=revDate(s);return d?berlinDatum(d):s;}
  return s;}
export function isoTageLesbar(text){return String(text==null?"":text).replace(/\b(\d{4})-(\d{2})-(\d{2})(T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?\b/g,(m,j,mo,t,zeit)=>zeit?anzeigeTag(m):`${t}.${mo}.${j}`);}

// ============================================================
//  revue 11.11 (l-f19, D1–D3) — INTERRUPTEUR `datum_streng`, AUS par défaut
//  (notice : RAPPORT-a-l-f19-1111.md § datum_streng). Tranché selon le Wortlaut (PROTOCOLE §5) :
//  une date écrite à l'allemande se lit jour.mois, une date impossible n'est pas
//  une date, et le jour de l'Einsatz est celui de BERLIN (n°252). Mais chacune
//  des trois range des heures et des euros (monthKey, isoWeek, minutes d'une
//  Schicht) : règle de PAIE, donc AUS tant que A n'a pas basculé.
//  AUS = la lecture d'hier, au caractère près.
//  D1 `revDate`/`zuDatum` : « 05.10.2026 » = le 5 octobre (avant : le 10 mai ;
//     jour > 12 → null) ; jour seul = minuit UTC (comme l'ISO) dans `revDate`,
//     minuit local dans `zuDatum` (comme l'ISO) ; avec heure = heure de Berlin.
//  D2 `zuDatum` (monthKey, tagStart, tagEnde) : « 2026-02-30 », « 2026-13-01 » → null.
//  D3 `minutenSeitBasis` : minuit de Berlin, plus celui de l'appareil (hors de
//     Berlin la nuit de bascule comptait 60 min de trop ou de moins).
//  Banc : src/__tests__/l-f19-1111/d1-d3-datum-streng.test.js (AUS et AN)
// ============================================================
var DATUM_STRENG = String((import.meta.env && import.meta.env.VITE_DATUM_STRENG) || "").toLowerCase() === "an";   // var : lu avant cette ligne pendant le chargement → undefined = AUS
export function datumStrengSetzen(an) { DATUM_STRENG = !!an; REV_PUFFER.clear(); MINUTEN_MERK.clear(); }
export const datumStreng = () => !!DATUM_STRENG;
/** Date allemande → Date ; `null` si elle en a la forme mais n'existe pas ;
 *  `undefined` si ce n'est pas une date allemande. `lokal` : minuit de l'appareil
 *  (comme l'ISO dans `zuDatum`) au lieu de minuit UTC (comme l'ISO dans `revDate`). */
function deDatumInstant(x, lokal) {
  const de = DE_DATUM_RE.exec(String(x).trim()); if (!de) return undefined;
  const t = +de[1], m = +de[2], j = de[3].length === 2 ? 2000 + (+de[3]) : +de[3];
  const pruef = new Date(Date.UTC(j, m - 1, t));
  if (pruef.getUTCFullYear() !== j || pruef.getUTCMonth() !== m - 1 || pruef.getUTCDate() !== t) return null;
  if (de[4] === undefined) return lokal ? new Date(j, m - 1, t) : pruef;
  const h = +de[4], mi = +de[5]; if (h > 23 || mi > 59) return null;
  return berlinInstant(j, m, t, h, mi);
}
function minutenSeitBasisBerlin(b, t, m) {
  const tl = berlinTeile(b); if (!tl) return null;
  const null0 = berlinInstant(tl.jahr, tl.monat, tl.tag, 0, 0), ziel = berlinInstant(tl.jahr, tl.monat, tl.tag + t, 0, m);
  if (!null0 || !ziel) return null;
  return Math.round((ziel.getTime() - null0.getTime()) / 60000);
} export const MINUTEN_BERLIN = "lohn:minuten_seit_basis_berlin"; var DATES_SCHALTER = null; export function datesSchalterLeserSetzen(fn) { DATES_SCHALTER = typeof fn === "function" ? fn : null; } export function datesSchalterAn(name) { try { return !!DATES_SCHALTER && DATES_SCHALTER(name) === true; } catch { return false; } }   // audit-1111 lot 2 ⑦ : fiche docs/schalter/lohn-minuten-seit-basis-berlin.md

// ------------------------------------------------------------
//  T-07 (audit transverse 11.11) — COMBIEN DE SEMAINES PORTE UNE ANNÉE, ET
//  CETTE KW EXISTE-T-ELLE ? La règle vivait dans `assistent/faktenraum.js`
//  (S034-5) et `assistent/fachfragen.js` ne pouvait pas la lui demander :
//  faktenraum importe fachfragen, l'inverse referme le cercle et le module
//  casse au chargement. La règle descend donc ici, à côté d'`isoWeek` dont
//  elle n'est qu'une lecture ; faktenraum la redonne sous ses propres noms,
//  ses lecteurs ne changent pas. Écrite EN FIN DE MODULE : aucune ligne de
//  `dates.js` ne se décale.
// ------------------------------------------------------------
/** 52 ou 53 : le numéro ISO du 28 décembre, qui est toujours dans la dernière
 *  semaine de son année. */
export const wochenImJahr=(jahr)=>isoWeek(new Date(jahr,11,28,12));
/** La KW existe-t-elle dans cette année ? Sans année, on ne tranche pas. */
export const kwGibtEs=(kw,jahr)=>!(kw==null||jahr==null)&&kw>=1&&kw<=wochenImJahr(jahr);
// C2-JAHRESWECHSEL (23.12.2026) — der Wochenschlüssel « 28.12-03.01.27 » sortiert sich nicht als Text : « 04.01 » stünde vor « 28.12 ».
/** Vergleicher für `sort` : Wochenschlüssel in Zeitfolge ; ein unlesbarer Schlüssel steht am Ende (untereinander als Text). */
export function nachWoche(a,b){const A=montagVonWeekTag(a),B=montagVonWeekTag(b);return A&&B?A-B:A?-1:B?1:String(a==null?"":a).localeCompare(String(b==null?"":b));}
/** Das Jahr eines Tags « TT.MM. » ohne Jahreszahl : das, das `bezug` (Montag der Woche, « heute ») am nächsten liegt.
 *  In der KW 53/2026 gehört « 02.01. » zu 2027. Kein Kalendertag oder kein Bezug : null. */
export function jahrOhneAngabe(tag,monat,bezug){const b=berlinTag(revDate(bezug));if(!b)return null;const p=(n)=>String(n).padStart(2,"0"),t0=Date.parse(b),j0=Number(b.slice(0,4));
  let best=null,dist=Infinity;for(const j of[j0,j0-1,j0+1]){const s=`${j}-${p(monat)}-${p(tag)}`;if(!istTagesDatum(s))continue;const d=Math.abs(Date.parse(s)-t0);if(d<dist){best=j;dist=d;}}return best;}
