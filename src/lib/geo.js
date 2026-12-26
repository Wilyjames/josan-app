import { clean, slug } from "./format.js";
import { sGet, sGetViele, sSet, istKollision, istVerweigert } from "./storage.js";
import { verlaufAkteur } from "./verlauf.js";
import { istProfil } from "./roles.js"; import { netzGesperrt } from "./demoWeltNetz.js"; import { adressenServerAn, kartenFrage } from "./adressenServer1224.js"; import { karteHolen, karteRuht } from "./kartenRuhe1224.js"; import { einmalFragen, schonBeantwortet, alsUnbekanntBekannt, unbekanntMerken, nominatimUrl, zusammen } from "./adresseEinmal1225.js";   // AUDIT 09.11 ⑤ : le harnais DEV ne joint ni nominatim, ni photon, ni OSRM

// 24.09.2026 — L'ÉCRITURE D'UN CACHE NE LÈVE JAMAIS SUR LA PAGE. Mesuré sur
// le staging (Diagnose › Fehler-Journal) : « Kollision: geo:04fe93c3… »,
// unhandledrejection. Deux calculs géocodaient la même adresse ; le second
// trouvait la version déjà posée par le premier, et l'écriture, ni attendue
// ni interceptée, remontait en rejet orphelin : une « erreur » rouge sur le
// tableau de santé pour un cache parfaitement rempli. Pour un cache la
// collision est sans perte (même coordonnée, ou une valeur que le calcul
// suivant refait) ; toute autre erreur se dit en console, jamais en rejet.
//
// 27.10.2026 (Release 3.1, Koordinator) — LE MITARBEITER NE POSE PAS CE CACHE
// AU SERVEUR. routeKm nourrit km et frais de trajet (le Kraftstoff se compense
// avec la paie) : un cache écrit par le MA serait de l'argent. trg_15 le
// refuse (403 mesuré au staging, route:<empreinte>) ; ici la session MA garde
// la valeur en mémoire (GEO, ADRESSE_CACHE) et n'envoie rien.
//
// R3.4 · 27.10.2026 (Koordinator, Prod-3.3-Rundgang : 70 × POST geo:<empreinte>
// sans geste) — UN ESSAI PAR ADRESSE ET PAR PAGE. Le cache se remplit en
// lisant ; refusé ou coupé, il repartait à chaque vue. `GEO_VERSUCHT` est posé
// AVANT l'envoi, que l'écriture réussisse ou non. Le droit suit la base
// (geo:* = « qui lit écrit » pour un profil Dispo, trg_15 refuse le MA) :
// une session dont le profil n'est pas un profil Dispo garde la valeur en
// mémoire ; hors session, la garde se tait (même règle que torWache).
//
// R3.5 · 28.10.2026 (Prod-Rundgang 3.4, Schreibsperre : 45 Wiederholungen) —
// un refus DE DROIT parke la session : plus aucune clé de cache n'est tentée
// (même règle que `istVerweigerung` des Wächter), rechargement compris
// (sessionStorage). Le cache reste en mémoire (GEO). storage.js ne met plus
// ces clés en file (CACHE_WARTET_NICHT) : pas de rejeu, pas de tempête.
export const GEO_VERSUCHT = new Set(); export const GEO_WARTET = new Map();   // R3.5.5 (EXT-25, Prod-Sweep 3.5.4 : POST geo:… à l'ouverture, 6 rôles Dispo) — le cache reste LOCAL (GEO, ADRESSE_CACHE, GEO_WARTET) jusqu'au premier geste réel dans le contenu (`main.main`, pas le menu) ; alors seulement il part, par le même essai unique.
const GEPARKT_KEY = "josan:geo:cache-verweigert";
const geparkt = () => { try { return sessionStorage.getItem(GEPARKT_KEY) === "1"; } catch { return false; } };
function cacheSchreiben(key, wert) {   // R3.5.5 : ouvrir ne fait que METTRE DE CÔTÉ ; `geoCacheGeste` envoie
  const akteur = verlaufAkteur();
  if (akteur && akteur.drole && (akteur.drole === "mitarbeiter" || !istProfil(akteur.drole))) return;
  if (GEO_VERSUCHT.has(key) || geparkt()) return;
  GEO_WARTET.set(key, wert); gesteHorchen(); }
function cacheJetzt(key, wert) { if (GEO_VERSUCHT.has(key) || geparkt()) return; GEO_VERSUCHT.add(key);
  sSet(key, wert).catch((e) => {
    if (istVerweigert(e)) { try { sessionStorage.setItem(GEPARKT_KEY, "1"); } catch { /* sans disque : GEO_VERSUCHT tient la page */ } }
    if (!istKollision(e)) console.warn("[geo] cache", key, e && e.message);
  }); } let gesteHorcht = false; function gesteHorchen() { if (gesteHorcht || typeof document === "undefined" || !document.addEventListener) return; gesteHorcht = true; document.addEventListener("pointerdown", geoCacheGeste, true); document.addEventListener("keydown", geoCacheGeste, true); } export function geoCacheGeste(ev) { const t = ev && ev.target; if (!ev || ev.isTrusted === false || !(t && t.closest && t.closest("main.main"))) return 0; const l = [...GEO_WARTET]; GEO_WARTET.clear(); for (const [k, w] of l) cacheJetzt(k, w); return l.length; }

