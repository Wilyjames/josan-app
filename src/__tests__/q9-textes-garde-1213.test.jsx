// ============================================================
//  Q9 (13.12.2026, Z1 voie HOTFIX) — LE BANC-GARDE DES TEXTES VISIBLES.
//  Trois fautes qui se voient à l'écran et qu'aucune revue ne lit, cherchées dans tout `src` (hors paie :
//  src/modules/lohn/**, src/lib/lohn*.js — périmètre intouchable) :
//   ① LE MESSAGE TECHNIQUE BRUT : un `e.message` posé dans un état (setFehler, setMeldung…) ou rendu dans le JSX sans
//      passer par fehlerKlartext (ou klartextBreit, anmeldeFehlerText). Les toasts sont couverts à la source
//      (App.jsx#toastText) et ne sont pas jugés ici.
//   ② LA TAILLE DE POLICE HORS ÉCHELLE sous les formes que design.schrift-einheitlich ne voit pas : `rem` (absolu comme
//      le px), `pt` hors des feuilles d'impression, et un px caché dans le raccourci `font:` sans jeton `--fs-*`.
//      (`em` reste permis : relatif à la ligne, c'est un rapport typographique, pas une taille.)
//   ③ L'ANGLAIS À L'ÉCRAN : un mot d'interface anglais (sans homonyme allemand) en texte JSX, en placeholder/title/
//      aria-label, ou dans tt("…").
//   ④ LE RENDU : la « Kette der Stunde » (toutes ses variantes) ne montre ni undefined, ni NaN, ni null, ni
//      [object Object], ni Invalid Date (les écrans src/modules/*/components le sont par audit-schirm-rendu).
//  Chaque détecteur a son TÉMOIN : il doit attraper l'échantillon fautif et laisser passer le bon — un détecteur
//  cassé rend le banc rouge au lieu de le rendre aveugle. Les exceptions sont nommées une à une, avec leur raison.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const SRC = path.resolve(process.cwd(), "src");
const rel = (f) => path.relative(SRC, f).replace(/\\/g, "/");
const PAIE = () => false;   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie retirée
// Ordre n°18 / règle 13:18Z : /lohn/i sur le chemin ENTIER (relatif au dépôt) écarte AVANT toute lecture ou stat — seules ces 2 exceptions exactes (« digita·lOhne », « signa·lOhne », pas de la paie) sont lues.
const LOHN_EXAKT = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
const lohnEcarte = (p) => { const r = path.relative(process.cwd(), p).replace(/\\/g, "/"); return /lohn/i.test(r) && !LOHN_EXAKT.has(r); };
function dateien(dir, re) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (lohnEcarte(f)) return [];
    if (e.isDirectory()) return e.name === "__tests__" || e.name === "node_modules" ? [] : dateien(f, re);
    return re.test(e.name) ? [f] : [];
  }).filter((f) => !PAIE(rel(f)));
}
const ohneKommentare = (s) => String(s).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:\\"'`])\/\/[^\n]*/g, "$1");
const zeileVon = (s, i) => s.slice(0, i).split("\n").length;

