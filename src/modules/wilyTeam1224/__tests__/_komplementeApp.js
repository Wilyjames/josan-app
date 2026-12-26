// ============================================================
//  24.12.2026 · « FRAG WILY » (team:wily_faden_1224, AUS) — LISTE FERMÉE de ce que ce lot a complété dans src/legacy/App.jsx : paires exactes
//  [aujourd'hui, avant], chacune UNE fois, toutes ou aucune. Les gardes qui figent App.jsx à l'octet le lisent SANS ces compléments (vorParcours,
//  src/__tests__/c2-parcours-1222/_komplemente.js) ; tout autre écart reste rouge. Aucune ligne ajoutée.
//  WELT et TUEREN : le monde et les portes de Wily chez le Mitarbeiter, déplacés mot pour mot — « Heute » les écrivait dans son champ (l.19986–19987) ;
//  ils ont maintenant un nom (l.19778) et servent aussi au chat de Team.
// ============================================================
const WELT = "()=>({mappe:sakraMappeFn?sakraMappeFn(data,name,{jetzt:new Date(),lnState,materialBeiMir:meinMaterial(maMat.inventar,maMat.bewegungen,name),welt:maWelt,materialJeKasten:maMaterialJeKasten,dokumente:maDokumente,person:maPerson}):null,ma:{weeks:data.weeks,stammdaten:data.stammdaten||null,stamm:(data.stammdaten&&data.stammdaten.mitarbeiter)||null,name,maId:(me&&me.id)||null,nurLesen,antraege,ist,anwesen,material:maMaterialJeKasten,frei:(w)=>schichtFreigegeben({tag:w.tag,monday:w.monday,name,waState}),fehlt:(d)=>!!(abs&&isAbsent(abs,name,d))}})";
const TUEREN = "{gehZu:(z)=>{if(!z)return;if(!z.dokument&&!z.tab&&!z.bereich&&!z.modal&&!z.weekTag&&z.block==null)return false;/* P083-W2 : une cible que cette porte ne sait pas ouvrir se dit (false = refus, auftragLauf) */if(z.dokument){setMaDokId(z.dokument);return;}if(z.bereich===\"kraftstoff\"){setTab(\"tank\");return;}if(z.tab)setTab(z.tab);if(z.bereich||z.modal)setAntrOeffne({bereich:z.bereich,modal:z.modal,t:Date.now()});if(z.weekTag){const i=data.weeks.findIndex(w=>w.tag===z.weekTag);if(i>=0)setWi(i);}if(z.block!=null&&z.tag!=null)setSchichtZiel({block:z.block,tag:z.tag,t:Date.now()});},...antragTuer({oeffne:(m)=>setModal(ANTRAG_TUER_ARTEN.includes(m)?m:\"urlaub\"),nurLesen:()=>nurLesen}),maKern:{name,me,nurLesen,data,submit,mutiereAnwesen,verf,setVerf,mutiereStammdaten,setIst,setConf,setMsgs:setMsgsSicht,material:maMat}}";
export const FADEN_APP = Object.freeze([
  [" import { wilyFadenAn } from \"../modules/wilyTeam1224/schalter.js\";   /* 24.12 : « Frag Wily » dans Team (clé team:wily_faden_1224, AUS) */", ""],
  [` const wilyWelt=${WELT},wilyTueren=${TUEREN};${"   /* 24.12 (team:wily_faden_1224) : le monde et les portes de Wily, écrits une fois — le champ de « Heute » et le chat « Frag Wily » de Team lisent les mêmes */"}`, ""],
  ["welt={wilyWelt}/* JOSAN HANDELN 12 : ses ordres (assistent/voll1224/ma.js) */\n        tueren={wilyTueren}/>}", `welt={${WELT}}/* JOSAN HANDELN 12 : ses ordres (assistent/voll1224/ma.js) */\n        tueren={${TUEREN}}/>}`],
  [" wily={{Feld:AssistentFrage,ki:kiUmschreiben,sprache:LANG,maWochen:data.weeks,kontext:{drole:null,person:{name,maId:(maPerson&&maPerson.maId)||\"\"},kontoId:kontoId||null},welt:wilyWelt,tueren:wilyTueren}}", ""],
  ["if(wilyFadenAn()&&!teamAlt()){setAntrOeffne(null);setTeamZiel({wily:true});setTab(\"chat\");return;}", ""],
].map((p) => Object.freeze(p)));
/** 25.12.2026 · le même chat dans le Team du bureau (team:wily_buero_1225, AUS) : deux compléments, à eux seuls une liste. */
export const BUERO_APP = Object.freeze([
  [" import { WilyGast } from \"../modules/wilyTeam1224/buero/WilyGast.jsx\";   /* 25.12 : le même dans le Team du bureau (clé team:wily_buero_1225, AUS) */", ""],
  ["{view===\"showroom\"&&<WilyGast wily={wily}/>}", ""],
].map((p) => Object.freeze(p)));
/** 26.12.2026 · lot 71 (ZWILLING-SMART-2, team:wily_alles_1226, AUS : rien) : Wily dans Team, dans son tiroir et derrière la ville reçoit la liste du jour de l'écran « Wily » ; à défaire en premier. */
export const ALLES_APP = Object.freeze([
  ["import { wilyFadenAn, wilyBueroWelt } from \"../modules/wilyTeam1224/schalter.js\";", "import { wilyFadenAn } from \"../modules/wilyTeam1224/schalter.js\";"],
  ["(<AssistentFrage {...mehr} {...wilyBueroWelt(menueWelt,smartAufschuebe)} ki=", "(<AssistentFrage {...mehr} ki="],
].map((p) => Object.freeze(p)));
const ohne = (t, paare, name) => {
  const n = paare.map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`NON PROUVÉ : src/legacy/App.jsx : compléments « ${name} » trouvés ${n.join(", ")} fois`);
  return paare.reduce((s, [neu, alt]) => s.replace(neu, () => alt), t);
};
/** App.jsx sans ce lot ; un fichier d'avant passe tel quel ; un complément réécrit, manquant ou répété : l'aide lève. */
export const ohneFadenApp = (text) => ohne(ohne(ohne(String(text), ALLES_APP, "Frag Wily, alles"), BUERO_APP, "Frag Wily, Büro"), FADEN_APP, "Frag Wily");