// ---------- Geo: Distanz Startpunkt → Baustelle (OpenStreetMap) ----------
export const GEO={};let GEO_LAST=0;
export async function geoPause(frage=null){if((frage&&schonBeantwortet(frage))||adressenServerAn()||karteRuht("nominatim"))return;const w=Math.min(1100,Math.max(0,GEO_LAST+1100-Date.now()));
  if(w)await new Promise(r=>setTimeout(r,w));GEO_LAST=Date.now();}
// Adresse « ferroviaire » vague → ne garde que le lieu (ville) pour un géocodage de repli
export function simplifyAddr(s){return clean(s)
  .replace(/\b(Bahnübergang|Hauptbahnhof|Güterbahnhof|Rangierbahnhof|Bahnbetriebswerk|Hafenbahn|Stellwerk|Bahnhof|Haltepunkt|BÜ|Hbf|Gbf|Rbf|Bf|Bw)\b\.?/gi," ")
  .replace(/\bGleis\s*\d+\w*/gi," ").replace(/\bkm\s*[\d.,]+/gi," ")
  .replace(/[·,]+/g," ").replace(/\s{2,}/g," ").trim();}
// ============================================================
//  n°443 (12.09.2026) — LE NOM DE LA CLEF PORTAIT L'ADRESSE PRIVÉE.
//
//  CE QUI ÉTAIT OUVERT, mesuré sur la base de test le 12.09. Le cache de
//  géocodage nommait ses lignes « geo:rheinstr-5-64293-darmstadt » : l'adresse
//  du domicile, en clair, DANS LE NOM DE LA LIGNE. Le cache d'itinéraires
//  faisait pareil avec les coordonnées. Or le verrou de `app_state` ne
//  reconnaît que la paie et le dossier du personnel ; tout le reste tombe dans
//  son « sinon, lisible ». Les quarante-trois adresses des salariés étaient
//  donc lisibles par n'importe quel compte connecté, alors que les MÊMES
//  adresses, dans `state:personalakte`, demandent la permission du personnel.
//  Recoupé nommément : les adresses de `app:stammdaten.mitarbeiter[].adresse`
//  se retrouvaient une à une dans les noms de clefs du cache.
//
//  POURQUOI ON NE FERME PAS SIMPLEMENT LA LECTURE. Le salarié a BESOIN de ce
//  cache : sa demande de carburant estime son trajet (`kraftstoff/km.js`
//  → `schaetzeRoute` → `distanceKm` → ici). Exiger la permission du personnel
//  casserait son écran. Ce n'est donc pas le DROIT qui est mal réglé, c'est le
//  NOM qui en dit trop.
//
//  LE REMÈDE. Le nom devient une empreinte. Le cache garde exactement la même
//  vertu — la même adresse rend la même clef, donc on ne géocode qu'une fois —
//  et ne porte plus rien de lisible. Les coordonnées restent dans la VALEUR,
//  qui ne dit pas à qui elles appartiennent.
//
//  CE QUE CELA NE FAIT PAS. Quelqu'un qui DEVINE déjà une adresse peut
//  calculer son empreinte et vérifier que la ligne existe. C'est infiniment
//  moins qu'une liste : il faut connaître la réponse pour poser la question.
//
//  LES ANCIENNES LIGNES NE SE CORRIGENT PAS TOUTES SEULES : elles portent
//  encore l'adresse dans leur nom et doivent être effacées. C'est un cache, il
//  se remplit de nouveau au premier calcul.
// ============================================================
const EMPREINTEN = new Map();
export async function cacheSchluessel(praefix, roh) {
  const r = String(roh || "");
  const merk = praefix + "\u0000" + r;
  const schon = EMPREINTEN.get(merk);
  // LE PREFIXE ENTRE DANS L'EMPREINTE, et pas seulement devant elle. Premier
  // passage : je ne hachais que la chaine, si bien que « geo: » et « route: »
  // sur la meme entree rendaient la MEME empreinte. Les deux clefs finales
  // differaient quand meme par leur prefixe, donc rien ne se serait ecrase ;
  // mais deux familles qui partagent une empreinte finissent par se croiser le
  // jour ou l'une d'elles change de prefixe. Le banc l'a vu avant moi.
  const gesalzen = praefix + "\u0000" + r;
  if (schon) return schon;
  let h = null;
  try {
    const c = globalThis.crypto;
    if (c && c.subtle && typeof TextEncoder !== "undefined") {
      const buf = await c.subtle.digest("SHA-256", new TextEncoder().encode(gesalzen));
      h = [...new Uint8Array(buf)].slice(0, 16)
        .map((b) => b.toString(16).padStart(2, "0")).join("");
    }
  } catch { h = null; }
  if (!h) {
    // REPLI SANS WEBCRYPTO (contexte non sécurisé, très vieux navigateur).
    // Empreinte non cryptographique : elle ne porte toujours pas l'adresse.
    // Le prix d'une collision ici serait une coordonnée fausse DANS UN CACHE,
    // que le calcul suivant corrige — jamais une donnée métier fausse.
    let a = 0x811c9dc5 >>> 0, c2 = 0x9e3779b1 >>> 0;
    for (let i = 0; i < gesalzen.length; i += 1) { a = (a ^ gesalzen.charCodeAt(i)) >>> 0; a = Math.imul(a, 0x01000193) >>> 0; }
    for (let i = gesalzen.length - 1; i >= 0; i -= 1) { c2 = (c2 ^ gesalzen.charCodeAt(i)) >>> 0; c2 = Math.imul(c2, 0x85ebca6b) >>> 0; }
    h = a.toString(16).padStart(8, "0") + c2.toString(16).padStart(8, "0")
      + gesalzen.length.toString(16).padStart(4, "0");
  }
  const k = praefix + h;
  EMPREINTEN.set(merk, k);
  return k;
}

