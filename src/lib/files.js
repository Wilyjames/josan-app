import { DATEI_DATA_URL_MAX, DATEI_DATA_URL_MAX_4MB } from "./dateiGrenze.js";
import { sGet, sSet, sSeriell, sKopf, sGetViele, sDateiMeta } from "./storage.js";
import * as Speicher from "./storage.js";   // F27 : `sGetStand` s'il existe (a/l-storage-1111), sans dépendre de l'ordre des wagons
import { FILEINDEX_KEY, fileindexIds } from "./fileindex.js";
import { leseFehlerFuer } from "./leseFehler.js";   // F27 : la lecture tombée, déjà notée par sGet
import { sha256VonDatenUrl, empreinteBeurteilen } from "./dokument/empreinte.js"; import { schalterAn } from "../data/backendFlag.js"; import { schalterWertGemerkt } from "./schalterKarte.js"; import { dateiAusgeben, ausgabeBlob as dateiAusgabeBlob } from "./dateiAusgabe.js";   // 01c (13.11) : interrupteur arbeitsunfall:unfall_ohne_fileindex (dateiIndexieren)

export function downloadText(fn,text,type="text/plain"){const b=new Blob([text],{type});dateiAusgeben({blob:b,name:fn}).catch(()=>{});}   // MOBIL-B (30.11.2026) : la porte de sortie commune (lib/dateiAusgabe.js) — même Blob, même nom ; au bureau le lien `download` d'hier, synchrone ; au téléphone le partage
// ---------- Dateien (Fotos, AU, Lohnabrechnungen) ----------
export function readDataUrl(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file);});}
// HF-IOS 30.11.2026 (iPhone, Tank- und Material-Fotos) : ① un format que Safari ne décode pas (HEIC sur un iOS ancien) rejetait
// avec un Event — le toast disait « undefined » ; il dit maintenant quoi faire. ② Safari plafonne la mémoire TOTALE des canvas de
// la page : getContext("2d") rend alors null (TypeError « null is not an object ») ou toDataURL rend « data:, » (une photo VIDE
// partait au magasin). Le canvas est libéré après usage (largeur 0), et sans canvas utilisable la photo part telle quelle
// (prepFile contrôle toujours la taille). Banc : src/__tests__/hf-ios/foto-canvas.test.js
export const BILD_UNLESBAR="Foto konnte nicht gelesen werden — bitte als JPG/PNG (Kamera: „Maximale Kompatibilität“) oder als PDF senden";
export async function compressImage(file,max=1600,q=0.82){const url=await readDataUrl(file);
  const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error(BILD_UNLESBAR));i.src=url;});
  const sc=Math.min(1,max/Math.max(img.width,img.height));
  const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.width*sc));c.height=Math.max(1,Math.round(img.height*sc));
  try{const ctx=c.getContext("2d");if(!ctx)return url;
    ctx.drawImage(img,0,0,c.width,c.height);
    const d=c.toDataURL("image/jpeg",q);
    return typeof d==="string"&&d.startsWith("data:image/")&&d.length>"data:image/jpeg;base64,".length?d:url;}
  finally{try{c.width=0;c.height=0;}catch{/* rien à libérer */}}}
export { DATEI_DATA_URL_MAX }; export const DATEI_GROESSE_4MB_SCHALTER="datei:groesse_4mb"; /** HF20 (17.11.2026, propriétaire) : la borne de prepFile — ~4 Mo de fichier sous la clé "an", sinon celle d'hier. docs/schalter/datei-groesse-4mb.md */ export function dateiDataUrlMax(){try{return schalterAn(DATEI_GROESSE_4MB_SCHALTER)===true?DATEI_DATA_URL_MAX_4MB:DATEI_DATA_URL_MAX;}catch{return DATEI_DATA_URL_MAX;}} export function dateiZuGrossText(){return dateiDataUrlMax()===DATEI_DATA_URL_MAX_4MB?"Datei zu groß (max. ~4 MB)":"Datei zu groß (max. ~2,5 MB)";}   // la borne de prepFile (module feuille, 06.11 : partagée avec les Sprachnachrichten)
// l-revue-b (11.11.2026) · P098-2 : `erlaubt` (facultatif) — la liste des types admis (« application/pdf », ou un préfixe « image/ »). Un type hors liste est refusé AVANT toute lecture ; sans `erlaubt`, rien ne change pour les autres appelants.
export const DATEI_TYP_TEXT="Nur PDF oder Foto";
export async function prepFile(file,max=1600,{erlaubt=null,erlaubtText=DATEI_TYP_TEXT}={}){
  if(Array.isArray(erlaubt)){const typ=String((file&&file.type)||"");if(!erlaubt.some((t)=>typeof t==="string"&&t&&(t.endsWith("/")?typ.startsWith(t):typ===t)))throw new Error(erlaubtText);}
  let data=file.type&&file.type.startsWith("image/")?await compressImage(file,max):await readDataUrl(file);
  if(data.length>dateiDataUrlMax())throw new Error(dateiZuGrossText());
  return{name:file.name,type:file.type||"application/octet-stream",data};}
