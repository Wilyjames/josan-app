// ============================================================
//  V2 · LIBELLÉS §10.2 (plan 1217, V2-TERRAIN LOT 3b) — modèle des six libellés, R53, R54 ; clé AUS = l'élément de l'hôte.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_LIBELLEN, libellenAn } from "../schalter.js";
import { deckungLibell, machbarkeitLibell, berichteLibell, kraftstoffLibell, selbstLibell, mzLibell } from "../modell.js";
import { LibellZeile, libellDazu } from "../LibellZeile.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

describe("les six libellés (concept 10.2, adaptés à la prod)", () => {
  it("Deckung : « rechnerisch », KW, nach Funktion, geste « Nach Tag aufteilen » ; absent → nicht gemessen", () => {
    expect(deckungLibell({ personentageFehlen: 53, kw: 51 })).toMatchObject({ satz: "53 Personentage fehlen rechnerisch", zahl: "KW 51 · nach Funktion", aktion: "Nach Tag aufteilen" });
    expect(deckungLibell({ personentageFehlen: 0, kw: 51, unsicher: 4 })).toMatchObject({ satz: "KW 51 rechnerisch gedeckt", zahl: "4 Personentage unsicher" });
    expect(deckungLibell({})).toMatchObject({ satz: "Deckung nicht gemessen", zahl: "nicht gemessen" });
  });
  it("Machbarkeit : le commun est déjà en prod → jamais « noch offen » ; seulement si le commun n'a pas tourné", () => {
    expect(machbarkeitLibell({ offen: 6, gemeinsam: { posten: 6, gedeckt: 4 } })).toMatchObject({ satz: "6 offene Stellen gemeinsam geprüft", zahl: "4 von 6 Posten gemeinsam besetzbar · 2 fehlen" });
    expect(JSON.stringify(machbarkeitLibell({ offen: 6 }))).not.toContain("noch offen");
    expect(machbarkeitLibell({ offen: 6, paar: false }).zahl).toBe("gemeinsame Besetzung noch offen");
    expect(machbarkeitLibell({}).zahl).toBe("nicht gemessen");
  });
  it("R53 : 43 jours sur 176 → 24 %, 133 offen ; la file commune (356) est à part, jamais additionnée", () => {
    expect(berichteLibell({ erfasst: 43, gesamt: 176 })).toMatchObject({ satz: "43 von 176 Berichtstagen erfasst", zahl: "24 % · 133 offen", aktion: "Fällige Berichte" });
    const m = mzLibell({ eigene: 0, gemeinsam: 356 });
    expect(m).toMatchObject({ satz: "Heute keine eigenen Schritte oder Aufträge offen", zahl: "356 Punkte in der gemeinsamen Liste", aktion: "Wo werde ich gebraucht?" });
    expect(JSON.stringify(m)).not.toMatch(/399|176/);
    expect(berichteLibell({ erfasst: 0, gesamt: 0 }).zahl).toBe("ohne Bezug · 0 offen");
  });
  it("R54 : sept justificatifs sans montant → total inconnu ; sous-total et zéros identifiables", () => {
    expect(kraftstoffLibell([null, null, null, null, null, null, null])).toMatchObject({ satz: "Gesamtkosten offen", zahl: "7 Beträge fehlen · kein Betrag bekannt" });
    expect(kraftstoffLibell([10.5, 0, null, 20])).toMatchObject({ satz: "Gesamtkosten offen", zahl: "1 Betrag fehlt · bekannt: 30,50 € · 1 × 0 € (erfasst)" });
    expect(kraftstoffLibell([10, 5])).toMatchObject({ satz: "Gesamtkosten 15,00 €" });
    expect(kraftstoffLibell(null).zahl).toBe("nicht gelesen");
  });
  it("Selbstständigkeit et Mein Zwilling : réglage ≠ résultat ; lecture incomplète dite", () => {
    expect(selbstLibell({ automatisch: 661, beiDir: 104 })).toMatchObject({ satz: "661 Aktionen laut Einstellung automatisch", zahl: "104 bleiben bei dir", aktion: "Ausführung ansehen" });
    expect(selbstLibell({}).satz).toBe("Einstellung nicht gelesen");
    expect(mzLibell({ eigene: 2, gemeinsam: null, vollstaendig: false })).toMatchObject({ satz: "Eigene Aufgaben noch nicht vollständig geprüft", zahl: "gemeinsame Liste nicht gelesen" });
  });
  it("aucun faux zéro : toute absence → « nicht gemessen » / « nicht gelesen »", () => {
    for (const l of [deckungLibell(), machbarkeitLibell(), berichteLibell(), selbstLibell(), mzLibell({ vollstaendig: false })]) expect(`${l.satz} ${l.zahl}`).toMatch(/nicht gemessen|nicht gelesen|nicht vollständig/);
  });
});

describe("clé", () => {
  it("AUS (absente, « aus », « AN », vide) : libellDazu rend l'élément lui-même ; AN : la ligne au-dessus", () => {
    const el = h("div", { id: "x" });
    for (const v of [undefined, "aus", "AN", ""]) { karte(v === undefined ? {} : { [V2_LIBELLEN]: v }); expect(libellenAn()).toBe(false); expect(libellDazu(el, deckungLibell({ personentageFehlen: 3, kw: 51 }))).toBe(el); }
    karte({ [V2_LIBELLEN]: "an" });
    const html = r(libellDazu(el, deckungLibell({ personentageFehlen: 53, kw: 51 }), { onAktion: () => {}, ort: "deckung" }));
    expect(html).toContain("53 Personentage fehlen rechnerisch");
    expect(html).toContain("Nach Tag aufteilen");
    expect(html).toContain('id="x"');
    expect(r(h(LibellZeile, { libell: deckungLibell() }))).not.toContain("v2-libell-aktion");
  });
  it("gardes : pas de <select>, pas de px hors 1px, pas de « h », aucune paie ni écriture", () => {
    const D = "src/modules/v2/ansicht/libellen";
    for (const f of fs.readdirSync(path.join(WURZEL, D)).filter((x) => /\.(jsx?)$/.test(x))) {
      const s = fs.readFileSync(path.join(WURZEL, D, f), "utf8");
      expect(s, f).not.toMatch(/<select|supabase|lohn\.js|\/lohn|woche\.js|\b(sSet|\.rpc\()/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+(\.\d+)?px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b["'` <]/);
    }
  });
});