// ============================================================
//  BUGS-947 · S128-6 (constat du lot L10, 16.10.2026) — « JE N AI PAS TROUVE »
//  ET « ON A REFUSE DE ME REPONDRE » SE DISAIENT DU MEME MOT.
//
//  Les trois `catch{}` de `geocode` avalaient TOUT : un 429 (« trop de
//  requetes, reessaie plus tard »), un 503, un tunnel coupe et une adresse qui
//  n existe pas rendaient le meme `null`. L ecran du carburant
//  (`modules/kraftstoff/components/KraftstoffAnfrage.jsx` l.361) en fait
//  « Adresse nicht gefunden oder unvollstandig » et BLOQUE la demande : un
//  salarie a qui OpenStreetMap n a pas repondu s est fait dire que son adresse
//  etait fausse.
//
//  C EST LA FAMILLE « LA CAUSE DE L INCONNU SE DISTINGUE » : une source
//  ABSENTE, une source qui REFUSE et une source qui repond « rien » disent
//  trois choses. La maison a deja la doctrine (« nicht geprueft » vaut mieux
//  qu un vert qui n a rien mesure ; `null` n est pas `0`).
//
//  CE QUI EST FAIT ICI. Chaque interrogation rend un MOTIF au lieu de rien :
//  `offline`, `netz`, `zu_viele_anfragen`, `server`, `abgelehnt`, ou `null`
//  quand la source a bel et bien repondu. `geocodeMitGrund` rend les deux
//  faits cote a cote ; `geocode` garde EXACTEMENT son contrat
//  (`{lat,lon}` ou `null`), parce que ses appelants calculent des distances et
//  n ont pas a changer. Et un REFUS NE SE MET PAS EN CACHE : seul un point
//  trouve s ecrit, comme avant — mettre un refus en cache ferait d un
//  incident de reseau une adresse definitivement fausse.
//
//  CE QUI RESTE A FAIRE AILLEURS, ET QUI EST SIGNALE A LA COORDINATION : le
//  motif doit arriver A L ECRAN. `adressePruefen` le porte desormais
//  (`grund`), mais `KraftstoffAnfrage.jsx` (l.131, l.359) et
//  `legacy/App.jsx` l.15265 ne lisent que `status` — hors de ce lot.
// ============================================================
/** Le motif d un echec de source, ou `null` quand la source a repondu.
 *
 *  UNE REPONSE QUI NE DIT PAS SON ETAT N A PAS REFUSE. Le code HTTP est lu
 *  quand il existe, puis `ok` ; sans ni l un ni l autre on laisse la LECTURE
 *  du corps trancher, parce qu inventer un refus serait exactement le defaut
 *  qu on repare (F2 : aucune valeur inventee). */
export function geoGrundVonAntwort(r){
  if(!r)return"netz";
  const st=Number(r.status);
  if(Number.isFinite(st)&&st>0){
    if(st===429)return"zu_viele_anfragen";
    if(st>=500)return"server";
    if(st>=400)return"abgelehnt";
    return null;}
  if(typeof r.ok==="boolean")return r.ok?null:"abgelehnt";
  return null;}

/** Hors ligne, et nous le SAVONS : la question ne part meme pas. `undefined`
 *  quand le navigateur ne dit rien — « je ne sais pas » n est pas « en ligne ». */
