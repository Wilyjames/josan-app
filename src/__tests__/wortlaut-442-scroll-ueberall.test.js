// ============================================================
//  WORTLAUT 442 et 443 (07.10.2026, le propriétaire) : « meme a josan denkt
//  mit...il doit avoir partout un system pour scroller...de tell en sorte
//  que tout aie une taille standart et ne devient pas indefiniment long... »
//  et « mais tout doit etre premium ultra beau et raffiné ».
//
//  Le banc garde la forme, pas le pixel. Pour chaque corps de l inventaire
//  (docs/AUTOPILOT/SCROLL-442-INVENTAR.md) : une hauteur maximale en vh
//  plafonnee en px et un defilement vertical, au bureau (min-width:621px)
//  ET au telephone (max-width:620px), la borne du telephone etant plus haute
//  en vh ; l en-tete vit hors du corps dans la source du composant ; le bloc
//  ne parle qu en jetons.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import { css } from "../styles.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

const DEBUT = css.lastIndexOf("/*", css.indexOf("WORTLAUT 442 et 443 . 07.10.2026"));
const FIN = css.indexOf("/* ---- fin WORTLAUT 442 et 443 ---- */");
const BLOC = DEBUT > -1 && FIN > DEBUT ? css.slice(DEBUT, FIN) : "";

/** Le corps d une regle @media du bloc, accolades equilibrees. */
function media(kopf) {
  const i = BLOC.indexOf(kopf + "{");
  if (i < 0) return "";
  let tiefe = 0;
  for (let j = i + kopf.length; j < BLOC.length; j++) {
    if (BLOC[j] === "{") tiefe++;
    else if (BLOC[j] === "}") { tiefe--; if (tiefe === 0) return BLOC.slice(i + kopf.length + 1, j); }
  }
  return "";
}

/** Les regles d un corps de media : [selecteurs[], declarations]. */
function regeln(koerper) {
  const out = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(koerper))) out.push([m[1].split(",").map((s) => s.trim()), m[2]]);
  return out;
}

function grenze(koerper, sel) {
  const r = regeln(koerper);
  const hoehe = r.filter(([s, d]) => s.includes(sel) && /max-height:min\(\d+vh,\d+px\)/.test(d));
  const roll = r.filter(([s, d]) => s.includes(sel) && /overflow-y:auto/.test(d));
  const m = hoehe.length ? hoehe[hoehe.length - 1][1].match(/max-height:min\((\d+)vh,(\d+)px\)/) : null;
  return { vh: m ? Number(m[1]) : null, px: m ? Number(m[2]) : null, rollt: roll.length > 0 };
}

