// ============================================================
//  TAGESBERICHT · DESIGN3 (M3, « le design TB.2 en prod ») MESURÉ dans Chromium : le vrai écran sur la démo de la maison
//  (données inventées, aucun réseau), sous la vraie feuille, avec la vraie bande du Ressort (scène browser/design3.jsx).
//   n° 1  ① clé design AN : la bande du module est la bande de nuit (rayon 20, titre 26 px, onglets ≥ 44 px, l'actif
//          en or) ; Team : une carte par onglet, sous-titre visible ; ② clé AUS : la Ressort-Leiste de la maison
//          (rayon 0, titre 13 px), intouchée.
//   n° 2  ③ vue Tag : l'Übergabe dans la colonne de contexte ; ④ vues KW / Monat / Jahr : montée mais cachée, jamais
//          en tête de la vue.
//   n° 13 ⑤ « Wer liest meinen Bericht? » EN BAS de la colonne de contexte (sous toutes les autres cases).
//   zoom  ⑥ 910 et 1152 px CSS (1366 à 150 %, 1440 à 125 %) : deux colonnes ; 1500 : contexte sur 4 des 12 colonnes du raster.
//   ⑦ 390 px : rien ne déborde ; les onglets de la bande font 44 px.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/design3.html";
const JETZT = new Date("2026-11-26T11:00:00+01:00");
const KONTEXT = ["design", "uebergabe", "rueckgabe", "vertretung", "ziele", "zielgespraech", "auftrag", "ablauf", "schnell", "vorschlag"];
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function szene(query, breite, messen, warten = ".tb-modul") {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.clock.setFixedTime(JETZT);
  await page.goto(basis + SEITE + "?" + query);
  await page.waitForSelector(warten, { timeout: 90000 });
  await page.waitForTimeout(500);
  const m = await page.evaluate(messen);
  await page.close();
  return m;
}

