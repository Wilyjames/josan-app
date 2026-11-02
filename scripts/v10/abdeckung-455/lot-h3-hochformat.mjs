// ============================================================
//  WORTLAUT 473, LOT H3 : les 77 recettes de l'écran telefon-hochformat-474, jouées en LOCAL.
//  « oui on doit aller a 100% » (473). Chaque recette se joue au téléphone en portrait
//  (360 x 740, 375 x 812, 412 x 915 par défaut ; LOTH_BREITEN pour en choisir), en clair puis
//  en sombre, sur le harnais `?dev=dispo` (une entrée du menu = une recette) et `?dev=ma`
//  (un onglet du Mitarbeiter = une recette). La lecture est celle du relevé de la clause 474
//  (scripts/handbuch/responsive-474-messen.mjs) : la même fonction de mesure, ici rendue par
//  recette et jugée sur la phrase de la recette.
//
//  La règle des aplats d'or, telle que la recette l'écrit : « aucun geste RÉPÉTÉ d'une liste
//  n'est un aplat d'or ». Un aplat compte quand au moins deux gestes de même signature
//  (balise, classes, ancre) ET de même libellé sont dorés sur l'écran, hors d'un état choisi (.on, aria-pressed,
//  aria-selected, aria-current) : le geste principal unique d'une page garde l'or de la
//  maison (LA FINITION, 423), et un onglet choisi n'est pas un geste.
//
//  Usage : LOTH_BASE=http://localhost:5253 node scripts/v10/abdeckung-455/lot-h3-hochformat.mjs [--nur plan,lage,ma]
// ============================================================
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { starten, BASE, warte, urteil } from "./lot-h-lib.mjs";

const SCHIRM = "telefon-hochformat-474";
const REG = JSON.parse(readFileSync(resolve("src/diagnose/schirme-nach-abbildung.json"), "utf8"));
const REZEPTE = REG.schirme.find((s) => s.id === SCHIRM).rezepte;
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const NUR = (arg("--nur", "") || "").split(",").filter(Boolean);
const BREITEN = (process.env.LOTH_BREITEN || "360x740,375x812,412x915").split(",").map((s) => s.split("x").map(Number));
const LADEN = /Wird geladen|Chargement|Loading/;

/** La mesure de la clause 474, recopiée de scripts/handbuch/responsive-474-messen.mjs (même règle,
 *  même seuils), plus deux lectures : le titre de l'écran et la signature des aplats. */
