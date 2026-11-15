// ============================================================
//  LES DONNÉES DE LA DÉMO — sorties de App.jsx (25.07).
//
//  La démo est la seule chose que voit un visiteur avant de travailler pour
//  de bon. Tant qu'elle vivait enfermée dans le composant, aucun test ne
//  pouvait dire si elle était COHÉRENTE : ses trous ne se voyaient qu'à
//  l'écran, un profil et un onglet à la fois. Importer App.jsx dans un test
//  était impossible (il tire supabase.js, donc `window`) — d'où ce fichier,
//  qui ne contient QUE des données et se charge partout.
//
//  Rien n'a changé du contenu : mêmes semaines, mêmes personnes, mêmes
//  chantiers. Seul l'emplacement a bougé.
// ============================================================
import { emptyBlock } from "./woche.js";
import { kommWelt } from "./demo/kommWelt.js";   // 08.11 KOMM-DESIGN-2 : le monde « komm » (DEV, ?welt=komm)
import { leereZeile } from "../modules/einsatzsteuerung/logic.js";
// 03.09.2026 (Q23 bis) — `dayDate` : la SEULE façon de donner un jour de
// calendrier à un index 0..6 de semaine. La démo se recale sur aujourd'hui à
// chaque chargement ; ses dates ne peuvent donc pas être écrites en dur.
import { today0, weekTagFor, isoDay, dayDate } from "./dates.js";
// 11.10.2026 (Wortlaut 516, mesuré en haus-mode) — `AUSFALL_NACH_STATUS`,
// `AUSFALL_NIE` : les fiches client posaient "bezahlt"/"nicht_bezahlt",
// deux chaînes qui n'appartiennent plus à `AUSFALL_REGELN` depuis le
// renommage des règles d'Ausfallschicht — `ausfallEntscheidung` (kunden.js)
// tombait donc toujours dans « aucune règle réglée », jamais dans celle
// que la fiche annonçait. Les deux motifs écrits ici le disaient déjà
// (« wird mit 8 h abgerechnet », « ohne Vergütung ») ; seul le jeton avait
// pris du retard sur le code.
import { AUSFALL_NACH_STATUS, AUSFALL_NIE } from "./kunden.js";
// 02.10.2026 · clause 345 (« les données demo adaptées à tous les nouveaux
// updates du système ») — LA DÉMO PASSE PAR LES PORTES DU DOMAINE. Les quatre
// statuts des manuels, la marque « sans statut » et le gabarit sont des noms
// de la maison, pas des chaînes recopiées ; `planStatusSetzen` est la porte
// qui pose un statut sur un article du plan, et elle refuse ce qu'elle ne
// reconnaît pas. Les deux fichiers sont des règles pures, sans magasin : ce
// fichier de données reste importable partout, y compris au banc.
import { VORLAGE, MATERIAL_STATUS, OHNE_STATUS } from "./lnwMaterial.js";
import { planStatusSetzen } from "./nachweis.js";
import { demoSchichtenDev } from "./demoSchichtenDev.js";
import { wKey } from "../modules/bestaetigung/logic.js";

