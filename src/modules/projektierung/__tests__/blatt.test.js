// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA FEUILLE
//
//  ① le schéma des voies : les km à l'échelle, dans le sens du plan ;
//  ② la feuille est mesurée avant d'être écrite : rien ne déborde en silence ;
//  ③ le PDF relu par pdf.js porte les chiffres de sécurité, et rien d'inventé.
//  Plan inventé (siplaFixture.js).
// ============================================================
import { describe, it, expect } from "vitest";
import * as pdfLib from "pdf-lib";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { gleisStatus, kmText, schema } from "../schema.js";
import { blattPlan, umbrechen, SEITE } from "../blattPlan.js";
import { blattPdf, druckbar } from "../blatt.js";
import { schulfall } from "./siplaFixture.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const RAHMEN = { x: 0, y: 0, w: 800, h: 150 };
const messen = (t, size) => String(t).length * size * 0.5;
const blattVon = (mehr, optionen) => planen(siplaModell(schulfall(mehr)), optionen).blaetter[0];
const texte = (plan) => plan.elemente.filter((e) => e.t === "text").map((e) => e.text);

async function pdfText(bytes) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true, verbosity: 0 }).promise;
  const seiten = [];
  for (let n = 1; n <= doc.numPages; n += 1) {
    const page = await doc.getPage(n);
    const tc = await page.getTextContent();
    seiten.push({ breite: page.view[2], hoehe: page.view[3], texte: tc.items.map((i) => i.str).filter((s) => s.trim()) });
  }
  return seiten;
}

describe("① le schéma des voies", () => {
  it("l'état d'une voie vient de sa colonne du tableau 3.1", () => {
    expect(gleisStatus({ signal: "Ja", sperrung: "Nein" })).toBe("gewarnt");
    expect(gleisStatus({ signal: "Nein", sperrung: "Ja" })).toBe("gesperrt");
    expect(gleisStatus({ signal: "Nein", sperrung: "Nein", festeAbsperrung: "Ja" })).toBe("feste_absperrung");
    expect(gleisStatus({ signal: "Nein", sperrung: "Nein", festeAbsperrung: "Nein" })).toBe("absperrposten");
    expect(gleisStatus({ fehler: "ngl_massnahme_ohne_regel" })).toBe("unklar");
    expect(kmText(12.4)).toBe("12,400");
    expect(kmText(null)).toBe("");
  });

  it("les quatre marques sont à l'échelle : 840 m, 600 m, 840 m", () => {
    const s = schema(blattVon(), RAHMEN);
    const [a, b, c, d] = s.marken.map((m) => m.x);
    expect(s.marken.map((m) => m.label)).toEqual(["11,560", "12,400", "13,000", "13,840"]);
    expect((b - a) / (d - a)).toBeCloseTo(840 / 2280, 6);
    expect((c - b) / (d - a)).toBeCloseTo(600 / 2280, 6);
    expect(s.zone).toMatchObject({ x0: b, x1: c, nebenDemGleis: false });
    expect(s.annaeherung.map((x) => x.meter)).toEqual([840, 840]);
  });

  it("plan à km décroissants : le grand km reste à gauche", () => {
    const s = schema(blattVon({}, { planKmAbsteigend: true }), RAHMEN);
    expect(s.marken.map((m) => m.label)).toEqual(["13,840", "13,000", "12,400", "11,560"]);
    expect(s.marken[0].x).toBeLessThan(s.marken[3].x);
  });

  it("une voie par ligne ; la voie avertie par cette feuille est marquée, la zone est sur l'Arbeitsgleis", () => {
    const s = schema(blattVon(), RAHMEN);
    expect(s.gleise.map((g) => [g.status, g.aufDiesemBlatt])).toEqual([["gesperrt", false], ["gewarnt", true], ["gesperrt", false]]);
    expect(s.zone.y).toBe(s.gleise[0].y);
    expect(s.symbole.map((x) => x.kuerzel)).toEqual(["HFE", "WG", "Zentrale", "WG", "HFE"]);
    expect(s.symbole[0].x).toBe(s.marken[0].x);
    expect(s.symbole[4].x).toBe(s.marken[3].x);
  });

  it("zone de 10 m : les deux km de la zone partagent une étiquette au lieu de se chevaucher", () => {
    const s = schema(blattVon({ ngl1: { km: "von km 12,400 bis km 12,410" } }), RAHMEN);
    expect(s.marken.map((m) => m.label)).toEqual(["11,560", "12,400 – 12,410", "", "13,250"]);
  });

  it("sans km, pas de schéma inventé", () => {
    expect(schema({ links: {}, rechts: {} }, RAHMEN)).toEqual({ fehler: "km_fehlt" });
  });
});

