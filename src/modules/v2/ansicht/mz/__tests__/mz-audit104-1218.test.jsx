// ============================================================
//  V2-MZ · AUDIT 10.4 (docs/plan-1217/audit/AUDIT-10-4.md) — les écarts qui tombent dans mz/**, sous la clé de l'audit
//  concept:v2_audit_10_4_1219 : E-3 (ligne §10.2 : étapes et ordres comptés), E-4 (« Wo werde ich gebraucht? » jamais vers
//  « Im Blick »), E-5 (« Bestätigung nachfassen »), E-8 (Vertretung non lue : « Erneut prüfen »). AUS : l'écran d'hier.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_MZ } from "../schalter.js";
import { V2_LIBELLEN } from "../../libellen/schalter.js";
import { V2_AUDIT_104 } from "../../../audit104/schalter.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "../modell.js";
import { mzErster, verbUndErgebnis, NACHFASSEN } from "../audit104.js";
import { VERB_MODUL, modulZiel } from "../modulWeg.js";
import { V2MeinZwilling } from "../V2MeinZwilling.jsx";
import { mitV2Mz } from "../host.jsx";
import { V2_ECHTE_DATEN } from "../../../anschluss/schalter.js";
import { _appStandLeeren } from "../../../anschluss/appStand.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "48b34b50f5";   // reprise/v2-mz-lotc-1218 (Lot C entier)
const amBasis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AN = () => true, AUS = () => false;
const MZ = { [V2_ECRAN_MZ]: "an", [V2_LIBELLEN]: "an" };
const AUDIT = { ...MZ, [V2_AUDIT_104]: "an" };
const QUELLE = { liste: () => [{ id: "k1" }, { id: "k2" }], abonnieren: () => () => {}, version: () => 1 };
const DATEN = { heute: "2026-12-14", schritte: [{ aufgabe_id: "s1", titel: "Erfundener Schritt", frist: "2026-12-15", funktion: "Dispo" }],
  auftraege: [{ id: "a1", titel: "Erfundener Auftrag", frist: null }], vertretung: null };
const LEER = { heute: "2026-12-14", schritte: [], auftraege: [], vertretung: null };

describe("E-3 · la ligne §10.2 compte les étapes et ordres attribués", () => {
  it("constat (clé AUS) : un Schritt et un Auftrag ouverts, et la ligne dit « keine »", () => {
    karte(MZ);
    const html = r(h(V2MeinZwilling, { profile: ["statistiker"], daten: DATEN, gemeinsamQuelle: QUELLE }));
    expect(html).toContain("Heute keine eigenen Schritte oder Aufträge offen");
  });
  it("clé AN : « 2 eigene Schritte heute offen », la liste commune à part", () => {
    karte(AUDIT);
    const html = r(h(V2MeinZwilling, { profile: ["statistiker"], daten: DATEN, gemeinsamQuelle: QUELLE }));
    expect(html).toContain("2 eigene Schritte heute offen");
    expect(html).toContain("2 Punkte in der gemeinsamen Liste");
    expect(html).not.toContain("Heute keine eigenen Schritte");
  });
  it("clé AN, étapes et ordres pas lus : « Eigene Aufgaben noch nicht vollständig geprüft », jamais « keine »", () => {
    karte(AUDIT);
    const html = r(h(V2MeinZwilling, { profile: ["statistiker"], daten: null, gemeinsamQuelle: QUELLE }));
    expect(html).toContain("Eigene Aufgaben noch nicht vollständig geprüft");
    expect(html).not.toContain("Heute keine eigenen Schritte");
  });
  it("clé AN, tout lu et vide : « Heute keine eigenen Schritte oder Aufträge offen »", () => {
    karte(AUDIT);
    expect(r(h(V2MeinZwilling, { profile: ["statistiker"], daten: LEER, gemeinsamQuelle: QUELLE }))).toContain("Heute keine eigenen Schritte oder Aufträge offen");
  });
});

