// ============================================================
//  C2-QUELLEN-UNTEN (21.12.2026, hotfix du Chef) — banc de css:v2_quellen_unten_1221 (quellenUnten1221*.js*, Teile.jsx KopieBand,
//  anschluss/EchtAnsicht.jsx, anschluss/Fortschritt.jsx, anschluss/quellenZeitVoll.js).
//  ① AUS = octet : `quellenUnten(el)` rend `el` lui-même ; KopieBand (données réelles AUS puis AN, sans semaine lue) rend le MÊME
//     HTML que la prod ba76e0521a, pour la clé absente, « aus », « AN », « true », vide ; quellenZeitVoll rend le même objet.
//     Empreintes : fixtures/quellen-unten-1221-aus.json, écrites par CE banc sur ba76e0521a (QU_REFERENZ=1).
//  ② AN, quellenZeitVoll : « nicht gelesen » sans « gelesen am / gültig bis » ; les autres états inchangés.
//  ③ AN, Chromium 390 et 1280 : le bandeau descend APRÈS la dernière section .v2e de la page, replié (<details> fermé), compté
//     juste (« Quellen: 12 gelesen · 3 nicht gelesen »), UNE seule fois par page même avec trois bandeaux ; à leur place, la petite
//     ligne « 3 Quellen nicht gelesen » ; le premier démonté, le suivant reprend l'emplacement ; sans section V2 : sur place, fermé ;
//     le vrai KopieBand (données réelles AN) aussi. Aucune erreur de page.
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../../../lib/rechteSpeicher.js";
import { KopieBand } from "../Teile.jsx";
import { quellenZeitVoll } from "../../anschluss/quellenZeitVoll.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHALTER = "css:v2_quellen_unten_1221";
const REF = path.join(__dirname, "fixtures", "quellen-unten-1221-aus.json");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const WERTE = { absent: undefined, aus: "aus", AN: "AN", wahr: "true", leer: "" };
const KARTEN = { kopie: {}, echt: { "concept:v2_echte_daten_1217": "an" } };
const MIN = (iso) => Math.floor(Date.parse(iso) / 60000);
const A = { stand: [{ quelle: "Wochenplan", stand: "gelesen" }, { quelle: "Fahrzeuge", stand: "nicht gelesen" }, { quelle: "Personal", stand: "gelesen" }] };
const ZEITEN = Object.fromEntries(["weeks", "fahrzeuge", "fuhrpark", "personal", "employees", "material", "unterkuenfte"].map((k) => [k, MIN("2026-12-21T07:00:00Z")]));
const QZ_OPT = () => ({ zeiten: ZEITEN, von: "2026-12-21", L: { darf: { plan: true, personal: true, fuhrpark: true, material: true, unterkunft: true, verwaltung: true } }, jetzt: MIN("2026-12-21T09:00:00Z"),
  maxAlter: Object.fromEntries(["Wochenplan", "Fahrzeuge", "Personal"].map((q) => [q, 600])) });
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); _readFromFuerBank(null); });

function setzen(karte) {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  akteurLeserSetzen(() => ({ name: "", rolle: "einsatzleiter", drole: "einsatzleiter" }));
  setRechteZeilen([{ rolle: "einsatzleiter", permission: "ansicht.plan" }]);
}
function aufnahme() {
  const out = {};
  for (const [kn, k] of Object.entries(KARTEN)) for (const [wn, w] of Object.entries(WERTE)) {
    const karte = { ...k, ...(w === undefined ? {} : { [SCHALTER]: w }) };
    setzen(karte);
    out[`kopie:${kn}:${wn}`] = sha(renderToStaticMarkup(h(KopieBand)));
    const o = QZ_OPT();
    out[`qzv:${kn}:${wn}`] = sha(JSON.stringify(quellenZeitVoll(A, o)));
  }
  return out;
}

describe("① AUS = octet (prod ba76e0521a)", () => {
  it("KopieBand et quellenZeitVoll : mêmes empreintes que la prod, 5 valeurs × 2 cartes", () => {
    const jetzt = aufnahme();
    if (process.env.QU_REFERENZ === "1") { fs.mkdirSync(path.dirname(REF), { recursive: true }); fs.writeFileSync(REF, JSON.stringify(jetzt, null, 1) + "\n"); }
    const ref = JSON.parse(fs.readFileSync(REF, "utf8"));
    expect(Object.keys(ref).length).toBe(20);
    expect(jetzt).toEqual(ref);
  });
  it("le point unique : AUS → l'élément lui-même (même objet)", async () => {
    const { quellenUnten } = await import("../quellenUnten1221Punkt.js");
    for (const w of Object.values(WERTE)) {
      setzen(w === undefined ? {} : { [SCHALTER]: w });
      const el = h("p", null, "x");
      expect(quellenUnten(el)).toBe(el);
    }
    setzen({ [SCHALTER]: "an" });
    const el = h("p", null, "x");
    expect(quellenUnten(el)).not.toBe(el);
  });
});

