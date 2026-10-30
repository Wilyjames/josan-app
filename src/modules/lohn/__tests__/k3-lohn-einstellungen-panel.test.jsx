// ============================================================
//  K3-KOLL-LOHN · 30.10.2026 — DIE BANK DES PANELS « LOHN-EINSTELLUNGEN »
//  (Inhaber-Vorgabe #20 6526782800 : « en % et en €/h pour qu'il soit flexible ») :
//   ① €/h-Regel rechnet h × Betrag (unabhängig vom Stundensatz) ;
//   ② Prozent-Regel wie bisher — eine Regel ohne `einheit` rechnet wie « prozent » ;
//   ③ alter Monat unverändert — eine €/h-Version ab dem 01.11. lässt den Oktober beim % ;
//   ④ Nachweis : die €/h-Stunden tragen ihr Euro (h × Betrag), nicht h × Satz × % ;
//   ⑤ die Tür : Recht, Prüfung (€/h 0–100, 2 Nachkommastellen ; geschlossener Monat),
//     Bestätigung VOR dem Schreiben, Verlauf ;
//   ⑥ die Vorschau « Beispiel: 10 h … bei 15 €/h ergibt X € » ;
//   ⑦ der Schirm : lesend ohne Recht, Einheit wählbar mit Recht ; der Reiter im Lohn-Bereich.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
import { zuschlaegeFuer, ZUSCHLAG_DEF, einheitVon, zuschlagEur } from "../../../lib/lohn.js";
import { ART_ZUSCHLAG, ART_UEZ, ART_VMA } from "../zuschlagSaetze.js";
import { einstellungPruefen, einstellungAbDatum, einstellungEintragen, beispielText, einstellungenUebersicht,
  EINHEIT_PROZENT, EINHEIT_EUR_H } from "../lohnEinstellungen.js";
import LohnEinstellungen from "../components/LohnEinstellungen.jsx";
import { formMessung } from "../../../../scripts/v10/lauf4/leser-anker-poser.mjs";

const SD = { zuschlaege: JSON.parse(JSON.stringify(ZUSCHLAG_DEF)), vma: { modus: "auszahlung", satz: 14, schwelle: 8 } };
const RATE = 15;
const nacht = (tag) => [{ von: "22:00", bis: "06:00", net: 480 }, new Date(tag + "T12:00:00")];
const tag95 = (tag) => [{ von: "07:00", bis: "16:30", net: 570 }, new Date(tag + "T12:00:00")];
const zu = (sd, [e, d], name) => (zuschlaegeFuer(sd, e, d, RATE).list.find((z) => z.name === name) || null);
const mitNacht = (felder) => ({ ...SD, zuschlaege: { ...SD.zuschlaege,
  regeln: SD.zuschlaege.regeln.map((r) => (r.name === "Nachtzuschlag" ? { ...r, ...felder } : r)) } });

describe("① €/h-Regel rechnet h × Betrag", () => {
  it("Nacht 3 €/h, 8 h Nacht → 24 € (nicht 8 × 15 × %)", () => {
    const z = zu(mitNacht({ einheit: "eur_h", betragEurH: 3 }), nacht("2026-11-11"), "Nachtzuschlag");
    expect(z.h).toBe(8);
    expect(z.eur).toBe(24);
    expect(z.einheit).toBe("eur_h");
    expect(z.eurH).toBe(3);
  });
  it("derselbe Betrag bei anderem Stundensatz : dasselbe Euro", () => {
    const sd = mitNacht({ einheit: "eur_h", betragEurH: 2.5 });
    const [e, d] = nacht("2026-11-11");
    expect(zuschlaegeFuer(sd, e, d, 40).list.find((z) => z.name === "Nachtzuschlag").eur).toBe(20);
  });
  it("ÜZ in €/h : 1,5 h über 8 h × 4 €/h = 6 €", () => {
    const sd = { ...SD, zuschlaege: { ...SD.zuschlaege, regeln: [...SD.zuschlaege.regeln,
      { id: "u", name: "ÜZ", typ: "ueberstunden", referenzStunden: 8, aktiv: true, proz: 0, einheit: "eur_h", betragEurH: 4, lohnart: 8110 }] } };
    const z = zu(sd, tag95("2026-11-11"), "ÜZ");
    expect(z.h).toBe(1.5);
    expect(z.eur).toBe(6);
  });
  it("€/h mit Betrag 0 rechnet nichts und macht keine Zeile", () => {
    expect(zu(mitNacht({ einheit: "eur_h", betragEurH: 0 }), nacht("2026-11-11"), "Nachtzuschlag")).toBeNull();
  });
});

