// ============================================================
//  27.10.2026 · R34 VORLAGEN-PRÜFUNG — BAUSTELLEN-CHECKLISTE.
//  EINE WIEDERHOLTE PERSONAL-SEITE TRÄGT IHRE EIGENE SEITENZAHL.
//
//  L'original imprime « Seite 1 » / « Seite 2 » au pied. Au-delà de seize
//  personnes, la page 2 est REPRISE (original/checkliste.js) — et chaque
//  reprise recopiait « Seite 2 ». Relu par pdf.js : la page 3 et la page 4
//  d'une Checkliste de quarante personnes ne portaient aucun « 3 » ni « 4 »
//  au pied. Les fixtures sont inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { neuesDokument } from "../objekt.js";
import { dokumentPdfAusgabe } from "../pdf.js";
import { checklisteGabarit, CHECKLISTE_VORLAGE, CHECKLISTE_VORLAGE_VERSION } from "../../checkliste.js";
import { PERSONAL_ZEILEN_JE_SEITE } from "../original/checkliste.js";

await import("jspdf");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

async function seitenItems(bytes) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const tc = await (await doc.getPage(i)).getTextContent();
    seiten.push(tc.items.map((x) => ({ str: String(x.str || "").trim(), x: x.transform[4], y: x.transform[5] })));
  }
  return seiten;
}
// Le pied de page de l'original : « Seite » à x 529,5, le chiffre à x 547,3, y 15,9.
const fussZahlen = (items) => items
  .filter((it) => /^\d+$/.test(it.str) && Math.abs(it.x - 547.3) < 2 && Math.abs(it.y - 15.9) < 2)
  .map((it) => it.str);

const f = (wert) => ({ wert, schicht: "plan" });
const LEUTE = Array.from({ length: 40 }, (_, i) => `Jürgen O’Brien ${String(i + 1).padStart(2, "0")}`);

describe("Checkliste · die Personal-Anlage über mehrere Seiten", () => {
  it("Seite 3 und 4 tragen 3 und 4 am Fuß, nicht noch einmal 2 — und jeder Name steht da", async () => {
    const dok = neuesDokument({
      id: "dok-r34-seiten", vorlage: CHECKLISTE_VORLAGE, vorlageVersion: CHECKLISTE_VORLAGE_VERSION, akte: "AKTE-2026-0034",
      felder: { baustelle: f("Köln Süd"), akte: f("AKTE-2026-0034"), zeitraum: f("03.08.2026 - 04.08.2026"), auftraggeber: f("Müller GmbH A-4103") },
      tabellen: { personal: LEUTE.map((m) => ({ funktion: "200 ARB", mitarbeiter: m, einsatzdatum: "03.08.", uhrzeit: "07:00 - 19:00", anz: "1", status: "offen" })),
        einsatzdetails: [] },
      zuErgaenzen: [], jetzt: "2026-10-27T08:00:00.000Z",
    });
    const a = await dokumentPdfAusgabe(checklisteGabarit(2026), dok);
    const seiten = Math.ceil(LEUTE.length / PERSONAL_ZEILEN_JE_SEITE) + 1;
    expect(a.formularSeiten).toBe(seiten);
    const lu = await seitenItems(a.bytes);
    expect(lu.length).toBe(seiten);
    expect(fussZahlen(lu[0])).toEqual(["1"]);
    expect(fussZahlen(lu[1])).toEqual(["2"]);
    for (let s = 3; s <= seiten; s += 1) {
      expect(fussZahlen(lu[s - 1]), `Seite ${s}`).toContain(String(s));
      // Le chiffre recopié est couvert, et la page le dit au protocole.
      expect(a.protokoll.geschrieben.some((g) => g.seite === s && g.ort === "seite" && g.text === String(s)), `Seite ${s}`).toBe(true);
    }
    const text = lu.map((p) => p.map((it) => it.str).join(" ")).join("\n");
    for (const m of LEUTE) expect(text, m).toContain(m);
  }, 60000);
});
