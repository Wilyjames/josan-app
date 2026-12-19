// ============================================================
//  19.12.2026 · C2-ZWEI-TABS-C1 (F48) — SELBST STOPP (V2Selbst › SelbstFaelle.jsx, porte zwilling_selbststaendigkeit_setzen)
//  à DEUX ONGLETS (méthode R7 B, scripts/recette-r7-1218/zwei-tabs.mjs) : deux contextes Chromium, le VRAI composant,
//  le serveur PGlite partagé (toutes les migrations de la pose m). Compte : Geschäftsführung (chefin, inventé).
//   ① PERTE MUETTE (it.fails tant que le compte 1 n'a pas corrigé) : l'onglet B a stoppé « Planung » (son « Rückgängig »
//      reste affiché, avec la valeur d'avant 3). L'onglet A, ouvert après, relance puis STOPPE à nouveau Planung.
//      B clique son vieux « Rückgängig » sans relire : la porte écrit la valeur ABSOLUE 3 (aucune version attendue) →
//      le Stopp de A est défait, B lit « zurückgenommen, wieder wie vorher », A affiche toujours « gestoppt ».
//      Cause : SelbstFaelle.jsx rueckgaengig() → setzen({ stufe: vorher }) ; selbst.js setzen → p_stufe seul ;
//      20261214120200 zwilling_selbststaendigkeit_setzen insère sans comparer la version lue.
//   ② double clic sur « Stopp » : un seul réglage écrit (bouton désactivé pendant l'envoi) — écarté.
//   ③ hors ligne puis en ligne : « Nicht gespeichert — bitte erneut versuchen. », rien d'écrit ; en ligne, le Stopp passe — écarté.
//  VERSION ROUGE : ZWEI_TABS_ROT=1 lance ① en it(...) (rouge pour la bonne raison : 3 au lieu de 1).
//  RACCORD C1 (19.12) : corrigé sous fix:selbst_rueckgaengig_1218 (migration 20261218580000) — ① est un it(...) clé AN ;
//  ZWEI_TABS_AUS=1 : clé AUS, ① redevient it.fails (le défaut d'hier, intact).
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen, onglets, BRUECKE, bis, text, warte } from "./_zwei-tabs.js";

// RACCORD C1 §1 (19.12) : corrigé sous fix:selbst_rueckgaengig_1218 — ① passe en it(...) clé AN (la garde) ;
// ZWEI_TABS_AUS=1 rejoue clé AUS en it.fails (le défaut d'hier, intact AUS).
const AUS = process.env.ZWEI_TABS_AUS === "1";
const belegt = AUS ? it.fails : it;

