// ============================================================
//  T40 voie (B) · étape 4 (PROPOSITION M2.t-serveur, 12.11.2026) — LA PROXIMITÉ SYNCHRONE, SEULE.
//  Déplacée MOT POUR MOT de geo.js (qui la réexporte : ses importeurs ne changent pas). geo.js tire le
//  magasin, le journal et le géocodage réseau ; la règle (via unterkunft/logic.js, planungsAssistent.js,
//  einsatzsteuerung/logic.js) n'a besoin que de ceci. Seul import : format.js (pur).
// ============================================================
import { clean } from "./format.js";

// ---- Proximité SYNCHRONE (sans réseau) — pour trier « qui vit près du
// chantier » en temps réel pendant la planification. Heuristique PLZ + Ort :
// même PLZ = nah ; même Leitregion (2 premiers chiffres PLZ) = mittel ; sinon
// fern. Repli sur l'égalité de ville si pas de PLZ des deux côtés. ----
export function plzVon(s){const m=String(s||"").match(/\b(\d{5})\b/);return m?m[1]:"";}
export function ortVon(s){
  const parts=String(s||"").split(",").map(x=>clean(x)).filter(Boolean);
  let c=parts.length?parts[parts.length-1]:clean(s);
  c=c.replace(/\b\d{5}\b/g,"").trim();
  return c.toLowerCase();
}
export function naehe(maAddr,bAddr){
  const p1=plzVon(maAddr),p2=plzVon(bAddr);
  if(p1&&p2){
    if(p1===p2)return{stufe:"nah",grund:"gleiche PLZ"};
    if(p1.slice(0,2)===p2.slice(0,2))return{stufe:"mittel",grund:"nahe Region"};
    return{stufe:"fern",grund:""};
  }
  const o1=ortVon(maAddr),o2=ortVon(bAddr);
  if(o1&&o2&&o1===o2)return{stufe:"nah",grund:"gleicher Ort"};
  return{stufe:null,grund:""};
}
export const NAEHE_BONUS={nah:40,mittel:15,fern:-8};
