// rot-n 11.12 — LE CORRECTIF DU 08.12 POSÉ DANS SpeicherView.jsx APRÈS L'ÉPINGLAGE de speicher-e1.json (bf3d9a1ad9) :
//  · AUDIT-FIX modB B06/B07 (1d17790896) — la semaine ne marque que les LN vraiment effacés (lnWocheFreigeben,
//    import + 3 lignes) ; une mesure qui tombe se dit (catch ajouté).
// Comme _1208-maplan.js : E1 ramène ces endroits, et SEULEMENT eux, à leur forme d'avant, puis juge le reste octet pour
// octet contre la fixture — speicher-e1.json n'est PAS régénérée. Chacun doit se trouver exactement 1 fois.
export const MODB1208_SPEICHER_TEXT = [
  { neu: "import { alleUploadsFreigeben, lnWocheFreigeben } from \"./speicherAlle.js\";",
    alt: "import { alleUploadsFreigeben } from \"./speicherAlle.js\";", anzahl: 1 },
  { neu: "\n    catch(e){toast(tt(\"Nicht gelesen\")+\": \"+klartextBreit((e&&e.message)||String(e)),\"err\");}   /* AUDIT-FIX modB 08.12 (B07) : une lecture qui tombe se dit (avant : rejet muet) */",
    alt: "", anzahl: 1 },
  { neu: "    const ns={};const ts=new Date().toISOString();\n    const {lnFrei,fehler}=await lnWocheFreigeben({garde:lnFreigabeDateien(lnState,list.map(x=>x.k)),list,entfernen:dateiEntfernen});   /* doku-d123 D-1 : un binaire partagé (perf-0311) par un autre LN reste — AUDIT-FIX modB 08.12 (B06) : seul ce qui est VRAIMENT parti est marqué */\n    for(const x of list)if(lnFrei.includes(x.k))ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:ts};",
    alt: "    const ns={};let fehler=null;\n    try{for(const id of lnFreigabeDateien(lnState,list.map(x=>x.k)).entfernen)await dateiEntfernen(id);   /* doku-d123 D-1 : un binaire partagé (perf-0311) par un autre LN reste */\n      for(const x of list)ns[x.k]={...x.rec,fileId:null,freigegeben:true,freiTs:new Date().toISOString()};}catch(e){fehler=e;}", anzahl: 1 },
{ neu: "import { C } from \"../../styles.js\"; import { klartextBreit } from \"../../lib/klartextBreit.js\";   /* M3 11.12 : B07 message brut → texte clair (fehler:klartext_breit), même ligne pour ne pas décaler le fichier */",
    alt: "import { C } from \"../../styles.js\";", anzahl: 1 },   // M3 11.12 : import du texte clair, posé sur la ligne de styles.js
  // Z1 F5b (13.12, clé zwilling:modul_verhalten_1213) : le panneau du Zwilling (AUS : rien rendu) et son import, posés sur
  // deux lignes existantes — ramenés à la forme d'avant, comme les correctifs ci-dessus ; la fixture n'est pas régénérée.
  { neu: " import { SpeicherZwillingPanel } from \"../zwillingRegler/verhalten/GedaechtnisZwilling.jsx\";", alt: "", anzahl: 1 },
  { neu: "<SpeicherZwillingPanel lnState={lnState}/>", alt: "", anzahl: 1 },
  { neu: "    let nicht=0;try{Object.keys(localStorage).forEach(k=>{if(!wirdVomCacheGeleert(k))return;try{localStorage.removeItem(k);}catch{nicht++;}});}catch{nicht=-1;}   /* N4 (13.12, app-B BAS) : un échec se DIT — on ne recharge pas en annonçant « vidé » */\n    if(nicht!==0){toast(nicht>0?`${nicht} ${tt(nicht===1?\"Eintrag konnte nicht gelöscht werden — die Seite wurde nicht neu geladen.\":\"Einträge konnten nicht gelöscht werden — die Seite wurde nicht neu geladen.\")}`:tt(\"Der App-Cache ist nicht zugänglich — nichts gelöscht, die Seite wurde nicht neu geladen.\"),\"err\");return;}location.reload();};",
    alt: "    try{Object.keys(localStorage).forEach(k=>{if(wirdVomCacheGeleert(k))localStorage.removeItem(k);});}catch{}\n    location.reload();};", anzahl: 1 },   // N4 13.12 (audit app-B BAS) : le vidage du cache compte et dit ses échecs, même nombre de lignes
];
