// S4-VERBUNDEN · 23.12.2026 — LISTE FERMÉE des compléments de « Verbunden » et « Audit-Probe » (josan:zwilling_eins_1223) dans les fichiers
// épinglés par d'autres lots, mot pour mot [après, avant]. Des lignes EXISTANTES complétées, aucune ajoutée. Tous présents, chacun une
// fois → retirés ; aucun → inchangé ; tout autre compte lève ; une ligne changée ailleurs reste dans le texte, la garde tombe.
// Écrit par scripts/smart-verbunden-1223/komplemente.mjs (base 9e00eb3b0ba).
// 24.12, S5 : « Was wäre, wenn … » sous un nombre (WennZahl), mêmes clés, même liste fermée ; prouvé par smart/__tests__/wenn-zahl-1224.
export const VERBUNDEN_HOTE = Object.freeze({
 "src/legacy/App.jsx": [
  [
   "import WennZahl from \"../modules/smart/components/WennZahl.jsx\"; ",
   ""
  ],
  [
   "<WennZahl view=\"cockpit\" zahl=\"Schichten Woche\" woche=\"diese\"/>",
   ""
  ],
  [
   "import VerbundenKnopf from \"../modules/smart/components/VerbundenKnopf.jsx\"; ",
   ""
  ],
  [
   "<VerbundenKnopf objekt={{art:\"artikel\",id:a.id,name:a.name}} welt={{materialVerlauf:planVerlauf}}/>",
   ""
  ],
  [
   "VerbundenEins from \"../modules/smart/components/VerbundenEins.jsx\"; import { verbundenHostSetzen } from \"../modules/smart/verbundenHost.js\"; ",
   ""
  ],
  [
   "import { zwillingEinsAn } from \"../modules/planspielFassung/josan/schalter.js\"; import WarumZahl from \"../modules/smart/components/WarumZahl.jsx\"; import { herkunftUnterkunftFaelle } from \"../lib/smart/herkunftZahlen.js\"; import { auditProbeMenue, auditProbeNav, auditProbeTitel } from \"../modules/smart/auditProbeMenue.js\"; const AuditProbeSchirm=faul(()=>import(\"../modules/smart/components/AuditProbeSchirm.jsx\")); import ",
   ""
  ],
  [
   "const apM=auditProbeMenue(sitzung.menu,sitzung.drole);if(apM!==sitzung.menu){sitzung.menu=apM;if(apM.includes(gewaehlteAnsicht))sitzung.ansicht=gewaehlteAnsicht;}",
   ""
  ],
  [
   "const apN=auditProbeNav(NAV,allow,I.check);if(apN!==NAV)NAV.splice(0,NAV.length,...apN);",
   ""
  ],
  [
   "||auditProbeTitel(view)",
   ""
  ],
  [
   "useEffect(()=>{verbundenHostSetzen({file:menueWelt,dossierAkte,weeks:data.weeks,stammdaten:data.stammdaten,antraege,unterweisungen:props.qualis,drole,allow,view,oeffne:oeffneZiel,dispoProfiles:props.dispoProfiles,ich:props.account?.email||\"\",frage:(text)=>{setAssistentStart({text:String(text||\"\"),t:Date.now()});return go(\"assistent\")!==false;}});});   /* S4-VERBUNDEN 23.12 : la porte du volet « Verbunden », rien n est lu */",
   ""
  ],
  [
   "auditprobe\"&&<AuditProbeSchirm weeks={data.weeks}/>}{view===\"",
   ""
  ],
  [
   "<WarumZahl machen={()=>herkunftUnterkunftFaelle({offen:vorschlaege.length,ueberfaellig:spaet,unklar:unklar.size})} titel=\"Unterkunft-Fälle\"/>",
   ""
  ],
  [
   "zwillingEinsAn()&&<VerbundenEins objekt={{art:\"schicht\",sid:D.sid}} welt={{weeks:data.weeks,stammdaten:data.stammdaten,conf,conf2,lnState,zeitbefunde}} profil={drole} vorGeh={()=>{setZDetail(null);setVbSid(null);}}/>}{D.sid&&vbSid===D.sid&&!zwillingEinsAn()&&",
   ""
  ]
 ],
 "src/modules/projekte/components/AkteAnsicht.jsx": [
  [
   " import VerbundenKnopf from \"../../smart/components/VerbundenKnopf.jsx\"; import { zwillingEinsAn } from \"../../planspielFassung/josan/schalter.js\";   // S4-VERBUNDEN 23.12",
   ""
  ],
  [
   "{zwillingEinsAn() ? <VerbundenKnopf an offenAnfang objekt={{ art: \"baustelle\", name: clean(kasten && kasten.title), key: clean(baustelleKey), anr: clean(((kasten && kasten.anrs) || [])[0]) }} welt={verbundenWelt} profil={clean(drole)} /> : <VerbundenPanel ergebnis={verbunden} />}",
   "<VerbundenPanel ergebnis={verbunden} />"
  ],
  [
   "!zwillingEinsAn() && ",
   ""
  ]
 ],
 "src/modules/lohn/components/LohnBereich.jsx": [
  [
   " const verbundenMonat = useMemo(() => ({ ...verbundenWelt, pruefung }), [verbundenWelt, pruefung]);   // S4-VERBUNDEN 23.12 : ce qui sperre, tel que l'écran le compte",
   ""
  ],
  [
   " welt={verbundenMona",
   " welt={verbundenWel"
  ]
 ],
 "src/modules/smart/components/Lage.jsx": [
  [
   "import WarumZahl from \"./WarumZahl.jsx\"; import { herkunftRadar } from \"../../../lib/smart/herkunftZahlen.js\"; ",
   ""
  ],
  [
   "<WarumZahl machen={() => herkunftRadar(r)} titel=\"Compliance-Radar\" />",
   ""
  ]
 ],
 "src/modules/koordination/components/GfCockpit.jsx": [
  [
   "WennZahl from \"../../smart/components/WennZahl.jsx\"; import ",
   ""
  ],
  [
   "<WennZahl view=\"gfcockpit\" zahl=\"Gewinn\" />",
   ""
  ],
  [
   "WarumZahl from \"../../smart/components/WarumZahl.jsx\"; import { herkunftGewinn } from \"../../../lib/smart/herkunftZahlen.js\"; import ",
   ""
  ],
  [
   "<WarumZahl machen={() => herkunftGewinn(k, { geldStumm, ohneLohn })} titel=\"Gewinn\" druckAuf=\".koo-zahl\" />",
   ""
  ]
 ],
 "src/modules/statistik/components/StatistikBereich.jsx": [
  [
   "import WarumZahl from \"../../smart/components/WarumZahl.jsx\"; import { herkunftRentab } from \"../../../lib/smart/herkunftZahlen.js\"; ",
   ""
  ],
  [
   "<WarumZahl machen={() => herkunftRentab(res.summe, { ohneLohn: lohnUnbekannt })} titel=\"Marge\" druckAuf=\"tfoot td:nth-last-child(2)\" />",
   ""
  ]
 ]
});
/** Les commits du lot qui complètent App.jsx, nommés un par un (garde de ma-optionen) ; l'état final est prouvé à l'octet par la liste ci-dessus. */
export const VERBUNDEN_COMMITS_APP = Object.freeze(["6e4146956dc076541e77b3bf0def3d8ad2a462d5", "30e0ee0041897cf32bdf5d5bd41e517fa9ed1e98", "c73b1c54be47db2cb4a2bc8a0959d905ad591d6e", "f8390eefb9f21c2c94c38162e1a0a85542ef52f6", "134517c654fa9f3d4fb96ce98f9bb155db986578", "f452e6f9bf11801ba8538f2ec3d5d2910a492548", "2986081cec58d70e00add0222d7ee703c95e7aba"]);
export function ohneVerbunden(text, pfad = "src/legacy/App.jsx") {
  const t = String(text), p = String(pfad).replace(/\\/g, "/"), k = Object.keys(VERBUNDEN_HOTE).find((h) => p === h || p.endsWith("/" + h));
  if (!k) return t;
  const n = VERBUNDEN_HOTE[k].map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`${pfad} : complément inconnu de S4-VERBUNDEN (${n.join(", ")})`);
  return VERBUNDEN_HOTE[k].reduce((x, [neu, alt]) => x.replace(neu, () => alt), t);
}
