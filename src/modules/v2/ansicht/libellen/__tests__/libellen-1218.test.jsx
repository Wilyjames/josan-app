// ============================================================
//  V2 · LIBELLÉS §10.2 (plan 1217, V2-TERRAIN LOT 3b) — modèle des six libellés, R53, R54 ; clé AUS = l'élément de l'hôte.
// ============================================================
import { SPERRE_1223, KOPFWOCHE_KF, PARCOURS_KOMPLEMENTE } from "../../../../../__tests__/c2-parcours-1222/_komplemente.js";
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

// ------------------------------------------------------------------------------------------------
//  3b-2 : montage dans les écrans V1 — Wochenplan (planHost), Machbarkeit, Digitaler Zwilling, Kraftstoff
// ------------------------------------------------------------------------------------------------
import { deckungAusAbdeckung, machbarkeitAusErgebnis, berichteAusGesamt, kraftstoffAusAnfragen } from "../modell.js";
import { PlanMitAbdeckung, wocheIndex } from "../PlanAbdeckung.jsx";
import { PlanZwilling as PlanHost } from "../../planHost.jsx";
import { WochePruefenErgebnis } from "../../../../einsatzsteuerung/components/WochePruefen.jsx";
import { execFileSync } from "node:child_process";
import KraftstoffZwillingPanel from "../../../../zwillingRegler/verhalten/KraftstoffZwilling.jsx";
import { ohneReiterEmoji, reiterKomplementListe } from "../../../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)

const BASIS = "5d2a49b44b";
const amBasis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const HOSTS = {
  "src/modules/v2/ansicht/planHost.jsx": "concept:v2_libellen_1218",
  "src/modules/einsatzsteuerung/components/WochePruefen.jsx": "machbarkeitAusErgebnis(e)",
  "src/modules/tagesbericht/components/TeamCockpit.jsx": "berichteAusGesamt(daten.gesamt)",
  "src/modules/zwillingRegler/verhalten/KraftstoffZwilling.jsx": "kraftstoffAusAnfragen(anfragen)",
};

describe("3b-2 · depuis les valeurs DÉJÀ calculées par l'hôte", () => {
  it("Deckung : en calcul → aucune ligne ; non mesuré → nicht gemessen ; la première semaine en déficit", () => {
    expect(deckungAusAbdeckung(null)).toBe(null);
    expect(deckungAusAbdeckung({ rechnet: true })).toBe(null);
    expect(deckungAusAbdeckung({ stand: "nicht gemessen", wochen: [] }).libell.zahl).toBe("nicht gemessen");
    const d = deckungAusAbdeckung({ stand: "gemessen", wochen: [{ kw: 51, defizit: 0, unsicher: 0 }, { kw: 52, defizit: 53, unsicher: 2 }] });
    expect(d.libell).toMatchObject({ satz: "53 Personentage fehlen rechnerisch", zahl: "KW 52 · nach Funktion", aktion: "Nach Tag aufteilen" });
    expect(d.woche.kw).toBe(52);
    expect(deckungAusAbdeckung({ wochen: [{ kw: 51, defizit: 0, unsicher: 3 }] }).libell).toMatchObject({ satz: "KW 51 rechnerisch gedeckt", zahl: "3 Personentage unsicher" });
  });
  it("Machbarkeit : `fehlen` présent = commun lancé ; absent = « einzeln » ; non lu → nicht gemessen", () => {
    expect(machbarkeitAusErgebnis({ gelesen: true, posten: 6, fehlen: 2, zeilen: [] })).toMatchObject({ satz: "6 offene Stellen gemeinsam geprüft", zahl: "4 von 6 Posten gemeinsam besetzbar · 2 fehlen" });
    expect(machbarkeitAusErgebnis({ gelesen: true, posten: 6, zeilen: [] }).zahl).toBe("gemeinsame Besetzung noch offen");
    expect(machbarkeitAusErgebnis({ gelesen: false }).zahl).toBe("nicht gemessen");
  });
  it("R53 depuis le Cockpit : 43 / 176 → 24 %, 133 offen ; jamais un reste négatif", () => {
    expect(berichteAusGesamt({ erfasst: 43, soll: 176, offen: 20 })).toMatchObject({ satz: "43 von 176 Berichtstagen erfasst", zahl: "24 % · 133 offen", umfang: "20 schon fällig" });
    expect(berichteAusGesamt({ erfasst: 5, soll: 4, offen: 0 }).zahl).toMatch(/· 0 offen$/);
    expect(berichteAusGesamt(null).zahl).toBe("nicht gemessen");
  });
  it("R54 depuis les Anfragen : Beleg « fehlt » ignoré, montant absent ≠ 0 ; non lu → nicht gelesen", () => {
    const a = (st, b) => ({ beleg: { status: st, belegBetrag: b } });
    expect(kraftstoffAusAnfragen([a("eingereicht", null), a("geprueft", 0), a("geprueft", "12.5"), a("fehlt", null), {}])).toMatchObject({ satz: "Gesamtkosten offen", zahl: "1 Betrag fehlt · bekannt: 12,50 € · 1 × 0 € (erfasst)" });
    expect(kraftstoffAusAnfragen(Array.from({ length: 7 }, () => a("eingereicht", null))).zahl).toBe("7 Beträge fehlen · kein Betrag bekannt");
    expect(kraftstoffAusAnfragen(null).zahl).toBe("nicht gelesen");
  });
});

