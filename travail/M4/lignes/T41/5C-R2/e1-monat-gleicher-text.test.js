// T36 · W2 (train 38, M3.app37) — MonatView sort d'App.jsx À COMPORTEMENT ÉGAL, preuve 1/2 : le TEXTE.
// La fonction est octet pour octet celle d'App.jsx @43b68e8528 (tête 37 + W1, l.12527–12677), et chacun de ses noms libres se résout
// vers la MÊME source (même fichier, même export). Neutre avant le déplacement (lit App.jsx), vert après (lit le module).
// T36_FIXTURE=schreiben réécrit la fixture — à ne faire QUE sur la base, jamais après le déplacement.
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import process from "node:process";
import { analyse, APP_DATEI } from "./_analyse.js";

const MODUL = "src/modules/statistik/MonatView.jsx";
const FIX = new URL("./fixtures/monat-e1.json", import.meta.url);
// Train 41 (décision M4 …b1ju) : corrections DÉCLARÉES APRÈS le déplacement, ramenées au texte d'avant (nombre exact
// exigé par analyse) — exactement F2 (5 lignes, statistik:monat_ist_h). Rien d'autre n'est permis.
// Décision M4 …6nak : le libellé GF-06 est celui de C1a (gf:cockpit_periode), DÉJÀ dans App.jsx du candidat 41 : il voyage
// avec le texte, il n'est plus une correction. Fixture régénérée UNE fois sur le candidat 41 @202fb77b83 AVANT le
// déplacement (sha 59f69ac1… → 3f4f182a… ; + gfCockpitPeriodeAn, quartalLabel dans les noms libres).
const RUECK = [
  { item: "F2", zeile: 21, anzahl: 1, neu: "export function MonatView({data,drole,toast,goto,ist=null,befund=null,   /* BA-07 F9 : l’Ist à côté du plan (heures seules, aucun montant) */", alt: "export function MonatView({data,drole,toast,goto," },
  { item: "F2", zeile: 73, anzahl: 1, neu: "      maN:Object.keys(perMA).length};},[list,sd]); const istAn=monatIstAn(); const istH=useMemo(()=>(istAn?istStundenJeMitarbeiter(list,istVonQuelle(befund,ist)):{perMA:{}}),[istAn,list,ist,befund]);   /* F2 (BA-07 F9) : heures seules, aucun montant */", alt: "      maN:Object.keys(perMA).length};},[list,sd]);" },
  { item: "F2", zeile: 122, anzahl: 1, neu: "          <thead><tr><th>{tt(\"Mitarbeiter\")}</th><th className=\"r\">{tt(\"Einsätze\")}</th><th className=\"r\">{tt(\"Netto h\")}</th>{istAn&&<th className=\"r\">{tt(\"Ist h\")}</th>}</tr></thead>", alt: "          <thead><tr><th>{tt(\"Mitarbeiter\")}</th><th className=\"r\">{tt(\"Einsätze\")}</th><th className=\"r\">{tt(\"Netto h\")}</th></tr></thead>" },
  { item: "F2", zeile: 125, anzahl: 1, neu: "              <td className=\"r pet\">{fmtH(v.net)}</td>{istAn&&<td className=\"r\" data-anker=\"monat.ist-h\">{istH.perMA[n]?fmtH(istH.perMA[n].ist):\"—\"}{istH.perMA[n]&&istH.perMA[n].ohneIst?<small className=\"muted\"> · {istH.perMA[n].ohneIst}× {tt(\"Plan\")}</small>:null}</td>}</tr>))}</tbody></table></div>", alt: "              <td className=\"r pet\">{fmtH(v.net)}</td></tr>))}</tbody></table></div>" },
  { item: "F2", zeile: 126, anzahl: 1, neu: "        <div className=\"hint\" style={{marginTop:8}}>{tt(istAn?\"Netto h: Stunden aus dem Plan. Ist h: bestätigte Ist-Zeit, sonst Plan (n× Plan). Verdienst und Lohnsumme berechnet nur der Lohn (automatisch).\":\"Stunden aus dem Plan. Verdienst und Lohnsumme berechnet nur der Lohn (automatisch).\")}</div>", alt: "        <div className=\"hint\" style={{marginTop:8}}>{tt(\"Stunden aus dem Plan. Verdienst und Lohnsumme berechnet nur der Lohn (automatisch).\")}</div>" },
];
const a = analyse("MonatView", MODUL, [], RUECK);
if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify({ sha: a.sha, zeilen: a.text.split("\n").length, aufloesung: a.aufloesung }, null, 1) + "\n");
const soll = JSON.parse(readFileSync(FIX, "utf8"));

describe("T36 · E1 — MonatView : même texte, mêmes sources", () => {
  it("les corrections déclarées sont exactement F2 ×5", () => {
    expect(RUECK.map((r) => r.item).sort()).toEqual(["F2", "F2", "F2", "F2", "F2"]);
  });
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
