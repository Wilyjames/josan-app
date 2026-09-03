import { activeLocale, tt } from "../i18n.js";

export const DAYS=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"];
export const DAYS_S=["Mo","Di","Mi","Do","Fr","Sa","So"];
export const MONATE=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
export function isoWeek(d){const t=new Date(d);t.setHours(0,0,0,0);t.setDate(t.getDate()+3-((t.getDay()+6)%7));const w1=new Date(t.getFullYear(),0,4);return 1+Math.round(((t-w1)/86400000-3+((w1.getDay()+6)%7))/7);}
export function excelDate(n){return new Date(Math.round((n-25569)*86400*1000));}
const dateTagLabel=(d)=>d instanceof Date&&!isNaN(d)?`${String(d.getDate()).padStart(2,"0")}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getFullYear()).slice(2)}`:"";
export function dateLabel(d){return d instanceof Date&&!isNaN(d)?d.toLocaleDateString(activeLocale(),{day:"2-digit",month:"2-digit",year:"2-digit"}):"";}
// 03.09 (banc zeit-datumsautoritaet ②) — `instanceof Date` est vrai pour une Date
// INVALIDE : `NaN` traversait les gabarits et `padStart`, et `isoDay` rendait la
// CLÉ « NaN-NaN-NaN ». Ce n'est pas un formateur d'écran, c'est ce qui DATE ce que
// la maison écrit (planung.js l.155, App.jsx l.6220) : même contrat que sa jumelle
// `dateLabel` — une date illisible ne fait pas un jour.
export function isoDay(d){return d instanceof Date&&!isNaN(d)?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`:"";}
// 03.09 (banc zeit-datumsautoritaet ⑥) — `mon.getTime()` sans garde levait un
// TypeError sur le `monday` que la maison stocke elle-même en CHAÎNE ISO
// (`monday: …toISOString()`, cf. woche.test.js). `weekLabel`, sa voisine immédiate,
// passait déjà par `revDate` : un seul champ ne peut pas avoir deux contrats.
export function weekTagFor(mon){const m=revDate(mon);if(!m)return"";const e=new Date(m.getTime()+6*86400000);return `${dateTagLabel(m).slice(0,5)}-${dateTagLabel(e)}`;}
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
export function weekLabel(w){const m=revDate(w.monday),e=m?new Date(m.getTime()+6*86400000):null;
  const range=m&&e?`${m.toLocaleDateString(activeLocale(),{day:"2-digit",month:"2-digit"}).replace(/\.$/,"")}-${e.toLocaleDateString(activeLocale(),{day:"2-digit",month:"2-digit",year:"2-digit"})}`:w.tag;
  return `${tt("KW")} ${m?String(isoWeek(m)).padStart(2,"0"):"?"} · ${range}`;}
// 03.09 (banc zeit-datumsautoritaet ③) — `tag` n'était ni validé ni converti :
// `d.getDate()+"3"` ne s'additionne pas, il CONCATÈNE (10+"3" → "103"), et
// `setDate("103")` portait la Schicht du jeudi 13.08 au samedi 21.11 — trois mois
// plus loin, sans une exception. L'entrée est celle de la maison : les index de
// jour circulent en chaîne (clés `${tag}_${nom}` de format.js, `<select>` de jour),
// et App.jsx l.6414 posait un `+` de rattrapage CHEZ L'APPELANT (leçon 21 : quand
// l'appelant doit compenser, la faute n'est pas chez lui). Un tag illisible
// (undefined, "lundi") ne fabrique plus une Date invalide qui franchit `if(e.date)`.
export function dayDate(mon,tag){const m=revDate(mon);if(!m)return null;const t=Number(tag);if(!Number.isFinite(t))return null;const d=new Date(m);d.setDate(d.getDate()+t);return d;}
// 03.09 (banc zeit-datumsautoritaet ①) — la branche CHAÎNE testait `isNaN`, la
// branche DATE ne testait RIEN : elle rendait l'objet tel quel. Le contrat que tous
// ses appelants annoncent — « une Date valide ou null » — n'était donc tenu qu'à
// moitié, et la moitié qui cédait alimentait `dayDate`, `weekLabel`, `tageBis` (NaN
// au lieu de null), `berlinDatum` et `berlinZeit`.
export function revDate(x){if(x instanceof Date)return isNaN(x)?null:x;if(typeof x==="string"){const d=new Date(x);return isNaN(d)?null:d;}return null;}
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

/** Le jour courant, heure LOCALE, en `AAAA-MM-JJ`. */
export const heuteIso=()=>isoDay(new Date());

/** Le mois courant, heure LOCALE, en `AAAA-MM`. */
export const heuteMonat=()=>monthKey(new Date());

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
  const iso=s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(iso)return new Date(+iso[1],+iso[2]-1,+iso[3]);   // jour LOCAL, pas UTC
  const d=new Date(s);return isNaN(d)?null:d;};

/** Premier instant du jour, heure locale. */
export function tagStart(x){const d=zuDatum(x);if(!d)return null;
  const r=new Date(d);r.setHours(0,0,0,0);return r;}

/** Dernier instant du jour, heure locale. */
export function tagEnde(x){const d=zuDatum(x);if(!d)return null;
  const r=new Date(d);r.setHours(23,59,59,999);return r;}
// ------------------------------------------------------------
//  Test final 09.08 · DISTANCE EN JOURS ≠ DURÉE RESTANTE.
//
//  Mesuré sur l'écran de Daniel Hebinger : la carte « nächste Schicht »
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
export function berlinDatum(iso){const d=revDate(iso);
  return d?d.toLocaleDateString("de-DE",{timeZone:BERLIN_TZ,day:"2-digit",month:"2-digit",year:"numeric"}):"—";}
export function berlinZeit(iso){const d=revDate(iso);
  return d?d.toLocaleString("de-DE",{timeZone:BERLIN_TZ,day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"—";}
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
  return new Date(Number(m[1]),mo-1,1).toLocaleDateString(activeLocale(),{month:"long",year:"numeric"});};
export function quartalLabel(data){if(!data?.weeks?.length)return"";
  const set=new Set();
  data.weeks.forEach(w=>{const m=revDate(w.monday);if(!m)return;
    set.add(m.getMonth()+"|"+m.getFullYear());
    const e=new Date(m);e.setDate(e.getDate()+6);set.add(e.getMonth()+"|"+e.getFullYear());});
  const arr=[...set].map(s=>s.split("|").map(Number)).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  if(!arr.length)return"";const f=arr[0],l=arr[arr.length-1];
  const ml=(m,y)=>new Date(y,m,1).toLocaleDateString(activeLocale(),{month:"short"}).replace(/\.$/,"");
  return (f[0]===l[0]&&f[1]===l[1])?`${ml(f[0],f[1])} ${f[1]}`:`${ml(f[0],f[1])}–${ml(l[0],l[1])} ${l[1]}`;}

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
