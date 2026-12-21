// ============================================================
//  HF9 (16.11.2026, DIAG) — L'ÉCRAN « LEISTUNGSNACHWEISE » (LN-ZENTRALE) PREMIUM.
//  Propriétaire, 22:24 Berlin : « rends le format plus premium ».
//  Clé ui:ln_zentrale_premium, livrée AUS.
//   ① AUS (carte vide, absente, « ein », lecteur en échec) : le rendu de la
//      section et de LnZentrale est IDENTIQUE À L'OCTET à celui du gel.
//   ② AN : un attribut data-lnp sur la section et sur la racine LnZentrale ;
//      le paragraphe d'aide est replié derrière « Mehr » et rendu ENTIER à
//      l'ouverture ; les emojis des 4 menus deviennent les icônes de la maison ;
//      aucun texte ni ordre changé (hors le lien « Mehr » / « Weniger »).
//   ③ La CSS : chaque règle est sous [data-lnp] (sans l'attribut, rien ne
//      s'applique), en clair ET en sombre.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as P from "../../modules/ln/lnZentralePremium.js";
import LnZentrale from "../../modules/ln/components/LnZentrale.jsx";
import { LnSec } from "../../modules/ln/components/LnSec.jsx";

afterEach(() => _readFromFuerBank(null));
const KLEF = "ui:ln_zentrale_premium";
const ROOT = new URL("../../../", import.meta.url).pathname;
const BOX = { key: "b1", title: "Kusel Bf", von: "2026-11-16", bis: "2026-11-16", anzahlTage: 1, kunde: "InfraGo", anr: "A-9001", uhrzeit: "14:00-22:00", sakra: "Sakra X", needsLn: true, team: [] };
const zentrale = () => renderToStaticMarkup(createElement(LnZentrale, { boxen: [BOX], lnState: {} }));
const SUB = "Vier Menüs: was an die Mitarbeiter ausgegeben ist (vorbereitet in der App oder Papier), was zurückgekommen ist, die Bearbeitung (zu prüfen, angenommen, abgelehnt) und die Zuordnung zum Leistungszeitraum. Jede Zeile öffnet ihre Dateien und klappt alle Werkzeuge der Box auf.";
const sec = (props = {}) => renderToStaticMarkup(createElement(LnSec, { n: "⇄", t: "Leistungsnachweise · KW 47", anker: "ln.ausgabe-rueckgabe", rf: "rf-ln-ausgabe-rueckgabe", sub: SUB, ...props }, createElement("i", null, "kind")));
//  gel-rendu.json : rendu AU GEL 8b2c35a640 (LnZentrale du gel, et une copie exacte de Sec, LnManagementView.jsx:91-99), avant tout changement.
const GEL_SEC = `<section class="sec rf-ln-ausgabe-rueckgabe" data-anker="ln.ausgabe-rueckgabe"><div class="sec-h"><span class="sec-n"><span class="sec-ic" aria-hidden="true">`;

describe("HF9 ① la clé, livrée AUS", () => {
  it("le nom de la clé", () => expect(P.LN_ZENTRALE_PREMIUM).toBe(KLEF));
  it("AUS : carte vide, clé absente, « ein », lecteur en échec → pas d'attribut", () => {
    for (const k of [null, {}, { [KLEF]: "ein" }, { [KLEF]: "aus" }]) { _readFromFuerBank(k); expect(P.lnZentralePremiumAn()).toBe(false); expect(P.lnPremiumAttribute()).toEqual({}); }
    _readFromFuerBank({ [KLEF]: "an" }); expect(P.lnPremiumAttribute()).toEqual({ "data-lnp": "" });
  });
  it("AUS : LnZentrale rend exactement le gel (empreinte), et la section aussi", () => {
    _readFromFuerBank({});
    const z = zentrale();
    expect(z).not.toContain("data-lnp");
    expect(z).toContain("<b class=\"ln-card-t\">📤 Ausgabe an Mitarbeiter</b>");
    expect(z).toContain("<b class=\"ln-card-t\">📥 Eingang von Mitarbeitern</b>");
    const s = sec();
    expect(s.startsWith(GEL_SEC)).toBe(true);
    expect(s).toContain(`<div class="sec-sub">${SUB}</div>`);
    expect(s).not.toContain("Mehr");
  });
  it("AUS : le rendu du gel, octet pour octet (fichier témoin rendu au gel)", () => {
    _readFromFuerBank({});
    const t = JSON.parse(readFileSync(new URL("./gel-rendu.json", import.meta.url), "utf8"));
    expect(zentrale()).toBe(t.zentrale);
    expect(sec()).toBe(t.sec);
  });
});

