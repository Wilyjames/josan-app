// ROUGE VOULU : PR-off-f-02 — le bandeau « Kein Netz » (.off-leiste) se pose tout en haut (sticky, top:0) sans réserve pour l'encoche : dans la PWA installée sur iPhone (viewport-fit=cover, barre d'état « black-translucent », index.html:7/26) sa première ligne passe sous l'heure et l'encoche — à verdir par la correction de src/styles.js:2772-2773 nommée dans docs/PROFILS-1111/off-f.md
// ============================================================
//  PROFILS 1111 · off-f — 11.11.2026.
//  Les autres barres collées en haut portent la réserve (.demo-bar styles.js:249,
//  .mx-top :790, .bday-banner :1468 : « calc(… + env(safe-area-inset-top)) »).
//  Le bandeau hors ligne passe AU-DESSUS d'elles (premier enfant de .app-bg,
//  z-index 9800) et n'en porte aucune : padding 7px 14px.
//  Mesuré (Chromium, 390×844, 6 profils) : y=0, padding-top 7px, h=89 px.
//  Chromium sans écran ne simule pas env() : ce banc lit la règle livrée.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const CSS = fs.readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");
const regeln = (sel) => [...CSS.matchAll(new RegExp("(^|[},\\n])\\s*" + sel.replace(/[.]/g, "\\.") + "\\s*\\{([^}]*)\\}", "g"))].map((m) => m[2]);

describe("PR-off-f-02 · le bandeau hors ligne réserve l'encoche", () => {
  it("témoin : la barre de démonstration, collée au même endroit, la réserve", () => {
    expect(regeln(".demo-bar").join(" ")).toMatch(/safe-area-inset-top/);
  });
  it(".off-leiste (sticky, top:0) porte env(safe-area-inset-top) dans son padding haut", () => {
    const r = regeln(".off-leiste").join(" ");
    expect(r).toMatch(/position:sticky/);
    expect(r).toMatch(/safe-area-inset-top/);
  });
});
