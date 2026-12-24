// ============================================================
//  CSS-FEINSCHLIFF 02.12 (M9, P3/P4 de l'audit CSS de M3) — MESURÉ dans Chromium, avec la VRAIE feuille de la maison
//  (`css` de styles.js, qui porte TAGESBERICHT_CSS) et les VRAIS composants (rolldown + createRoot). Clair ET sombre
//  (html[data-theme]). DONNÉES INVENTÉES. Sans Chromium : le banc le dit et se tait.
//   ① Netz : chaque h4 (NetzLeitung ×3, Steuerung « Versionen », Simulationsbericht) a une taille ≤ celle du h3 du bloc
//      (.tb-ablauf-kopf>h3) et une marge haute > 0 ; rien ne déborde à 320 px.
//   ② Simulationsbericht : la couleur des jours non ouvrés (hier #777, 4,48:1) atteint 4,5:1 en clair ET en sombre,
//      contre le fond RÉEL (premier ancêtre peint).
//   ③ Lexoffice, formulaire de confirmation (huelle et sans) : l'encadré d'information sur toute la ligne ; à 768 et
//      1280 px Bezeichnung et Betrag sur la même ligne ; les deux boutons alignés en bas ; aucun .hint dans un .hint ;
//      à 320 et 375 px rien ne sort de l'écran, aucun défilement horizontal.
//   ④ Q-E : les lignes du résultat sont séparées (≥ 6 px entre deux <p>).
//   ⑤ Einstufung : le titre de l'élément est plus grand et plus gras que le libellé « Kategorie ».
//   ⑥ MeineAnfragen : la pastille bleue (« Beleg erhalten ») garde EXACTEMENT son fond en clair ; en sombre, elle se
//      détache de sa carte (fond plus clair que la carte) et son texte reste ≥ 4,5:1 ; les Teilbelege avant le fil.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js";

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".css-feinschliff-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, { name: "banc",
        resolveId(id, _von, extra) {
          if (/[?&]url(&|$)/.test(id)) return "\0leer-url";
          return extra && extra.kind === "dynamic-import" ? { id, external: true } : null;   // comme netz-echt-text-1202-chromium
        },
        load(id) { return id === "\0leer-url" || /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; },
        // la lecture des lignes Lexoffice : la table simulée de la page (window.__lexZeilen), à la place du import() de supabase
        transform(code, id) {
          if (!/lexofficeStatus\.js$/.test(id)) return null;
          const neu = code.replace('await import("../../supabase.js")', "({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: window.__lexZeilen || [], error: null }) }) }) }) } })");
          if (neu === code) throw new Error("banc : la lecture Lexoffice a changé de forme");
          return { code: neu };
        } }],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "src/data/queryClient.js";
import { setDemo } from "src/lib/storage.js";
import NetzLeitung from "src/modules/tagesbericht/components/NetzLeitung.jsx";
import NetzSteuerung, { SimulationsBericht } from "src/modules/tagesbericht/components/NetzSteuerung.jsx";
import NetzSchutzEinstufung from "src/modules/tagesbericht/components/NetzSchutzEinstufung.jsx";
import QeAnlegen from "src/modules/tagesbericht/components/QeAnlegen.jsx";
import { berichtAnsichten } from "src/modules/tagesbericht/netzSteuerung.js";
import { STANDARD } from "src/lib/zwilling/reglerSimulation.js";
import LexofficeStatus from "src/modules/kraftstoff/components/LexofficeStatus.jsx";
import { lexofficeZeilenLaden, lexofficeCacheLeeren } from "src/modules/kraftstoff/lexofficeStatus.js";
import { kraftstoffRepository as K } from "src/modules/kraftstoff/repository.js";
import MeineAnfragen from "src/modules/kraftstoff/components/MeineAnfragen.jsx";

let root;
const zeigen = (el) => { if (root) root.unmount(); root = createRoot(document.getElementById("wurzel")); root.render(h(QueryClientProvider, { client: queryClient }, h("main", { className: "content" }, el))); };