// Le corps, et dans quel composant son en-tete le precede, hors du corps.
const KOERPER = [
  { sel: ".jd-band .jd-liste", datei: "src/modules/smart/components/JosanBand.jsx", kopf: 'className="jd-kopf"', liste: 'className="jd-liste"' },
  { sel: ".lage-liste", datei: "src/modules/smart/components/Lage.jsx", kopf: 'className="lage-tabs"', liste: 'className="jd-liste lage-liste"' },
  { sel: ".kp>.kp-liste", datei: "src/components/Kompass.jsx", kopf: 'className="kp-h"', liste: 'className="kp-liste"' },
  { sel: ".ef-liste", datei: "src/modules/koordination/components/Entscheidungsfeld.jsx", kopf: 'className="ef-kopf"', liste: 'className="ef-liste"' },
  { sel: ".nc-body", datei: "src/modules/notifications/components/NotificationCenter.jsx", kopf: 'className="nc-head"', liste: 'className="nc-body"' },
  { sel: ".vlf-koerper", datei: "src/modules/verlauf/components/VerlaufView.jsx", kopf: 'className="vlf-zahl fns"', liste: 'className="vlf-koerper"' },
  { sel: ".jaa-liste", datei: "src/modules/assistent/components/AuftraegeListe.jsx", kopf: 'className="jaa-kopf"', liste: 'className="jaa-liste"' },
  { sel: ".ja-karten", datei: "src/modules/assistent/components/AssistentFrage.jsx", kopf: 'className="ja-block-t"', liste: 'className="ja-karten"' },
  { sel: ".ja-namen", datei: "src/modules/assistent/components/AssistentFrage.jsx", kopf: 'className="ja-block-t"', liste: 'className="ja-namen"' },
  { sel: ".ja-liste", datei: "src/modules/assistent/components/AssistentFrage.jsx", kopf: 'className="ja-reiter"', liste: 'className="ja-liste"' },
  { sel: ".kat-liste", datei: "src/modules/smart/components/KatalogSchirm.jsx", kopf: 'className="kat-gruppe-titel"', liste: 'className="kat-liste"' },
  { sel: ".wb-liste", datei: "src/modules/smart/components/WoerterbuchSchirm.jsx", kopf: 'className="wb-h"', liste: 'className="wb-liste"' },
  // Wortlaut 457 (08.10.2026) : l ecran Material, le bandeau des manques.
  { sel: ".mat-engpass-grid", datei: "src/legacy/App.jsx", kopf: 'className="mat-engpass-h"', liste: 'className="mat-engpass-grid"' },
  // Wortlaut 462 (08.10.2026) : les protocoles et journaux.
  { sel: ".dka-versionen", datei: "src/modules/dateien/components/DokumentAnsicht.jsx", kopf: '{tt("Versionen")} <span className="dka-zahl">', liste: 'className="dka-versionen"' },
  { sel: ".dka-liste", datei: "src/modules/dateien/components/DokumentAnsicht.jsx", kopf: '{tt("Verlauf dieses Dokuments")} <span className="dka-zahl">', liste: 'className="dka-liste"' },
  { sel: ".dg-err-liste", datei: "src/modules/diagnose/components/DiagnoseView.jsx", kopf: 'className="dg-err-zahl fns"', liste: 'className="dg-err-liste"' },
  { sel: ".ze-historie .ze-liste", datei: "src/modules/zeitbefund/components/Zeiterfassung.jsx", kopf: '{tt("Journal")}{!h.verlaufUnbekannt', liste: 'className="ze-liste"' },
  { sel: ".table-scroll.mv-journal-wrap", datei: "src/modules/material/components/MaterialVerfolgung.jsx", kopf: '{tt("JOURNAL — MATERIALBEWEGUNGEN")} ({journal.length})', liste: 'mv-journal-wrap' },
  { sel: ".aufg-d-verlauf>ol", datei: "src/modules/todo/components/AufgabePanel.jsx", kopf: '{tt("Verlauf")}{lauf.length ?', liste: "<ol>" },
  { sel: ".ckl-versionen", datei: "src/modules/projekte/components/Checkliste.jsx", kopf: '{tt("Versionen dieser Checkliste")}{kette && kette.length ?', liste: 'className="ckl-versionen"' },
  { sel: ".fp-hist", datei: "src/modules/fuhrpark/components/FuhrparkBereich.jsx", kopf: '{tt("Historie")} ({eintraege.length})', liste: 'className="fp-hist"' },
  { sel: ".kf-saldozeile-verlauf", datei: "src/modules/kraftstoff/components/LeitstandBelege.jsx", kopf: '{tt("Verlauf")} ({s.bewegungen.length})', liste: 'className="kf-saldozeile-verlauf"' },
];