const band = () => {
  const z = document.querySelector("section.zentrale");
  const cs = z && getComputedStyle(z);
  const t = z && z.querySelector(".zentrale-titel");
  const glieder = z ? [...z.querySelectorAll(".zentrale-glied")] : [];
  const an = z && z.querySelector(".zentrale-glied.an");
  const aus = glieder.find((g) => !g.classList.contains("an"));
  const u = an && an.querySelector(".zentrale-glied-u");
  return {
    da: !!z, anker: z && z.dataset.anker, radius: cs && cs.borderTopLeftRadius, titel: t && getComputedStyle(t).fontSize,
    hoehe: glieder.map((g) => Math.round(g.getBoundingClientRect().height)),
    anBg: an && getComputedStyle(an).backgroundColor, ausBg: aus && getComputedStyle(aus).backgroundColor,
    unterSichtbar: !!(u && u.getBoundingClientRect().width > 20),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
};
const kontext = () => {
  const box = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().toJSON() : null; };
  const ue = document.querySelector("[data-zwei=uebergabe]");
  const fuss = document.querySelector(".tb-zwei>[data-zwei=fuss]");
  const zellen = [...document.querySelectorAll(".tb-zwei>:not(.tb-zwei-arbeit):not([data-zwei=fuss])")].filter((e) => e.getBoundingClientRect().height > 0);
  return {
    arbeit: box(".tb-zwei-arbeit"), oben: box(".tb-zwei-oben"), fuss: box(".tb-zwei>[data-zwei=fuss]"),
    ueDa: !!ue, ueSichtbar: !!(ue && ue.getBoundingClientRect().height > 0), ueBox: ue ? ue.getBoundingClientRect().toJSON() : null,
    ueTexte: ue ? ue.textContent.length : 0,
    frage: !!(fuss && [...fuss.querySelectorAll("button")].some((b) => /Wer liest meinen Bericht/.test(b.textContent))),
    frageOben: !!document.querySelector(".tb-zwei-oben button.tb-hinweis[data-anker='tagesbericht.datenschutz']"),
    maxUnten: Math.max(0, ...zellen.map((e) => e.getBoundingClientRect().bottom)),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
};

describe("design3 · n° 1 — la bande de nuit du module", () => {
  it("① clé AN, Mein : rayon 20, titre 26 px, onglets ≥ 44 px, l'actif en or (fond distinct)", async () => {
    const m = await szene("k=" + KONTEXT.join(","), 1440, band);
    expect(m.anker).toBe("zentrale.tagesbericht");
    expect(m.radius).toBe("20px");
    expect(m.titel).toBe("26px");
    expect(m.hoehe.length).toBe(4);
    for (const h of m.hoehe) expect(h).toBeGreaterThanOrEqual(44);
    expect(m.anBg).not.toBe(m.ausBg);
    expect(m.anBg).not.toMatch(/rgba\(0, 0, 0, 0\)/);
    expect(m.scroll).toBe(0);
  }, 180000);
  it("① clé AN, Team (charte validée) : le hub compact — ≤ 200 px à 1440 et 1280, dix tuiles sur UNE ligne, le titre seul (description lue et en infobulle), l'actif en or", async () => {
    for (const breite of [1440, 1280]) {
      const h = await szene("k=" + KONTEXT.join(",") + "&team=cockpit", breite, () => {
        const z = document.querySelector("section.zentrale"); const g = [...z.querySelectorAll(".zentrale-glied")];
        return { h: Math.round(z.getBoundingClientRect().height), zeilen: new Set(g.map((x) => Math.round(x.getBoundingClientRect().top))).size,
          titel: g.every((x) => !!x.getAttribute("title")), lesbar: g.every((x) => (x.querySelector(".zentrale-glied-u")?.textContent || "").length > 5) };
      }, "section.zentrale .zentrale-glied");
      expect(h.h, breite).toBeLessThanOrEqual(200);
      expect(h.zeilen, breite).toBe(1);
      expect(h.titel && h.lesbar).toBe(true);
    }
    const m = await szene("k=" + KONTEXT.join(",") + "&team=cockpit", 1440, band, "section.zentrale .zentrale-glied");
    expect(m.radius).toBe("20px");
    expect(m.titel).toBe("30px");
    expect(m.unterSichtbar).toBe(false);
    for (const h of m.hoehe) expect(h).toBeGreaterThanOrEqual(44);
    expect(m.anBg).not.toBe(m.ausBg);
  }, 180000);
  it("② clé AUS : la Ressort-Leiste de la maison, intouchée (rayon 0, titre 13 px)", async () => {
    const m = await szene("k=" + KONTEXT.filter((k) => k !== "design").join(",") + "&aus=design", 1440, band);
    expect(m.radius).toBe("0px");
    expect(m.titel).toBe("13px");
  }, 180000);
});

describe("design3 · n° 2 et n° 13 — la colonne de contexte", () => {
  it("③ vue Tag (1500) : l'Übergabe dans la colonne de contexte ; ⑤ « Wer liest » tout en bas de la colonne", async () => {
    const m = await szene("k=" + KONTEXT.join(","), 1500, kontext, "section.tb-tag");
    expect(m.ueDa && m.ueSichtbar).toBe(true);
    expect(m.ueBox.left).toBeGreaterThanOrEqual(m.arbeit.right);
    expect(m.frage).toBe(true);
    expect(m.frageOben).toBe(false);
    expect(m.fuss.left).toBeGreaterThanOrEqual(m.arbeit.right);
    expect(m.fuss.top).toBeGreaterThanOrEqual(m.maxUnten - 1);
    // la couche montée : le contexte occupe 4 des 12 colonnes du raster (pas de 20 px depuis la révision 2), plus 360 px fixes
    expect(Math.abs((m.oben.right - m.oben.left) - (((m.oben.right - m.arbeit.left) - 11 * 20) * 4 / 12 + 3 * 20))).toBeLessThanOrEqual(1);
    expect(m.scroll).toBe(0);
  }, 180000);
  for (const ansicht of ["kw", "monat", "jahr"]) {
    it(`④ vue ${ansicht} : l'Übergabe est montée mais cachée — rien au-dessus de la vue`, async () => {
      const m = await szene("k=" + KONTEXT.join(",") + "&ansicht=" + ansicht, 1500, kontext, ".tb-zwei-arbeit");
      expect(m.ueDa).toBe(true);
      expect(m.ueSichtbar).toBe(false);
      expect(m.frage).toBe(true);
      expect(m.frageOben).toBe(false);
      expect(m.scroll).toBe(0);
    }, 180000);
  }
});

describe("design3 · zoom — deux colonnes dès 900 px CSS", () => {
  for (const breite of [910, 1152]) {
    it(`⑥ ${breite} px : le contexte à droite du travail (300 px), rien ne déborde`, async () => {
      const m = await szene("k=" + KONTEXT.join(","), breite, kontext, "section.tb-tag");
      expect(m.oben.left).toBeGreaterThanOrEqual(m.arbeit.right);
      expect(m.oben.right - m.oben.left).toBe(300);
      expect(m.arbeit.right - m.arbeit.left).toBeGreaterThanOrEqual(480);
      expect(m.scroll).toBe(0);
    }, 180000);
  }
  it("⑦ 390 px : une colonne, rien ne déborde, onglets de la bande ≥ 44 px", async () => {
    const k = await szene("k=" + KONTEXT.join(","), 390, kontext, "section.tb-tag");
    expect(k.oben.left).toBeLessThan(k.arbeit.right);
    expect(k.scroll).toBe(0);
    const b = await szene("k=" + KONTEXT.join(","), 390, band);
    for (const h of b.hoehe) expect(h).toBeGreaterThanOrEqual(44);
    expect(b.scroll).toBe(0);
  }, 180000);
});

// ── audit 1.12 / 1.13 + 2e passe (clé design, datenschutz AUS) : ⑧ au chargement, rien de modal, aucune carte, aucun
//    « Verstanden », et PLUS de lien « Datenschutz & meine Daten » (« Meine Daten » menait au refus 42501) ; ⑨ au clic sur
//    « Wer liest meinen Bericht? », le texte Datenschutz du client s'ouvre EN LECTURE — aucune requête (donc aucune
//    refusée), aucun .tb-fehler, aucun « Meine Daten », rien d'écrit (le stockage local ne bouge pas).
async function datenschutzSzene(query) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.clock.setFixedTime(JETZT);
  await page.goto(basis + SEITE + "?" + query);
  await page.waitForSelector("[data-zwei=fuss]", { timeout: 90000 });
  await page.waitForTimeout(800);
  const sicht = () => page.evaluate(() => ({
    modal: [...document.querySelectorAll("dialog[open],[role=dialog],[aria-modal=true]")].length,
    karte: !!document.querySelector(".tb-datenschutz"),
    verstanden: [...document.querySelectorAll("button")].some((b) => /Verstanden/.test(b.textContent)),
    link: /meine Daten|Meine Daten/.test(document.querySelector(".tb-modul").textContent),
    fehler: document.querySelectorAll(".tb-zwei .tb-fehler,[role=alert]").length,
    text: (() => { const f = document.querySelector("[data-zwei=fuss]"); return f ? f.textContent : ""; })(),
    speicher: JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]))),
  }));
  const vor = await sicht();
  const anfragen = [];
  const abgelehnt = [];
  page.on("request", (r) => { const u = r.url(); if (!/\/(src|node_modules|@vite|@id|@fs)\//.test(u) && !/\.(js|jsx|css|svg|png|woff2?)(\?|$)/.test(u)) anfragen.push(r.method() + " " + u); });
  page.on("response", (r) => { if (r.status() >= 400) abgelehnt.push(r.status() + " " + r.url()); });
  page.on("requestfailed", (r) => abgelehnt.push("failed " + r.url()));
  const frage = page.locator("[data-zwei=fuss] button", { hasText: "Wer liest meinen Bericht?" });
  const da = await frage.count();
  if (da) { await frage.first().click(); await page.waitForTimeout(800); }
  const nach = await sicht();
  await page.close();
  return { vor, nach, da, anfragen, abgelehnt };
}
describe("design3 · Datenschutz (datenschutz AUS) — jamais d'erreur, jamais « Meine Daten »", () => {
  it("⑧ chargement : rien de modal, aucune carte, aucun « Verstanden », aucun lien « Meine Daten » ; ⑨ clic : le texte du client, aucune requête", async () => {
    const m = await datenschutzSzene("k=" + KONTEXT.join(",") + "&aus=datenschutz");
    expect(m.vor.modal).toBe(0);
    expect(m.vor.karte).toBe(false);
    expect(m.vor.verstanden).toBe(false);
    expect(m.vor.link).toBe(false);
    expect(m.da).toBe(1);
    expect(m.nach.text).toContain("Deinen Tagesbericht lesen nur du und die Geschäftsführung");
    expect(m.nach.link).toBe(false);
    expect(m.nach.fehler).toBe(0);
    expect(m.nach.modal).toBe(0);
    expect(m.anfragen).toEqual([]);
    expect(m.abgelehnt).toEqual([]);
    expect(m.nach.speicher).toBe(m.vor.speicher);
  }, 180000);
});

// ── n° 3 (en-tête du jour) et audit 1.4 (kompakt) : ⑩ la grande date entre ‹ › DANS l'en-tête du jour, la barre de
//    période d'au-dessus se tait, « Arbeitszeit » et la phrase fixe sur la paie ; ‹ change bien de jour.
//    ⑪ clé design + kompakt : chaque Aufgabe garde « Zielbezug & Hindernisse » ; clé design AUS + kompakt : non (hier).
const kopf = async () => {
  const k = document.querySelector(".tb-tag-kopf[data-d3]");
  const navi = document.querySelector(".tb-modul>nav.tb-navi");
  const labels = [...document.querySelectorAll(".tb-thema .tb-feld-label")].map((l) => l.textContent);
  const r = {
    d3: !!k, titel: k && k.querySelector(".tb-kopf-titel").textContent,
    pfeile: k ? k.querySelectorAll(".tb-d3-datum>.tb-navi-pfeil").length : 0,
    naviSichtbar: !!(navi && navi.getBoundingClientRect().height > 0),
    arbeitszeit: !!(k && /Arbeitszeit/.test(k.textContent)), lohn: !!(k && /keine Lohnabrechnung/.test(k.textContent)),
    zielbezug: labels.filter((t) => /Zielbezug/.test(t)).length, erledigt: labels.filter((t) => /Erledigt/.test(t)).length,
    titelGroesse: k && getComputedStyle(k.querySelector(".tb-kopf-titel")).fontSize,
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
  if (k) { k.querySelector(".tb-d3-datum>.tb-navi-pfeil").click(); await new Promise((x) => setTimeout(x, 500)); }
  r.danach = document.querySelector(".tb-tag-kopf .tb-kopf-titel")?.textContent;
  return r;
};
describe("design3 · n° 3 et audit 1.4 — l'en-tête du jour, kompakt", () => {
  it("⑩ la grande date et ses flèches dans l'en-tête, la barre de période cachée, Arbeitszeit et la phrase sur la paie", async () => {
    const m = await szene("k=" + KONTEXT.join(",") + ",kompakt", 1440, kopf, "section.tb-tag");
    expect(m.d3).toBe(true);
    expect(m.pfeile).toBe(2);
    expect(m.naviSichtbar).toBe(false);
    expect(m.arbeitszeit && m.lohn).toBe(true);
    expect(m.titelGroesse).toBe("26px");
    expect(m.danach).not.toBe(m.titel);
    expect(m.scroll).toBe(0);
  }, 180000);
  it("⑪ (ordre GF 27.11 : plus de Zielbezug ni Hindernisse) clé design + kompakt : aucun « Zielbezug » ; design AUS + kompakt : rien (hier)", async () => {
    const an = await szene("k=" + KONTEXT.join(",") + ",kompakt", 1440, kopf, "section.tb-tag");
    expect(an.erledigt).toBeGreaterThan(0);
    expect(an.zielbezug).toBe(0);
    const aus = await szene("k=" + KONTEXT.filter((k) => k !== "design").join(",") + ",kompakt&aus=design", 1440, kopf, "section.tb-tag");
    expect(aus.d3).toBe(false);
    expect(aus.zielbezug).toBe(0);
  }, 180000);
});

// ── 2e passe (retour de la gérante sur les captures). ⑫ Status sur une ligne (4 puces, « Mehr … » à côté) dès que la
//    carte le permet, une grille 2 × 2 juste au téléphone ; la case Std. neutre (ni or pâle ni or), « — » en muted si vide.
const statusZeile = () => {
  const k = document.querySelector(".tb-tag-kopf[data-d3]");
  const puecke = k ? [...k.querySelectorAll(".tb-status-puecke>button")] : [];
  const mehr = k && k.querySelector(".tb-tag-status>.jw");
  const std = k && k.querySelector(".tb-d3-zeit-felder>.tb-tag-stunden");
  const probe = document.createElement("div"); document.querySelector(".tb-modul").appendChild(probe);
  const farbe = (v) => { probe.style.background = v; return getComputedStyle(probe).backgroundColor; };
  const r = {
    n: puecke.length, tops: puecke.map((b) => Math.round(b.getBoundingClientRect().top)),
    mehrTop: mehr ? Math.round(mehr.getBoundingClientRect().top) : null,
    stdLeer: std && std.getAttribute("data-leer"), stdText: std && std.textContent,
    stdBg: std && getComputedStyle(std).backgroundColor, stdFarbe: std && getComputedStyle(std).color,
    blass: farbe("var(--tbd-or-blass)"), or: farbe("var(--tbd-or)"),
    muted: (() => { probe.style.color = "var(--tbd-muted)"; return getComputedStyle(probe).color; })(),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
  probe.remove();
  return r;
};
describe("design3 · 2e passe — l'en-tête du jour", () => {
  for (const breite of [1440, 1024]) {
    it(`⑫ ${breite} px : les quatre puces de Status sur UNE ligne, « Mehr … » à côté ; Std. neutre, « — » muted`, async () => {
      const m = await szene("k=" + KONTEXT.join(","), breite, statusZeile, "section.tb-tag");
      expect(m.n).toBe(4);
      expect(new Set(m.tops).size).toBe(1);
      expect(Math.abs(m.mehrTop - m.tops[0])).toBeLessThanOrEqual(2);
      expect(m.stdLeer).toBe("ja");
      expect(m.stdText).toBe("—");
      expect(m.stdBg).not.toBe(m.blass);
      expect(m.stdBg).not.toBe(m.or);
      expect(m.stdFarbe).toBe(m.muted);
      expect(m.scroll).toBe(0);
    }, 180000);
  }
  it("⑫ 390 px : une grille 2 × 2 juste (deux lignes de deux), rien ne déborde", async () => {
    const m = await szene("k=" + KONTEXT.join(","), 390, statusZeile, "section.tb-tag");
    const zeilen = [...new Set(m.tops)];
    expect(zeilen).toHaveLength(2);
    expect(m.tops.filter((t) => t === zeilen[0])).toHaveLength(2);
    expect(m.scroll).toBe(0);
  }, 180000);
});

// ── ⑬ l'éditeur : le champ vide démarre à ~96 px et grandit avec le texte ; la barre d'outils tient sur UNE ligne fine de
//    boutons fantômes (44 px de cible) ; « Marker » est un bouton simple (aucun surlignage tant que la palette est fermée).
const editor = async () => {
  const feld = document.querySelector(".tb-funktion .tb-feld>.tb-schreib");
  const ta = feld.querySelector("textarea.tb-schreib-text");
  const knoepfe = [...feld.querySelectorAll(".tb-werkzeugleiste>button")];
  const mark = feld.querySelector("[data-knopf=marker]>mark");
  const r = {
    leer: Math.round(ta.getBoundingClientRect().height),
    tops: [...new Set(knoepfe.map((b) => Math.round(b.getBoundingClientRect().top)))].length,
    minH: Math.min(...knoepfe.map((b) => Math.round(b.getBoundingClientRect().height))),
    markBg: getComputedStyle(mark).backgroundColor,
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
  setter.call(ta, Array.from({ length: 12 }, (_, i) => "Zeile " + (i + 1)).join("\n"));
  ta.dispatchEvent(new Event("input", { bubbles: true }));
  await new Promise((x) => setTimeout(x, 300));
  r.voll = Math.round(ta.getBoundingClientRect().height);
  return r;
};
describe("design3 · 2e passe — l'éditeur", () => {
  for (const breite of [1440, 1024]) {
    it(`⑬ ${breite} px : champ vide ≈ 96 px qui grandit ; barre d'outils sur une ligne, cibles 44 px ; Marker sans surlignage`, async () => {
      const m = await szene("k=" + KONTEXT.join(","), breite, editor, "section.tb-tag");
      expect(m.leer).toBeGreaterThanOrEqual(90);
      expect(m.leer).toBeLessThanOrEqual(104);
      expect(m.voll).toBeGreaterThan(m.leer + 100);
      expect(m.tops).toBe(1);
      expect(m.minH).toBeGreaterThanOrEqual(44);
      expect(m.markBg).toBe("rgba(0, 0, 0, 0)");
      expect(m.scroll).toBe(0);
    }, 180000);
  }
});

// ── ⑭ KW : chaque proposition du Wochenvorrat est UNE ligne (texte et Frist à gauche, jour + deux boutons fantômes à
//    droite, même hauteur), sans barre à gauche ; les tuiles du week-end sans aplat (simple muted).
const vorrat = () => {
  const faelle = [...document.querySelectorAll(".tb-vorrat-fall")].filter((li) => li.querySelector(".tb-vorrat-aktion>button"));
  const zeilen = faelle.map((li) => {
    const t = li.querySelector(".tb-vorrat-text").getBoundingClientRect();
    const a = li.querySelector(".tb-vorrat-aktion").getBoundingClientRect();
    const knopf = li.querySelector(".tb-vorrat-aktion>.tb-knopf");
    return { rechts: a.left > t.left + 200, ueberlappt: a.top < t.bottom + 30, h: Math.round(li.getBoundingClientRect().height),
      links: getComputedStyle(li).borderInlineStartWidth, knopfBg: getComputedStyle(knopf).backgroundColor };
  });
  const we = [...document.querySelectorAll("button.tb-kw-tag.tb-monat-tag--we")].map((b) => getComputedStyle(b).backgroundColor);
  return { zeilen, we, scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth };
};
describe("design3 · 2e passe — KW", () => {
  it("⑭ 1440 px : le Wochenvorrat en lignes compactes, boutons fantômes, sans barre ; le week-end à peine teinté (voile translucide)", async () => {
    const m = await szene("k=" + KONTEXT.join(",") + ",vorrat&ansicht=kw", 1440, vorrat, ".tb-vorrat-fall");
    expect(m.zeilen.length).toBeGreaterThan(2);
    for (const z of m.zeilen) {
      expect(z.rechts && z.ueberlappt).toBe(true);
      expect(z.h).toBeLessThanOrEqual(100);   // deux lignes de texte au plus à côté des actions (colonne de droite présente)
      expect(z.links).toBe("0px");
      expect(z.knopfBg).toBe("rgba(0, 0, 0, 0)");
    }
    expect(m.we.length).toBe(2);
    // charte validée : week-ends « à peine teintés » — un voile translucide, jamais l'aplat beige opaque d'avant
    for (const bg of m.we) expect(bg).toMatch(/\/ 0?\.[0-4]\d*\)$/);
    expect(m.scroll).toBe(0);
  }, 180000);
  it("⑭ 390 px : la ligne se replie proprement (actions dessous), rien ne déborde", async () => {
    const m = await szene("k=" + KONTEXT.join(",") + ",vorrat&ansicht=kw", 390, vorrat, ".tb-vorrat-fall");
    expect(m.zeilen.length).toBeGreaterThan(2);
    expect(m.scroll).toBe(0);
  }, 180000);
});

// ── ⑮ audit n° 4 : la colonne de droite de la planche « Woche » (données existantes seulement) — dès 1280 px à droite de
//    la semaine : « Noch offen » (le prochain jour ouvré ouvert, un bouton qui l'ouvre), « So wirkt der Vorrat » (clé
//    vorrat seulement), puis Meine Ziele ; plus étroit, sous la semaine. Le bouton ouvre bien ce jour (vue Tag).
const kwRechts = async () => {
  const kw = document.querySelector(".tb-kw").getBoundingClientRect();
  const re = document.querySelector(".tb-kw-rechts");
  const ziele = document.querySelector(".tb-zwei-unten");
  const r = {
    da: !!re, titel: re ? [...re.querySelectorAll(".tb-kw-karte-titel")].map((h) => h.textContent) : [],
    rechts: re ? re.getBoundingClientRect().left >= kw.right : false,
    unter: re ? re.getBoundingClientRect().top >= kw.bottom : false,
    zieleRechts: ziele ? ziele.getBoundingClientRect().left >= kw.right : false,
    tag: re && re.querySelector(".tb-kw-offen-tag") ? re.querySelector(".tb-kw-offen-tag").textContent : null,
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
  const b = re && re.querySelector(".tb-kw-karte>.tb-knopf");
  if (b) { b.click(); await new Promise((x) => setTimeout(x, 600)); }
  r.danach = document.querySelector(".tb-tag-kopf .tb-kopf-titel")?.textContent || null;
  return r;
};
describe("design3 · 2e passe — la colonne de droite de la KW", () => {
  it("⑮ 1440 px : Noch offen, So wirkt der Vorrat et Meine Ziele à droite de la semaine ; le bouton ouvre le jour", async () => {
    const m = await szene("k=" + KONTEXT.join(",") + ",vorrat&ansicht=kw", 1440, kwRechts, ".tb-kw-rechts");
    expect(m.titel).toEqual(["Noch offen", "So wirkt der Vorrat"]);
    expect(m.rechts).toBe(true);
    expect(m.zieleRechts).toBe(true);
    expect(m.tag).toBe("Donnerstag, 26.11.");
    expect(m.danach).toMatch(/Donnerstag, 26\. November 2026/);
    expect(m.scroll).toBe(0);
  }, 180000);
  it("⑮ 1024 px : sous la semaine ; sans la clé vorrat, pas de « So wirkt der Vorrat »", async () => {
    const m = await szene("k=" + KONTEXT.join(",") + "&ansicht=kw", 1024, kwRechts, ".tb-kw-rechts");
    expect(m.titel).toEqual(["Noch offen"]);
    expect(m.unter).toBe(true);
    expect(m.scroll).toBe(0);
  }, 180000);
});

// ── ⑯ la couche montée, appliquée à Mein : la bande et le contenu sur les mêmes verticales, 64 px entre les sections du
//    travail, la colonne de contexte à 24 px (le pas du raster), sur 4 des 12 colonnes.
const raster = () => {
  const box = (s) => document.querySelector(s)?.getBoundingClientRect();
  const band = box("section.zentrale"), zwei = box(".tb-zwei"), arbeit = box(".tb-zwei-arbeit"), oben = box(".tb-zwei-oben");
  const kopf = box(".tb-tag-kopf"), funktion = box(".tb-funktion");
  return { bandL: Math.round(band.left), bandR: Math.round(band.right), zweiL: Math.round(zwei.left), zweiR: Math.round(zwei.right),
    sektion: Math.round(funktion.top - kopf.bottom), spalt: Math.round(oben.left - arbeit.right),
    kontext: Math.round(oben.width), soll: Math.round((zwei.width - 11 * 20) * 4 / 12 + 3 * 20) };
};
describe("design3 · la couche montée — Mein", () => {
  it("⑯ 1440 px : mêmes verticales (bande = contenu), 40 px entre les sections, contexte sur 4 colonnes à 20 px (révision 2)", async () => {
    const m = await szene("k=" + KONTEXT.join(","), 1440, raster, "section.tb-tag");
    expect(Math.abs(m.bandL - m.zweiL)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.bandR - m.zweiR)).toBeLessThanOrEqual(1);
    expect(m.sektion).toBe(40);
    expect(m.spalt).toBe(20);
    expect(Math.abs(m.kontext - m.soll)).toBeLessThanOrEqual(1);
  }, 180000);
});

// ── ⑰ audit n° 8 : au bureau, les Aufgaben se replient (la 1re ouverte) — titre, aperçu, « Aufklappen » ; un clic déplie.
//    Et le réglage Schrift reste UNIQUE : choisi dans la paire de la 2e tâche dépliée, il vaut pour la 1re et le module.
const klappen = async () => {
  const warte = (ms) => new Promise((x) => setTimeout(x, ms));
  const artikel = () => [...document.querySelectorAll(".tb-funktion .tb-thema")];
  const r = { vorher: artikel().map((a) => a.classList.contains("tb-thema--zu")) };
  const zu = artikel().find((a) => a.classList.contains("tb-thema--zu"));
  r.auf = zu ? zu.querySelector(".tb-thema-auf")?.textContent : null;
  r.aufH = zu ? Math.round(zu.querySelector(".tb-thema-umschalter").getBoundingClientRect().height) : 0;
  const id = zu && zu.getAttribute("aria-labelledby");
  zu.querySelector(".tb-thema-umschalter").click();
  await warte(400);
  const offen = document.querySelector(`.tb-thema[aria-labelledby="${id}"]`);
  r.offenZu = offen.classList.contains("tb-thema--zu");
  r.felder = offen.querySelectorAll("textarea").length;
  const knopf = offen.querySelector(".jw-knopf[data-wahl=schrift]");
  r.paar = !!knopf;
  if (knopf) {
    knopf.click(); await warte(300);
    const opt = [...document.querySelectorAll("[role=option]")].find((o) => o.getAttribute("aria-selected") !== "true");
    r.wahl = opt ? opt.textContent.trim() : null;
    if (opt) { opt.click(); await warte(400); }
    r.alle = [...document.querySelectorAll(".jw-knopf[data-wahl=schrift]")].map((b) => b.textContent.trim());
    r.modul = document.querySelector(".tb-modul").getAttribute("data-schrift");
  }
  return r;
};
describe("design3 · 2e passe — Aufgaben repliables au bureau (audit n° 8)", () => {
  it("⑰ 1440 px : la 1re ouverte, les autres repliées avec « Aufklappen » ; un clic déplie ; Schrift choisi dans la 2e vaut partout", async () => {
    const m = await szene("k=" + KONTEXT.join(","), 1440, klappen, "section.tb-tag");
    expect(m.vorher[0]).toBe(false);
    expect(m.vorher.slice(1).some(Boolean)).toBe(true);
    expect(m.auf).toBe("Aufklappen");
    expect(m.aufH).toBeGreaterThanOrEqual(44);
    expect(m.offenZu).toBe(false);
    expect(m.felder).toBeGreaterThan(0);
    expect(m.paar).toBe(true);
    expect(m.wahl).toBeTruthy();
    expect(new Set(m.alle).size).toBe(1);
    expect(m.alle[0]).toContain(m.wahl);
    expect(m.modul).toBeTruthy();
  }, 180000);
});

// ── ⑱ 2e passe n° 8 : la barre de période se tait en vue Tag (l'en-tête du jour la porte) par data-tagkopf, posé par le
//    JSX selon la vue — plus de :has() dans la feuille ; en KW elle est là et visible.
describe("design3 · 2e passe — une seule barre de période", () => {
  it("⑱ Tag : data-tagkopf posé, la barre invisible ; KW : ni l'un ni l'autre ; aucune règle :has(.tb-tag-kopf…)", async () => {
    const mess = () => { const n = document.querySelector(".tb-modul>nav.tb-navi"); return { attr: document.querySelector(".tb-modul").getAttribute("data-tagkopf"), sichtbar: !!(n && n.getBoundingClientRect().height > 0) }; };
    const tag = await szene("k=" + KONTEXT.join(","), 1440, mess, "section.tb-tag");
    const kw = await szene("k=" + KONTEXT.join(",") + "&ansicht=kw", 1440, mess, ".tb-kw");
    expect(tag).toEqual({ attr: "ja", sichtbar: false });
    expect(kw).toEqual({ attr: null, sichtbar: true });
    const { TAGESBERICHT_CSS } = await import("../../../styles/tagesbericht.js");
    expect(TAGESBERICHT_CSS).not.toMatch(/:has\(\.tb-tag-kopf/);
    expect(TAGESBERICHT_CSS).toContain(".tb-modul[data-design][data-tagkopf]>nav.tb-navi{display:none}");
  }, 180000);
});
