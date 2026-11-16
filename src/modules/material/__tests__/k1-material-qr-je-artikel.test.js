// ============================================================
//  K1-MATERIAL-FIX-2 · 31.10.2026 (Teil B) — DER QR-CODE GEHÖRT ZUM MATERIAL.
//  Inhaber, 31.10. ~08:45Z (Koordinator-Auftrag, wörtlich) : « Je n'ai jamais
//  dit qu'il faut un QR code par Baustelle. Le QR code, c'est par matériel.
//  Mais s'il advienne que deux matériels ont le même QR code, il fallait que
//  nous soyons capables de erzeugen nous-mêmes le QR code pour un matériel et
//  le changer nous-mêmes. Mais pas un QR code par Baustelle. »
//
//   ① Selbst ändern : ein selbst gewählter Code ist frei nur, wenn ihn KEIN
//     Artikel trägt (gültig, aus der id, früher) ; Form 6 Zeichen.
//   ② Tür inventarSpeichern { qrNeu, qrWunsch } : setzt den gewählten Code, der
//     alte bleibt im Verlauf (qrKennungAlt, Audit « gewaehlt »), der alte QR
//     öffnet nichts mehr ; ein vergebener Code wird verweigert ; ohne Recht
//     verweigert (bestehendes Recht, kein neues).
//   ③ Doppelte werden erkannt und OBEN genannt, mit Abhilfe je Artikel ; nach
//     dem Ändern sind sie weg. Der Zug meidet auch frühere Codes anderer.
//   ④ QR je Baustelle : Schalter Standard AUS, unsichtbar ; nichts gelöscht.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { matDeepLink } from "../../../lib/qr.js";
import { materialRepository } from "../repository.js";
import * as L from "../logic.js";

const art = (id, name, x = {}) => ({ id, name, kategorie: "signalmittel", einheit: "Stück", bestand: 1, ...x });
// zwei Materialien mit demselben Code (die id endet gleich) — wie M-MAGNET
const FA = art("std-fa-magnet", "FA Magnet");
const GLEIS = art("std-gleismagnet", "Gleismagnet bis 1000 Hz");
const LAMPE = art("art-lampe-1", "Warnleuchte", { qrKennung: "LAMP22", qrKennungAlt: ["ALT777"] });
const BASE = "https://josan-cockpit.de";
const link = (a) => matDeepLink(a.id, BASE, null, L.matQrKennung(a));
const src = (rel) => fs.readFileSync(new URL(rel, import.meta.url), "utf8");