function geoOffline(){
  const n=globalThis.navigator;
  return n&&typeof n.onLine==="boolean"?n.onLine===false:false;}

/** Une interrogation : le point trouve, ou le motif pour lequel il manque. */
const geoFrage=(url,lesen,art="p:")=>einmalFragen(art+url,()=>geoFragen(url,lesen));   // 25.12.2026 : la même question, une seule demande ; `art` : point (p:) ou adresse (a:), l'URL de Photon est la même
async function geoFragen(url,lesen){
  if(geoOffline()||netzGesperrt())return{punkt:null,grund:"offline"};
  let r;
  try{r=await(adressenServerAn()?kartenFrage(url):karteHolen(url));}catch{return{punkt:null,grund:"netz"};}
  const grund=geoGrundVonAntwort(r);
  if(grund)return{punkt:null,grund};
  try{const j=await r.json();return{punkt:lesen(j)||null,grund:null};}
  catch{return{punkt:null,grund:"antwort_unlesbar"};}}

/** Le geocodage AVEC son motif. `{punkt, grund}` : `grund` vaut `null` quand
 *  les sources ont repondu — alors un `punkt` nul veut dire « aucune ne
 *  connait cette adresse », et c est un fait. */
export async function geocodeMitGrund(q){q=clean(q);if(!q)return{punkt:null,grund:"leer"};
  const key=await cacheSchluessel("geo:",slug(q));
  if(GEO[key]!==undefined)return{punkt:GEO[key],grund:null,beantwortet:true};
  return zusammen(key,()=>geocodeHolen(q,key));}   // 25.12.2026 : deux écrans, la même adresse : une recherche
async function geocodeHolen(q,key){
  const st=await sGet(key,undefined);
  if(st!==undefined&&st!==null){GEO[key]=st;return{punkt:st,grund:null,beantwortet:true};}
  if(alsUnbekanntBekannt(key)){GEO[key]=null;return{punkt:null,grund:null,beantwortet:true};}
  let p,grund=null,beantwortet=false; // AUDIT 10-H1 (delta C) : une source a-t-elle REPONDU (même « rien », même « pas DE ») ? `grund` ne le dit pas
  await geoPause("p:"+nominatimUrl(q));
  { const a=await geoFrage("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&q="+encodeURIComponent(q),
      (j)=>(j&&j[0]?{lat:+j[0].lat,lon:+j[0].lon}:null));
    p=a.punkt;if(a.grund)grund=a.grund;else beantwortet=true;}
  // ============================================================
  //  14.08 · DÉFAUT n°140 — LE REPLI ROUVRAIT LA FRONTIÈRE.
  //
  //  Nominatim est interrogé avec `countrycodes=de` : une adresse étrangère
  //  n'en sort pas. Mais quand il ne trouve rien, le repli Photon partait
  //  SANS AUCUN FILTRE DE PAYS — et Photon, lui, trouve tout.
  //
  //  Mesuré au TEST 37, en direct depuis le navigateur de production :
  //      « 10 Rue de Rivoli, 75004 Paris »   Nominatim: rien · Photon: TROUVÉ (Frankreich)
  //      « Bahnhofstrasse 1, 8001 Zürich »   Nominatim: rien · Photon: TROUVÉ (Schweiz)
  //      « Bahnhofstr. 5, 67346 Speyer »     les deux: TROUVÉ (Deutschland)
  //
  //  Donc `adressePruefen` rendait « geprüft » pour Paris et Zürich, et la
  //  Tank-Anfrage partait. Le Wortlaut demande l'inverse : « seule une adresse
  //  réellement validée EN ALLEMAGNE ouvre la Tank-Anfrage ». Concrètement, un
  //  Ludwigshafen → Strasbourg passait au remboursement.
  //
  //  Première famille du projet : la règle est posée sur la porte principale,
  //  et une porte de secours l'annule. Photon expose `properties.countrycode` —
  //  on s'en sert, plutôt que de faire confiance à l'ordre des résultats.
  // ============================================================
  if(!p){const b=await geoFrage("https://photon.komoot.io/api/?limit=1&lang=de&q="+encodeURIComponent(q),
      (j)=>{const f=j&&j.features&&j.features[0];
        const land=f&&f.properties&&String(f.properties.countrycode||"").toUpperCase();
        // n°140 : la phrase est ecrite TELLE QUELLE, parce qu'un banc la lit —
        // `n140-grenze-bleibt-zu.test.js` ① mesure la frontiere sur le texte.
        let p=null;
        if(f&&land==="DE")p={lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0]};
        return p;});
    p=b.punkt;if(b.grund)grund=b.grund;else beantwortet=true;}
  if(!p){const simp=simplifyAddr(q);
    if(simp&&simp.toLowerCase()!==q.toLowerCase()){await geoPause("p:"+nominatimUrl(simp));
      const c=await geoFrage("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&q="+encodeURIComponent(simp),
        (j)=>(j&&j[0]?{lat:+j[0].lat,lon:+j[0].lon}:null));
      p=c.punkt;if(c.grund)grund=c.grund;else beantwortet=true;}}
  // UN POINT TROUVE EFFACE TOUT MOTIF : une source qui a refuse n a plus rien
  // a dire quand une autre a repondu.
  if(p)grund=null;
  // UN REFUS NE SE MET PAS EN CACHE, ni en memoire : la prochaine fois la
  // source repondra peut-etre. Seul un « les sources ont repondu, aucune ne
  // connait » merite de se souvenir, et c est ce que `GEO[key]=null` dit.
  //
  // 16.10.2026 — CETTE LIGNE ECRIVAIT PUIS OUBLIAIT, ET L OUBLI DEPASSAIT SA
  // CIBLE. Elle etait `GEO[key]=p;` puis `if(grund)delete GEO[key];` : sur un
  // refus elle rangeait `null` et le reprenait aussitot. Inoffensif en
  // apparence — sauf que deux appels pour la MEME adresse peuvent se croiser,
  // l un ayant passe le retour anticipe avant que l autre ne remplisse le
  // cache. Rejeu : appel A trouve le point et le range ; appel B, concurrent,
  // prend un 429, ECRASE le point avec `null` puis supprime la clef. Le point
  // trouve etait PERDU, et la question suivante repartait sur le reseau.
  // On ne touche donc plus au cache du tout quand une source a refuse.
  // (Question du lot L02 : « as-tu ajoute un oubli d etat parce qu un voisin
  // le faisait ? verifie que rien n a ECRIT cet etat juste avant ». Ici
  // c etait la ligne precedente, et c etait moi.)
  if(!grund){GEO[key]=p;if(p)cacheSchreiben(key,p);else unbekanntMerken(key);}
  return{punkt:p,grund,beantwortet};}

