// ============================================================
//  V2-MZ · AUDIT 10.4 · E-7 — « Bett prüfen ouvre la nuitée concernée ; Material bereitstellen ouvre les unités requises ».
//  Le jour du cas voyage dans l'adresse (?v2tag=, mz/modulWeg.js + warum/kachelWeg.js), lu par mz/fallOrt.js ; les deux
//  modules montrent la nuit (unterkunft/components/FallNacht.jsx) et les unités (material/components/FallEinheiten.jsx).
//  Clé concept:v2_audit_10_4_1219 : AUS → l'adresse sans v2tag, rien n'est lu ni rendu. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_WARUM } from "../../warum/schalter.js";
import { V2_ECRAN_MZ } from "../schalter.js";
import { V2_AUDIT_104 } from "../../../audit104/schalter.js";
import { _kachelLeeren, kachelPfad } from "../../warum/kachelWeg.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "../modell.js";
import { modulWeg } from "../modulWeg.js";
import { fallOrt, tagText, TAG_PARAM } from "../fallOrt.js";
import FallNacht, { fallNachtBild } from "../../../../unterkunft/components/FallNacht.jsx";
import FallEinheiten, { fallEinheitenBild } from "../../../../material/components/FallEinheiten.jsx";
import { ohneReiterEmoji, reiterKomplementListe } from "../../../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "6d32d6b8d7";   // reprise/v2-mz-audit104-1218
const amBasis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
const karte = (k) => schalterLeserSetzen(() => k);
const alt = globalThis.window;
afterEach(() => { schalterLeserSetzen(null); _kachelLeeren(); if (alt === undefined) delete globalThis.window; else globalThis.window = alt; });
const AN = () => true, AUS = () => false;
const MIT = { [V2_ECRAN_MZ]: "an", [V2_WARUM]: "an" };
const AUDIT = { ...MIT, [V2_AUDIT_104]: "an" };

