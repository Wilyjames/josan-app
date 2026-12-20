// P-INNEN-MA-LN · 20.12.2026 (ordre COORD2 n°102) — banc de la clé fix:planspiel_innen_ma_ln_1220.
// Pont et scène du banc de relevé (scripts/c3-innen-releve-1220/releve.test.jsx) : innenQuellen (le vrai hôte) sur wocheKw51, puis
// innenQuellenJe("mitarbeiter") et la vraie vue Mitarbeiter (renderToStaticMarkup). DONNÉES INVENTÉES ; aucune écriture, aucun réseau.
// AUS : sources et rendu identiques (toEqual / octet) à la référence (clé absente). AN : ln lue → plus « nicht gelesen », l'état montré.
// PIÈGE : un montant, des heures, un taux, un motif et un nom inventés dans le rec state:ln ne sortent JAMAIS (HTML et attributs).
import "../../../../__tests__/c2-vsk-1219/_ohnePaie.js";   // EN PREMIER — la paie remplacée par des attrappes, jamais lue
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const D = vi.hoisted(() => ({ ln: null, aufrufe: [] }));
vi.mock("../../../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => { D.aufrufe.push(`sGet:${k}`); return k === "state:ln" ? D.ln : d; } }));

import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { innenQuellen } from "../innen.js";
import { innenQuellenJe, INNEN_QUELLEN_SCHALTER } from "../innenQuellenJe.js";
import { JE_QUELLEN_1220, QUELLEN_1220_SCHALTER, jeQuellen1220 } from "../innenQuellen1220.js";
import { jeBau1220, LN_KEY } from "../innenBauLesen1220.js";
import { jeMaLn1220, maLnAn, MA_LN_SCHALTER, lnMitarbeiterFlach, JE_MA_LN_1220 } from "../innenMaLn1220.js";
import { leseFehlerMelden, leseFehlerFrei } from "../../../../lib/leseFehler.js";
import { lesenInnenMitarbeiter } from "../../lesen/innen/mitarbeiter.js";
import { wocheKw51 } from "../../lesen/innen/__tests__/_domaenen-hilfe.js";
import { INNEN_QUELLEN_1220_SCHALTER, INNEN_OBJEKTQUELLEN_1220_SCHALTER } from "../../../../lib/fixPlanspielInnenQuellen1220.js";
import MitarbeiterAnsicht from "../../lesen/innen/ansicht/mitarbeiter.jsx";
import { LISTEN_SCHALTER } from "../../lesen/innen/ansicht/listen1220.jsx";

const HEUTE = "2026-12-16";
const MA = [{ id: "m1", name: "Testperson 1" }, { id: "m2", name: "Testperson 2" }];
const BASIS_AN = [INNEN_QUELLEN_SCHALTER, QUELLEN_1220_SCHALTER];
const RECHTE = ["ln", "stamm"];
const nur = (...an) => (k) => an.includes(k);
const karte = (k) => schalterLeserSetzen(() => k);
const text = (html) => html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
// la scène du banc de relevé : le vrai hôte sur la semaine KW 51 inventée (m1 au Kasten 0, BS Nord, lundi 14.12)
const basis = () => innenQuellen({ karte: {}, schalter: {}, dossiers: { ketten: [] }, leitstand: { weeks: wocheKw51(), projekte: [] } }, { stammdatenMitarbeiter: MA, baustellenNamen: ["BS Nord"], an: () => true });
const malen = (q) => renderToStaticMarkup(h(MitarbeiterAnsicht, { innen: lesenInnenMitarbeiter(q, { profil: "chefin", heute: HEUTE, ma: "m1" }), pfad: [], onZiel() {}, onZurueck() {} }));
const LN = {
  "w51|0|0": { st: "eingereicht", wer: "Wer-Geheim", baustelle: "Bautext-Geheim", fileId: "f1", fname: "x.pdf" },
  "w51|0|1": { st: "abgelehnt", motiv: "unleserlich" },
  "w51|0|6": { st: "hochgeladen" },   // Kasten 0 dimanche : aucune Schicht → ne sort pas
  "w50|0|0": { st: "hochgeladen" },   // semaine inconnue de l'hôte
  kaputt: { st: "x" },
};
const KARTEN = [{}, { [INNEN_QUELLEN_1220_SCHALTER]: "an", [INNEN_OBJEKTQUELLEN_1220_SCHALTER]: "an", [LISTEN_SCHALTER]: "an" }];
afterEach(() => { D.ln = null; D.aufrufe.length = 0; leseFehlerFrei(LN_KEY); schalterLeserSetzen(null); });

describe("AUS : le point d'accroche de af681c95c5", () => {
  it("clé absente, « aus », « AN », illisible : jeMaLn1220 rend l'objet reçu lui-même", () => {
    for (const an of [nur(...BASIS_AN), (k) => (k === MA_LN_SCHALTER ? "aus" : false), (k) => (k === MA_LN_SCHALTER ? "AN" : false), () => { throw new Error("x"); }]) {
      expect(maLnAn(an)).toBe(false);
      const j = jeBau1220(jeQuellen1220(an), an);
      expect(jeMaLn1220(j, an)).toBe(j);
    }
    expect(jeMaLn1220(JE_QUELLEN_1220, nur(...BASIS_AN))).toBe(JE_QUELLEN_1220);
  });

  it("AUS : innenQuellenJe(mitarbeiter) ne lit pas state:ln ; sources toEqual, rendu identique à l'octet, ln « nicht gelesen »", async () => {
    D.ln = LN;
    const ref = await innenQuellenJe("mitarbeiter", basis(), { rechte: RECHTE, an: nur(...BASIS_AN), jetzt: () => "T" });
    expect(D.aufrufe).not.toContain("sGet:state:ln");
    expect(ref.ln).toBeUndefined();
    const refHtml = KARTEN.map((k) => { karte(k); return malen(ref); });
    for (const an of [(k) => (k === MA_LN_SCHALTER ? "aus" : BASIS_AN.includes(k)), (k) => { if (k === MA_LN_SCHALTER) throw new Error("x"); return BASIS_AN.includes(k); }]) {
      D.aufrufe.length = 0;
      const q = await innenQuellenJe("mitarbeiter", basis(), { rechte: RECHTE, an, jetzt: () => "T" });
      expect(D.aufrufe).not.toContain("sGet:state:ln");
      expect(q).toEqual(ref);
      KARTEN.forEach((k, i) => { karte(k); expect(malen(q)).toEqual(refHtml[i]); });
    }
    expect(lesenInnenMitarbeiter(ref, { profil: "chefin", heute: HEUTE, ma: "m1" }).nichtGelesen.map((x) => x.id)).toContain("ln");
  });
});

describe("AN : fix:planspiel_innen_ma_ln_1220", () => {
  const AN = nur(...BASIS_AN, MA_LN_SCHALTER);
  it("à plat : la clé de la fiche (woche|bi|tag) × la Schicht du Kasten → l'id de la fiche ; ni nom, ni motif, ni fichier", () => {
    const B = basis();
    expect(B.schichten.some((s) => s.ma === "m1" && s.kasten === 0 && s.datum === "2026-12-14")).toBe(true);
    const l = lnMitarbeiterFlach(LN, B.weeks, B.schichten);
    expect(l).toEqual([{ ma: "m1", datum: "2026-12-14", status: "eingereicht" }]);
    for (const z of l) expect(Object.keys(z)).toEqual(["ma", "datum", "status"]);
    expect(JSON.stringify(l)).not.toMatch(/Wer|Bautext|unleserlich|Geheim|pdf|f1/);
    const S = [{ kasten: 0, datum: "2026-12-14", ma: "m1" }, { kasten: 0, datum: "2026-12-14", ma: "m2" }, { kasten: 0, datum: "2026-12-15", ma: "m2", abwesend: true }];
    expect(lnMitarbeiterFlach(LN, [{ tag: "w51", monday: "2026-12-14" }], S)).toEqual([{ ma: "m1", datum: "2026-12-14", status: "eingereicht" }, { ma: "m2", datum: "2026-12-14", status: "eingereicht" }]);
    expect(lnMitarbeiterFlach(null, [], [])).toBe(null);
    expect(lnMitarbeiterFlach([], [], [])).toBe(null);
    expect(lnMitarbeiterFlach(LN, null, [])).toBe(null);
    expect(lnMitarbeiterFlach(LN, [], null)).toBe(null);
  });

  it("AN : state:ln lue → ln n'est plus « nicht gelesen », l'état montré (Liste) ; lecture tombée → « nicht gelesen » ; sans la vue « ln » → rien n'est lu", async () => {
    D.ln = LN;
    const q = await innenQuellenJe("mitarbeiter", basis(), { rechte: RECHTE, an: AN, jetzt: () => "T" });
    expect(D.aufrufe).toContain("sGet:state:ln");
    expect(q.ln).toEqual([{ ma: "m1", datum: "2026-12-14", status: "eingereicht" }]);
    const I = lesenInnenMitarbeiter(q, { profil: "chefin", heute: HEUTE, ma: "m1" });
    expect(I.nichtGelesen.map((x) => x.id)).not.toContain("ln");
    karte(KARTEN[1]);
    const t = text(malen(q));
    expect(t).not.toMatch(/ln: nicht gelesen/);
    expect(t).toContain("Leistungsnachweise 14.12.2026 · eingereicht");
    expect(t).not.toMatch(/Wer-Geheim|Bautext|unleserlich|x\.pdf/);
    leseFehlerMelden(LN_KEY, new Error("weg"));
    const weg = await innenQuellenJe("mitarbeiter", basis(), { rechte: RECHTE, an: AN, jetzt: () => "T" });
    expect(weg.ln).toBeUndefined();
    expect(lesenInnenMitarbeiter(weg, { profil: "chefin", heute: HEUTE, ma: "m1" }).nichtGelesen.map((x) => x.id)).toContain("ln");
    leseFehlerFrei(LN_KEY); D.aufrufe.length = 0;
    const ohne = await innenQuellenJe("mitarbeiter", basis(), { rechte: ["stamm"], an: AN, jetzt: () => "T" });
    expect(ohne.ln).toBeUndefined();
    expect(D.aufrufe).not.toContain("sGet:state:ln");
  });

  it("AN, lu et vide → « Keine »/keine Einträge, pas « nicht gelesen »", async () => {
    D.ln = {};
    const q = await innenQuellenJe("mitarbeiter", basis(), { rechte: RECHTE, an: AN, jetzt: () => "T" });
    expect(q.ln).toEqual([]);
    expect(lesenInnenMitarbeiter(q, { profil: "chefin", heute: HEUTE, ma: "m1" }).nichtGelesen.map((x) => x.id)).not.toContain("ln");
  });

  it("le fichier : aucune écriture, aucune paie, ln/repository.js non importé", () => {
    const src = fs.readFileSync(path.join(__dirname, "../innenMaLn1220.js"), "utf8");
    const code = src.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.replace(/\/\/.*$/, "")).join("\n");
    expect(code).not.toMatch(/sSet|\.rpc\(|insert|update\(|upsert|delete\(|setTimeout|setInterval/);
    expect(code).not.toMatch(/lohn|ln\/repository|betrag|stunden|satz/i);
    expect([...code.matchAll(/import\(["']([^"']+)["']\)/g)].map((m) => m[1]).sort()).toEqual(["../../../lib/leseFehler.js", "../../../lib/storage.js"]);
    expect(Object.keys(JE_MA_LN_1220)).toEqual(["ln"]);
  });
});

describe("PIÈGE : un montant, des heures, un taux, un motif et un nom inventés ne sortent jamais", () => {
  const F = { betrag: "FALLE-BETRAG-777", summe: 7770.77, satz: "FALLE-SATZ-777", stundensatz: 77.7, stunden: "FALLE-STUNDEN-777", lohn: 7777, grund: "FALLE-GRUND-777", motiv: "FALLE-MOTIV-777", name: "FALLE-NAME-777", wer: "FALLE-WER-777" };
  const LN_FALLE = { "w51|0|0": { st: "eingereicht", ...F, baustelle: "FALLE-BAUTEXT-777", fname: "FALLE-DATEI-777.pdf", zeitraum: { von: "2026-12-14", bis: "2026-12-16" } } };
  it("AN : Liste, HTML entier (texte ET attributs) — aucune valeur FALLE ni 777, l'état est montré", async () => {
    D.ln = LN_FALLE;
    const q = await innenQuellenJe("mitarbeiter", basis(), { rechte: RECHTE, an: nur(...BASIS_AN, MA_LN_SCHALTER), jetzt: () => "T" });
    expect(q.ln).toEqual([{ ma: "m1", datum: "2026-12-14", status: "eingereicht" }]);
    expect(JSON.stringify(q.ln)).not.toMatch(/FALLE|777/);
    for (const k of KARTEN) {
      karte(k);
      const html = malen(q);
      expect(html).not.toMatch(/FALLE|777|€|EUR/);
    }
    karte(KARTEN[1]);
    expect(text(malen(q))).toContain("Leistungsnachweise 14.12.2026 · eingereicht");
  });
});
