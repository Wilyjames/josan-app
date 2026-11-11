// VERT depuis la correction u-styles (était ROUGE VOULU) : sur /antr (Anträge), « Bestätigen » et « Ablehnen » DÉSACTIVÉS (Krankmeldung dont l'AU n'a pas
// encore été ouverte, `locked`) ont exactement l'aspect d'un bouton actif (opacité 1, curseur main) : le pouce
// tape, rien ne se passe — à verdir par la correction dans src/styles/refonte/kommunikation.js (l.220-221)
//
// Parcours 035 (Disposition · Anträge), joué au build local le 11.11.2026 en Einsatzleitung, 390×844 et
// 1366×768 : getComputedStyle du bouton désactivé = { opacity: "1", cursor: "pointer" } ; « → in Prüfung »,
// actif, a le même aspect. La règle `.antr-btns button:disabled` existe (styles.js:5895) pour la liste du
// Mitarbeiter ; la barre de décision du bureau (`.antrag-btns`, App.jsx:13589-13596) n'a aucune règle :disabled.
//
// Banc de COMPORTEMENT : la vraie cascade de la maison (styles.js `css` + REFONTE_CSS) est posée dans une page
// Chromium (Playwright, déjà installé), la vraie structure DOM de la carte (`.rf-komm.rf-komm-antr` >
// `.antrag-btns` > `button.ok[disabled]`) est rendue, et on lit le style CALCULÉ par le navigateur — pas la source.
import { describe, it, expect, beforeAll } from "vitest";
import { css } from "../../styles.js";
import { REFONTE_CSS } from "../../styles/refonte/index.js";

import process from "node:process";
import { chromium } from "playwright";

const HTML = `<div data-anker="antr" class="rf-komm rf-komm-antr"><div class="antrag-btns">
    <span class="fns">📎 zuerst öffnen</span>
    <button class="btn-ghost sm" id="aktiv">→ in Prüfung</button>
    <button class="ok" id="ok" disabled title="📎 zuerst öffnen">Bestätigen</button>
    <button class="no" id="no" disabled title="📎 zuerst öffnen">Ablehnen</button></div></div>`;
let stil = {};
beforeAll(async () => {
  const b = await chromium.launch({ args: ["--no-sandbox"] });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p.setContent(`<!doctype html><html><head></head><body>${HTML}</body></html>`);
    await p.addStyleTag({ content: css + "\n" + REFONTE_CSS + (process.env.P035_KORREKTUR || "") });
    stil = await p.evaluate(() => Object.fromEntries(["aktiv", "ok", "no"].map((id) => {
      const e = document.getElementById(id); const s = getComputedStyle(e);
      return [id, { disabled: e.disabled, opacity: s.opacity, cursor: s.cursor, radius: s.borderTopLeftRadius }];
    })));
  } finally { await b.close(); }
}, 60000);

const gesperrtSichtbar = (s) => Number(s.opacity) < 1 || s.cursor === "not-allowed" || s.cursor === "default";

describe("parcours 035 — un bouton de décision désactivé se voit désactivé", () => {
  it("témoin : la cascade de la refonte est posée (coins 10px de .rf-komm-antr .antrag-btns>button) et le bouton actif reste plein", () => {
    expect(stil.ok.disabled).toBe(true);
    expect(stil.ok.radius).toBe("10px");
    expect(gesperrtSichtbar(stil.aktiv)).toBe(false);
  });
  it("« Bestätigen » désactivé : opacité réduite ou curseur « not-allowed »", () => {
    expect(gesperrtSichtbar(stil.ok), JSON.stringify(stil.ok)).toBe(true);
  });
  it("« Ablehnen » désactivé : opacité réduite ou curseur « not-allowed »", () => {
    expect(gesperrtSichtbar(stil.no), JSON.stringify(stil.no)).toBe(true);
  });
});
