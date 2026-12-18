// 18.12.2026 PRIORITÄT 1 — panel Mitarbeiter (stammdaten:ma_anlage_1218, AUS) posé dans StammdatenSchirm.jsx : l import des
// voisins (maAnlage.js, MaNameFeld, GeburtstagFeld, MaEntwurf), une ligne d état (brouillon, updM, anlegenMitName, clic capté du
// « + Mitarbeiter » du haut — sa ligne porte un mot ramené par NOMS-4, elle reste intacte) et les endroits sous la clé (Name,
// Geburtstag, E-Mail, inviteMA, einladbare, Einladen, Erneut senden, « + Mitarbeiter » du bas). Délibéré, derrière la clé. Comme
// _1213-konten-stamm.js : ramenés à la forme d avant (chacun exactement 1 fois), PUIS le reste est jugé octet pour octet.
export const MA_ANLAGE_1218_STAMM_TEXT = [
  { neu: " import { LINK_ERSETZT, ausstehendAbwarten, ausstehendMerken, einladenSperre, ficheNachSchreiben, maAnlageAn } from \"./maAnlage.js\"; import MaNameFeld from \"./MaNameFeld.jsx\"; import GeburtstagFeld from \"./GeburtstagFeld.jsx\"; import MaEntwurf from \"./MaEntwurf.jsx\"; /* 18.12 PRIORITÄT 1 : stammdaten:ma_anlage_1218 (AUS) — maAnlage.js */",
    alt: "", anzahl: 1 },
  { neu: "\n  const[maEntwurf,setMaEntwurf]=useState(null);const maAnlage=maAnlageAn();const maAnlageKlick=(e)=>{const z=e.target&&e.target.closest&&e.target.closest('[data-anker=\"verwaltung-stamm-nouveau-mitarbeiter\"]');if(!z||z.disabled)return;e.preventDefault();e.stopPropagation();setMaEntwurf(\"\");};const updM=(id,f,v)=>ausstehendMerken(upd(id,f,v),{id,feld:f,wert:f===\"tel\"?normTel(v):v});const anlegenMitName=(name)=>{const m=neuerMitarbeiterMitSpur();if(!m)return null;const alt=m.name;m.name=name;setMaSuche(\"\");const p=ausstehendMerken(stammNeueFiche.schreiben(m,()=>mitarbeiterSchreiben(frisch=>({...frisch,mitarbeiter:(frisch.mitarbeiter||[]).some(x=>x&&x.id===m.id)?(frisch.mitarbeiter||[]).map(x=>x&&x.id===m.id&&x.name===alt?{...x,name}:x):[...(frisch.mitarbeiter||[]),m]}))).then(()=>true,e=>{toast(tt(schreibFehlerText(e)),\"err\");return false;}),{id:m.id,feld:\"name\",wert:name});p.then(ok=>{if(ok&&alt!==name)Promise.resolve(logEreignis({domaene:\"stammdaten\",aktion:\"mitarbeiter_geaendert\",ref:m.id,vorher:alt,nachher:name,details:{feld:\"name\",name}})).catch(()=>{});});stammMaZeileSofort(m.id);neueFicheZeigen(m.id);setMaEntwurf(null);return p;}; /* 18.12 PRIORITÄT 1 : stammdaten:ma_anlage_1218 (AUS) — maAnlage.js */",
    alt: "", anzahl: 1 },
  { neu: "return <div className=\"ma-suche\" style={{display:\"flex\",gap:8,alignItems:\"center\",flexWrap:\"wrap\",margin:\"0 0 10px\"}} onClickCapture={maAnlage?maAnlageKlick:undefined}>",
    alt: "return <div className=\"ma-suche\" style={{display:\"flex\",gap:8,alignItems:\"center\",flexWrap:\"wrap\",margin:\"0 0 10px\"}}>", anzahl: 1 },
  { neu: "          {maAnlage&&maEntwurf!=null?<MaEntwurf anlegen={anlegenMitName} abbrechen={()=>setMaEntwurf(null)}/>:null}{maSuche.trim()?<span className=\"muted\" style={{fontSize:\"var(--fs-md)\"}}>{n} / {alle}</span>:null}",
    alt: "          {maSuche.trim()?<span className=\"muted\" style={{fontSize:\"var(--fs-md)\"}}>{n} / {alle}</span>:null}", anzahl: 1 },
  { neu: "onClick={maAnlage?()=>setMaEntwurf(\"\"):add}>{tt(\"+ Mitarbeiter\")}</button>:null}",
    alt: "onClick={add}>{tt(\"+ Mitarbeiter\")}</button>:null}", anzahl: 1 },
  { neu: "{maAnlage?<MaNameFeld wert={m.name} darf={maDarf&&personalaktenDarf} speichern={v=>updM(m.id,\"name\",v)} melden={t=>toast(tt(t),\"warn\")}/>:<StammTextFeld className=\"inp cell\" wert={m.name} title={m.name} disabled={!maDarf||!personalaktenDarf} onSpeichern={v=>upd(m.id,\"name\",v)}/>}",
    alt: "<StammTextFeld className=\"inp cell\" wert={m.name} title={m.name} disabled={!maDarf||!personalaktenDarf} onSpeichern={v=>upd(m.id,\"name\",v)}/>", anzahl: 1 },
  { neu: "{maAnlage?<GeburtstagFeld className=\"inp cell\" disabled={!maDarf} wert={m.geburtstag} heute={heuteIso()} melden={fe=>toast(tt(fe),\"err\")} schreiben={v=>updM(m.id,\"geburtstag\",v)}/>:<DatumFeld className=\"inp cell\" disabled={!maDarf} value={m.geburtstag||\"\"} onChange={e=>upd(m.id,\"geburtstag\",e.target.value)}/>}",
    alt: "<DatumFeld className=\"inp cell\" disabled={!maDarf} value={m.geburtstag||\"\"} onChange={e=>upd(m.id,\"geburtstag\",e.target.value)}/>", anzahl: 1 },
  { neu: "gefahr:true,okLabel:tt(\"Ja, ändern\")}))return;(maAnlage?updM:upd)(m.id,\"email\",v);}}/></td>",
    alt: "gefahr:true,okLabel:tt(\"Ja, ändern\")}))return;upd(m.id,\"email\",v);}}/></td>", anzahl: 1 },
  { neu: "const inviteMA=async(m)=>{if(maAnlage){await ausstehendAbwarten();m=ficheNachSchreiben(m);const sp=einladenSperre(m);if(sp)return toast&&toast(tt(sp),\"warn\");}if(!m.email)",
    alt: "const inviteMA=async(m)=>{if(!m.email)", anzahl: 1 },
  { neu: "const einladbare=(sd.mitarbeiter||[]).filter(m=>[\"einladbar\",\"erneut\"].includes(einladeStand(m).st)&&!(maAnlage&&einladenSperre(m)));",
    alt: "const einladbare=(sd.mitarbeiter||[]).filter(m=>[\"einladbar\",\"erneut\"].includes(einladeStand(m).st));", anzahl: 1 },
  { neu: "return(<button className=\"btn-ghost sm\" disabled={busyK===m.id||!!sammelLauf||!!(maAnlage&&einladenSperre(m))}\n                title={maAnlage&&einladenSperre(m)?tt(einladenSperre(m)):busyK===m.id?tt(\"Die Einladung läuft gerade.\"):",
    alt: "return(<button className=\"btn-ghost sm\" disabled={busyK===m.id||!!sammelLauf}\n                title={busyK===m.id?tt(\"Die Einladung läuft gerade.\"):", anzahl: 1 },
  { neu: "title={maAnlage?tt(LINK_ERSETZT):tt(\"Erneut senden: Die Person erhält einen Link, um ihr Passwort zu setzen.\")}",
    alt: "title={tt(\"Erneut senden: Die Person erhält einen Link, um ihr Passwort zu setzen.\")}", anzahl: 1 },
];