describe("② la feuille est mesurée avant d'être écrite", () => {
  it("les chiffres de sécurité y sont tous, par côté", () => {
    const t = texte(blattPlan(blattVon(), messen));
    for (const attendu of ["Projektierung zum Sicherungsplan Nr. XX9-26-00001", "ENTWURF – nicht geprüft", "11,560", "13,840", "840 m", "600 m",
      "11A", "22B", "9999-2, von Beispielheim nach Musterstadt", "09.03.2026", "08:00", "20.03.2026", "17:00",
      "Punktuelle Warnung im Arbeitsbereich 60 m", "kontinuierlich wandernde Arbeitsstelle", "bei den Versicherten", "WA2", "120"]) expect(t).toContain(attendu);
  });

  it("la longueur est en mètres, jamais négative (la feuille à la main écrivait « -0,54 meter »)", () => {
    const t = texte(blattPlan(blattVon({ ngl1: { km: "von km 13,000 bis km 12,400" } }), messen));
    expect(t).toContain("600 m");
    expect(t.some((x) => /^-/.test(x))).toBe(false);
  });

  it("dossier contrôlé : plus de mention ENTWURF ; les noms saisis sont écrits, la signature jamais", () => {
    const plan = blattPlan(blattVon(), messen, { status: "geprueft", planer: { firma: "Banc GmbH", name: "A. Planer", datum: "05.03.2026" }, pruefer: { firma: "Banc GmbH", name: "B. Pruefer", datum: "06.03.2026" } });
    const t = texte(plan);
    expect(t).not.toContain("ENTWURF – nicht geprüft");
    expect(t).toEqual(expect.arrayContaining(["A. Planer", "B. Pruefer", "05.03.2026", "06.03.2026"]));
    expect(t.filter((x) => x === "Unterschrift")).toHaveLength(1);
  });

  it("un nom de voie trop long est coupé avec « … » et le débordement est rendu, jamais écrit par-dessus la case voisine", () => {
    const lang = "9999-2 / VzG-Strecke: ".concat("Musterstadt - Beispielheim ".repeat(12));
    const plan = blattPlan(blattVon({ ngl1: { name: lang } }), messen);
    expect(plan.ueberlaeufe.map((u) => u.feld)).toContain("Gewarnt vor Fahrten in:");
    const coupe = texte(plan).find((x) => x.startsWith("9999-2 / VzG") && x.endsWith("…"));
    expect(coupe).toBeDefined();
    expect(coupe.length).toBeLessThan(lang.length);
  });

  it("plan sans débordement : la liste est vide", () => {
    expect(blattPlan(blattVon(), messen).ueberlaeufe).toEqual([]);
  });

  it("deux feuilles : chacune dit « Blatt n von 2 »", () => {
    expect(texte(blattPlan(blattVon(), messen, { nr: 2, von: 2 }))[0]).toBe("Projektierung zum Sicherungsplan Nr. XX9-26-00001 · Blatt 2 von 2");
  });

  it("umbrechen garde les sauts voulus et coupe aux mots", () => {
    expect(umbrechen("eins zwei drei\nvier", 40, 10, false, messen)).toEqual(["eins", "zwei", "drei", "vier"]);
    expect(umbrechen("eins zwei", 400, 10, false, messen)).toEqual(["eins zwei"]);
  });
});

describe("③ le PDF, relu par pdf.js", () => {
  it("A4 paysage, une page par feuille, les valeurs du calcul", async () => {
    const plan = planen(siplaModell(schulfall()));
    const { bytes, ueberlaeufe } = await blattPdf(pdfLib, plan.blaetter, { status: "entwurf" });
    expect(ueberlaeufe).toEqual([]);
    const seiten = await pdfText(bytes);
    expect(seiten).toHaveLength(1);
    expect([seiten[0].breite, seiten[0].hoehe]).toEqual([SEITE.breite, SEITE.hoehe]);
    const t = seiten[0].texte;
    for (const attendu of ["XX9-26-00001", "11,560", "13,840", "840 m", "600 m", "ATWS Konfiguration", "Angaben zur Projektierung", "Planprüfer", "Annäherungsstrecke 840 m"]) expect(t).toContain(attendu);
  }, 30000);

  it("un signe que la police ne connaît pas ne fait pas échouer la feuille", () => {
    expect(druckbar("A → B ≥ 3 „x“ – ü")).toBe("A -> B >= 3 „x“ – ü");
  });
});

describe("16.11.2026 · la feuille de la maison : personnages, itinéraires, une ligne de Warngeber par sens", () => {
  it("PDF rechargeable ; champs de la feuille présents ; un ZFS par Beginn et par itinéraire saisi ; inconnu = trait", async () => {
    const b = blattVon();
    const handschalter = { fahrwege: [{ id: "a", seite: "links", name: "Gleis 3 über W 12", vonNach: "Asig N3", vKmh: 40 }, { id: "b", seite: "links", name: "Gleis 5", vonNach: "Asig N5", vKmh: 60 }] };
    const { bytes } = await blattPdf(pdfLib, [b], { handschalter });
    const [s1] = await pdfText(bytes);
    const seite = s1.texte.join(" | ");
    for (const feld of ["Von und Nach", "Beginn der AS", "Annäherungsstrecke", "Auftragsort / Betriebsstelle", "Arbeitsstellenausdehnung", "ATWS Konfiguration",
      "Arbeitsgleisbereich:", "Baustellenbereich von:", "Länge der Arbeitsbereiche:", "Räumzeit:", "Sicherheitszuschlag:", "Störschallpegel:", "Wandernde Baustelle:",
      "Aufbauort der Zentrale:", "Anz Warngeber in Richtung", "Abstand der Warngeber:", "Art der Einschaltung:", "HFE", "TD", "Warnsignal:", "Warnsignalpegel bis:",
      "Besonderheiten:", "Angaben zur Projektierung", "Sicherungsplan Nr.:", "Gültig vom", "Gültig bis", "Planer", "Planprüfer", "Montage / Funktionsprüfung", "TFA", "Anschrift"]) expect(seite, feld).toContain(feld);
    expect((seite.match(/Anz Warngeber in Richtung/g) || []).length).toBe(2);
    // deux bouts + deux itinéraires à gauche = quatre personnages ZFS
    expect((seite.match(/ZFS/g) || []).length).toBeGreaterThanOrEqual(4);
    expect(seite).toContain("ZFS Asig N3");
    expect(seite).toContain("ZP");
    const ohne = texte(blattPlan({ ...b, besonderheiten: null }, messen, {}));
    expect(ohne).toContain("—");
  });
});