const EINGANG = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { SelbstFaelle } from "src/modules/v2/ansicht/selbst/SelbstFaelle.jsx";
import { selbstPorten } from "src/modules/zwillingRegler/selbst/selbst.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
${BRUECKE}
schalterLeserSetzen(() => (${AUS ? "{}" : JSON.stringify({ "fix:selbst_rueckgaengig_1218": "an" })}));
const FAELLE = { tage: 1, von: "2026-12-18", bis: "2026-12-18", bereiche: { planung: { losgeschickt: 1, versuche: 1, beantwortet: null, geschlossen: null } } };
window.__start = () => createRoot(document.getElementById("wurzel")).render(h(SelbstFaelle, { porten: { ...selbstPorten(__rpcRoh), faelle: async () => FAELLE } }));
`;

let S; let B;
const ZEILE = '[data-v2s-zeile][data-bereich="planung"]';
const KNOPF = `${ZEILE} [data-geste="v2-stopp"]`;
const planung = async () => (await S.q("select public.zwilling_selbst_wert('planung') w"))[0].w;
const versionen = async () => (await S.q("select count(*)::int n from public.zwilling_selbststaendigkeit where bereich = 'planung'"))[0].n;
const geladen = (t) => bis(t.page, (s) => !!document.querySelector(s), KNOPF);
const gestoppt = (t, ja) => bis(t.page, ([s, j]) => { const z = document.querySelector(s); return !!z && z.hasAttribute("data-gestoppt") === j; }, [ZEILE, ja]);
const meldung = (t, re) => bis(t.page, (r) => new RegExp(r).test(document.body.innerText), re);

beforeAll(async () => {
  S = await serverBauen();
  await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an" });
  B = await onglets(EINGANG, S);
  if (B.grund) throw new Error("Chromium : " + B.grund);
}, 1_800_000);
afterAll(async () => { if (B && B.zu) await B.zu(); if (S) await S.db.close(); });

describe("Selbst Stopp · deux onglets (pose m)", () => {
  it("⓪ le monde : la porte répond à la Geschäftsführung, Planung réglée à 3", async () => {
    expect(await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 3, p_domaene: "planung", p_grund: null })).toMatchObject({ bereich: "planung", stufe: 3 });
    expect(await planung()).toBe(3);
  });

  belegt("① B « Rückgängig » sans relire ne défait pas EN SILENCE le Stopp écrit ensuite par A", async () => {
    await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 3, p_domaene: "planung", p_grund: null });
    const b = await B.tab("B");
    expect(await geladen(b)).toBe(true);
    await b.page.click(KNOPF);                                   // B stoppe Planung (3 → 1) ; « Rückgängig » (vers 3) reste affiché
    expect(await meldung(b, "Planung: gestoppt")).toBe(true);
    expect(await planung()).toBe(1);
    const a = await B.tab("A");                                  // A ouvre APRÈS : il voit « gestoppt »
    expect(await geladen(a)).toBe(true);
    expect(await gestoppt(a, true)).toBe(true);
    await a.page.click(KNOPF);                                   // A relance…
    expect(await meldung(a, "wieder gestartet")).toBe(true);
    expect(await gestoppt(a, false)).toBe(true);
    await a.page.click(KNOPF);                                   // …puis STOPPE à nouveau (sa décision, la dernière)
    expect(await meldung(a, "Planung: gestoppt")).toBe(true);
    expect(await planung()).toBe(1);
    await b.page.click('[data-geste="v2s-rueckgaengig"]');       // B, écran d'avant, clique son vieux « Rückgängig »
    await meldung(b, "zurückgenommen|inzwischen|neu laden|Nicht gespeichert");
    await warte(300);
    const bText = await text(b.page);
    const aText = await text(a.page);
    const ergebnis = { server: await planung(), bWarnt: /inzwischen geändert|neu laden/i.test(bText), aSiehtGestoppt: /gestoppt/.test(aText) };
    // Attendu : le Stopp de A tient (1), OU B est averti (« inzwischen geändert — neu laden ») et n'écrit rien.
    expect(ergebnis.server === 1 || ergebnis.bWarnt, JSON.stringify(ergebnis)).toBe(true);
  }, 120000);

  it("② double clic sur « Stopp » : un seul réglage écrit", async () => {
    await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 3, p_domaene: "planung", p_grund: null });
    const c = await B.tab("C");
    expect(await geladen(c)).toBe(true);
    const vor = await versionen();
    await c.page.dblclick(KNOPF);
    expect(await meldung(c, "Planung: gestoppt")).toBe(true);
    await warte(800);
    expect(await versionen()).toBe(vor + 1);
    expect(await planung()).toBe(1);
  }, 120000);

  it("③ hors ligne : le refus est dit, rien d'écrit ; en ligne : le Stopp passe", async () => {
    await S.rpc("zwilling_selbststaendigkeit_setzen", { p_stufe: 3, p_domaene: "planung", p_grund: null });
    const d = await B.tab("D");
    expect(await geladen(d)).toBe(true);
    const vor = await versionen();
    d.offline = true;
    await d.page.click(KNOPF);
    expect(await meldung(d, "Nicht gespeichert — bitte erneut versuchen")).toBe(true);
    expect(await versionen()).toBe(vor);
    expect(await planung()).toBe(3);
    d.offline = false;
    await d.page.click(KNOPF);
    expect(await meldung(d, "Planung: gestoppt")).toBe(true);
    expect(await planung()).toBe(1);
  }, 120000);
});
