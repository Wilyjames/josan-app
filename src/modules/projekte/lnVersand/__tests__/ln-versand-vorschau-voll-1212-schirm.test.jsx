// ============================================================
//  M3 (12.12.2026) — clé ln:versand_vorschau_voll_1212 : la Vorschau « mit echtem LN » montre l'e-mail ENTIER
//  (Von, An, CC, BCC, Betreff, Text, pièces jointes avec « Öffnen », LN qui ne partent pas et pourquoi).
//  AUS (absente, « aus », « true », "") = l'onglet Standardnachricht d'hier À L'OCTET : md5 des rendus serveur contre la
//  base 4ad2536993 (empreinte fixtures/ln-versand-vorschau-voll-1212-aus.json, écrite sur la base nue avec
//  VV_FIXTURE_SCHREIBEN=1). AN : toutes les parties rendues. Données inventées (@example.com).
// ============================================================
import fs from "node:fs";
import crypto from "node:crypto";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";

const Z = vi.hoisted(() => ({ n: 0, plan: {} }));
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (init) => { Z.n += 1; const v = Z.plan[Z.n]; return R.useState(v !== undefined ? v : init); } };
});
// P5 23.12 : la carte « Stand des Versands » (sans clé) est mise à part ; TOUT LE RESTE de l'écran garde l'empreinte d'origine, non réécrite. Son banc : p5-lage-1223.
vi.mock("../LnVersandLage.jsx", () => ({ default: () => null }));
import LnVersandSchirm from "../LnVersandSchirm.jsx";

const FIX = "src/modules/projekte/lnVersand/__tests__/fixtures/ln-versand-vorschau-voll-1212-aus.json";
const SCHALTER = "ln:versand_vorschau_voll_1212";
const PF = { id: "erfunden-e990000010", titel: "BS TEST Probe", pnr: "E990000010", ln_modus: "infrago_buero", ln_buchstabe: "F" };
const DATEN = { absender: [{ id: 1, adresse: "z1@example.com", testmail_status: "ok", abwesend: false, aktiv: true }], einstellungen: [],
  versand: [], versandLn: [], eingang: [], verlauf: [], verpasst: [] };
const PERIODE = { von: "2026-12-14", bis: "2026-12-20", schluessel: "2026-W51", kw: 51, zeitraum: "14.12.2026 – 20.12.2026" };
const ALT = { ok: true, periode: PERIODE,
  lns: [{ id: "lnf1", nummer: "F-2026-0001", freigegeben: true, versand: null }, { id: "lnf2", nummer: "F-2026-0002", freigegeben: true, versand: null },
    { id: "lnf3", nummer: "F-2026-0003", freigegeben: false, versand: null }, { id: "lnf4", nummer: "F-2026-0004", freigegeben: true, versand: "gesendet" }],
  vorschau: { absender: "z1@example.com", betreff: "Leistungsnachweise BS TEST · 14.12.2026 – 20.12.2026 [LN F-2026-0001] [LN F-2026-0002]",
    text: "Guten Tag,\n\nanbei die Leistungsnachweise.\n\nMit freundlichen Grüßen\nJosan GmbH",
    empfaenger: { an: ["bauueberwachung@example.com"], cc: ["kopie@example.com"], bcc: ["archiv@example.com"], quelle: "projekt" }, anzahl: 2 },
  grund: null, meldung: null, eingerichtet: true, abgewiesen: [{ id: "lnx9", nummer: "F-2026-0009", grund: "anr_mehrdeutig" }] };
