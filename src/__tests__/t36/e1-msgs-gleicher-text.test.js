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
//   · A3-app-T5-03 (komm:nur_eigene_nachrichten) : `frisch` exige en plus eigeneNachricht({from:m.from,von:m.von},drole) — AUS : toujours vrai.
//   · nuit 21.11 (M8.personal, mitteilung-loeschen-glocke) : la suppression d'une Mitteilung retire sa cloche — pas d'interrupteur, déclaré ici.
const RUECKBAU = [
  ['const frisch=mine&&eigeneNachricht({from:m.from,von:m.von},drole)&&(new Date()-new Date(m.ts))<30*60000;   /* A3-app-T5-03 : sous komm:nur_eigene_nachrichten="an", seul l\'auteur ; AUS = comme avant */',
   "const frisch=mine&&(new Date()-new Date(m.ts))<30*60000;", "eigeneNachricht"],
  // ST-24 (train 41, C2b) : l'ancre de banc `statistiker-mitteilungen` sur l'écran « aucun sujet » (attributs seuls, aucun comportement).
  ['      ? <div className="sec" data-anker="statistiker-mitteilungen" data-wert={drole}><div className="sec-b"><div className="hint">',
   '      ? <div className="sec"><div className="sec-b"><div className="hint">', null],
  // Nuit 21.11 (M8.personal) : 🗑 « löschen » retire aussi la cloche du Mitarbeiter (loeschenGlocke.js), après une suppression acceptée — sans interrupteur (une cloche de moins, aucun écran changé).
  ['if(await frage({titel:tt("Diese Nachricht löschen?"),text:String(m.text||"").slice(0,140)})){const ok=await setMsgs(p=>(p||[]).filter(x=>x.id!==m.id));if(ok!==false)mitteilungGlockeZurueck(m,notificationsRepository);}}}',
   'if(await frage({titel:tt("Diese Nachricht löschen?"),text:String(m.text||"").slice(0,140)}))setMsgs(p=>(p||[]).filter(x=>x.id!==m.id));}}', "mitteilungGlockeZurueck"],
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
