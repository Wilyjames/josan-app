// ============================================================
//  R34 · 27.10.2026 — WAS AUF DEM ORIGINAL NICHT PASST.
//  Entscheid Koordinator (27.10.2026, Wortlaut 451 geht vor) : kein
//  Anhang-Blatt ; im PDF umbrechen, wo Platz ist ; sonst am gekürzten Feld
//  die Fußnotenmarke „*n“ und auf dem Schirm der volle Text in der Liste
//  „Im Formular gekürzt“.
//  Vorher : die letzte Schreiblinie der Kontrolle trug nur EINE Zeile, die
//  dritte Linie der Bemerkung 3 blieb leer, der Baustellenname der Checkliste
//  wurde schon ab rund 40 Zeichen mit „…“ abgeschnitten ; der Schnitt trug
//  keine Marke, und kein Schirm zeigte den vollen Text.
//  Fixtures sind erfunden.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../woche.js";
import { neuesDokument } from "../dokument/objekt.js";
import { dokumentPdfAusgabe, dokumentPdfDatei } from "../dokument/pdf.js";
import { kontrolleGabarit, KONTROLLE_VORLAGE_ID } from "../kontrolle.js";
import { postfachDerGruppe, checklisteEntwurf, checklisteGrappen, checklisteGabarit } from "../checkliste.js";

await import("jspdf");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

async function pdfText(bytes) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const tc = await (await doc.getPage(i)).getTextContent();
    seiten.push(tc.items.map((x) => String(x.str || "")).join(" "));
  }
  return seiten.join("\n").replace(/\s+/g, " ");
}

const f = (wert) => ({ wert, schicht: "plan" });
const kontrolle = (felder) => neuesDokument({
  id: "dok-r34-gk", vorlage: KONTROLLE_VORLAGE_ID, vorlageVersion: "2.0", felder,
  tabellen: { personal: [], massnahmen: [], kontakte: [] }, zuErgaenzen: [], jetzt: "2026-10-27T06:00:00.000Z",
});

// Drei volle Schreiblinien Text (~ 260 Zeichen), dann ein Schlusswort.
const DREI_ZEILEN = "Sicherungsplan vor Ort geprüft, Absperrung am Bahnübergang Musterweg ergänzt, "
  + "Warnposten an der Weiche 12 neu eingewiesen, Signalgeber getestet, Rückmeldung an die Disposition "
  + "erfolgt und im Bautagebuch vermerkt, Nachkontrolle für Donnerstag früh vereinbart ENDEPUNKT";

describe("R34 · Kontrolle: umbrechen, wo Platz ist", () => {
  it("Bemerkung 3 nutzt ihre dritte gedruckte Linie: nichts gekürzt, das Schlusswort steht im PDF", async () => {
    const a = await dokumentPdfAusgabe(kontrolleGabarit(null), kontrolle({ bemerkung_3: f(DREI_ZEILEN) }));
    expect(a.protokoll.gekuerzt).toEqual([]);
    expect(a.protokoll.geschrieben.filter((g) => g.ort === "bemerkung_3").length).toBe(3);
    expect(await pdfText(a.bytes)).toContain("ENDEPUNKT");
  }, 60000);

  it("Die letzte Linie trägt zwei kleine Zeilen, statt schon nach einer abzuschneiden", async () => {
    const text = "Kurze Einweisung erfolgt, alle Posten vor Ort, " + "Zusatz ".repeat(48) + "ENDEPUNKT";
    const a = await dokumentPdfAusgabe(kontrolleGabarit(null), kontrolle({ bemerkung_8: f(text) }));
    expect(a.protokoll.gekuerzt).toEqual([]);
    const letzte = a.protokoll.geschrieben.filter((g) => g.ort === "bemerkung_8").pop();
    expect(letzte.zeilen).toBe(2);
    expect(await pdfText(a.bytes)).toContain("ENDEPUNKT");
  }, 60000);
});