describe("3b-2 · les hôtes", () => {
  it("AUS : planHost rend l'élément d'hier ; WochePruefenErgebnis rend le même HTML", () => {
    karte({});
    const p = { an: false, weeks: [] };
    const el = PlanHost(p);
    expect(el.type).not.toBe(PlanMitAbdeckung);
    expect(r(el)).toBe("");
    const e = { gelesen: true, posten: 6, fehlen: 2, luecken: 1, zeilen: [{ block: "b", iso: "2026-12-14", code: "SV", baustelle: "Baustelle A", label: "SV", status: "luecke", offen: 1, fehlt: 1, mobilisierbar: 0, zuBestaetigen: 0, vorbehalt: [] }] };
    const aus = r(h(WochePruefenErgebnis, { ergebnis: e }));
    expect(aus).not.toContain("v2.libell");
    karte({ [V2_LIBELLEN]: "an" });
    const an = r(h(WochePruefenErgebnis, { ergebnis: e }));
    expect(an).toContain("6 offene Stellen gemeinsam geprüft");
    expect(an).toContain('data-ort="machbarkeit"');
    expect(an.endsWith(aus)).toBe(true);
  });
  it("AN : le Wochenplan reçoit la prévision passée (aucun second calcul) et la ligne Deckung ; geste = la semaine du plan", () => {
    karte({ [V2_LIBELLEN]: "an" });
    const el = PlanHost({ an: false, weeks: [] });
    expect(el.type).toBe(PlanMitAbdeckung);
    const html = r(h(PlanMitAbdeckung, { an: false, weeks: [{ monday: "2026-12-14" }, { monday: "2026-12-21" }], waehlen: () => {}, abdeckung: { stand: "gemessen", wochen: [{ kw: 52, defizit: 4, unsicher: 0 }] } }));
    expect(html).toContain("4 Personentage fehlen rechnerisch");
    expect(html).toContain('data-ort="wochenplan"');
    expect(html).toContain("v2-libell-aktion");
    expect(wocheIndex([{ monday: "2026-12-14" }, { monday: "2026-12-21" }], 52)).toBe(1);
    expect(r(h(PlanMitAbdeckung, { an: false, weeks: [], abdeckung: { rechnet: true } }))).toBe("");
  });
  it("Kraftstoff : AUS → le panneau d'hier (null hors profil) ; AN → la ligne R54 même hors profil Kraftstoff, rien sans Anfragen", () => {
    const A = [{ beleg: { status: "eingereicht", belegBetrag: null } }];
    karte({});
    expect(KraftstoffZwillingPanel({ drole: "leitung", anfragen: A, an: false })).toBe(null);
    karte({ [V2_LIBELLEN]: "an" });
    expect(r(KraftstoffZwillingPanel({ drole: "leitung", anfragen: A, an: false }))).toContain("Gesamtkosten offen");
    expect(KraftstoffZwillingPanel({ drole: "leitung", anfragen: [], an: false })).toBe(null);
  });
  // 24.12.2026 : un lot d'après a ajouté 9 lignes à WochePruefen.jsx, voulues (21c111cebc1 : une Schicht sans personne ni fonction reste visible dans chaque moteur). Tout autre écart reste rouge.
  const DAZU = Object.freeze({ "src/modules/einsatzsteuerung/components/WochePruefen.jsx": 9, "src/modules/zwillingRegler/verhalten/KraftstoffZwilling.jsx": 1 });   // + 1 : c7e70ed78d5, la raison quand un trajet n'est pas mesuré
  it("montés en complétant des lignes existantes : nombre de lignes = la base, relais présent", () => {
    for (const [p, marke] of Object.entries(HOSTS)) {
      const s = lies(p);
      expect(s.split("\n").length, p).toBe(amBasis(p).split("\n").length + (DAZU[p] || 0));
      expect(s, p).toContain(marke);
    }
    for (const p of ["src/modules/zwillingRegler/verhalten/AppZwilling.jsx", "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx"]) expect(ohneReiterEmoji([...(p.endsWith("/KraftstoffLeitstand.jsx") ? KOPFWOCHE_KF : []), ...(SPERRE_1223[p] || []), ...(p.endsWith("/KraftstoffLeitstand.jsx") ? PARCOURS_KOMPLEMENTE[p] : [])].reduce((t, [neu, alt]) => t.replace(neu, () => alt), lies(p)), p), p).toBe(amBasis(p));   // SPERRE_1223 : liste fermée de C2-SPERRE ; KOPFWOCHE_KF : die Woche im Kopf (Chef, 25.12.), le plus récent d'abord
  });
});