import { seedPalette } from "../modules/ma-design/seedPalette.js"; import { demoSonstigeAntraege } from "../modules/antraege/demoSonstige.js";export function demoData(){const d=seedPalette(demoDataBasis());/* P067-6 (11.11.2026) : Tausch et Vorschuss vivent dans state:sonstige_antraege — la MÊME saat que seedeDemoSonstigeAntraege (navigateur), versée par le monde de banc (boot-bank/welt.mjs, une clé par demoStates) */if(d&&d.demoStates&&d.stammdaten)d.demoStates.sonstige_antraege=demoSonstigeAntraege(d.stammdaten.mitarbeiter||[],d.weeks[d.weeks.length>1?1:0]);return d;}function demoDataBasis(){   // 08.11 MA-DESIGN (A) : le monde « palette », DEV + ?dev=ma&welt=palette seulement
  const monday=(()=>{const t=today0();t.setDate(t.getDate()-((t.getDay()+6)%7));return t;})();
  const nm=new Date(monday);nm.setDate(monday.getDate()+7);
  // 02.10.2026 · clause 345 — LE JOUR DE LA SEMAINE PAR SON INDEX. Les statuts
  // du matériel sont datés ; la démo se recale sur aujourd'hui à chaque
  // chargement, donc aucune de ces dates ne peut être écrite en dur.
  const jw1=(d)=>isoDay(dayDate(monday,d));
  // Le quatrième argument porte ce qui est du KASTEN et non du jour : la marque
  // de l'Auftrag (`eigentum`) et le Nachweis du chantier (`nachweis`).
  const B=(name,acts,addr,kasten)=>{const b=emptyBlock();b.addr=addr||"";
    Object.entries(acts).forEach(([d,cfg])=>{d=+d;b.titles[d]=name;
      Object.assign(b.days[d],{uhrzeit:cfg.u,kunde:cfg.k||"",anr:cfg.a||"",ln:cfg.ln||"",status:cfg.st||"",kritisch:cfg.kr||"",tp:cfg.tp||"",ap:cfg.ap||""});
      // clause 345 : le volet documentaire du jour (Betra, SiPla, Art der
      // Arbeit). Il se pose ICI parce que le Schicht-Detail le lit DANS la
      // semaine — App.jsx copie les semaines avant que les semis tournent, un
      // magasin posé après ne l'atteindrait jamais.
      if(cfg.z)b.days[d].z=cfg.z;
      // 08.10.2026 · Wortlaut 484 (clause 410) : la DATE du dernier changement
      // d'une Schicht, `{ am, von }`. Comptée en heures AVANT le chargement,
      // jamais en dur et jamais dans le futur : la démo ne vieillit pas, et le
      // Schicht-Detail dit « geändert am … von Demo » au lieu de « unbekannt ».
      if(cfg.vorStd!=null)b.days[d].stand={am:new Date(Date.now()-cfg.vorStd*3600000).toISOString(),von:"Demo"};
      (cfg.p||[]).forEach(([fn,who,auto])=>{const row=leereZeile();
        row.perDay[d]={funktion:fn,gemeldet:who,abgerechnet:"",auto:auto?"X":""};b.pers.push(row);});
      // Le cinquième élément est le nombre de Box, et `packWeek` ne le garde
      // que pour un ATWS (`istAtws`) : posé ailleurs, il ne survivrait pas à
      // l'aller-retour, et la démo montrerait un champ que l'app perd.
      (cfg.m||[]).forEach(([nm,mg,st,so,bx])=>b.mat.push({tag:d,name:nm,menge:mg||"",status:st||"",standort:so||"",...(bx==null?{}:{boxen:bx})}));});
    if(kasten&&kasten.eigentum)b.eigentum=kasten.eigentum;
    if(kasten&&kasten.nachweis)b.nachweis=kasten.nachweis;
    return b;};
  // LES STATUTS DU MATÉRIEL PLANIFIÉ, posés par la PORTE (`planStatusSetzen`)
  // et non écrits à la main. La porte refuse un jour invalide et un statut
  // qu'elle ne reconnaît pas : écrite à la main, la démo pourrait montrer une
  // forme que l'app n'accepte pas, et personne ne le verrait avant l'écran.
  //
  // Les cinq cas que les manuels et le Wortlaut 262 distinguent sont ici, sur
  // deux chantiers : les trois statuts d'une période (Aufbau le premier jour,
  // Vorhaltung entre les deux, Abbau le dernier), le quatrième pour un
  // matériel monté et démonté le même jour, un statut LIBRE écrit à la main,
  // et un matériel laissé SANS statut par décision (`OHNE_STATUS`) — qui n'est
  // pas la même chose qu'un statut jamais renseigné.
  const nwKL=[["ATWS",0,MATERIAL_STATUS.AUFBAU],["ATWS",1,MATERIAL_STATUS.VORHALTUNG],
    ["ATWS",2,MATERIAL_STATUS.ABBAU],["Warnweste",0,OHNE_STATUS],
    ["Handlampe",1,"Ersatzgerät aus dem Lager"]]
    .reduce((n,[art,tag,st])=>planStatusSetzen(n,art,jw1(tag),st),{kunde:"InfraGo",vorlage:VORLAGE.INFRAGO});
  // Mannheim n'a PAS de gabarit : son Kunde (DB Netz) n'est aucun des trois, et
  // le Kasten le dit au lieu d'en supposer un. C'est un état que l'écran sait
  // montrer, et la démo doit le montrer aussi.
  const nwMA=planStatusSetzen({kunde:"DB Netz"},"Absperrbake",jw1(1),MATERIAL_STATUS.AUFBAU_UND_ABBAU);
  const demoDev=demoSchichtenDev(monday,new Date());   // instants absolus : une Schicht peut tomber dans la semaine voisine (minuit)
  const w1={tag:weekTagFor(monday),monday:monday.toISOString(),blocks:[
    B("Kaiserslautern Hbf",{
      0:{u:"07:00-19:00",k:"InfraGo",a:"A-2291",ln:"X",st:"Erfolgreich",tp:"Parkplatz Gleis 1, KL Hbf",ap:"Hr. Weber · 0170 5551212 · weber@infrago.de",p:[["100 SI","Enno Sandmark",1],["150 SA","Arvid Brachfeld"]],m:[["ATWS","1","auf Baustelle","Baustelle Gleis 1",4],["Warnweste","4","auf Baustelle","LKW"]],
        z:{betra:"Betra 4711/2026 — Gleis 1 gesperrt, Umfahrung über Gleis 3",
          sipla:"SiPla KL-2026-14 — Sicherung durch ATWS, Warnverantwortlicher vor Ort",
          artDerArbeit:"Oberbauarbeiten: Schienenwechsel Gleis 1, km 2,1 bis km 2,6"}},
      1:{u:"07:00-17:00",k:"InfraGo",a:"A-2291",st:"Erfolgreich",vorStd:52,p:[["100 SI","Enno Sandmark",1],["150 SA","Arvid Brachfeld"]],m:[["ATWS","1","auf Baustelle","Baustelle Gleis 1",4],["Handlampe","2","bei Mitarbeiter","Enno Sandmark"]],
        z:{artDerArbeit:"Oberbauarbeiten: Stopfen und Richten Gleis 1"}},
      2:{u:"08:00-16:00",k:"InfraGo",a:"A-2291",p:[["325 BÜP","Enno Sandmark",1]],m:[["ATWS","1","auf Baustelle","Baustelle Gleis 1",4]]}},"Hauptbahnhof Kaiserslautern",
      // L'Auftrag TRANCHÉ : la mesure est de Josan. Le champ n'est jamais
      // « josan » par défaut (concept Eigentum, update 3) — ici quelqu'un a
      // tranché, et c'est ce que la démonstration doit montrer.
      {eigentum:{massnahme:"josan"},nachweis:nwKL}),
    B("Mannheim Rbf",{
      1:{u:"06:00-16:00",k:"DB Netz",a:"A-2301",tp:"Gleis 7, Rangierbahnhof",ap:"Hr. Schuster · 0160 7788990 · schuster@dbnetz.de",p:[["300 SAS","Linus Tannreich",1],["200 ARB","Sverre Morgental"]],m:[["Rottenwarngerät","1","im Lager","Lager Rodgau"],["Absperrbake","6","auf Baustelle","Gleis 7"]],
        z:{sipla:"SiPla MA-2026-07 — Rottenwarngerät, Rückzugsweg über Gleis 8",
          artDerArbeit:"Rangierbetrieb absichern, Weichenreinigung Gleis 7"}},
      2:{u:"06:00-16:00",k:"DB Netz",a:"A-2301",p:[["300 SAS","Linus Tannreich",1],["200 ARB","Sverre Morgental"]]},
      3:{u:"06:00-14:00",k:"DB Netz",a:"A-2301",p:[["300 SAS","Linus Tannreich",1]]}},"Mannheim Hauptbahnhof",
      // L'AUTRE CÔTÉ DE LA MÊME RÈGLE : la mesure est d'une entreprise
      // étrangère, et elle est NOMMÉE. « fremd » sans firme serait un demi-fait.
      {eigentum:{massnahme:"fremd",firma:"Bahnbau Pfalz GmbH"},nachweis:nwMA}),
    B("Karlsruhe Gbf",{
      0:{u:"06:00-15:00",k:"InfraGo",a:"A-2305",st:"Problem",tp:"Einfahrt Gbf West",ap:"Fr. Lang · 0171 4455667 · lang@infrago.de",p:[["100 SI","Arvid Brachfeld"],["325 BÜP","Joris Fernbach",1]]}},"Güterbahnhof Karlsruhe"),
    B("Homburg (Saar)",{
      0:{u:"08:00-16:00",k:"Fwd",a:"A-2316",st:"Storniert",p:[["200 ARB","Sverre Morgental"]]}},"Bahnhof Homburg (Saar)"),
    B("Bf Bruchsal",{
      2:{u:"22:00-06:00",k:"Fwd",a:"A-2288",st:"Kritisch",vorStd:3,kr:"JA",tp:"BÜ km 4,2",ap:"Fr. Kaiser · 0151 2233445 · kaiser@fwd-bahn.de",p:[["300 SAS","Linus Tannreich"],["100 SI","Enno Sandmark",1]],
        m:[["ATWS","1","auf Baustelle","BÜ km 4,2",2]],
        z:{betra:"Betra 5120/2026 — Nachtsperrung BÜ km 4,2, 22:00 bis 06:00",
          artDerArbeit:"Bahnübergang: Erneuerung der Schrankenantriebe"}}},"Bahnhof Bruchsal"),
    B("Ludwigshafen Rbf",{
      3:{u:"07:00-15:00",k:"InfraGo",a:"A-2312",st:"Ausfallschicht bezahlt",ap:"Hr. Braun · 0170 3344556 · braun@infrago.de",p:[["150 SA","Sverre Morgental"]]}},"Rangierbahnhof Ludwigshafen"),
    B("BÜ Wiesloch",{
      3:{u:"05:00-13:00",k:"Fwd",a:"A-2280",ln:"X",st:"Erfolgreich",ap:"Hr. Vogel · 0152 6677889 · vogel@fwd-bahn.de",p:[["325 BÜP","Joris Fernbach",1]]},
      4:{u:"13:00-21:00",k:"Fwd",a:"A-2280",p:[["325 BÜP","Joris Fernbach",1]]}},"Bahnübergang Wiesloch"),
    B("Neustadt (Weinstr.)",{
      4:{u:"08:00-16:00",k:"DB Bahnbau",a:"A-2314",tp:"Stellwerk Nord",ap:"Fr. Sommer · 0163 2211334 · sommer@dbbahnbau.de",p:[["100 SI","Arvid Brachfeld",1],["300 SAS","Linus Tannreich"]]}},"Bahnhof Neustadt (Weinstraße)"),
    B("Wörth Hafen",{
      4:{u:"06:00-14:00",k:"InfraGo",a:"A-2318",ln:"X",st:"Erfolgreich",p:[["100 SI","Enno Sandmark",1],["200 ARB","Sverre Morgental"]]}},"Hafenbahn Wörth"),
    B("Speyer Bf",{
      1:{u:"09:00-17:00",k:"Fwd",a:"A-2320",ap:"Hr. Wagner · 0170 9988776 · wagner@fwd-bahn.de",p:[["150 SA","Arvid Brachfeld"],["200 ARB","Sverre Morgental"]]}},"Bahnhof Speyer"),
    // B2 — Mitarbeiter 115 (Demo-Konto Mitarbeiter) tient une Schicht « 150 SA » :
    // istSakra(data,"Mitarbeiter 115") devient vrai → le Bereich ⭐ Leistungsnachweise
    // apparaît dans son Konto (sinon invisible, aucun compte d'accueil n'était Sakra).
    B("Bf Landau",{
      3:{u:"07:00-15:00",k:"InfraGo",a:"A-2330",st:"Erfolgreich",ap:"Hr. Keller · 0170 4455112 · keller@infrago.de",p:[["150 SA","Enno Sandmark",1]]}},"Bahnhof Landau (Pfalz)"),
    // (Wortlaut 350 : toutes les personnes de ce fichier portent des noms INVENTÉS ;
    //  le banc du Tutorial relit qu aucun des anciens noms n y revient.)
    // 02.10.2026 · Wortlaut 351 : DES POSTES OUVERTS. La semaine courante n'en
    // portait aucun : « Woche vorschlagen » répondait « nichts offen », et ni la
    // démonstration ni le Tutorial ne montraient ce que le Planungsassistent
    // sait faire. Un Kasten de fin de semaine (samedi, dimanche : toujours à
    // venir ou du jour), posé EN DERNIER pour qu'aucun index de bloc ne bouge,
    // avec une fonction pourvue et trois qui attendent un nom.
    B("Germersheim Bf",{
      5:{u:"07:00-15:00",k:"InfraGo",a:"A-2334",tp:"Empfangsgebäude, Bahnsteig 1",ap:"Hr. Beispiel · 0170 0000000 · beispiel@infrago.de",p:[["100 SI","Arvid Brachfeld",1],["150 SA",""],["200 ARB",""]]},
      6:{u:"07:00-15:00",k:"InfraGo",a:"A-2334",p:[["100 SI",""]]}},"Bahnhof Germersheim"),
    // Démo dev : les trois états d'une Schicht (à venir / en cours / finie) pour
    // le compte démo MA, calés sur l'heure de Berlin — EN DERNIER, aucun index bouge.
    ...demoDev.filter(x=>x.woche===0).map(x=>B(x.name,x.acts,x.addr))]};
  w1.blocks[0].rechnr="26010"; // Kaiserslautern -> facture payee (Erloes)
  w1.blocks[2].rechnr="26011"; // Karlsruhe -> facture STORNIERT (garde-fou)
  w1.blocks[6].rechnr="26005";
  const w2={tag:weekTagFor(nm),monday:nm.toISOString(),blocks:[
    B("Mannheim Strecke",{0:{u:"06:00-18:00",k:"DB Bahnbau",a:"A-2301",tp:"BÜ km 12,4",
        p:[["325 BÜP","Joris Fernbach",1],["100 SI","Enno Sandmark",1]]},
      2:{u:"06:00-16:00",k:"DB Bahnbau",a:"A-2301",p:[["375 HIB","Joris Fernbach",1]]}},"Mannheim Hbf")]};
  const pm=new Date(monday);pm.setDate(monday.getDate()-7);
  const w0={tag:weekTagFor(pm),monday:pm.toISOString(),blocks:[
    B("Karlsruhe Gbf",{0:{u:"07:00-15:00",k:"InfraGo",a:"A-2270",ln:"X",st:"Erfolgreich",
        p:[["100 SI","Enno Sandmark",1],["150 SA","Arvid Brachfeld"]]},
      1:{u:"20:00-04:30",k:"InfraGo",a:"A-2270",ln:"X",st:"Erfolgreich",p:[["100 SI","Enno Sandmark",1]]},
      2:{u:"08:00-16:00",k:"InfraGo",a:"A-2270",st:"Storniert",p:[["100 SI","Enno Sandmark"]]},
      3:{u:"08:00-16:00",k:"InfraGo",a:"A-2270",st:"Ausfallschicht",p:[["150 SA","Arvid Brachfeld"]]},
      6:{u:"06:00-14:00",k:"InfraGo",a:"A-2270",ln:"X",st:"Erfolgreich",p:[["100 SI","Sverre Morgental",1]]}},"Güterbahnhof Karlsruhe"),
    B("BÜ Wiesloch",{4:{u:"22:00-06:00",k:"Fwd",a:"A-2280",st:"Ausfallschicht bezahlt",p:[["325 BÜP","Joris Fernbach",1]]},
      5:{u:"14:00-22:00",k:"Fwd",a:"A-2280",ln:"X",st:"Erfolgreich",kr:"JA",p:[["300 SAS","Linus Tannreich"],["100 SI","Linus Tannreich"]]}},"Bahnübergang Wiesloch")]};
  w0.blocks[0].rechnr="26001";
  demoDev.filter(x=>x.woche===-1).forEach(x=>w0.blocks.push(B(x.name,x.acts,x.addr)));
  demoDev.filter(x=>x.woche===1).forEach(x=>w2.blocks.push(B(x.name,x.acts,x.addr)));
  const doNext=new Date(nm);doNext.setDate(nm.getDate()+3);
  const iso2=(d)=>d.toISOString();
  const heute=new Date();
  const geb=(off)=>{const d=new Date(heute.getFullYear()-30,heute.getMonth(),heute.getDate()+off);return isoDay(d);};
  // ------------------------------------------------------------
  //  03.09.2026 (Q23 bis) — LA DÉMO MONTRE LE CARBURANT AU JOUR.
  //
  //  MESURE D'AVANT. L'entrée `fuelwk` de la semaine passée était écrite à la
  //  main — `{km:390, l:31.2, eur:62.4}` — SANS `proTag`. Or depuis ce matin
  //  c'est `proTag` qui ouvre les vues « jour » et « mois » (Q23), et le
  //  moteur d'argent y range l'euro de carburant sous le jour où il a brûlé
  //  (Q23 bis). La démo — tout ce qu'un visiteur voit avant de travailler —
  //  montrait donc la seule vue qui n'existe plus : une moyenne de semaine,
  //  et des écrans « pro Tag » vides.
  //
  //  LES CHIFFRES SONT LES SIENS, pas des chiffres neufs : 8 l/100 km à
  //  2,00 €/l, exactement le rapport que portaient déjà les trois totaux,
  //  répartis sur les TROIS jours où w0 met un homme au volant d'une Schicht
  //  qui porte du carburant — lundi et mardi Karlsruhe (Dorian), dimanche
  //  Karlsruhe (Milan) :
  //      150 + 140 + 100 = 390 km · 12 + 11,2 + 8 = 31,2 l ·
  //      24,00 + 22,40 + 16,00 = 62,40 €.
  //  Le total ne bouge pas d'un centime : c'est la même semaine, enfin datée.
  //
  //  LE VENDREDI DE WIESLOCH N'EN EST PAS. Bertil y a bien une voiture, mais
  //  la Schicht est « Ausfallschicht bezahlt » : `statusWirkung` lui donne
  //  `fuel:false` — la maison paie l'heure d'une Schicht annulée, personne
  //  n'a roulé. Lui poser des kilomètres ferait mentir la démo et laisserait
  //  un jour de `proTag` sans destinataire.
  // ------------------------------------------------------------
  const fuelDemoW0=(()=>{
    const kmProTag={0:150,1:140,6:100};   // index de jour → km aller-retour
    const proTag={};let sKm=0,sL=0,sEur=0;
    Object.entries(kmProTag).forEach(([d,k])=>{
      const t=isoDay(dayDate(w0.monday,+d));if(!t)return;
      const l=Math.round(k*8/100*10)/10, eur=Math.round(l*2*100)/100;
      proTag[t]={km:k,l,eur,n:1};
      sKm+=k;sL=Math.round((sL+l)*10)/10;sEur=Math.round((sEur+eur)*100)/100;});
    return {km:sKm,l:sL,eur:sEur,n:Object.keys(proTag).length,fails:0,
      proTag,proTagVollstaendig:true,undatiert:0,ts:iso2(heute)};})();
  // PLAN SENDEN pour le compte démo MA : depuis le hotfix du 07.11, `weltFuerMa` cache toute
  // case jamais envoyée à l'homme (state:wa). Sans cet envoi, Mitarbeiter 115 ouvrait ?dev=ma sur
  // « Keine Schicht geplant ». L'envoi date d'il y a trois jours : rien n'est « nach l'envoi ».
  const waGesendet=iso2(new Date(Date.now()-3*86400000));
  const demoWa={};[w0,w1,w2].forEach(w=>{demoWa[wKey(w.tag,"Enno Sandmark")]=waGesendet;});
  const demoStates={
   wa:demoWa,
   rechnreg:{stand:iso2(heute),rows:[
    {nr:"26001",anr:"A-2270",von:null,bis:null,netto:2400,brutto:2856,eingB:2856,eingNetto:2400,offen:0,status:"bez.",kunde:"InfraGo",baustelle:"Karlsruhe Gbf",datum:iso2(heute),faellig:iso2(heute),jahr:heute.getFullYear(),blatt:"Demo"},
    {nr:"26005",anr:"A-2280",von:null,bis:null,netto:900,brutto:1071,eingB:0,eingNetto:0,offen:1071,status:"offen",kunde:"Fwd",baustelle:"BÜ Wiesloch",datum:iso2(new Date(heute.getTime()-45*86400000)),faellig:iso2(new Date(heute.getTime()-38*86400000)),jahr:heute.getFullYear(),blatt:"Demo"},
    {nr:"26010",anr:"A-2291",von:null,bis:null,netto:3200,brutto:3808,eingB:3808,eingNetto:3200,offen:0,status:"bez.",kunde:"InfraGo",baustelle:"Kaiserslautern Hbf",datum:iso2(heute),faellig:iso2(heute),jahr:heute.getFullYear(),blatt:"Demo"},
    {nr:"26011",anr:"A-2305",von:null,bis:null,netto:1800,brutto:2142,eingB:0,eingNetto:0,offen:0,status:"Storniert",kunde:"InfraGo",baustelle:"Karlsruhe Gbf",datum:iso2(heute),faellig:null,jahr:heute.getFullYear(),blatt:"Demo"},
    {nr:"25040",anr:"ALT",von:null,bis:null,netto:2100,brutto:2499,eingB:2499,eingNetto:2100,offen:0,status:"bez.",kunde:"InfraGo",baustelle:"Alt 2025",datum:iso2(new Date(heute.getFullYear()-1,heute.getMonth(),12)),faellig:null,jahr:heute.getFullYear()-1,blatt:"2025"},
    // P4 : rapprochement Rechnung — 1 facture 1:1 à confirmer (Mannheim Rbf, A-2301)
    {nr:"26020",anr:"A-2301",von:null,bis:null,netto:2650,brutto:3153,eingB:3153,eingNetto:2650,offen:0,status:"bez.",kunde:"DB Netz",baustelle:"Mannheim Rbf",datum:iso2(heute),faellig:iso2(heute),jahr:heute.getFullYear(),blatt:"Demo"},
    // P4 : 1 Sammelrechnung multi-chantiers → file manuelle (Neustadt A-2314 + Wörth A-2318)
    {nr:"26021",anr:"A-2314, A-2318",sammel:true,von:null,bis:null,netto:4100,brutto:4879,eingB:4879,eingNetto:4100,offen:0,status:"bez.",kunde:"InfraGo",baustelle:"Sammelrechnung Neustadt + Wörth",datum:iso2(heute),faellig:iso2(heute),jahr:heute.getFullYear(),blatt:"Demo"},
    // P4 : 1 Rechnung mit LEISTUNGSZEITRAUM — vom LN-Manager per Einsatzzeitraum allen Baustellen der Woche zuzuordnen (Wortlaut §88)
    {nr:"26030",anr:"A-2270, A-2280",sammel:true,von:isoDay(monday),bis:isoDay(new Date(monday.getTime()+6*86400000)),netto:5400,brutto:6426,eingB:6426,eingNetto:5400,offen:0,status:"bez.",kunde:"InfraGo",baustelle:"Rahmenrechnung KW (Leistungszeitraum)",datum:iso2(heute),faellig:iso2(heute),jahr:heute.getFullYear(),blatt:"Demo"}]},
   finanzen:{rechnungen:[{id:"dr1",nr:"M-77",anr:"A-2291",baustelle:"Kaiserslautern Hbf",betrag:850,datum:isoDay(heute),von:isoDay(monday),bis:isoDay(new Date(monday.getTime()+6*86400000)),bezahlt:false}],
    ausgaben:[{id:"da1",typ:"Miete/Lager",betrag:800,monatlich:true,notiz:"Halle Rodgau"},{id:"da2",typ:"Material",betrag:240,datum:isoDay(heute),notiz:"Sicherungsmittel"}],
    margeZiel:20,matpreise:{},reglinks:{},
    kostenmodell:[{id:"dk1",kat:"PSA/Kleidung",funktion:"",betrag:35,einheit:"monat_ma"},{id:"dk2",kat:"Ausbildung/Fortbildung",funktion:"100 SI",betrag:300,einheit:"jahr_ma"}]},
   antraege:[
    {id:"demo1",typ:"urlaub",art:"Urlaub",name:"Linus Tannreich",status:"genehmigt",erstellt:iso2(heute),von:isoDay(doNext),bis:isoDay(doNext),detail:"Urlaub – Demo"},
    {id:"demo2",typ:"krank",name:"Sverre Morgental",status:"eingereicht",erstellt:iso2(heute),von:isoDay(heute),bis:isoDay(heute),detail:"Krank "+isoDay(heute),fileId:"au-demo-milan",fname:"AU_Sverre_Morgental.pdf"},
    // P067-6 (11.11.2026) : demo3 (Tausch) et demo4 (Vorschuss) vivaient ICI, dans l'ancien magasin, en double du semis
    // de state:sonstige_antraege (demoSonstige.js) — retirés : une seule file, un seul chiffre (Anträge, rail Team, écran).
    // 08.10.2026 · Wortlaut 484 : le Mitarbeiter de la démo (le premier compte) ouvrait son onglet
    // « Anträge » sur « Noch keine Anträge ». Il demande un jour de congé le vendredi de la semaine
    // prochaine, un jour sans Schicht : la demande attend la Disposition, sans conflit avec le plan.
    {id:"demo5",typ:"urlaub",art:"Urlaub",name:"Enno Sandmark",status:"eingereicht",erstellt:iso2(heute),von:isoDay(new Date(nm.getTime()+4*86400000)),bis:isoDay(new Date(nm.getTime()+4*86400000)),detail:"Urlaub: Familienfeier"}],
   msgs:[
    {id:"m-demo",maId:"enno-sandmark",name:"Enno Sandmark",from:"dispo",von:"Disposition",topic:"allgemein",text:"Willkommen in der neuen Josan-App! Bitte bestätige deinen Wochenplan. – Disposition",ts:iso2(heute),rd:true,rm:false},
    {id:"m-prob",maId:"linus-tannreich",name:"Linus Tannreich",from:"ma",topic:"allgemein",text:"Alles bereit für morgen — Material vollständig. Danke!",ts:iso2(heute),rd:false,rm:false},
    {id:"m-lohn",maId:"arvid-brachfeld",name:"Arvid Brachfeld",from:"ma",topic:"lohn",text:"Frage zur letzten Abrechnung — Nachtzuschlag fehlt?",ts:iso2(heute),rd:false,rm:true},
    {id:"m-fuel",maId:"sverre-morgental",name:"Sverre Morgental",from:"ma",topic:"kraftstoff",text:"Tankkarte 2 funktioniert nicht an der Aral.",ts:iso2(heute),rd:false,rm:true}],
   brett:[{id:"b-demo",text:"Sicherheitsunterweisung am Montag 08:00 im Lager — Teilnahme Pflicht.",ts:iso2(heute),von:"Geschäftsführung",wichtig:true}],
   brettack:{"b-demo":{"enno-sandmark":iso2(heute)}},
   // CORRECTION 25.07 : ce LN annonçait un nom de fichier sans fichier — le
   // bouton « Ansehen » du Datencenter n'ouvrait rien. L'aperçu est semé par
   // seedeDemoLnManagement (seedLnVorschauEinmal, idempotent).
   ln:{[w0.tag+"|1|5"]:{st:"hochgeladen",wer:"Linus Tannreich",ts:iso2(heute),fileId:"lnf-demo-wiesloch",fname:"ln_wiesloch.jpg"},
       [w0.tag+"|0|6"]:{st:"digital",wer:"Sverre Morgental",ts:iso2(heute)},
       // B3 — LN akzeptiert MIT Datei (fileId + fname) : rend l'onglet « Dateien » du
       // LN-Managements non vide (bearbeiten/löschen démontrable). Le contenu file:lnf-demo-kl
       // est seedé par seedeDemoLnManagement (idempotent).
       [w1.tag+"|0|0"]:{st:"geprueft",wer:"Enno Sandmark",pruefer:"LN-Management",ts:iso2(heute),pruefTs:iso2(heute),fileId:"lnf-demo-kl",fname:"LN_kaiserslautern_hbf.jpg"},
       // B4 — LN 2× abgelehnt : déclenche le badge Eskalation (anzahlAblehnungen>=2)
       // + s'aligne sur la notif dn04 (Timon · Mannheim Rbf, an:dispo:lnb).
       [w1.tag+"|1|1"]:{st:"abgelehnt",wer:"Linus Tannreich",motiv:"unleserlich",grundId:"unleserlich",note:"Auch der 2. Nachweis ist unscharf — bitte gerade und lesbar neu hochladen.",anzahlAblehnungen:2,pruefer:"LN-Management",pruefTs:iso2(heute),ts:iso2(heute)}},
   ist:{[w1.tag+"_0_0_0"]:{von:"07:05",bis:"19:02",st:"ok",ts:iso2(heute),plan:690},
        [w1.tag+"_1_1_0"]:{von:"07:00",bis:"17:30",st:"offen",ts:iso2(heute),plan:450}},
   verf:{"arvid-brachfeld":{[isoDay(new Date(heute.getTime()+2*86400000))]:"plus",[isoDay(new Date(heute.getTime()+3*86400000))]:"plus"}},
   anwesen:{[w1.tag+"_0_4_0"]:{st:"vorort",ts:iso2(heute),name:"Enno Sandmark"}},
   psaq:{[w1.tag+"_0_0_0"]:{ts:iso2(heute),name:"Enno Sandmark"}},
   qualis:[{id:"dq1",maId:"enno-sandmark",name:"Sehtest G25",ablauf:isoDay(new Date(heute.getTime()+300*86400000))},
           {id:"dq2",maId:"linus-tannreich",name:"Tauglichkeit",ablauf:isoDay(new Date(heute.getTime()+200*86400000))},{id:"dq3",maId:"joris-fernbach",name:"Ersthelfer",ablauf:isoDay(new Date(heute.getTime()-30*86400000))}],   // 15.11 : un Schein ÉCHU — depuis le hotfix du 13.11 (Arbeitszeitregelung AUS = aucun avis ArbZG) plus aucune carte de la démo ne portait le ⚠ du pied de carte (banc css-planung-1111/planung-lesbar)
   fuelwk:{[w0.tag]:fuelDemoW0},
   hinweise:{"0_0":"Zufahrt über Tor 3 — Schlüssel beim Fahrdienstleiter."},
   conf:{[wKey(w1.tag,"Enno Sandmark")]:iso2(heute)},   // P008-3 (A.l-zero, 11.11) : la clé que la porte lit (wKey = namensSchluessel, minuscules) — avant, la semaine confirmée de la démo comptait « Nicht bestätigt »
   dispoprofiles:{
    "master@josan.local":{email:"master@josan.local",drole:"master",name:"Proprietaire"},
    "annie@josan.app":{email:"annie@josan.app",drole:"chefin",name:"Annie",tel:"+49 151 2345678"},
    "thierry@josan.app":{email:"thierry@josan.app",drole:"einsatzleiter",name:"Thierry",tel:"+49 160 1122334"},
    "medard@josan.app":{email:"medard@josan.app",drole:"lohn",name:"Medard",tel:"+49 160 9988776"},
    "leo.ln@josan.app":{email:"leo.ln@josan.app",drole:"lnb",name:"Leo"},
    "leo.fuel@josan.app":{email:"leo.fuel@josan.app",drole:"kraftstoff",name:"Leo"}},
   dispomsgs:[
    {id:"dm-demo1",from:"thierry@josan.app",fromName:"Thierry",to:["master@josan.local"],cc:["annie@josan.app"],text:"Kannst du den Wochenplan für KW28 gegenprüfen? Danke!",ts:iso2(heute),readBy:["thierry@josan.app"]},
    // 03.11.2026 · Dispo-Team : ein Gespräch zu zweit und eine Empfehlung (Demo).
    {id:"dm-demo2",from:"annie@josan.app",fromName:"Annie",to:["master@josan.local"],cc:[],text:"Guten Morgen! Die Abrechnung für Oktober ist durch — schaust du bitte noch auf die offenen Stunden?",ts:iso2(new Date(heute.getTime()-2700000)),readBy:["annie@josan.app","master@josan.local"]},
    {id:"dm-demo3",from:"master@josan.local",fromName:"Proprietaire",to:["annie@josan.app"],cc:[],text:"Mache ich bis Mittag. Danke dir!",ts:iso2(new Date(heute.getTime()-2400000)),readBy:["master@josan.local","annie@josan.app"]},
    {id:"dm-demo4",from:"annie@josan.app",fromName:"Annie",to:["master@josan.local"],cc:[],art:"empfehlung",titel:"Freitag doppelt besetzen",text:"Am Freitag fehlen zwei Fahrer für Kaiserslautern. Ich empfehle, Timon und Dorian dort einzuplanen.",bezug:{view:"plan",titel:"Einsatzplanung"},ts:iso2(new Date(heute.getTime()-600000)),readBy:["annie@josan.app"]}],
   // 03.11.2026 · Dispo-Team : drei Kolleginnen « verbunden » — NUR die Demo. Die
   // Präsenz hat keinen Schlüssel (Realtime-Kanal) : die Demo sät sie in den
   // Speicher des Tabs, ohne Netz (hostMagazine.demodata.js#demoDispoTeamVersen).
   dispopraesenz:[
    {email:"annie@josan.app",name:"Annie",kontoId:"demo-konto-annie",ansicht:"cockpit",seit:iso2(new Date(heute.getTime()-3600000))},
    {email:"thierry@josan.app",name:"Thierry",kontoId:"demo-konto-thierry",ansicht:"plan",seit:iso2(new Date(heute.getTime()-1500000))},
    {email:"medard@josan.app",name:"Medard",kontoId:"demo-konto-medard",ansicht:"lohnmonat",seit:iso2(new Date(heute.getTime()-600000))}],
   showroom:[
    {id:"sr-demo1",from:"annie@josan.app",fromName:"Annie",drole:"chefin",text:"Willkommen im neuen Showroom! Hier tauschen wir uns als ganzes Dispo-Team aus. 👋",ts:iso2(new Date(heute.getTime()-5400000)),pinned:true,replies:[]},
    {id:"sr-demo2",from:"thierry@josan.app",fromName:"Thierry",drole:"einsatzleiter",text:"Wer kann Freitag früh die Baustelle Kaiserslautern übernehmen?",ts:iso2(new Date(heute.getTime()-1800000)),pinned:false,replies:[{id:"sr-r1",from:"medard@josan.app",fromName:"Medard",text:"Ich frage nach — melde mich gleich.",ts:iso2(new Date(heute.getTime()-900000))}]}]
  };
  // ------------------------------------------------------------
  //  12.09.2026 — « LA DÉMO DOIT SIMULER UNE DOCUMENTATION COMPLÈTE DE CHAQUE
  //  ABTEILUNG » (Proprietaire). Recensé ce jour-là : quinze livres sur seize se
  //  remplissaient sur la démo ; le Bautagebuch de l'Einsatzleitung rendait
  //  ZÉRO chantier, quand les vues Bestätigungen et Durchführung en montraient
  //  treize sur les MÊMES données.
  //
  //  La cause n'était pas ce livre : c'est l'ordre du 11.09 (n°189), plus
  //  étroit que la Wochenbilanz — seules les Schichten qui portent réellement
  //  un « Abgerechnet als » entrent dans la documentation de l'Einsatzleitung,
  //  sans repli sur « gemeldet », et les écartées sont COMPTÉES sous le
  //  tableau. Une démo qui ne remplit jamais cette colonne rend donc un livre
  //  vide, et c'est la démo qu'il faut corriger, pas la règle.
  //
  //  On remplit donc la colonne comme l'entreprise le fait vraiment :
  //    Wortlaut 199 (12.09) : la démo documente toutes les Abteilungen — elle
  //    remplit « Abgerechnet als » comme l'entreprise le fait.
  //    · la semaine PASSÉE est abgerechnet en entier (elle est facturée) ;
  //    · la semaine EN COURS l'est en partie (les premiers chantiers), et une
  //      Schicht y est abgerechnet sous un AUTRE nom — le remplacement, ce
  //      pour quoi la colonne existe et ce que le document doit savoir dire ;
  //    · la semaine À VENIR ne l'est pas : le livre compte les écartées et le
  //      dit, et masque les noms qui ne sont QUE gemeldet.
  // ------------------------------------------------------------
  const abrechnen=(week,regel)=>{(week.blocks||[]).forEach((b,bi)=>(b.pers||[]).forEach((pz,pi)=>{
    (pz.perDay||[]).forEach((pd,tag)=>{if(!pd||!pd.gemeldet)return;
      const wer=regel({bi,pi,tag,gemeldet:pd.gemeldet});
      if(wer)pd.abgerechnet=wer;});}));};
  abrechnen(w0,({gemeldet})=>gemeldet);
  abrechnen(w1,({gemeldet,bi,tag})=>bi===1&&tag===1?"Sverre Morgental":bi<=4?gemeldet:"");
  // w2 : rien — la semaine n'est pas encore facturée.

  { const kw=kommWelt(); if(kw){ demoStates.dispoprofiles=kw.dispoprofiles; demoStates.dispomsgs=kw.dispomsgs; demoStates.showroom=kw.showroom; demoStates.dispopraesenz=[]; demoStates.antraege=kw.antraege; } }
  return{weeks:[w0,w1,w2],demoStates,stammdaten:{verbrauch:8,preis:2,dispoPin:"2026",psa:{},
    // 02.10.2026 : les adresses de chantier de la démonstration, INVENTÉES
    // (Musterstraße, Beispielweg) : la vérification de l'Unterkunft et le relevé
    // de distance ont besoin d'une adresse, jamais d'une vraie.
    baustellenAdr:{"Kaiserslautern Hbf":"Musterstraße 1, 67655 Kaiserslautern","Karlsruhe Gbf":"Beispielweg 2, 76137 Karlsruhe",
      "Mannheim Rbf":"Musterallee 3, 68161 Mannheim","Germersheim Bf":"Musterplatz 4, 76726 Germersheim"},
    // 02.10.2026 · clause 346 (« tous les écrans doivent être bien expliqués
    // par les données de démonstration ») — LES FICHES CLIENT (C4). Sans elles,
    // le panneau documentaire du Schicht-Detail laissait la lettre du gabarit
    // OUVERTE avec son motif, pour les trois clients de la démo à la fois :
    // l'écran disait juste, mais il ne montrait jamais le cas renseigné.
    // Les trois fiches couvrent les trois gabarits de la maison ; DB Netz et
    // DB Bahnbau restent volontairement absents, parce qu'un client sans fiche
    // est un état que l'écran sait dire et que la démonstration doit garder.
    kundenStammdaten:[
      {name:"InfraGo",lnwTyp:"InfraGO",vorlageVersion:"2.1",gueltigAb:isoDay(dayDate(monday,0)),
        periodizitaet:"taeglich",ausfallRegel:AUSFALL_NACH_STATUS,ausfallHinweis:"Ausfallschicht wird mit 8 h abgerechnet",
        bemerkung:"Nachweis je Tag, Unterschrift des Auftraggebers auf Nr. 12"},
      {name:"Fwd",lnwTyp:"FWD",vorlageVersion:"1.4",gueltigAb:isoDay(dayDate(monday,0)),
        periodizitaet:"taeglich",ausfallRegel:AUSFALL_NIE,ausfallHinweis:"Ausfall ohne Vergütung",
        bemerkung:"Baustellenlänge in Metern, Feste Absperrung in der Spalte"},
      {name:"FSG",lnwTyp:"FSG",vorlageVersion:"1.0",gueltigAb:isoDay(dayDate(monday,0)),
        periodizitaet:"woechentlich",ausfallRegel:"",ausfallHinweis:"",
        bemerkung:"Auftragnehmer ist die FSG GmbH, nicht Josan"}],
    social:{facebook:"https://facebook.com/josanbahnbetrieb",instagram:"https://instagram.com/josanbahnbetrieb",tiktok:"https://tiktok.com/@josanbahnbetrieb"},
    imports:[{name:"Einsatzplanung_2026_Q3_JulSep.xlsx",ts:iso2(heute),n:3}],
    rollen:{chefin:"1111",einsatzleiter:"2222",statistiker:"3333",lohn:"4444",kraftstoff:"5555",material:"6666",lnb:"7777"},
    loehne:{"enno-sandmark":{std:18,"100 SI":19.5,"325 BÜP":20.5},
      "linus-tannreich":{std:17.5,"300 SAS":21},
      "arvid-brachfeld":{std:17,"150 SA":19},
      "sverre-morgental":{std:16.5},
      "joris-fernbach":{std:17,"325 BÜP":20}},
    // Leistungsnote (Zuverlässigkeit 0–5) je Mitarbeiter — Demo-Quelle, bis die
    // echte Bewertungstabelle in P5 kommt (Wortlaut: „chaque mitarbeiter doit
    // pouvoir etre noté"). Nur Dispo/Leitung sichtbar, NIE für den Mitarbeiter.
    noten:{"enno-sandmark":4.6,"linus-tannreich":3.2,"arvid-brachfeld":4.9,"sverre-morgental":2.8,"joris-fernbach":4.1},
    mitarbeiter:[
    // AUDIT 08.08 — les ADRESSES PRIVÉES et les NUMÉROS étaient ceux, réels,
    // de cinq collègues. Ce fichier part dans le bundle public : le site les
    // livrait à qui l'ouvrait. Ils sont remplacés par des valeurs fictives —
    // la commune reste, pour que les distances de la démo restent crédibles.
    // (Les NOMS restent pour l'instant : les changer touche 15 fichiers de
    // production et 30 bancs de test — chantier à part, à décider.)
    {id:"enno-sandmark",name:"Enno Sandmark",start:"Musterweg 5, Flörsheim-Dalsheim",tel:"49000000001",pin:"0001",setupOk:true,sprache:"de",geburtstag:geb(0)},
    {id:"linus-tannreich",name:"Linus Tannreich",start:"Beispielstraße 3, Messel",tel:"49000000002",pin:"0002",setupOk:true,sprache:"fr",geburtstag:geb(40)},
    {id:"arvid-brachfeld",name:"Arvid Brachfeld",start:"Musterallee 12, Griesheim",tel:"",pin:"0000",sprache:"fr"},
    {id:"sverre-morgental",name:"Sverre Morgental",start:"Beispielweg 7, Rodgau",tel:"",pin:"0000",setupOk:true,sprache:"tr",geburtstag:geb(70)},
    {id:"joris-fernbach",name:"Joris Fernbach",start:"Musterpfad 9, Kirrweiler",tel:"",pin:"0000",setupOk:true,sprache:"tr"}]},
    demoAntrag:{id:"demo1",typ:"urlaub",art:"Urlaub",name:"Linus Tannreich",status:"genehmigt",
      erstellt:new Date().toISOString(),von:isoDay(doNext),bis:isoDay(doNext),detail:"Urlaub – Demo"},
    demoMsg:{id:"m-demo",maId:"enno-sandmark",name:"Enno Sandmark",from:"dispo",
      text:"Willkommen in der neuen Josan-App! Bitte bestätige deinen Wochenplan. – Disposition",
      ts:new Date().toISOString(),rd:true,rm:false}};}
