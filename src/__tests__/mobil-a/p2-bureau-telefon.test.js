// ============================================================
//  MOBIL-A (30.11.2026) · P2-1, P2-3, P2-4, P2-6 — le bureau au téléphone.
//  L'ordre de la propriétaire : « toute l'app doit pouvoir être utilisable sur un iPhone et Android ».
//  ROUGE sur la base (m3/hf-1130 @ec1f65c688), VERT avec styles/mobilA.js :
//   · P2-1  Anträge, carte Urlaub/Krank, 320 px : « Ablehnen » sortait de sa boîte (.sec-b{overflow-x:hidden}) ;
//   · P2-3  un seul défilement : les boîtes bornées (.cock-cols .sec-b, .kf-liste, .table-scroll, .tbl-wrap…)
//           défilaient dans la page ; au bureau (1280 px) elles gardent leur borne ;
//   · P2-4  les tableaux très larges gardent leur première colonne à gauche quand on défile en travers ;
//   · P2-6  les « ⓘ » (span.nk-info / .ef-info / .amp-info) se touchent sur 44 px sans changer de taille à l'œil.
//  L'app vraie (serveur vite, démo `?demo=dispo`, rôle Administrator), au doigt. Un fichier, un démarrage d'app.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { starten, seite, rolleOeffnen, sicht, groesse, TREFFER, TELEFONE } from "./_app.js";

let app, p;
beforeAll(async () => {
  app = await starten();
  p = await seite(app, TELEFONE.and360);
  await rolleOeffnen(app, p, "Administrator");
}, 600000);
afterAll(async () => { if (app) await app.zu(); });

const BOXEN = ".cock-cols .sec-b, .kf-liste, .table-scroll, .tbl-wrap, .table-scroll.tbl-karten>.tbl, .co-finanzen .fin-bst-liste";

describe("MOBIL-A · P2-1 · Anträge : « Ablehnen » reste dans sa boîte", () => {
  for (const vp of ["se320", "and360", "se375"]) {
    it(`${vp} : chaque geste d'une carte de demande est entier et touchable`, async () => {
      await groesse(p, TELEFONE[vp]);
      await sicht(p, "antr");
      const m = await p.evaluate(() => {
        const W = document.documentElement.clientWidth, raus = [], gesehen = [];
        const kasten = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { if (/hidden|clip|auto|scroll/.test(getComputedStyle(x).overflowX)) return x; } return null; };
        for (const b of document.querySelectorAll(".antrag-btns > button")) {
          if (!b.checkVisibility()) continue;
          // pas de scrollIntoView ici : il ferait défiler en travers la boîte même qui coupe (.sec-b{overflow-x:hidden}
          // reste un conteneur qu'un script peut faire défiler) et cacherait la faute
          const r = b.getBoundingClientRect(), k = kasten(b), kr = k ? k.getBoundingClientRect() : { left: 0, right: W };
          const rechts = Math.min(W, k ? kr.left + k.clientLeft + k.clientWidth : W);
          gesehen.push(b.textContent.trim());
          if (r.right > rechts + 0.5 || r.left < Math.max(0, kr.left) - 0.5) raus.push(`« ${b.textContent.trim()} » ${Math.round(r.left)}..${Math.round(r.right)} > ${Math.round(rechts)}`);
        }
        return { raus, gesehen, quer: document.documentElement.scrollWidth - W };
      });
      expect(m.gesehen.filter((t) => /Ablehnen/.test(t)).length, "témoin : des cartes de demande avec « Ablehnen »").toBeGreaterThan(0);
      expect(m.raus, "gestes coupés").toEqual([]);
      expect(m.quer, "la page ne défile pas en travers").toBeLessThanOrEqual(0);
    }, 180000);
  }
});

