// ============================================================
//  V2 · KRISE COMPLÈTE (plan 1217, V2-TERRAIN LOT 4 / Lot D-1) — l'écran de 16 h 40 sur les vrais moteurs, les chiffres
//  du concept (E1-347, 350, 351, 352), les quatre commandes sur copie ; clé AUS = l'écran Krise d'aujourd'hui.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_KRISE } from "../../schalter.js";
import { V2_KRISE_VOLL, kriseVollAn } from "../schalter.js";
import { plaeneRechnen, bild1640, PREISQUELLE } from "../uebung.js";
import { Krise1640, kriseVollDazu, BEFEHLE } from "../Krise1640.jsx";
import { V2Krise } from "../../V2Krise.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "ff5f0ed15b";
const amBasis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

describe("16 h 40 · les chiffres du concept, calculés par les moteurs (aucun chiffre écrit à la main)", () => {
  it("9.3 : P0 320 €, P1 465 € (+145), P2 545 € (+225)", () => {
    const z = Object.fromEntries(plaeneRechnen().zeilen.map((x) => [x.id, x]));
    expect([z.P0.kosten, z.P1.kosten, z.P2.kosten]).toEqual([320, 465, 545]);
  });
  it("E1-347/350/351 : titre, P1 480 € (+160, +15), 48 Std., Freigabe 470 € dépassée de 10 €, P2 560 €", () => {
    const d = bild1640();
    expect(d.bild.titel).toBe("A und B bleiben geschützt. Für C fehlt noch: Bett-C und eine neue Freigabe.");
    expect(d.p1).toEqual({ stunden: 2880, kosten: 480, gegenOhneC: 160, erhoehung: 15 });
    expect(d.bild.mandat).toMatchObject({ betrag: 470, um: 10, neueFreigabeNoetig: true });
    expect(d.p2.kosten).toBe(560);
    expect(d.bild.bereitsErhalten).toEqual(["E-A", "V-L"]);
    expect(d.bild.zuTun).toEqual(["Bett-C"]);
    expect(d.bild.befehle).toEqual(BEFEHLE.map((b) => b.text));
    expect(d.schreibt).toBe(false);
  });
  it("E1-352 : le double coût — 160 € depuis la décision ; évitable 160 € (storno gratuit) / 70 € (90 € dus) ; inconnu → nicht gemessen, jamais 0", () => {
    const v = Object.fromEntries(bild1640().varianten.map((x) => [x.id, x]));
    expect(v.frei).toMatchObject({ rueckzug: 320, vermeidbar: 160 });
    expect(v.faellig).toMatchObject({ rueckzug: 410, vermeidbar: 70 });
    expect(v.unbekannt).toMatchObject({ rueckzug: null, vermeidbar: null });
    expect(bild1640().bild.rueckzugJetzt.text).toBe("ab 320 € für A+B, Storno nicht gemessen");
  });
  it("Rückzug (E1-341) : A et B gardés, C libéré, la location déjà payée signalée", () => {
    const z = bild1640().rueckzug;
    expect(z.erhalten).toEqual(["A", "B"]);
    expect(z.freigegeben).toEqual(expect.arrayContaining(["R-C", "S2", "V-L"]));
    expect(z.bereitsAusgegeben[0]).toMatchObject({ ressourceId: "V-L", betrag: 90 });
  });
});