describe("② AN : quellenZeitVoll", () => {
  it("« nicht gelesen » sans « gelesen am / gültig bis » ; « gelesen » garde sa date ; AUS : la ligne d'hier (contre-épreuve)", () => {
    const o = QZ_OPT();
    setzen({});
    const aus = quellenZeitVoll(A, o).zeilen;
    const fzAus = aus.find((r) => r.quelle === "Fahrzeuge").text;
    expect(fzAus).toMatch(/^Fahrzeuge: nicht gelesen · gelesen am /);   // la contradiction d'hier (le banc la voit)
    setzen({ [SCHALTER]: "an" });
    const an = quellenZeitVoll(A, o).zeilen;
    expect(an.find((r) => r.quelle === "Fahrzeuge").text).toBe("Fahrzeuge: nicht gelesen");
    for (const r of an) if (r.zustand !== "nicht gelesen") expect(r.text).toBe(aus.find((x) => x.quelle === r.quelle).text);
    const wp = an.find((r) => r.quelle === "Wochenplan");
    expect(wp.zustand).not.toBe("nicht gelesen"); expect(wp.text).toMatch(/gelesen am \d\d\.\d\d\.\d{4} /);
    for (const r of an) if (r.zustand === "nicht gelesen") expect(r.text).not.toMatch(/gelesen am|gültig bis/);
  });
});

// ③ Chromium : une scène React réelle (rolldown), la clé posée AN.
const SZENE = `
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { setRechteZeilen } from "src/lib/rechteSpeicher.js";
import { quellenUnten } from "src/modules/v2/ansicht/quellenUnten1221Punkt.js";
import { KopieBand, V2Stil } from "src/modules/v2/ansicht/Teile.jsx";
const KARTE = { "css:v2_quellen_unten_1221": "an", "concept:v2_echte_daten_1217": "an" };
schalterLeserSetzen(() => KARTE);
akteurLeserSetzen(() => ({ name: "", rolle: "einsatzleiter", drole: "einsatzleiter" }));
setRechteZeilen([{ rolle: "einsatzleiter", permission: "ansicht.plan" }]);
const chips = (ja, nein) => [...Array(ja)].map((_, i) => h("span", { key: "j" + i, className: "v2e-chip", "data-gelesen": "ja" }, "Q" + i + ": gelesen"))
  .concat([...Array(nein)].map((_, i) => h("span", { key: "n" + i, className: "v2e-chip", "data-gelesen": "nein" }, "N" + i + ": nicht gelesen")));
const Band = ({ n }) => h("div", { className: "v2e-kopie", "data-v2-quellen": "", "data-band": n }, h("p", null, h("b", null, "Echte Daten · nur lesen")), h("div", { className: "v2e-quellen" }, chips(12, 3)));
const Sektion = ({ n, mit }) => h("section", { className: "v2e", "data-s": n }, h("div", { className: "v2e-karte" }, h("h3", null, "Karte " + n), mit ? quellenUnten(h(Band, { n })) : null, h("p", { style: { height: "20rem" } }, "Inhalt " + n)));
let setze = null;
function Seite() {
  const [erste, setErste] = useState(true); setze = setErste;
  return h("div", { id: "seite" }, h(V2Stil), h("header", null, "Kopf"), erste ? h(Sektion, { n: 1, mit: true }) : null, h(Sektion, { n: 2, mit: true }), h(Sektion, { n: 3, mit: true }), h("footer", { id: "fuss" }, "Fuß"));
}
const ohne = h("div", { id: "ohne" }, quellenUnten(h(Band, { n: "ohne" })));
const echt = h("div", { id: "echt" }, h("section", { className: "v2e", "data-s": "e1" }, h(KopieBand)), h("section", { className: "v2e", "data-s": "e2" }, h("p", null, "zwei")));
const w = document.getElementById("wurzel");
flushSync(() => createRoot(w).render(h("div", null, h(Seite), ohne, echt)));
window.__ersteWeg = () => flushSync(() => setze(false));
window.__bereit = true;
`;