/** Le geocodage, contrat inchange : le point, ou `null`. */
export async function geocode(q){return (await geocodeMitGrund(q)).punkt;}

// ============================================================
//  04.11.2026 · AUD-D12-007 — LE CACHE SE LIT D'UN COUP.
//  Mesuré à l'ouverture de Fahrgemeinschaft (staging, 7,0–10,0 s) : chaque
//  adresse en jeu (chantier, domiciles, maisons) partait par SON `sGet` de
//  cache `geo:<empreinte>` — une requête app_state par adresse, à la file,
//  avant même de savoir si le point était connu. `geoCacheVorladen` lit TOUTES
//  les empreintes en un aller-retour (`sGetViele`, la porte de lecture groupée
//  de la maison) et remplit `GEO` : `geocodeMitGrund` répond ensuite depuis la
//  mémoire, sans requête, pour chaque adresse déjà connue. Rend le nombre
//  d'adresses trouvées au cache.
// ============================================================
export async function geoCacheVorladen(adressen){
  const qs=[...new Set((adressen||[]).map((a)=>clean(a)).filter(Boolean))];
  const keys=[];for(const q of qs){const k=await cacheSchluessel("geo:",slug(q));if(GEO[k]===undefined)keys.push(k);}
  if(!keys.length)return 0;
  let werte;try{werte=(await sGetViele(keys,undefined))||{};}catch{return 0;}
  let n=0;for(const k of keys){const v=werte[k];if(v!==undefined&&v!==null){GEO[k]=v;n++;}}
  return n;}

// ============================================================
//  SIM5 · 23.10.2026 — ORDRE DE PROPRIETAIRE (ses mots) : « si on ecrit par exemple
//  darmstadt hbf (le systeme doit connaitre l adresse en cherchant sur le
//  net).. si on ecrit fulda hbf.. le systeme cherche l adresse tout seule..
//  bref le systeme doit etre capable de tirer l adresse de ce qui est ecrit ».
//
//  `geocodeMitGrund` rend un POINT ; ici il faut l ADRESSE POSTALE (rue,
//  numero, code postal, ville) que la personne pourra RELIRE et CONFIRMER.
//  Memes sources, memes regles : Allemagne seule (n°140), un refus ne se met
//  pas en cache (S128-6), la cadence Nominatim est respectee (geoPause), la
//  clef du cache est une empreinte (n°443). Ce helper PROPOSE ; le
//  remplacement du texte tape est un geste de l ecran, jamais le sien.
// ============================================================
export const ADRESSE_QUELLE = Object.freeze({ NOMINATIM: "nominatim", PHOTON: "photon", CACHE: "cache" });
const ADRESSE_CACHE = {}; export const adressenGefunden = () => Object.values(ADRESSE_CACHE).filter(Boolean).map((a) => a.anzeige);   // ce que cette page vient de trouver

