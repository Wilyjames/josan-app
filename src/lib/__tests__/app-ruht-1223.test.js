// L'app derrière la ville se repose (lib/appRuht.js) : dans Chromium, avec le vrai React et son vrai planificateur, sans act().
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../__tests__/mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { appRuhtLos, durch, ALLE_MS, RUHIG_MS } from "src/lib/appRuht.js";
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { fensterOffen, ruheHalten, rotHoeren } from "src/modules/planspielFassung/host/ruhe.js";
import { queryClient } from "src/data/queryClient.js";
const W = window.W = { appRuhtLos, durch, ALLE_MS, RUHIG_MS, fensterOffen, ruheHalten, rotHoeren, queryClient, gebaut: 0, klick: null };
function Zahl() { const [n, s] = useState(0); W.setz = s; W.gebaut++; return h("button", { onClick: () => s(n + 1) }, n); }
createRoot(document.getElementById("wurzel")).render(h(Zahl));
W.warte = (ms) => new Promise((r) => setTimeout(r, ms)); W.text = () => document.querySelector("#wurzel button").textContent;
`;
let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });
const probe = (name, f, soll) => it(name, async (ctx) => {
  if (C.grund) return ctx.skip();
  const p = await C.seite(skript); await p.waitForFunction(() => document.querySelector("#wurzel button")); if (p.fehler.length) throw new Error(p.fehler.join(" | "));
  expect(await p.evaluate(f)).toEqual(soll);
}, 30000);

describe("l'app derrière la ville se repose", () => {
  probe("sans la ville : chaque changement se dessine comme toujours", async () => { const { W } = window; W.setz(1); await W.warte(50); return W.text(); }, "1");
  probe("la ville devant : rien ne se redessine ; à la fermeture tout est là, en une seule fois", async () => {
    const { W } = window, ende = W.appRuhtLos(), g = W.gebaut, a = [];
    for (let i = 0; i < 5; i++) { W.setz((n) => n + 1); await W.warte(5); }
    await W.warte(60); a.push(W.text(), W.gebaut - g); ende(); await W.warte(50); a.push(W.text(), W.gebaut - g); W.setz(9); await W.warte(50); a.push(W.text()); return a;
  }, ["0", 0, "5", 1, "9"]);
  probe("durch() : ce qui attend passe, ce qui suit aussi ; ensuite l'app se repose de nouveau", async () => {
    const { W } = window, a = []; W.appRuhtLos(); W.setz(1); await W.warte(40); a.push(W.text()); W.durch(150); await W.warte(40); a.push(W.text());
    W.setz(2); await W.warte(40); a.push(W.text()); await W.warte(150); W.setz(3); await W.warte(40); a.push(W.text()); return a;
  }, ["0", "1", "2", "2"]);
  probe("un clic dans l'app se dessine tout de suite, même au repos", async () => { const { W } = window; W.appRuhtLos(); document.querySelector("#wurzel button").click(); await W.warte(40); return W.text(); }, "1");
  probe("une fenêtre de l'app ouverte : elle dessine, sans attendre", async () => {
    const { W } = window, a = []; let da = false; W.appRuhtLos(() => da); W.setz(1); await W.warte(40); a.push(W.text()); da = true; await W.warte(1200); a.push(W.text()); return a;
  }, ["0", "1"]);
  probe("personne ne clique : RUHIG_MS de retard ; quelqu'un clique sans arrêt : au plus tard ALLE_MS", async () => {
    const { W } = window, a = []; let aktiv = true; Object.defineProperty(navigator, "userActivation", { configurable: true, value: { get isActive() { return aktiv; } } });
    W.appRuhtLos(); W.setz(1); await W.warte(40); const jetzt = performance.now.bind(performance); let vor = W.RUHIG_MS; performance.now = () => jetzt() + vor;
    await W.warte(1200); a.push(W.text()); aktiv = false; await W.warte(1200); a.push(W.text());
    aktiv = true; await W.warte(1600); W.setz(2); await W.warte(1200); a.push(W.text()); vor += W.ALLE_MS; await W.warte(1200); a.push(W.text(), W.ALLE_MS <= 30000 - 1000); return a;
  }, ["0", "1", "1", "2", true]);
  probe("une cloche rouge neuve : l'app dessine tout de suite ; une cloche ordinaire, ou une rouge déjà là, non", async () => {
    const { W } = window, a = [], K = ["notifications", "buero"], alt = { id: "a", typ: "schicht_kritisch", prioritaet: "kritisch" }; W.queryClient.setQueryData(K, [alt]); W.ruheHalten();
    W.setz(1); W.queryClient.setQueryData(K, [alt, { id: "b", typ: "nachricht", prioritaet: "info" }]); await W.warte(60); a.push(W.text());
    W.queryClient.setQueryData(K, [alt, { id: "c", typ: "schicht_absage", prioritaet: "wichtig" }]); await W.warte(60); a.push(W.text()); return a;
  }, ["0", "1"]);
  probe("la ville elle-même n'est pas une fenêtre de l'app, un dialogue de l'app oui", async () => {
    const { W } = window, a = []; document.body.insertAdjacentHTML("beforeend", '<div class="pfh" aria-modal="true"><iframe></iframe></div>'); a.push(W.fensterOffen());
    document.body.insertAdjacentHTML("beforeend", "<dialog></dialog>"); a.push(W.fensterOffen()); document.querySelector("dialog").showModal(); a.push(W.fensterOffen()); return a;
  }, [false, false, true]);
  probe("un message qui demande une fenêtre laisse l'app dessiner ; le va-et-vient de la page, non", async () => {
    const { W } = window, a = []; W.ruheHalten(); const sag = (art, origin = location.origin) => window.dispatchEvent(new MessageEvent("message", { origin, data: { art } }));
    W.setz(1); sag("lesen"); sag("uebernehmen", "https://fremd.example"); await W.warte(40); a.push(W.text()); sag("uebernehmen"); await W.warte(40); a.push(W.text()); return a;
  }, ["0", "1"]);
});
