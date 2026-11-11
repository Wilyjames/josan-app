# Fabrique une App.jsx corrigée HORS dépôt : remplacements ligne pour ligne, trouvés par leur contenu.
import sys, json
src, dst = sys.argv[1], sys.argv[2]
nur = set(sys.argv[3:])  # fautes à appliquer (vide = toutes)
L = open(src, encoding="utf8").read().split("\n")
n0 = len(L)
P = [
 ("P030-1", "    try{return entscheidungenFuer(drole,menueWelt).filter(Boolean).map(e=>({id:e.id,titel:tt(e.text),",
            "id:e.id,titel:tt(e.text),", "id:e.id,nichtGemessen:!!e.nichtGemessen,titel:tt(e.text),"),
 ("P043-1", 'import { postfachMaterial } from "../modules/dateien/logic.js";',
            'import { postfachMaterial } from "../modules/dateien/logic.js";',
            'import { postfachMaterial } from "../modules/dateien/logic.js"; import { betragFormat } from "../modules/dateien/postfachGeld.js"; import { readFromKarte as kastenKarte } from "../data/backendFlag.js";   /* P043-1 : alias — App.jsx peut importer readFromKarte ailleurs (Lot C F5) sans doublon */'),
 ("P043-1", "        const leer=!kf.anfragen.length&&!tbs.length&&!(pauschalAnteil>0);",
            "const leer=!kf.anfragen.length&&!tbs.length&&!(pauschalAnteil>0);",
            'const leer=!kf.anfragen.length&&!tbs.length&&!(pauschalAnteil>0); const kEuro=(kastenKarte()||{}).kasten_kraftstoff_betrag==="ein"?betragFormat(drole,euro):euro;   // P043-1 : interrupteur kasten_kraftstoff_betrag (AUS par défaut = euro, l\'écran d\'aujourd\'hui) ; EIN = la règle du Baustellen-Postfach (postfachGeld.js) vaut aussi ici'),
 ("P043-1", '                <span className="k2-fuelsum-sep">·</span><b>{euro(kf.betrag)}</b>', "{euro(kf.betrag)}", "{kEuro(kf.betrag)}"),
 ("P043-1", "                <b>{euro(pauschalAnteil)}</b>", "{euro(pauschalAnteil)}", "{kEuro(pauschalAnteil)}"),
 ("P043-1", '                  {t.belegBetrag!=null?<em className="fns"> · {euro(t.belegBetrag)}</em>:t.betragGesendet!=null?<em className="fns"> · {euro(t.betragGesendet)}</em>:null}',
            "{euro(t.belegBetrag)}</em>:t.betragGesendet!=null?<em className=\"fns\"> · {euro(t.betragGesendet)}", "{kEuro(t.belegBetrag)}</em>:t.betragGesendet!=null?<em className=\"fns\"> · {kEuro(t.betragGesendet)}"),
 ("P025-F3", None, 'details:krankIstDetails(kk,{auswirkungen:(impK.betroffen||[]).map(b=>tt(b.text))}),gefahr:true,okLabel:tt("Ja, bestätigen")',
            'details:krankIstDetails(kk,{auswirkungen:(impK.betroffen||[]).map(b=>tt(b.text))}),gefahr:kk.length>0||(impK.betroffen||[]).length>0,okLabel:tt("Ja, bestätigen")'),
 ("P087-F6", "          <NotificationBell who={glockeWer} toast={props.toast} stammdaten={data&&data.stammdaten}",
            "stammdaten={data&&data.stammdaten}", "stammdaten={data&&data.stammdaten} wochen={data&&data.weeks}"),
 ("F39", None, 'const TeamChat=faul(()=>import("../modules/dispoteam/components/TeamChat.jsx"));',
            'const TeamChat=faul(()=>import("../modules/dispoteam/components/TeamChat.jsx")); import { usePostfachUngelesen } from "../modules/dispoteam/komm/postfachZahl.js";   /* F39 (P067-3) */'),
 ("F39", '  const unread=msgs.filter(m=>m.from==="ma"&&!m.rd&&topics.includes(msgTopic(m))&&!vorStichtag(m.ts)).length;',
            'const unread=msgs.filter(m=>m.from==="ma"&&!m.rd&&topics.includes(msgTopic(m))&&!vorStichtag(m.ts)).length;',
            'const postUngelesen=usePostfachUngelesen(drole,((dispoIch(props.account?.email,props.dispoProfiles)||{}).id)||(props.account&&props.account.id)||null); const unreadMa=msgs.filter(m=>m.from==="ma"&&!m.rd&&topics.includes(msgTopic(m))&&!vorStichtag(m.ts)).length; const unread=unreadMa+postUngelesen;   // F39 (P067-3 / H10) : le non-lu du menu compte aussi les fils d\'Abteilung, comme la pastille « Postfach » de Team (même source : postfachZahl.js)'),
 ("F39", None, "antraege={props.antraege} week={week} ziel={oeffneZiel} postIch=",
            "antraege={props.antraege} week={week} ziel={oeffneZiel} fokusKonvId={chatZiel} onFokusVerbraucht={()=>setChatZiel(null)} postIch="),
 ("P100-12", "  const ortErsetzenNaechst=useRef(false);", "const ortErsetzenNaechst=useRef(false);",
            "const ortErsetzenNaechst=useRef(false);const ortObjektFolgt=useRef(null);   /* P100-12 : la vue dont la Personalakte s ouvre au rendu suivant (une seule entrée d historique) */"),
 ("P100-12", "    const ersetzen=!ortGeschrieben.current||ortErsetzenNaechst.current;ortErsetzenNaechst.current=false;", "const ersetzen=!ortGeschrieben.current||ortErsetzenNaechst.current;ortErsetzenNaechst.current=false;",
            'const folgt=ortObjektFolgt.current,folgtHier=!!folgt&&(ortPfad+"/").startsWith("/"+folgt+"/"),folgtDa=folgtHier&&ortPfad.includes("/person-");if(folgt&&(!folgtHier||folgtDa))ortObjektFolgt.current=null;const ersetzen=!ortGeschrieben.current||ortErsetzenNaechst.current||folgtDa;ortErsetzenNaechst.current=false;   /* P100-12 : l adresse de la personne REMPLACE celle de l écran qu on vient d ouvrir pour elle */'),
 ("P100-12", '          if(z&&z.personId&&v==="bestaetigungen")setPersonZiel({id:z.personId,t:Date.now()});}}/>}', 'if(z&&z.personId&&v==="bestaetigungen")setPersonZiel({id:z.personId,t:Date.now()});}}/>}',
            'if(z&&z.personId&&v==="bestaetigungen"){setPersonZiel({id:z.personId,t:Date.now()});if(view!==v)ortObjektFolgt.current=v;   /* P100-12 */}}}/>}'),
 ("P100-13", '  const[busy,setBusy]=useState(false);const[err,setErr]=useState("");', 'const[busy,setBusy]=useState(false);const[err,setErr]=useState("");',
            'const[busy,setBusy]=useState(false);const[err,setErr]=useState("");useEffect(()=>{const esc=(e)=>{if(e.key==="Escape"||e.key==="Esc")onClose&&onClose();};window.addEventListener("keydown",esc);return()=>window.removeEventListener("keydown",esc);},[onClose]);   /* P100-13 : « Passwort ändern » se ferme à Échap (même geste que la feuille Antrag) */'),
 ("P100-13", '    <div className="modal">', '<div className="modal">', '<div className="modal" role="dialog" aria-modal="true" aria-label={tt("Passwort ändern")}>'),
 ("VIDEO-28", '    const a=await frage({titel:tt("Benachrichtigungen aktivieren"),', 'frage({titel:tt("Benachrichtigungen aktivieren"),',
            'frage({titel:tt("Benachrichtigungen aktivieren"),gefahr:false,   /* Vidéo n°28 : allumer les avis n est pas une suppression — « ? » et bouton primaire */'),
 ("P083-W2", None, "tueren={{gehZu:(z)=>{if(!z)return;if(z.dokument){setMaDokId(z.dokument);return;}",
            "tueren={{gehZu:(z)=>{if(!z)return;if(!z.dokument&&!z.tab&&!z.bereich&&!z.modal&&!z.weekTag&&z.block==null)return false;/* P083-W2 : une cible que cette porte ne sait pas ouvrir se dit (false = refus, auftragLauf) */if(z.dokument){setMaDokId(z.dokument);return;}"),
 ("P041-V1", None, 'anlegen={props.addWeek?(mon)=>{props.addWeek(mon);go("plan");}:null}/>}',
            'anlegen={props.addWeek&&darfSchreiben("plan",drole,(data.stammdaten&&data.stammdaten.schreibrechte)||null)?(mon)=>{props.addWeek(mon);go("plan");}:null}/>}'),
 ("P041-V2", "  const rows=grid.rows.filter(r=>r.name.toLowerCase().includes(q.toLowerCase()));", "const rows=grid.rows.filter(r=>r.name.toLowerCase().includes(q.toLowerCase()));",
            'const qn=q.trim().replace(/\\s+/g," ").toLowerCase();const rows=grid.rows.filter(r=>String(r.name||"").replace(/\\s+/g," ").toLowerCase().includes(qn));'),
 ("P023-F2", None, '{onZiel&&<> <button className="linkbtn" onClick={()=>onZiel({view:"fuel"})}>{tt("→ Kraftstoff")}</button></>}</div>',
            '{onZiel&&ansichtenVon(drole||"").includes("fuel")&&<> <button className="linkbtn" onClick={()=>onZiel({view:"fuel"})}>{tt("→ Kraftstoff")}</button></>}</div>'),
 ("P045-2", None, 'tt(teTyp==="krank"?"Erfasst — wartet auf Entscheidung (Einsatzleitung oder Geschäftsführung)":"Erfasst — wartet auf Entscheidung (Geschäftsführung, Verwaltung oder Lohnbuchhaltung)"));',
            'tt("Erfasst — wartet auf Entscheidung")+(w=>w?" ("+w+")":"")(antragEntscheiderWort(teTyp)));'),
 ("P045-2", 'import { postfachMaterial } from "../modules/dateien/logic.js";', 'import { postfachMaterial } from "../modules/dateien/logic.js";',
            'import { postfachMaterial } from "../modules/dateien/logic.js"; import { antragEntscheiderWort } from "../modules/antraege/logic.js";   /* P045-2 : sur cette ligne (la l.593 du même module est réécrite par le Lot C) */'),
 ("P021-F4", None, '<span className="b w150">{e?e.name:id}</span>', '<span className="b w150">{e?e.name:tt("Schicht nicht mehr im Plan")}</span>'),
 ("P021-F4", None, '${dateLabel(dayDate(e.monday,e.tag))}`:""}</span>{/* AUD-D07-G2-002 (04.11.2026) : le jour porte sa date */}',
            '${dateLabel(dayDate(e.monday,e.tag))}`:`${tt("Woche")} ${String(id).split("_")[0]}`}</span>{/* AUD-D07-G2-002 (04.11.2026) : le jour porte sa date */}'),
]
out = []
for faute, ganz, alt, neu in P:
    if nur and faute not in nur: continue
    tr = [i for i, z in enumerate(L) if (z == ganz if ganz is not None else alt in z)]
    assert len(tr) == 1, (faute, alt[:50], len(tr))
    i = tr[0]; assert L[i].count(alt) == 1, (faute, alt[:50])
    vor = L[i]; L[i] = L[i].replace(alt, neu); assert "\n" not in L[i]
    out.append({"faute": faute, "zeile": i + 1, "avant": vor, "apres": L[i]})
assert len(L) == n0
open(dst, "w", encoding="utf8").write("\n".join(L))
json.dump(out, open(dst + ".json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(dst, n0, [(o["faute"], o["zeile"]) for o in out])