describe("K1-MATERIAL-FIX-2 Teil B ① · den QR-Code selbst wählen", () => {
  it("frei ist nur ein Code, den kein Material trägt — gültig, aus der id oder früher", () => {
    expect(typeof L.matQrWunschFehler).toBe("function");
    const inv = [FA, GLEIS, LAMPE];
    expect(L.matQrWunschFehler("AB12", GLEIS, inv)).toBe(L.MAT_QR_WUNSCH_FORM);
    expect(L.matQrWunschFehler("AB12CD!", GLEIS, inv)).toBe(L.MAT_QR_WUNSCH_FORM);
    expect(L.matQrWunschFehler("lamp22", GLEIS, inv), "gültiger Code eines anderen").toMatch(/schon vergeben \(Warnleuchte\)/);
    expect(L.matQrWunschFehler("ALT777", GLEIS, inv), "früherer Code eines anderen — sein altes Etikett hängt noch").toMatch(/schon vergeben/);
    expect(L.matQrWunschFehler("MAGNET", GLEIS, inv), "der eigene, doppelte Code").toMatch(/schon/);
    expect(L.matQrWunschFehler("ALT777", LAMPE, inv), "eigener früherer Code").toMatch(/war früher/);
    expect(L.matQrWunschFehler("M-gl 1000", GLEIS, inv), "Eingabe wird normalisiert").toBe("");
    expect(L.matQrWunschNorm(" m-ab12cd ")).toBe("AB12CD");
    expect(L.matQrVerlauf(LAMPE)).toEqual(["M-ALT777"]);
  });

  it("der Zug meidet auch die früheren Codes ANDERER Materialien", () => {
    const fest = (k) => { let i = 0; const z = k.split("").map((c) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789".indexOf(c) / 32 + 0.001); return () => z[i++ % 6]; };
    expect(L.matQrKennungNeu(GLEIS, [FA, GLEIS, LAMPE], fest("ALT777"), 1), "ALT777 hing an der Warnleuchte").toBe("");
    expect(L.matQrKennungNeu(GLEIS, [FA, GLEIS, LAMPE], fest("NEW234"), 1)).toBe("NEW234");
  });
});

describe("K1-MATERIAL-FIX-2 Teil B ② · Tür inventarSpeichern { qrNeu, qrWunsch }", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

  it("der gewählte Code gilt, der alte steht im Verlauf und öffnet nichts mehr", async () => {
    await sSet("state:material", { inventar: [FA, GLEIS, LAMPE] });
    const alterLink = link(GLEIS);
    const a = await materialRepository.inventarSpeichern({ ...GLEIS, rolle: "material", qrNeu: true, qrErsetzt: "", qrWunsch: "GLM100" });
    expect(L.matArtikelCode(a)).toBe("M-GLM100");
    const S = await sGet("state:material", null);
    const g = S.inventar.find((x) => x.id === GLEIS.id);
    expect(g.qrKennung).toBe("GLM100");
    expect(L.matQrVerlauf(g), "der alte Code bleibt im Verlauf").toEqual(["M-MAGNET"]);
    const au = (S.audit || []).filter((x) => x.aktion === "material_qr_neu");
    expect(au.map((x) => [x.vorher.code, x.nachher.code, x.nachher.art])).toEqual([["M-MAGNET", "M-GLM100", "gewaehlt"]]);
    expect(L.matCodeKollisionen(S.inventar).size, "die Dublette ist aufgelöst").toBe(0);
    expect(L.scanArtikelId(link(g), S.inventar)).toBe(GLEIS.id);
    expect(L.scanArtikel(alterLink, S.inventar).ersetzt).toEqual(["Gleismagnet bis 1000 Hz"]);
    // noch einmal ändern : beide früheren Codes bleiben, der Zug ist auch erlaubt
    const b = await materialRepository.inventarSpeichern({ ...g, rolle: "material", qrNeu: true, qrErsetzt: "GLM100" });
    expect(L.matQrVerlauf(b)).toEqual(["M-MAGNET", "M-GLM100"]);
  });

  it("ein vergebener Code wird verweigert und nichts geschrieben ; ein Doppelklick ändert nicht zweimal", async () => {
    await sSet("state:material", { inventar: [FA, GLEIS, LAMPE] });
    await expect(materialRepository.inventarSpeichern({ ...GLEIS, rolle: "material", qrNeu: true, qrErsetzt: "", qrWunsch: "LAMP22" })).rejects.toThrow(/schon vergeben/);
    let S = await sGet("state:material", null);
    expect(S.inventar.find((x) => x.id === GLEIS.id).qrKennung).toBeUndefined();
    const klick = { ...GLEIS, rolle: "material", qrNeu: true, qrErsetzt: "", qrWunsch: "GLM200" };
    await materialRepository.inventarSpeichern(klick);
    await materialRepository.inventarSpeichern(klick);
    S = await sGet("state:material", null);
    expect(S.inventar.find((x) => x.id === GLEIS.id).qrKennungAlt).toEqual(["MAGNET"]);
  });

  it("ohne das bestehende Material-Recht : verweigert, nichts geschrieben", async () => {
    await sSet("state:material", { inventar: [FA, GLEIS] });
    await expect(materialRepository.inventarSpeichern({ ...GLEIS, rolle: "mitarbeiter", qrNeu: true, qrErsetzt: "", qrWunsch: "GLM300" })).rejects.toThrow();
    const S = await sGet("state:material", null);
    expect(S.inventar.find((x) => x.id === GLEIS.id).qrKennung).toBeUndefined();
  });
});

describe("K1-MATERIAL-FIX-2 Teil B ③ · Doppelte werden erkannt und genannt", () => {
  it("die Liste « Doppelte QR-Codes » nennt Code und Materialien, mit Abhilfe ; ohne Doppelte : eindeutig", async () => {
    const { QrDoppelte } = await import("../components/MaterialQrCodes.jsx");
    const Knopf = ({ artikel }) => h("button", { "data-test": "neu" }, "neu:" + artikel.id);
    const html = renderToStaticMarkup(h(QrDoppelte, { inventar: [FA, GLEIS, LAMPE], darf: true, NeuKnopf: Knopf }));
    expect(html).toContain("Doppelte QR-Codes");
    expect(html).toContain("M-MAGNET");
    expect(html).toContain("FA Magnet");
    expect(html).toContain("Gleismagnet bis 1000 Hz");
    expect(html).toContain("neu:std-fa-magnet");
    expect(html).toContain("neu:std-gleismagnet");
    expect(html, "die Warnleuchte ist eindeutig").not.toContain("Warnleuchte");
    const ohneRecht = renderToStaticMarkup(h(QrDoppelte, { inventar: [FA, GLEIS], darf: false, NeuKnopf: Knopf }));
    expect(ohneRecht).not.toContain("neu:");
    const eindeutig = renderToStaticMarkup(h(QrDoppelte, { inventar: [FA, LAMPE], darf: true, NeuKnopf: Knopf }));
    expect(eindeutig).toContain("Alle QR-Codes sind eindeutig");
  });

  it("die QR-Verfolgung zeigt die Liste oben und je Karte Erzeugen, Ändern, frühere Codes", () => {
    const v = src("../components/MaterialVerfolgung.jsx");
    expect(v).toMatch(/<QrDoppelte inventar=\{inventar\} darf=\{darfIchSchreiben\} NeuKnopf=\{QrNeuKnopf\}/);
    expect(v).toMatch(/<QrNeuKnopf artikel=\{a\}[^\n]*<QrCodeAendern artikel=\{a\}[^\n]*<QrVerlauf artikel=\{a\} \/>/);
    const css = src("../../../styles.js");
    for (const k of ["mat-qr-doppelt", "mat-qr-doppelt-zeile", "mat-qr-aendern", "mat-qr-aendern-eingabe", "mat-qr-verlauf", "mat-qr-eindeutig", "mat-qr-werkzeug"])
      expect(css, k).toContain("." + k + "{");
  });
});

describe("K1-MATERIAL-FIX-2 Teil B ④ · QR je Baustelle : Schalter AUS, nichts gelöscht", () => {
  it("Standard AUS ; die Verwaltung ist nur mit Schalter sichtbar, Scan und Link sagen es ; Daten und Türen bleiben", async () => {
    const Logik = await import("../baustellenQrLogik.js");
    expect(Logik.BS_QR_SCHALTER).toBe("material:baustellen_qr");
    const B = await import("../baustellenQr.js");
    expect(B.baustellenQrAn(), "Standard AUS").toBe(false);
    // nichts gelöscht : die Türen und die reine Logik sind noch da
    expect(typeof B.baustellenQrRepository.baustellenQrErzeugen).toBe("function");
    expect(typeof B.baustellenAusgabeBuchen).toBe("function");
    expect(typeof Logik.bsQrNeu).toBe("function");
    const v = src("../components/MaterialVerfolgung.jsx");
    // HOTFIX material-artikelweise (Inhaber 02.11.) : « le QR code c'est seulement pour les articles » — die Tafel je Baustelle ist weg, auch mit Schalter.
    expect(v).not.toMatch(/<BaustellenQrVerwaltung /);
    expect(v).toMatch(/baustellenQrAn\(\) \? "Baustellen-QR-Code[^"]*" : BS_QR_AUS/);
    const scan = src("../components/MaterialScan.jsx");
    expect(scan).toMatch(/if \(!schalterAn\(BS_QR_SCHALTER\)\) \{ toast && toast\(tt\(BS_QR_AUS\), "warn"\); return false; \}/);
    const hook = src("../baustellenQr.js");
    expect(hook).toMatch(/const bsOeffnen = \(token\) => \{\s*if \(!baustellenQrAn\(\)\) \{ toast && toast\(tt\(BS_QR_AUS\), "warn"\); return; \}/);
  });
});