// ------------------------------------------------------------
//  ① LE MESSAGE BRUT
// ------------------------------------------------------------
const UEBERSETZT = /fehlerKlartext|klartextBreit|anmeldeFehlerText|Klartext\(/;
/** Les fautes ① d'un texte source : [{ zeile, stelle }]. */
export function rohMeldungen(src) {
  const s = ohneKommentare(src);
  const aus = [];
  // a) un état posé avec un `.message` non traduit : setX(… e.message …)
  for (const m of s.matchAll(/\bset(?!Timeout|Interval|Immediate)[A-Z][A-Za-z0-9]*\(([^;]{0,200}?\b(?:e|err|error|fehler|ex|x)\.message\b[^;]{0,120})/g))
    if (!UEBERSETZT.test(m[1]) && !/^Toasts\b/.test(m[0].slice(3))) aus.push({ zeile: zeileVon(s, m.index), stelle: m[0].slice(0, 90) });
  // b) le détour par une variable : const m = (e && e.message) || String(e); setX(m)
  for (const m of s.matchAll(/const ([a-zA-Z]+) = \(?(?:e|err|error) && (?:e|err|error)\.message\)? \|\| String\((?:e|err|error)\);\s*set[A-Z][A-Za-z0-9]*\(\{?[^)]*\b\1\b/g))
    aus.push({ zeile: zeileVon(s, m.index), stelle: m[0].slice(0, 90) });
  // c) un `.message` rendu tel quel dans le JSX (hors title/aria-label/data-*)
  for (const m of s.matchAll(/(?<![=])>\s*\{[^{}]*\b(?:e|err|error|fehler)\.message\b[^{}]*\}/g))
    if (!UEBERSETZT.test(m[0])) aus.push({ zeile: zeileVon(s, m.index), stelle: m[0].slice(0, 90) });
  return aus;
}
// Exceptions nommées, À LA LIGNE (fichier + extrait). Chacune dit pourquoi le texte brut n'atteint pas l'écran d'un homme.
const ROH_ERLAUBT = [
  { datei: "modules/chat/components/MaChatSchichten.jsx", stelle: "setOeffnenFehler((e && e.message) || \"schichtKonvId\")", grund: "n°479 : le motif technique ne voyage QUE dans le `title` (dépannage) ; l'écran dit « Der Faden konnte nicht geöffnet werden — bitte erneut versuchen. »" },
  { datei: "modules/chat/components/MaChatSchichten.jsx", stelle: "setOeffnenFehler((e && e.message) || \"direktOeffnen\")", grund: "idem (n°479)" },
  { datei: "modules/diagnose/components/DiagnoseView.jsx", stelle: ">{e.message}", grund: "le journal « FEHLER & BUGS » de la Diagnose (Master seul) : montrer l'erreur JavaScript telle quelle EST sa fonction" },
];
const erlaubt = (datei, stelle) => ROH_ERLAUBT.some((x) => x.datei === datei && stelle.includes(x.stelle));

// ------------------------------------------------------------
//  ② LA TAILLE DE POLICE
// ------------------------------------------------------------
/** Les fautes ② d'un texte source. `druck` : feuille d'impression (le pt y est l'unité juste). */
export function schriftFehler(src, { druck = false } = {}) {
  const s = ohneKommentare(src);
  const aus = [];
  for (const m of s.matchAll(/font-size:\s*([0-9]*\.?[0-9]+)rem\b|fontSize:\s*["'`]([0-9]*\.?[0-9]+)rem["'`]/g)) aus.push({ zeile: zeileVon(s, m.index), stelle: m[0] });
  if (!druck) for (const m of s.matchAll(/font-size:\s*[0-9]*\.?[0-9]+pt\b|fontSize:\s*["'`][0-9]*\.?[0-9]+pt["'`]/g)) aus.push({ zeile: zeileVon(s, m.index), stelle: m[0] });
  for (const m of s.matchAll(/\bfont:\s*(?:[0-9]{3}\s+|italic\s+|bold\s+)*([0-9]*\.?[0-9]+)px/g)) aus.push({ zeile: zeileVon(s, m.index), stelle: m[0] });
  return aus;
}
const DRUCK = (x) => /druck|Druck|print|Print|pdf|Pdf/.test(x);
// Exceptions nommées : un fichier entier (`stelle` absente) ou une ligne (fichier + extrait), chacune avec sa raison.
const SCHRIFT_ERLAUBT = [
  { datei: "index.css", grund: "feuille morte du gabarit Vite : chargée nulle part (le banc le vérifie ci-dessous)" },
];
// LA VILLE 1222 (22.12.2026) : ses tailles viennent des dessins, écrites en rem, toutes derrière une clé AUS. Les passer aux paliers --fs-* change ce
// qu'on voit : rien ne bouge à l'écran avant le « VALIDÉ » du Chef. Liste FERMÉE : par fichier, chaque taille dans l'ordre. Une de plus, une de moins
// ou une autre valeur = rouge.
const STADT_1222 = Object.freeze({
  "modules/planspiel1215/host/WennEinsHand1222.jsx": ".875rem .8125rem",
  "modules/planspiel1215/host/WennEinsHeute1222.jsx": "1.25rem .875rem .8125rem",
  "modules/planspiel1215/host/WennEinsMontag1222.jsx": ".75rem 1.25rem .875rem .875rem 1.125rem .8125rem",
  "modules/planspiel1215/host/WennEinsOptionen1222.jsx": ".875rem .75rem .75rem .9375rem .8125rem .75rem .75rem .8125rem .75rem .875rem",
  "modules/planspiel1215/host/einstellen/einfach1222/stil.js": "1rem",
  "modules/planspiel1215/host/plan1222/ablaeufe/ansicht/ablaeufe.css": "1rem",
  "modules/planspiel1215/host/plan1222/ville-chiffres/ansicht.js": ".9375rem",
  "modules/planspiel1215/host/plan1222/ville-chiffres/ansicht2.js": ".875rem",
  "modules/planspiel1215/host/plan1222/ville-entscheidungen/malen.js": "1.25rem .875rem .75rem .8125rem 1.25rem",
  "modules/planspiel1215/host/plan1222/ville-fristen/stil.js": "1rem",
  "modules/planspiel1215/host/plan1222/ville-modi/stil.js": ".875rem 1.125rem .9375rem .8125rem 1.375rem .8125rem .875rem .8125rem .75rem .8125rem .8125rem .8125rem .8125rem .8125rem",
  "modules/planspiel1215/host/plan1222/ville-passation/stil.js": ".9375rem 1.0625rem 1rem .875rem .8125rem .875rem .875rem .8125rem .8125rem",
  "modules/planspiel1215/host/plan1222/ville-propagation/stil.js": ".875rem .9375rem .875rem .8125rem .8125rem .875rem .875rem .875rem .875rem .75rem",
  "modules/planspiel1215/lesen/innen/modell1222/bild/stil.js": ".5625rem",
  "modules/planspiel1215/host/plan1222/wirtschaft/Mehrkosten.jsx": ".8125rem .75rem .875rem .8125rem 1rem",
  "modules/planspiel1215/host/plan1222/zugang/teil.js": "0.71875rem",
});
const schriftErlaubt = (datei, stelle) => SCHRIFT_ERLAUBT.some((x) => x.datei === datei && (!x.stelle || stelle.includes(x.stelle)));

// ------------------------------------------------------------
//  ③ L'ANGLAIS
// ------------------------------------------------------------
// Mots d'interface anglais SANS homonyme allemand courant (« Details », « Optional », « Upload », « Status », « Team »,
// « Export », « Filter », « Start » sont de l'allemand et ne sont pas jugés).
const EN = "Loading|Cancel|Delete|Submit|Retry|Save|Saving|Saved|Close|Back|Next|Previous|Search|Settings|Download|Confirm|Failed|Success|Warning|Please|Unknown|Yes|None|Add|Remove|Send|Open|Show|Hide|More|Less|Select|Choose|Done|Continue|Refresh|Reload|Invalid|Required|Today|Tomorrow|Yesterday|Week|Month|Year|Empty|Nothing|Something went wrong|Not found|No data|No results|Click|Copy|Copied|Untitled|Overview|Logout|Sign in|Sign out|Password|Error";
const EN_RE = new RegExp(`(?:>\\s*|(?:placeholder|title|aria-label|alt)="|\\btt\\(\\s*")(${EN})\\b(?![-–.:]?\\p{Ll})`, "gu");
/** Les fautes ③ d'un texte source. */
export function englisch(src) {
  const s = ohneKommentare(src);
  const aus = [];
  for (const m of s.matchAll(EN_RE)) {
    const nach = s.slice(m.index + m[0].length, m.index + m[0].length + 30);
    if (/^\s*[(.[]/.test(nach) || /^\s*(?:[=!&|?]|[<>]=?\s*[\w("'`])/.test(nach)) continue;   // du code (Date.now(), a > Map…), pas du texte
    aus.push({ zeile: zeileVon(s, m.index), stelle: (m[0] + nach).slice(0, 60) });
  }
  return aus;
}

describe("① aucun message technique brut à l'écran", () => {
  it("TÉMOIN : le détecteur attrape les trois formes et laisse passer la phrase traduite", () => {
    expect(rohMeldungen("catch (e) { setFehler(e.message); }")).toHaveLength(1);
    expect(rohMeldungen("catch (e) { setMeldung({ text: String((e && e.message) || e) }); }")).toHaveLength(1);
    expect(rohMeldungen("catch (e) { const m = (e && e.message) || String(e); setFehler(m); }")).toHaveLength(1);
    expect(rohMeldungen("return <p>{err.message}</p>;")).toHaveLength(1);
    expect(rohMeldungen("catch (e) { setFehler(fehlerKlartext(e.message)); }")).toHaveLength(0);
    expect(rohMeldungen("catch (e) { const m = fehlerKlartext((e && e.message) || String(e)); setFehler(m); }")).toHaveLength(0);
    expect(rohMeldungen("catch (e) { toast(e.message, 'err'); }")).toHaveLength(0);
    expect(rohMeldungen("p.catch((e) => { console.warn(e.message); }); setTimeout(() => x(e.message), 1);")).toHaveLength(0);
  });
  it("dans tout src (hors paie) : aucun", () => {
    const fautes = [];
    for (const f of dateien(SRC, /\.(js|jsx)$/)) {
      const x = rel(f);
      for (const z of rohMeldungen(fs.readFileSync(f, "utf8"))) if (!erlaubt(x, z.stelle)) fautes.push(`${x}:${z.zeile} ${z.stelle}`);
    }
    expect(fautes, "un e.message brut atteint l'écran — le faire passer par fehlerKlartext").toEqual([]);
  });
  it("les exceptions nommées existent encore et contiennent bien ce qu'elles excusent", () => {
    for (const x of ROH_ERLAUBT) {
      const treffer = rohMeldungen(fs.readFileSync(path.join(SRC, x.datei), "utf8")).filter((z) => z.stelle.includes(x.stelle));
      expect(treffer.length, `${x.datei} « ${x.stelle} » : plus rien à excuser — retirer l'exception`).toBe(1);
    }
  });
});

describe("② aucune taille de police hors de l'échelle --fs-* (rem, pt, raccourci font:)", () => {
  it("TÉMOIN : le détecteur attrape rem, pt et px dans font:, laisse passer em, les jetons et le pt d'impression", () => {
    expect(schriftFehler(".a{font-size:.8rem}")).toHaveLength(1);
    expect(schriftFehler('x = { fontSize: "1.5rem" }')).toHaveLength(1);
    expect(schriftFehler(".a{font-size:8pt}")).toHaveLength(1);
    expect(schriftFehler(".a{font-size:8pt}", { druck: true })).toHaveLength(0);
    expect(schriftFehler('"font:700 10px/16px system-ui"')).toHaveLength(1);
    expect(schriftFehler('"font:700 var(--fs-xxs,10px)/16px system-ui"')).toHaveLength(0);
    expect(schriftFehler(".a{font-size:.85em}.b{font-size:var(--fs-md)}")).toHaveLength(0);
  });
  it("dans tout src (hors paie) : aucune", () => {
    const fautes = [];
    for (const f of dateien(SRC, /\.(js|jsx|css)$/)) {
      const x = rel(f);
      const l = schriftFehler(fs.readFileSync(f, "utf8"), { druck: DRUCK(x) });
      if (l.length && STADT_1222[x] === l.map((z) => z.stelle.replace("font-size:", "")).join(" ")) continue;
      for (const z of l) if (!schriftErlaubt(x, z.stelle)) fautes.push(`${x}:${z.zeile} ${z.stelle}`);
    }
    expect(fautes, "une taille hors de l'échelle : prendre le palier var(--fs-*) le plus proche").toEqual([]);
  });
  it("chaque exception à la ligne excuse encore exactement une faute", () => {
    for (const x of SCHRIFT_ERLAUBT.filter((e) => e.stelle)) {
      const treffer = schriftFehler(fs.readFileSync(path.join(SRC, x.datei), "utf8")).filter((z) => z.stelle.includes(x.stelle));
      expect(treffer.length, `${x.datei} « ${x.stelle} » : plus rien à excuser — retirer l'exception`).toBe(1);
    }
  });
  it("STADT_1222 : chaque fichier nommé porte encore exactement ses tailles, sinon la ligne se retire", () => {
    for (const [datei, erwartet] of Object.entries(STADT_1222)) expect(schriftFehler(fs.readFileSync(path.join(SRC, datei), "utf8")).map((z) => z.stelle.replace("font-size:", "")).join(" "), datei).toBe(erwartet);
  });
  it("index.css est bien une feuille morte (chargée nulle part) — sinon son exception tombe", () => {
    const lecteurs = dateien(SRC, /\.(js|jsx|html)$/).filter((f) => /import\s+["'][^"']*index\.css["']|href=["'][^"']*index\.css/.test(fs.readFileSync(f, "utf8")));
    const html = fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf8");
    expect(lecteurs).toEqual([]);
    expect(html).not.toMatch(/index\.css/);
  });
});

describe("③ aucun mot d'interface anglais à l'écran", () => {
  it("TÉMOIN : le détecteur attrape texte, attribut et tt(), laisse passer l'allemand et le code", () => {
    expect(englisch("<button>Cancel</button>")).toHaveLength(1);
    expect(englisch('<input placeholder="Search" />')).toHaveLength(1);
    expect(englisch('tt("Something went wrong")')).toHaveLength(1);
    expect(englisch("<button>Abbrechen</button>")).toHaveLength(0);
    expect(englisch('tt("Details ansehen") tt("Upload fehlgeschlagen")')).toHaveLength(0);
    expect(englisch("if (a > Date.now()) return;")).toHaveLength(0);
  });
  it("dans tous les écrans (hors paie) : aucun", () => {
    const fautes = [];
    for (const f of dateien(SRC, /\.jsx$/)) for (const z of englisch(fs.readFileSync(f, "utf8"))) fautes.push(`${rel(f)}:${z.zeile} ${z.stelle}`);
    expect(fautes, "un mot anglais à l'écran — l'écrire en allemand").toEqual([]);
  });
});

// ------------------------------------------------------------
//  ④ LE RENDU
// ------------------------------------------------------------
vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const GIFT = /\bundefined\b|\bNaN\b|\[object Object\]|Invalid Date|>\s*null\s*<|\bnull h\b/;
describe("④ la Kette der Stunde ne montre aucun poison", () => {
  it("TÉMOIN : le détecteur attrape undefined, NaN, null, [object Object]", () => {
    for (const x of ["<b>undefined</b>", "<b>NaN h</b>", "<b>null</b>", "<i>[object Object]</i>", "<b>null h</b>"]) expect(GIFT.test(x), x).toBe(true);
    expect(GIFT.test("<b>nicht gemessen</b><b>1.052 h</b>")).toBe(false);
  });
  it("toutes les variantes (clés AUS / vérité / premium ; prod, relevée, rien lu ; plan non lu ; chargement)", async () => {
    const W = await import("../modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js");
    for (const karte of [{}, { "fix:stundenkette_wahrheit_1213": "an" }, { "fix:stundenkette_wahrheit_1213": "an", "zwilling:kette_premium_1213": "an" }, { "zwilling:kette_premium_1213": "an" }]) {
      vi.resetModules();
      const k = { "zwilling:stundenkette_1213": "an", ...karte };
      (await import("../data/backendFlag.js"))._readFromFuerBank(k);
      (await import("../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
      const woche = await import("../lib/woche.js");
      woche.setBestaetigungsTor(W.bestaetigungsTor()); woche.setDurchfuehrung({});
      const { StundenKetteAnsicht } = await import("../modules/zwillingRegler/components/StundenKette.jsx");
      const basis = { weeks: W.wochen(), lnState: W.lnState(), soll: { soll: [] }, stand: W.JETZT, zukunft: W.zukunft() };
      const welten = [{ ...basis, durch: {}, ist: {}, anwesen: {} }, { ...basis, ...W.erfasst() }, { ...basis, lnState: null }, { weeks: null }, null];
      for (const daten of welten) for (const faelle of [W.faelle(), null]) {
        const html = r(h(StundenKetteAnsicht, { daten, faelle, heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true })).replace(/<style>[\s\S]*?<\/style>/g, "");
        expect(GIFT.test(html), `${JSON.stringify(karte)} : ${(html.match(GIFT) || [])[0]}`).toBe(false);
      }
    }
  });
});