describe("E-4 · « Wo werde ich gebraucht? » jamais vers « Im Blick behalten »", () => {
  const m = mzModell({ profile: ["teamleiter"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14" });
  it("le teamleiter de la copie a des cas « Im Blick » ; constat : l'ancienne cible était v2.mz.blick", () => {
    expect(m.imBlick.length).toBeGreaterThan(0);
    expect(lies("src/modules/v2/ansicht/mz/V2MeinZwilling.jsx")).toContain('m.imBlick.length ? "v2.mz.blick"');   // AUS : inchangé
  });
  it("clé AN : sans tâche → la liste commune ; avec tâches → la première liste où le profil agit", () => {
    const ohne = mzModell({ profile: ["statistiker"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14" });
    const z0 = mzErster({ m: { ...ohne, imBlick: m.imBlick }, daten: LEER, heute: "2026-12-14", gemeinsam: 2 }, AN);
    expect(z0.eigene).toBe(0);
    expect(z0.ziel("Wo werde ich gebraucht?")).toBe("zwilling.gemeinsame-liste");
    const z1 = mzErster({ m, daten: DATEN, heute: "2026-12-14", gemeinsam: 2 }, AN);
    expect(z1.eigene).toBe(m.eigene + 2);
    expect(["v2.mz.aufgaben", "mein-zwilling.schritte", "mein-zwilling.auftraege"]).toContain(z1.ziel("Meine Aufgaben öffnen"));
    for (const a of ["Meine Aufgaben öffnen", "Wo werde ich gebraucht?"]) for (const z of [z0, z1]) expect(z.ziel(a)).not.toBe("v2.mz.blick");
    expect(z1.ziel("Erneut prüfen")).toBe(null);
  });
  it("clé AUS : rien (null)", () => { expect(mzErster({ m, daten: DATEN }, AUS)).toBe(null); });
});

describe("E-5 · « Bestätigung nachfassen » ouvre la réponse à relancer", () => {
  const ich = (an) => mzModell({ profile: ["einsatzleiter"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14" }, an);
  it("constat (clé AUS) : le cas « zu bestätigen » porte « Besetzung bestätigen »", () => {
    karte(MZ);
    const a = [...ich().prioritaer, ...ich().weitere].find((x) => x.zustand === "zu_bestaetigen");
    expect(a.verb).toBe("Besetzung bestätigen");
  });
  it("clé AN : « Bestätigung nachfassen », résultat « Antwort des Teams eingeholt », module des Bestätigungen (le cas suit)", () => {
    karte(AUDIT);
    const a = [...ich().prioritaer, ...ich().weitere].find((x) => x.zustand === "zu_bestaetigen");
    expect(a.verb).toBe(NACHFASSEN.verb);
    expect(a.ergebnis).toBe(NACHFASSEN.ergebnis);
    expect(modulZiel(a)).toMatchObject({ view: "unbest" });
    expect(VERB_MODUL[NACHFASSEN.verb]).toEqual(VERB_MODUL[NACHFASSEN.alt]);
    expect(r(h(V2MeinZwilling, { profile: ["einsatzleiter"] }))).toContain("Bestätigung nachfassen");
  });
  it("verbUndErgebnis : seule cette règle change", () => {
    expect(verbUndErgebnis({ verb: "Posten besetzen", ergebnis: "x" }, AN)).toEqual({ verb: "Posten besetzen", ergebnis: "x" });
    expect(verbUndErgebnis({ verb: NACHFASSEN.alt, ergebnis: "y" }, AUS)).toEqual({ verb: NACHFASSEN.alt, ergebnis: "y" });
  });
});

describe("E-8 · Vertretung non lue : un moyen de réessayer", () => {
  const Schirm = () => null;
  const lesen = () => Promise.resolve({ fehler: "nicht gelesen" });
  it("constat (clé AUS) : « Vertretung: nicht gelesen. » sans bouton", () => {
    karte(MZ);
    const html = r(h(mitV2Mz(Schirm, lesen), { start: { fehler: "x" } }));
    expect(html).toContain("Vertretung: nicht gelesen.");
    expect(html).not.toContain('data-geste="v2-mz-vertretung-erneut"');
  });
  it("clé AN : « Erneut prüfen » à côté (le relais relit sa source)", () => {
    karte(AUDIT);
    const html = r(h(mitV2Mz(Schirm, lesen), { start: { fehler: "x" } }));
    expect(html).toMatch(/Vertretung: nicht gelesen\.[\s\S]*data-geste="v2-mz-vertretung-erneut"/);
  });
  it("clé AN, sans source à relire (bancs, start seul) : pas de bouton qui ne ferait rien", () => {
    karte(AUDIT);
    expect(r(h(mitV2Mz(Schirm, null), { start: { fehler: "x" } }))).not.toContain('data-geste="v2-mz-vertretung-erneut"');
  });
});

describe("QUELLEN null-statt-0 (§10.4 « Zéro réel ») · sans source lue, jamais un 0", () => {
  const ohne = (k) => { _appStandLeeren(); karte(k); return r(h(V2MeinZwilling, { profile: [] })); };
  // fusion prod → essai (SELBST 19.12) : la prod (R2, QUELLEN ③, sans clé) dit déjà « nicht gelesen » quand la lecture manque —
  // le constat d'hier (« für kein Profil », un 0 isolé) n'existe plus, même clé AUS ; le banc le NOMME au lieu de le perdre.
  it("constat (clé AUS) : depuis la prod R2, « Noch kein Wochenplan geöffnet » et « nicht gelesen », plus de 0 ni de « für kein Profil »", () => {
    const html = ohne({ ...MZ, [V2_ECHTE_DATEN]: "an" });
    expect(html).toContain("Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen.");
    expect(html).not.toContain("für kein Profil");
    expect(html).not.toMatch(/Meine Aufgaben heute<span>0<\/span>/);
  });
  it("clé AUS, « aus » ou absente : le même rendu à l'octet", () => {
    expect(ohne({ ...MZ, [V2_ECHTE_DATEN]: "an", [V2_AUDIT_104]: "aus" })).toBe(ohne({ ...MZ, [V2_ECHTE_DATEN]: "an" }));
  });
  it("clé AN : « nicht gelesen », aucun 0, aucun « für kein Profil », aucun « Keine eigene Aufgabe offen »", () => {
    const html = ohne({ ...AUDIT, [V2_ECHTE_DATEN]: "an" });
    expect(html).toMatch(/Meine Aufgaben heute<span>nicht gelesen<\/span>/);
    expect(html).not.toMatch(/(^|[^\d.,:])0( Einsätze|<\/span>)/);
    expect(html).not.toContain("für kein Profil");
    expect(html).not.toContain("Keine eigene Aufgabe offen");
    expect(html).toContain("Noch nicht vollständig geprüft");
  });
  it("clé AN, source lue et rien à faire : le vrai 0 reste (« Keine eigene Aufgabe offen »)", () => {
    karte(AUDIT);
    const html = r(h(V2MeinZwilling, { profile: ["statistiker"] }));
    expect(html).toContain("Keine eigene Aufgabe offen");
    expect(html).toMatch(/Meine Aufgaben heute<span>0<\/span>/);
  });
  it("clé AN, source lue, profil inconnu : « Profil nicht gelesen », jamais « kein Profil »", () => {
    karte(AUDIT);
    const html = r(h(V2MeinZwilling, { profile: [] }));
    expect(html).toContain("Profil nicht gelesen");
    expect(html).not.toContain("für kein Profil");
  });
});

describe("gardes", () => {
  it("V2MeinZwilling.jsx, host.jsx, modell.js, modulWeg.js : lignes existantes complétées, aucune ajoutée", () => {
    for (const f of ["V2MeinZwilling.jsx", "host.jsx", "modell.js", "modulWeg.js"]) {
      const p = `src/modules/v2/ansicht/mz/${f}`;
      expect(lies(p).split("\n").length, f).toBe(amBasis(p).split("\n").length);
    }
  });
  it("audit104.js : pur, aucune paie ni stockage ; les fichiers du voisin apportés à l'octet (f66f78b5fa)", () => {
    expect(lies("src/modules/v2/ansicht/mz/audit104.js")).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|koordination\/logic|localStorage|sessionStorage|from "react"/i);
    for (const f of ["schalter.js", "erster.js", "zielPur.js"]) {
      const p = `src/modules/v2/audit104/${f}`;
      expect(lies(p) === execFileSync("git", ["show", `f66f78b5fa:${p}`], { cwd: WURZEL, encoding: "utf8" }) ? "" : `${f} diffère`).toBe("");
    }
  });
});
