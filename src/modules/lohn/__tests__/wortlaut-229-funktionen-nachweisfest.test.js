// ============================================================
//  WORTLAUT 229 (29.09.2026) — « toutes les fonctions doivent être
//  nachweisfest… il faut créer un nouveau template de nachweis qui est
//  exactement dans le fond et la forme la même chose mais juste avec les
//  nouvelles fonctions ajoutées… les doubles fonctions sont abgerechnet en
//  fonction de la première fonction utilisée, donc SAS/BAE est abgerechnet
//  comme la fonction SAS » ; et : « les nouvelles fonctions ajoutées qui sont
//  actives doivent être également dans le nachweis template qu'on télécharge…
//  et le système doit pouvoir bien remplir les fonctions dans le pdf ».
//
//  CE QUE CE BANC ÉPINGLE, ET POURQUOI CHAQUE POINT EST UNE PORTE :
//   ① la paie compte sous la PREMIÈRE fonction, quelle que soit l'écriture
//     (paire longue, paire courte, code de combinaison) — `abrechnungsCode` ;
//   ② un code de combinaison se découpe en ses deux fonctions
//     (`funktionenTeilen`), sinon « 302 SAS » n'aurait pas de code et les
//     heures tomberaient dans « (offen) » ;
//   ③ le Nachweis d'un mois compte les heures d'une paire sous la première
//     et écrit les deux dans « als » ;
//   ④ une fonction de la maison a sa case au damier IMPRIMÉ toujours, à zéro
//     aussi (avant : seulement quand elle portait des heures) ;
//   ⑤ le gabarit vierge porte une case et une ligne par fonction ACTIVE, sans
//     valeur — jamais un zéro ;
//   ⑥ CHAÎNE : le PDF vierge, relu par pdfjs-dist comme un écran se relit
//     dans le navigateur, porte les codes de la maison et aucun chiffre.
//
//  Les fixtures sont INVENTÉES : un salarié « P-229 », une fonction maison
//  « 450 FLAPO » (le code existe en production, le nom seul est celui du
//  catalogue), un mois d'août 2026.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import {
  funktionsCode, abrechnungsCode, funktionenTeilen, kombiAusText,
  setEigeneFunktionen, setKombinationen, KOMBINATIONEN_STANDARD, FUNKTIONS_KATALOG,
} from "../../../lib/funktionen.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten, leereVorlageDaten } from "../nachweisVorlage.js";
import { damierGitter, nachweisLeereVorlagePdf } from "../nachweisPdf.js";

// Le chargement se paie AVANT la montre (leçon du 24.09) : jspdf, autotable
// et pdfjs-dist au niveau du fichier, jamais dans un `it`.
await import("jspdf");
await import("jspdf-autotable");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const FLAPO = { code: "450", kuerzel: "FLAPO", name: "Flankenschutzposten" };
const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const SD = () => normSd({
  mitarbeiter: [{ id: "m229", name: "P-229 Muster", vertrag: "vollzeit_168" }],
  loehne: { m229: { std: 18, "300 SAS": 22 } },
  funktionen: [FLAPO],
  kombinationen: KOMBINATIONEN_STANDARD.map((k) => ({ ...k })),
});
const schicht = (over) => ({
  name: "P-229 Muster", monday: MONTAG, tag: 0, von: "06:00", bis: "14:30", net: 480,
  baustelle: "Musterheim", wirk: statusWirkung(""), uhrzeit: "06:00-14:30",
  date: new Date("2026-08-10T00:00:00.000Z"), ...over,
});

beforeAll(() => { setEigeneFunktionen([FLAPO]); setKombinationen(KOMBINATIONEN_STANDARD); });
afterAll(() => { setEigeneFunktionen([]); setKombinationen(null); });

describe("UNITÉ · ① la paie compte sous la première fonction", () => {
  it("une paire, longue ou courte, compte sous sa première fonction", () => {
    expect(abrechnungsCode("300 SAS / 250 BAE")).toBe("300");
    expect(abrechnungsCode("SAS/BAE")).toBe("300");
    expect(abrechnungsCode("SA/BAE")).toBe("150");
    expect(abrechnungsCode("HELFER/BAE")).toBe("200");
  });
  it("un code de combinaison compte sous sa première fonction — il n'a pas de taux propre", () => {
    expect(abrechnungsCode("302 SAS/BAE")).toBe("300");
    expect(abrechnungsCode("302")).toBe("300");
    // et `funktionsCode` garde son verdict : ce n'est pas une fonction (update 1)
    expect(funktionsCode("302 SAS/BAE")).toBeNull();
  });
  it("une fonction seule, officielle ou de la maison, compte sous son code", () => {
    expect(abrechnungsCode("300 SAS")).toBe("300");
    expect(abrechnungsCode("450 FLAPO")).toBe("450");
    expect(abrechnungsCode("FLAPO")).toBe("450");
    expect(abrechnungsCode("")).toBeNull();
    expect(abrechnungsCode("Zickzack")).toBeNull();
  });
});

