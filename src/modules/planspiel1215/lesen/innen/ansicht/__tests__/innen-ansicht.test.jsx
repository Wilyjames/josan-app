// PLANSPIEL-2 · 18.12.2026 — banc de la vue d'un intérieur (LOT 9) : InnenAnsicht.jsx rend n'importe quel retour du contrat.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import InnenAnsicht, { ZEILEN_MAX, ART_TEXT, WERT_TEXT, label, umlautText, schrittText, zielDomaene, ZIEL_DOMAENE, trifft, INNEN_ANSICHT_SCHALTER, wertText, kwText, datumText, zielName, KARTEN_MAX, OFFEN_MAX } from "../InnenAnsicht.jsx";
import { innenCss, JETONS } from "../stil.js";
import { regelUi, regelPaie } from "../../../../__tests__/planspiel-1215-garde/_regeln.js";
import { DOMAENEN, PFADE } from "./_daten.js";
import { DEMO, DEMO_PFADE } from "./_demo.js";

const html = (innen, p = {}) => renderToStaticMarkup(h(InnenAnsicht, { innen, ...p }));

/** Développe l'arbre (composants purs, sans hook) pour toucher les onClick sans DOM. */
function entfalten(el, out = []) {
  if (Array.isArray(el)) { for (const x of el) entfalten(x, out); return out; }
  if (!el || typeof el !== "object") return out;
  if (typeof el.type === "function") return entfalten(el.type(el.props), out);
  out.push(el);
  entfalten(el.props && el.props.children, out);
  for (const k of ["kinder", "leer"]) if (el.props && el.props[k]) entfalten(el.props[k], out);
  return out;
}

describe("standZusatz (tampons de source sous la ligne Stand)", () => {
  const I = { titel: "T", stand: { heute: "2026-12-18", kw: "2026-W51" }, objekte: [] };
  it("absent, null ou false : rendu identique à l'octet", () => {
    const ohne = html(I);
    expect(renderToStaticMarkup(h(InnenAnsicht, { innen: I, standZusatz: null }))).toBe(ohne);
    expect(renderToStaticMarkup(h(InnenAnsicht, { innen: I, standZusatz: false }))).toBe(ohne);
  });
  it("présent : juste après <p class=\"pi-stand\">, avant les chiffres", () => {
    const s = renderToStaticMarkup(h(InnenAnsicht, { innen: I, standZusatz: h("span", { className: "q-stempel" }, "Quelle") }));
    const i = s.indexOf('class="pi-stand"'), j = s.indexOf('class="q-stempel"'), k = s.indexOf('class="pi-zahlen"');
    expect(i).toBeGreaterThan(0);
    expect(j).toBeGreaterThan(i);
    expect(k).toBeGreaterThan(j);
    expect(s.slice(s.indexOf("</p>", i), j)).toBe("</p><span ");
  });
});