// 30.09.2026 · K0 du concept Datencenter (clause 267, constat C6) — L'EMPREINTE
// NAÎT AVEC LE DÉPÔT. Le SHA-256 des octets est posé dans l'objet fichier au
// moment où il entre au magasin, et il est TOUJOURS recalculé ici : une valeur
// `sha256` apportée par l'appelant n'est pas reprise, parce qu'une empreinte
// qui n'a pas pesé ces octets-là ne prouve rien. Sans WebCrypto, le champ est
// simplement absent (jamais une empreinte de repli déguisée).
export async function saveFile(id,f,{einmal=false,nurIn=null,streng=false}={}){
  if(einmal)return dateiAblegen(id,f,{nurIn,streng}); if(!streng)return saveFile(id,f,{streng:true}).catch(async(e)=>{if(netzOderPanne(e)&&await dateiNachNetzausfallWarten(id,f))return id;throw pannenSatz(e);});   /* MA-TELEFON 23.12 : réseau annoncé mais mort → la pièce attend dans la file, pour TOUS les écrans (LN, chat, Material …) ; `streng` : l'appelant s'en charge et le dit (anhangOderOhneNetz) */  // perf-0311 : rend l'id sous laquelle le contenu est au magasin (voir dateiAblegen)
  if(!id||!f||!f.data)throw new Error("Datei ist leer");
  const roh={...f};delete roh.sha256;
  const sha256=await sha256VonDatenUrl(roh.data);
  if(dateiOhneNetz()){await dateiWartet(id,sha256?{...roh,sha256}:roh);await dateiIndexieren(id);return id;} const depot=await dateiMitDepot(id,sha256?{...roh,sha256}:roh,streng);if(depot)return depot; await sSet("file:"+id,sha256?{...roh,sha256}:roh);   // L-REFUS-7 · ba04-6 : HORS LIGNE, le binaire attend dans la file IndexedDB (même id, rejoué au retour du réseau) — fin du fichier
  // window.storage masque historiquement certaines erreurs réseau. Ne jamais
  // créer ensuite une pièce jointe dont le binaire n'a pas été enregistré.
  const kopf=await sKopf("file:"+id),gespeichert=kopf?(kopf.da?kopf:null):await sGet("file:"+id,null);   // W2 P09 (26.10.2026) : le serveur confirme une valeur NON NULLE sous cette clef (quelques octets) au lieu de rendre le binaire entier (jusqu'à 3,4 Mo) ; sans ce reçu (démo, poste seul, hôte ancien, lecture tombée), relecture entière comme avant
  if(!gespeichert||!(kopf?gespeichert.da:gespeichert.data))throw new Error("Datei konnte nicht gespeichert werden");
  // Index incrémental pour le BACKUP (audit 23.07 : les file:* étaient perdus
  // à la restauration — pas d'API de listage de clés).
  // 03.09.2026, R21 (défauts ① et ②) — CE N'EST PLUS « best-effort ».
  // L'index est la SEULE porte vers les binaires à la restauration
  // (lib/backup.js l.189, modules/demo/global.js l.313) : un dépôt dont la
  // ligne n'est pas écrite est un fichier DÉJÀ PERDU. Il ne s'annonce donc
  // plus « réussi ».
  await dateiIndexieren(id);
  return id;
}
// ------------------------------------------------------------
//  perf-0311 (03.11.2026, audit Prod) — LE MÊME FICHIER N'ENTRE QU'UNE FOIS.
//
//  MESURÉ : `file:` = 40,6 Mo dans app_state, dont 17 doublons = 22 Mo ; un
//  PDF de 3 Mo (« Dokument.pdf ») déposé CINQ fois en cinq minutes, un scan
//  trois fois en onze minutes — chaque fois sous une id neuve, la plupart sans
//  aucune fiche qui les cite (envois répétés du même geste).
//
//  `saveFile(id, f, { einmal: true })` = `dateiAblegen(id, f)` rend l'id SOUS LAQUELLE le contenu est au magasin :
//  ① un dépôt du même contenu (même SHA-256 des octets, même nom, même type)
//    en cours ou fait dans cette session depuis moins de 15 min → son id, sans
//    rien réécrire (le double envoi du même geste) ;
//  ② sinon, parmi les 200 dernières pièces de l'index, une clé de même
//    empreinte que l'utilisateur LIT (app_state_datei_meta, SECURITY INVOKER :
//    la RLS de app_state décide, aucune clé illisible n'en sort) → son id ;
//  ③ sinon `saveFile(id, f)`, comme avant.
//  `nurIn` (doku-mineurs, réserve D-1, 07.11.2026) : la clé dont la valeur doit
//    DÉJÀ désigner l'id reprise (« state:ln ») — le LN ne partage son binaire
//    qu'avec un LN ; la garde de « Speicher freigeben » (ln/speicherFreigabe.js)
//    ne voit que state:ln. ① et ② la respectent ; sans elle, rien ne change.
//  Le partage d'un binaire entre deux fiches est déjà la règle du LN (S67 :
//  « le MÊME REC, même fichier »). `saveFile` ne change pas : un appelant qui
//  ne lit pas l'id rendue garde exactement l'ancien chemin. Rien n'est effacé.
// ------------------------------------------------------------
export const DEPOT_FRIST_MS=15*60*1000, DEPOT_SUCHE_MAX=200;
const depotNachSha=new Map();   // `${sha}|${name}|${type}` → { id, at, lauf }
const depotSchluessel=(sha,f,nurIn)=>sha+"|"+String(f.name||"")+"|"+String(f.type||"")+"|"+String(nurIn||"");
async function vorhandeneMitSha(sha,f,nurIn=null){
  let ids;
  try{ids=fileindexIds(await sGet(FILEINDEX_KEY,[])||[]);}catch{return null;}
  if(!Array.isArray(ids)||!ids.length)return null;
  let keys=ids.slice(-DEPOT_SUCHE_MAX).map((x)=>"file:"+x);
  if(nurIn){   // réserve D-1 : seulement une id que la clé `nurIn` désigne déjà
    let text;try{const w=await sGet(nurIn,null);text=w==null?"":JSON.stringify(w);}catch{return null;}
    keys=keys.filter((k)=>text.includes(JSON.stringify(k.slice(5))));
    if(!keys.length)return null;
  }
  const meta=await sDateiMeta(keys);
  if(!meta)return null;   // hôte sans métadonnées, démo, lecture tombée : pas de recherche, on dépose
  for(let i=keys.length-1;i>=0;i--){const m=meta[keys[i]];
    if(m&&m.sha256===sha&&(m.name??"")===String(f.name||"")&&(m.typ??"")===String(f.type||""))return keys[i].slice(5);}
  return null;
}
export async function dateiAblegen(id,f,{suchen=true,nurIn=null,streng=false}={}){
  if(!id||!f||!f.data)throw new Error("Datei ist leer");
  const sha=await sha256VonDatenUrl(f.data);
  if(!sha)return saveFile(id,f,{streng}).then(()=>id);   // sans empreinte, aucun rapprochement n'est sûr
  const sk=depotSchluessel(sha,f,nurIn),jetzt=Date.now(),alt=depotNachSha.get(sk);
  if(alt&&jetzt-alt.at<DEPOT_FRIST_MS)return alt.lauf;
  const eintrag={id,at:jetzt,lauf:null};
  eintrag.lauf=(async()=>{
    const da=suchen?await ohneLangesWarten(vorhandeneMitSha(sha,f,nurIn)):null;
    if(da){eintrag.id=da;return da;}
    await saveFile(id,f,{streng});return id;
  })();
  depotNachSha.set(sk,eintrag);
  eintrag.lauf.catch(()=>{if(depotNachSha.get(sk)===eintrag)depotNachSha.delete(sk);});   // un dépôt ÉCHOUÉ n'est pas retenu : le suivant retente
  return eintrag.lauf;
}
/** Pour les bancs : oublie les dépôts de la session. */
export function dateiAblageVergessen(){depotNachSha.clear();}
let indexStapel=null; export const UNFALL_OHNE_INDEX_SCHALTER="arbeitsunfall:unfall_ohne_fileindex"; export const UNFALL_PRAEFIX="unfall-"; function unfallOhneIndex(id){if(!String(id).startsWith(UNFALL_PRAEFIX))return false;try{return schalterAn(UNFALL_OHNE_INDEX_SCHALTER);}catch{return false;}}   // W2 P09 : le lot de dépôts qui attend sa passe d'index (dateiIndexieren)  · 01c : le préfixe d'abord — tout autre id ne lit même pas l'interrupteur (AUS = la prod)
// ------------------------------------------------------------
//  03.09.2026, R21 — L'ÉCRITURE DE L'INDEX, SÉRIALISÉE ET PARLANTE.
//
//  ① MESURÉ (banc A5, « cent fichiers d'un coup ») : le lire-modifier-écrire
//    d'ici n'avait NI file NI version. Cent dépôts simultanés lisaient tous le
//    même index vide, puis chacun écrivait le sien : le dernier gagnait, et
//    99 binaires restaient sans ligne — l'invariant du lieu (§IV, « aucun
//    fichier sans ligne ») rompu par un simple import multiple.
//    LA DISCIPLINE DU VOISIN, reprise telle quelle : `sSeriell` (storage.js)
//    est la porte que `seriellesRepository` pose déjà sur chaque magasin —
//    elle sérialise sur la CLÉ et rejoue la mutation entière (lecture
//    comprise) sur collision de version, dix fois. Les cent dépôts passent
//    donc l'un après l'autre sur `state:fileindex`, et à deux écrans le
//    compare-and-swap du serveur fait le reste.
//
//  ② MESURÉ (banc A7, « un index corrompu ») : le `try/catch` muet avalait
//    tout. Après une restauration qui a reposé `state:fileindex` sous une
//    autre forme (un objet au lieu d'une liste), `idx.includes` jetait, le
//    catch se taisait, et le dépôt rendait « réussi ». Un index illisible SE
//    DIT désormais — et on ne le « répare » pas en écrasant : ce que porte un
//    index qu'on ne sait pas lire n'est pas à nous de le jeter.
// ------------------------------------------------------------
export async function dateiIndexieren(id){
  const dateiId=String(id||"");
  if(!dateiId)throw new Error("Datei ist leer");  if(unfallOhneIndex(dateiId))return false;   // FAUTE-ARBEITSUNFALL-01c (13.11, AUS par défaut) : sous AN, une pièce « unfall-… » (santé) n'entre pas dans state:fileindex, lu par les 15 Dispo ; rend false = non indexé EXPRÈS (pas null : dateiIndexNachholen continue). Fiche docs/schalter/arbeitsunfall-unfall-ohne-fileindex.md
  if(!indexStapel){const st={ids:new Set()};indexStapel=st;st.lauf=sSeriell(FILEINDEX_KEY,async()=>{if(indexStapel===st)indexStapel=null;const ids=[...st.ids];for(let versuch=1;;versuch++){   // W2 P09 (26.10.2026) : les dépôts arrivés pendant que la file tenait l'index partagent UNE lecture-écriture (import de cent pièces : 2 passes au lieu de cent) ; chacun reçoit le même verdict
    const roh=await sGet(FILEINDEX_KEY,[]);
    // l-revue-b (11.11.2026) : UNE LECTURE TOMBÉE N'EST PAS UN INDEX VIDE. Hors
    // ligne / 503, `sGet` rend le repli `[]` sans lever ; sur un appareil sans
    // miroir de la clé, l'écriture qui suivait partait sans version et
    // REMPLAÇAIT l'index du serveur par les seuls ids de ce dépôt. On ne
    // réécrit pas ce qu'on n'a pas pu lire : le dépôt se dit non indexé (R21).
    if(leseFehlerFuer(FILEINDEX_KEY)){if(ohneNetzJetzt()){indexNachholenMerken(ids);return null;}   // BA06-T2 (11.11.2026) : HORS LIGNE, la ligne est différée (dateiIndexNachholen, fin du fichier) — le binaire part déjà par la file ; en ligne, la lecture tombée se dit comme avant
      throw new Error("Dateiindex gerade nicht lesbar — Datei nicht indexiert, bitte erneut versuchen: "+ids.join(", "));}
    if(roh!=null&&!Array.isArray(roh))
      throw new Error("Dateiindex unlesbar — Datei nicht indexiert: "+ids.join(", "));
    const idx=Array.isArray(roh)?roh:[];
    // L'index a porté des chaînes ET des objets `{id,name}` selon les époques
    // (cf. fileindex.js) : la comparaison passe par la même lecture, sinon un
    // fichier déjà indexé sous forme d'objet prendrait une SECONDE ligne.
    const da=new Set(fileindexIds(idx)),fehlt=ids.filter((x)=>!da.has(x));if(!fehlt.length)return idx;
    const neu=[...idx,...fehlt];
    // MA-1 24.12.2026 : le serveur ne montre à un Mitarbeiter que ses fichiers DÉJÀ rattachés (LN, Antrag). Rattaché entre la lecture et l'écriture, l'un d'eux
    // manque dans `neu` : « bestehende Einträge werden nicht entfernt », et le téléphone annonçait une saisie perdue. On relit et on ajoute de nouveau.
    try{await sSet(FILEINDEX_KEY,neu,{nurAnhang:true});return neu;}catch(err){if(versuch>=3||!indexRechtRefus(err))throw err;await new Promise((r)=>setTimeout(r,versuch*400));}
  }});}
  indexStapel.ids.add(dateiId);return indexStapel.lauf;}
