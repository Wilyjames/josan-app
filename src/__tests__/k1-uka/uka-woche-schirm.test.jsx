// ============================================================
//  K1-UNTERKUNFT-ADRESSEN · 30.10.2026 — der Schirm « 📅 Woche » und
//  « 📍 Baustellen-Adressen » im Modul Unterkunft: KW-Schalter der gemeinsamen
//  Navigation, Suche, Filter, Belegung je Haus, Bedarf aus dem Plan.
// ============================================================
/* global process */
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import UnterkunftWoche from "../../modules/unterkunft/components/UnterkunftWoche.jsx";
import { kwVon, kwVerschieben, kwSchluessel } from "../../modules/gemeinsam/modulNavigation.js";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const HEUTE = kwVon(new Date());
const tag = (k, plus) => { const d = new Date(Date.UTC(k.jahr, 0, 4)); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + (k.kw - 1) * 7 + plus); return d.toISOString().slice(0, 10); };
const UK = [{ id: "u1", name: "Haus Rhein", adresse: "Rheinstr. 5, 67346 Speyer", baustelle: "Hbf Speyer", plaetze: 2,
  belegungen: [{ name: "Anna", von: tag(HEUTE, 0), bis: tag(HEUTE, 3), bett: "B1" }] },
{ id: "u2", name: "Pension Dom", adresse: "Domplatz 1, 68159 Mannheim", plaetze: 3, belegungen: [{ name: "Emil", von: tag(kwVerschieben(HEUTE, 1), 0), bis: tag(kwVerschieben(HEUTE, 1), 2) }] }];
const speicher = (z) => ({ getItem: () => (z ? JSON.stringify(z) : null), setItem: () => {} });
const html = (props) => renderToStaticMarkup(createElement(UnterkunftWoche, { unterkuenfte: UK, ...props }));

describe("K1 · Unterkunft › Woche (Schirm)", () => {
  it("① die gemeinsame Navigation steht oben: Suche, KW ◀ ▶ „Heute“, Zähler", () => {
    const h = html({ speicher: speicher(null) });
    expect(h).toMatch(/data-modnav="kopf"/);
    expect(h).toMatch(/data-modul="unterkunft-woche"/);
    expect(h).toMatch(/placeholder="Person, Unterkunft, Baustelle, Ort …"/);
    expect(h).toMatch(new RegExp(`class="wm-kw">KW ${HEUTE.kw}<`));
    expect(h).toMatch(/aria-label="Vorige Woche"/);
    expect(h).toMatch(/aria-label="Nächste Woche"/);
    expect(h).toMatch(/2 Unterkünfte/);
  });

  it("② diese KW: Anna in Haus Rhein; nächste KW (gemerkter Zustand): Emil in Pension Dom", () => {
    const jetzt = html({ speicher: speicher(null) });
    expect(jetzt).toMatch(/Anna/);
    expect(jetzt).not.toMatch(/>Emil</);
    const naechste = kwVerschieben(HEUTE, 1);
    const dann = html({ speicher: speicher({ kw: kwSchluessel(naechste), filter: {}, gruppe: "keine" }) });
    expect(dann).toMatch(new RegExp(`class="wm-kw">KW ${naechste.kw}<`));
    expect(dann).toMatch(/>Emil</);
  });

  it("③ Filter gemerkt: Status „leer“ zeigt nur das leere Haus; Gruppierung je Ort", () => {
    const h = html({ speicher: speicher({ kw: kwSchluessel(HEUTE), filter: { status: "leer" }, gruppe: "ort" }) });
    expect(h).toMatch(/1 von 2 Unterkünfte/);
    expect(h).toMatch(/data-haus="u2"/);
    expect(h).not.toMatch(/data-haus="u1"/);
    expect(h).toMatch(/data-gruppe="Mannheim"/);
  });

  it("④ das Modul Unterkunft hat die Reiter „Woche“ und „Baustellen-Adressen“, das Panel bekommt den Schreibweg", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/unterkunft/components/UnterkunftBereich.jsx"), "utf8");
    expect(src).toMatch(/data-anker="unterkunft\.seg-woche"/);
    expect(src).toMatch(/data-anker="unterkunft\.seg-adressen"/);
    expect(src).toMatch(/<BaustellenAdressenPanel[^>]*mutiereStammdaten=\{mutiereStammdaten\}/);
    const app = quelle();
    expect(app).toMatch(/<UnterkunftBereich[^]*?stammdaten=\{data\.stammdaten\} mutiereStammdaten=\{props\.mutiereStammdaten\}/);
    expect(app).toMatch(/<Sec n="📍" t="BAUSTELLEN-ADRESSEN" sprung="adressen"[^>]*><BaustellenAdressenPanel /);
  });
});
