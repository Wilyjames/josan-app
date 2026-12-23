// ============================================================
//  SCHICHT-NORM (C2-ROUGES p10, 22.12.2026) — l'empreinte d'une Schicht et sa normalisation, déplacées MOT POUR MOT de
//  lib/schichtKern.js (où L9b les avait posées le 21.12) : fpEsc, fpTeile, fpAltAnkern, fingerprint, normZeit, normOrt, normFeld,
//  gleicherFingerprint. Une feuille : elle ne dépend que de format.js et funktionen.js. Pourquoi : schichtKern.js importe
//  modules/bestaetigung/versionierung.js (bestaetigungErneutNoetig), qui lisait normFeld dans schichtKern.js — un cycle
//  d'imports (banc src/__tests__/c2-cycles/cycles-scenes-1219.test.js ②). versionierung.js lit désormais ici ;
//  schichtKern.js et lib/woche.js réexportent les mêmes noms : aucune API ne bouge, aucun comportement ne change.
// ============================================================
import { clean } from "./format.js";
import { funktionsSchluessel } from "./funktionen.js";

// F-PLAN-12 · les cinq champs étaient collés par un « | » BRUT. Une Baustelle
// qui en porte un (« Strecke 6340 | km 12 ») décalait tout : la fonction se
// comparait au Treffpunkt, et changer un homme de Sicherungsposten à
// Bahnübergangsposten ne se voyait plus — sa confirmation restait acquise.
// Le séparateur s'échappe donc, lui et la contre-oblique qui l'échappe.
// Une empreinte dont aucun champ ne porte « | » ni « \ » s'écrit EXACTEMENT
// comme avant : tout le parc déjà enregistré reste lisible tel quel.
const fpEsc=(v)=>String(v??"").replace(/\\/g,"\\\\").replace(/\|/g,"\\|");
/** Les champs d'une empreinte, « \| » et « \\ » rendus à leur caractère. */
const fpTeile=(v)=>{const s=String(v??"");const out=[];let cur="";
  for(let i=0;i<s.length;i++){const c=s[i];
    if(c==="\\"&&i+1<s.length){cur+=s[++i];continue;}
    if(c==="|"){out.push(cur);cur="";continue;}
    cur+=c;}
  out.push(cur);return out;};
/** Une empreinte ÉCRITE AVANT l'échappement, dont un champ portait « | », se
 *  relit en ancrant les positions sûres — date et heure par le début, fonction
 *  et Treffpunkt par la fin — et en rendant le reste à la Baustelle. La
 *  confirmation déjà donnée reste ainsi reconnue : on ne redemande pas un mot
 *  à un homme parce que le format a changé sous lui. */
const fpAltAnkern=(t)=>{if(t.length<=5)return t;const r=t.slice(2),f=r.pop(),tp=r.pop();return[t[0],t[1],r.join("|"),tp,f];};
export const fingerprint=(snap)=>snap?[snap.d,snap.u,snap.b,snap.t,snap.f||""].map(fpEsc).join("|"):"";

// ---------- §3.4 : ce qui change VRAIMENT une Schicht ----------
// « Une correction administrative sans impact n'annule pas la confirmation. »
// Les deux moitiés de la phrase comptent autant : redemander une confirmation
// pour un espace en trop dans « 07:00 - 15:00 » apprend au Mitarbeiter à
// cliquer sans lire — et le jour où l'horaire change vraiment, il clique
// sans lire.
/** Une heure se lit pareil écrite « 7:00-15:00 », « 07:00 - 15:00 » ou
 *  « 07.00–15.00 ». Ce n'est pas un changement de Schicht. */
export function normZeit(v){return String(v??"").replace(/\s+/g,"").replace(/[.]/g,":")
  .replace(/[–—]/g,"-").replace(/\b(\d):/g,"0$1:").toLowerCase();}
/** Un lieu ne change pas parce qu'on corrige une majuscule ou un double
 *  espace. Il change quand c'est un AUTRE lieu. */
export function normOrt(v){return clean(v).replace(/\s+/g," ").toLowerCase();}
export function normFeld(feld,wert){
  if(feld==="u")return normZeit(wert);
  if(feld==="f")return funktionsSchluessel(wert);if(feld==="b"||feld==="t")return normOrt(wert);
  return clean(wert).toLowerCase();}
/** Deux empreintes désignent-elles la MÊME Schicht ? La comparaison passe des
 *  deux côtés par la normalisation — les empreintes déjà enregistrées restent
 *  valables, on n'invalide pas tout le parc en déployant.
 *  Les empreintes à QUATRE champs (écrites avant que la fonction n'y entre)
 *  se comparent sans la fonction : ce qui n'a jamais été enregistré ne peut
 *  pas avoir changé. */
// TEMPO 1223 : la même empreinte est comparée des centaines de fois (une par personne et par lecteur) — ses champs normalisés
// d, b, t sont gardés par texte (fonction pure de l'empreinte) ; la fonction (f) dépend du catalogue : normalisée à chaque fois.
const FP_MERK=new Map();
const fpFelder=(v)=>{const k=String(v??"");let r=FP_MERK.get(k);if(r)return r;
  r=fpAltAnkern(fpTeile(k));r[0]=normFeld("d",r[0]);r[2]=normFeld("b",r[2]);r[3]=normFeld("t",r[3]);
  if(FP_MERK.size>=4000)FP_MERK.clear();FP_MERK.set(k,r);return r;};
export function gleicherFingerprint(a,b){ if(a===b)return true;   // C2-TEMPO 1223 : le même texte (le cas courant) — toute comparaison ci-dessous rendrait vrai
  const A=fpFelder(a),B=fpFelder(b);
  const gleich=(i,feld)=>feld==="f"?normFeld(feld,A[i])===normFeld(feld,B[i]):A[i]===B[i];
  if(!(gleich(0,"d")&&gleich(2,"b")&&gleich(3,"t")))return false; // 22.10.2026, ordre de Proprietaire (15 h 12, famille clause 553) : l'Uhrzeit (champ u, index 1) ne périme plus une confirmation — l'empreinte stockée la garde, la comparaison l'ignore.
  if(A.length<5||B.length<5)return true; // fonction inconnue d'un côté
  return gleich(4,"f");}
