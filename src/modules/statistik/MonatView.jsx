/* eslint-disable react-hooks/exhaustive-deps -- T36 : même régime qu’App.jsx (ligne 1), le corps de MonatView y est identique */
// ============================================================
// T36 · W2 (train 38, M3.app37) — l'écran « Monat & Statistik », SORTI d'App.jsx à comportement ÉGAL.
// Le corps de la fonction est octet pour octet celui d'App.jsx l.12527–12677 (@43b68e8528 + W1) ; chaque nom libre se
// résout vers la même source. Preuves : src/__tests__/t36/e1-monat-*, e2-monat-*.
// Empty, I, Kpi et Sec restent déclarés dans App.jsx et en sont importés (cycle ESM sain : rien n'est lu à
// l'évaluation du module). App.jsx importe cet écran à la l.12527 et le réexporte à la l.12528.
// ============================================================
import React from "react";
import { tt } from "../../i18n.js";
import { dayDate, isoDay, monthKey, monthLabel, quartalLabel } from "../../lib/dates.js";
import { clean, fmtH, namensSchluessel } from "../../lib/format.js";
import { isSakraFn } from "../../lib/lohn.js";
import { ansichtenVon } from "../../lib/roles.js"; import { istStundenJeMitarbeiter, istVonQuelle } from "./istStunden.js"; import { monatIstAn } from "./monatSchalter.js";   // F2 (train 41, BA-07 F9) : la colonne « Ist h », AUS par défaut
import { allEinsaetze, geplanteSchicht } from "../../lib/woche.js";
import { C } from "../../styles.js";
import MonatsAbschluss from "../abschluss/components/MonatsAbschluss.jsx";
import { gfCockpitPeriodeAn } from "../koordination/gfPeriode.js";   // reprise 19.11 : la ligne « Gesamt » porte GF-06 en prod (clé gf:cockpit_periode, interdite, éteinte) — même source qu'App.jsx
import { Empty, I, Kpi, Sec } from "../../legacy/App.jsx";
const {useEffect,useMemo,useState}=React;

