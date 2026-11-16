// ============================================================
//  B-06 · K1E-08 (docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md,
//  Bauliste B-06) — LN-KORREKTUR: GRUND ALS AUSWAHLLISTE, ALS EINSTELLUNG.
//
//  Entscheidung (c): die Liste der Haus-Gründe (`KorrekturGrundFeld`) ist
//  eine Einstellung (`sd.lnKorrekturGrundListe`), Standard: freier Text wie
//  heute (`LnPruefDialog`). AN: Liste, Notiz frei, „Sonstiges“ verlangt die
//  Notiz; gespeichert werden Code und Text. Alte Freitexte bleiben lesbar.
//
//  ROT VORHER (ext/train-r363.4s @ 4e04d8064): keine Einstellung, keine
//  Liste im Prüf-Dialog, kein Code an der Tür.
//  DATEN ERFUNDEN: « Anna Muster », « Berta Muster ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const KG = await import("../korrekturGrund.js");
const { ABLEHNUNG_GRUENDE } = await import("../management.js");
const { default: LnPruefDialog } = await import("../components/LnPruefDialog.jsx");
const { AKTION_LABEL } = await import("../../verlauf/aktionen.js");
const { MEM, setDemo, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../../lib/dokument/ablage.js");
const { korrekturAnfragen } = await import("../../../lib/dokument/vertrauen.js");

const SRC = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const WERT = { art: "korrektur", id: "dok-1", dokumentId: "dok-1", grund: "Es fehlt die Unterschrift: Bauüberwacher" };
const html = (props = {}) => renderToStaticMarkup(createElement(LnPruefDialog, {
  wert: WERT, setWert: () => {}, onAnnehmen: () => {}, onKorrektur: () => {}, ...props }));

describe("① Standard: freier Text wie heute", () => {
  it("die Einstellung ist ohne Zeile AUS; AN nur mit `true`", () => {
    expect(KG.lnKorrekturGrundListe(undefined)).toBe(false);
    expect(KG.lnKorrekturGrundListe({})).toBe(false);
    expect(KG.lnKorrekturGrundListe({ lnKorrekturGrundListe: "ja" })).toBe(false);
    expect(KG.lnKorrekturGrundListe({ lnKorrekturGrundListe: true })).toBe(true);
  });
  it("AUS: das Textfeld wie heute, keine Liste, kein Einstellungsfeld ohne Schreiber", () => {
    const h = html();
    expect(h).toContain('data-anker="ln-postfach.korrektur-text"');
    expect(h).toContain("Es fehlt die Unterschrift: Bauüberwacher");
    expect(h).not.toContain('data-anker="ln-postfach.korrektur-grund"');
    expect(h).not.toContain("ln-korrektur-grundliste");
    expect(html({ grundListe: false }), "AUS ist der Standard").toBe(h);
  });
});

describe("② AN zeigt die Liste, die Notiz bleibt frei", () => {
  it("die Haus-Gründe als Auswahl, der Vorschlag steht in der Notiz", () => {
    const h = html({ grundListe: true });
    expect(h).toContain('data-grundliste="an"');
    expect(h).toContain('data-anker="ln-postfach.korrektur-grund"');
    expect(h, "die Auswahl (JosanWahl) zeigt ihren Platzhalter").toContain("Grund wählen");
    expect(ABLEHNUNG_GRUENDE.map((g) => g.id)).toContain("sonstiges");
    expect(SRC("src/modules/ln/components/KorrekturGrundFeld.jsx"), "die Optionen sind die Haus-Gründe").toContain("ABLEHNUNG_GRUENDE.map((g) => <option key={g.id} value={g.id}>{tt(g.label)}</option>)");
    expect(h).toContain('data-anker="ln-postfach.korrektur-notiz"');
    expect(h).toContain("Es fehlt die Unterschrift: Bauüberwacher");
    expect(h, "ohne gewählten Grund wird nichts gesendet").toMatch(/data-anker="ln-postfach.korrektur-senden"[^>]*disabled|disabled[^>]*data-anker="ln-postfach.korrektur-senden"/);
  });
  it("„Sonstiges“ verlangt die Notiz; jeder andere Grund nimmt eine freie Notiz dazu", () => {
    expect(KG.korrekturGrundText("sonstiges", "")).toBeNull();
    expect(KG.korrekturGrundText("sonstiges", "Stempel fehlt")).toBe("Sonstiges (siehe Notiz) — Stempel fehlt");
    expect(KG.korrekturGrundText("falsches_datum", "28. statt 29.")).toBe("Falsches Datum — 28. statt 29.");
    expect(SRC("src/modules/ln/components/KorrekturGrundFeld.jsx")).toContain("„Sonstiges“ braucht eine Notiz.");
  });
  it("der Code reist mit: nur ein bekannter Grund", () => {
    expect(KG.korrekturGrundCode("sonstiges")).toBe("sonstiges");
    expect(KG.korrekturGrundCode("unterschrift_fehlt")).toBe("unterschrift_fehlt");
    expect(KG.korrekturGrundCode("erfunden")).toBeNull();
    expect(KG.korrekturGrundCode("")).toBeNull();
    expect(SRC("src/modules/ln/components/KorrekturGrundFeld.jsx")).toContain("onSenden(text, korrekturGrundCode(grundId))");
  });
});

describe("③ Die Einstellung im LN-Postfach", () => {
  it("mit Schreiber: das Kästchen im Dialog, AUS und AN", () => {
    const aus = html({ onGrundListeSetzen: () => {} });
    expect(aus).toContain('data-testid="ln-korrektur-grundliste"');
    expect(aus).not.toMatch(/data-testid="ln-korrektur-grundliste"[^>]*checked/);
    const an = html({ grundListe: true, onGrundListeSetzen: () => {} });
    expect(an).toMatch(/checked=""[^>]*data-testid="ln-korrektur-grundliste"|data-testid="ln-korrektur-grundliste"[^>]*checked/);
  });
  it("die Mutation setzt `true` oder entfernt den Schlüssel; der Rest bleibt", () => {
    expect(KG.grundListeMutation(true)({ a: 1 })).toEqual({ a: 1, lnKorrekturGrundListe: true });
    expect(KG.grundListeMutation(false)({ a: 1, lnKorrekturGrundListe: true })).toEqual({ a: 1 });
  });
  it("der Geste: Regel zuerst, dann Verlauf und Meldung; ein Fehler meldet und schreibt nichts", async () => {
    const toasts = []; const mut = []; const toast = (t, art) => toasts.push([t, art || "ok"]);
    expect(await KG.grundListeSetzen({ an: true, vorher: false, mutiereStammdaten: async (m) => mut.push(m({})), toast })).toBe(true);
    expect(mut).toEqual([{ lnKorrekturGrundListe: true }]);
    expect(toasts.at(-1)).toEqual(["Einstellung gespeichert", "ok"]);
    expect(await KG.grundListeSetzen({ an: true, vorher: true, mutiereStammdaten: async () => { throw new Error("x"); }, toast }), "gleich: nichts").toBe(false);
    expect(await KG.grundListeSetzen({ an: false, vorher: true, mutiereStammdaten: async () => { throw new Error("offline"); }, toast })).toBe(false);
    expect(toasts.at(-1)).toEqual(["Einstellung nicht gespeichert", "err"]);
    expect(AKTION_LABEL.ln_korrektur_grundliste_geaendert).toBe("Korrektur-Gründe als Auswahlliste umgestellt");
  });
  it("das Postfach liest die Einstellung aus den Stammdaten und reicht den Code an die Tür", () => {
    const pf = SRC("src/modules/ln/components/LnPostfach.jsx");
    expect(pf).toContain("grundListe={lnKorrekturGrundListe(stammdaten)}");
    expect(pf).toContain("onKorrektur={async (grund, grundCode) =>");
    expect(pf).toContain("...(grundCode ? { grundCode } : {})");
    expect(pf, "das Tor des Kästchens ist das Tor des Servers (A1)").toContain("onGrundListeSetzen={grundListeTor({ korrekturDarf: rechte.korrektur.darf, drole, schreibRechte, mutiereStammdaten }).darf ?");
    expect(pf, "ohne Schreibrecht: lesend mit Grund").toContain("grundListeSperre={grundListeTor({ korrekturDarf: rechte.korrektur.darf, drole, schreibRechte, mutiereStammdaten }).grund}");
    expect(SRC("src/modules/ln/components/LnManagementView.jsx")).toContain("stammdaten={data && data.stammdaten} mutiereStammdaten={props.mutiereStammdaten}");
  });
});

describe("⑤ Auflage A1 (K1-PRÜFER-R5, #43 6539831995) — das Kästchen nur, wo der Server die Schreibung annimmt", () => {
  const MUT = () => {};
  it("lnb darf Korrekturen anfordern, aber nicht umstellen: sichtbar, lesend, mit Grund", () => {
    const t = KG.grundListeTor({ korrekturDarf: true, drole: "lnb", schreibRechte: null, mutiereStammdaten: MUT });
    expect(t).toEqual({ sichtbar: true, darf: false, grund: KG.GRUNDLISTE_NUR_LESEN });
  });
  it("die Profile, deren Schreibung der Server annimmt (Gruppe stamm), stellen um", () => {
    for (const r of ["master", "chefin", "einsatzleiter", "teamleiter", "verwaltung"])
      expect(KG.grundListeTor({ korrekturDarf: true, drole: r, mutiereStammdaten: MUT }).darf, r).toBe(true);
  });
  it("ohne Korrektur-Recht oder ohne Schreiber: kein Kästchen", () => {
    expect(KG.grundListeTor({ korrekturDarf: false, drole: "master", mutiereStammdaten: MUT }).sichtbar).toBe(false);
    expect(KG.grundListeTor({ korrekturDarf: true, drole: "master", mutiereStammdaten: null }).sichtbar).toBe(false);
  });
  it("lnb im Dialog: das Kästchen ist gesperrt, zeigt den Stand und nennt den Grund", () => {
    const aus = html({ grundListeSperre: KG.GRUNDLISTE_NUR_LESEN });
    expect(aus).toMatch(/disabled=""[^>]*data-testid="ln-korrektur-grundliste"|data-testid="ln-korrektur-grundliste"[^>]*disabled/);
    expect(aus).toContain('data-testid="ln-korrektur-grundliste-sperre"');
    expect(aus).toContain(KG.GRUNDLISTE_NUR_LESEN);
    const an = html({ grundListe: true, grundListeSperre: KG.GRUNDLISTE_NUR_LESEN, onGrundListeSetzen: MUT });
    expect(an, "die Sperre gewinnt auch mit Schreiber").toMatch(/disabled=""[^>]*data-testid="ln-korrektur-grundliste"|data-testid="ln-korrektur-grundliste"[^>]*disabled/);
    expect(an).toMatch(/checked=""[^>]*data-testid="ln-korrektur-grundliste"|data-testid="ln-korrektur-grundliste"[^>]*checked/);
  });
  it("teamleiter im Dialog: bedienbar, kein Sperr-Hinweis", () => {
    const h = html({ onGrundListeSetzen: MUT });
    expect(h).not.toMatch(/disabled=""[^>]*data-testid="ln-korrektur-grundliste"|data-testid="ln-korrektur-grundliste"[^>]*disabled/);
    expect(h).not.toContain("ln-korrektur-grundliste-sperre");
  });
});

describe("④ Gespeichert werden Code und Text; alte Freitexte bleiben lesbar", () => {
  const SCAN = { name: "P-scan-b06.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQKQjA2" };
  beforeEach(() => {
    setDemo(true);
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    setVerlaufAkteur({ name: "Anna Muster", drole: "teamleiter" });
  });
  it("mit Code: die Entscheidung trägt Text und Code, die Anfrage liest beide", async () => {
    const p = await dokumentAblage.papierLnAnlegen({ datei: SCAN, von: "Anna Muster" });
    const r = await dokumentAblage.korrekturAnfordern(p.dokument.id, { von: "Berta Muster", art: "feld",
      grund: "Falsches Datum — 28. statt 29.", grundCode: "falsches_datum" });
    expect(r.refus).toBeUndefined();
    const [d] = await sGet(DOKUMENTE_KEY, []);
    const e = d.entscheidungen.find((x) => x.art === "korrektur_angefordert");
    expect(e.grund).toBe("Falsches Datum — 28. statt 29.");
    expect(e.grundCode).toBe("falsches_datum");
    expect(korrekturAnfragen(d).at(-1).grundCode).toBe("falsches_datum");
  });
  it("ohne Code (freier Text, auch alte Einträge): kein Code, der Text wie bisher", async () => {
    const p = await dokumentAblage.papierLnAnlegen({ datei: SCAN, von: "Anna Muster" });
    await dokumentAblage.korrekturAnfordern(p.dokument.id, { von: "Berta Muster", art: "feld", grund: "Pause fehlt" });
    const [d] = await sGet(DOKUMENTE_KEY, []);
    const e = d.entscheidungen.find((x) => x.art === "korrektur_angefordert");
    expect(e.grund).toBe("Pause fehlt");
    expect("grundCode" in e).toBe(false);
    expect(korrekturAnfragen(d).at(-1).grund).toBe("Pause fehlt");
    expect("grundCode" in korrekturAnfragen(d).at(-1)).toBe(false);
  });
});
