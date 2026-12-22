import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as D from "../index.js";
import * as B from "../Bauteile.jsx";
import { platzUnten, hoeheRem, raender, naechstes, stadtAnpassen } from "../anpassen.js";
import { ortVon, modusVon, standVon, wartende, quellenWort } from "../zeile.js";
import { ALTBAU_CSS } from "../altbau.css.js";
import { JETONS_CSS, BAUTEILE_CSS } from "../bauteile.css.js";

const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe("Plan 1222 · anpassen", () => {
  it("doigt : le lieu le plus proche à portée, le plus petit à égalité, sinon rien", () => {
    const ziele = [{ id: "gross", l: 0, r: 100, o: 0, u: 100 }, { id: "klein", l: 40, r: 60, o: 40, u: 60 }, { id: "bau", l: 200, r: 209, o: 50, u: 65 }];
    expect([[50, 50], [212, 70], [230, 60], [10, 10]].map(([x, y]) => naechstes({ x, y, ziele }))).toEqual(["klein", "bau", null, "gross"]);
    expect(naechstes({ x: 1, y: 1 })).toBe(null);
  });

  it("bords : seul ce qui dépasse touche un bord ; sans mesure, aucun bord", () => {
    const R = raender({ breite: 390, hoehe: 500 }), trifft = (l, o, r, u) => R.some((d) => Math.min(r, d.r) - Math.max(l, d.l) > 0 && Math.min(u, d.u) - Math.max(o, d.o) > 0);
    expect([trifft(0, 0, 390, 500), trifft(100, 100, 180, 130), trifft(-5, 100, 60, 130), trifft(350, 100, 391, 130), trifft(100, -1, 180, 20), trifft(100, 490, 180, 501)]).toEqual([false, false, true, true, true, true]);
    expect(raender({ breite: 0, hoehe: 500 })).toEqual([]);
  });

  const buehne = { top: 100, bottom: 700, height: 600 };
  it("barre en bas : la mesure de la ville reste la même ; en haut : seule la fiche prend la place du bas", () => {
    const e = { l: 0, r: 0, o: 60, u: 590 };
    expect(platzUnten({ e, buehne, fragen: { top: 650 } })).toBe(e);
    expect(platzUnten({ e, buehne, fragen: { top: 100 } })).toEqual({ l: 0, r: 0, o: 60, u: 8 });
    expect(platzUnten({ e, buehne, fragen: { top: 100 }, unten: [null, { top: 400 }] }).u).toBe(308);
    expect(platzUnten({ e, buehne: null, fragen: null })).toBe(e);
  });
  it("la hauteur suit la fenêtre, dans ses bornes, et ne devine rien", () => {
    expect(hoeheRem({ fenster: 900, oben: 140 })).toBe(46.5);
    expect(hoeheRem({ fenster: 844, oben: 128, unten: 58 })).toBe(40.13);
    expect(hoeheRem({ fenster: 400, oben: 300 })).toBe(26); expect(hoeheRem({ fenster: 4000, oben: 0 })).toBe(76);
    expect(hoeheRem({ fenster: NaN, oben: 0 })).toBe(null);
  });
  it("sans fenêtre : rien", () => { expect(stadtAnpassen(null)).toBe(undefined); });
});