// ------------------------------------------------------------
//  05.09.2026, S39 (confirmation KONF2) — LA PIÈCE PARTAIT, LE FICHIER
//  RESTAIT.
//
//  MESURÉ AU BANC, avec un VRAI dépôt (`saveFile`) — ce que le banc du matin
//  n'avait pas : il semait `dateiId: "datei-g25-frei"` sans binaire, et son
//  « 0 occurrence » passait donc à vide. `dokumentEndgueltigLoeschen`
//  (Art. 17 DSGVO) efface l'entrée de la Personalakte — le POINTEUR et le
//  `fname`. Le BINAIRE, lui, vit sous `file:<dateiId>` avec son `name` à
//  l'intérieur, et sa ligne dans `state:fileindex` : ni l'un ni l'autre
//  n'étaient touchés. La porte promettait pourtant, dans les six langues,
//  « Die Datei und ihr Name verlassen die Personalakte für immer » — et le
//  scanné médical restait au magasin, indexé, et repartait dans CHAQUE
//  sauvegarde suivante.
//
//  L'en-tête de `fileindex.js` disait déjà où était le trou : l'index « n'a
//  qu'un seul ecrivain (`lib/files.js` `saveFile`) et AUCUN effaceur », et
//  « la reparation d'un ecart appartient a l'ecrivain de l'index ». Le voici.
//
//  L'ORDRE, ET POURQUOI : le binaire d'abord, sa ligne ensuite — comme la
//  cascade (`baustelleCascade.js` l.980-985). Ce qui compte est que le
//  CONTENU disparaisse ; une ligne restée seule se voit
//  (`fileindexZeilenPruefen`) et se répare, un binaire resté seul ne se voit
//  plus du tout. Et un index illisible (non-liste, après restauration) n'est
//  PAS réécrit : on ne jette pas ce qu'on ne sait pas lire — le fait est DIT
//  (`zeile: false`), l'effacement du contenu n'attend pas pour autant.
// ------------------------------------------------------------
export async function dateiEntfernen(id){
  const dateiId=String(id||"");
  if(!dateiId)return{datei:false,zeile:false};
  const kopf=await sKopf("file:"+dateiId),vorher=kopf?null:await sGet("file:"+dateiId,null);   // K1-KLEIN 30.10 : le reçu (quelques octets) au lieu du binaire entier, comme `saveFile` (W2 P09) ; sans reçu, la relecture entière d'avant
  await sSet("file:"+dateiId,null);
  for(const [k,e] of depotNachSha)if(e&&e.id===dateiId)depotNachSha.delete(k);   // l-revue-b (11.11.2026) : un fichier retiré n'est plus « déjà déposé » — sinon le même PDF redéposé dans le quart d'heure recevait l'id du binaire effacé
  const zeile=await sSeriell(FILEINDEX_KEY,async()=>{
    const roh=await sGet(FILEINDEX_KEY,[]);
    if(roh!=null&&!Array.isArray(roh)){
      console.warn("[files] Dateiindex unlesbar — Zeile bleibt:",dateiId);
      return false;
    }
    const idx=Array.isArray(roh)?roh:[];
    // Même lecture que `dateiIndexieren` : l'index porte des chaînes ET des
    // objets `{id,name}` selon les époques, les deux formes s'effacent.
    const bleibt=idx.filter((z)=>fileindexIds([z])[0]!==dateiId);
    if(bleibt.length===idx.length)return false;
    try{await sSet(FILEINDEX_KEY,bleibt);}catch(err){console.warn("[files] Dateiindex-Zeile bleibt (Schreibrecht/Netz):",dateiId,err&&(err.code||err.status),err&&err.message);return false;}   // L-REFUS-2 · P002-5 (11.11) : le serveur n'autorise au Mitarbeiter que l'AJOUT à state:fileindex (forme « anhaengen » de app_state_eigen_schreiben → 42501 « bestehende Einträge werden nicht entfernt ») ; le binaire est déjà parti : la ligne restée seule se voit (fileindexZeilenPruefen) et se répare — l'effacement n'échoue pas pour elle (zeile:false), sinon l'entrée LN restait « hochgeladen ✓ » sur un fichier vide
    return true;
  });
  return{datei:kopf?kopf.da:!!(vorher&&vorher.data),zeile};
}
export async function getFile(id){const w=await dateiAusWarteschlange(id);if(w)return w;return await sGet("file:"+id,null);}   // L-REFUS-7 · ba04-6 : un fichier déposé hors ligne se lit sur l'appareil avant l'envoi
// l-revue-b (11.11.2026) · F27, côté lecteur — UNE LECTURE TOMBÉE N'EST PAS UN
// FICHIER QUI MANQUE. Hors ligne (503, timeout), `sGet` rend son repli `null`
// sans lever : `getFile` ne pouvait pas le savoir, et qui lisait « null »
// concluait « la pièce n'existe pas ». `sGet` note pourtant la lecture tombée
// (`leseFehlerMelden`, effacée à la lecture suivante réussie) : on la relit ici.
// `stand` : « da » · « fehlt » (le serveur a répondu : rien) · « nicht_lesbar ».
// `getFile` garde sa forme pour ses appelants.
export async function getFileStand(id){
  const key="file:"+String(id||"");
  let datei;{const w=await dateiAusWarteschlange(id);if(w)return{datei:w,stand:"da"};}   // lint no-useless-assignment (11.11.2026) : chaque chemin l'affecte avant de le lire · L-REFUS-7 · ba04-6 : la file hors ligne d'abord
  // Quand storage.js offre `sGetStand` (a/l-storage-1111 : la réponse de CETTE
  // lecture, session morte comprise), c'est lui qui fait foi ; d'ici là, le
  // registre des lectures tombées (réseau).
  const lesenMitStand=Speicher["sGet"+"Stand"];   // nom composé : l'export n'existe pas encore sur toutes les branches (pas d'avertissement de build)
  if(typeof lesenMitStand==="function"){
    let r;try{r=await lesenMitStand(key,null);}catch{return{datei:null,stand:"nicht_lesbar"};}
    if(r&&r.wert!=null)return{datei:r.wert,stand:"da"};
    return{datei:null,stand:(r&&r.gefallen)||leseFehlerFuer(key)?"nicht_lesbar":"fehlt"};
  }
  try{datei=await sGet(key,null);}catch{return{datei:null,stand:"nicht_lesbar"};}
  if(datei!=null)return{datei,stand:"da"};
  return{datei:null,stand:leseFehlerFuer(key)?"nicht_lesbar":"fehlt"};
}
// 30.09.2026 · K0 (clause 267) — LE VERDICT D'INTÉGRITÉ D'UN FICHIER, SANS RIEN
// ÉCRIRE. Relit le binaire et compare l'empreinte du dépôt à celle des octets
// d'aujourd'hui (`empreinteBeurteilen`). Un fichier d'avant K0 reçoit une
// empreinte « nachgerechnet », jamais « geprueft » : on ne sait pas ce qu'il
// était au dépôt. Le Nachweis-Paket s'en sert ; aucune migration n'est faite.
export async function dateiEmpreinte(id){
  const dateiId=String(id||"");
  if(!dateiId)return{dateiId:"",sha256:null,gespeichert:null,stand:"datei_fehlt"};
  // Une lecture qui échoue ne dit pas que le fichier manque : on ne sait pas.
  // F27 : `sGet` ne lève pas hors ligne — c'est `getFileStand` qui le sait.
  const{datei,stand}=await getFileStand(dateiId);
  if(stand==="nicht_lesbar")return{dateiId,sha256:null,gespeichert:null,stand:"nicht_lesbar"};
  return{dateiId,...(await empreinteBeurteilen(datei))};
}
export function downloadDataUrl(name,dataUrl){if(dateiAusgabeBlob({dataUrl})){dateiAusgeben({dataUrl,name:name||"datei"}).catch(()=>{});return;}const a=document.createElement("a");a.href=dataUrl;a.download=name||"datei";document.body.appendChild(a);a.click();a.remove();}   // MOBIL-B : la pièce décodée part par la porte commune ; une data-URL illisible garde le lien d'hier