describe("Wortlaut 457 · Material : une ligne par materiel, le detail au depli", () => {
  it("chaque manque est un depliant dont la ligne dit le nom et ce qui manque", () => {
    const app = lies("src/legacy/App.jsx");
    const i = app.indexOf('className="mat-engpass-grid"');
    const stueck = app.slice(i, app.indexOf("</details>", i) + 10);
    expect(stueck).toMatch(/<details key=\{i\} className="mat-engpass-card"/);
    expect(stueck).toMatch(/<summary className="mat-engpass-zeile"><b>\{e\.name\}<\/b><span className="mat-engpass-kurz">/);
  });
  it("la ligne tient sur une ligne, aux jetons", () => {
    expect(BLOC).toMatch(/\.mat-engpass-zeile>b\{[^}]*white-space:nowrap/);
    expect(BLOC).toMatch(/\.mat-engpass,\[data-theme=dark\] \.mat-engpass\{background:var\(--flaeche\)/);
  });
});

describe("Wortlaut 442 et 443 · un defilement partout, une taille standard", () => {
  it("le bloc existe, en dernier, apres WORTLAUT 437", () => {
    expect(BLOC.length, "bloc WORTLAUT 442 et 443 introuvable").toBeGreaterThan(0);
    expect(DEBUT).toBeGreaterThan(css.indexOf("fin WORTLAUT 437"));
  });

  const BUERO = media("@media (min-width:621px)");
  const TELEFON = media("@media (max-width:620px)");

  for (const k of KOERPER) {
    it(k.sel + " : borne et defile au bureau et au telephone", () => {
      const b = grenze(BUERO, k.sel);
      const t = grenze(TELEFON, k.sel);
      expect(b.vh, k.sel + " sans max-height au bureau").not.toBeNull();
      expect(b.rollt, k.sel + " sans overflow-y:auto au bureau").toBe(true);
      expect(t.vh, k.sel + " sans max-height au telephone").not.toBeNull();
      expect(t.rollt, k.sel + " sans overflow-y:auto au telephone").toBe(true);
      expect(t.vh, k.sel + " : la borne du telephone doit etre plus haute en vh").toBeGreaterThanOrEqual(b.vh);
    });

    it(k.sel + " : l en-tete precede le corps et n est pas dedans", () => {
      const src = lies(k.datei);
      const iKopf = src.indexOf(k.kopf);
      const iListe = src.indexOf(k.liste, iKopf);
      expect(iKopf, k.kopf + " absent de " + k.datei).toBeGreaterThan(-1);
      expect(iListe, k.liste + " absent de " + k.datei).toBeGreaterThan(iKopf);
    });
  }

  it("le voile est un seul degrade aux jetons", () => {
    expect(BLOC).toMatch(/--voile-fin:linear-gradient\(to bottom,var\(--flaeche\) calc\(100% - var\(--sp-5\)\),transparent\)/);
    expect((BLOC.replace(/\/\*[\s\S]*?\*\//g, "").match(/gradient\(/g) || []).length).toBe(1);
  });

  it("la recette : barre fine aux jetons, voile de fin de liste, gouttiere stable", () => {
    for (const m of [BUERO, TELEFON]) {
      expect(m).toMatch(/scrollbar-width:thin/);
      expect(m).toMatch(/scrollbar-color:var\(--linie-stark\) transparent/);
      expect(m).toMatch(/overscroll-behavior:auto/);
      expect(m).toMatch(/scrollbar-gutter:stable/);
      expect(m).toMatch(/mask-image:var\(--voile-fin\)/);
    }
  });

  it("charte 453 : le glissement respecte prefers-reduced-motion", () => {
    expect(media("@media (prefers-reduced-motion:no-preference)")).toMatch(/\.ef-liste[^{]*\{scroll-behavior:smooth\}/);
    expect(media("@media (prefers-reduced-motion:reduce)")).toMatch(/\.ef-liste[^{]*\{scroll-behavior:auto\}/);
    // aucun corps ne s anime hors de cette garde
    expect(BLOC.replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/animation|transition/);
  });

  it("le papier ne defile pas : tout se deplie a l impression", () => {
    const p = media("@media print");
    expect(p).toMatch(/max-height:none;overflow:visible/);
  });

  it("jetons seulement : ni couleur en dur, ni !important, ni interpolation", () => {
    const code = BLOC.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(code).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(code).not.toMatch(/rgba?\(/);
    expect(code).not.toMatch(/!important/);
    expect(code).not.toMatch(/\$\{/);
  });

  it("443 : la graisse 900 n existe plus sur ces blocs, les pastilles perdent leur aplat", () => {
    expect(BLOC).toMatch(/\.wb-t,\.lma-t\{font-weight:var\(--fw-stark\)\}/);
    expect(BLOC).toMatch(/\.ef-chip,\[data-theme=dark\] \.ef-chip\{[^}]*background:none[^}]*text-transform:uppercase/);
    expect(BLOC).toMatch(/\.ef-zahl,\[data-theme=dark\] \.ef-zahl\{[^}]*background:none/);
    expect(BLOC).toMatch(/\.kat-marke,\.kat-hinweis\{[^}]*background:none/);
  });
});