describe("Vue d'un intérieur", () => {
  it("clé AUS nommée ; jetons isolés dans stil.js", () => {
    expect(INNEN_ANSICHT_SCHALTER).toBe("planspiel:innen_ansicht_1218");
    expect(Object.keys(JETONS)).toEqual(expect.arrayContaining(["schrift", "hell", "dunkel"]));
    expect(innenCss()).toContain(".pi-innen[data-thema=dunkel]");
  });
  for (const d of Object.keys(DOMAENEN)) {
    it(`${d} : titre, fil d'Ariane, KW, objets, Abläufe, Signale, Gesten, nicht gelesen`, () => {
      const r = DOMAENEN[d]();
      const s = html(r, { pfad: PFADE[d], onZiel: () => {}, onZurueck: () => {} });
      expect(s).toContain(`>${r.titel}`);
      expect(s).toContain("KW 51 · 2026");
      expect(s).toContain("gelesen am 18.12.2026");
      expect(s).toContain("Zurück");
      for (const p of PFADE[d]) expect(s).toContain(p.titel);
      for (const o of r.objekte.slice(0, 5)) expect(s).toContain(o.titel.replace(/&/g, "&amp;"));
      for (const a of r.ablaeufe.slice(0, 3)) expect(s).toContain(a.ablaufId ? (a.name || a.ablaufId).replace(/&/g, "&amp;") : "");
      for (const g of r.gesten.slice(0, ZEILEN_MAX)) if (typeof g.link === "string" && g.link.startsWith("/")) expect(s).toContain(`href="${g.link.replace(/&/g, "&amp;")}"`);
      expect(s).not.toMatch(/href="(?!\/)/);
      for (const n of r.nichtGelesen) expect(s).toContain(n.text.replace(/&/g, "&amp;"));
      expect(s).not.toMatch(/<select|<form|method=|undefined|NaN|\[object/);
    });
  }
  for (const d of Object.keys(DEMO)) {
    it(`démo ${d} : la vue dessine l'intérieur sans trou ni fuite`, () => {
      const r = DEMO[d]();
      expect(r.verweigert, d).toBeFalsy();
      const s = html(r, { pfad: DEMO_PFADE[d], onZiel: () => {}, onZurueck: () => {} });
      expect(s).toContain("KW 51 · 2026");
      expect(s).not.toMatch(/<select|<form|undefined|NaN|\[object|Infinity/);
      for (const v of ["4444.44", "4.444,44", "33,33", "222,22", "Krankheit", "Familienfeier", "Auto kaputt", "Schnitt Hand", "fs_anna.pdf", "Geheim GmbH"]) expect(s, `${d} : ${v}`).not.toContain(v);
    });
  }
  it("libellés : chaque sorte et chaque champ des 15 domaines a son libellé allemand (majuscule) ; aucun avertissement React", () => {
    const fehlt = [], fehler = vi.spyOn(console, "error").mockImplementation(() => {});
    for (const [d, f] of Object.entries({ ...DOMAENEN, ...DEMO })) {
      const r = f();
      for (const o of Array.isArray(r.objekte) ? r.objekte : []) {
        if (o.art && !ART_TEXT[o.art]) fehlt.push(`${d} art ${o.art}`);
        for (const k of Object.keys(o.werte || {})) if (!WERT_TEXT[k]) fehlt.push(`${d} wert ${k}`);
      }
      html(r, { pfad: (PFADE[d] || DEMO_PFADE[d]), onZiel: () => {}, onZurueck: () => {} });
    }
    expect(fehlt).toEqual([]);
    for (const t of [...Object.values(ART_TEXT), ...Object.values(WERT_TEXT)]) expect(t[0], t).toBe(t[0].toUpperCase());
    expect(fehler.mock.calls.map((c) => String(c[0]).slice(0, 160) + " " + String(c[1] || "").slice(0, 80) + " " + String(c[2] || "").slice(0, 80))).toEqual([]);
    fehler.mockRestore();
    expect(label(WERT_TEXT, "offenInKw")).toBe("Offen in der KW");
    expect(label({}, "neueSache")).toBe("Neue sache");
  });
  it("vu par un Mitarbeiter : « Du », aucun autre nom (captures fuhrpark-ma, profil-ma)", () => {
    for (const s of [html(DOMAENEN["fuhrpark-ma"](), { pfad: PFADE["fuhrpark-ma"] }), html(DEMO["profil-ma"](), { pfad: DEMO_PFADE["profil-ma"] })]) {
      expect(s).not.toMatch(/Anna Muster|Bert Beispiel|Erika|Max Probe|Ola Test/);
    }
    expect(html(DOMAENEN["fuhrpark-ma"]())).toContain(">Du");
  });
  it("noms : seulement par innen.namen ; un Mitarbeiter ne voit que « Du »", () => {
    const buero = html(DOMAENEN.fuhrpark());
    expect(buero).toContain("Erika Muster");
    const ma = html(DOMAENEN.fuhrpark({ profil: "mitarbeiter", selbst: "ma-3", rechte: ["fzliste"] }));
    expect(ma).not.toMatch(/Erika|Max Probe|Ola/);
    expect(ma).toContain(">Du");
    const ohne = DOMAENEN.fuhrpark(); delete ohne.namen;
    expect(html(ohne)).not.toMatch(/Erika|Max Probe|Ola/);
    expect(zielName(ohne, "mitarbeiter:ma-1")).toBe("Mitarbeiter");
  });
  it("un lien ouvre l'intérieur suivant : onZiel(ziel) ; le fil d'Ariane aussi", () => {
    const onZiel = vi.fn(), onZurueck = vi.fn();
    const r = DOMAENEN.fuhrpark();
    const baum = entfalten(InnenAnsicht({ innen: r, pfad: PFADE.fuhrpark, onZiel, onZurueck }));
    const links = baum.filter((e) => e.type === "button" && e.props.className === "pi-link");
    expect(links.length).toBeGreaterThan(0);
    for (const b of links) b.props.onClick();
    const ziele = onZiel.mock.calls.map((c) => c[0]);
    expect(ziele).toContain("fahrzeug:fz-1");
    expect(ziele.some((z) => z.startsWith("mitarbeiter:"))).toBe(true);
    onZiel.mockClear();
    const krumel = baum.filter((e) => e.type === "button" && e.props.className === "pi-krumel" && e.props.onClick);
    krumel[0].props.onClick();
    expect(onZiel).toHaveBeenCalledWith("stadt");
    baum.find((e) => e.type === "button" && e.props.className === "pi-knopf").props.onClick();
    expect(onZurueck).toHaveBeenCalledTimes(1);
    expect(baum.filter((e) => e.props && e.props.className === "pi-krumel" && e.props["aria-current"]).length).toBe(1);
  });
  it("un objet qui a son intérieur (Zwilling) ouvre « innen:<domaine> »", () => {
    const onZiel = vi.fn();
    const r = DOMAENEN.zwilling();
    const o = r.objekte.find((x) => typeof x.innen === "string");
    expect(o, "une maison du Zwilling pointe vers un intérieur").toBeTruthy();
    const baum = entfalten(InnenAnsicht({ innen: r, onZiel }));
    for (const b of baum.filter((e) => e.type === "button" && e.props.className === "pi-link")) b.props.onClick();
    expect(onZiel).toHaveBeenCalledWith(`innen:${o.innen}`);
  });
  it("Zurück toujours là : onZurueck, sinon l'étape précédente du fil, sinon inerte", () => {
    const onZiel = vi.fn();
    const baum = entfalten(InnenAnsicht({ innen: DOMAENEN.signale(), pfad: PFADE.signale, onZiel }));
    const z = baum.find((e) => e.type === "button" && e.props.className === "pi-knopf");
    z.props.onClick();
    expect(onZiel).toHaveBeenCalledWith(PFADE.signale[PFADE.signale.length - 2].ziel);
    const s = html(DOMAENEN.signale());
    expect(s).toContain("Zurück");
    expect(s).toMatch(/disabled="" aria-disabled="true"/);
  });
  it("filter / anker (table zuordnung) : éléments marqués et en tête, section dépliée avec id ; aktionen dans la barre", () => {
    const r = DOMAENEN.fuhrpark();
    const s = html(r, { filter: { art: "versicherung" }, anker: "objekte", aktionen: h("button", { type: "button" }, "Einstellen") });
    expect(s).toContain('id="pi-objekte"');
    expect((s.match(/data-treffer=""/g) || []).length).toBe(r.objekte.filter((o) => o.art === "versicherung").length);
    expect(s).toContain("Auswahl: 2 Treffer hervorgehoben");
    expect(s.indexOf("Versicherung</summary>") === -1 ? s.indexOf(">Versicherung<") : s.indexOf("Versicherung</summary>")).toBeLessThan(s.indexOf(">Fahrzeug<"));
    expect(s).toMatch(/class="pi-aktionen"><button type="button">Einstellen<\/button><\/span><span class="pi-kw"/);
    const a = html(r, { filter: { element: "abl.fuhrpark_ablauf_schaden" }, anker: "ablaeufe" });
    expect(a).toContain('id="pi-ablaeufe"');
    expect(a).toContain("pi-treffer-block");
    const sig = html(DOMAENEN.signale(), { filter: { code: "kraftstoff_anfrage" }, anker: "signale" });
    expect(sig).toContain('id="pi-signale"');
    expect(html(r, { filter: { art: "gibtsnicht" } })).toContain("Keine Auswahl gefunden");
    expect(trifft({ element: "anschl.1" }, "objekt", { id: "element:anschl.1" })).toBe(true);
    expect(trifft({}, "objekt", { id: "x" })).toBe(false);
    expect(html(r, { anker: "quatsch" })).not.toContain('id="pi-');
  });
  it("liens : seuls ceux qui ouvrent un intérieur sont cliquables (table sorte → domaine)", () => {
    expect(zielDomaene("fahrzeug:fz-1")).toBe("fuhrpark");
    expect(zielDomaene("innen:material")).toBe("material");
    expect(zielDomaene("innen:quatsch")).toBe(null);
    expect(zielDomaene("protokoll:p1")).toBe(null);
    expect(ZIEL_DOMAENE.baustelle).toBe("baustelle");
    const s = html({ titel: "T", stand: {}, objekte: [{ id: "a:1", art: "artikel", titel: "A" }], links: [{ von: "a:1", nach: "protokoll:p1", art: "x" }, { von: "a:1", nach: "baustelle:b1", art: "y" }] }, { onZiel: () => {} });
    expect(s).toMatch(/<span class="pi-link" aria-disabled="true" title="Kein eigenes Inneres">/);
    expect(s).toMatch(/<button type="button" class="pi-link"[^>]*title="Baustelle öffnen"/);
  });
  it("umlauts du catalogue à l'affichage (liste de mots sûrs), libellés du Wochenplan", () => {
    expect(umlautText("Ersatz fuer Anna")).toBe("Ersatz für Anna");
    expect(schrittText("ersatz_schichten_suchen (Kern)")).toBe("Ersatz für die Schichten suchen (Kern)");
    expect(schrittText("ersatz_nachweis_pruefen (einsatzleiter)")).toBe("Nachweise des Ersatzes prüfen (Einsatzleiter)");
    expect(schrittText("unbekannt_schritt_fuer_tuev")).toBe("Unbekannt schritt für tuev");
    expect(schrittText("Ersatz fuer Anna")).toBe("Ersatz für Anna");
    expect(html({ titel: "T", stand: {}, objekte: [], ablaeufe: [{ name: "Ersatz fuer betroffene Schichten", laufend: 1, schritte: [{ nr: 1, titel: "ersatz_schichten_suchen (Kern)" }] }] })).not.toMatch(/ersatz_schichten_suchen|fuer/);
    expect(umlautText("Rueckgabe pruefen, faellig, Aenderung, Groesse")).toBe("Rückgabe prüfen, fällig, Änderung, Größe");
    expect(umlautText("Feuer, neue Quelle, aktuell, Dauer")).toBe("Feuer, neue Quelle, aktuell, Dauer");
    for (const k of ["kasten", "schicht", "sperre", "woche"]) expect(ART_TEXT[k]).toBeTruthy();
    for (const k of ["tage", "spur", "luecken", "personen", "gesperrt", "tag", "uhrzeit", "schichten", "besetzt"]) expect(WERT_TEXT[k]).toBeTruthy();
    expect(WERT_TEXT.luecken).toBe("Lücken");
  });
  it("nuit : hérite des variables de la porte (repli recopié), police var(--jf)", () => {
    const css = innenCss();
    expect(css).toContain("var(--ps-nacht,#08121B)");
    expect(css).toContain("var(--akzent-tx,#9FEAFF)");
    expect(css).toContain("var(--pl-glas-dicht,rgba(7,16,24,.9))");
    expect(css).toMatch(/font-family:var\(--jf\);/);   // pile commune seule (design.schrift-einheitlich), sans repli recopié
  });
  it("listes longues : au plus ZEILEN_MAX lignes, puis « Alle n zeigen » → onAlle ; clés stables sans gesteId (0 avertissement)", () => {
    const fehler = vi.spyOn(console, "error").mockImplementation(() => {});
    const r = DEMO.profil();
    expect(r.gesten.length).toBeGreaterThan(ZEILEN_MAX);
    const s = html(r, { onAlle: () => {} });
    const gestenTeil = s.slice(s.indexOf('Gesten<span class="pi-anz">'));
    expect((gestenTeil.match(/<li /g) || []).length).toBe(ZEILEN_MAX);
    expect(gestenTeil).toContain(`Alle ${r.gesten.length.toLocaleString("de-DE")} zeigen`);
    const vollS = html(r, { alle: ["gesten"] }), voll = vollS.slice(vollS.indexOf('Gesten<span class="pi-anz">'));
    expect((voll.match(/<li /g) || []).length).toBeGreaterThan(ZEILEN_MAX);
    const onAlle = vi.fn();
    const baum = entfalten(InnenAnsicht({ innen: r, onAlle }));
    baum.find((e) => e.type === "button" && /pi-mehr/.test(e.props.className || "")).props.onClick();
    expect(onAlle).toHaveBeenCalledWith("gesten");
    html({ titel: "T", stand: {}, objekte: [], gesten: [{ titel: "a" }, { titel: "b" }], ablaeufe: [{ name: "x", laufend: 1, schritte: [{ titel: "s" }, { titel: "t" }] }], signale: [{ titel: "y", anzahl: 1 }, { titel: "z", anzahl: 2 }] });
    html(DEMO.profil());
    expect(fehler).not.toHaveBeenCalled();
    fehler.mockRestore();
    expect(html(r)).toContain(`+${(r.gesten.length - ZEILEN_MAX).toLocaleString("de-DE")} weitere`);
  });
  it("sans droit : « Kein Recht », aucun contenu ; sans onZiel : liens inertes", () => {
    const s = html({ domaene: "fuhrpark", verweigert: true }, { pfad: PFADE.fuhrpark });
    expect(s).toContain("Kein Recht auf dieses Innere.");
    expect(s).not.toContain("Objekte");
    expect(html(DOMAENEN.fuhrpark())).toContain('aria-disabled="true"');
    expect(html(null)).toContain("Kein Recht");
  });
  it("valeurs : « nicht gemessen », « nicht gelesen », €, km, Std., dates allemandes", () => {
    expect(wertText("betrag", null)).toBe("nicht gemessen");
    expect(wertText("betrag", "nicht gelesen")).toBe("nicht gelesen");
    expect(wertText("beitrag", 1234.5)).toBe("1.234,50 €");
    expect(wertText("km", 120)).toBe("120");
    expect(wertText("stunden", 7.5)).toBe("7,5 Std.");
    expect(wertText("fahrten", { anzahl: 3, km: 120, betrag: 36 })).toBe("Anzahl 3 · Kilometer 120 · Betrag 36,00 €");
    expect(datumText("2026-12-05")).toBe("05.12.2026");
    expect(kwText("2026-W51")).toBe("KW 51 · 2026");
    expect(kwText("nicht gelesen")).toBe("nicht gelesen");
  });
  it("cartes jusqu'à KARTEN_MAX objets d'une sorte, liste au-delà", () => {
    const viele = { titel: "Test", stand: { heute: "2026-12-18", kw: "2026-W51" }, links: [], ablaeufe: [], signale: [], gesten: [], nichtGelesen: [],
      objekte: Array.from({ length: KARTEN_MAX + 1 }, (_, i) => ({ id: `artikel:${i}`, art: "artikel", titel: `A${i}`, zustand: "vorhanden", werte: {} })) };
    const s = html(viele);
    expect(s).toContain('class="pi-liste"');
    expect(s).not.toContain('class="pi-karte"');
    viele.objekte.pop();
    expect(html(viele)).toContain('class="pi-karte"');
  });
  it("grand intérieur : seule la première sorte dépliée", () => {
    const r = DOMAENEN.zwilling();
    expect(r.objekte.length).toBeGreaterThan(OFFEN_MAX);
    const baum = entfalten(InnenAnsicht({ innen: r }));
    const offen = baum.filter((e) => e.type === "details" && e.props.open);
    // Objekte + la première sorte (+ Abläufe/Signale s'ils courent)
    const sorten = new Set(r.objekte.map((o) => o.art)).size;
    expect(baum.filter((e) => e.type === "details").length).toBeGreaterThanOrEqual(sorten + 1);
    expect(offen.length).toBeLessThanOrEqual(4);
  });
  it("tolère les sorties de PLANSPIEL-3 : objekte objet, chaînes « nicht gelesen », objets sans art ni titel", () => {
    const baustelle = { domaene: "baustelle", titel: "Baustelle Wörth", stand: { heute: "2026-12-18", kw: "2026-W51" },
      objekte: { adresse: "geheim", schichten: [] }, links: [], ablaeufe: "nicht gelesen", signale: "nicht gelesen", gesten: [], nichtGelesen: [] };
    const s = html(baustelle, { vorObjekten: h("div", { className: "frise" }, "Frise") });
    expect(s).toContain("Frise");
    expect(s).not.toContain(">Objekte<");
    expect(s).not.toContain("geheim");
    expect(s).toContain("nicht gelesen");
    expect(s).not.toMatch(/undefined|NaN|\[object/);
    const ma = { domaene: "mitarbeiter", titel: "Mitarbeiter", stand: {}, objekte: [{ id: "mitarbeiter:ma-1", anzeige: "Du", schichten: [] }],
      ablaeufe: "nicht gelesen", signale: "nicht gelesen" };
    const objektRender = vi.fn((o) => h("div", { className: "ma-karte" }, `Karte ${o.anzeige}`));
    const s2 = html(ma, { objektRender });
    expect(objektRender).toHaveBeenCalledTimes(1);
    expect(s2).toContain("Karte Du");
    expect(html(ma)).toContain(">Du<");
  });
  it("état = icône + mot + couleur ; palette nuit de la porte (prop nacht)", () => {
    const s = html(DOMAENEN.fuhrpark(), { nacht: true });
    expect(s).toMatch(/<section[^>]*data-nacht=""/);
    expect(s).toMatch(/data-ton="gefahr"><span aria-hidden="true">! <\/span>abgelaufen|data-ton="ok"><span aria-hidden="true">✓ <\/span>/);
    expect(innenCss()).toContain("#08121B");
  });
  it("sombre / clair / automatique", () => {
    const r = DOMAENEN.signale();
    expect(html(r, { thema: "dunkel" })).toContain('data-thema="dunkel"');
    expect(html(r, { thema: "hell" })).toContain('data-thema="hell"');
    expect(html(r)).not.toMatch(/<section[^>]*data-thema/);
  });
  it("garde écran (H4 ⑤) et paie : verts sur la vue et ses jetons", () => {
    for (const d of ["src/modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx", "src/modules/planspiel1215/lesen/innen/ansicht/stil.js"]) {
      const src = fs.readFileSync(d, "utf8");
      expect(regelUi(d, src)).toEqual([]);
      expect(regelPaie(d, src)).toEqual([]);
      expect(src).not.toMatch(/from\s+["'](react|react-dom|@supabase)/);
      expect(src).not.toMatch(/\b(fetch|localStorage|sessionStorage)\s*\(/);
    }
    for (const m of innenCss().matchAll(/(-?\d*\.?\d+)px\b/g)) expect(Number(m[1])).toBe(1);
  });
});

// 19.12 (PLANSPIEL, captures ; COORD 02:32) : ① jamais « 0 Abläufe laufen » quand leur compte n'est pas lu ; ② un lien vers un Ablauf dit son nom.
describe("Abläufe : « nicht gelesen » au lieu de 0, et le nom de l'Ablauf sur ses liens", () => {
  const zahl = (s) => (s.match(/<b>([^<]*)<\/b><span>Abläufe laufen<\/span>/) || [])[1];
  it("① compte non lu → « nicht gelesen » ; compte lu à 0 → 0 ; des Abläufe qui courent → leur nombre", () => {
    const basis = { titel: "T", stand: {}, objekte: [] };
    expect(zahl(html({ ...basis, ablaeufe: [{ ablaufId: "a", name: "A", laufend: "nicht gelesen" }] }))).toBe("nicht gelesen");
    expect(zahl(html({ ...basis, ablaeufe: [{ ablaufId: "a", name: "A", laufend: 0 }] }))).toBe("0");
    expect(zahl(html({ ...basis, ablaeufe: [{ ablaufId: "a", name: "A", laufend: 2 }, { ablaufId: "b", name: "B", laufend: "nicht gelesen" }] }))).toBe("1");   // le compteur compte les Abläufe qui courent
    expect(zahl(html({ ...basis, ablaeufe: [] }))).toBe("0");
  });
  it("② le lien « ablauf:<id> » prend le nom lu dans les Abläufe du modèle, ou le titre porté par le lien ; sinon « Ablauf » comme avant", () => {
    const innen = { titel: "T", stand: {}, objekte: [{ id: "signaltyp:x", art: "signaltyp", titel: "X" }],
      ablaeufe: [{ ablaufId: "kraftstoff_ablauf_leitstand_pruefung", name: "Tankanfrage pruefen", laufend: 0 }],
      links: [{ von: "signaltyp:x", nach: "ablauf:kraftstoff_ablauf_leitstand_pruefung", art: "gehoert_zu" }, { von: "signaltyp:x", nach: "ablauf:fremd", art: "weiter", titel: "Fahrzeug nehmen" }, { von: "signaltyp:x", nach: "ablauf:unbekannt", art: "weiter" }] };
    expect(zielName(innen, "ablauf:kraftstoff_ablauf_leitstand_pruefung")).toBe("Tankanfrage prüfen");
    const s = html(innen);
    expect(s).toContain("Tankanfrage prüfen");
    expect(s).toContain("Fahrzeug nehmen");
    expect(s).toMatch(/>Ablauf</);   // sans nom connu : comme avant
  });
  it("② avec le vrai lecteur Signale : aucun lien « gehoert_zu » ne s'appelle « Ablauf »", async () => {
    const { lesenInnenSignale } = await import("../../signale.js");
    const r = lesenInnenSignale({ karte: {}, meldungen: [] }, { profil: "chefin", heute: "2026-12-18", rechte: ["lage", "msgs"] });
    const L = r.links.filter((l) => l.art === "gehoert_zu");
    expect(L.length).toBeGreaterThan(5);
    for (const l of L) expect(zielName(r, l.nach), l.nach).not.toBe("Ablauf");
  });
});
