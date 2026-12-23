// 18.12.2026 PRIORITÄT 1 — panel Mitarbeiter (stammdaten:ma_anlage_1218, AUS) posé dans StammdatenSchirm.jsx : l import des
// voisins (maAnlage.js, MaNameFeld, GeburtstagFeld, MaEntwurf), une ligne d état (brouillon, updM, anlegenMitName, einladenNachSchreiben, clic capté localement (onClickCapture : div de recherche, enveloppe display:contents du bouton du bas (AN seulement), cellule Konto — aucun écouteur global, banc ladewache ⑦) des
// deux « + Mitarbeiter » — leurs lignes restent intactes : NOMS-4, sim5, k4) et les endroits sous la clé (Name,
// Geburtstag, E-Mail, einladbare, Einladen, Erneut senden ; inviteMA intact). Délibéré, derrière la clé. Comme
// _1213-konten-stamm.js : ramenés à la forme d avant (chacun exactement 1 fois), PUIS le reste est jugé octet pour octet.
export const MA_ANLAGE_1218_STAMM_TEXT = [
  { neu: "return <div className=\"ma-suche\" style={{display:\"flex\",gap:8,alignItems:\"center\",flexWrap:\"wrap\",margin:\"0 0 10px\"}} onClickCapture={maAnlage?maAnlageKlick:undefined}>",
    alt: "return <div className=\"ma-suche\" style={{display:\"flex\",gap:8,alignItems:\"center\",flexWrap:\"wrap\",margin:\"0 0 10px\"}}>", anzahl: 1 },
  { neu: "{maDarf?(x=>maAnlage?<span style={{display:\"contents\"}} onClickCapture={maAnlageKlick}>{x}</span>:x)(<button className=\"btn-addp\" style={{marginTop:10}} onClick={add}>{tt(\"+ Mitarbeiter\")}</button>):null}",
    alt: "{maDarf?<button className=\"btn-addp\" style={{marginTop:10}} onClick={add}>{tt(\"+ Mitarbeiter\")}</button>:null}", anzahl: 1 },
  { neu: "{(isAdmin||darfEinladen)&&<td data-lbl={tt(\"Konto\")} onClickCapture={maAnlage?maEinladenKlick(m):undefined}>{(()=>{",
    alt: "{(isAdmin||darfEinladen)&&<td data-lbl={tt(\"Konto\")}>{(()=>{", anzahl: 1 },
  { neu: " import { LINK_ERSETZT, ausstehendAbwarten, ausstehendMerken, einladenSperre, ficheNachSchreiben, maAnlageAn } from \"./maAnlage.js\"; import MaNameFeld from \"./MaNameFeld.jsx\"; import GeburtstagFeld from \"./GeburtstagFeld.jsx\"; import MaEntwurf from \"./MaEntwurf.jsx\"; /* 18.12 PRIORITÄT 1 : stammdaten:ma_anlage_1218 (AUS) — maAnlage.js */",
    alt: "", anzahl: 1 },
  { neu: " const[maEntwurf,setMaEntwurf]=useState(null);const maAnlage=maAnlageAn();const maAnlageKlick=(e)=>{const b=e.target&&e.target.closest&&e.target.closest(\"button\");if(!b||b.disabled||b.textContent.trim()!==tt(\"+ Mitarbeiter\"))return;e.preventDefault();e.stopPropagation();setMaEntwurf(\"\");};const maEinladenKlick=(m)=>(e)=>{const b=e.target&&e.target.closest&&e.target.closest(\"button\");if(!b||b.disabled||b.getAttribute(\"data-anker\")!==\"master-einladen\")return;e.preventDefault();e.stopPropagation();einladenNachSchreiben(m);};const einladenNachSchreiben=async(m)=>{await ausstehendAbwarten();const f=ficheNachSchreiben(m);const sp=einladenSperre(f);if(sp)return toast&&toast(tt(sp),\"warn\");return inviteMA(f);};const updM=(id,f,v)=>ausstehendMerken(upd(id,f,v),{id,feld:f,wert:f===\"tel\"?normTel(v):v});const anlegenMitName=(name)=>{const m=neuerMitarbeiterMitSpur();if(!m)return null;const alt=m.name;m.name=name;setMaSuche(\"\");const p=ausstehendMerken(stammNeueFiche.schreiben(m,()=>mitarbeiterSchreiben(frisch=>({...frisch,mitarbeiter:(frisch.mitarbeiter||[]).some(x=>x&&x.id===m.id)?(frisch.mitarbeiter||[]).map(x=>x&&x.id===m.id&&x.name===alt?{...x,name}:x):[...(frisch.mitarbeiter||[]),m]}))).then(()=>true,e=>{toast(tt(schreibFehlerText(e)),\"err\");return false;}),{id:m.id,feld:\"name\",wert:name});p.then(ok=>{if(ok&&alt!==name)Promise.resolve(logEreignis({domaene:\"stammdaten\",aktion:\"mitarbeiter_geaendert\",ref:m.id,vorher:alt,nachher:name,details:{feld:\"name\",name}})).catch(()=>{});});stammMaZeileSofort(m.id);neueFicheZeigen(m.id);setMaEntwurf(null);return p;}; /* 18.12 PRIORITÄT 1 : stammdaten:ma_anlage_1218 (AUS) — maAnlage.js */",
    alt: "", anzahl: 1 },
  { neu: "          {maAnlage&&maEntwurf!=null?<MaEntwurf anlegen={anlegenMitName} abbrechen={()=>setMaEntwurf(null)}/>:null}{maSuche.trim()?<span className=\"muted\" style={{fontSize:\"var(--fs-md)\"}}>{n} / {alle}</span>:null}",
    alt: "          {maSuche.trim()?<span className=\"muted\" style={{fontSize:\"var(--fs-md)\"}}>{n} / {alle}</span>:null}", anzahl: 1 },
  { neu: "{maAnlage?<td data-lbl={tt(\"Name\")}><MaNameFeld wert={m.name} darf={maDarf&&personalaktenDarf} speichern={v=>updM(m.id,\"name\",v)} melden={t=>toast(tt(t),\"warn\")}/><BearbeitetGerade art=\"mitarbeiter\" id={m.id} ich={maDarf&&maFokus===m.id}/></td>:<td data-lbl={tt(\"Name\")}><StammTextFeld className=\"inp cell\" wert={m.name} title={m.name} disabled={!maDarf||!personalaktenDarf} onSpeichern={v=>upd(m.id,\"name\",v)}/><BearbeitetGerade art=\"mitarbeiter\" id={m.id} ich={maDarf&&maFokus===m.id}/></td>}",
    alt: "<td data-lbl={tt(\"Name\")}><StammTextFeld className=\"inp cell\" wert={m.name} title={m.name} disabled={!maDarf||!personalaktenDarf} onSpeichern={v=>upd(m.id,\"name\",v)}/><BearbeitetGerade art=\"mitarbeiter\" id={m.id} ich={maDarf&&maFokus===m.id}/></td>", anzahl: 1 },
  { neu: "{maAnlage?<GeburtstagFeld className=\"inp cell\" disabled={!maDarf} wert={m.geburtstag} heute={heuteIso()} melden={fe=>toast(tt(fe),\"err\")} schreiben={v=>updM(m.id,\"geburtstag\",v)}/>:<DatumFeld className=\"inp cell\" disabled={!maDarf} value={m.geburtstag||\"\"} onChange={e=>upd(m.id,\"geburtstag\",e.target.value)}/>}",
    alt: "<DatumFeld className=\"inp cell\" disabled={!maDarf} value={m.geburtstag||\"\"} onChange={e=>upd(m.id,\"geburtstag\",e.target.value)}/>", anzahl: 1 },
  { neu: "gefahr:true,okLabel:tt(\"Ja, ändern\")}))return;(maAnlage?updM:upd)(m.id,\"email\",v);}}/></td>",
    alt: "gefahr:true,okLabel:tt(\"Ja, ändern\")}))return;upd(m.id,\"email\",v);}}/></td>", anzahl: 1 },
  { neu: "const einladbare=(sd.mitarbeiter||[]).filter(m=>[\"einladbar\",\"erneut\"].includes(einladeStand(m).st)&&!(maAnlage&&einladenSperre(m)));",
    alt: "const einladbare=(sd.mitarbeiter||[]).filter(m=>[\"einladbar\",\"erneut\"].includes(einladeStand(m).st));", anzahl: 1 },
  { neu: "return(<button className=\"btn-ghost sm\" disabled={busyK===m.id||!!sammelLauf||!!(maAnlage&&einladenSperre(m))}\n                title={maAnlage&&einladenSperre(m)?tt(einladenSperre(m)):busyK===m.id?tt(\"Die Einladung läuft gerade.\"):",
    alt: "return(<button className=\"btn-ghost sm\" disabled={busyK===m.id||!!sammelLauf}\n                title={busyK===m.id?tt(\"Die Einladung läuft gerade.\"):", anzahl: 1 },
  { neu: "title={maAnlage?tt(LINK_ERSETZT):tt(\"Erneut senden: Die Person erhält einen Link, um ihr Passwort zu setzen.\")}",
    alt: "title={tt(\"Erneut senden: Die Person erhält einen Link, um ihr Passwort zu setzen.\")}", anzahl: 1 },
  // P7-LOHN 23.12.2026 — hors clé, ajouté exprès : la boîte « Mitarbeiter entfernen? » dit si la personne est krank ce jour-là (EFZG § 8 ; lohn/krankAmAustritt.js)
  { neu: " import { krankAmAustrittHinweis } from \"../lohn/krankAmAustritt.js\";",
    alt: "", anzahl: 1 },
  { neu: "const krankHinweis=await krankAmAustrittHinweis(m,stichtag);",
    alt: "", anzahl: 1 },
  { neu: "+(krankHinweis?\"\\n\"+krankHinweis:\"\")",
    alt: "", anzahl: 1 },
  { neu: "<StammKopf sd={sd} tt={tt} darf=",   // Z5 23.12 : l en-tête nomme les Kunden sans LNW-Typ que le menu compte
    alt: "<StammKopf tt={tt} darf=", anzahl: 1 },
];
