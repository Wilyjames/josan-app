import { clean, slug } from "./format.js";
import { sGet, sSet } from "./storage.js";

// ---------- Geo: Distanz Startpunkt → Baustelle (OpenStreetMap) ----------
export const GEO={};let GEO_LAST=0;
export async function geoPause(){const w=Math.max(0,GEO_LAST+1100-Date.now());
  if(w)await new Promise(r=>setTimeout(r,w));GEO_LAST=Date.now();}
// Adresse « ferroviaire » vague → ne garde que le lieu (ville) pour un géocodage de repli
export function simplifyAddr(s){return clean(s)
  .replace(/\b(Bahnübergang|Hauptbahnhof|Güterbahnhof|Rangierbahnhof|Bahnbetriebswerk|Hafenbahn|Stellwerk|Bahnhof|Haltepunkt|BÜ|Hbf|Gbf|Rbf|Bf|Bw)\b\.?/gi," ")
  .replace(/\bGleis\s*\d+\w*/gi," ").replace(/\bkm\s*[\d.,]+/gi," ")
  .replace(/[·,]+/g," ").replace(/\s{2,}/g," ").trim();}
export async function geocode(q){q=clean(q);if(!q)return null;
  const key="geo:"+slug(q);
  if(GEO[key]!==undefined)return GEO[key];
  const st=await sGet(key,undefined);
  if(st!==undefined&&st!==null){GEO[key]=st;return st;}
  let p=null;
  try{await geoPause();
    const r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&q="+encodeURIComponent(q));
    const j=await r.json();if(j&&j[0])p={lat:+j[0].lat,lon:+j[0].lon};}catch{}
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
  if(!p){try{
    const r=await fetch("https://photon.komoot.io/api/?limit=1&lang=de&q="+encodeURIComponent(q));
    const j=await r.json();const f=j.features&&j.features[0];
    const land=f&&f.properties&&String(f.properties.countrycode||"").toUpperCase();
    if(f&&land==="DE")p={lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0]};}catch{}}
  if(!p){const simp=simplifyAddr(q);
    if(simp&&simp.toLowerCase()!==q.toLowerCase()){try{await geoPause();
      const r=await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=de&q="+encodeURIComponent(simp));
      const j=await r.json();if(j&&j[0])p={lat:+j[0].lat,lon:+j[0].lon};}catch{}}}
  GEO[key]=p;if(p)sSet(key,p);
  return p;}
export function hav(a,b){const R=6371,t=x=>x*Math.PI/180;
  const dA=t(b.lat-a.lat),dO=t(b.lon-a.lon);
  const h=Math.sin(dA/2)**2+Math.cos(t(a.lat))*Math.cos(t(b.lat))*Math.sin(dO/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));}
export async function routeKm(a,b){
  const key=`route:${a.lat.toFixed(4)},${a.lon.toFixed(4)}_${b.lat.toFixed(4)},${b.lon.toFixed(4)}`;
  if(GEO[key]!==undefined)return GEO[key];
  const st=await sGet(key,undefined);
  if(st!==undefined&&st!==null){GEO[key]=st;return st;}
  let km=null;
  try{const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false`);
    const j=await r.json();if(j.routes&&j.routes[0])km=Math.round(j.routes[0].distance/100)/10;}catch{}
  if(km==null)km=Math.round(hav(a,b)*1.3*10)/10;
  GEO[key]=km;sSet(key,km);
  return km;}
export async function distanceKm(start,ziel){
  const A=await geocode(start);if(!A)return null;
  const B=await geocode(ziel);if(!B)return null;
  return routeKm(A,B);}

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

// ---- Vérification d'adresse RÉELLE (Wortlaut 47.3, cahier §7) ----
// « adresses allemandes réelles vérifiées » : l'adresse se contrôle contre
// OpenStreetMap. ✓ geprüft / ⚠ nicht gefunden — JAMAIS un blocage : une
// adresse de chantier peut être plus neuve que la carte, l'humain tranche.
export async function adressePruefen(adresse){
  const q=clean(adresse);
  if(!q)return{status:"leer"};
  const g=await geocode(q);
  return g?{status:"geprueft",lat:g.lat,lon:g.lon}:{status:"unbekannt"};
}
