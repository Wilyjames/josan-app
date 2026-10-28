// ============================================================
//  R3.5 · 28.10.2026 — Perf (Stand OHNE 3.4): Geburtstagsgruß PATCH state:msgs
//  → 403 (42501) → Relesen → bdNeu wieder wahr → PATCH … ≈ 194 PATCH / 605
//  Anfragen. Auf 3.4 (989055f6) entsteht der Gruß nur beim ersten Griff.
//  Bank (scripts/r33/boot-bank/bank.mjs --rollen mitarbeiter --blockieren
//  --geburtstag --griff --griff-ms 60000): Griff Chat › Disposition, jede
//  Schreibung 403 → 2× PATCH state:msgs (Schreiben + EIN Rejeu der Ausstand-
//  Datei, dann Papierkorb) + 1× POST eventlog (Spur), danach 60 s Ruhe.
//  Was den Kreis verhindert, hier festgehalten:
//   ① kein Effekt schreibt den Gruß: nur `setMsgsSicht` (Geste) legt ihn an ;
//   ② der einzige Effekt mit setMsgs (MaChat „gelesen“) hängt an
//     [seg,msgs.length,quittiert] — das Relesen nach dem Refus ändert die
//     angezeigte Länge nicht (msgsSicht hängt den Gruß wieder an) ;
//   ③ die Ausstand-Datei wiederholt einen Refus von Rechts wegen EINMAL,
//     dann Papierkorb ; ④ die Bank kennt --geburtstag und --griff.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");

describe("R3.5 · Geburtstagsgruß: kein Relesen-Schreiben-Kreis nach 403", () => {
  it("① der Gruß entsteht nur in setMsgsSicht", () => {
    const i = APP.indexOf("const bdNeu=");
    const block = APP.slice(i, APP.indexOf("return(<div className=\"maapp\">", i));
    expect(block).toMatch(/const setMsgsSicht=\(v\)=>setMsgs\(p=>\{const a=p\|\|\[\];const b=\(!bdMsg\|\|a\.some\(m=>m\.id===idb\)\)\?a:\[\.\.\.a,bdMsg\]/);
    expect(block).not.toMatch(/useEffect/);
    expect(block.replace(/const setMsgsSicht=.*\n/, "")).not.toMatch(/setMsgs\(/);
  });
  it("② der Gelesen-Effekt von MaChat hängt an der Länge, nicht am Inhalt", () => {
    const i = APP.indexOf("function MaChat({");
    const k = APP.slice(i, i + 4000);
    expect(k).toMatch(/useEffect\(\(\)=>\{if\(seg!=="dispo"\|\|!me\|\|!quittiert\)return;[\s\S]*?\},\[seg,msgs\.length,quittiert\]\);/);
    expect(k).toMatch(/const\[seg,setSeg\]=useState\("team"\);/);   // Disposition nur per Griff
  });
  it("③ Refus von Rechts wegen: ein Rejeu, dann Papierkorb", () => {
    const s = readFileSync("src/lib/storage.js", "utf8");
    expect(s).toMatch(/Un refus de droit se retente UNE fois/);
    expect(s).toMatch(/aktion:"ausstand_automatisch_beiseitegelegt"/);
  });
  it("④ die Bank kennt --geburtstag und --griff", () => {
    const b = readFileSync("scripts/r33/boot-bank/bank.mjs", "utf8");
    expect(b).toMatch(/geburtstag: process\.argv\.includes\("--geburtstag"\)/);
    expect(b).toMatch(/msgs_schreib:/);
    expect(readFileSync("scripts/r33/boot-bank/welt.mjs", "utf8")).toMatch(/if \(geburtstag\)/);
  });
});