function messen() {
  const W = innerWidth;
  const vis = (e) => {
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(e);
    if (s.visibility === "hidden" || s.display === "none" || +s.opacity === 0) return false;
    if (e.closest("details:not([open]) > :not(summary)")) return false;
    return true;
  };
  const name = (e) => e.tagName.toLowerCase()
    + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).filter((c) => c !== "on").slice(0, 2).join(".") : "")
    + (e.getAttribute("data-anker") ? `[${e.getAttribute("data-anker")}]` : "");
  const zaehle = (liste, n = 8) => { const m = {}; for (const k of liste) m[k] = (m[k] || 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n); };
  const HORS = ".side:not(.open) *, .pa2-koerper:not(.pa2-auf) *, [aria-hidden=true] *";
  const alle = [...document.querySelectorAll("body *")].filter((e) => !e.matches(HORS) && vis(e));
  const inScroller = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const ox = getComputedStyle(p).overflowX; if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") return true; } return false; };
  const fixe = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { if (getComputedStyle(p).position === "fixed") return true; } return false; };
  const dehors = alle.filter((e) => { const r = e.getBoundingClientRect(); return r.right > W + 1 && !inScroller(e) && !fixe(e); });
  const ziele = alle.filter((e) => e.matches("button, a[href], select, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea, [role=button], [role=tab], summary"));
  const kiste = (e) => { const l = e.closest("label"); return (l && l.contains(e) ? l : e).getBoundingClientRect(); };
  const klein = ziele.filter((e) => kiste(e).height < 43.5);
  const mitText = alle.filter((e) => [...e.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim().length > 1));
  const coupes = mitText.filter((e) => {
    if (e.matches("input, textarea, select, option")) return false;
    if (e.scrollWidth <= e.clientWidth + 1 || e.clientWidth <= 2) return false;
    const s = getComputedStyle(e);
    if (!(s.overflowX === "hidden" || s.overflowX === "clip" || s.textOverflow === "ellipsis")) return false;
    if (e.closest("[title]")) return false;
    return true;
  });
  const panneaux = alle.filter((e) => e.matches(".geld-banner.reihe, .pa2:not(.pa2-zeile)") && !e.closest(".dispo-falte"));
  const gold = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 40) return false; let h; const d = mx - mn;
    if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360;
    return h >= 28 && h <= 55 && mx > 120; };
  const rgbs = (t) => [...String(t).matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/g)].map((m) => ({ r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] }));
  const gewaehlt = (e) => e.matches(".on, [aria-pressed=true], [aria-selected=true], [aria-current]:not([aria-current=false])");
  const aplats = ziele.filter((e) => {
    if (gewaehlt(e)) return false;
    const s = getComputedStyle(e);
    const bg = rgbs(s.backgroundColor)[0];
    if (bg && bg.a > 0.85 && gold(bg.r, bg.g, bg.b)) return true;
    const im = rgbs(s.backgroundImage);
    return im.length > 0 && im.every((c) => c.a > 0.85 && gold(c.r, c.g, c.b));
  });
  // Un geste RÉPÉTÉ d'une liste : même signature ET même libellé, au moins deux fois (« Öffnen » de
  // chaque tâche, « ok » de chaque ligne). Deux gestes principaux différents (« Speichern », « Passwort
  // ändern ») ne sont pas une liste.
  const aplatsJe = zaehle(aplats.map((e) => name(e) + " « " + (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) + " »"), 50);
  const wiederholt = aplatsJe.filter(([, n]) => n >= 2);
  const titel = (document.querySelector('[data-anker="schale-schirm-titel"]')?.textContent || "").replace(/\s+/g, " ").trim();
  return {
    breite: W, hscroll: document.documentElement.scrollWidth > W + 1,
    dehors: dehors.length, dehorsBsp: zaehle(dehors.map(name), 4),
    zieleUnter44: klein.length, zieleBsp: zaehle(klein.map((e) => `${name(e)} ${Math.round(kiste(e).height)}`), 4),
    coupes: coupes.length, coupesBsp: zaehle(coupes.map(name), 4),
    panneaux: panneaux.length, panneauxBsp: zaehle(panneaux.map(name), 4),
    aplats: aplats.length, aplatsWiederholt: wiederholt.reduce((s, [, n]) => s + n, 0), aplatsWiederholtBsp: wiederholt.slice(0, 4),
    titel,
  };
}

async function thema(page, th) {
  await page.evaluate((t) => { document.documentElement.dataset.theme = t; try { localStorage.setItem("josan-theme", t); } catch { /* confort */ } }, th);
  await warte(250);
}
async function bereitSel(page, sek = 15, sel = ".content, .macontent") {
  const t0 = Date.now();
  while (Date.now() - t0 < sek * 1000) {
    const ok = await page.evaluate((s, src) => { const c = document.querySelector(s); if (!c) return false; const t = c.textContent.replace(/\s+/g, " ").trim(); return t.length > 0 && !new RegExp(src).test(t.slice(0, 400)); }, sel, LADEN.source).catch(() => false);
    if (ok) return true;
    await warte(400);
  }
  return false;
}

