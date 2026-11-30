// ============================================================
//  MOBIL-A (30.11.2026) · P3 — l'app du Mitarbeiter au téléphone : les défauts cosmétiques du diagnostic.
//  L'ordre de la propriétaire : « toute l'app doit pouvoir être utilisable sur un iPhone et Android ».
//  ROUGE sur la base (m3/hf-1130 @ec1f65c688), VERT avec styles/mobilA.js :
//   · Heute : le titre « Weitere Schichten in deiner Mappe » dépassait de 3 px à 320 ;
//   · Heute › semaine : « frei » coupé (hauteur 13 px, ligne 17,4 px) ;
//   · Team : le bouton flottant recouvrait « Einschalten » et la croix « Später » du bandeau ;
//   · Tank : le solde (« −12,40 € ») tronqué dans sa tuile ;
//   · Plan › Nach der Schicht : l'Ist-Zeit coupée au milieu des chiffres.
//  L'app vraie (serveur vite, démo `?demo=ma`, personne inventée de demoData), au doigt. Un démarrage d'app.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { starten, seite, maOeffnen, maTab, groesse, bereit, TREFFER, TELEFONE } from "./_app.js";

let app, p;
beforeAll(async () => {
  app = await starten();
  p = await seite(app, TELEFONE.se320);
  await maOeffnen(app, p);
}, 600000);
afterAll(async () => { if (app) await app.zu(); });

describe("MOBIL-A · P3 · Heute", () => {
  for (const vp of ["se320", "and360"]) {
    it(`${vp} : aucun titre de section ne sort de l'écran ; « frei » n'est pas coupé`, async () => {
      await groesse(p, TELEFONE[vp]);
      await maTab(p, "ma-tab-heute");
      const m = await p.evaluate(() => {
        const W = document.documentElement.clientWidth;
        const titel = [...document.querySelectorAll(".maapp .mx-sec-h h3")].filter((e) => e.checkVisibility());
        const raus = titel.filter((e) => e.getBoundingClientRect().right > W + 0.5).map((e) => `« ${e.textContent.trim()} » → ${Math.round(e.getBoundingClientRect().right)} > ${W}`);
        const frei = [...document.querySelectorAll(".maapp .mx-day.off i")].filter((e) => e.checkVisibility());
        const gekappt = frei.filter((e) => e.scrollHeight > e.clientHeight + 0.5 || e.scrollWidth > e.clientWidth + 0.5).map((e) => `« ${e.textContent} » ${e.scrollWidth}×${e.scrollHeight} dans ${e.clientWidth}×${e.clientHeight}`);
        return { titel: titel.length, raus, frei: frei.length, gekappt, quer: document.documentElement.scrollWidth - W };
      });
      expect(m.titel, "témoin : des titres de section").toBeGreaterThan(0);
      expect(m.frei, "témoin : un jour « frei » dans la semaine").toBeGreaterThan(0);
      expect(m.raus, "titres hors de l'écran").toEqual([]);
      expect(m.gekappt, "« frei » coupé").toEqual([]);
      expect(m.quer).toBeLessThanOrEqual(0);
    }, 180000);
  }
});

describe("MOBIL-A · P3 · Team : le bouton flottant ne recouvre plus le bandeau", () => {
  for (const vp of ["se320", "and360", "se375"]) {
    it(`${vp} : « Einschalten » et « Später » se touchent ; la croix a 44 px`, async () => {
      await groesse(p, TELEFONE[vp]);
      await maTab(p, "ma-tab-chat");
      const m = await p.evaluate((T) => {
        const TREFFER = eval(T);
        const ein = [...document.querySelectorAll(".maapp .mx-team-push button")].find((b) => /Einschalten/.test(b.textContent));
        const spaeter = document.querySelector(".maapp .mx-team-push .mx-ib0");
        const fab = document.querySelector(".maapp .mx-team-fab");
        if (!ein || !spaeter || !fab) return { fehlt: [!!ein, !!spaeter, !!fab] };
        scrollTo({ top: 0, behavior: "instant" });
        const frei = (e) => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)); };
        const ueber = (a, b) => { const r = a.getBoundingClientRect(), s = b.getBoundingClientRect(); return !(r.right <= s.left || s.right <= r.left || r.bottom <= s.top || s.bottom <= r.top); };
        return { einFrei: frei(ein), spaeterFrei: frei(spaeter), einUnterFab: ueber(ein, fab), spaeterUnterFab: ueber(spaeter, fab), ziel: TREFFER(spaeter, 44).seite };
      }, `(${TREFFER.toString()})`);
      expect(m.fehlt, "témoin : bandeau « Benachrichtigungen » et bouton flottant à l'écran").toBeUndefined();
      expect(m.einUnterFab, "« Einschalten » sous le bouton flottant").toBe(false);
      expect(m.spaeterUnterFab, "« Später » sous le bouton flottant").toBe(false);
      expect(m.einFrei).toBe(true);
      expect(m.spaeterFrei).toBe(true);
      expect(m.ziel, "zone touchée de « Später »").toBeGreaterThanOrEqual(44);
    }, 180000);
  }
});