describe("Plan 1222 · design", () => {
  const dokNeu = () => { const kinder = [{ id: "alt" }]; const weg = (k) => { const i = kinder.indexOf(k); if (i >= 0) kinder.splice(i, 1); };
    return { kinder, head: { appendChild: (k) => { weg(k); kinder.push(k); } }, getElementById: (id) => kinder.find((k) => k.id === id) || null, createElement: () => { const k = {}; k.remove = () => weg(k); return k; } }; };

  it("AUS : rien n'est posé ; AN : une seule feuille, en dernier ; de nouveau AUS : retirée", () => {
    const dok = dokNeu();
    expect(D.designSetzen({ an: () => false, dok })).toBe(false);
    expect(D.designSetzen({ an: () => { throw new Error("x"); }, dok })).toBe(false);
    expect(dok.kinder).toEqual([{ id: "alt" }]);
    expect(D.designSetzen({ an: () => true, dok })).toBe(true); dok.kinder.push({ id: "spaeter" }); D.designSetzen({ an: () => true, dok });
    expect(dok.kinder.map((k) => k.id)).toEqual(["alt", "spaeter", D.STIL_ID]);
    D.designSetzen({ an: () => false, dok });
    expect(dok.kinder.map((k) => k.id)).toEqual(["alt", "spaeter"]);
    expect(D.designSetzen({ an: () => true, dok: null })).toBe(false);
  });

  it("chaque texte se lit : ≥ 4,5 : 1 sur chaque surface, nuit et jour", () => {
    for (const t of [D.NACHT, D.TAG]) {
      for (const f of ["grund", "flaeche", "hoch"]) for (const s of ["tinte", "text", "leise", "wahl", ...D.ZUSTAENDE]) expect(kontrast(t[s], t[f]), `${t.schema} ${s} auf ${f}`).toBeGreaterThanOrEqual(4.5);
      for (const z of D.ZUSTAENDE) expect(kontrast(t[z], t[`${z}fl`]), `${t.schema} ${z} auf Fläche`).toBeGreaterThanOrEqual(4.5);
      expect(kontrast(t.haupttx, t.haupt)).toBeGreaterThanOrEqual(7);
      expect(kontrast(t.rand, t.flaeche), `${t.schema} rand`).toBeGreaterThanOrEqual(1.9);
    }
  });

  it("la feuille : pas de px sauf 1px, aucune taille sous 12, chaque jeton utilisé existe", () => {
    const css = (JETONS_CSS + BAUTEILE_CSS + ALTBAU_CSS).replace(/url\("[^"]*"\)/g, "");
    expect((css.match(/(?<![\d.])[\d.]+px/g) || []).filter((p) => p !== "1px")).toEqual([]);
    expect(css).not.toMatch(/var\(--fs-(xs|xxs|3xs)/);
    expect(css).not.toMatch(/text-transform:\s*uppercase/);
    expect(ALTBAU_CSS.replace(/@(media|container)[^{]*\{/g, "").split("}").map((r) => r.split("{")[0].trim()).filter((x) => x && !/^(\/\*[\s\S]*?\*\/\s*)?(\.ps1215-tor|:is\(\.ps1215-tor)/.test(x))).toEqual([]);   // rien hors de la porte
    const da = new Set([...css.matchAll(/(--psd-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
    expect([...new Set([...css.matchAll(/var\((--psd-[a-z0-9-]+)/g)].map((m) => m[1]))].filter((v) => !da.has(v) && v !== "--psd-stadt-h")   /* posée par anpassen.js, avec repli */).toEqual([]);
    expect(css).toMatch(/prefers-reduced-motion:reduce/);
  });

  it("un état a un sens unique ; un mot inconnu n'est jamais vert", () => {
    expect(["ok", "offen", "blockiert", "ohne", null, undefined, "xyz", "constructor"].map(D.zustandVon)).toEqual(["ok", "spaet", "blockiert", "neutral", "ungelesen", "ungelesen", "ungelesen", "ungelesen"]);
    expect(D.zustand("offen")).toContain("offen"); expect(D.zustand("spaet")).toContain("in Verzug");
    expect(D.zahl({ name: "Geplant", wert: null })).toContain("nicht gelesen");
    expect(D.zahl({ name: "Geplant", wert: 0, einheit: "Std." })).toContain(">0 <small>Std.");
    expect(D.balken({ name: "Woche", ist: null, soll: 40 })).toContain("nicht gelesen");
    expect(D.balken({ ist: 50, soll: 40 })).toContain("--ist:1;--soll:0.8");
  });

  it("tout texte reçu est échappé, et seuls data-* / aria-* passent en attribut", () => {
    const x = D.blatt({ titel: "<img onerror=1>", unter: "a&b", innen: D.liste([{ name: "<b>", neben: "\"", attr: { "data-id": "\"><i>", onclick: "x" } }]), zuAttr: { "data-zu": true } });
    expect(x).not.toMatch(/<img|<b>|<i>|onclick/);
    expect(x).toContain('data-zu="true"');
  });

  it("React et HTML rendent les mêmes composants", () => {
    const gleich = (a, b) => { expect(renderToStaticMarkup(a)).toBe(b); };
    gleich(h(B.Zustand, { zustand: "blockiert" }), D.zustand("blockiert"));
    gleich(h(B.Etikett, { zustand: "ok" }, "x"), D.etikett("x", "ok"));
    gleich(h(B.Zahl, { name: "Ist", wert: "12", einheit: "Std.", quelle: "Wochenplan" }), D.zahl({ name: "Ist", wert: "12", einheit: "Std.", quelle: "Wochenplan" }));
    gleich(h(B.Werte, { paare: [["Frist", null], ["Ort", "Halle"]] }), D.werte([["Frist", null], ["Ort", "Halle"]]));
    gleich(h(B.Laden), D.laden());
  });
});

describe("la ligne fixe du haut", () => {
  it("lieu : l'entreprise, la fiche d'une Baustelle, le bâtiment où l'on est entré", () => {
    expect(ortVon({}).art).toBe("unternehmen");
    expect(ortVon({ karte: "prof.qm" }).art).toBe("unternehmen");
    expect(ortVon({ karte: "bau.1", name: () => "Musterstadt" })).toEqual({ art: "baustelle", text: "Musterstadt" });
    expect(ortVon({ innen: "Einsatzleitung", karte: "bau.1" }).text).toBe("Einsatzleitung");
  });
  it("mode : celui du contrat ; au repos, une autre semaine est Verlauf ou Vorschau", () => {
    expect(modusVon({ id: "simulation", ruhe: false }, { jetzt: false, art: "vergangenheit" }).id).toBe("simulation");
    expect(modusVon({ ruhe: true }, { jetzt: false, art: "vergangenheit" }).name).toBe("Verlauf");
    expect(modusVon({ ruhe: true }, { jetzt: false, art: "vorschau" }).name).toBe("Vorschau");
    expect(modusVon({ ruhe: true }, null).name).toBe("Jetzt");
  });
  it("heure : jamais inventée ; le direct interrompu se dit", () => {
    expect(standVon(null)).toEqual({ uhr: null, wort: null });
    expect(standVon({ art: "live", wort: "Live", text: "Live · Stand 12:29" })).toEqual({ uhr: "12:29", wort: null });
    expect(standVon({ art: "offline", wort: "Offline", text: "Offline · Stand 09:05" })).toEqual({ uhr: "09:05", wort: "Offline" });
  });
  it("sources : seules celles qui manquent comptent ; rien de mesuré ne vaut jamais « vollständig »", () => {
    const q = (name, zustand) => ({ quelle: name, name, zustand, grund: "fehler" });
    const w = wartende({ quellen: [q("A", "gelesen"), q("B", "kein_recht"), q("C", "nicht_gelesen")], alarm: "Arbeitsunfälle" });
    expect(w.zeilen.map((z) => z.name)).toEqual(["Alarmkanal", "C"]); expect(quellenWort(w)).toBe("2 Teile fehlen");
    expect(quellenWort(wartende({ quellen: [q("A", "gelesen")] }))).toBe("vollständig gelesen");
    expect(quellenWort(wartende({ quellen: [] }))).toBe("nicht gemessen");
    expect(quellenWort(wartende({ quellen: [], geladen: false }))).toBe("wird gelesen …");
  });
});