describe("② Prozent-Regel wie bisher", () => {
  it("ohne `einheit` = « prozent » : 8 h × 15 € × 25 % = 30 €, Zeile unverändert", () => {
    const z = zu(SD, nacht("2026-11-11"), "Nachtzuschlag");
    expect(z.eur).toBe(30);
    expect(z.proz).toBe(25);
    expect(einheitVon({})).toBe("prozent");
    expect(zu(mitNacht({ einheit: "prozent" }), nacht("2026-11-11"), "Nachtzuschlag")).toEqual(z);
  });
  it("ein €/h-Betrag an einer Prozent-Regel wird ignoriert", () => {
    expect(zu(mitNacht({ einheit: "prozent", betragEurH: 99 }), nacht("2026-11-11"), "Nachtzuschlag").eur).toBe(30);
  });
  it("zuschlagEur : eine Formel für beide", () => {
    expect(zuschlagEur({ proz: 50 }, 2, 20)).toBe(20);
    expect(zuschlagEur({ einheit: "eur_h", betragEurH: 1.75, proz: 50 }, 2, 20)).toBe(3.5);
  });
});

describe("③ alter Monat unverändert", () => {
  const { sd: neu } = einstellungAbDatum(SD, { art: ART_ZUSCHLAG, name: "Nachtzuschlag", einheit: EINHEIT_EUR_H, wert: "3", gueltigAb: "2026-11-01" });
  it("Oktober : dieselbe Zeile wie vorher (25 %, 30 €)", () => {
    expect(zu(neu, nacht("2026-10-14"), "Nachtzuschlag")).toEqual(zu(SD, nacht("2026-10-14"), "Nachtzuschlag"));
  });
  it("November : 3 €/h → 24 €", () => {
    expect(zu(neu, nacht("2026-11-11"), "Nachtzuschlag").eur).toBe(24);
  });
  it("die alte Version bleibt in der Liste (append-only), die neue trägt Einheit und Datum", () => {
    const nachtR = neu.zuschlaege.regeln.filter((r) => r.name === "Nachtzuschlag");
    expect(nachtR.length).toBe(2);
    expect(nachtR[0]).toEqual(SD.zuschlaege.regeln.find((r) => r.name === "Nachtzuschlag"));
    expect(nachtR[1]).toMatchObject({ einheit: "eur_h", betragEurH: 3, gueltigAb: "2026-11-01", lohnart: 8100 });
  });
  it("zurück auf % : die neue Version trägt « prozent » und keinen Betrag (nicht von der €/h-Version geerbt)", () => {
    const { sd: zurueck } = einstellungAbDatum(neu, { art: ART_ZUSCHLAG, name: "Nachtzuschlag", einheit: EINHEIT_PROZENT, wert: "30", gueltigAb: "2026-12-01" });
    const v = zurueck.zuschlaege.regeln.find((r) => r.name === "Nachtzuschlag" && r.gueltigAb === "2026-12-01");
    expect(v.einheit).toBe("prozent");
    expect(v.betragEurH).toBeUndefined();
    expect(zu(zurueck, nacht("2026-12-09"), "Nachtzuschlag").eur).toBe(36);
    expect(zu(zurueck, nacht("2026-11-11"), "Nachtzuschlag").eur).toBe(24);
  });
});

