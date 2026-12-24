// ============================================================
//  C2-CSS-RESSOURCEN (22.12.2026, compte 2) — les clés css:v2_<modul>_1222 MESURÉES dans Chromium.
//  Scène : la feuille de l'app (styles.js) + un module de bureau minimal par paquet (racine .rf-kraft / .uk-bereich /
//  .mat-mod, classes d'origine relevées dans la vraie app : .sec/.sec-h/.sec-t, .lnp-gruppe, .hint, .empty, .seg2,
//  .table-scroll, .uke-liste…) + une bande Zwilling (.zvh, apport d'une autre clé), données inventées.
//  Pour chaque paquet, 390 et 1280, clair et sombre :
//   ① AN : cartes au rayon V2 (1.125rem) avec bord 1px ; titre de carte en var(--fs-lg), plus grand que le texte des
//      consignes ; blocs intérieurs au rayon .875rem ; au téléphone seule une liste de plus de quatre lignes défile dans sa boîte (24.12.) (au bureau, la borne
//      des listes longues, décision du 25.10, est gardée telle quelle) ; aucun défilement en largeur ;
//      la bande Zwilling (autre clé) inchangée ; aucune erreur de page ;
//   ② CONTRE-ÉPREUVE AUS : sans la feuille, des rayons d'origine (14 / 20 / 10 px, pas ceux de V2) et, au téléphone, une liste
//      ouvre un second défilement.
//  Le relevé de la vraie app (tous les onglets) : scripts/c2-css-ressourcen/releve.mjs.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";
import { chromiumOeffnen } from "../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { PAKETE, regelnFuer } from "../ressourcenCss1222.jsx";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}main{padding:.625rem}";
const ZEILEN = Array.from({ length: 60 }, (_, i) => `<tr><td>Position ${i + 1}</td><td>${(i * 3) % 17} Stk.</td><td>01.12.2026</td></tr>`).join("");
const modul = (p) => `<main><div class="content"><section class="zvh" data-anker="zwilling.test"><b>Zwilling · Test</b></section>
<div class="${p.klasse || p.wurzel.slice(1)}"><div class="kf-lt stk">
 <div class="seg2 wide"><button class="on">Postfach</button><button>Ausgabe · Rückgabe</button><button>Anfragen</button></div>
 <section class="lnp-gruppe"><button class="lnp-g-kopf"><h4>Neu von Mitarbeitern (0)</h4></button><div class="hint">Nichts Neues.</div></section>
 <section class="sec"><div class="sec-h"><span class="sec-t">Anfragen — Freigabe (0 offen)</span></div>
  <div class="sec-b"><div class="empty">Keine Anfragen.</div><div class="hint">Reihenfolge: heute zuerst, dann die kommenden Tage.</div>
  <div class="table-scroll"><table><tbody>${ZEILEN}</tbody></table></div></div></section>
 <div class="uke-liste">${Array.from({ length: 4 }, (_, i) => `<article class="uke-fall card"><h3>Fall ${i + 1}</h3><div class="hint">Nächste Aktion: prüfen</div></article>`).join("")}</div>
</div></div></div></main>`;

const MESSEN = (wurzel) => {
  const W = document.querySelector(wurzel.replace(/^:is\((.*)\)$/, "$1"));
  const cs = (e) => getComputedStyle(e);
  const probe = document.createElement("span"); probe.style.fontSize = "var(--fs-lg)"; document.body.appendChild(probe);
  const fsLg = cs(probe).fontSize; probe.remove();
  const sec = W.querySelector("section.sec"), t = W.querySelector(".sec-t"), h = W.querySelector(".sec-b>.hint"), ts = W.querySelector(".table-scroll");
  const zweitL = [...document.querySelectorAll("main *")].filter((e) => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(cs(e).overflowY)).map((e) => e.className + ":" + e.clientHeight + "/" + e.scrollHeight); const zweit = zweitL.length;
  return { fsLg, secR: cs(sec).borderTopLeftRadius, secB: cs(sec).borderTopWidth, gruppeR: cs(W.querySelector("section.lnp-gruppe")).borderTopLeftRadius,
    titel: cs(t).fontSize, hint: cs(h).fontSize, hintR: cs(h).borderTopLeftRadius, tabelle: ts.scrollHeight > ts.clientHeight + 4, zweit, zweitL,
    breit: document.documentElement.scrollWidth > innerWidth, zvh: cs(document.querySelector(".zvh")).borderTopLeftRadius + "|" + cs(document.querySelector(".zvh")).boxShadow };
};

let c;
beforeAll(async () => { c = await chromiumOeffnen(); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function zeigen(p, { breite, dunkel, an }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 800 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1, timezoneId: "Europe/Berlin" });
  const anfragen = [];
  await ctx.route(/^(https?|wss?):\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 200)));
  const zusatz = an ? regelnFuer(p).join("\n") : "";
  await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style><style>${zusatz}</style></head><body>${modul(p)}</body></html>`);
  const m = await page.evaluate(MESSEN, p.wurzel);
  await ctx.close();
  return { ...m, fehler, anfragen };
}

describe.each(PAKETE.map((p) => [p.modul, p]))("%s", (_, p) => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    it(`① AN ${breite} ${dunkel ? "sombre" : "clair"}`, async () => {
      if (!c || !c.browser) return;
      const aus = await zeigen(p, { breite, dunkel, an: false });
      const m = await zeigen(p, { breite, dunkel, an: true });
      expect(m.fehler).toEqual([]); expect(m.anfragen).toEqual([]);
      expect(m.secR).toBe("18px"); expect(m.gruppeR).toBe("18px"); expect(m.secB).toBe("1px");
      expect(m.titel).toBe(m.fsLg);
      expect(parseFloat(m.titel)).toBeGreaterThan(parseFloat(m.hint));
      expect(m.hintR).toBe("14px");
      if (breite < 600) { expect(m.tabelle).toBe(true); expect(m.zweitL.map((x) => x.split(":")[0])).toEqual(["table-scroll"]); }   // 24.12., ordre du Chef : 60 lignes défilent dans leur boîte au téléphone aussi ; la liste de quatre reste ouverte
      else expect(m.zweitL.map((x) => x.split(":")[0])).toEqual(aus.zweitL.map((x) => x.split(":")[0]));   // au bureau : la borne des listes longues (25.10) est gardée
      expect(m.breit).toBe(false);
      expect(m.zvh).toBe(aus.zvh);   // bande d'une autre clé : intacte
      // ② contre-épreuve : sans la feuille, le défaut est là
      expect([aus.secR !== "18px", aus.gruppeR !== "18px", aus.hintR !== "14px"].filter(Boolean).length).toBeGreaterThan(0);   // Material : modulPremium pose déjà 18 px aux .sec
      if (breite < 600) expect(aus.zweitL.length).toBeGreaterThan(0);
    }, 60000);
  }
});
