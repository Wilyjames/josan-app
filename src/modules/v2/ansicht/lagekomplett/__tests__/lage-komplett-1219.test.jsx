// K-LAGE (compte 3, 19.12) — concept 10.2 + 6.1 par engagement : classement avec raison, chaîne des 7 maillons avec le
// maillon cassé nommé, volet « Was du entscheiden kannst » (rien n'est exécuté). Clé concept:v2_lage_komplett_1219.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";
import { berlinMinuten } from "../../../kern/zeit.js";
import { klasse, klassenZaehler, ketteEinsatz, schichtenVon, entscheidOptionen, sauber, NICHTS_AUSGEFUEHRT } from "../modell.js";
import { komplettVoletDazu, komplettZeileDazu, komplettStilDazu, kennungText, kennungAttr } from "../LageKomplett.jsx";
import { V2_LAGE_KOMPLETT_SCHALTER } from "../schalter.js";

afterEach(() => schalterLeserSetzen(null));
const AN = () => true;
const KARTE = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", [V2_LAGE_KOMPLETT_SCHALTER]: "an" };
const Q = { Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen" };
const SEG = { von: berlinMinuten("2026-12-14", "22:00"), bis: berlinMinuten("2026-12-15", "06:00") };
const V = (x) => ({ id: "v2-0123456789abcdef", kurz: "v2·0123", baustelle: "A", tag: "Mo 14.12., 22–6 Uhr", team: "Team R", segment: SEG, quellen: Q, fehlend: [], gruende: [], ...x });
const S = (stufen, baustelle = "A", iso = "2026-12-14") => ({ sid: "s", iso, stunden: 8, baustelle, geplant: true, stufen });

describe("sous-lot 1 · classement prêt / fragile / bloqué, raison en clair", () => {
  it("blockiert : la Funktion qui manque", () => {
    expect(klasse(V({ zustand: "nicht_moeglich", fehlend: ["1 × SA"] }))).toEqual({ key: "blockiert", text: "nicht möglich", grund: "Team nicht vollständig: 1 × SA fehlt" });
    expect(klasse(V({ zustand: "nicht_moeglich", gruende: ["Nur Personal geprüft: x", "Kein Fahrzeug frei"] })).grund).toBe("Kein Fahrzeug frei");
    expect(klasse(V({ zustand: "nicht_moeglich" })).grund).toBe("Nicht möglich · Grund nicht gelesen");
  });
  it("fragil : la source non lue, sinon le premier point, sinon « Noch zu bestätigen »", () => {
    expect(klasse(V({ zustand: "zu_bestaetigen", quellen: { ...Q, Betten: "nicht gelesen", Fahrzeuge: "x" } })).grund).toBe("Quelle nicht gelesen: Betten, Fahrzeuge");
    expect(klasse(V({ zustand: "bereit", einzelpunkte: ["Fahrer ohne Pause"] }))).toMatchObject({ key: "fragil", grund: "Fahrer ohne Pause" });
    expect(klasse(V({ zustand: "zu_bestaetigen" })).grund).toBe("Noch zu bestätigen");
  });
  it("bereit, et compteurs sans perte", () => {
    expect(klasse(V({ zustand: "bereit" })).key).toBe("bereit");
    expect(klassenZaehler(kopieVerdikte())).toEqual({ blockiert: 1, fragil: 1, bereit: 0 });
    expect(klasse(null).grund).toBe("Einsatz nicht gelesen");
  });
  it("aucun id technique, aucun motif d'absence dans une raison", () => {
    const g = klasse(V({ zustand: "nicht_moeglich", gruende: ["Mitarbeiter ma_17 krank, Einsatz v2-b9d2952717f10ab5 Urlaub 3f2b1c4d-1111-2222-3333-444455556666"] })).grund;
    expect(g).not.toMatch(/ma_17|v2-b9d2|3f2b1c4d|krank|urlaub/i);
    expect(g).toMatch(/Abwesend/);
    expect(sauber("v2·b9d2")).toBe("ein Eintrag");
  });
});

describe("sous-lot 2 · la chaîne des 7 maillons par engagement", () => {
  it("les Schichten d'un Einsatz : même Baustelle, même jour de début (Berlin)", () => {
    const e = [S({ 3: true }), S({ 3: true }, "B"), S({ 3: true }, "A", "2026-12-15")];
    expect(schichtenVon(V({}), e)).toHaveLength(1);
    expect(schichtenVon(V({}), null)).toBeNull();
  });
  it("maillon 3 cassé nommé ; 6 jamais lu ; 4/5/7 « noch nicht fällig » avant la fin", () => {
    const k = ketteEinsatz(V({}), [S({ 3: true }), S({ 3: false })], { jetzt: SEG.von - 60 });
    expect(k.glieder.map((g) => g.zustand)).toEqual(["ungelesen", "erfuellt", "offen", "faellig_nicht", "faellig_nicht", "nie", "faellig_nicht"]);
    expect(k.bruch).toMatchObject({ nr: 3, label: "Bestätigt", art: "offen" });
    expect(k.satz).toBe("Kette bricht bei 3 · Bestätigt: 1 von 2 bestätigt");
    expect(k.glieder[5].wert).toBe("nicht gelesen · kein Lohn im Zwilling");
  });
  it("maillon 2 cassé : Posten offen ; sans Wochenplan lu : nicht gelesen, jamais 0", () => {
    expect(ketteEinsatz(V({ fehlend: ["1 × SA"] }), [], { jetzt: 0 }).satz).toBe("Kette bricht bei 2 · Geplant: Posten offen: 1 × SA");
    const ng = ketteEinsatz(V({ quellen: {} }), null, { jetzt: null });
    expect(ng.glieder[1].wert).toBe("nicht gelesen");
    expect(ng.satz).toBe("Kette nicht gelesen ab 1 · Beauftragt");
    expect(JSON.stringify(ng)).not.toMatch(/"0 von|: 0\b/);
  });
  it("après la fin : 4/5/7 lus depuis les stufen, sinon nicht gelesen", () => {
    const k = ketteEinsatz(V({}), [S({ 3: true, 4: true, 5: false })], { jetzt: SEG.bis + 1 });
    expect(k.glieder[3].zustand).toBe("erfuellt");
    expect(k.glieder[4].zustand).toBe("offen");
    expect(k.glieder[6].zustand).toBe("ungelesen");
    expect(k.bruch.nr).toBe(5);
  });
});

describe("sous-lot 3 · volet de décision : le Chef décide, rien n'est exécuté", () => {
  it("options d'un Einsatz bloqué", () => {
    const v = V({ zustand: "nicht_moeglich", fehlend: ["1 × SA"], quellen: { ...Q, Betten: "nicht gelesen" } });
    const o = entscheidOptionen(v, ketteEinsatz(v, null), { dossierAn: true });
    expect(o.map((x) => x.key)).toEqual(["ersatz", "quelle", "kunde"]);
    expect(o[0].geste).toBe("varianten");
    expect(entscheidOptionen(v, null, { dossierAn: false })[0]).toMatchObject({ geste: null, folge: "Varianten sind in dieser Ansicht nicht eingeschaltet." });
  });
  it("Bestätigung nachfassen quand le maillon 3 casse ; les gestes ne font que naviguer", () => {
    const v = V({ zustand: "zu_bestaetigen" });
    const onGehZu = vi.fn(), setDossier = vi.fn();
    const el = komplettVoletDazu({ v, einsaetze: [S({ 3: false })], jetzt: SEG.von - 60, dossierAn: true, setDossier, onGehZu }, { an: AN });
    const html = r(el);
    expect(html).toMatch(/Bestätigung nachfassen/);
    expect(html).toMatch(/Kette bricht bei 3 · Bestätigt/);
    expect(html).toContain(NICHTS_AUSGEFUEHRT);
    expect(html).toMatch(/aria-current="step"/);
    expect(entscheidOptionen(V({ zustand: "bereit" }), ketteEinsatz(V({ zustand: "bereit" }), null))[0].key).toBe("beobachten");
  });
});

const ansicht = (p = {}) => r(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} },
  kette: { glieder: [] }, einsaetze: [S({ 3: true }), S({ 3: false }, "B")], heute: "2026-12-14", dossierAn: true, onGehZu: () => {}, ...p }));