// — Netz : le bloc « Vorschläge des Netzes » tel que NetzVorschlaege le pose (section.tb-ablauf > .tb-ablauf-kopf > h3)
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", version: 2, schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Unfall aufnehmen" }] }];
const F = [{ id: "einsatzleitung", name: "Einsatzleitung Nord (Gleisbau und Sicherungsposten)" }];
const ANTWORT = { testmodus: false, stufen_an: true, letzter_lauf: "2026-12-02T09:00:00Z", letzter_modus: "echt",
  zaehler: { vorgeschlagen: 2, wuerde_laeuten: 3, glocken: 1 }, vorgaenge_offen: 1,
  offen: [{ ref: "pt_aaaaaaaaaaaa", aktion: "starten", schritt: null, ablauf_id: "arbeitsunfall", nr: null, anlass: "unfall:pt_111111111111", signal: null,
    palier: null, grund: null, stufe: 1, schutz: null, zustand: "vorgeschlagen", empfaenger: 0, faellig_ab: null, erstellt_am: "2026-11-29T08:00:00Z" }],
  schritte: [{ ref: "pt_cccccccccccc", aktion_ref: "pt_dddddddddddd", ablauf_id: "arbeitsunfall", nr: 1, anlass: "unfall:pt_111111111111",
    signal: "fakt:pt_111111111111", funktion_id: "einsatzleitung", herkunft: "dossier", traeger: "ich", traeger_art: "haupt", frist: "2026-11-25",
    eroeffnet_am: "2026-11-20T08:00:00Z", abgelehnt: [{ ref: "pt_dddddddddddd", zustand: "abgelehnt", grund: "signal_weg", erledigt_am: "2026-11-26T09:00:00Z", von: "ich", fakt_weg_am: "2026-11-27T09:00:00Z" }] }],
  entschieden: [{ ref: "pt_dddddddddddd", aktion: "schliessen", ablauf_id: "arbeitsunfall", nr: 1, anlass: "unfall:pt_111111111111", zustand: "abgelehnt",
    grund: "signal_weg", erledigt_am: "2026-11-26T09:00:00Z", von: "chefin" }] };
const VERLAUF = { format: 2, stichtag: "2026-12-02", von: "2026-11-04", tage: 28, schalter: { stufen_an: false, testmodus: true },
  einstellungen: { version: 2, werte: { ...STANDARD } }, stufen: [], ablaeufe: [], stand: "0".repeat(32), schutz: {}, feiertage: [], funktionen: [],
  gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [], vorgaenge: [] };
const ROLLEN = [["traeger", "einsatzleitung"], ["vertretung", "einsatzleitung"], ["leitung", null], ["gf", null]];
const empfaenger = ROLLEN.map(([art, funktion], i) => ({ rolle: art + ":" + (funktion || "-"), art, funktion, alt: 100 + i, neu: 120 + i, diff: 20 }));
const tag = (i) => new Date(Date.UTC(2026, 10, 2 + i)).toISOString().slice(0, 10);
const glockenProTag = Array.from({ length: 28 }, (_, i) => { const alt = {}, neu = {};
  for (const e of empfaenger) { alt[e.rolle] = 10 + (i % 3); neu[e.rolle] = 12 + (i % 4); }
  return { tag: tag(i), werktag: i % 7 < 5, alt, neu, summe: { alt: 88, neu: 104 } }; });
const bericht = (modus) => ({ von: tag(0), bis: tag(27), empfaenger, glockenProTag, gesamt: { alt: 2900, neu: 3400, diff: 500 }, neu: { modus }, alt: { modus } });
const ANSICHTEN = berichtAnsichten({ bericht: bericht("test") }, { keine: { ...bericht("echt"), offen_vorschlaege: { alt: 4, neu: 0 } }, alle: bericht("echt") }, F);
const EINSTUFUNG = { an: true, anzahl_offen: 2, klassen: {}, offen: [
  { art: "ablauf", element: "arbeitsunfall", version: 0, schutz_jetzt: null },
  { art: "schritt", element: "arbeitsunfall#1", version: 0, schutz_jetzt: "kunde" }] };
