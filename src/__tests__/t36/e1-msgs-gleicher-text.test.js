// T36 · W3 (train 38, M3.gf38) — MsgsView sort d'App.jsx À COMPORTEMENT ÉGAL, preuve 1/2 : le TEXTE.
// La fonction est octet pour octet celle d'App.jsx @e3803489d3 (a/train38-1113, l.13650–13845), et chacun de ses noms libres se résout
// vers la MÊME source (même fichier, même export). Neutre avant le déplacement (lit App.jsx), vert après (lit le module).
// T36_FIXTURE=schreiben réécrit la fixture — à ne faire QUE sur la base, jamais après le déplacement.
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import process from "node:process";
import { analyse, APP_DATEI } from "./_analyse.js";
import { createHash } from "node:crypto";

const MODUL = "src/modules/mitteilungen/MsgsView.jsx";
const FIX = new URL("./fixtures/msgs-e1.json", import.meta.url);
// CORRECTIFS DÉCLARÉS après le déplacement (chacun sous son interrupteur AUS, chacun nommé ici mot pour mot) : E1 les
// défait avant l'empreinte. Tout le reste du corps doit rester octet pour octet celui de la base.
//   · G4.8 (komm:quittung_einmal_1130) : la quittance automatique passe par quittungAuto, qui, AUS, appelle setMsgs tel quel.
//   · A3-app-T5-03 (komm:nur_eigene_nachrichten) : `frisch` exige en plus eigeneNachricht({from:m.from,von:m.von},drole) — AUS : toujours vrai.
const RUECKBAU = [
  // 26.12 (Z3) : eine Nachricht ohne lesbare Zeit zeigt nicht « Invalid Date » ; lesbare Zeiten wie vorher.
  ['const dayKey=(ts)=>zeitOderLeer(ts,d=>d.toLocaleDateString(activeLocale(),{weekday:"long",day:"2-digit",month:"2-digit"}));', 'const dayKey=(ts)=>new Date(ts).toLocaleDateString(activeLocale(),{weekday:"long",day:"2-digit",month:"2-digit"});', 'zeitOderLeer'],
  ['{last&&<time>{zeitOderLeer(last.ts,d=>d.toLocaleDateString(activeLocale(),{day:"2-digit",month:"2-digit"}))}</time>}', '{last&&<time>{new Date(last.ts).toLocaleDateString(activeLocale(),{day:"2-digit",month:"2-digit"})}</time>}', null],
  ['</i>{zeitOderLeer(m.ts,d=>d.toLocaleTimeString(activeLocale(),{hour:"2-digit",minute:"2-digit"}))}', '</i>{new Date(m.ts).toLocaleTimeString(activeLocale(),{hour:"2-digit",minute:"2-digit"})}', null],
  // 25.12 (Z3) : chercher ne tombe plus quand une personne n'a pas de nom ; même filtre sinon.
  ['.filter(m=>!q||String(m.name||"").toLowerCase().includes(q.toLowerCase()))', '.filter(m=>!q||m.name.toLowerCase().includes(q.toLowerCase()))', null],
  // 25.12 (planung:plan_ersetzt_ungelesen_1225) : sous un plan, ceux qu'il a remplacés sans être lus — AUS ou message d'avant : rien au DOM.
  ['<PlanVorher m={m}/>', '', "PlanVorher"],
  // A5 lot 9 (23.12, clé glocke:ma_nachricht_buero_1223) : lire le fil au bureau ferme la cloche de ces messages — AUS : ne fait rien.
  ['maNachrichtWeg(msgs.filter(m=>m.maId===sel&&m.from==="ma"&&!m.rd&&vis(m)));', '', "maNachrichtWeg"],
  ['const frisch=mine&&eigeneNachricht({from:m.from,von:m.von},drole)&&(new Date()-new Date(m.ts))<30*60000;   /* A3-app-T5-03 : sous komm:nur_eigene_nachrichten="an", seul l\'auteur ; AUS = comme avant */',
   "const frisch=mine&&(new Date()-new Date(m.ts))<30*60000;", "eigeneNachricht"],
  // ST-24 (train 41, C2b) : l'ancre de banc `statistiker-mitteilungen` sur l'écran « aucun sujet » (attributs seuls, aucun comportement).
  ['      ? <div className="sec" data-anker="statistiker-mitteilungen" data-wert={drole}><div className="sec-b"><div className="hint">',
   '      ? <div className="sec"><div className="sec-b"><div className="hint">', null],
  // G4.8 (M3 vague 4, 30.11) : la quittance automatique passe par quittungAuto (komm:quittung_einmal_1130) — AUS : setMsgs appelé tel quel.
  ['    if(msgs.some(m=>m.maId===sel&&m.from==="ma"&&!m.rd&&vis(m))){const gelesen=m=>(m.maId===sel&&m.from==="ma"&&vis(m)?{...m,rd:true}:m);   /* G4.8 : sous komm:quittung_einmal_1130, une quittance refusée (hors ligne) ne se rejoue pas en boucle ; AUS = comme avant */\n      quittungAuto(quittRef,"msgs:"+sel,msgs,msgs.map(gelesen),()=>setMsgs(p=>(p||[]).map(gelesen)));}',
   '    if(msgs.some(m=>m.maId===sel&&m.from==="ma"&&!m.rd&&vis(m)))\n      setMsgs(p=>(p||[]).map(m=>m.maId===sel&&m.from==="ma"&&vis(m)?{...m,rd:true}:m));', "quittungAuto"],
  ['  const quittRef=useRef(null);useEffect(()=>{if(!sel)return;', '  useEffect(()=>{if(!sel)return;', null],
  // Z1 F5b (13.12, clé zwilling:modul_verhalten_1213) : le panneau du Zwilling posé dans la racine (AUS : rien rendu) — retiré avant l'empreinte.
  ['<MsgsZwillingPanel msgs={msgs} mitarbeiter={mas} weeks={data.weeks} sichtbar={vis} oeffnen={(id)=>{setSel(id);setMobV("thread");}}/>', '', "MsgsZwillingPanel"],
  // Z1 F5b groupe « aufgaben » (13.12, même clé) : « Als Aufgabe anlegen » par anfrage ouverte, posé juste après — retiré avant l'empreinte.
  ['<AnfrageAufgabenZwilling msgs={msgs} mitarbeiter={mas} weeks={data.weeks} sichtbar={vis} drole={drole} schreibRechte={brettRechte} toast={toast}/>', '', "AnfrageAufgabenZwilling"],
  // Q10 (13.12, ordre Z1) : un NOM ACCESSIBLE sur deux boutons à icône seule (attributs seuls, aucun comportement) —
  // défaits ici mot pour mot : le reste du corps doit rester l'empreinte de la base.
  ['<button className="linkbtn" aria-label={tt("Abbrechen")} onClick={()=>setEditId(null)}>✕</button>', '<button className="linkbtn" onClick={()=>setEditId(null)}>✕</button>', null],
  ['<button className="btn-prim sendbtn" aria-label={tt("Senden")} title={tt("Senden")} onClick={send}>{I.send}</button>', '<button className="btn-prim sendbtn" onClick={send}>{I.send}</button>', null],
];
const roh = analyse("MsgsView", MODUL);
const a = (() => {
  let text = roh.text; const aufloesung = { ...roh.aufloesung };
  for (const [neu, alt, name] of RUECKBAU) {
    if (text.includes(neu)) { text = text.replace(neu, alt); delete aufloesung[name]; }
  }
  return { ...roh, text, aufloesung, sha: createHash("sha256").update(text).digest("hex") };
})();
if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify({ sha: a.sha, zeilen: a.text.split("\n").length, aufloesung: a.aufloesung }, null, 1) + "\n");
const soll = JSON.parse(readFileSync(FIX, "utf8"));