export function MonatView({data,drole,toast,goto,ist=null,befund=null,   /* BA-07 F9 : l’Ist à côté du plan (heures seules, aucun montant) */
  // n°5 (27.10.2026) : ni `ist` ni `befund` — aucun montant ne se calcule ici.
  }){
  const sd=data.stammdaten;
  // n°5 (27.10.2026) : plus de `befundKarteHier` ici — aucun montant ne se calcule dans Monat & Statistik.
  const all=useMemo(()=>allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date&&e.wirk.zaehlt),[data]);
  // n°188 — meme motif qu au Lohn-Monat : la barre des mois se construit sur
  // ce qui est PLANIFIE, le calcul reste sur ce qui COMPTE.
  const monatsQuelle=useMemo(()=>allEinsaetze(data).map(e=>({...e,date:dayDate(e.monday,e.tag)})).filter(e=>e.date&&geplanteSchicht(e)),[data]);
  // ------------------------------------------------------------
  //  02.09.2026 — LE MOIS DANS LEQUEL ON VIT DOIT S'OUVRIR (décision de
  //  Proprietaire, K-1417). Il a vu la barre sauter d'août à décembre et l'a dit ;
  //  puis il a posé lui-même la bonne hypothèse : « je ne sais pas si c est
  //  parcequ il ya que des datens pour ces mois la..si c est le cas c est que
  //  c est normal ». Reproduit dans son navigateur, sa session : août → ›
  //  décembre → › janvier. C'est vrai, et c'est la vérité des données —
  //  septembre, octobre et novembre 2026 ne portent aucune Schicht planifiée.
  //
  //  Ce qui restait faux : le mois COURANT était donc inatteignable tant qu'il
  //  était vide. On ne pouvait pas ouvrir le mois où l'on est, ni y lire le
  //  zéro qui est la réponse juste. Il entre donc TOUJOURS dans la barre. Les
  //  mois vides du PASSÉ, eux, restent absents : la barre dit ce qui a eu
  //  lieu, plus le mois d'aujourd'hui.
  //
  //  L'atterrissage ne bouge pas — on arrive là où l'on arrivait hier : le
  //  mois courant s'il porte des données, sinon le premier mois qui en porte.
  //  Sinon l'écran s'ouvrirait sur un mois vide et l'on croirait tout perdu.
  // ------------------------------------------------------------
  const monateMitDaten=useMemo(()=>[...new Set(monatsQuelle.map(e=>monthKey(e.date)))].sort(),[monatsQuelle]);
  const monatJetzt=monthKey(new Date());
  const months=useMemo(()=>monateMitDaten.includes(monatJetzt)?monateMitDaten:[...monateMitDaten,monatJetzt].sort(),[monateMitDaten,monatJetzt]);
  const[mk,setMk]=useState(()=>monateMitDaten.includes(monatJetzt)?monatJetzt:(monateMitDaten[0]||monatJetzt));
  const[mode,setMode]=useState("monat");
  useEffect(()=>{if(months.length&&!months.includes(mk))setMk(months[0]);},[months.join("|")]);
  const list=mode==="quartal"?all:all.filter(e=>monthKey(e.date)===mk);
  const agg=useMemo(()=>{
    const perMA={},perFn={},perB={},status={};let net=0,kritisch=0,autoN=0;
    const dk={};
    list.forEach(e=>{net+=e.net;if(e.kritisch)kritisch++;if(e.auto)autoN++;
      // 27.10.2026 — liste des modules n°5. Proprietaire : « pk devrais il recalculer
      // la paie alors que le lohn le fait deja? ». Ici se comptent Einsätze et
      // heures ; l'argent du mois (un seul agrégateur, `berechneLohnMonat`) se lit au Lohn (automatisch).
      // n°321 : « Aktive Mitarbeiter » se compte par PERSONNE. Un homme écrit
      // de deux façons faisait deux lignes et deux têtes dans le KPI.
      const nK=namensSchluessel(e.name);
      const A=perMA[nK]=perMA[nK]||{count:0,net:0,name:""};if(!A.name&&clean(e.name))A.name=e.name;A.count++;A.net+=e.net;
      if(e.funktion){const F=perFn[e.funktion]=perFn[e.funktion]||{count:0,net:0};F.count++;F.net+=e.net;}
      const B=perB[e.baustelle]=perB[e.baustelle]||{count:0,net:0};B.count++;B.net+=e.net;
      if(e.status)status[e.status]=(status[e.status]||0)+1;
      if(e.gm){const k=e.gm+"|"+isoDay(e.date);(dk[k]=dk[k]||0),dk[k]++;}});
    const doppel=Object.values(dk).filter(n=>n>1).length;
    return{perMA,perFn,perB,status,net,kritisch,autoN,doppel,count:list.length,
      maN:Object.keys(perMA).length};},[list,sd]); const istAn=monatIstAn(); const istH=useMemo(()=>(istAn?istStundenJeMitarbeiter(list,istVonQuelle(befund,ist)):{perMA:{}}),[istAn,list,ist,befund]);   /* F2 (BA-07 F9) : heures seules, aucun montant */
  const mi=months.indexOf(mk); const kannLohn=!!goto&&ansichtenVon(drole).includes("lohnauto");   // n°5 : aucun montant ici, donc plus de garde LOHN_JE_PERSON à tenir ; la tuile « Lohnsumme » mène au Lohn à qui l'a
  const maxFn=Math.max(1,...Object.values(agg.perFn).map(x=>x.net));
  return(<div className="co-monat">
    <div className="plan-toolbar">
      <div className="seg2">
        <button className={mode==="monat"?"on":""} onClick={()=>setMode("monat")}>{tt("Monat")}</button>
        <button className={mode==="quartal"?"on":""} onClick={()=>setMode("quartal")}>{tt("Gesamt")}</button></div>
      {/* 05.09.2026 · S20 (CONFIRMATION KONF2) — LA TROISIÈME BARRE DES MOIS.
          Le même `div.mp` (‹ | span.mp-l | ›) vit à trois endroits ; la
          correction du matin n'en avait nommé qu'un. Une barre anonyme de plus
          suffit à faire rendre ROUGE une lecture qui tombe dessus — et à
          laisser un lecteur d'écran annoncer deux boutons sans nom. Même forme
          qu'au Lohn-Monat : le mois voisin en VALEUR (rien à traduire), la CLÉ
          du mois choisi en `title` (« 2026-09 » : celle des exports et des noms
          de fichiers). La flèche qui ne mène nulle part reste sans nom — deux
          clés neuves seraient dues au dictionnaire, et il ne s'écrit pas d'ici
          (dette nommée dans S20.fix.json). La barre « Gesamt » ci-dessous ne
          porte aucun mois : pas de clé à donner, pas de flèche à nommer.

          05.09 · 2ᵉ TOUR — LE TROU QUI RESTAIT, ET QUI A EXACTEMENT LA FORME
          DE LA CELLULE LUE ROUGE. La flèche droite se NOMMAIT sous `mi>=0`
          mais s'ACTIVAIT sous le seul `mi>=months.length-1` : quand `mk` sort
          de `months` (une donnée se recharge, le mois choisi disparaît de la
          liste — la frame avant que l'`useEffect` ci-dessus ne rattrape),
          `mi` vaut -1, la flèche est OUVERTE et SANS NOM. C'est mot pour mot
          ce que la confirmation a lu : « fleche NON gesperree, fuehrtZu=null ».
          Les deux gardes disent désormais la même chose, comme au Lohn-Monat
          (l. ~10260) : OUVERTE ⟺ NOMMÉE, par construction, dans les trois
          barres — plus jamais un bouton cliquable que personne ne peut nommer. */}
      {mode==="monat"?<div className="mp">
        <button title={mi>0?monthLabel(months[mi-1]):tt("Kein früherer Monat mit Daten")} aria-label={mi>0?monthLabel(months[mi-1]):tt("Kein früherer Monat mit Daten")} onClick={()=>setMk(months[Math.max(0,mi-1)])} disabled={mi<=0}>‹</button>
        <span className="mp-l" title={mk}>{monthLabel(mk)}</span>
        <button title={mi>=0&&mi<months.length-1?monthLabel(months[mi+1]):tt("Kein späterer Monat mit Daten")} aria-label={mi>=0&&mi<months.length-1?monthLabel(months[mi+1]):tt("Kein späterer Monat mit Daten")} onClick={()=>setMk(months[Math.min(months.length-1,mi+1)])} disabled={mi<0||mi>=months.length-1}>›</button></div>
      :<><div className="mp"><span className="mp-l">{tt("Gesamt — alle geladenen Wochen")}</span></div>{gfCockpitPeriodeAn()&&quartalLabel(data)&&<span className="fns" data-anker="monat.gesamt-zeitraum">{quartalLabel(data)}</span>}</>}
    </div>
    <div className="kpis big">
      <Kpi l={(n=>n>0?`${tt("Einsätze")} (+${n} ${tt("noch nicht konstatiert")})`:"Einsätze")((mode==="quartal"?monatsQuelle:monatsQuelle.filter(e=>monthKey(e.date)===mk)).filter(e=>!e.wirk.zaehlt).length)} v={agg.count} c={C.prim}/>
      <Kpi l="Netto-Stunden" v={fmtH(agg.net)} c={C.prim}/>
      <span data-testid="monat-lohn-im-lohn" style={{display:"contents"}}><Kpi l="Lohnsumme" v={kannLohn?tt("im Lohn →"):tt("im Lohn")} c={C.primDeep} ic={I.wallet} onOpen={kannLohn?()=>goto("lohnauto",{tab:"monat",monat:mk}):undefined}/></span>
      <Kpi l="Aktive Mitarbeiter" v={agg.maN}/>
      <Kpi l="Erfolgreich" v={agg.status["Erfolgreich"]||0} c={C.green}/>
      <Kpi l="Kritisch" v={agg.kritisch} c={agg.kritisch?C.red:C.slate}/>
      <Kpi l="Auto-Einsätze" v={agg.autoN}/>
      <Kpi l="Doppel (Gemeldet)" v={agg.doppel} c={agg.doppel?C.amber:C.slate}/>
    </div>
    <div className="cock-cols">
      <Sec n="MA" t={`Mitarbeiter (${agg.maN}) — Stunden`}>
        <div className="table-scroll"><table className="tbl">
          <thead><tr><th>{tt("Mitarbeiter")}</th><th className="r">{tt("Einsätze")}</th><th className="r">{tt("Netto h")}</th>{istAn&&<th className="r">{tt("Ist h")}</th>}</tr></thead>
          <tbody>{Object.entries(agg.perMA).sort((a,b)=>b[1].net-a[1].net).map(([n,v])=>(
            <tr key={n}><td className="b">{v.name||n}</td><td className="r">{v.count}</td>
              <td className="r pet">{fmtH(v.net)}</td>{istAn&&<td className="r" data-anker="monat.ist-h">{istH.perMA[n]?fmtH(istH.perMA[n].ist):"—"}{istH.perMA[n]&&istH.perMA[n].ohneIst?<small className="muted"> · {istH.perMA[n].ohneIst}× {tt("Plan")}</small>:null}</td>}</tr>))}</tbody></table></div>
        <div className="hint" style={{marginTop:8}}>{tt(istAn?"Netto h: Stunden aus dem Plan. Ist h: bestätigte Ist-Zeit, sonst Plan (n× Plan). Verdienst und Lohnsumme berechnet nur der Lohn (automatisch).":"Stunden aus dem Plan. Verdienst und Lohnsumme berechnet nur der Lohn (automatisch).")}</div>
      </Sec>
      <div>
        <Sec n="FN" t="FUNKTIONEN">{Object.entries(agg.perFn).sort((a,b)=>b[1].net-a[1].net).map(([fn,v])=>(
          <div key={fn} className="bar"><span className="bl">{fn}{isSakraFn(fn)&&" ⭐"}</span>
            <div className="bt"><div className="bf" style={{width:`${v.net/maxFn*100}%`,background:C.prim}}/></div>
            <span className="bv">{fmtH(v.net)}</span></div>))}
          {!Object.keys(agg.perFn).length&&<Empty>{tt("Keine Daten.")}</Empty>}</Sec>
        <Sec n="BST" t="TOP BAUSTELLEN">{Object.entries(agg.perB).sort((a,b)=>b[1].net-a[1].net).slice(0,8).map(([b,v])=>(
          <div key={b} className="drow"><span className="grow b">{b}</span>
            <span className="mono">{v.count} {tt(v.count===1?"Einsatz":"Einsätze")}</span><span className="pet mono">{fmtH(v.net)}</span></div>))}
          {!Object.keys(agg.perB).length&&<Empty>{tt("Keine Daten.")}</Empty>}</Sec>
        <Sec n="ST" t="STATUS">{Object.entries(agg.status).map(([s,n])=>(
          <span key={s} className={"st-big "+(s==="Erfolgreich"?"g":s==="Problem"?"a":s==="Ausfallschicht"?"r":"n")}>{tt(s)}: <b>{n}</b></span>))}
          {!Object.keys(agg.status).length&&<Empty>{tt("Keine Status gesetzt.")}</Empty>}</Sec>
      </div>
    </div>
    {/* ============================================================
        05.09.2026, S79 — L'ÉTAT DU MOIS, ET LA PORTE POUR LE ROUVRIR.

        MESURÉ À L'ÉCRAN (S79, 04.09) : « le rôle Teamleiter n'a AUCUNE entrée
        de menu portant Lohn-Monat/Monatsabschluss », alors que `abschluss` est
        un domaine RÉGLABLE (SCHREIB_BEREICHE, §14.2) que la Geschäftsführung
        peut lui donner. Le droit d'écrire était dynamique, la visibilité de
        l'écran statique : la porte n'existait pour personne hors des trois
        profils du standard, et le scénario S79 — Jörg rouvre 09/2026 — était
        injouable. Le banc de la matrice le déclarait pourtant déjà ainsi
        (`TUER.abschluss = ["monat"]`) : la déclaration était fausse.

        POURQUOI ICI. `monat` est dans STATS_BASE — les quatorze profils l'ont.
        L'écran ne montre RIEN de plus à qui n'a pas le droit : le panneau ne
        rend ses boutons que sous `rechteDienst.darf("abschluss", …)`, et
        l'état d'un mois (offen / geschlossen, qui a fermé) est déjà un fait de
        bureau — « la réouverture est un fait de bureau », S79.

        `nurZustand` : la CLÔTURE ne se prend pas ici. Elle photographie le
        salaire, et le salaire se calcule au Lohn-Monat ; on n'offre pas un
        bouton qui figerait une photo vide. État, photo déjà prise, et la porte
        de réouverture avec son motif obligatoire — rien de plus.
        Onglet « Gesamt » : aucun mois n'est affiché, donc aucun mois à clore.
        ============================================================ */}
    {mode==="monat"&&<MonatsAbschluss monat={mk} monatLabel={monthLabel(mk)} pruefung={null}
      lohnRes={null} drole={drole} toast={toast} goto={goto} nurZustand
      schreibRechte={(sd&&sd.schreibrechte)||null}/>}
  </div>);
}
