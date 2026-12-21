// ============================================================
//  R33 · Etappe 3 — „MITTEILUNGEN“ ÖFFNEN MARKIERTE DEN ERSTEN FADEN ALS GELESEN.
//
//  Weg (Disposition am Telefon, ≤ 820 px): Menü „Mitteilungen“ öffnen.
//  `MsgsView` (src/legacy/App.jsx) startet mit `sel = mas[0].id` (erster
//  Mitarbeiter der Stammdaten) und `mobV = "list"` — am Telefon ist der Faden
//  dann per CSS ausgeblendet (styles.js `.msgs-layout.m-list .msg-thread
//  {display:none}`). Der Effekt setzte trotzdem sofort `rd:true` auf alle
//  Nachrichten dieses Mitarbeiters: sein Ungelesen-Chip und der Zähler der
//  Glocke fielen, ohne dass eine Zeile davon gezeigt wurde.
//
//  Gemessen wird der Effekt im Quelltext (MsgsView ist nicht exportiert): er
//  darf nur schreiben, wenn der Faden sichtbar ist — Faden-Ansicht (`mobV`)
//  oder breiter Bildschirm.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { appMitMsgsView } from "../../../__tests__/t36/appMitMsgsView.js";

const APP = appMitMsgsView();   // T36 W3 : MsgsView vit dans modules/mitteilungen ; App.jsx lu avec MsgsView remis à sa place (réécriture déclarée)
const STYLES = readFileSync(fileURLToPath(new URL("../../../styles.js", import.meta.url)), "utf8");

function msgsView() {
  const a = APP.indexOf("function MsgsView(");
  const b = APP.indexOf("\nfunction ", a + 10);
  return APP.slice(a, b);
}
function leseEffekt(src) {
  const i = src.indexOf("rd:true}:m)");
  expect(i, "der Lese-Effekt existiert").toBeGreaterThan(0);
  const start = src.lastIndexOf("useEffect(", i);
  const ende = src.indexOf("]);", i);
  return src.slice(start, ende + 3);
}

describe("R33 · Mitteilungen: die Liste öffnen liest keinen Faden", () => {
  it("am Telefon versteckt die Listen-Ansicht den Faden (Voraussetzung)", () => {
    expect(STYLES).toMatch(/@media\(max-width:820px\)\{[\s\S]{0,400}\.msgs-layout\.m-list \.msg-thread\{display:none\}/);
    expect(msgsView()).toContain('useState("list")');
  });

  it("der Effekt schreibt rd:true nur bei sichtbarem Faden", () => {
    const e = leseEffekt(msgsView());
    expect(e, "der Effekt prüft die Faden-Ansicht").toMatch(/mobV!=="thread"/);
    expect(e, "… und den schmalen Bildschirm derselben Grenze wie styles.js").toContain('matchMedia("(max-width:820px)")');
    expect(e, "mobV gehört zu den Abhängigkeiten").toMatch(/\[sel,msgs,mobV\]\);$/);
  });
});