describe("④ Nachweis : €/h-Stunden tragen ihr Euro", () => {
  it("nachweis.js rechnet die Version mit zuschlagEur und schlüsselt €/h getrennt", () => {
    const src = readFileSync(path.join(HIER, "..", "nachweis.js"), "utf8");
    expect(src).toMatch(/zuschlagEur\(/);
    expect(src).not.toMatch(/v\.eur \+= t\.h \* satz \* t\.prozent \/ 100;/);
  });
});

describe("⑤ die Tür", () => {
  const ok = { art: ART_ZUSCHLAG, name: "Nachtzuschlag", einheit: EINHEIT_EUR_H, wert: "2,50", gueltigAb: "2026-11-01" };
  it("Prüfung €/h : 0–100 €, höchstens 2 Nachkommastellen", () => {
    expect(einstellungPruefen(ok, { sd: SD })).toEqual([]);
    expect(einstellungPruefen({ ...ok, wert: "2,505" }, { sd: SD }).join()).toMatch(/€\/h/);
    expect(einstellungPruefen({ ...ok, wert: "150" }, { sd: SD }).join()).toMatch(/€\/h/);
    expect(einstellungPruefen({ ...ok, wert: "150", einheit: EINHEIT_PROZENT }, { sd: SD })).toEqual([]);
  });
  it("Prüfung : ein geschlossener Monat wird verweigert, auch in €/h", () => {
    expect(einstellungPruefen({ ...ok, gueltigAb: "2026-09-15" }, { sd: SD, geschlossen: ["2026-09"] }).join()).toMatch(/geschlossen/);
  });
  it("ohne Recht : nichts geschrieben", async () => {
    const schreiben = vi.fn();
    await expect(einstellungEintragen({ sd: SD, eingabe: ok, drole: "mitarbeiter", schreiben, bestaetigen: async () => true }))
      .rejects.toThrow(/Berechtigung/);
    expect(schreiben).not.toHaveBeenCalled();
  });
  it("Bestätigung abgelehnt : nichts geschrieben ; bestätigt : geschrieben und im Verlauf", async () => {
    const schreiben = vi.fn(); const journal = vi.fn();
    const nein = await einstellungEintragen({ sd: SD, eingabe: ok, drole: "lohn", schreiben, journal, bestaetigen: async () => false });
    expect(nein).toBeNull();
    expect(schreiben).not.toHaveBeenCalled();
    let frageText = "";
    const r = await einstellungEintragen({ sd: SD, eingabe: ok, drole: "lohn", schreiben, journal,
      bestaetigen: async (t) => { frageText = t; return true; } });
    expect(frageText).toMatch(/25 %.*2,50 €\/h.*01\.11\.2026/s);
    expect(schreiben).toHaveBeenCalledTimes(1);
    expect(schreiben.mock.calls[0][0]).toBe(r.sd);
    expect(journal).toHaveBeenCalledWith("zuschlag_regel_geaendert", expect.objectContaining({ regel: "Nachtzuschlag" }), "25 %", "2,50 €/h ab 01.11.2026");
  });
  it("ohne Bestätigungs-Funktion wird nie geschrieben", async () => {
    const schreiben = vi.fn();
    await expect(einstellungEintragen({ sd: SD, eingabe: ok, drole: "lohn", schreiben })).rejects.toThrow(/Bestätigung/);
    expect(schreiben).not.toHaveBeenCalled();
  });
  it("VMA geht durch dieselbe Tür (Satz in €)", async () => {
    const schreiben = vi.fn();
    await einstellungEintragen({ sd: SD, eingabe: { art: ART_VMA, wert: "15", schwelle: "8", gueltigAb: "2026-11-01" },
      drole: "lohn", schreiben, bestaetigen: async () => true });
    expect(schreiben.mock.calls[0][0].vma.versionen).toEqual([{ satz: 15, schwelle: 8, gueltigAb: "2026-11-01" }]);
  });
});

describe("⑥ die Vorschau", () => {
  it("Prozent : « Beispiel: 10 h Nachtzuschlag bei 15 €/h ergibt 37,50 € »", () => {
    expect(beispielText({ name: "Nachtzuschlag", einheit: EINHEIT_PROZENT, wert: "25", stundensatz: 15 }))
      .toBe("Beispiel: 10 h Nachtzuschlag bei 15,00 €/h Stundenlohn ergibt 37,50 €");
  });
  it("€/h : 10 h × 2,50 € = 25,00 € (der Stundenlohn spielt keine Rolle)", () => {
    expect(beispielText({ name: "Nachtzuschlag", einheit: EINHEIT_EUR_H, wert: "2,5", stundensatz: 15 }))
      .toBe("Beispiel: 10 h Nachtzuschlag zu 2,50 €/h ergibt 25,00 €");
  });
  it("ohne Zahl : keine Vorschau", () => {
    expect(beispielText({ name: "X", einheit: EINHEIT_EUR_H, wert: "" })).toBe("");
  });
});

describe("⑦ der Schirm", () => {
  it("die Übersicht nennt die Einheit der heute geltenden Version", () => {
    const { sd: neu } = einstellungAbDatum(SD, { art: ART_ZUSCHLAG, name: "Nachtzuschlag", einheit: EINHEIT_EUR_H, wert: "3", gueltigAb: "2026-10-01" });
    const n = einstellungenUebersicht(neu, "2026-10-30").find((z) => z.name === "Nachtzuschlag");
    expect(n).toMatchObject({ einheit: "€/h", jetzt: 3 });
    expect(n.versionen.map((v) => v.einheit)).toEqual(["%", "€/h"]);
    expect(einstellungenUebersicht(SD, "2026-10-30").find((z) => z.art === ART_UEZ)).toBeTruthy();
  });
  it("ohne Recht : lesend, keine Eingabe", () => {
    const html = renderToStaticMarkup(createElement(LohnEinstellungen, { sd: SD, setStammdaten: () => {}, drole: "mitarbeiter", geschlossen: [] }));
    expect(html).toMatch(/data-testid="le-nur-lesen"/);
    expect(html).not.toMatch(/data-testid="le-einheit"/);
    expect(html).toMatch(/Nachtzuschlag/);
  });
  it("mit Recht : Einheit wählbar (% oder €/h), Vorschau, und die Wege zu den übrigen Einstellungen", () => {
    const html = renderToStaticMarkup(createElement(LohnEinstellungen, { sd: SD, setStammdaten: () => {}, drole: "lohn", geschlossen: [], zuReiter: () => {} }));
    expect(html).toMatch(/data-testid="le-einheit"/);
    expect(html).toMatch(/€\/h/);
    for (const w of ["le-weg-konditionen", "le-weg-azk"]) expect(html).toMatch(new RegExp(`data-testid="${w}"`));
    expect(html).not.toMatch(/data-anker=/);
  });
  it("der Reiter « Lohn-Einstellungen » im Lohn-Bereich, zeilenneutral neben den anderen", () => {
    const src = readFileSync(path.join(HIER, "..", "components", "LohnBereich.jsx"), "utf8");
    expect(src).toMatch(/setSeg\("einstellungen"\)/);
    expect(src).toMatch(/seg === "einstellungen" && <LohnEinstellungen /);
  });
  it("K1-LOHN-PANEL ⑬ : keine cuite Kennung im Schirm (data-testid/data-anker ohne + und ohne Template, Messung von leser-anker-poser)", () => {
    const datei = "src/modules/lohn/components/LohnEinstellungen.jsx";
    const src = readFileSync(path.join(HIER, "..", "components", "LohnEinstellungen.jsx"), "utf8");
    expect(formMessung(new Map([[datei, src]]))).toMatchObject({ gebackenTestid: 0, gebackenAnker: 0 });
    for (const w of ["le-weg-konditionen", "le-weg-pausen", "le-weg-azk"]) expect(src).toContain(`"${w}"`);
  });
});