/** Ville d une reponse d adresse : la premiere case renseignee, du plus precis au plus large. */
function ortAusAntwort(a){
  return clean(a.city||a.town||a.village||a.municipality||a.hamlet||a.suburb||a.county||"");}

/** Forme la ligne « Rue Numero, PLZ Ville » (ou ce qui existe), precedee du nom
 *  du lieu quand il en a un qui n est pas deja la rue (« Darmstadt Hauptbahnhof »). */
export function adresseFormen({ name="", strasse="", hausnummer="", plz="", ort="" }){
  const rue=clean([clean(strasse),clean(hausnummer)].filter(Boolean).join(" "));
  const ville=clean([clean(plz),clean(ort)].filter(Boolean).join(" "));
  const teile=[rue,ville].filter(Boolean);
  const n=clean(name);
  if(n&&n.toLowerCase()!==rue.toLowerCase()&&n.toLowerCase()!==clean(ort).toLowerCase())teile.unshift(n);
  return teile.join(", ");}

/** Une reponse Nominatim (addressdetails=1) → l adresse, ou `null` hors d Allemagne / vide. */
export function adresseAusNominatim(j){
  const t=Array.isArray(j)?j[0]:null;if(!t)return null;
  const a=t.address||{};
  if(String(a.country_code||"").toLowerCase()!=="de")return null;
  const adr={name:clean(t.name||a.railway||a.public_transport||a.building||""),
    strasse:clean(a.road||a.pedestrian||a.footway||""),hausnummer:clean(a.house_number||""),
    plz:clean(a.postcode||""),ort:ortAusAntwort(a)};
  const anzeige=adresseFormen(adr);
  if(!anzeige)return null;
  const punkt=(Number.isFinite(+t.lat)&&Number.isFinite(+t.lon))?{lat:+t.lat,lon:+t.lon}:null;
  return{...adr,anzeige,punkt};}

/** Une reponse Photon → l adresse, Allemagne seule (n°140 : le repli ne rouvre pas la frontiere). */
export function adresseAusPhoton(j){
  const f=j&&j.features&&j.features[0];if(!f)return null;
  const p=f.properties||{};
  if(String(p.countrycode||"").toUpperCase()!=="DE")return null;
  const adr={name:clean(p.name||""),strasse:clean(p.street||""),hausnummer:clean(p.housenumber||""),
    plz:clean(p.postcode||""),ort:clean(p.city||p.town||p.village||p.county||"")};
  const anzeige=adresseFormen(adr);
  if(!anzeige)return null;
  const c=f.geometry&&f.geometry.coordinates;
  const punkt=(c&&Number.isFinite(+c[1])&&Number.isFinite(+c[0]))?{lat:+c[1],lon:+c[0]}:null;
  return{...adr,anzeige,punkt};}

/** L ADRESSE TIREE DU TEXTE. Rend `{ adresse, punkt, quelle, grund }` :
 *  - `adresse` : { anzeige, name, strasse, hausnummer, plz, ort } ou `null` ;
 *  - `grund` : `leer`, `offline`, `netz`, `zu_viele_anfragen`, `server`,
 *    `abgelehnt`, `antwort_unlesbar`, ou `null` quand les sources ont repondu
 *    (alors une `adresse` nulle veut dire « aucune ne connait ce lieu en
 *    Allemagne », et c est un fait, pas un incident).
 *  Un refus ne se met pas en cache ; une adresse trouvee, si. */
export async function adresseAusText(text){
  const q=clean(text);if(!q)return{adresse:null,punkt:null,quelle:null,grund:"leer"};
  const key=await cacheSchluessel("geoadr:",slug(q));
  if(ADRESSE_CACHE[key]!==undefined){const a=ADRESSE_CACHE[key];
    return{adresse:a,punkt:a?a.punkt:null,quelle:a?ADRESSE_QUELLE.CACHE:null,grund:null};}
  return zusammen(key,()=>adresseHolen(q,key));}
async function adresseHolen(q,key){
  const st=await sGet(key,undefined);
  if(st!==undefined&&st!==null&&typeof st==="object"&&st.anzeige){ADRESSE_CACHE[key]=st;
    return{adresse:st,punkt:st.punkt||null,quelle:ADRESSE_QUELLE.CACHE,grund:null};}
  if(alsUnbekanntBekannt(key)){ADRESSE_CACHE[key]=null;return{adresse:null,punkt:null,quelle:null,grund:null};}
  let adresse=null,quelle=null,grund=null; const nomi="https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&countrycodes=de&q="+encodeURIComponent(q);
  await geoPause("a:"+nomi);
  { const a=await geoFrage(nomi,adresseAusNominatim,"a:");
    if(a.punkt){adresse=a.punkt;quelle=ADRESSE_QUELLE.NOMINATIM;}if(a.grund)grund=a.grund;}
  if(!adresse){const b=await geoFrage("https://photon.komoot.io/api/?limit=1&lang=de&q="+encodeURIComponent(q),adresseAusPhoton,"a:");
    if(b.punkt){adresse=b.punkt;quelle=ADRESSE_QUELLE.PHOTON;}if(b.grund)grund=b.grund;}
  if(adresse)grund=null;
  if(!grund){ADRESSE_CACHE[key]=adresse;if(adresse)cacheSchreiben(key,adresse);else unbekanntMerken(key);}
  return{adresse,punkt:adresse?adresse.punkt:null,quelle,grund};}