// Le relevé, par recette : { rezept: { fenster: { light: m, dark: m } } }
const RELEVE = {};
const PROFIL = {};
const notiere = async (page, rezeptId, fenster, wer) => {
  if (!REZEPTE.find((r) => r.id === rezeptId)) return;
  RELEVE[rezeptId] = RELEVE[rezeptId] || {};
  PROFIL[rezeptId] = PROFIL[rezeptId] || wer;
  const je = (RELEVE[rezeptId][fenster] = {});
  for (const th of ["light", "dark"]) {
    await thema(page, th);
    await page.evaluate(() => scrollTo(0, 0));
    await warte(200);
    je[th] = await frist(page.evaluate(messen), 45000).catch((e) => ({ fehler: String(e.message || e).slice(0, 200) }));
  }
  console.log(`  ${fenster} ${rezeptId} (${wer}) ${["light", "dark"].map((t) => fehlerVon(je[t], true).length).join("/")}`);
};
/** Une lecture qui ne revient pas en 45 s est un écran figé : elle se rend en erreur, la page se recharge. */
function frist(p, ms) { return Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error(`aucune réponse de la page en ${ms / 1000} s`)), ms))]); }

const fehlerVon = (m, mitTitel) => {
  const f = [];
  if (!m || m.fehler) return ["mesure impossible : " + (m && m.fehler)];
  if (m.hscroll) f.push("la page défile en largeur");
  if (m.dehors) f.push(`${m.dehors} élément(s) dépassent le bord droit : ${JSON.stringify(m.dehorsBsp)}`);
  if (m.zieleUnter44) f.push(`${m.zieleUnter44} geste(s) sous 44 px : ${JSON.stringify(m.zieleBsp)}`);
  if (m.coupes) f.push(`${m.coupes} texte(s) coupé(s) sans title : ${JSON.stringify(m.coupesBsp)}`);
  if (m.panneaux) f.push(`${m.panneaux} panneau(x) de bureau déplié(s) : ${JSON.stringify(m.panneauxBsp)}`);
  if (m.aplatsWiederholt) f.push(`${m.aplatsWiederholt} geste(s) répété(s) en aplat d or : ${JSON.stringify(m.aplatsWiederholtBsp)}`);
  if (mitTitel && !m.titel) f.push("schale-schirm-titel vide");
  return f;
};