/** Visuel lisible pour les documents de démonstration (remplace les anciens PNG 1×1). */
export function demoPreviewDataUrl(titel="Dokument",untertitel="Vorschau",art="dokument"){
  const icon=art==="foto"?"📷":art==="beleg"?"🧾":"📄";
  const esc=(v)=>String(v).replace(/[&<>"']/g,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0A1523"/><stop offset="1" stop-color="#223852"/></linearGradient></defs>
    <rect width="960" height="600" rx="28" fill="url(#g)"/><rect x="34" y="34" width="892" height="532" rx="22" fill="#fffaf0" stroke="#c29a4b" stroke-width="3"/>
    <text x="480" y="245" text-anchor="middle" font-size="92">${icon}</text>
    <text x="480" y="345" text-anchor="middle" font-family="Arial,sans-serif" font-size="42" font-weight="700" fill="#17263a">${esc(titel)}</text>
    <text x="480" y="402" text-anchor="middle" font-family="Arial,sans-serif" font-size="25" fill="#6f6250">${esc(untertitel)}</text>
    <text x="480" y="505" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="5" fill="#9a7735">JOSAN COCKPIT · DEMO</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}

// ------------------------------------------------------------
//  26.10.2026 · W2 P08 — LES NOMS DES PIÈCES, EN LECTURES GROUPÉES.
//
//  `dossier zusammenstellen` (modules/dokumentation/repository.js) relisait
//  chaque `file:<id>` EN SÉRIE pour n'en garder que `name` : quarante pièces,
//  quarante allers-retours l'un après l'autre. Ici, quelques pièces par
//  aller-retour (`sGetViele`, groupe borné pour tenir la mémoire : un binaire
//  pèse jusqu'à 3,4 Mo), et une lecture groupée qui lève repasse pièce par
//  pièce, comme avant. Une pièce introuvable n'a pas de nom : l'appelant garde
//  son identifiant, l'indication de la pièce manquante reste. Pas de cache de
//  noms : une pièce effacée ailleurs doit se lire manquante.
//  SUITE NOMMÉE (pas cette vague) : les octets voyagent encore. Le catalogue
//  de métadonnées côté serveur (nom/type/taille/empreinte, lu sans octets)
//  vient avec le passage des binaires à Supabase Storage (migration de données).
// ------------------------------------------------------------
export const DATEI_NAMEN_GRUPPE=8;
/** `{ [dateiId]: name }` pour les pièces dont le nom se trouve. `einzeln` : la lecture d'UNE pièce, en repli. */
export async function dateiNamen(ids,einzeln=getFile){
  let offen=[...new Set((Array.isArray(ids)?ids:[]).map((x)=>String(x==null?"":x)).filter(Boolean))];
  const out={};
  // EXT-32 (28.10.2026, audit P08) : d'abord les métadonnées SEULES (app_state_datei_meta), sans les octets ;
  // ce que le serveur n'a pas rendu (refusé, inexistant, hôte sans meta) suit le chemin groupé ci-dessous, comme avant.
  const meta=offen.length?await sDateiMeta(offen.map((id)=>"file:"+id)):null;
  if(meta){for(const id of offen){const m=meta["file:"+id];if(m&&m.name)out[id]=m.name;}offen=offen.filter((id)=>!(id in out));}
  for(let i=0;i<offen.length;i+=DATEI_NAMEN_GRUPPE){
    const teil=offen.slice(i,i+DATEI_NAMEN_GRUPPE);
    let gelesen;
    try{gelesen=await sGetViele(teil.map((id)=>"file:"+id),null);}
    catch{gelesen=null;/* la lecture groupée a levé : pièce par pièce */}
    for(const id of teil){
      let f=gelesen?gelesen["file:"+id]:undefined;
      if(f===undefined){try{f=await einzeln(id);}catch{f=null;}}
      if(f&&f.name)out[id]=f.name;
    }
  }
  return out;
}

// ============================================================
//  30.10.2026 · K1-OFFLINE — Audit 02-H3 (GESAMT Nr. 12) : LA KRANKMELDUNG
//  AVEC PHOTO PART AUSSI DANS LE FUNKLOCH.
//
//  Mesuré par l'audit (App.jsx, dépôt du Mitarbeiter) : `saveFile` passe
//  AVANT la demande ; hors ligne, le binaire ne peut pas attendre (n°416,
//  storage.js) et lève — la demande n'était donc PAS écrite non plus, et le
//  Mitarbeiter malade lisait `err.message` (« TypeError: Failed to fetch »).
//  Sans photo, la même demande serait entrée dans la file.
//
//  La règle, et seulement pour la Krankmeldung : si la pièce jointe tombe
//  parce qu'il n'y a PAS DE RÉSEAU (`istNetzAusfall`), la demande part sans
//  elle (elle attend dans la file comme toute saisie) et l'écran le dit en
//  allemand. Un refus du serveur (taille, droit, session) lève comme avant :
//  rien n'est écrit, le motif est dit. Le binaire n'entre toujours PAS dans
//  la file (n°416 inchangé).
//  Banc : src/lib/__tests__/k1-offline-krank-foto-funkloch.test.js
// ============================================================
import { istNetzAusfall, istServerPanne } from "./netzAusfall.js"; const netzOderPanne=(e)=>istNetzAusfall(e)||istServerPanne(e);   /* J5 (24.12) : serveur en panne (5xx, 429) = rien n'est jugé → la pièce attend comme sans réseau ; avant, elle était perdue et l'écran montrait le texte brut du serveur */
export const KRANK_AU_OHNE_NETZ_TEXT = "Krankmeldung gespeichert — sie wird gesendet, sobald Netz da ist. Das AU-Foto konnte ohne Netz nicht hochgeladen werden: bitte die AU nachreichen.";
export const KRANK_AU_OHNE_NETZ_GLOCKE = " · AU-Foto noch nicht hochgeladen (kein Netz)";
/** La pièce jointe d'une Krankmeldung : `{ gespeichert: true }`, ou
 *  `{ gespeichert: false, ohneNetz: true }` quand le réseau manque. Tout
 *  autre échec lève, comme `saveFile`. */
export async function anhangOderOhneNetz(id,f,{einmal=false,nurIn=null}={}){   // ma-audit-fix-1208 CONFORT 3 : `einmal` (dépôt sans doublon, dateiAblegen) rend l'id sous laquelle le contenu est au magasin ; sans lui, rien ne change
  try{if(einmal)return{gespeichert:true,id:await saveFile(id,f,{einmal:true,nurIn,streng:true})};await saveFile(id,f,{streng:true});return{gespeichert:true};}
  catch(e){if(netzOderPanne(e))return await dateiNachNetzausfallWarten(id,f)?{gespeichert:true,wartet:true,id}:{gespeichert:false,ohneNetz:true};throw e;}   // MA-TELEFON 23.12 : réseau annoncé mais mort (tunnel) → la pièce attend dans la file, comme hors ligne ; avant, elle était abandonnée et « bitte nachreichen »
}
// ============================================================
//  11.11.2026 · P002-5 (parcours 002) — « LN entfernen » LAISSAIT UN NACHWEIS À MOITIÉ EFFACÉ.
//  VU À L'ÉCRAN : un Mitarbeiter retire le LN qu'il vient de déposer. `dateiEntfernen` vide le binaire
//  (file:<id> → null, accepté), puis la ligne de state:fileindex est refusée par le serveur (42501 : « das
//  Mitarbeiterkonto ändert nur eigene Einträge … bestehende Einträge werden nicht entfernt »). L'exception
//  remontait : le geste s'arrêtait, l'entrée restait « hochgeladen ✓ » sur un fichier vide, et le salarié ne
//  pouvait plus redéposer.
//  LA RÈGLE, la même que pour un index illisible (en-tête de `dateiEntfernen`) : ce qui compte est que le
//  CONTENU disparaisse ; une ligne restée seule se voit (`fileindexZeilenPruefen`) et se répare. Un refus de
//  DROIT sur la ligne se DIT (`zeile:false`) et ne jette plus : l'appelant retire son entrée, fichier et
//  entrée partent ENSEMBLE. Toute autre erreur (réseau, collision épuisée) remonte comme avant.
//  L'ORDRE NE CHANGE PAS (le binaire d'abord, décision DSGVO Art. 17 documentée plus haut) : la correction
//  proposée « index d'abord, fichier ensuite » aurait laissé le contenu en place dès que l'index refuse —
//  c'est-à-dire toujours, pour un Mitarbeiter.
//  Banc : src/__tests__/lot-g-1111/p002-5-ln-entfernen.test.js
// ============================================================
function indexRechtRefus(e){
  return !!e&&(String(e.code||"")==="42501"||Number(e.status)===403||/Keine Berechtigung|row-level security/i.test(String(e.message||"")));
}

// ------------------------------------------------------------
//  BA06-T2 (11.11.2026, terrain M1.ba-06) — DÉPÔT HORS LIGNE.
//  Hors ligne, la lecture de l'index tombe toujours : `dateiIndexieren` jetait
//  et `saveFile` échouait APRÈS avoir posé `file:<id>` — tout LN, Beleg ou Foto
//  déposé sans réseau échouait, rien ne repartait à la reconnexion. La garde
//  (ne pas réécrire un index non lu) reste ; hors ligne la ligne est NOTÉE sur
//  l'appareil et écrite à la reconnexion (événement « online ») ou au prochain
//  démarrage en ligne, une seule fois (le Set de dateiIndexieren écarte le doublon).
// ------------------------------------------------------------
const INDEX_NACHHOLEN="dateiindex:nachholen";
function ohneNetzJetzt(){return typeof navigator!=="undefined"&&navigator&&navigator.onLine===false;}
function nachholenLesen(){try{const r=JSON.parse(globalThis.localStorage?.getItem(INDEX_NACHHOLEN)||"[]");return Array.isArray(r)?r.filter((x)=>typeof x==="string"&&x):[];}catch{return[];}}
function indexNachholenMerken(ids){try{globalThis.localStorage?.setItem(INDEX_NACHHOLEN,JSON.stringify([...new Set([...nachholenLesen(),...ids])]));}catch{/* stockage privé : le dépôt reste non indexé, comme avant */}}
let nachholenLauf=null,anmeldeUhr=null;
const kontoBekannt=()=>{try{const s=globalThis.window&&window.storage;return !s||typeof s.kontoId!=="function"||!!s.kontoId();}catch{return false;}};
function nachAnmeldung(){if(!anmeldeUhr)anmeldeUhr=setTimeout(()=>{anmeldeUhr=null;dateiIndexNachholen();},3000);}
/** Écrit les lignes d'index notées hors ligne. Rend la liste restée en attente. */
export function dateiIndexNachholen(){
  if(nachholenLauf)return nachholenLauf;
  const lauf=(async()=>{
    if(nachholenLesen().length&&!kontoBekannt()){nachAnmeldung();return nachholenLesen();}   // MA-3 24.12 (F2) : écran de connexion : écrite sans compte, la ligne se garait pour toujours (« konto_unbekannt »)
    for(const id of nachholenLesen()){
      if(ohneNetzJetzt())break;
      try{const r=await dateiIndexieren(id);if(r===null)break;}catch{break;}
      try{globalThis.localStorage?.setItem(INDEX_NACHHOLEN,JSON.stringify(nachholenLesen().filter((x)=>x!==id)));}catch{/* */}
    }
    return nachholenLesen();
  })();
  nachholenLauf=lauf;
  lauf.finally(()=>{if(nachholenLauf===lauf)nachholenLauf=null;}).catch(()=>{});   // libéré APRÈS l'affectation (une liste vide finit sans attendre)
  return lauf;
}
if(typeof window!=="undefined"&&typeof window.addEventListener==="function"){
  window.addEventListener("online",()=>{dateiIndexNachholen();});
  if(!ohneNetzJetzt()&&nachholenLesen().length)setTimeout(()=>{dateiIndexNachholen();},0);
}

// ============================================================
//  L-REFUS-7 · ba04-6 (11.11.2026, TERRAIN) — UNE PHOTO OU UNE PIÈCE DÉPOSÉE HORS LIGNE.
//  `saveFile` posait `file:<id>` puis demandait le reçu `sKopf` : hors ligne, le binaire n'avait nulle part où
//  attendre (les clés file: sont exclues du miroir local, storage.js SPIEGEL_AUS — quota ~5 Mo) et le reçu
//  manquait → « Datei konnte nicht gespeichert werden ». BA06-T2 avait différé la ligne d'index ; le binaire
//  restait le trou.
//  Ici : en équipe et hors ligne, le binaire entre dans une file IndexedDB (une entrée par id, { wert, am }) ;
//  `saveFile` rend l'id, la ligne d'index suit BA06-T2. `getFile`/`getFileStand` lisent d'abord la file (la
//  photo se voit sur l'appareil). Au retour du réseau (« online », et au démarrage en ligne) : `sSet(file:<id>)`
//  sous la MÊME id, puis le reçu ; l'entrée ne quitte la file qu'après le reçu — aucun doublon, rien de perdu
//  si le réseau retombe. Sans IndexedDB (navigation privée, vieux navigateur) : le refus honnête, en clair.
//  Démo / poste seul : rien ne change. Ajouté en fin de module : les lignes du haut sont citées par numéro.
// ============================================================
export const DATEI_OHNE_NETZ_TEXT = "Kein Netz — die Datei wird nicht gespeichert, bitte mit Netz erneut hochladen.";
let warteLager = null;   // { get, set, del, keys } — IndexedDB native (dateiWarteIdb.js), ou une doublure (bancs)
/** Pour les bancs : une file en mémoire. `null` = retour à IndexedDB. */
export function _dateiWarteschlangeSetzen(lager) { warteLager = lager; }
function dateiOhneNetz() {
  try { return !Speicher.DEMO && typeof Speicher.istTeamModus === "function" && Speicher.istTeamModus() && typeof navigator !== "undefined" && navigator && navigator.onLine === false; }
  catch { return false; }
}
async function lager() {
  if (warteLager) return warteLager;
  if (typeof indexedDB === "undefined" || !indexedDB) return null;
  try {
    const { dateiWarteIdb } = await import("./dateiWarteIdb.js");   // porte native : idb-keyval n'est pas une dépendance déclarée
    const native = dateiWarteIdb(); if (!native) return null;
    warteLager = native;
    return warteLager;
  } catch { return null; }
}
async function dateiWartet(id, wert) {
  const l = await lager();
  if (!l) throw Object.assign(new Error(DATEI_OHNE_NETZ_TEXT), { code: "datei_ohne_netz" });
  const konto = kontoDerDatei(); try { await l.set(String(id), { wert, am: new Date().toISOString(), ...(konto ? { konto } : {}) }); }
  catch { throw Object.assign(new Error(DATEI_OHNE_NETZ_TEXT), { code: "datei_ohne_netz" }); }
}
async function dateiAusWarteschlange(id) {
  if (!id) return null;
  try { const l = await lager(); if (!l) return null; const e = await l.get(String(id)); return e && e.wert ? e.wert : null; }
  catch { return null; }
}
let warteLauf = null;
/** Envoie les binaires en attente. Rend la liste des ids encore en attente. */
export function dateiWarteschlangeNachholen() {
  if (warteLauf) return warteLauf;
  const lauf = (async () => {
    const l = await lager(); if (!l) return []; let fremd = false;
    for (const id of (await l.keys().catch(() => [])) || []) {
      if (dateiOhneNetz()) break;
      const e = unterwegs.has(String(id)) ? { verweigert: true } : await l.get(id).catch(() => null); if (e && e.verweigert === true) continue;   // Z3 26.12 : cet envoi court déjà (dateiMitDepot)
      if (!e || !e.wert) { await l.del(id).catch(() => {}); continue; }
      if (e.konto && e.konto !== kontoDerDatei()) { fremd = fremd || !e.verweigert; continue; } if (e.verweigert) continue;   // MA-3 24.12 : la pièce d'un autre compte (téléphone partagé, ou personne connecté) attend le sien — HOTFIX 07.12.2026 (M2) : refusée définitivement — gardée sur l'appareil, plus renvoyée en boucle
      try {
        await sSet("file:" + id, e.wert);
        const kopf = await sKopf("file:" + id), da = kopf ? kopf.da : !!((await sGet("file:" + id, null)) || {}).data;
        if (!da) continue;   // pas de reçu : on garde, on repassera — HOTFIX 07.12.2026 (M2) : la suivante est tentée quand même
        await l.del(id);
      } catch (err) {
        // HOTFIX 07.12.2026 (M2) : un refus DÉFINITIF (42501 / 403, `istVerweigert`) bloquait toutes les entrées suivantes à
        // jamais. Il marque l'entrée en échec et on passe à la suivante ; une panne réseau arrête le passage, comme avant.
        let definitiv; try { definitiv = Speicher.istVerweigert(err) === true; } catch { definitiv = false; }
        if (!definitiv) { if (istServerPanne(err)) continue; break; }   // J5 : une réponse 5xx sur UNE pièce ne retient pas les suivantes
        await l.set(id, { ...e, verweigert: { code: String((err && (err.code || err.status)) || ""), am: new Date().toISOString() } }).catch(() => {});
      }
    }
    if (fremd) nochmalSpaeter(); return ((await l.keys().catch(() => [])) || []).map(String);
  })();
  warteLauf = lauf;
  lauf.finally(() => { if (warteLauf === lauf) warteLauf = null; }).catch(() => {});
  return lauf;
}
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("online", () => { dateiWarteschlangeNachholen(); });
  if (typeof navigator !== "undefined" && navigator && navigator.onLine !== false && typeof indexedDB !== "undefined") setTimeout(() => { dateiWarteschlangeNachholen(); }, 0);
}

// ============================================================
//  AUDIT A2 (30.11.2026) — LE RÉSEAU QUI TOMBE PENDANT L'ENVOI.
//  `saveFile` ne met le binaire dans la file IndexedDB (ci-dessus) que si l'appareil se SAIT hors ligne au départ
//  (`navigator.onLine === false`). Quand le réseau tombe EN COURS d'envoi (navigateur encore « en ligne »), `saveFile`
//  lève, `anhangOderOhneNetz` rend `ohneNetz`, et la photo du PV ou de la panne était abandonnée.
//  Ici : le même binaire, sous la MÊME id, entre dans la même file ; la ligne d'index suit (ou est notée pour plus
//  tard, BA06-T2) ; l'envoi repart au retour du réseau (« online », démarrage en ligne) comme une photo prise hors ligne.
//  Rend true si la file l'a pris ; false en démo / poste seul / sans IndexedDB (l'appelant garde l'ancien chemin).
//  Ajouté en fin de module : les lignes du haut sont citées par numéro.
// ============================================================
export async function dateiNachNetzausfallWarten(id, f) {
  if (!id || !f || !f.data) return false;
  try { if (Speicher.DEMO || typeof Speicher.istTeamModus !== "function" || !Speicher.istTeamModus()) return false; } catch { return false; }
  const roh = { ...f }; delete roh.sha256;
  const sha256 = await sha256VonDatenUrl(roh.data);
  try { await dateiWartet(id, sha256 ? { ...roh, sha256 } : roh); } catch { return false; }
  if (nichtWarten()) indexNachholenMerken([id]); else try { await dateiIndexieren(id); } catch { indexNachholenMerken([id]); }
  nochmalSpaeter();
  return true;
}
/** MA-TELEFON 23.12 — réseau mort sans que le navigateur le sache : « online » ne viendra jamais. Tant qu'une pièce attend, on repasse toutes les 30 s. */
let spaeterUhr = null;
export function nochmalSpaeter(ms = 30000) {
  if (spaeterUhr) return;
  spaeterUhr = setTimeout(async () => { spaeterUhr = null; await dateiWarteschlangeNachholen().catch(() => {}); if (nichtWarten()) dateiIndexNachholen(); if (await wartendeOhneRefus()) nochmalSpaeter(ms); }, ms);
}
async function wartendeOhneRefus() {
  try { const l = await lager(); if (!l) return false; for (const k of await l.keys()) { const e = await l.get(k); if (e && !e.verweigert) return true; } return false; } catch { return false; }
}
/** J5 (24.12.2026) — serveur en panne et pas de place dans la file de l'appareil : une phrase, jamais le texte brut du serveur (page d'erreur, code). */
export const SERVER_PANNE_TEXT = "Der Server antwortet gerade nicht. Die Datei wurde nicht gespeichert — bitte in ein paar Minuten noch einmal senden.";
function pannenSatz(e) { return istServerPanne(e) && !istNetzAusfall(e) ? Object.assign(new Error(SERVER_PANNE_TEXT), { status: e.status, code: e.code, cause: e }) : e; }
/** MA-3 24.12.2026 — le compte à qui appartient une pièce en attente, lu comme la file des saisies le lit (storage.js). Sans compte connu : null. */
function kontoDerDatei() { try { return typeof Speicher.kontoAktuell === "function" ? Speicher.kontoAktuell() || null : null; } catch { return null; } }
// ============================================================
//  26.12.2026 (Z3) — LA PHOTO EST SUR L'APPAREIL AVANT DE PARTIR (netz:nicht_warten_1226).
//  Lu puis prouvé : dans un tunnel (« en ligne », mais rien ne passe), `saveFile` attendait 30 s la réponse du serveur AVANT de rien garder. Tous les
//  écrans l'attendent avant d'écrire leur message, leur Beleg, leur Meldung : le bouton restait figé, et l'app fermée pendant ce temps, photo ET texte étaient perdus.
//  Sous la clé : le binaire entre d'abord dans la file IndexedDB ci-dessus (même id), puis part. Il est arrivé : il quitte la file. Au bout de DATEI_FRIST_MS, ou dès que la
//  personne quitte l'app, l'écran reprend la main ; l'envoi continue, et la file finit au besoin. Un vrai refus se dit comme avant.
//  Sans place dans la file : le chemin d'avant. Banc : __tests__/datei-nicht-warten-1226.test.js
// ============================================================
const DATEI_FRIST_MS = 5000, unterwegs = new Set();
function nichtWarten() { try { return schalterWertGemerkt("netz:nicht_warten_1226") === "an"; } catch { return false; } }
const teamModus = () => { try { return !Speicher.DEMO && typeof Speicher.istTeamModus === "function" && Speicher.istTeamModus() === true; } catch { return false; } };
/** Une recherche qui n'est qu'un confort (le même contenu est-il déjà là ?) ne retient pas une photo : sans réponse, on dépose. */
async function ohneLangesWarten(lauf) {
  if (!nichtWarten()) return lauf;
  const frist = Speicher.gesteFrist(2500); lauf.catch(() => {});
  try { return await Promise.race([lauf, frist.p.then(() => null)]); } finally { frist.aus(); }
}
const indexVergessen = (id) => { try { globalThis.localStorage?.setItem(INDEX_NACHHOLEN, JSON.stringify(nachholenLesen().filter((x) => x !== String(id)))); } catch { /* */ } };
/** Rend l'id quand la pièce est arrivée, ou gardée et en route ; `null` : le chemin d'avant. `streng` : l'appelant veut savoir qu'elle attend (anhangOderOhneNetz). */
async function dateiMitDepot(rohId, wert, streng) {
  if (!nichtWarten() || !teamModus()) return null;
  const id = String(rohId), l = await lager(); if (!l) return null;
  unterwegs.add(id);
  try { await dateiWartet(id, wert); } catch { unterwegs.delete(id); return null; }
  indexNachholenMerken([id]);
  const lauf = (async () => {
    await sSet("file:" + id, wert);
    const kopf = await sKopf("file:" + id), da = kopf ? kopf.da : !!((await sGet("file:" + id, null)) || {}).data;
    if (!da) throw new Error("Datei konnte nicht gespeichert werden");
    await l.del(id).catch(() => {});
    if (await dateiIndexieren(id) !== null) indexVergessen(id);
  })().finally(() => { unterwegs.delete(id); });
  const frist = Speicher.gesteFrist(DATEI_FRIST_MS, { kurzMs: DATEI_FRIST_MS, stille: false });
  const e = await Promise.race([lauf.then(() => null, (x) => x || new Error("Datei konnte nicht gespeichert werden")), frist.p.then(() => frist)]); frist.aus();
  if (!e) return id;
  if (e !== frist && !netzOderPanne(e)) { await l.del(id).catch(() => {}); indexVergessen(id); throw e; }
  if (e === frist) lauf.catch(() => { nochmalSpaeter(); }); else nochmalSpaeter();   // un refus tardif : la file le reçoit à son tour, le marque et garde la pièce
  if (streng) throw Object.assign(new Error("Failed to fetch"), { status: 408, frist: true });   // « kein Netz » : anhangOderOhneNetz dit « wartet »
  return id;
}
