// ---------- Storage (Team via window.storage / Lokal) ----------
export const HAS_WS=typeof window!=="undefined"&&!!window.storage;
export const MEM={};
// Mode DÉMO : tout se passe en mémoire — aucune lecture/écriture vers Supabase.
export let DEMO=false;
export function setDemo(v){DEMO=v;}
const withFallback=(value,fb)=>value==null?fb:value;
// P8 OFFLINE : miroir localStorage du DERNIER état lu/écrit (mode team).
// Hors ligne, l'app relit ce miroir au lieu d'afficher du vide. Les binaires
// (file:/foto:) et backups sont exclus (quota localStorage ~5 Mo).
const SPIEGEL_AUS=(k)=>k.startsWith("file:")||k.startsWith("foto:")||k.startsWith("backup:");
const spiegel=(k,json)=>{if(SPIEGEL_AUS(k))return;try{localStorage.setItem("spiegel:"+k,json);}catch{/* quota plein → tant pis */}};
const spiegelLesen=(k,fb)=>{if(SPIEGEL_AUS(k))return fb;
  try{const v=localStorage.getItem("spiegel:"+k);return v!=null?withFallback(JSON.parse(v),fb):fb;}catch{return fb;}};
export async function sGet(key,fb){
  if(DEMO)return withFallback(MEM[key],fb);
  if(HAS_WS){
    try{const r=await window.storage.get(key,true);
      if(r&&r.value!=null){spiegel(key,r.value);return withFallback(JSON.parse(r.value),fb);}
      return fb;
    }catch{ // hors ligne / réseau : dernier état connu
      if(MEM[key]!=null)return MEM[key];
      return spiegelLesen(key,fb);}}
  try{const v=localStorage.getItem(key);return v!=null?withFallback(JSON.parse(v),fb):fb;}catch{return MEM[key]??fb;}}
// ---------- Bus d'écritures LOCALES (24.07) ----------
// Wortlaut : « le datencenter devrait être DYNAMIQUE et SYNCHRONE avec toute
// l'application ». Les écritures d'un AUTRE navigateur arrivent déjà par le
// temps réel (window.storage.subscribe) ; les écritures de CELUI-CI n'étaient
// visibles que si le module concerné pensait à invalider son cache — ce que
// tous ne font pas (p. ex. fahrzeugDokumentAnlegen). sSet étant le point de
// passage UNIQUE de toute écriture, on notifie ici : n'importe quel écran peut
// réagir à n'importe quelle écriture, sans rien câbler dans chaque repository.
const schreibHorcher=new Set();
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
  eigeneSchreibungen.set(key,Date.now());
  if(eigeneSchreibungen.size>200){ // borne mémoire : on purge les plus vieilles
    const grenze=Date.now()-30000;
    for(const [k,t] of eigeneSchreibungen)if(t<grenze)eigeneSchreibungen.delete(k);
  }
  for(const fn of schreibHorcher){
    try{fn(key);}catch(e){console.warn("[storage] Horcher",e);} // un abonné ne bloque jamais l'écriture
  }
}

export async function sSet(key,val){MEM[key]=val;
  if(DEMO){meldeSchreiben(key);return;}
  if(HAS_WS){try{await window.storage.set(key,JSON.stringify(val),true);spiegel(key,JSON.stringify(val));}catch(e){console.error("storage",e);}meldeSchreiben(key);return;}
  try{localStorage.setItem(key,JSON.stringify(val));}catch{}
  meldeSchreiben(key);}
export const MODE=HAS_WS?"team":"lokal";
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
const schlangen=new Map();
export function sSeriell(key,fn){
  const vorher=schlangen.get(key)||Promise.resolve();
  const lauf=vorher.then(fn,fn); // un échec précédent ne bloque jamais la file
  // La file ne retient que l'ACHÈVEMENT, jamais l'erreur : sinon un rejet
  // non capturé remonterait à chaque maillon suivant.
  schlangen.set(key,lauf.then(()=>{},()=>{}));
  return lauf;
}
/** Sérialise les écritures d'un repository sur SA clé. `nurLesen` : méthodes
 *  laissées hors file (lectures pures, très fréquentes). */
export function seriellesRepository(key,repo,{nurLesen=[]}={}){
  const raus={};
  for(const name of Object.keys(repo)){
    const wert=repo[name];
    if(typeof wert!=="function"){raus[name]=wert;continue;}
    if(nurLesen.includes(name)){raus[name]=(...a)=>wert.apply(repo,a);continue;}
    raus[name]=(...a)=>sSeriell(key,()=>wert.apply(repo,a));
  }
  return raus;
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