describe("HF9 ② AN : attribut, aide repliée, icônes", () => {
  it("la section et la racine portent data-lnp", () => {
    _readFromFuerBank({ [KLEF]: "an" });
    expect(sec({ premium: true })).toMatch(/^<section class="sec rf-ln-ausgabe-rueckgabe" data-anker="ln.ausgabe-rueckgabe" data-lnp="">/);
    expect(zentrale()).toMatch(/^<div class="lnz rf-ln-eingang" data-anker="ln.zentrale" data-lnp="">/);
  });
  it("l'aide est repliée derrière « Mehr » (aria-expanded=false) ; le titre reste entier", () => {
    _readFromFuerBank({ [KLEF]: "an" });
    const s = sec({ premium: true });
    expect(s).not.toContain("sec-sub");
    expect(s).toContain('aria-expanded="false"');
    expect(s).toContain(">Mehr</button>");
    expect(s).toContain('<span class="sec-t">Leistungsnachweise · KW 47</span>');
  });
  it("ouverte, l'aide est rendue ENTIÈRE, au même endroit (sous le titre)", () => {
    _readFromFuerBank({ [KLEF]: "an" });
    const s = sec({ premium: true, _offen: true });
    expect(s).toContain(`<div class="sec-sub">${SUB}</div>`);
    expect(s.indexOf("sec-sub")).toBeGreaterThan(s.indexOf("sec-t"));
    expect(s).toContain(">Weniger</button>");
  });
  it("les emojis des 4 menus et de la ligne deviennent les icônes de la maison ; les textes restent, dans le même ordre", () => {
    _readFromFuerBank({ [KLEF]: "an" });
    const z = zentrale();
    for (const e of ["📤", "📥", "⚖", "🔗", "🛠", "🗓"]) expect(z, e).not.toContain(e);
    const ohneTags = (h) => h.replace(/<[^>]+>/g, "").replace(/[📤📥⚖🔗🛠🗓⏳✓✕]️?/gu, "").replace(/\s+/g, " ").trim();
    _readFromFuerBank({}); const aus = ohneTags(zentrale());
    _readFromFuerBank({ [KLEF]: "an" }); const an = ohneTags(zentrale());
    expect(an).toBe(aus);
    expect((z.match(/class="sec-ic"/g) || []).length).toBeGreaterThanOrEqual(6);
  });
});

describe("HF9 ③ la CSS : tout sous [data-lnp], clair et sombre", () => {
  const css = readFileSync(`${ROOT}src/modules/ln/lnZentralePremium.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const regeln = [...css.matchAll(/([^{}]+)\{[^{}]*\}/g)].map((m) => m[1].trim()).filter(Boolean);
  it("chaque sélecteur porte [data-lnp]", () => {
    const ohne = regeln.flatMap((r) => r.split(",")).map((s) => s.trim()).filter((s) => !s.includes("[data-lnp]"));
    expect(ohne).toEqual([]);
    expect(regeln.length).toBeGreaterThan(10);
  });
  it("un jeu de règles pour le sombre", () => {
    expect(regeln.some((r) => r.startsWith("[data-theme=dark]"))).toBe(true);
  });
  it("la feuille est chargée par LnZentrale", () => {
    expect(readFileSync(`${ROOT}src/modules/ln/components/LnZentrale.jsx`, "utf8")).toContain('import "../lnZentralePremium.css";');
  });
});