window.__netz = () => {
  const repo = { lesen: async () => ANTWORT, entscheiden: async () => ({}) };
  zeigen(h("div", { className: "tb-modul" }, h("section", { className: "tb-ablauf", "data-anker": "tagesbericht.netz" },
    h("div", { className: "tb-ablauf-kopf" }, h("h3", null, "Vorschläge des Netzes")),
    h(NetzSteuerung, { modelle: M, funktionen: F, start: VERLAUF, startVersionen: { version: 2, liste: [] }, startOffen: true, schutzListe: false }),
    h(NetzLeitung, { modelle: M, funktionen: F, repo, start: ANTWORT, startOffen: true }),
    h(SimulationsBericht, { ansichten: ANSICHTEN }),
    h(NetzSchutzEinstufung, { modelle: M, start: EINSTUFUNG, startOffen: true }))));
};

// — Lexoffice : la confirmation ouverte (startFrage), dans une carte du Leitstand ; huelle = la ligne « Lexoffice: » (div.hint)
window.__lex = async (huelle) => {
  lexofficeCacheLeeren();
  window.__lexZeilen = [{ id: "l-1", beleg_id: "b-1", teil_id: null, status: "wartet_freigabe", betrag_aktuell: "84.10", betrag_gesendet: null,
    beleg_datum: "2026-11-30", datei_ids: ["d-1", "d-2"], bezeichnung: null, betrag_manuell: null }];
  await lexofficeZeilenLaden();
  zeigen(h("div", { className: "kf-item blau", "data-anker": "kraftstoff.beleg" },
    h("b", { className: "kf-item-t" }, "Formular offen"),
    h("div", { className: "kf-belegok" }, h(LexofficeStatus, { belegId: "b-1", name: "Wojciech Kowalczyk-Brandenburger", drole: "master", startFrage: true, huelle }))));
};

// — Q-E : le résultat (« Bitte prüfen » + quatre lignes)
window.__qe = () => {
  const repo = { qeAnlegen: async () => ({ aufgaben: { neu: 11, schon_da: 1 }, fristen: { neu: 0, schon_da: 0, fristen_aus: 5 },
    ablaeufe: { neu: 5, schon_da: 0 }, ergaenzt: { neu: 3, schon_da: 0 }, offen: [] }) };
  zeigen(h("div", { className: "tb-modul" }, h(QeAnlegen, { repo })));
};