const demoMid = (() => { try { const m = readFileSync(resolve("src/lib/demoData.js"), "utf8").match(/mitarbeiter:\[[\s\S]*?id:"([^"]+)"/); return m ? m[1] : ""; } catch { return ""; } })();

// Les deux recettes du Wochenplan : leur lecture propre, par largeur.
const WP = { reihe: {}, woche: {} };
async function wochenplanLesen(page, fenster) {
  const r = {};
  for (const th of ["light", "dark"]) {
    await thema(page, th);
    await page.evaluate(() => scrollTo(0, 0)); await warte(300);
    r[th] = await page.evaluate(() => {
      const q = (a) => document.querySelector(`[data-anker="${a}"]`);
      // La grille se mesure à son conteneur .wm (sa barre des jours comprise), comme le relevé de la clause
      // 474 (responsive-474-messen.mjs) et la mesure du 502 (1 203 px à 375 x 812) : wochenplan.raster vit
      // dans .wm, sous la barre des jours qui fait partie de la grille.
      const raster0 = q("wochenplan.raster");
      const raster = raster0 ? (raster0.closest(".wm") || raster0) : null;
      const rTop = raster ? raster.getBoundingClientRect().top + scrollY : null;
      const vis = (e) => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.display !== "none" && s.visibility !== "hidden"; };
      const darueber = rTop == null ? [] : [...document.querySelectorAll(".geld-banner, .pa2, .jd-band, .josan-band, [data-anker='josan-band'], .card.ja")]
        .filter((e) => vis(e) && !e.closest(".dispo-falte") && !e.closest(".dispo-falten") && e.getBoundingClientRect().top + scrollY < rTop).map((e) => e.className.toString().slice(0, 40));
      const horsRangee = [...document.querySelectorAll(".geld-banner.reihe, .pa2:not(.pa2-zeile), .jd-band, .josan-band")]
        .filter((e) => vis(e) && !e.closest(".dispo-falten") && !e.closest(".dispo-falte") && !e.closest(".pa2-koerper:not(.pa2-auf)")).map((e) => e.className.toString().slice(0, 40));
      const falten = q("dispo.falten");
      const fTop = falten ? falten.getBoundingClientRect().top + scrollY : null;
      const fs = [...document.querySelectorAll('[data-anker="dispo.falte"]')].filter(vis);
      const koepfe = fs.map((d) => { const k = d.querySelector("summary"); const t = d.querySelector(".dispo-falte-titel"); return { offen: d.open, hoehe: Math.round(k.getBoundingClientRect().height), titel: t ? t.textContent.trim() : "", klein: t ? getComputedStyle(t).fontVariantCaps + "/" + getComputedStyle(t).textTransform : "", zahl: !!d.querySelector('[data-anker="dispo.falte.zahl"]'), pfeil: !!d.querySelector(".dispo-falte-pfeil") }; });
      // la poignée du Planungsassistent, ligne de la rangée
      const griff = q("planung.tiroir-oeffnen");
      const wp = document.querySelector(".wp");
      const nb = wp ? [...wp.querySelectorAll(":scope > button")].pop() : null;
      const wahl = wp ? wp.querySelector(".jw-wert") : null;
      const jw = wp ? wp.querySelector(".jw") : null;
      return {
        innerHeight, innerWidth, rasterTop: rTop == null ? null : Math.round(rTop), darueber, horsRangee, faltenTop: fTop == null ? null : Math.round(fTop),
        falten: koepfe, griff: griff ? { hoehe: Math.round(griff.getBoundingClientRect().height), inFalten: !!griff.closest('[data-anker="dispo.falten"]') } : null,
        woche: nb ? { rechts: Math.round(nb.getBoundingClientRect().right), label: nb.getAttribute("aria-label"), wahlTitle: (jw && (jw.getAttribute("title") || jw.querySelector("[title]")?.getAttribute("title"))) || "", wahlText: wahl ? wahl.textContent.trim() : "", wahlEllipse: wahl ? getComputedStyle(wahl).textOverflow : "" } : null,
      };
    });
  }
  // ouvrir un dépliant (le premier), lire son corps ; puis le tiroir du Planungsassistent
  await thema(page, "light");
  r.offen = await page.evaluate(async () => {
    const d = [...document.querySelectorAll('[data-anker="dispo.falte"]')].find((x) => x.querySelector('[data-anker="dispo.falte.koerper"]')?.children.length);
    if (!d) return null;
    d.querySelector("summary").click();
    await new Promise((res) => setTimeout(res, 500));
    const k = d.querySelector('[data-anker="dispo.falte.koerper"]');
    const s = getComputedStyle(k);
    const titel = d.querySelector(".dispo-falte-titel").textContent.trim();
    const doppelt = [...k.querySelectorAll("h1,h2,h3,h4,.card-h,.pa2-titel")].filter((h) => getComputedStyle(h).display !== "none" && h.getBoundingClientRect().height > 0 && h.textContent.trim() === titel).length;
    const rahmen = getComputedStyle(k.firstElementChild || k).borderTopWidth;
    const res = { titel, hoehe: Math.round(k.getBoundingClientRect().height), scrollH: k.scrollHeight, overflowY: s.overflowY, grenze: Math.round(Math.min(innerHeight * 0.56, 480)), doppelterTitel: doppelt, rahmenKind: rahmen };
    d.querySelector("summary").click();
    return res;
  });
  r.tiroir = await page.evaluate(async () => {
    const g = document.querySelector('[data-anker="planung.tiroir-oeffnen"]');
    if (!g) return null;
    g.click();
    await new Promise((res) => setTimeout(res, 600));
    const t = document.querySelector('[data-anker="planung.tiroir"]');
    const v = t && t.querySelector('[data-anker="planung.woche-vorschlagen"]');
    const bg = v ? getComputedStyle(v).backgroundColor + " " + getComputedStyle(v).backgroundImage : "";
    const res = { auf: !!(t && t.classList.contains("pa2-auf")), vorschlagImTiroir: !!v, vorschlagHintergrund: bg };
    document.querySelector('[data-anker="planung.tiroir-schliessen"]')?.click();
    await new Promise((res2) => setTimeout(res2, 300));
    return res;
  });
  WP.reihe[fenster] = r;
}

const istGold = (txt) => {
  const m = [...String(txt).matchAll(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/g)].map((x) => [+x[1], +x[2], +x[3], x[4] == null ? 1 : +x[4]]);
  return m.some(([r, g, b, a]) => { if (a < 0.85) return false; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 40) return false; const d = mx - mn; let h; if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; return h >= 28 && h <= 55 && mx > 120; });
};

const { browser, page } = await starten(375, 812);
try {
  for (const [bw, bh] of BREITEN) {
    const fenster = `${bw}x${bh}`;
    await page.setViewport({ width: bw, height: bh, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    if (!NUR.length || NUR.some((n) => n !== "ma")) {
      await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForSelector(".pw-tile, [data-view]", { timeout: 120000 }).catch(() => {});
      await warte(2000);
      const kacheln = await page.$$eval(".pw-tile .pw-role", (a) => a.map((e) => e.textContent.trim()));
      const gesehen = new Set();
      for (let ki = 0; ki < Math.max(1, kacheln.length); ki++) {
        await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
        await page.waitForSelector(".pw-tile, .side-wechsel, [data-view]", { timeout: 60000 }).catch(() => {});
        await warte(800);
        if (!(await page.$(".pw-tile"))) { const k = await page.$(".side-wechsel"); if (k) { await k.evaluate((e) => e.click()); await page.waitForSelector(".pw-tile", { timeout: 20000 }).catch(() => {}); } }
        const tiles = await page.$$(".pw-tile");
        const wer = kacheln[ki] || "(sans tuile)";
        if (tiles[ki]) await tiles[ki].evaluate((e) => e.click());
        await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
        await bereitSel(page, 20); await warte(800);
        const eintraege = await page.$$eval(".side-grp-items [data-view]", (a) => a.map((e) => e.getAttribute("data-view")));
        for (const id of eintraege) {
          if (gesehen.has(id)) continue;
          if (NUR.length && !NUR.includes(id)) continue;
          gesehen.add(id);
          const ok = await page.evaluate((v) => { const b = document.querySelector(`.side-grp-items [data-view="${v}"]`); if (!b) return false; b.click(); return true; }, id);
          if (!ok) continue;
          await warte(300); await bereitSel(page, 15); await warte(id === "plan" ? 1800 : 700);
          try {
            await frist(notiere(page, "hoch474-" + id, fenster, wer), 120000);
            if (id === "plan") await frist(wochenplanLesen(page, fenster), 120000);
          } catch (e) {
            console.log(`  ${fenster} ${id} : ${String(e.message || e).slice(0, 160)} ; la tuile suivante repart d'une page neuve`);
            RELEVE["hoch474-" + id] = RELEVE["hoch474-" + id] || {};
            RELEVE["hoch474-" + id][fenster] = RELEVE["hoch474-" + id][fenster] || { light: { fehler: String(e.message || e).slice(0, 160) }, dark: { fehler: String(e.message || e).slice(0, 160) } };
            break;
          }
        }
      }
    }
    if (!NUR.length || NUR.includes("ma")) {
      await page.goto(BASE + "/?dev=ma" + (demoMid ? "&mid=" + encodeURIComponent(demoMid) : ""), { waitUntil: "domcontentloaded", timeout: 120000 });
      await page.waitForSelector('[data-anker^="ma-tab-"], .macontent', { timeout: 60000 }).catch(() => {});
      await warte(2500);
      const tabs = await page.$$eval('[data-anker^="ma-tab-"]', (a) => a.map((b) => b.getAttribute("data-anker")));
      for (const t of [...new Set(tabs)]) {
        await page.evaluate((x) => { document.querySelector(`[data-anker="${x}"]`)?.click(); }, t);
        await warte(300); await bereitSel(page, 15, ".macontent, .content"); await warte(700);
        await notiere(page, "hoch474-" + t.replace(/^ma-tab-/, "ma-"), fenster, "mitarbeiter");
      }
    }
  }
  // Au bureau : l'ordre d'hier, aucun dispo.falten.
  if (!NUR.length || NUR.includes("plan")) {
    await page.setViewport({ width: 1280, height: 900, isMobile: false, hasTouch: false, deviceScaleFactor: 1 });
    await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
    await page.waitForSelector(".pw-tile, [data-view]", { timeout: 120000 }).catch(() => {});
    await warte(1500);
    await page.evaluate(() => { const t = [...document.querySelectorAll(".pw-tile")].find((e) => (e.querySelector(".pw-role")?.textContent || "").trim() === "Administrator"); if (t) t.click(); });
    await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
    await bereitSel(page, 20);
    await page.evaluate(() => document.querySelector('.side-grp-items [data-view="plan"]')?.click());
    await warte(2500);
    WP.bureau = await page.evaluate(() => {
      const raster = document.querySelector('[data-anker="wochenplan.raster"]');
      const rTop = raster ? raster.getBoundingClientRect().top + scrollY : null;
      const pa = [...document.querySelectorAll(".pa2, .geld-banner")].filter((e) => e.getBoundingClientRect().height > 0);
      return { falten: document.querySelectorAll('[data-anker="dispo.falten"]').length, rasterTop: rTop == null ? null : Math.round(rTop), panneauxAuDessus: pa.filter((e) => e.getBoundingClientRect().top + scrollY < rTop).length };
    });
  }
} finally {
  await browser.close();
}

// ---- les verdicts ----
const tally = {};
const gib = (id, profil, statut, lu, grund) => { urteil(SCHIRM, id, profil, statut, lu, grund); tally[statut] = (tally[statut] || 0) + 1; console.log(`${statut.padEnd(8)} ${id} ${grund ? "— " + grund.slice(0, 260) : ""}`); };
const PROF = (wer) => ({ Administrator: "master", Mitarbeiter: "mitarbeiter" }[wer] || String(wer || "master").toLowerCase());
for (const r of REZEPTE) {
  if (r.id === "hoch474-wochenplan-reihe" || r.id === "hoch474-wochenplan-woche") continue;
  const rel = RELEVE[r.id];
  if (!rel) { if (!NUR.length) gib(r.id, "master", "BLOCKED", null, "l'entrée du menu (ou l'onglet) n'a été trouvée sous aucune tuile de « Profil wählen »"); continue; }
  const fehler = [];
  for (const [f, je] of Object.entries(rel)) for (const th of ["light", "dark"]) for (const x of fehlerVon(je[th], !r.id.startsWith("hoch474-ma-"))) fehler.push(`${f} ${th} : ${x}`);
  const lu = Object.fromEntries(Object.entries(rel).map(([f, je]) => [f, Object.fromEntries(["light", "dark"].map((th) => [th, je[th] && { titel: je[th].titel, hscroll: je[th].hscroll, dehors: je[th].dehors, unter44: je[th].zieleUnter44, coupes: je[th].coupes, panneaux: je[th].panneaux, aplats: je[th].aplats, aplatsRepetes: je[th].aplatsWiederholt }]))]));
  if (!fehler.length) gib(r.id, PROF(PROFIL[r.id]), "PASS", lu);
  else gib(r.id, PROF(PROFIL[r.id]), "FAIL", lu, fehler.slice(0, 4).join(" ; "));
}
// Le Wochenplan
if (Object.keys(WP.reihe).length) {
  const fr = [], fw = [];
  for (const [f, r] of Object.entries(WP.reihe)) {
    for (const th of ["light", "dark"]) {
      const x = r[th];
      // Wortlaut 502 : la Dispo repliée vient D'ABORD, dans le premier écran ; la grille APRÈS, à au plus
      // un écran et demi sous le haut ; aucun panneau déplié hors de la rangée.
      if (x.rasterTop == null) fr.push(`${f} ${th} : wochenplan.raster absent`);
      else if (x.rasterTop > 1.5 * x.innerHeight) fr.push(`${f} ${th} : la grille commence à ${x.rasterTop} px, plus d un écran et demi sous le haut (${x.innerHeight})`);
      if (x.horsRangee.length) fr.push(`${f} ${th} : panneau déplié hors de la rangée : ${x.horsRangee.join(", ")}`);
      if (x.faltenTop == null) fr.push(`${f} ${th} : dispo.falten absent`);
      else if (x.faltenTop > x.innerHeight) fr.push(`${f} ${th} : dispo.falten commence à ${x.faltenTop} px, hors du premier écran`);
      if (x.faltenTop != null && x.rasterTop != null && x.faltenTop > x.rasterTop) fr.push(`${f} ${th} : dispo.falten vient après la grille`);
      const schlecht = x.falten.filter((k) => k.offen || Math.abs(k.hoehe - 48) > 1 || !k.titel || !k.pfeil);
      if (!x.falten.length) fr.push(`${f} ${th} : aucun dispo.falte`);
      if (schlecht.length) fr.push(`${f} ${th} : dépliants hors règle ${JSON.stringify(schlecht.slice(0, 2))}`);
      if (!x.griff || !x.griff.inFalten) fr.push(`${f} ${th} : la ligne du Planungsassistent n est pas dans la rangée`);
      const w = x.woche;
      if (!w) fw.push(`${f} ${th} : barre de la semaine absente`);
      else {
        if (w.rechts > x.innerWidth) fw.push(`${f} ${th} : semaine suivante hors écran (bord ${w.rechts} > ${x.innerWidth})`);
        if (!w.wahlTitle) fw.push(`${f} ${th} : le libellé de la semaine n a pas de title`);
      }
    }
    if (!r.offen) fr.push(`${f} : aucun dépliant à ouvrir`);
    else {
      if (r.offen.hoehe > r.offen.grenze + 1) fr.push(`${f} : corps ouvert ${r.offen.hoehe} px > ${r.offen.grenze}`);
      if (r.offen.scrollH > r.offen.hoehe + 1 && !/auto|scroll/.test(r.offen.overflowY)) fr.push(`${f} : corps ouvert ne défile pas à l intérieur`);
      if (r.offen.doppelterTitel) fr.push(`${f} : titre double dans le corps ouvert`);
    }
    if (!r.tiroir || !r.tiroir.auf) fr.push(`${f} : la ligne du Planungsassistent n ouvre pas planung.tiroir`);
    else if (!r.tiroir.vorschlagImTiroir) fr.push(`${f} : planung.woche-vorschlagen absent du tiroir`);
    else if (istGold(r.tiroir.vorschlagHintergrund)) fr.push(`${f} : planung.woche-vorschlagen en aplat d or (${r.tiroir.vorschlagHintergrund})`);
  }
  if (!WP.bureau || WP.bureau.falten !== 0) fr.push(`bureau 1280 x 900 : dispo.falten présent (${WP.bureau && WP.bureau.falten})`);
  else if (!(WP.bureau.panneauxAuDessus > 0)) fr.push("bureau 1280 x 900 : les panneaux ne sont plus au-dessus de la grille");
  const luR = { ...Object.fromEntries(Object.entries(WP.reihe).map(([f, r]) => [f, { grille: r.light.rasterTop, ecran: r.light.innerHeight, depliants: r.light.falten.length, hauteurs: [...new Set(r.light.falten.map((k) => k.hoehe))], corps: r.offen, tiroir: r.tiroir }])), bureau: WP.bureau };
  gib("hoch474-wochenplan-reihe", "master", fr.length ? "FAIL" : "PASS", luR, fr.slice(0, 4).join(" ; "));
  const luW = Object.fromEntries(Object.entries(WP.reihe).map(([f, r]) => [f, { light: r.light.woche, dark: r.dark.woche }]));
  gib("hoch474-wochenplan-woche", "master", fw.length ? "FAIL" : "PASS", luW, fw.slice(0, 4).join(" ; "));
}
console.log("\n", JSON.stringify(tally));
