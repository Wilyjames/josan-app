// ============================================================
//  r363.8 · WORTLAUT 556 — « JOSAN DENKT MIT » STEHT NIE OBEN.
//
//  Inhaber, 01.11.2026, über Deploy (Weitergabe durch den Koordinator) :
//  « Le Josan Denkt mit. C'est trop envahissant. Ça ne doit jamais être en
//  début de page. Jamais. … ça rend l'architecture de l'application non
//  conviviale… enlève ça sur toutes les fenêtres en haut de l'écran »
//  (docs/ANFORDERUNGEN-WORTLAUT.md, Eintrag 556).
//
//  Die Bande steht in KEINER Rolle und KEINER Ansicht mehr oben : weder im
//  Kopf der Dispo-/Admin-Schale noch in der Reihe oben im Wochenplan am
//  Telefon, noch über den Reitern des Mitarbeiters (Heute, Plan, Stunden,
//  Chat, Material, Anträge, Profil). Nichts gelöscht : sie steht kompakt und
//  eingeklappt am SEITENENDE, nach dem Inhalt ; der J-Knopf bleibt.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { bandInDerReihe } from "../lib/planung/dispoReihenfolge.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");
const ab = (a, b) => APP.slice(APP.indexOf(a), APP.indexOf(b, APP.indexOf(a) + 1));
const lastIdx = (s, t) => s.lastIndexOf(t);

describe("Dispo/Admin : die Bande steht nach dem Inhalt jedes Schirms, nie im Kopf", () => {
  const INHALT = ab('<div className="content">', "\n    </main>");
  // Die Reihen-Variante (PlanEdit `josanBand={bandUnten?<JosanBand …`) bleibt im Code, ist aber tot :
  // bandUnten = bandInDerReihe(…) ist in jeder Ansicht falsch (letzter Fall dieses Blocks).
  const REIHE = "josanBand={bandUnten?<JosanBand";
  const ohneReihe = () => INHALT.replace(REIHE, "josanBand={bandUnten?<REIHE");
  it("genau eine aktive Bande in .content, NACH dem letzten Schirm ({view===…}), im Seitenende-Rahmen", () => {
    expect(INHALT.length).toBeGreaterThan(1000);
    expect(INHALT.split(REIHE).length).toBe(2);
    const X = ohneReihe(); const b = X.indexOf("<JosanBand");
    expect(b).toBeGreaterThan(0);
    expect(X.indexOf("<JosanBand", b + 1)).toBe(-1);
    expect(b).toBeGreaterThan(lastIdx(INHALT, "{view===\""));
    expect(INHALT.indexOf('<div className="jd-band-ende" data-anker="josan-band-ende">')).toBeGreaterThan(lastIdx(INHALT, "{view===\""));
    expect(INHALT.indexOf('<DispoFalte k="josan-kopf"')).toBeGreaterThan(lastIdx(INHALT, "{view===\""));
  });
  it("vor dem ersten Schirm steht keine Bande (der Kopf ist frei)", () => {
    const erster = INHALT.indexOf("{view===\"");
    expect(INHALT.slice(0, erster)).not.toContain("<JosanBand");
    expect(INHALT.slice(0, erster)).not.toContain('k="josan-kopf"');
  });
  it("die Bande am Ende ist kompakt (eingeklappt, eine Zeile)", () => {
    const X = ohneReihe(); const b = X.indexOf("<JosanBand");
    expect(X.slice(b, X.indexOf("/>}", b))).toContain(" kompakt");
  });
  it("die Reihe oben im Wochenplan nimmt die Bande in keiner Ansicht auf, Telefon wie Büro", () => {
    for (const tel of [true, false]) for (const v of ["plan", "lage", "cockpit", "material", "matverfolgung", "ln", "monat", "konto"]) expect(bandInDerReihe(tel, v), `${tel} ${v}`).toBe(false);
    expect(APP).toContain("const bandUnten=bandInDerReihe(telefonHoch,view);");
  });
});