function fenster(start = "/mein_zwilling") {
  const hoerer = new Map(); const knopf = { getAttribute: () => null, focus() {} };
  const f = {
    location: { pathname: "", search: "" }, scrollY: 0,
    history: { state: null, pushState(_s, _t, url) { f._setze(url); }, replaceState(_s, _t, url) { f._setze(url); } },
    addEventListener(t, fn) { if (!hoerer.has(t)) hoerer.set(t, new Set()); hoerer.get(t).add(fn); },
    removeEventListener(t, fn) { if (hoerer.has(t)) hoerer.get(t).delete(fn); },
    dispatchEvent() { return true; }, PopStateEvent: class { constructor(type) { this.type = type; } },
    requestAnimationFrame: (fn) => fn(), scrollTo() {},
    document: { activeElement: knopf, querySelector: () => null, querySelectorAll: () => [] },
    _setze(url) { const [p, q = ""] = String(url).split("?"); f.location.pathname = p; f.location.search = q ? `?${q}` : ""; },
  };
  f._setze(start);
  return f;
}
const aufgabe = (verb) => {
  const m = mzModell({ profile: ["unterkunft", "material", "einsatzleiter"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14" });
  return [...m.prioritaer, ...m.weitere].find((a) => a.verb === verb) || [...m.prioritaer, ...m.weitere].find((a) => a.fallLink && a.datum);
};

describe("① le jour du cas voyage dans l'adresse", () => {
  it("constat (clé AUS) : le module reçoit le cas, pas le jour", () => {
    karte(MIT);
    const a = aufgabe("Bett prüfen");
    const f = fenster();
    expect(modulWeg(a, f)).toBe(true);
    expect(f.location.search).toMatch(/^\?v2fall=/);
    expect(f.location.search).not.toContain(TAG_PARAM);
  });
  it("clé AN : ?v2fall=… &v2tag=<jour ISO du cas>, gardé par le chemin du module", () => {
    karte(AUDIT);
    const a = aufgabe("Bett prüfen");
    expect(a.datum).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const f = fenster();
    expect(modulWeg(a, f)).toBe(true);
    expect(new URLSearchParams(f.location.search).get(TAG_PARAM)).toBe(a.datum);
    expect(fallOrt(f.location.search, AN)).toMatchObject({ id: a.verdiktId, baustelle: a.baustelle, tag: a.datum });
  });
  it("kachelPfad : v2tag seulement avec un cas", () => {
    expect(kachelPfad({ view: "material", montag: "2026-12-14" }, "?v2fall=v2fall%3A1%7Cx&v2tag=2026-12-14&autre=1")).toBe("/material/kw51-2026?v2fall=v2fall%3A1%7Cx&v2tag=2026-12-14");
    expect(kachelPfad({ view: "material", montag: "2026-12-14" }, "?v2tag=2026-12-14")).toBe("/material/kw51-2026");
  });
  it("fallOrt : AUS → null ; jour invalide → null ; sans Baustelle → null", () => {
    const s = "?v2fall=" + encodeURIComponent("v2fall:1|v2-x|h|zu_bestaetigen||B|Mo 14.12.") + "&v2tag=2026-12-14";
    expect(fallOrt(s, AUS)).toBe(null);
    expect(fallOrt(s, AN)).toEqual({ id: "v2-x", baustelle: "B", schicht: "Mo 14.12.", tag: "2026-12-14" });
    expect(fallOrt(s.replace("2026-12-14", "14.12."), AN).tag).toBe(null);
    expect(fallOrt("?v2fall=" + encodeURIComponent("v2fall:1|v2-x|h|z|||"), AN)).toBe(null);
    expect(tagText("2026-12-14")).toBe("Mo 14.12.");
  });
});

const HAEUSER = [
  { id: "H-B", name: "Haus B", baustelle: "B", plaetze: 3, belegungen: [{ maId: "e1", von: "2026-12-13", bis: "2026-12-15" }, { maId: "e2", von: "2026-12-14", bis: "2026-12-14" }, { maId: "e3", von: "2026-12-16", bis: "2026-12-18" }] },
  { id: "H-C", name: "Haus C", baustelle: "C", plaetze: 2, belegungen: [{ maId: "e4", von: "2026-12-14", bis: "2026-12-14" }] },
];
const ORT = { id: "v2-x", baustelle: "B", schicht: "Mo 14.12., 22–6 Uhr", tag: "2026-12-14" };

describe("② Unterkunft · « Bett prüfen » ouvre la nuit du cas", () => {
  it("la maison de la Baustelle, les lits occupés CE jour-là (règle du module), pas les autres maisons", () => {
    expect(fallNachtBild(HAEUSER, ORT)).toEqual({ text: "Baustelle B · Belegung am Mo 14.12.", haeuser: [{ id: "H-B", name: "Haus B", plaetze: 3, belegt: 2 }] });
  });
  it("non lu → « Unterkünfte nicht gelesen » ; aucune maison → dit ; jour absent → « Belegung nicht gemessen »", () => {
    expect(fallNachtBild(null, ORT).text).toBe("Baustelle B · Mo 14.12.: Unterkünfte nicht gelesen");
    expect(fallNachtBild([], ORT).text).toBe("Baustelle B · Mo 14.12.: keine Unterkunft für diese Baustelle eingetragen");
    expect(fallNachtBild(HAEUSER, { ...ORT, tag: null }).haeuser[0].belegt).toBe(null);
  });
  it("rendu : clé AUS ou aucun cas → rien ; clé AN avec cas → le bandeau et « Haus öffnen »", () => {
    globalThis.window = { location: { search: "?v2fall=" + encodeURIComponent("v2fall:1|v2-x|h|zu_bestaetigen|Betten|B|Mo 14.12.") + "&v2tag=2026-12-14" } };
    karte(MIT);
    expect(r(h(FallNacht, { unterkuenfte: HAEUSER, oeffneHaus: () => {} }))).toBe("");
    karte(AUDIT);
    const html = r(h(FallNacht, { unterkuenfte: HAEUSER, oeffneHaus: () => {} }));
    expect(html).toContain("Aus Mein Zwilling · Bett prüfen");
    expect(html).toContain("Haus B · 2 Personen · 3 Plätze");
    expect(html).toContain('data-geste="uk-fall-haus"');
    expect(html).not.toContain("Haus C");
    globalThis.window = { location: { search: "" } };
    expect(r(h(FallNacht, { unterkuenfte: HAEUSER }))).toBe("");
  });
});

const VERLAUF = [
  { wi: 0, bi: 1, mi: 0, baustelle: "B", dateIso: "2026-12-14", name: "Leitbake", menge: "12", status: "im Lager" },
  { wi: 0, bi: 1, mi: 1, baustelle: "B", dateIso: "2026-12-15", name: "Absperrschranke", menge: "4", status: "im Lager" },
  { wi: 0, bi: 2, mi: 0, baustelle: "C", dateIso: "2026-12-14", name: "Warnleuchte", menge: "6", status: "draußen" },
];
describe("③ Material · « Material bereitstellen » ouvre les unités du cas", () => {
  it("les positions de la Baustelle CE jour-là, pas les autres", () => {
    const b = fallEinheitenBild(VERLAUF, ORT);
    expect(b.text).toBe("Baustelle B · Mo 14.12.: 1 Position");
    expect(b.positionen.map((p) => [p.name, p.menge, p.status])).toEqual([["Leitbake", "12", "im Lager"]]);
  });
  it("non lu → « Materialplanung nicht gelesen » ; rien → « kein Material geplant »", () => {
    expect(fallEinheitenBild(null, ORT).text).toBe("Baustelle B · Mo 14.12.: Materialplanung nicht gelesen");
    expect(fallEinheitenBild([], ORT).text).toBe("Baustelle B · Mo 14.12.: kein Material geplant");
  });
  it("rendu : clé AUS → rien ; clé AN, semaines non lues → dit, et « Wochenplanung öffnen »", () => {
    globalThis.window = { location: { search: "?v2fall=" + encodeURIComponent("v2fall:1|v2-x|h|zu_bestaetigen|Material|B|Mo 14.12.") + "&v2tag=2026-12-14" } };
    karte(MIT);
    expect(r(h(FallEinheiten, { weeks: null, zuSeg: () => {} }))).toBe("");
    karte(AUDIT);
    const html = r(h(FallEinheiten, { weeks: null, zuSeg: () => {} }));
    expect(html).toContain("Aus Mein Zwilling · Material bereitstellen");
    expect(html).toContain("Materialplanung nicht gelesen");
    expect(html).toContain('data-geste="mat-fall-woche"');
  });
});

describe("④ gardes", () => {
  it("hôtes : lignes existantes complétées, aucune ajoutée ; retirer le complément rend la base", () => {
    const H = [
      ["src/modules/unterkunft/components/UnterkunftBereich.jsx", [[' import FallNacht from "./FallNacht.jsx"; /* audit 10.4 E-7 : concept:v2_audit_10_4_1219 (AUS : rien) */', ""], ['<FallNacht unterkuenfte={unterkuenfte} geladen={alleGeladen} oeffneHaus={oeffneHaus} />', ""],
        // A6 (02bcb80df83, 23.12) : l'onglet ouvert reste visible
        [' import { useReiterSichtbar } from "../../../lib/reiterSichtbar.js";', ""], [', reiterRef = useReiterSichtbar(seg);   // A6 23.12 : der offene Reiter bleibt im Bild', ";"], ['<div ref={reiterRef} className="seg2 wide no-print" data-reiter="uk"', '<div className="seg2 wide no-print" data-reiter="uk"'],
        [" && !lf /* S2 24.12 : gefallen ist nicht leer, sonst räumt das Abgleichen echte Glocken weg */", ""],   // S2 24.12 (a72a8b86282) : non lu n'est pas vide, aucune cloche ne part
        ["nAdr={baustellenAdr} planEintraege={planEintraege} weeks={weeks}", "nAdr={baustellenAdr} planEintraege={planEintraege}"],   // S2 24.12 (f61482b226f) : sans plan lu, pas de « Bedarf je Baustelle (0) »
        [" mitarbeiter={baustellenPersonal(mitarbeiter || [])}\n", "\n"]]],   // 1b1b965ac24 : la personne du Lohnabzug (Kaution) se choisit dans la liste
      ["src/modules/material/components/MaterialModulKopf.jsx", [[' import FallEinheiten from "./FallEinheiten.jsx";   // audit 10.4 E-7 : concept:v2_audit_10_4_1219 (AUS : rien)', ""], ['<FallEinheiten weeks={weeks} mat={mat} zuSeg={setSeg} />', ""], ["zuSeg={setSeg} seg={seg} />", "zuSeg={setSeg} />"] /* ressourcen:platz_1223 : le panneau sait quel Bereich est ouvert */]],
    ];
    for (const [p, weg] of H) {
      const neu = ohneReiterEmoji(lies(p), p), b = amBasis(p);   // css:v2_reiter_ohne_emoji_1222 : ses compléments nommés d'abord retirés
      expect(neu.split("\n").length, p).toBe(b.split("\n").length);
      expect(weg.reduce((s, [x, y]) => s.replace(x, y), neu) === b ? "" : `${p} diffère au-delà du complément`).toBe("");
    }
    for (const p of ["src/modules/v2/ansicht/mz/modulWeg.js", "src/modules/v2/ansicht/warum/kachelWeg.js"]) expect(lies(p).split("\n").length, p).toBe(amBasis(p).split("\n").length);
  });
  it("fallOrt.js : pur, aucune paie, aucun module importé ; les bandeaux n'écrivent rien", () => {
    const s = lies("src/modules/v2/ansicht/mz/fallOrt.js");
    expect(s).not.toMatch(/supabase|lohn|woche\.js|localStorage|sessionStorage|modules\/(unterkunft|material)/i);
    for (const p of ["src/modules/unterkunft/components/FallNacht.jsx", "src/modules/material/components/FallEinheiten.jsx"]) {
      const t = lies(p);
      expect(t, p).not.toMatch(/repository|mutate|insert|update\(|upsert|localStorage|<select|\d(\.\d+)?px\b/);
    }
  });
});