describe("UNITÉ · ② un code de combinaison se découpe en ses deux fonctions", () => {
  it("« 302 SAS/BAE » et « 302 » donnent « 300 SAS » / « 250 BAE »", () => {
    expect(funktionenTeilen("302 SAS/BAE")).toEqual({ funktion: "300 SAS", zweitfunktion: "250 BAE" });
    expect(funktionenTeilen("302")).toEqual({ funktion: "300 SAS", zweitfunktion: "250 BAE" });
    expect(kombiAusText("SAS/BAE").code).toBe("302");
  });
  it("une paire ordinaire se découpe comme avant, une fonction seule reste seule", () => {
    expect(funktionenTeilen("300 SAS / 250 BAE")).toEqual({ funktion: "300 SAS", zweitfunktion: "250 BAE" });
    expect(funktionenTeilen("HELFER/BAE")).toEqual({ funktion: "HELFER", zweitfunktion: "BAE" });
    expect(funktionenTeilen("450 FLAPO")).toEqual({ funktion: "450 FLAPO", zweitfunktion: "" });
    expect(kombiAusText("450 FLAPO")).toBeNull();
  });
});

describe("CHAÎNE · ③ le Nachweis compte une paire sous la première et écrit les deux", () => {
  const monat = (over) => nachweisMonat({ monat: "2026-08", name: "P-229 Muster", sd: SD(),
    einsaetze: [schicht(over)], kategorien: [] });

  it("« 300 SAS » + zweitfunktion « 250 BAE » : 8 h sous 300, als « 300 SAS / 250 BAE »", () => {
    const n = monat({ funktion: "300 SAS", zweitfunktion: "250 BAE" });
    expect(n.zaehler.funktionen["300"]).toBe(8);
    expect(n.zaehler.funktionen["250"]).toBe(0);
    expect(n.zaehler.ohneFunktion).toBe(0);
    expect(n.zeilen[0].als).toBe("300 SAS / 250 BAE");
  });
  it("le code de combinaison écrit d'un trait compte pareil, et « als » garde les deux", () => {
    const n = monat({ funktion: "302 SAS/BAE", zweitfunktion: "" });
    expect(n.zaehler.funktionen["300"]).toBe(8);
    expect(n.zaehler.ohneFunktion, "rien ne tombe dans (offen)").toBe(0);
    expect(n.zeilen[0].als).toBe("300 SAS / 250 BAE");
  });
  it("une fonction de la maison compte sous son code, au Nachweis comme au damier", () => {
    const n = monat({ funktion: "450 FLAPO", zweitfunktion: "" });
    expect(n.zaehler.funktionen["450"]).toBe(8);
    const d = nachweisVorlageDaten(n);
    expect(d.damier.find((c) => c.label === "450").wert).toBe(8);
    expect(d.lohnkosten.zeilen.some((z) => z.label === "450 - FLAPO")).toBe(true);
  });
});

describe("④ ⑤ le gabarit porte les fonctions actives, à zéro aussi, et le gabarit vierge ne compte rien", () => {
  it("le damier imprimé donne une case à « 450 » même sans heures", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "P-229 Muster", sd: SD(), einsaetze: [], kategorien: [] });
    const gitter = damierGitter(nachweisVorlageDaten(n).damier).flat();
    expect(gitter).toContain("450");
    // les treize officielles restent à leur place, à la cellule près
    expect(gitter.slice(0, 6)).toEqual(["100", "225", "325", "425", "Krank", "AZK Aufbau (-)"]);
    // « (offen) » reste un manque : sans heures sans code, il ne s'imprime pas
    expect(gitter).not.toContain("(offen)");
  });
  it("le gabarit vierge : une case au damier et une ligne au panneau par fonction du catalogue, aucune valeur", () => {
    const d = leereVorlageDaten();
    for (const f of FUNKTIONS_KATALOG) {
      expect(d.damier.find((c) => c.label === f.code), f.code).toBeTruthy();
      expect(d.lohnkosten.zeilen.some((z) => z.label === `${f.code} - ${f.kuerzel}`), f.code).toBe(true);
    }
    expect(FUNKTIONS_KATALOG.some((f) => f.code === "450"), "la fonction de la maison est active").toBe(true);
    expect(d.damier.every((c) => c.wert === "")).toBe(true);
    expect(d.lohnkosten.zeilen.every((z) => z.total === "" && z.menge == null && z.summe == null)).toBe(true);
    expect(d.tabelle.zeilen).toEqual([]);
    expect(d.kopf.mitarbeiter).toBe("");
    expect(d.leer).toBe(true);
  });
});

describe("CHAÎNE · ⑥ le PDF vierge relu par pdfjs-dist", () => {
  it("porte les treize codes, la fonction de la maison, les rubriques du gabarit — et aucun chiffre d'heures", async () => {
    const bytes = await nachweisLeereVorlagePdf({ bytes: true });
    expect(String.fromCharCode(...Array.from(bytes.slice(0, 5)))).toBe("%PDF-");
    const doc = await pdfjs.getDocument({
      data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
    }).promise;
    expect(doc.numPages).toBe(1);
    const tc = await (await doc.getPage(1)).getTextContent();
    const items = tc.items.map((it) => String(it.str || "").trim()).filter(Boolean);
    for (const code of ["100", "150", "175", "200", "225", "250", "275", "300", "325", "350", "375", "400", "425", "450"])
      expect(items, code).toContain(code);
    for (const t of ["Josan GmbH", "Krank", "Urlaub", "Feiertag", "UP", "Büro", "AZK NEU", "Grundlohn", "450 - FLAPO", "Lohnkosten-Gesamt"])
      expect(items.some((x) => x.includes(t)), t).toBe(true);
    // aucun « 0,00 » : un gabarit vierge ne compte rien
    expect(items.filter((x) => /^\d+,\d{2}$/.test(x))).toEqual([]);
  });
});
