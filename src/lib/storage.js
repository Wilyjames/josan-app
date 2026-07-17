// ---------- Storage (Team via window.storage / Lokal) ----------
export const HAS_WS=typeof window!=="undefined"&&!!window.storage;
export const MEM={};
// Mode DÉMO : tout se passe en mémoire — aucune lecture/écriture vers Supabase.
export let DEMO=false;
export function setDemo(v){DEMO=v;}
export async function sGet(key,fb){
  if(DEMO)return MEM[key]!==undefined?MEM[key]:fb;
  if(HAS_WS){try{const r=await window.storage.get(key,true);return r&&r.value!=null?JSON.parse(r.value):fb;}catch{return fb;}}
  try{const v=localStorage.getItem(key);return v!=null?JSON.parse(v):fb;}catch{return MEM[key]??fb;}}
export async function sSet(key,val){MEM[key]=val;
  if(DEMO)return;
  if(HAS_WS){try{await window.storage.set(key,JSON.stringify(val),true);}catch(e){console.error("storage",e);}return;}
  try{localStorage.setItem(key,JSON.stringify(val));}catch{}}
export const MODE=HAS_WS?"team":"lokal";