describe("clé concept:v2_lage_komplett_1219 dans la Lage complète", () => {
  it("AUS : null partout", () => {
    expect(komplettStilDazu({ an: () => false })).toBeNull();
    expect(komplettZeileDazu(V({}), {}, { an: () => false })).toBeNull();
    expect(komplettVoletDazu({ v: V({}) }, { an: () => false })).toBeNull();
    schalterLeserSetzen(() => ({ ...KARTE, [V2_LAGE_KOMPLETT_SCHALTER]: "aus" }));
    expect(ansicht()).not.toMatch(/v2lk/);
  });
  it("AN : chaque Einsatz porte sa classe, sa raison et son maillon cassé ; le volet, la chaîne et les décisions", () => {
    schalterLeserSetzen(() => KARTE);
    const html = ansicht();
    expect(html).toMatch(/data-v2lk-klasse="blockiert"/);
    expect(html).toMatch(/data-v2lk-klasse="fragil"/);
    expect(html).toContain("Team nicht vollständig: 1 × SA fehlt");
    expect(html).toContain("Quelle nicht gelesen: Betten, Fahrzeuge");
    expect(html).toContain("Kette bricht bei 2 · Geplant: Posten offen: 1 × SA");
    expect(html).toMatch(/data-v2lk-volet="blockiert"/);
    expect(html).toContain("Was du entscheiden kannst");
    expect(html).toContain("Beauftragt → Geplant → Bestätigt → Durchgeführt → Nachgewiesen → Freigegeben → Bilanz");
    expect(html).toContain('[data-anker="v2.lage.voll"] .v2e-id{display:none}');
    const lot = (html.match(/<(?:small|div) class="v2lk-zeile"[\s\S]*?<\/small>|<div class="v2e-stapel" data-v2lk-volet[\s\S]*?Jede Entscheidung bleibt bei dir\.<\/p><\/div>|<style data-v2lk-stil="">[\s\S]*?<\/style>/g) || []).join("");
    expect(lot.length).toBeGreaterThan(500);
    expect(lot).not.toMatch(/<select|\d\s?h\b|v2·[0-9a-f]|v2-[0-9a-f]{6}/);
    expect(lot.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
  });
  it("aucun code v2· en texte dans les lignes et l'en-tête du volet ; id gardé en data-v2-kennung (contre-épreuve AUS)", () => {
    const ohneExperte = (html) => html.replace(/<details class="v2l-ex"[\s\S]*?<\/details>/, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
    schalterLeserSetzen(() => ({ ...KARTE, [V2_LAGE_KOMPLETT_SCHALTER]: "aus" }));
    expect(ohneExperte(ansicht())).toMatch(/v2·[0-9a-f]{4}/);
    schalterLeserSetzen(() => KARTE);
    const html = ansicht();
    expect(ohneExperte(html)).not.toMatch(/v2·[0-9a-f]{3}|v2-[0-9a-f]{6}/);
    expect((html.match(/<span class="v2e-id" data-v2-kennung="v2-[0-9a-f]{16}"><\/span>/g) || []).length).toBe(3);
    expect(kennungText("v2·ab12", { an: () => false })).toBe("v2·ab12");
    expect(kennungAttr("v2-1", { an: () => false })).toEqual({});
  });
  it("règles d'écran du lot : pas de lookbehind, pas de px sauf 1px, pas de <select>, fiche complète", () => {
    for (const f of ["modell.js", "LageKomplett.jsx", "schalter.js"]) {
      const s = fs.readFileSync(path.resolve(process.cwd(), "src/modules/v2/ansicht/lagekomplett", f), "utf8");
      expect(s).not.toMatch(/\(\?<[!=]/);
      expect(s).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
    }
    const fiche = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-lage-komplett-1219.md"), "utf8");
    expect(fiche).toMatch(/^\*\*Profil\*\* :/m);
    expect(fiche).toMatch(/Rückweg/);
    expect(fiche).toMatch(/Empfehlung: an/);
    expect(fiche).toMatch(/Lohn\/Projekte : manuell, auf Wunsch des Chefs/);
    expect(fiche).toMatch(/Standardwerte/);
  });
});