describe("MOBIL-A · P3 · Tank : le solde se lit en entier", () => {
  for (const vp of ["se320", "and360", "se375", "ip14", "and412"]) {
    it(`${vp} : aucun chiffre de la tête Tank n'est tronqué`, async () => {
      await groesse(p, TELEFONE[vp]);
      await maTab(p, "ma-tab-tank");
      const m = await p.evaluate(() => {
        const b = [...document.querySelectorAll(".maapp .mx-hero.mx-tkh .mx-hst b")].filter((e) => e.checkVisibility());
        return { n: b.length, neg: b.filter((e) => e.classList.contains("neg")).length, kurz: b.filter((e) => e.scrollWidth > e.clientWidth + 0.5).map((e) => `« ${e.textContent} » ${e.scrollWidth} > ${e.clientWidth}`) };
      });
      expect(m.n, "témoin : les tuiles de la tête Tank").toBeGreaterThan(0);
      expect(m.neg, "témoin : un solde négatif").toBeGreaterThan(0);
      expect(m.kurz, "chiffres tronqués").toEqual([]);
    }, 180000);
  }
});

describe("MOBIL-A · P3 · Plan › Nach der Schicht : l'Ist-Zeit sur une ligne", () => {
  it("se320 : l'heure saisie (« hh:mm – hh:mm ») n'est pas coupée au milieu des chiffres", async () => {
    await groesse(p, TELEFONE.se320);
    let befund = null;
    for (const woche of [0, -1, -2]) {
      await maTab(p, "ma-tab-plan");
      for (let i = 0; i < -woche; i++) { await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.getAttribute("aria-label") || x.textContent).includes("Vorherige Woche")); if (b) b.click(); }); await bereit(p); }
      const n = await p.evaluate(() => document.querySelectorAll('[data-anker="ma-plan-karte"]').length);
      for (let k = 0; k < n && !befund; k++) {
        await p.evaluate((k) => { const c = document.querySelectorAll('[data-anker="ma-plan-karte"]')[k]; if (c) c.click(); }, k);
        await p.waitForTimeout(900);
        befund = await p.evaluate(() => {
          const b = [...document.querySelectorAll('[data-testid="mc-ln-ist"] .mx-sd-r > span > b')].find((e) => e.checkVisibility() && /\d\d:\d\d\s*–\s*\d\d:\d\d/.test(e.textContent));
          if (!b) return null;
          b.scrollIntoView({ block: "center", behavior: "instant" });
          const lh = parseFloat(getComputedStyle(b).lineHeight) || 20;
          return { text: b.textContent, zeilen: Math.round(b.getBoundingClientRect().height / lh), w: Math.round(b.getBoundingClientRect().width) };
        });
        if (!befund) { await p.keyboard.press("Escape").catch(() => {}); await p.waitForTimeout(300); await maTab(p, "ma-tab-plan"); for (let i = 0; i < -woche; i++) { await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.getAttribute("aria-label") || x.textContent).includes("Vorherige Woche")); if (b) b.click(); }); await bereit(p); } }
      }
      if (befund) break;
    }
    expect(befund, "témoin : une schicht passée avec une Ist-Zeit saisie").not.toBeNull();
    expect(befund.zeilen, `« ${befund.text} » sur ${befund.zeilen} lignes (${befund.w} px)`).toBe(1);
    expect(app.fremd).toEqual([]);
  }, 600000);
});
