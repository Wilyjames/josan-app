// ============================================================
//  JUMEAU LIVE 1218 · E3 — banc du journal « Seit deinem letzten Blick » (clé planspiel:seit_blick_1218, AUS par défaut).
//  Rendu statique (le dépôt n'a pas de DOM de test) ; un clic = l'appel de props.onClick. Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SeitBlick from "../SeitBlick.jsx";
import { seitBlickAn, SEIT_BLICK_SCHALTER } from "../schalter.js";
import { lesenFil } from "../../lesen/fil.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const VERBOTEN = JSON.parse(fs.readFileSync(path.join(HIER, "../../host/__tests__/fixtures/verboten-1215.json"), "utf8")).eintraege.filter((e) => !e.aufgehoben);
const AN = () => true;
afterEach(() => schalterLeserSetzen(null));

const ROH = [
  { id: "a1", ts: "2027-03-28T01:00:00Z", domaene: "plan", aktion: "schicht_zugewiesen", akteur: "Person Eins", rolle: "einsatzleiter", ref: { baustelle: "Nord" } },
  { id: "a2", ts: "2027-03-27T23:30:00Z", domaene: "antraege", aktion: "antrag_genehmigt", akteur: "Person Zwei", rolle: "teamleiter", ref: { typ: "krank", antragId: "x" }, grund: "Grippe" },
  { id: "a3", ts: "2027-03-27T22:00:00Z", domaene: "ketten", aktion: "eskalation", ref: { ketteId: "K1" } },
  { id: "a4", ts: "2027-03-27T21:00:00Z", domaene: "ketten", aktion: "eskalation", ref: { ketteId: "K1" } },
  { id: "a5", ts: "2027-03-27T20:00:00Z", domaene: "lohn", aktion: "abrechnung_erstellt", ref: { betrag: 999 } },
];
const fil = (profil = "einsatzleiter", extra = {}, selbst = null) => lesenFil({ verlauf: ROH, seit: "2027-03-27T23:00:00Z", ...extra }, { profil, selbst });

/** Parcourt l'arbre rendu par la fonction (composant sans état) : les boutons et leurs onClick. */
function knoepfe(el, out = []) {
  if (!el || typeof el !== "object") return out;
  if (Array.isArray(el)) { el.forEach((k) => knoepfe(k, out)); return out; }
  if (el.type === "button") out.push(el.props);
  knoepfe(el.props && el.props.children, out);
  return out;
}