// r363.8 · 01.11. (Inhaber, Zusatz ~02:10 Paris : « Le trèffpunkt peut être un
// lien map ou un point cardinal … trouver … l'adresse correspondante ») — DIE
// ADRESSE ZU EINEM PUNKT (Rueckwaerts-Geocoding). Dieselben Quellen und Regeln
// wie `adresseAusText` : Nominatim, dann Photon, Deutschland allein (n°140),
// Cadence (geoPause), Empreinte als Clef (n°443), ein Refus nie im Cache.
export async function adresseAusPunkt(p){
  const lat=p&&+p.lat,lon=p&&+p.lon;
  if(!Number.isFinite(lat)||!Number.isFinite(lon))return{adresse:null,punkt:null,quelle:null,grund:"leer"};
  const key=await cacheSchluessel("geoadr:",`punkt:${lat.toFixed(5)},${lon.toFixed(5)}`);
  if(ADRESSE_CACHE[key]!==undefined){const a=ADRESSE_CACHE[key];
    return{adresse:a,punkt:a?a.punkt:null,quelle:a?ADRESSE_QUELLE.CACHE:null,grund:null};}
  const st=await sGet(key,undefined);
  if(st!==undefined&&st!==null&&typeof st==="object"&&st.anzeige){ADRESSE_CACHE[key]=st;
    return{adresse:st,punkt:st.punkt||null,quelle:ADRESSE_QUELLE.CACHE,grund:null};}
  let adresse=null,quelle=null,grund=null;
  const nomi=`https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&zoom=18&lat=${lat}&lon=${lon}`; await geoPause("a:"+nomi);
  { const a=await geoFrage(nomi,
      (j)=>adresseAusNominatim(j&&!Array.isArray(j)?[j]:j),"a:");
    if(a.punkt){adresse=a.punkt;quelle=ADRESSE_QUELLE.NOMINATIM;}if(a.grund)grund=a.grund;}
  if(!adresse){const b=await geoFrage(`https://photon.komoot.io/reverse?lang=de&lat=${lat}&lon=${lon}`,adresseAusPhoton,"a:");
    if(b.punkt){adresse=b.punkt;quelle=ADRESSE_QUELLE.PHOTON;}if(b.grund)grund=b.grund;}
  if(adresse)grund=null;
  if(!grund){ADRESSE_CACHE[key]=adresse;if(adresse)cacheSchreiben(key,adresse);}
  return{adresse,punkt:adresse?adresse.punkt||{lat,lon}:null,quelle,grund};}
export function hav(a,b){const R=6371,t=x=>x*Math.PI/180;
  const dA=t(b.lat-a.lat),dO=t(b.lon-a.lon);
  const h=Math.sin(dA/2)**2+Math.cos(t(a.lat))*Math.cos(t(b.lat))*Math.sin(dO/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));}
export async function routeKm(a,b){
  // n°443 : les coordonnées d'un domicile en disent autant que son adresse —
  // un géocodage inverse les rend l'une à l'autre. Même empreinte, même raison.
  const key=await cacheSchluessel("route:",
    `${a.lat.toFixed(4)},${a.lon.toFixed(4)}_${b.lat.toFixed(4)},${b.lon.toFixed(4)}`);
  if(GEO[key]!==undefined)return GEO[key];
  const st=await sGet(key,undefined);
  if(st!==undefined&&st!==null){GEO[key]=st;return st;}
  if(netzGesperrt())return Math.round(hav(a,b)*1.3*10)/10; let km=null;
  try{const w=`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false`,r=await geoFrage(w,(j)=>(j.routes&&j.routes[0]?{km:Math.round(j.routes[0].distance/100)/10}:null),"r:");
    if(r.punkt)km=r.punkt.km;}catch{}
  if(km==null||!Number.isFinite(km))return Math.round(hav(a,b)*1.3*10)/10;   // l-f12 (11.11) : l'ESTIMATION se rend mais ne se garde pas (ni mémoire, ni magasin) — « un refus ne se met pas en cache » (S128-6) : la source, revenue, est de nouveau interrogée
  GEO[key]=km;cacheSchreiben(key,km);
  return km;}
export async function distanceKm(start,ziel){
  const A=await geocode(start);if(!A)return null;
  const B=await geocode(ziel);if(!B)return null;
  return routeKm(A,B);}