describe("MOBIL-A · P2-3 · au téléphone, la page est le seul défilement vertical", () => {
  const SICHTEN = ["cockpit", "todos", "statkosten", "berichte", "matverfolgung", "fzzuord", "finanzen", "dokumente", "stamm", "bilanz"];
  it("and360 : aucune boîte bornée ne défile dans la page (10 écrans)", async () => {
    await groesse(p, TELEFONE.and360);
    const innen = [];
    let gesehen = 0;
    for (const v of SICHTEN) {
      await sicht(p, v);
      const m = await p.evaluate((sel) => {
        const R = []; let n = 0;
        for (const e of document.querySelectorAll(sel)) {
          if (!e.checkVisibility() || e.closest(".modal,.modal-bg,[role=dialog],.mx-sheet")) continue;
          n++;
          const cs = getComputedStyle(e);
          if (/auto|scroll/.test(cs.overflowY) && e.scrollHeight > e.clientHeight + 2) R.push(`${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/).join(".")} ${e.clientHeight}/${e.scrollHeight} (max-height ${cs.maxHeight})`);
          // ce qui est plus large que sa boîte doit rester atteignable : défilement en travers gardé
          if (e.scrollWidth > e.clientWidth + 1 && !/auto|scroll/.test(cs.overflowX)) R.push(`${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/).join(".")} plus large que sa boîte sans défilement en travers (${cs.overflowX})`);
        }
        return { R, n };
      }, BOXEN);
      gesehen += m.n;
      for (const r of m.R) innen.push(`${v} : ${r}`);
    }
    expect(gesehen, "témoin : des boîtes visées sont à l'écran").toBeGreaterThan(5);
    expect(innen, "boîtes qui défilent dans la page").toEqual([]);
  }, 600000);

});

describe("MOBIL-A · P2-4 · tableaux très larges : la première colonne reste à gauche", () => {
  for (const v of ["dokumente", "quartal", "rentab", "loehne", "material", "bilanz"]) {
    it(`and360 · ${v} : après un défilement en travers, la première cellule est toujours là`, async () => {
      await groesse(p, TELEFONE.and360);
      await sicht(p, v);
      // M13, 04.12 (décision M3) — MATERIAL n'a plus de tableau large à 360 px : sa seule enveloppe
      // (.table-scroll.tbl-karten, MaterialVerfolgung) se replie en cartes sous 620 px, voulu depuis
      // 04.09 (ronde responsive) / 29.09 (styles.js, écart 5 du sweep). Le témoin ne disparaît pas et
      // aucune borne ne baisse : un tableau de BANC, nommé (data-banc="p2-4-zeuge"), plus large que
      // l'écran, est posé dans une .table-scroll de la vraie page (la vraie feuille s'y applique) ;
      // la sonde doit le voir, et il est retiré après. « 0 débordement de page » se mesure AVANT, sur
      // la vue réelle.
      if (v === "material") {
        const ueber = await p.evaluate(() => document.scrollingElement.scrollWidth - innerWidth);
        expect(ueber, "material (vue réelle) : la page ne déborde pas en travers").toBeLessThanOrEqual(0);
        await p.evaluate(() => {
          const ziel = document.querySelector("main .content") || document.querySelector("main") || document.body;
          const box = document.createElement("div"); box.className = "table-scroll"; box.dataset.banc = "p2-4-zeuge";
          const zeilen = [1, 2, 3].map((i) => `<tr>${Array.from({ length: 12 }, (_, k) => `<td style="min-width:110px">Z${i}·S${k + 1}</td>`).join("")}</tr>`).join("");
          box.innerHTML = `<table class="tbl banc-zeuge-p2-4"><thead><tr>${Array.from({ length: 12 }, (_, k) => `<th>S${k + 1}</th>`).join("")}</tr></thead><tbody>${zeilen}</tbody></table>`;
          ziel.prepend(box);
        });
      }
      const m = await p.evaluate(async () => {
        const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const R = [];
        const tabellen = [...document.querySelectorAll("table")].filter((t) => t.checkVisibility() && !t.classList.contains("tbl-karten") && t.closest(".table-scroll,.tbl-wrap,.matrix-scroll"));
        for (const t of tabellen) {
          const box = t.closest(".table-scroll,.tbl-wrap,.matrix-scroll");
          if (box.scrollWidth < box.clientWidth + 200) continue;
          const zeile = t.tBodies[0] && [...t.tBodies[0].rows].find((r) => r.cells.length > 2 && r.cells[0].colSpan === 1);
          if (!zeile) continue;
          box.scrollIntoView({ block: "center", behavior: "instant" });
          box.scrollLeft = 0; await frame();
          const vorher = zeile.cells[0].getBoundingClientRect().left;
          box.scrollLeft = 300; await frame();
          const nach = zeile.cells[0].getBoundingClientRect().left;
          const grund = getComputedStyle(zeile.cells[0]).backgroundColor;
          box.scrollLeft = 0;
          R.push({ breite: t.scrollWidth, vorher: Math.round(vorher), nach: Math.round(nach), grund, klasse: t.className });
        }
        return R;
      });
      if (v === "material") {
        await p.evaluate(() => document.querySelectorAll('[data-banc="p2-4-zeuge"]').forEach((e) => e.remove()));
        expect(m.some((t) => /banc-zeuge-p2-4/.test(t.klasse)), "material : la sonde voit le tableau témoin du banc").toBe(true);
      }
      expect(m.length, "témoin : un tableau plus large que l'écran").toBeGreaterThan(0);
      for (const t of m) {
        expect(Math.abs(t.nach - t.vorher), `${t.klasse} (${t.breite} px) : la première cellule a filé à gauche`).toBeLessThanOrEqual(2);
        expect(t.grund, `${t.klasse} : la cellule collée a un fond (sinon les autres passent dessous à travers)`).not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
      }
    }, 180000);
  }
});