describe("T36 · E1 — MsgsView : même texte, mêmes sources", () => {
  it("le texte de la fonction est identique, octet pour octet", () => {
    expect(a.text.split("\n").length).toBe(soll.zeilen);
    expect(a.sha).toBe(soll.sha);
  });
  it("chaque nom libre se résout vers la même source", () => {
    expect(a.aufloesung).toEqual(soll.aufloesung);
  });
  it("chaque nom tiré d'App.jsx y existe toujours au niveau du programme (exporté si l'écran n'y vit plus)", () => {
    const app = readFileSync(APP_DATEI, "utf8");
    const ausApp = Object.entries(a.aufloesung).filter(([, z]) => z.startsWith("src/legacy/App.jsx#")).map(([n]) => n);
    expect(ausApp.length).toBeGreaterThan(0);
    for (const n of ausApp) {
      const decl = new RegExp(`(^|[;}\\s])(export )?(async )?(function ${n}\\(|const ${n}=)`, "m");
      expect(decl.test(app), n).toBe(true);   // la déclaration reste dans App.jsx
      if (a.datei !== "src/legacy/App.jsx") expect(new RegExp(`export \\{[^}]*\\b${n}\\b[^}]*\\}`).test(app), n).toBe(true);   // et elle est exportée
    }
  });
});