// — Mitarbeiter : une Anfrage au statut « Beleg erhalten » (pastille bleue), en démo (MEM)
window.__ma = async () => {
  setDemo(true);
  const a = await K.einreichen({ maId: "ma-7", name: "Probe MA", zielAdresse: "Speyer Hbf", schichtId: "09.11-15.11.26_2_0_0", betragVorschlag: 13.5, clientRequestId: "css-1202" });
  await K.annehmen({ anfrageId: a.id, betragFreigegeben: 13.5, notiz: "ok", bearbeiter: "Kraftstoff-Manager", rolle: "kraftstoff" });
  const lt = await K.leitstand();
  const x = (lt.anfragen || []).find((y) => y.id === a.id);
  const tx = x && x.transaktion;
  if (tx) await K.belegEinreichen({ maId: "ma-7", transaktionId: tx.id, dateiId: "datei-1", belegBetrag: 13.5, ocrBetrag: 13.5 });
  zeigen(h(MeineAnfragen, { me: { id: "ma-7", name: "Probe MA" }, toast: () => {} }));
};
`;

// ——— mesures dans la page ———
const LUM = `const rgb = (c) => { const m = String(c).match(/[\\d.]+/g).map(Number); return /^color\\(srgb/.test(String(c)) ? m.map((v) => v * 255) : m; };
const lum = (c) => { const m = rgb(c); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const fond = (el) => { for (let e = el; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; const m = b.match(/[\\d.]+/g);
  if (m && /^color\\(/.test(b) ? !/\\//.test(b) : m && (m.length < 4 || Number(m[3]) > 0.99)) return b; } return getComputedStyle(document.body).backgroundColor; };`;

const NETZ_MESSEN = new Function(`${LUM}
  const h3 = document.querySelector(".tb-ablauf-kopf > h3");
  const h4 = [...document.querySelectorAll("[data-anker^='tagesbericht.netz'] h4")].map((e) => { const s = getComputedStyle(e);
    return { text: e.textContent.slice(0, 40), px: parseFloat(s.fontSize), mt: parseFloat(s.marginTop) }; });
  const tr = [...document.querySelectorAll("tr[data-steuerung-bericht-tag]")].filter((r) => r.getAttribute("style"));
  const zellen = tr.flatMap((r) => [...r.children]).map((c) => ({ k: kontrast(getComputedStyle(c).color, fond(c)), k777: kontrast("rgb(119,119,119)", fond(c)),
    farbe: getComputedStyle(c).color, bg: fond(c) }));
  const titel = document.querySelector("[data-einstufung-element] > .tb-ablauf-titel");
  const kat = document.querySelector("[data-einstufung-element] label.tb-feld > span");
  const st = (e) => e ? { px: parseFloat(getComputedStyle(e).fontSize), w: Number(getComputedStyle(e).fontWeight) } : null;
  const raus = [...document.querySelectorAll("#wurzel *")].filter((e) => { const r = e.getBoundingClientRect();
    if (!(r.width > 0) || e.closest("[data-netz-druck-scroll]")) return false; return r.right > window.innerWidth + 0.5 || r.left < -0.5; })
    .map((e) => e.tagName + "." + e.className);
  return { h3: parseFloat(getComputedStyle(h3).fontSize), h4, zellen, titel: st(titel), kat: st(kat),
    doc: [document.documentElement.scrollWidth, window.innerWidth], raus };`);

const LEX_MESSEN = new Function(`
  const frage = document.querySelector("[data-anker='kraftstoff.lexoffice-freigabe-frage']");
  const kinder = [...frage.children];
  const info = kinder[0];
  const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width }; };
  const fs = getComputedStyle(frage);
  const innen = frage.getBoundingClientRect().width - parseFloat(fs.paddingLeft) - parseFloat(fs.paddingRight);
  const labels = [...frage.querySelectorAll(":scope > label.lbl")].map((l) => ({ ...r(l), inp: r(l.querySelector("input")) }));
  const knoepfe = [...frage.querySelectorAll(":scope > button")].map(r);
  const raus = [...document.querySelectorAll("#wurzel *")].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.right > window.innerWidth + 0.5 || b.left < -0.5); })
    .map((e) => e.tagName + "." + e.className);
  return { info: { ...r(info), klasse: info.className }, innen, labels, knoepfe, hintInHint: document.querySelectorAll(".hint .hint").length,
    doc: [document.documentElement.scrollWidth, window.innerWidth], raus };`);

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(breite, theme) {
  const page = await c.seite(skript, { breite, hoehe: 900, css });
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  return page;
}
const MESSWERTE = {};   // pour le rapport (console) : avant/après

describe("CSS-Feinschliff 02.12 · ① ② Netz : h4 sous le h3, contraste des jours non ouvrés, Einstufung", () => {
  for (const theme of ["light", "dark"]) {
    for (const breite of [320, 1280]) {
      it(`${theme}, ${breite} px`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const page = await seite(breite, theme);
        await page.evaluate(() => window.__netz());
        await page.locator("tr[data-steuerung-bericht-tag]").first().waitFor();
        await page.locator("[data-einstufung-element]").first().waitFor();
        const m = await page.evaluate(NETZ_MESSEN);
        MESSWERTE[`netz-${theme}-${breite}`] = { h3: m.h3, h4: m.h4, kontrast: [Math.min(...m.zellen.map((z) => z.k)), Math.min(...m.zellen.map((z) => z.k777))], farbe: m.zellen[0].farbe, bg: m.zellen[0].bg, titel: m.titel, kat: m.kat };
        expect(page.fehler).toEqual([]);
        expect(m.h4.length, "les cinq h4 (Leitung ×3, Versionen, Simulationsbericht)").toBe(5);
        for (const x of m.h4) {
          expect(x.px, `« ${x.text} » : taille ≤ h3 (${m.h3} px)`).toBeLessThanOrEqual(m.h3);
          expect(x.mt, `« ${x.text} » : une marge haute`).toBeGreaterThanOrEqual(8);
        }
        expect(m.zellen.length).toBeGreaterThan(0);
        for (const z of m.zellen) expect(z.k, `jour non ouvré ${z.farbe} sur ${z.bg}`).toBeGreaterThanOrEqual(4.5);
        expect(m.titel.px, "Einstufung : le titre plus grand que « Kategorie »").toBeGreaterThan(m.kat.px);
        expect(m.titel.w, "Einstufung : le titre en gras").toBeGreaterThanOrEqual(600);
        expect(m.titel.w).toBeGreaterThanOrEqual(m.kat.w);
        expect(m.doc[0], "aucun défilement horizontal").toBeLessThanOrEqual(m.doc[1]);
        expect(m.raus, "rien ne sort de l'écran").toEqual([]);
        await page.context().close();
      }, 90000);
    }
  }
});

describe("CSS-Feinschliff 02.12 · ③ Lexoffice : le formulaire de confirmation", () => {
  for (const huelle of [true, false]) {
    for (const breite of [320, 375, 768, 1280]) {
      for (const theme of ["light", "dark"]) {
        it(`${huelle ? "ligne « Lexoffice: » (huelle)" : "carte abgeschlossen"}, ${breite} px, ${theme}`, async (ctx) => {
          if (!c.browser) return ctx.skip(c.grund);
          const page = await seite(breite, theme);
          await page.evaluate((x) => window.__lex(x), huelle);
          await page.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").waitFor();
          const m = await page.evaluate(LEX_MESSEN);
          MESSWERTE[`lex-${huelle ? "h" : "a"}-${breite}-${theme}`] = { info: Math.round(m.info.w), innen: Math.round(m.innen), labels: m.labels.map((l) => Math.round(l.t)), knoepfe: m.knoepfe.map((k) => Math.round(k.b)) };
          expect(page.fehler).toEqual([]);
          expect(m.hintInHint, "aucun .hint dans un .hint").toBe(0);
          expect(m.info.klasse).toBe(huelle ? "" : "hint");
          expect(Math.abs(m.info.w - m.innen), "l'encadré d'information prend toute la ligne").toBeLessThanOrEqual(1);
          expect(m.labels.length).toBe(2);
          expect(m.knoepfe.length).toBe(2);
          if (Math.abs(m.knoepfe[0].t - m.knoepfe[1].t) < m.knoepfe[0].b - m.knoepfe[0].t) {   // sur la même ligne : alignés en bas
            expect(Math.abs(m.knoepfe[0].b - m.knoepfe[1].b), "les deux boutons alignés en bas").toBeLessThanOrEqual(1);
          } else {   // au téléphone (≤ 390 px, règle de la maison : .kf-lt-akt>.bst-ok sur toute la ligne) : empilés, alignés à gauche
            expect(breite, "les boutons ne s'empilent qu'au téléphone").toBeLessThan(768);
            expect(Math.abs(m.knoepfe[0].l - m.knoepfe[1].l), "empilés : alignés à gauche").toBeLessThanOrEqual(1);
          }
          for (const l of m.labels) expect(l.t, "les champs sous l'encadré").toBeGreaterThanOrEqual(m.info.b - 0.5);
          if (breite >= 768) {
            expect(Math.abs(m.labels[0].t - m.labels[1].t), "Bezeichnung et Betrag sur la même ligne").toBeLessThanOrEqual(1);
            expect(m.labels[0].r, "Bezeichnung à gauche de Betrag").toBeLessThanOrEqual(m.labels[1].l);
            const zeile = m.knoepfe.filter((k) => k.t < m.labels[0].inp.b);
            for (const k of zeile) expect(Math.abs(k.b - m.labels[0].inp.b), "un bouton sur la ligne des champs s'aligne sur le bas des champs").toBeLessThanOrEqual(1);
          }
          expect(m.doc[0], "aucun défilement horizontal").toBeLessThanOrEqual(m.doc[1]);
          expect(m.raus, "rien ne sort de l'écran").toEqual([]);
          await page.context().close();
        }, 90000);
      }
    }
  }
});

describe("CSS-Feinschliff 02.12 · ④ Q-E : les lignes du résultat se séparent", () => {
  for (const breite of [320, 1280]) {
    it(`${breite} px`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite(breite, "light");
      await page.evaluate(() => window.__qe());
      await page.click("[data-qe-geste='frage']");
      await page.click("[data-qe-geste='ja']");
      await page.locator("[data-qe-zeile]").first().waitFor();
      const m = await page.evaluate(() => {
        const p = [...document.querySelectorAll("[data-qe-meldung] > p")].map((e) => e.getBoundingClientRect());
        return { n: p.length, abstaende: p.slice(1).map((b, i) => b.top - p[i].bottom), doc: [document.documentElement.scrollWidth, window.innerWidth] };
      });
      MESSWERTE[`qe-${breite}`] = m.abstaende;
      expect(page.fehler).toEqual([]);
      expect(m.n).toBeGreaterThanOrEqual(4);
      for (const a of m.abstaende) expect(a, "écart entre deux lignes du résultat").toBeGreaterThanOrEqual(6);
      expect(m.doc[0]).toBeLessThanOrEqual(m.doc[1]);
      await page.context().close();
    }, 90000);
  }
});

describe("CSS-Feinschliff 02.12 · ⑥ MeineAnfragen : la pastille bleue en sombre, les Teilbelege avant le fil", () => {
  it("clair : le fond d'hier (#E7EEF6) ; sombre : la pastille se détache de sa carte, texte ≥ 4,5:1", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const res = {};
    for (const theme of ["light", "dark"]) {
      const page = await seite(375, theme);
      await page.evaluate(() => window.__ma());
      const chip = page.locator("[data-anker='mitarbeiter-kraftstoff-beleg'] .kf-chip.blau[data-status='beleg_erhalten']").first();
      await chip.waitFor();
      res[theme] = await chip.evaluate(new Function("e", `${LUM}
        const karte = e.closest(".kf-item"); const s = getComputedStyle(e);
        return { bg: s.backgroundColor, farbe: s.color, karte: fond(karte), text: kontrast(s.color, s.backgroundColor), abhebung: kontrast(s.backgroundColor, fond(karte)),
          hierDunkel: kontrast("rgb(22,33,46)", fond(karte)), heller: lum(s.backgroundColor) > lum(fond(karte)) };`));
      expect(page.fehler).toEqual([]);
      const m = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(m[0]).toBeLessThanOrEqual(m[1]);
      await page.context().close();
    }
    MESSWERTE.chip = res;
    expect(res.light.bg, "clair : le fond d'hier, à l'identique").toBe("rgb(231, 238, 246)");
    expect(res.dark.heller, "sombre : la pastille plus claire que sa carte (hier : plus sombre, un trou)").toBe(true);
    expect(res.dark.abhebung, "sombre : la pastille se détache de sa carte").toBeGreaterThanOrEqual(1.3);
    expect(res.dark.text, "sombre : le texte de la pastille").toBeGreaterThanOrEqual(4.5);
    expect(res.light.text).toBeGreaterThanOrEqual(4.5);
  }, 120000);

  it("source : TeilbelegeMa est rendu AVANT TransaktionsChat (déplacement seul)", () => {
    const q = readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/components/MeineAnfragen.jsx"), "utf8");
    const teil = q.indexOf("<TeilbelegeMa "), chat = q.indexOf("<TransaktionsChat ");
    expect(teil).toBeGreaterThan(0);
    expect(chat).toBeGreaterThan(0);
    expect(teil).toBeLessThan(chat);
    expect(q.split("<TeilbelegeMa ").length - 1, "une seule fois").toBe(1);
  });
});

afterAll(() => { if (process.env.CSS_FEINSCHLIFF_MESSWERTE) writeFileSync(process.env.CSS_FEINSCHLIFF_MESSWERTE, JSON.stringify(MESSWERTE, null, 1)); });   // le relevé, sur demande (chemin)