describe("E3 · la clé", () => {
  it("AUS par défaut : absente, illisible, ≠ « an »", () => {
    expect(SEIT_BLICK_SCHALTER).toBe("planspiel:seit_blick_1218");
    expect(seitBlickAn()).toBe(false);
    schalterLeserSetzen(() => ({ [SEIT_BLICK_SCHALTER]: "ja" })); expect(seitBlickAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(seitBlickAn()).toBe(false);
    schalterLeserSetzen(() => ({ [SEIT_BLICK_SCHALTER]: "an" })); expect(seitBlickAn()).toBe(true);
  });
  it("AUS : rien n'est rendu, à l'octet (chaîne vide), même ouvert et avec des données", () => {
    expect(renderToStaticMarkup(h(SeitBlick, { fil: fil(), offen: true }))).toBe("");
    schalterLeserSetzen(() => ({ [SEIT_BLICK_SCHALTER]: "an" }));
    expect(renderToStaticMarkup(h(SeitBlick, { fil: fil(), offen: true }))).toContain('data-anker="planspiel-seit-blick"');
  });
});

describe("E3 · le journal", () => {
  it("fermé : le titre et le compte seulement", () => {
    const html = renderToStaticMarkup(h(SeitBlick, { fil: fil(), offen: false, an: AN }));
    expect(html).toContain("Seit deinem letzten Blick");
    expect(html).toContain("3 Ereignisse");
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("planspiel-seit-blick-liste");
  });
  it("ouvert : une ligne par événement, l'heure de Berlin, le bâtiment, « abwesend » sans motif, ×n, nachgereicht", () => {
    const html = renderToStaticMarkup(h(SeitBlick, { fil: fil(), offen: true, an: AN }));
    expect(html.split("<li ").length - 1).toBe(3);
    expect(html).toContain("28.03. 03:00");          // 01:00 UTC le 28.03.2027 = 03:00 à Berlin (heure d'été)
    expect(html).toContain("28.03. 00:30");
    expect(html).toContain("<b>Woche</b> · abwesend");
    expect(html).toContain("×2");
    expect(html).toContain("nachgereicht");
    expect(html).toContain("Nord");
    expect(html).not.toMatch(/Grippe|krank|Lohn|lohn|999|Person Zwei/);   // l'auteur d'une absence n'est jamais nommé
  });
  it("les bâtiments touchés : un bouton chacun, qui appelle onGebaeude", () => {
    const vu = [];
    const el = SeitBlick({ fil: fil(), offen: true, an: AN, onGebaeude: (g) => vu.push(g), onUmschalten: () => vu.push("auf") });
    const b = knoepfe(el);
    b.forEach((p) => p.onClick());
    expect(vu.sort()).toEqual(["auf", "woche", "zuege"]);
  });
  it("Verlauf non lu : « Verlauf nicht gelesen », jamais « 0 Ereignisse »", () => {
    for (const f of [null, lesenFil({}, { profil: "chefin" })]) {
      const html = renderToStaticMarkup(h(SeitBlick, { fil: f, offen: true, an: AN }));
      expect(html).toContain("Verlauf nicht gelesen");
      expect(html).toContain('data-nicht-gelesen="1"');
      expect(html).not.toMatch(/\b0 Ereignisse/);
    }
  });
  it("rien depuis le dernier regard : « 0 Ereignisse » (c'est une mesure) et la phrase", () => {
    const html = renderToStaticMarkup(h(SeitBlick, { fil: lesenFil({ verlauf: [] }, { profil: "chefin" }), offen: true, an: AN }));
    expect(html).toContain("0 Ereignisse");
    expect(html).toContain("Seitdem ist nichts passiert.");
  });
  it("lecture coupée : le compte le dit", () => {
    expect(renderToStaticMarkup(h(SeitBlick, { fil: fil("chefin", { abgeschnitten: true }), an: AN }))).toContain("nur die neuesten");
  });
  it("les noms (namenRegel) : le bureau, Leitung ou non, voit le nom ; un Mitarbeiter voit « Du » ; un autre profil, rien", () => {
    for (const p of ["chefin", "teamleiter", "einsatzleiter", "lohn"]) expect(renderToStaticMarkup(h(SeitBlick, { fil: fil(p), offen: true, an: AN })), p).toContain("Person Eins");
    const ma = renderToStaticMarkup(h(SeitBlick, { fil: fil("mitarbeiter", {}, "Person Eins"), offen: true, an: AN }));
    expect(ma).toContain("Nord · Du");
    expect(ma).not.toContain("Person");
    expect(renderToStaticMarkup(h(SeitBlick, { fil: fil("inconnu"), offen: true, an: AN }))).not.toContain("Person");
  });
  it("aucun motif interdit de la ville dans le rendu", () => {
    const html = renderToStaticMarkup(h(SeitBlick, { fil: fil("chefin"), offen: true, an: AN }));
    for (const v of VERBOTEN) expect(new RegExp(v.muster, "i").test(html), v.id).toBe(false);
  });
  it("écran : aucune liste déroulante, aucun px sauf 1px, « Std. » jamais « h »", () => {
    const html = renderToStaticMarkup(h(SeitBlick, { fil: fil("chefin"), offen: true, an: AN }));
    expect(html).not.toContain("<select");
    const src = fs.readFileSync(path.join(HIER, "../SeitBlick.jsx"), "utf8");
    expect((src.match(/(\d*\.?\d+)px/g) || []).filter((x) => x !== "1px")).toEqual([]);
  });
});

describe("FIL 1219 · les mots de l'écran", () => {
  it("le rôle en libellé (Einsatzleitung, Geschäftsführung), jamais l'identifiant ; l'action avec umlaut", () => {
    const f = lesenFil({ verlauf: [...ROH, { id: "b1", ts: "2027-03-28T02:00:00Z", domaene: "plan", aktion: "bestaetigt", akteur: "Person Drei", rolle: "chefin", ref: { baustelle: "Süd" } }], seit: "2027-03-27T23:00:00Z" }, { profil: "einsatzleiter" });
    const html = renderToStaticMarkup(h(SeitBlick, { fil: f, offen: true, an: AN }));
    expect(html).toContain("Einsatzleitung");
    expect(html).toContain("Geschäftsführung");
    expect(html).toContain("Bestätigt");
    expect(html).not.toMatch(/·\s*(einsatzleiter|chefin)\b/);
    expect(html).not.toContain("bestaetigt");
  });
});
