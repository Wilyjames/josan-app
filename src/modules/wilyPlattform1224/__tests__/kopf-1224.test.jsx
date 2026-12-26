// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — BANC DE LA BARRE, DE LA SCÈNE ET DES FEUILLES (agent ASPECT).
//   ① la barre : huit onglets dans l'ordre, un seul enfoncé ; un nombre seulement s'il est lu, et sa place gardée sur « Heute » ;
//   ② la scène : le salut avec et sans prénom ; « Stand » seulement s'il est lu ; quatre épingles au plus ; « Simulation » avec le droit seulement ;
//     aucune image dans le document (le décor vit dans la feuille) ;
//   ③ la salle d'attente (teile/Warten.jsx) : les mots de la maison, aucun nombre, aucun bouton — et les MÊMES mesures que l'écran final : rien ne
//     saute sur la première page de l'app ;
//   ④ les feuilles : rien ne sort de la plateforme ; Newsreader et l'italique, seulement le prénom et les grands chiffres de « Start » (ordre du
//     Chef) ; aucune image hors de la scène et des cartes de « Start » et « Smart » ; aucune taille de texte en px.
//  Rendu statique, sans navigateur. Ce qu'on voit vraiment : le banc commun (scripts/planspiel-abnahme-1222/bank.mjs).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import Leiste from "../Leiste.jsx";
import Buehne from "../Buehne.jsx";
import Warten from "../teile/Warten.jsx";
import { REITER } from "../reiter.js";