describe("MOBIL-A · P2-6 · les « ⓘ » se touchent sur 44 px, sans changer à l'œil", () => {
  for (const [v, sel] of [["qmcockpit", "span.nk-info"], ["abweichungen", "span.nk-info"], ["auditmappe", "span.amp-info"], ["entscheidungen", "span.ef-info"]]) {
    it(`and360 · ${v} : ${sel}`, async () => {
      await groesse(p, TELEFONE.and360);
      await sicht(p, v);
      const m = await p.evaluate(({ sel, T }) => {
        const TREFFER = eval(T);
        return [...document.querySelectorAll(sel)].filter((e) => e.checkVisibility()).slice(0, 3).map((e) => TREFFER(e, 44));
      }, { sel, T: `(${TREFFER.toString()})` });
      if (v === "qmcockpit" && !m.length) return;   // la démo ne pose le « ⓘ » du QM qu'avec des écarts ouverts ; Abweichungen le porte toujours
      expect(m.length, `témoin : ${sel} à l'écran`).toBeGreaterThan(0);
      for (const z of m) {
        expect(z.seite, `${sel} : zone touchée (arrêt : ${z.an})`).toBeGreaterThanOrEqual(44);
        expect(Math.max(...z.rect), `${sel} : taille visible inchangée (13 × 14)`).toBeLessThanOrEqual(18);
      }
      expect(app.fremd).toEqual([]);
    }, 180000);
  }
});

describe("MOBIL-A · P3 · le bouton « J » et la barre du bas (garde)", () => {
  // Mesuré à la base : le « J » (.jd-knopf) est posé DANS la barre du bas, dans une place que la barre lui réserve
  // (body:has(.jd-knopf) .mobbar{padding-right…}, styles.js EXT-24) ; il ne recouvre aucun de ses boutons, aux 5 tailles.
  // Ce banc garde ce contrat (le diagnostic le relevait comme « fixe » parce qu'il est position:fixed).
  for (const vp of Object.keys(TELEFONE)) {
    it(`${vp} : le « J » ne recouvre aucun bouton de la barre`, async () => {
      await groesse(p, TELEFONE[vp]);
      await sicht(p, "lage");
      const m = await p.evaluate(() => {
        const j = document.querySelector(".jd-knopf"), bar = document.querySelector(".mobbar");
        if (!j || !bar || !j.checkVisibility() || !bar.checkVisibility()) return { fehlt: true };
        const r = j.getBoundingClientRect();
        const ueber = [...bar.querySelectorAll("button,a")].filter((e) => e.checkVisibility()).filter((e) => { const s = e.getBoundingClientRect(); return !(r.right <= s.left || s.right <= r.left || r.bottom <= s.top || s.bottom <= r.top); }).map((e) => e.textContent.trim().slice(0, 20));
        return { ueber, rechts: Math.round(r.right), W: document.documentElement.clientWidth };
      });
      expect(m.fehlt, "témoin : le « J » et la barre du bas").toBeUndefined();
      expect(m.ueber, "boutons de la barre sous le « J »").toEqual([]);
      expect(m.rechts).toBeLessThanOrEqual(m.W);
    }, 180000);
  }
});

describe("MOBIL-A · P2-3 · au bureau rien ne change (en dernier : la page du téléphone est fermée avant)", () => {
  it("au bureau (1280 × 900, souris) les boîtes gardent leur borne", async () => {
    await p.context().close();   // une seule app ouverte à la fois : la machine des bancs est chargée
    const ctx = await app.browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.route(/.*/, (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || /^(data|blob):/.test(u.protocol) ? r.continue() : r.abort(); });
    const b = await ctx.newPage();
    await rolleOeffnen(app, b, "Administrator");
    await sicht(b, "todos");
    const m = await b.evaluate(() => [...document.querySelectorAll(".kf-liste")].filter((e) => e.checkVisibility() && !e.classList.contains("ganz")).map((e) => getComputedStyle(e).maxHeight));
    await ctx.close();
    expect(m.length, "témoin : des listes au bureau").toBeGreaterThan(0);
    expect(m.filter((x) => x === "none"), "listes du bureau devenues sans borne").toEqual([]);
  }, 600000);
});