const NEU = { ...ALT, voll: true, vorschau: { ...ALT.vorschau, absender_grund: "ich",
  anhaenge: [{ ln_id: "lnf1", version: 1, nummer: "F-2026-0001", datei_id: "dokp-lnf1", tag: "2026-12-14", name: "F-2026-0001.pdf" },
    { ln_id: "lnf2", version: 2, nummer: "F-2026-0002", datei_id: "dokp-lnf2", tag: "2026-12-15", name: "F-2026-0002.pdf" }] },
  nicht_gesendet: [{ id: "lnf3", nummer: "F-2026-0003", tag: "2026-12-16", grund: "nicht_freigegeben" },
    { id: "lnf4", nummer: "F-2026-0004", tag: "2026-12-17", grund: "schon_gesendet", versand: "gesendet" },
    { id: "lnx9", nummer: "F-2026-0009", tag: null, grund: "abgewiesen", detail: "anr_mehrdeutig" }] };
const FEHLER = { ok: true, periode: PERIODE, lns: ALT.lns, vorschau: null, grund: "keine_empfaenger", meldung: "Keine Empfänger eingetragen.", eingerichtet: true, abgewiesen: [] };
/** 1 reiter · 2 scope · 3 daten · … · 13 = la Vorschau de l'onglet Standardnachricht (ordre des useState, sondé). */
const rendu = (vorschau, drole = "chefin", scope = PF.id) => { Z.n = 0; Z.plan = { 1: "nachricht", 2: scope, 3: DATEN, ...(vorschau !== undefined ? { 13: vorschau } : {}) };
  return renderToStaticMarkup(<LnVersandSchirm projekte={[PF]} drole={drole} akteur="buero-erfunden" />); };
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const FAELLE = { alt_chefin: [ALT, "chefin"], alt_lnb: [ALT, "lnb"], neu_chefin: [NEU, "chefin"], neu_lnb: [NEU, "lnb"], fehler: [FEHLER, "chefin"],
  laedt: [{ laedt: true }, "chefin"], ohne: [undefined, "chefin"], standard: [undefined, "chefin", "*"] };
const faelle = () => Object.fromEntries(Object.entries(FAELLE).map(([k, [v, r, s]]) => [k, md5(rendu(v, r, s))]));

beforeEach(() => { Z.n = 0; Z.plan = {}; });
afterEach(() => _readFromFuerBank(null));

describe("ln:versand_vorschau_voll_1212 — AUS à l'octet", () => {
  it("empreinte de la base (écrite seulement avec VV_FIXTURE_SCHREIBEN=1)", () => {
    if (process.env.VV_FIXTURE_SCHREIBEN === "1") { fs.mkdirSync(FIX.replace(/\/[^/]+$/, ""), { recursive: true }); fs.writeFileSync(FIX, JSON.stringify(faelle(), null, 1) + "\n"); }
    expect(fs.existsSync(FIX)).toBe(true);
  });
  for (const wert of [undefined, "aus", "true", ""]) {
    it(`clé ${wert === undefined ? "absente" : JSON.stringify(wert)} : md5 = base (8 rendus)`, () => {
      _readFromFuerBank(wert === undefined ? {} : { [SCHALTER]: wert });
      expect(faelle()).toEqual(JSON.parse(fs.readFileSync(FIX, "utf8")));
    });
  }
});