describe("R34 · Kontrolle: was nicht passt, trägt die Marke *n und steht voll auf dem Schirm", () => {
  it("zwei gekürzte Felder → „…*1“ und „…*2“ im PDF, voller Wortlaut je Marke, kein Anhang-Blatt", async () => {
    const lang2 = "Bemerkung zwei " + "sehr lang ".repeat(80) + "SCHLUSS2";
    const lang8 = "Bemerkung acht " + "sehr lang ".repeat(80) + "SCHLUSS8";
    const dok = kontrolle({ bemerkung_2: f(lang2), bemerkung_8: f(lang8) });
    const a = await dokumentPdfAusgabe(kontrolleGabarit(null), dok);
    expect(a.protokoll.gekuerzt.map((g) => [g.ort, g.marke, g.text])).toEqual([
      ["bemerkung_2", "*1", lang2], ["bemerkung_8", "*2", lang8],
    ]);
    const text = await pdfText(a.bytes);
    expect(text).toMatch(/…\s*\*1/);
    expect(text).toMatch(/…\s*\*2/);
    expect(text).not.toContain("SCHLUSS2");
    expect(a.beiblattSeiten).toBe(0);
    const d = await dokumentPdfDatei(kontrolleGabarit(null), dok);
    expect(d.gekuerzt.map((g) => g.marke + " " + g.text)).toEqual(["*1 " + lang2, "*2 " + lang8]);
  }, 60000);

  it("der Schirm zeigt die Liste „Im Formular gekürzt“ (PhaseC reicht `gekuerzt` an die PDF-Ansicht)", () => {
    const phasec = readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8");
    expect(phasec).toContain("return { ...(await pdfAnsehen(datei)), plan, gekuerzt };");
    const ansicht = readFileSync("src/modules/dateien/components/DokumentAnsicht.jsx", "utf8");
    expect(ansicht).toContain('{tt("Im Formular gekürzt")}');
    expect(ansicht).toContain("ansicht.gekuerzt.map((g, i) =>");
  });
});

// ------------------------------------------------------------
const KUNDE = "Muster Infra AG";
function welt(name) {
  const b = emptyBlock();
  b.addr = "Musterweg 1, 99999 Musterstadt";
  for (const d of [0, 1]) {
    b.titles[d] = name;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-19:00", kunde: KUNDE, anr: "A-MUSTER-1",
      z: { eigentum: { massnahme: "fremd", material: "fremd", personal: "josan", firma: "Fremdbau Muster GmbH" } } };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d < 2 ? { gemeldet: "Anna Muster", funktion: "150 SA" } : {})) }];
  return [{ tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] }];
}

describe("R34 · Checkliste: ein langer Baustellenname bricht nach oben um", () => {
  it("rund 70 Zeichen → zwei Zeilen, nichts gekürzt, beide Enden im PDF", async () => {
    const name = "Ausbau Bahnhof Musterstadt Süd Gleis 4 bis 7 mit Weichenbereich ENDEPUNKT";
    const weeks = welt(name);
    const bund = postfachDerGruppe(weeks, checklisteGrappen({ weeks })[0]);
    const e = checklisteEntwurf(bund, { akte: null });
    const dok = neuesDokument({ id: "dok-r34-ckl", vorlage: e.vorlage, vorlageVersion: e.vorlageVersion,
      akte: e.akte, baustelle: e.baustelle, zeitraum: e.zeitraum, felder: e.felder, tabellen: e.tabellen,
      zuErgaenzen: e.zuErgaenzen, jetzt: "2026-10-27T06:00:00.000Z" });
    const a = await dokumentPdfAusgabe(checklisteGabarit(e.jahr), dok);
    const kopf = a.protokoll.geschrieben.filter((g) => g.ort === "baustelle");
    expect(kopf.length).toBeGreaterThan(0);
    for (const g of kopf) expect(g.gekuerzt, `Seite ${g.seite}`).toBe(false);
    expect(kopf[0].zeilen).toBe(2);
    expect(a.protokoll.gekuerzt.filter((g) => g.ort === "baustelle")).toEqual([]);
    const text = await pdfText(a.bytes);
    expect(text).toContain("ENDEPUNKT");
    expect(text).toContain("Ausbau Bahnhof");
  }, 60000);
});
