// (repris de a/parcours-093-1111, vert depuis rev-components 21) — était ROUGE VOULU : un double tap sur « Annehmen & senden » (Kraftstoff-Leitstand) ouvre « Anfrage freigeben? » et la REFERME aussitôt, sans un mot — à verdir par la correction dans src/components/Bestaetigen.jsx
// ============================================================
//  PARCOURS 093 · Administrator · Kraftstoff — F2.
//
//  RELEVÉ (local, monde de banc, Playwright 1366×768) : Leitstand → Anfrage →
//  « ✓ Annehmen » → Betrag + Notiz → DOUBLE clic sur « ✓ Annehmen & senden ».
//  Obtenu : aucune boîte, aucun toast, l'Anfrage reste « eingereicht ». Le 1er
//  clic pose la question (`frage`, lib/frage.js) ; la boîte (Bestaetigen,
//  voile `.modal-bg.frage-bg` plein écran) naît SOUS le doigt ; le 2e clic
//  tombe sur le voile, et `onClick` du voile (Bestaetigen.jsx:77) vaut
//  « Abbrechen ». Toutes les décisions de l'app passant par `frage()` ont le
//  même défaut (Ablehnen, Korrigieren, Löschen …).
//  Attendu : la question posée par un geste ne se referme pas sur la fin de
//  CE MÊME geste — elle reste ouverte et attend sa réponse.
//
//  Le banc rend la vraie chaîne (FrageHost → Bestaetigen, vraie feuille de
//  style `css` de src/styles.js) dans un vrai Chromium, derrière un bouton
//  qui appelle `frage()` exactement comme `tuAnnehmen` (LeitstandAnfragen.jsx).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buehne } from "./_buehne.js";

let b;
beforeAll(async () => {
  b = await buehne(`
    import { createRoot } from "react-dom/client";
    import { createElement as h } from "react";
    import FrageHost from "@src/components/FrageHost.jsx";
    import { frage } from "@src/lib/frage.js";
    import { css } from "@src/styles.js";
    window.__start = () => {
      const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
      window.__antworten = [];
      const go = async () => { window.__antworten.push(await frage({ titel: "Anfrage freigeben?", text: "Bank-Person · 42,10 €", gefahr: true, okLabel: "Ja, freigeben" })); };
      createRoot(document.getElementById("root")).render(h("div", null,
        h("button", { id: "annehmen", className: "bst-ok", style: { margin: "200px 40px", padding: "14px 20px" }, onClick: go }, "✓ Annehmen & senden"),
        h(FrageHost)));
    };`);
}, 120000);
afterAll(async () => { if (b) await b.zu(); });

describe("PARCOURS 093 · F2 — double tap sur une décision", () => {
  it("un clic simple ouvre la question (contrôle du banc)", async () => {
    if (!b.page) return console.warn("banc sans navigateur : " + b.grund);
    await b.page.click("#annehmen");
    await b.page.waitForTimeout(300);
    expect(b.fehler).toEqual([]);
    expect(await b.page.locator(".frage-box").count()).toBe(1);
    await b.page.locator(".frage-box button", { hasText: "Abbrechen" }).click();
    await b.page.waitForTimeout(200);
    expect(await b.page.evaluate(() => window.__antworten)).toEqual([false]);
  });
  it("un DOUBLE tap laisse la question ouverte, sans réponse inventée", async () => {
    if (!b.page) return console.warn("banc sans navigateur : " + b.grund);
    await b.page.evaluate(() => { window.__antworten = []; });
    await b.page.dblclick("#annehmen");
    await b.page.waitForTimeout(400);
    // ROUGE aujourd'hui : la boîte a disparu et la promesse a répondu « non ».
    expect(await b.page.evaluate(() => window.__antworten)).toEqual([]);
    expect(await b.page.locator(".frage-box").count()).toBe(1);
  });
});