describe("Mitarbeiter : auf allen Reitern steht die Bande am Seitenende", () => {
  const MA = ab("function MA({data:weltRoh", "function MaPlan(");
  const INHALT = MA.slice(MA.indexOf('<div className="macontent"'), MA.indexOf("{maSuche&&<MaSearch"));
  it("maBand wird genau einmal gerendert : ohne Reiter-Bedingung, nach dem Inhalt aller Reiter", () => {
    const aufrufe = INHALT.match(/maBand\(/g) || [];
    expect(aufrufe.length).toBe(1);
    const i = INHALT.indexOf("maBand(true)");
    expect(i).toBeGreaterThan(0);
    for (const r of ["heute", "plan", "stunden", "chat", "material", "antr", "profil"]) {
      const letzte = lastIdx(INHALT, `tab==="${r}"`);
      expect(letzte, r).toBeGreaterThan(0);
      expect(i, r).toBeGreaterThan(letzte);
    }
    expect(INHALT).toContain('{!maDokId&&<div className="jd-band-ende" data-anker="josan-band-ende"><NachErstemBild>{()=>maBand(true)}</NachErstemBild></div>}');   // 25.12 : gleiche Stelle, nach dem ersten Bild (perf:ma_erstes_bild_1225)
  });
  it("kein Reiter bekommt die Bande oben, und der Plan-Reiter nicht mehr unter der Schichtkarte", () => {
    expect(MA).not.toContain("maBand(false)");
    expect(MA).not.toContain("josanZeile={");
  });
});

describe("die Bande am Ende ist eingeklappt, nichts gelöscht", () => {
  it("kompakt : eine Zeile, aufklappbar (aria-expanded=false), die volle Bande bleibt dahinter", async () => {
    const { default: JosanBand } = await import("../modules/smart/components/JosanBand.jsx");
    const beifahrer = { gelesen: true, grund: "hier", weitere: 0, saetze: [{ id: "s1", dimension: "antraege", text: "Ein Antrag von dir wartet noch auf eine Antwort.", namen: [], aktion: { view: "antr" } }] };
    const zu = renderToStaticMarkup(createElement(JosanBand, { beifahrer, kompakt: true, onGehZu: () => {} }));
    expect(zu).toContain("jd-band-zeile");
    expect(zu).toContain('aria-expanded="false"');
    expect(zu).not.toContain('class="jd-liste"');
    const auf = renderToStaticMarkup(createElement(JosanBand, { beifahrer, kompakt: true, anfangsAuf: true, onGehZu: () => {} }));
    expect(auf).toContain('class="jd-liste"');
  });
  it("der J-Knopf bleibt in beiden Schalen", () => {
    expect((APP.match(/<JosanKnopf /g) || []).length).toBe(2);
  });
  it("Wortlaut 556 steht im Register der Inhaber-Worte", () => {
    const w = fs.readFileSync(path.join(SRC, "..", "docs/ANFORDERUNGEN-WORTLAUT.md"), "utf8");
    expect(w).toContain("« Le Josan Denkt mit. C'est trop envahissant. Ça ne doit jamais être en début de page. Jamais. … ça rend l'architecture de l'application non conviviale… enlève ça sur toutes les fenêtres en haut de l'écran »");
    expect(w).toContain("[→ (556)");
  });
});

// ============================================================
//  Zusatz Schichtkarte (Inhaber 01.11., über Deploy) : erst « Je préférais la
//  couleur rouge d'avant », dann zum ersten Rot « Non, le rouge, là, est trop
//  moche … Je veux quelque chose de plus beau, plus raffiné », dann mit dem
//  Bild vom 26.10. : « Il y avait le rouge, il y avait le jaune. C'était très
//  beau. Mais je veux quelque chose qui est encore bien plus beau et bien plus
//  premium que ceci. » — Rot und Gold, edler : tiefes Bordeaux mit Goldfaden,
//  Gold-Kick, Gold-Pille, goldene Wecker-Kachel ; kein neuer Verlauf.
// ============================================================
describe("die Schichtkarte des MA-Plans : Rot und Gold, premium (r363.8)", () => {
  it("heute/morgen : der Verlauf von damals an Ort und Stelle zu tiefem Bordeaux vertieft, nicht mehr von Nachtblau überdeckt", async () => {
    const { css } = await import("../styles.js");
    const { MA_START_CSS } = await import("../styles/ma-start.js");
    expect(css).toContain(".next-card.d1,.next-card.today{background:linear-gradient(155deg,#7A1A1A,#8E2A2A)}"); // palette canvas v32 validée par Proprietaire le 05.11.2026 : C.red = #8E2A2A // 01.11 Inhaber « où est le rouge » : wieder das Rot von damals (C.red) // ${C.bordeaux} : gleich viele Farben in dur (Plafond 1746)
    expect(css).not.toContain("linear-gradient(135deg,#7A1A1A,");
    expect(css).toMatch(/\.next-card\.d3\{background:linear-gradient\(135deg,#9A4E17,/);
    const held = MA_START_CSS.slice(MA_START_CSS.indexOf(".maapp .next-card,.maapp .next-card:is(.today,.d1,.d3){"));
    expect(held.slice(0, held.indexOf("}"))).not.toContain("background");
    expect(MA_START_CSS).toContain("/* r363.8 ROT */ .maapp .next-card:not(.today,.d1,.d3){background:var(--ma-nacht)}");
    for (const z of MA_START_CSS.split("\n").filter((x) => /next-card[^{]*:is\(\.today,\.d1,\.d3\)[^{]*\{/.test(x))) expect(z.slice(z.indexOf("{"))).not.toMatch(/background:linear|background:var\(--ma-nacht\)/);
  });
  it("Gold : Faden, Kick, Uhrzeit, Countdown-Pille und Route in Gold ; Text Elfenbein ; Bereitlegen als dunkler Kasten", async () => {
    const { MA_START_CSS } = await import("../styles/ma-start.js");
    const z = (MA_START_CSS.match(/\/\* r363\.8 (ROT|PREMIUM) \*\/[^\n]*/g) || []).join("\n");
    expect(z).toContain(".maapp .next-card:is(.today,.d1,.d3)::before{left:var(--sp-4);right:var(--sp-4);background:var(--nacht-gold);opacity:.8}");
    // Schrift-Gold = helleres Gold-Jeton (R67 A4 : --nacht-gold hatte auf dem hellen Bordeaux-Ende nur 4,3:1)
    expect(z).toContain(".maapp .next-card:is(.today,.d1,.d3) .next-kick{color:var(--ma-gold-hell);");
    expect(z).toContain(".maapp .next-card:is(.today,.d1,.d3) .next-main span{color:var(--ma-gold-hell)}");
    // keine spezifischere Elfenbein-Regel überdeckt Kick und Uhrzeit (im Foto gemessen : vorher weiß statt Gold)
    expect(z).not.toMatch(/:is\([^)]*(\.next-kick|\.next-main span)[^)]*\)\{color:var\(--nacht-elfenbein\)/);
    expect(z).toContain(".maapp .next-card:is(.today,.d1,.d3) :is(.next-main b,.next-psa,.next-psa.tp-zeile){color:var(--nacht-elfenbein)}");
    expect(z).toMatch(/:is\(\.today,\.d1,\.d3\) \.next-count\{[^}]*background:var\(--nacht-gold\);color:var\(--auf-akzent\)/);
    expect(z).toMatch(/:is\(\.today,\.d1,\.d3\) \.tp-link\{[^}]*background:var\(--nacht-gold\)/);
    expect(z).toMatch(/:is\(\.today,\.d1,\.d3\) \.next-main b\{color:var\(--nacht-elfenbein\)/);
    expect(z).toMatch(/:is\(\.today,\.d1,\.d3\) \.next-psa:not\(\.tp-zeile\)\{[^}]*background:color-mix\(in srgb,black 28%,transparent\)/);
  });
  it("Kontrast (R67 A4) : Gold-Schrift erreicht auf beiden Enden des Bordeaux-Verlaufs >= 4,5:1 (WCAG AA)", async () => {
    const { C } = await import("../styles/tokens.js");
    const { MA_START_CSS } = await import("../styles/ma-start.js");
    const { css } = await import("../styles.js");
    const lum = (hex) => {
      const k = hex.replace("#", "").match(/../g).map((h) => parseInt(h, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2];
    };
    const kontrast = (a, b) => { const [h, d] = [lum(a), lum(b)].sort((x, y) => y - x); return (h + 0.05) / (d + 0.05); };
    const m = MA_START_CSS.match(/--ma-gold-hell:(#[0-9A-Fa-f]{6})/);
    expect(m && m[1]).toBe(C.primSoft);
    const verlauf = css.match(/\.next-card\.d1,\.next-card\.today\{background:linear-gradient\(155deg,(#[0-9A-Fa-f]{6}),(#[0-9A-Fa-f]{6})\)\}/);
    expect(verlauf).toBeTruthy();
    expect(MA_START_CSS).toContain(".maapp .next-card:is(.today,.d1) :is(.next-kick,.next-main span){color:var(--ma-gold-blass)}");
    for (const ende of [verlauf[1], verlauf[2]]) expect(kontrast(C.primPale, ende)).toBeGreaterThanOrEqual(4.5);
    // R68 N1 : die d3-Karte (Amber-Verlauf) hat ein eigenes, blasseres Schrift-Gold
    const d3 = css.match(/\.next-card\.d3\{background:linear-gradient\(135deg,(#[0-9A-Fa-f]{6}),\$\{C\.amber\}\)\}|\.next-card\.d3\{background:linear-gradient\(135deg,(#[0-9A-Fa-f]{6}),(#[0-9A-Fa-f]{6})\)\}/);
    expect(d3).toBeTruthy();
    const d3Enden = [d3[1] || d3[2], d3[3] || C.amber];
    const blass = MA_START_CSS.match(/--ma-gold-blass:(#[0-9A-Fa-f]{6})/);
    expect(blass && blass[1]).toBe(C.primPale);
    expect(MA_START_CSS).toContain("/* r363.8 N1 */ .maapp .next-card.d3 :is(.next-kick,.next-main span){color:var(--ma-gold-blass)}");
    expect(MA_START_CSS.indexOf("/* r363.8 N1 */")).toBeGreaterThan(MA_START_CSS.indexOf(".next-card:is(.today,.d1,.d3) .next-main span{color:var(--ma-gold-hell)}"));
    for (const ende of d3Enden) expect(kontrast(blass[1], ende)).toBeGreaterThanOrEqual(4.5);
    for (const ende of d3Enden) expect(kontrast(m[1], ende)).toBeLessThan(4.5); // Gegenprobe : --ma-gold-hell fiel auf Amber durch
    // Gegenprobe : das alte Schrift-Gold fiel am hellen Ende durch
    expect(kontrast("#C9A55C", verlauf[2])).toBeLessThan(4.5);
  });
  it("Wecker : wieder die goldene Kachel von damals (styles.js .btn-ics), nicht mehr von « background:none » überdeckt", async () => {
    const { css } = await import("../styles.js");
    const { MA_START_CSS } = await import("../styles/ma-start.js");
    expect(css).toMatch(/\.btn-ics\{background:linear-gradient\(180deg,/);
    for (const z of MA_START_CSS.split("\n").filter((x) => x.includes(".btn-ics") && /background:(none|var\(--flaeche\))/.test(x))) expect(z, z).toMatch(/:active/);
    expect(MA_START_CSS).toContain("/* r363.7.2 RUHIG */ .maapp .ma-erinnerungen :is(.btn-notif,.autochip){background:none}");
    expect(MA_START_CSS).toContain(".maapp .btn-notif{background:var(--flaeche)}");
    expect(MA_START_CSS).toContain("/* r363.8 PREMIUM */ .maapp .ma-erinnerungen .btn-ics{color:var(--auf-akzent)}");
  });
  it("kein neuer Verlauf, kein neues !important (Plafonds 175 / 100), nur Jetons in den neuen Regeln", async () => {
    const { css } = await import("../styles.js");
    const { MA_START_CSS } = await import("../styles/ma-start.js");
    const ohne = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "");
    // 08.11.2026 · DE 180 A 175 (HEX-DIGUE, décision de A) : la feuille en porte 175 ; la borne descend pour voir le +1 seul.
    expect((ohne(css).match(/(linear|radial|conic)-gradient/g) || []).length).toBeLessThanOrEqual(175);
    for (const z of MA_START_CSS.match(/\/\* r363\.8 (ROT|PREMIUM) \*\/[^\n]*/g) || []) expect(z).not.toMatch(/rgba?\(|#[0-9a-fA-F]{3,6}\b|!important|gradient/);
  });
});