describe("16 h 40 · l'écran", () => {
  it("rendu : titre, Simulation, prix dits « Testdaten », trois colonnes, double coût, quatre commandes ; « nicht gemessen » par défaut", () => {
    const html = r(h(Krise1640));
    for (const t of ["A und B bleiben geschützt. Für C fehlt noch: ein Bett und eine neue Freigabe.", "Simulation · keine Änderungen am Einsatzplan", PREISQUELLE,
      "Schon erreicht", "Offen", "Rückzug jetzt", "48 Std.", "480 €", "+160 €", "+15 €", "Freigabe 470 € um 10 € überschritten", "Jetzt noch vermeidbar", "nicht gemessen",
      ...BEFEHLE.map((b) => b.text)]) expect(html).toContain(t);
    expect(html).toContain('aria-pressed="true" data-storno="unbekannt"');
  });
  it("hypothèse « 90 € dus » : 410 € / 70 €", () => {
    const html = r(h(Krise1640, { start: "faellig" }));
    expect(html).toContain("410 €"); expect(html).toContain("70 €");
  });
  it("aucun lien, aucun envoi : le code de l'écran n'importe ni supabase, ni storage, ni notifications", () => {
    for (const f of ["uebung.js", "Krise1640.jsx", "KriseChronik.jsx", "KriseBelastung.jsx", "schalter.js", "stil.js"]) {
      const s = lies(`src/modules/v2/ansicht/krise/${f}`);
      expect(s, f).not.toMatch(/supabase|lib\/storage|notifications|sSet|\.rpc\(|fetch\(|<select|woche\.js|lohn/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+(\.\d+)?px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b["'` <]/);
    }
    expect(r(h(Krise1640))).not.toMatch(/https?:\/\//);
  });
});

describe("clé concept:v2_krise_voll_1218", () => {
  it("AUS (absente, « aus », « AN », vide) : kriseVollDazu rend l'élément lui-même ; V2Krise sans écran 16 h 40", () => {
    const el = h("div", { id: "x" });
    for (const v of [undefined, "aus", "AN", ""]) {
      karte({ [V2_ECRAN_KRISE]: "an", ...(v === undefined ? {} : { [V2_KRISE_VOLL]: v }) });
      expect(kriseVollAn()).toBe(false);
      expect(kriseVollDazu(el)).toBe(el);
      expect(r(h(V2Krise))).not.toContain("v2.krise.1640");
    }
  });
  it("AN : l'écran de 16 h 40 sous la copie d'aujourd'hui ; Krise AUS → rien du tout", () => {
    karte({ [V2_ECRAN_KRISE]: "an", [V2_KRISE_VOLL]: "an" });
    const html = r(h(V2Krise));
    expect(html).toContain("Drei Pläne");
    expect(html.indexOf("Drei Pläne")).toBeLessThan(html.indexOf("v2.krise.1640"));
    karte({ [V2_KRISE_VOLL]: "an" });
    expect(r(h(V2Krise))).toBe("");
  });
  it("hôte : V2Krise.jsx garde son nombre de lignes (ligne existante complétée)", () => {
    const p = "src/modules/v2/ansicht/V2Krise.jsx";
    expect(lies(p).split("\n").length).toBe(amBasis(p).split("\n").length);
    expect(lies(p)).toContain("kriseVollDazu(<Inhalt />)");
  });
});

// ------------------------------------------------------------------------------------------------
//  D1-2 · la chronologie du dossier (E1-342 à E1-349)
// ------------------------------------------------------------------------------------------------
import { chronikBild, BEDINGUNGEN } from "../uebung.js";
import { KriseChronik } from "../KriseChronik.jsx";

describe("D1-2 · la journée du dossier", () => {
  const c = chronikBild();
  const am = (zeit, art) => c.schritte.find((s) => s.zeit.endsWith(zeit) && (!art || s.art === art));
  it("E1-342 : UN dossier (id stable « ent-… », phase Übung), quatre événements sources distincts", () => {
    expect(c.dossierId).toMatch(/^ent-[0-9a-f]{16}$/);
    expect(chronikBild().dossierId).toBe(c.dossierId);
    expect(c.phase).toBe("uebung");
    expect(new Set(c.quellen.map((q) => q.text)).size).toBe(4);
  });
  it("E1-344 : chaque confirmation a une stelle responsable (un rôle, aucun nom) et une Frist", () => {
    for (const b of BEDINGUNGEN) expect(b.frist).toBe("spätestens Dienstbeginn Mo 14.12., 22:00");
    expect(BEDINGUNGEN.map((b) => b.verantwortlich)).toEqual(["Disposition", "nicht festgelegt", "nicht festgelegt"]);   // le concept ne nomme que la Disposition (16:20)
  });
  it("E1-345 : 16:20 — seul E-A est acquis, les autres contrôles restent ouverts", () => {
    const s = am("16:20");
    expect(s.erhalten).toEqual(["E-A"]); expect(s.offen).toEqual(["Bett-C", "V-L"]);
    expect(s.text).toContain("nur für diesen Posten erfüllt");
    expect(s.geste).toBe("Zusage erfasst");
  });
  it("E1-346 : 16:25 — état partiel visible, la location gardée, seul le lit est repris", () => {
    const s = am("16:25", "gescheitert");
    expect(s.teil).toBe("teilweise"); expect(s.erhalten).toEqual(["E-A", "V-L"]); expect(s.gescheitert).toEqual(["Bett-C"]);
    expect(s.reprise.map((r) => r.schritt)).toEqual(["Bett-C"]);
  });
  it("E1-348/349 : 17:00 prêt mais « Handlung ist noch kein Ergebnis » ; mardi 32 Std. prouvées sur 48", () => {
    expect(am("17:00").bereit).toBe(true); expect(am("17:00").text).toContain("noch kein Ergebnis");
    expect(c.schritte.at(-1).nachweis).toMatchObject({ bewiesenMinuten: 1920, gesamtMinuten: 2880 });
    expect(c.schritte.at(-1).text).toBe("32 Std. nachgewiesen von 48 Std.; der Rest bleibt mit eigenem Status offen.");
  });
  it("rendu : id du dossier, Fristen, étape courante, geste sur copie ; aucun nom réel", () => {
    const html = r(h(KriseChronik, { start: 3 }));
    for (const t of [c.dossierId, "Verlauf des Dossiers", "Disposition", "spätestens Dienstbeginn Mo 14.12., 22:00", "Zusage von E-A erfasst", "Auf der Kopie: nichts wird gespeichert.", "v2-krise-zusage"]) expect(html).toContain(t);
    expect(r(h(KriseChronik, { start: 99 }))).toContain("32 Std. nachgewiesen von 48 Std.");
  });
});

// ------------------------------------------------------------------------------------------------
//  D1-3 · l'épreuve de résistance (E1-336 à E1-341)
// ------------------------------------------------------------------------------------------------
import { belastung, STOERUNGEN } from "../uebung.js";
import { KriseBelastung } from "../KriseBelastung.jsx";

describe("D1-3 · Belastungsprobe", () => {
  const p = (b) => Object.fromEntries(b.plaene.map((x) => [x.id, x]));
  it("six perturbations, toutes calculées", () => {
    expect(STOERUNGEN.map((s) => s.id)).toEqual(["ea-weg", "vl-weg", "bett-material", "s1-weg", "vr-weg", "c-abgelehnt"]);
    for (const s of STOERUNGEN) expect(belastung(s.id), s.id).not.toBe(null);
  });
  it("E1-336 : E-A se retire → P0 et P1 périmés ; A+B 400 € ; P2 +145 € sur la nouvelle référence", () => {
    const b = belastung("ea-weg");
    expect(b.veraltet).toEqual(["P0", "P1"]); expect(p(b).P0.kosten).toBe(400); expect(p(b).P2.gegenReferenz).toBe(145);
  });
  it("E1-337 : location disparue → P1 et P2 inapplicables, V-R reste à B", () => {
    const b = belastung("vl-weg");
    expect(p(b).P1.anwendbar).toBe(false); expect(p(b).P2.anwendbar).toBe(false); expect(p(b).P0.fahrzeuge.B).toBe("V-R");
  });
  it("E1-338 : lit + équipement → 16 Std. exposées une fois ; une seule mesure ne suffit pas", () => {
    const b = belastung("bett-material");
    expect(b.text).toBe("16 Std. betroffen · 2 Ursachen · 0 Std. durch eine einzelne Maßnahme · 16 Std. wenn alle behoben sind");
    expect(b.satz).toBe("Nur das Bett zu beheben macht das Team nicht bereit.");
  });
  it("E1-339 : S1 indisponible → 720 € / 865 €", () => {
    const b = belastung("s1-weg"); expect(p(b).P0.kosten).toBe(720); expect(p(b).P1.kosten).toBe(865);
  });
  it("E1-340 : V-R indisponible → B non couvert ; V-L admissible seulement pour C", () => {
    const b = belastung("vr-weg"); expect(p(b).P0.anwendbar).toBe(false); expect(b.satz).toContain("V-L ist nur für C zulässig.");
  });
  it("E1-341 : C refusé → A et B gardés, dépendances de C libérées, la location déjà payée signalée", () => {
    const b = belastung("c-abgelehnt");
    expect(b.ablehnen.erhalten).toEqual(["A", "B"]); expect(b.satz).toContain("V-L: bereits gebucht (90 €");
  });
  it("rendu : six choix, plans « veraltet », « nicht anwendbar » ; écran 16:40 complet", () => {
    const html = r(h(KriseBelastung));
    expect(html).toContain("Belastungsprobe"); expect(html).toContain('data-veraltet="ja"');
    expect(r(h(KriseBelastung, { start: "vl-weg" }))).toContain("nicht anwendbar");
    expect(r(h(Krise1640))).toContain("v2.krise.belastung");
  });
});