// ---- Proximité SYNCHRONE (sans réseau) : DÉPLACÉE mot pour mot dans geoNaehe.js (T40 voie B :
// la règle l'importe sans tirer le magasin ni le réseau). Réexportée ici : les importeurs de geo.js
// ne changent pas. ----
export { plzVon, ortVon, naehe, NAEHE_BONUS } from "./geoNaehe.js";
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//

// ---- Vérification d'adresse RÉELLE (Wortlaut 47.3, cahier §7) ----
// « adresses allemandes réelles vérifiées » : l'adresse se contrôle contre
// OpenStreetMap. ✓ geprüft / ⚠ nicht gefunden — JAMAIS un blocage : une
// adresse de chantier peut être plus neuve que la carte, l'humain tranche.
export async function adressePruefen(adresse){
  const q=clean(adresse);
  if(!q)return{status:"leer",grund:null,geprueft:false};
  const { punkt, grund, beantwortet }=await geocodeMitGrund(q);
  if(punkt)return{status:"geprueft",lat:punkt.lat,lon:punkt.lon,grund:null,geprueft:true};
  // S128-6 — LE MOTIF VOYAGE. `status` ne change PAS de vocabulaire : les
  // trois ecrans qui le lisent (KraftstoffAnfrage l.131 et l.359,
  // legacy/App.jsx l.15265) ne connaissent que « leer », « geprueft » et
  // « unbekannt », et leur inventer une quatrieme valeur ferait disparaitre
  // leur message au lieu de l'ameliorer — ils vivent hors de ce lot.
  // `grund` dit donc la difference a cote : `null` = « les sources ont
  // repondu, aucune ne connait cette adresse » (un fait) ; sinon le motif du
  // refus, et `geprueft: false` dit que rien n'a ete mesure.
  return{status:"unbekannt",grund:grund||null,geprueft:false,beantwortet:!!beantwortet}; // 10-H1 delta : `beantwortet` = une source a dit « pas en Allemagne »
}
// AUDIT 10-H1 (30.10.2026) — LA REGLE DE REPLI, UNE SEULE. Bloquer seulement
// ce qui est SU : une adresse vide, ou une adresse que les sources ont
// declaree inconnue (`grund === null`, ou une source a REPONDU : delta C, n°140 — Nominatim muet et Photon
// « FR » ne rouvre pas la frontière). Seul le silence de TOUTES les sources continue comme hors ligne.
export const adresseBlockiert=(r)=>!r||r.status==="leer"||(r.status!=="geprueft"&&(!r.grund||!!r.beantwortet));

// ============================================================
//  15.11.2026 · HOTFIX LENTEUR (Kraftstoff › Verbrauch / Bericht) — LES
//  DISTANCES D'UNE LISTE DE TRAJETS SE PRÉPARENT EN DEUX LECTURES GROUPÉES.
//  `distanceKm(von, nach)` lit, à la file : le cache de l'adresse de départ,
//  celui de l'arrivée, puis celui de la route — trois allers-retours par
//  trajet, N trajets = 3 N allers-retours l'un derrière l'autre.
//  `distanzenVorladen(paare)` lit d'abord TOUTES les adresses en une fois
//  (`geoCacheVorladen`), puis TOUTES les routes dont les deux bouts sont
//  connus en une fois : `distanceKm` répond ensuite depuis la mémoire.
//  Rien d'autre ne change : ce qui manque au cache suit le chemin d'avant
//  (lecture, puis sources externes), et un échec ici se tait.
//  Rend le nombre de routes trouvées au cache.
// ============================================================
export async function distanzenVorladen(paare){
  const liste=(paare||[]).filter((p)=>Array.isArray(p)&&clean(p[0])&&clean(p[1]));
  if(!liste.length)return 0;
  try{await geoCacheVorladen(liste.flat());}catch{/* le chemin d'avant */}
  const keys=[];
  for(const [von,nach] of liste){
    const a=GEO[await cacheSchluessel("geo:",slug(clean(von)))],b=GEO[await cacheSchluessel("geo:",slug(clean(nach)))];
    if(!a||!b||typeof a.lat!=="number"||typeof a.lon!=="number"||typeof b.lat!=="number"||typeof b.lon!=="number")continue;
    const k=await cacheSchluessel("route:",`${a.lat.toFixed(4)},${a.lon.toFixed(4)}_${b.lat.toFixed(4)},${b.lon.toFixed(4)}`);
    if(GEO[k]===undefined&&!keys.includes(k))keys.push(k);}
  if(!keys.length)return 0;
  let werte;try{werte=(await sGetViele(keys,undefined))||{};}catch{return 0;}
  let n=0;for(const k of keys){const v=werte[k];if(v!==undefined&&v!==null){GEO[k]=v;n++;}}
  return n;}