let chromium = null; let skript = null;
beforeAll(async () => { chromium = await chromiumOeffnen(); if (!chromium.grund) skript = await buendeln(SZENE); }, 120000);
afterAll(async () => { if (chromium && chromium.browser) await chromium.browser.close(); });

const lesen = (page) => page.evaluate(() => {
  const seite = document.getElementById("seite");
  const kinder = [...seite.children];
  const orte = seite.querySelectorAll("[data-v2-quellen-unten-ort]");
  const ort = orte[0];
  const letzte = [...seite.querySelectorAll(":scope > section.v2e")].pop();
  const d = ort && ort.querySelector("details[data-v2-quellen-falte]");
  return {
    orte: orte.length, baender: seite.querySelectorAll("[data-v2-quellen]").length, falten: seite.querySelectorAll("details").length,
    ortIndex: kinder.indexOf(ort), letzteIndex: kinder.indexOf(letzte),
    unterLetzter: ort ? ort.getBoundingClientRect().top >= letzte.getBoundingClientRect().bottom - 1 : false,
    offen: d ? d.open : null, summary: d ? d.querySelector("summary").textContent : "", bandSichtbar: d ? d.querySelector("[data-v2-quellen]").checkVisibility() : null,
    zeilen: [...seite.querySelectorAll("section.v2e [data-v2-quellen-nicht]")].map((p) => p.textContent),
    bandInSektion: seite.querySelectorAll("section.v2e [data-v2-quellen]").length,
    breit: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ohne: { falten: document.querySelectorAll("#ohne details").length, offen: document.querySelector("#ohne details") && document.querySelector("#ohne details").open, ort: document.querySelectorAll("#ohne [data-v2-quellen-unten-ort]").length },
    echt: { orte: document.querySelectorAll("#echt > [data-v2-quellen-unten-ort]").length, nachE2: (() => { const e = document.getElementById("echt"); const o = e.querySelector("[data-v2-quellen-unten-ort]"); return o ? o.previousElementSibling && o.previousElementSibling.getAttribute("data-s") : null; })(),
      band: document.querySelectorAll("#echt [data-v2-quellen-unten-ort] [data-v2-quellen]").length, inSektion: document.querySelectorAll("#echt section [data-v2-quellen]").length },
  };
});

describe("③ AN dans Chromium", () => {
  for (const breite of [390, 1280]) {
    it(`${breite} : en fin de page, replié, compté juste, une seule fois ; reprise après démontage`, async () => {
      expect(chromium.grund).toBeUndefined();   // pas de navigateur : ROUGE, jamais sauté
      const page = await chromium.seite(skript, { breite });
      await page.waitForFunction(() => window.__bereit === true);
      await page.waitForFunction(() => { const s = document.querySelector("#seite details summary"); return s && /12 gelesen/.test(s.textContent); });
      const r = await lesen(page);
      expect(r.orte).toBe(1); expect(r.falten).toBe(1); expect(r.baender).toBe(1); expect(r.bandInSektion).toBe(0);
      expect(r.ortIndex).toBe(r.letzteIndex + 1); expect(r.unterLetzter).toBe(true);
      expect(r.offen).toBe(false); expect(r.bandSichtbar).toBe(false);
      expect(r.summary).toBe("Quellen: 12 gelesen · 3 nicht gelesen");
      expect(r.zeilen).toEqual(["3 Quellen nicht gelesen", "3 Quellen nicht gelesen", "3 Quellen nicht gelesen"]);
      expect(r.breit).toBe(true);
      expect(r.ohne).toEqual({ falten: 1, offen: false, ort: 0 });
      expect(r.echt.orte).toBe(1); expect(r.echt.nachE2).toBe("e2"); expect(r.echt.band).toBe(1); expect(r.echt.inSektion).toBe(0);
      // ouvert : le bandeau complet se lit
      await page.click("#seite details summary");
      expect(await page.evaluate(() => document.querySelector("#seite details [data-v2-quellen]").checkVisibility())).toBe(true);
      // le premier bandeau démonté : le suivant reprend l'emplacement, toujours un seul, toujours en bas
      await page.evaluate(() => window.__ersteWeg());
      await page.waitForFunction(() => document.querySelectorAll("#seite details").length === 1 && document.querySelector("#seite details [data-band]") && document.querySelector("#seite details [data-band]").getAttribute("data-band") === "2");
      const r2 = await lesen(page);
      expect(r2.orte).toBe(1); expect(r2.baender).toBe(1); expect(r2.ortIndex).toBe(r2.letzteIndex + 1);
      expect(r2.zeilen.length).toBe(2);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 120000);
  }
});