const tt = (s) => s, nix = () => {};
const leiste = (extra = {}) => r(h(Leiste, { reiter: "start", setReiter: nix, tt, zahlen: {}, ...extra }));
const buehne = (extra = {}) => r(h(Buehne, { tt, gruss: "Guten Abend", stadtOeffnen: nix, planspielOeffnen: nix, ...extra }));
const orte = (n) => Array.from({ length: n }, (_, i) => ({ id: `o${i}`, name: `Haus ${i + 1}`, zahl: i, aktiv: i === 0, dringend: i === 1, onClick: nix }));
const knopf = (html, id) => (html.match(new RegExp(`<button[^>]*assistent\\.reiter-${id}"[^>]*>.*?</button>`)) || [""])[0];
const blatt = (n) => fs.readFileSync(new URL(`../stil/${n}`, import.meta.url), "utf8");
const BLAETTER = fs.readdirSync(new URL("../stil/", import.meta.url)).filter((n) => n.endsWith(".css"));
/** Les règles d'une feuille, à plat : [sélecteur, déclarations, contexte @]. Les commentaires et les @keyframes sont ôtés. */
function regeln(css) {
  const aus = [], ohne = css.replace(/\/\*[\s\S]*?\*\//g, ""); let i = 0; const wo = [];
  while (i < ohne.length) {
    const auf = ohne.indexOf("{", i), zu = ohne.indexOf("}", i);
    if (zu >= 0 && (auf < 0 || zu < auf)) { wo.pop(); i = zu + 1; continue; }
    if (auf < 0) break;
    const kopf = ohne.slice(i, auf).trim();
    if (/^@(media|container|supports)/.test(kopf)) { wo.push(kopf); i = auf + 1; continue; }
    if (/^@keyframes/.test(kopf)) { let t = 1, j = auf + 1; while (t && j < ohne.length) { if (ohne[j] === "{") t++; if (ohne[j] === "}") t--; j++; } i = j; continue; }
    const ende = ohne.indexOf("}", auf); aus.push([kopf, ohne.slice(auf + 1, ende), wo.join(" ")]); i = ende + 1;
  }
  return aus;
}
/** Un sélecteur coupé à ses virgules de premier rang. */
const teile = (sel) => { const aus = []; let t = 0, a = ""; for (const z of sel) { if (z === "(" || z === "[") t++; if (z === ")" || z === "]") t--; if (z === "," && !t) { aus.push(a.trim()); a = ""; } else a += z; } return [...aus, a.trim()]; };

describe("① la barre", () => {
  it("huit onglets dans l'ordre, un seul enfoncé", () => {
    for (const reiter of REITER.filter((x) => !x.tuer).map((x) => x.id)) {
      const html = leiste({ reiter });
      expect([...html.matchAll(/assistent\.reiter-([a-z]+)/g)].map((m) => m[1])).toEqual(["start", "heute", "gespraech", "smart", "stadt", "auftraege", "verlauf", "favoriten"]);
      expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
      expect(knopf(html, reiter)).toContain('aria-pressed="true"');
    }
  });
  it("un nombre seulement s'il est lu ; sur « Heute », sa place est gardée et muette", () => {
    expect(knopf(leiste({ zahlen: { heute: 7, smart: 2 } }), "heute")).toContain("<b>7</b>");
    expect(knopf(leiste({ zahlen: { heute: 7, smart: 2 } }), "smart")).toContain("<b>2</b>");
    expect(knopf(leiste({ zahlen: { heute: 412 } }), "heute")).toContain("<b>99+</b>");
    const stumm = leiste({ zahlen: { heute: null, smart: null } });
    expect(knopf(stumm, "heute")).toContain('<b data-platz="" aria-hidden="true"></b>');
    expect(knopf(stumm, "smart")).not.toMatch(/<b[ >]/);
    expect(knopf(leiste({ zahlen: { start: 3, auftraege: 4 } }), "auftraege")).not.toMatch(/<b[ >]/);
  });
});

describe("② la scène", () => {
  it("le salut, avec et sans prénom", () => {
    expect(buehne({ name: "Bruno" })).toContain('<h2 class="wpl-gruss">Guten Abend, <span><em>Bruno</em>.</span></h2>');
    expect(buehne()).toContain('<h2 class="wpl-gruss">Guten Abend.</h2>');
  });
  it("« Stand » seulement s'il est lu ; sinon une place vide, sans un mot", () => {
    expect(buehne({ stand: "18:42" })).toContain("<small>Stand 18:42 Uhr</small>");
    const ohne = buehne();
    expect(ohne).not.toMatch(/Stand|Uhr/);
    expect(ohne).toContain('<small data-leer="" aria-hidden="true"></small>');
  });
  it("quatre épingles au plus, chacune avec son nombre dit en entier", () => {
    const html = buehne({ orte: orte(6) });
    expect(html.match(/class="wpl-ort"/g)).toHaveLength(4);
    expect(html).toContain('aria-label="Haus 1: 0 Sachen"');
    expect(html).toContain('aria-label="Haus 2: 1 Sache"');
    expect(buehne({ orte: [] })).toContain('<div class="wpl-orte"></div>');
    expect(buehne({ orte: [{ id: "x", name: "Haus", zahl: null }] })).toContain('aria-label="Haus"');
  });
  it("« Simulation » avec le droit seulement ; aucune image dans le document", () => {
    expect(buehne({ darfPlanspiel: true })).toContain('data-anker="wily.planspiel"'); expect(buehne({ darfPlanspiel: true })).toContain("Simulation"); expect(buehne({ darfPlanspiel: true })).not.toContain("Planspiel<");   // le mot de la ville pour ce mode ; l'ancien nom ne revient pas (src/__tests__/name-zwilling-1224.test.js)
    expect(buehne()).not.toContain('data-anker="wily.planspiel"');
    expect(buehne({ darfPlanspiel: false })).not.toMatch(/Planspiel|Simulation/);
    const offen = buehne({ darfPlanspiel: null });   // pas encore lu : une place, pas un bouton
    expect(offen).toContain('<span class="wpl-glas" data-leer="" aria-hidden="true">');
    expect(offen).not.toContain('data-anker="wily.planspiel"');
    expect(buehne({ darfPlanspiel: true, orte: orte(4), name: "Bruno" })).not.toMatch(/<img|<picture|background-image/);
  });
});

describe("③ la salle d'attente : la place exacte de l'écran qui vient", () => {
  const html = r(h(Warten)), form = regeln((html.match(/<style>([\s\S]*?)<\/style>/) || ["", ""])[1].replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
  const wert = (rs, sel, name, wo = "") => { const treffer = rs.filter(([s, , w]) => s === sel && w === wo).map(([, d]) => d.match(new RegExp(`(?:^|;)${name}:([^;]+)`))).filter(Boolean).at(-1); return treffer ? treffer[1].trim() : null; };
  it("les mots de la maison, aucun nombre, aucun bouton", () => {
    expect(html).toContain('role="status">Wird geladen …</div>');
    expect(html.replace(/<style>[\s\S]*?<\/style>/, "").replace(/<[^>]+>/g, " ")).not.toMatch(/\d/);
    expect(html).not.toMatch(/<button|<img|<a /);
  });
  it("avec le champ de la porte (26.12.2026) : on écrit et on envoie avant que Wily soit là ; ce qui est écrit y est, une question envoyée le dit et ne part pas deux fois", () => {
    const mit = (v) => r(h(Warten, { vorfeld: { text: "", gesendet: false, fokus: false, ...v } })).replace(/<style>[\s\S]*?<\/style>/, ""), knopfAn = (x) => !/<button[^>]*disabled/.test(x), stand = (x) => x.match(/vorfeld-stand"[^>]*>([^<]*)</)[1];
    const leer = mit({}), halb = mit({ text: "Wer fehlt mor" }), weg = mit({ text: "Wer fehlt morgen?", gesendet: true });
    for (const x of [leer, halb, weg]) { expect(x.match(/<input/g)).toHaveLength(1); expect(x).toContain('aria-label="Frage an Wily"'); expect(x).toContain('aria-label="Fragen"'); expect(x.replace(/<[^>]+>/g, " ")).not.toMatch(/\d/); }
    expect([leer, halb, weg].map(knopfAn)).toEqual([false, true, false]); expect(knopfAn(mit({ text: "   " }))).toBe(false);
    expect(halb).toContain('value="Wer fehlt mor"'); expect([leer, halb, weg].map(stand)).toEqual(["Wird geladen …", "Wird geladen …", "Deine Frage ist notiert. Wily antwortet, sobald er da ist."]);
  });
  it("la barre, la nuit et le champ ont les mesures des feuilles", () => {
    const L = regeln(blatt("leiste.css")), B = regeln(blatt("buehne.css")), F = regeln(blatt("feld.css")), feld = '.wpl:is([data-wpl="start"],[data-wpl="smart"]):not(#_)>.skel-lade', TEL = "@media (max-width:40rem)";
    const paare = [
      [wert(form, ".wpl-warten-leiste", "height"), wert(L, ".wpl[data-wpl] .wpl-leiste", "height")],
      [wert(form, ".wpl-warten-leiste", "height", "@container wpl-warten (max-width:48rem)"), wert(L, ".wpl[data-wpl] .wpl-leiste", "height", "@container wpl-kopf (max-width:48rem)")],
      [wert(form, ".wpl-warten-nacht", "min-height"), wert(B, ".wpl[data-wpl] .wpl-buehne", "min-height")],
      [wert(form, ".wpl-warten-nacht", "border-radius"), wert(B, ".wpl[data-wpl] .wpl-buehne", "border-radius")],
      [wert(form, ".wpl-warten-feld", "width"), wert(F, feld, "width")],
      [wert(form, ".wpl-warten-feld", "min-height"), wert(F, feld, "min-height")],
      [wert(form, ".wpl-warten-feld", "margin").split(" ")[0], wert(F, '.wpl[data-wpl="start"]:not(#_)>.skel-lade', "margin-top")],
      [wert(form, ".wpl-warten-feld", "width", TEL), wert(F, feld, "width", TEL)],
      [wert(form, ".wpl-warten-feld", "min-height", TEL), wert(F, feld, "min-height", TEL)],
      [wert(form, ".wpl-warten-feld", "margin-top", TEL), wert(F, '.wpl[data-wpl="start"]:not(#_)>.skel-lade', "margin-top", TEL)],
    ];
    for (const [a, b] of paare) { expect(a).toBeTruthy(); expect(a).toBe(b); }
  });
});

describe("④ les feuilles", () => {
  const alle = BLAETTER.flatMap((n) => regeln(blatt(n)).map((x) => [n, ...x]));
  it("rien ne sort de la plateforme : chaque règle commence chez elle", () => {
    expect(alle.length).toBeGreaterThan(400);
    const fremd = alle.flatMap(([n, sel]) => teile(sel).filter((s) => !/^(\[data-theme="dark"\] ?)?(\.wpl(?![\w-])|\[data-wpl-)/.test(s)).map((s) => `${n}: ${s}`));
    expect(fremd).toEqual([]);
  });
  it("Newsreader et l'italique : le prénom et les grands chiffres de « Start », rien d'autre", () => {
    const schrift = alle.filter(([, , d]) => /font-family:(?!\s*inherit)/.test(d)).map(([n, sel, d]) => [n, sel, d.match(/font-family:([^;]+)/)[1]]);
    expect(schrift.map(([, sel]) => sel).sort()).toEqual([".wpl[data-wpl] .wpl-gruss em", ".wpl[data-wpl] .wpl-karte-zahl>b"]);
    expect(schrift.every(([, , f]) => f === "var(--wpl-serif)")).toBe(true);
    expect(alle.filter(([, , d]) => /font-style:(?!\s*(normal|inherit))/.test(d)).map(([, sel]) => sel)).toEqual([".wpl[data-wpl] .wpl-gruss em"]);
  });
  it("aucune image hors de « Start » et de « Smart » ; aucune taille de texte en px", () => {
    const bilder = alle.filter(([, , d]) => /url\("\.\.\/bilder\//.test(d)).map(([n]) => n);
    expect([...new Set(bilder)].filter((n) => !["buehne.css", "karten.css", "smart.css"].includes(n))).toEqual([]);
    expect(alle.filter(([, , d]) => /font-size:[^;]*\dpx/.test(d)).map(([n, sel]) => `${n}: ${sel}`)).toEqual([]);
  });
});