describe("ln:versand_vorschau_voll_1212 — AN : l'e-mail entier", () => {
  const an = () => _readFromFuerBank({ [SCHALTER]: "an" });
  const zahl = (h, s) => h.split(s).length - 1;
  it("contre-épreuve : AN change les rendus avec Vorschau, pas ceux sans (Beispiel, Standard)", () => {
    an();
    const f = faelle(); const basis = JSON.parse(fs.readFileSync(FIX, "utf8"));
    for (const k of ["alt_chefin", "neu_chefin", "neu_lnb", "fehler", "laedt"]) expect({ k, gleich: f[k] === basis[k] }).toEqual({ k, gleich: false });
    for (const k of ["ohne", "standard"]) expect({ k, gleich: f[k] === basis[k] }).toEqual({ k, gleich: true });
  });
  it("Von (avec la raison), An, CC, BCC, Betreff, Text, 2 pièces nommées comme l'envoi avec « Öffnen », 3 LN qui ne partent pas", () => {
    an();
    const h = rendu(NEU);
    expect(h).toContain('data-anker="ln-versand.vorschau-voll"');
    expect(h).toMatch(/data-anker="ln-versand.vorschau-von"><span class="lnvv-adr lnvv-von">z1@example.com<\/span><span class="lnvv-leise">Ihre Adresse<\/span>/);
    expect(h).toMatch(/data-anker="ln-versand.vorschau-an"><span class="lnvv-adr">bauueberwachung@example.com<\/span>/);
    expect(h).toMatch(/data-anker="ln-versand.vorschau-cc"><span class="lnvv-adr">kopie@example.com<\/span>/);
    expect(h).toMatch(/data-anker="ln-versand.vorschau-bcc"><span class="lnvv-adr">archiv@example.com<\/span>/);
    expect(h).toContain(`data-anker="ln-versand.vorschau-betreff">${NEU.vorschau.betreff}</h4>`);
    expect(h).toContain("anbei die Leistungsnachweise.");
    expect(h).toContain("14.12.2026 – 20.12.2026 · KW 51");
    expect(zahl(h, 'data-anker="ln-versand.vorschau-anhang"')).toBe(2);
    expect(h).toContain('data-datei="dokp-lnf1"'); expect(h).toContain('data-datei="dokp-lnf2"');
    expect(h).toContain(">F-2026-0001.pdf</span>"); expect(h).toContain(">F-2026-0002.pdf</span>");
    const nurText = h.replace(/<[^>]+>/g, "");
    expect(nurText).toContain("LN F-2026-0001 · Mo 14.12.2026"); expect(nurText).toContain("LN F-2026-0002 · Di 15.12.2026");
    expect(zahl(h, ">Öffnen</button>")).toBe(2);
    expect(h).not.toMatch(/lnvv-oeffnen" disabled/);
    expect(zahl(h, 'data-anker="ln-versand.vorschau-nicht-ln"')).toBe(3);
    expect(h).toMatch(/data-grund="nicht_freigegeben">.*Nicht freigegeben/);
    expect(h).toMatch(/data-grund="schon_gesendet">.*Bereits gesendet/);
    expect(h).toMatch(/data-grund="abgewiesen">.*A-Nummer mehrdeutig/);
    expect(h).toContain("Bereit zum Versand");
    expect(h).toContain("es wird nichts gesendet");
  });
  it("edge d'hier (réponse sans « voll ») : la MÊME fonction de pièces donne les noms ; « Öffnen » désactivé, dit pourquoi", () => {
    an();
    const h = rendu(ALT);
    expect(zahl(h, 'data-anker="ln-versand.vorschau-anhang"')).toBe(2);
    expect(h).toContain(">F-2026-0001.pdf</span>"); expect(h).toContain(">F-2026-0002.pdf</span>");
    expect(zahl(h, 'lnvv-oeffnen" disabled=""')).toBe(2);
    expect(h).toContain("Der Mailversand muss dafür erst aktualisiert werden");
    expect(zahl(h, 'data-anker="ln-versand.vorschau-nicht-ln"')).toBe(3);
  });
  it("refus : la phrase de l'edge, « Nichts würde gesendet », les LN freigegeben listés comme bloqués avec la cause", () => {
    an();
    const h = rendu(FEHLER);
    expect(h).toContain("Nichts würde gesendet");
    expect(h).toContain("Keine Empfänger eingetragen.");
    expect(h).not.toContain('data-anker="ln-versand.vorschau-anhang"');
    expect(zahl(h, 'data-grund="blockiert"')).toBe(2);
    expect(h).toContain(">Keine Empfänger</span>");
  });
  it("chargement : squelette, aria-busy ; sans Vorschau : l'aperçu d'exemple d'hier", () => {
    an();
    const h = rendu({ laedt: true });
    expect(h).toContain('aria-busy="true"'); expect(h).toContain("lnvv-skel"); expect(h).toContain("Wird vorbereitet");
    expect(rendu(undefined)).not.toContain("lnvv");
  });
});
