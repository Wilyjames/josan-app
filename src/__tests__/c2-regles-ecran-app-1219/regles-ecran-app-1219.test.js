// ============================================================
//  C2-REGLES-ECRAN-APP (I162, compte 2, 19.12.2026) — BANC PERMANENT : les règles d'écran du Chef sur TOUTE l'app (src/**),
//  jugées sur les lignes que `git blame` attribue à COMPTE2. Le reste de l'app (compte 1) est nommé dans le rapport
//  docs/plan-1217/compte2/audit/REGLES-ECRAN-APP.md et corrigé par patch (besoins/I162), jamais ici.
//  Les chemins de paie sont ÉCARTÉS PAR LEUR NOM AVANT toute lecture (LOHN) : ce banc n'ouvre aucun fichier de paie.
//  Règles statiques (une ligne de source, hors commentaire) :
//   R-select : aucun `<select` ;  R-px : aucun px sauf 1px ;  R-h : aucune chaîne affichée « 8 h » / `${n} h` / `} h<` ;
//   R-motif : aucun motif d'absence (Urlaub, Krank, Krankmeldung…) dans une chaîne ou un texte JSX ;
//   R-montant : aucun montant de paie (Lohn/Stundensatz/Brutto/Netto + €), aucun € dans une vue MA ;
//   R-date : aucun `toISOString().slice(0, 10)` posé tel quel dans du JSX ;  aucun lookbehind.
//  Le rendu (dates ISO, motifs, villes, montants au profil Mitarbeiter) est jugé par la BUEHNE d'I132 dans le banc
//  d'I158 (c2-regles-ecran-1219) : ce banc-ci ne la rejoue pas.
//  Contre-épreuves : chaque règle est mutée → le contrôle rougit.
// ============================================================
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll } from "vitest";

const WURZEL = process.cwd();
export const LOHN = /(^|\/)(lohn[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$|\/modules\/lohn\/|\/lib\/lohn|(^|\/)lohnsaetze/i;
const MA = /^src\/(ma\/|modules\/(ma[A-Za-z0-9-]*|zeitMeldung|zwillingMa)\/|components\/Ma)/;
const PIN = /(^|\/)(App\.jsx|AssistentFrage\.jsx|ZwillingModulBand\.jsx|MeinZwilling\.jsx|LeitstandPremium\.jsx|planZwilling\.js|NetzCockpit\.jsx|KraftstoffLeitstand\.jsx)$/;
const PATCH = "docs/plan-1217/compte2/besoins/I162/ecran-regeln-1219.patch";

/** Toutes les sources de src/ (hors tests, hors paie : le filtre de nom passe AVANT la lecture). */
export function alleDateien() {
  const out = [];
  const gehen = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name); const rel = path.relative(WURZEL, p).split(path.sep).join("/");
      if (LOHN.test(rel)) continue;
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") gehen(p); continue; }
      // `.basis-entlasten-<pid>-…` : copie d'un instant du banc entlasten-1215, pas une source de l'app
      if (!e.name.startsWith(".basis-entlasten-") && /\.(m?js|jsx|css)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(rel);
    }
  };
  gehen(path.join(WURZEL, "src"));
  return out.sort();
}

/** Les fichiers que le compte 2 a touchés (seuls eux peuvent porter une ligne COMPTE2). */
export function c2Beruehrt() {
  const out = execFileSync("git", ["log", "--author=COMPTE2", "--name-only", "--format="], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20 });
  return new Set(out.split("\n").map((s) => s.trim()).filter(Boolean));
}

export function blame(datei) {
  const out = execFileSync("git", ["blame", "--line-porcelain", "--", datei], { cwd: WURZEL, encoding: "utf8", maxBuffer: 256 << 20 });
  const zeilen = []; let autor = null;
  for (const l of out.split("\n")) {
    if (l.startsWith("author ")) autor = l.slice(7);
    else if (l.startsWith("\t")) zeilen.push(autor);
  }
  return zeilen;
}

const kommentar = (t) => /^\s*(\/\/|\*|\/\*|\{\s*\/\*)/.test(t);
const MOTIF_TEXT = />[^<{]*\b(Urlaub|Krank|krank|Krankmeldung|Elternzeit|Sonderurlaub)\w*[^<{]*</;
const MOTIF_KETTE = /(["'`])[^"'`]*\b(Urlaub\w*|Krank\w*|krankgemeldet|krankgeschrieben|Krankmeldung|Elternzeit|Sonderurlaub|Mutterschutz)\b[^"'`]*\1/;
// « Gehalt » seul (Gehaltene = « tenues » n'est pas une paie)
const LOHNBETRAG = /\b(Lohn\w*|Stundensatz\w*|Brutto\w*|Netto\w*|Gehalt|Gehälter|Gehalts\w*)\b[^\n]*€|€[^\n]*\b(Lohn\w*|Stundensatz\w*|Brutto\w*|Gehalt|Gehälter|Gehalts\w*)\b/;

/** Contrôle d'UNE ligne de source. `datei` sert aux règles qui dépendent de la vue (MA). */
export function zeilePruefen(text, datei = "") {
  if (kommentar(text)) return [];
  const t = text.replace(/\s\/\/\s.*$/, "");
  const e = [];
  if (/<select\b/.test(t)) e.push("R-select");
  for (const m of t.match(/\b\d*\.?\d+px\b/g) || []) if (!/^(?:0*1|1\.0*)px$/.test(m)) { e.push(`R-px ${m}`); break; }
  const s = t.replace(/\bkey:\s*(["'`])[^"'`\n]*\1/g, "key:_").replace(/(["'`])\d+h\1\s*[:\]]/g, "_:").replace(/[!=]==?\s*(["'`])\d+h\1/g, "==_").replace(/(["'`])\d+h\1\s*[!=]==?/g, "_==").replace(/\bk\s*=\s*(["'`])\d+h\1/g, "k=_");
  const ohnePfad = s.replace(/\sd=\{`M[^`]*`\}/g, "");   // 98ae6366d8c : dans un tracé SVG (d={`M…`}), « h » est une ligne horizontale, jamais une heure
  if (/["'`>]\s*\d+(?:[,.]\d+)?\s?h\b(?![äöüß])(?!["'`]\s*[:\]])|\$\{[^}]+\}\s?h\b(?![äöüß])|\}\s?h\s*</.test(ohnePfad)) e.push("R-h");
  if (MOTIF_TEXT.test(t) || MOTIF_KETTE.test(t)) e.push("R-motif");
  if (LOHNBETRAG.test(t) || (MA.test(datei) && /€|\bEUR\b/.test(t))) e.push("R-montant");
  if (/\{[^}]*toISOString\(\)\.slice\(0,\s*10\)[^}]*\}\s*</.test(t)) e.push("R-date");
  if (/\(\?<[!=]/.test(t)) e.push("lookbehind");
  return e;
}

/** Textes du compte 1 posés dans une ligne que le compte 2 a touchée ailleurs (git blame attribue la LIGNE entière) : nommés à
 *  l'octet, un fichier, une fois. Le reste de la ligne est jugé comme toujours.
 *  M9 KRANKOFFEN (30.11, clé plan:krank_offen_hinweis_1130) ; ligne reprise par C2-SPERRE (65c634ae928) pour les Nachweise. */
export const COMPTE1_TEXT = { "src/legacy/App.jsx": ['title={tt("Krankmeldung noch nicht entschieden — nur ein Hinweis, keine Sperre")}'] };
export const ohneCompte1 = (z, d) => (COMPTE1_TEXT[d] || []).reduce((t, x) => t.replace(x, () => ""), z);

/** 23.12 (h97b) — LA CHOSE, pas le motif d'une personne : un droit, un document, un écran ou une règle qui portent ce mot dans leur nom.
 *  La règle protège la raison de l'absence de QUELQU'UN ; ces textes n'en disent aucune. Nommés à l'octet, un fichier ; le reste de la
 *  ligne est jugé comme toujours, et un texte de plus reste rouge. */
const H = "src/modules/planspiel1215/host/plan1222/heute/";
export const SACHE_TEXT = {
  "src/lib/assistent/wissen/fragen/folgen.js": ['"Den Urlaubsanspruch bei jeder Person eintragen."'],
  [H + "titel1223.js"]: ['"Glocke: Krankmeldung fehlt"', '"Krankmeldung ohne AU — Server-Erinnerungen 3/7/14 Tage": "Krankmeldung ohne AU: Erinnerung nach 3, 7 und 14 Tagen"', '"Urlaub oder Ausfall ohne Grund -> Ersatzleute nach Wirkung zeigen": "Urlaub oder Ausfall: passenden Ersatz zeigen"'],
  [H + "worteTitel1223.js"]: ['"Krankmeldung ohne AU — Server-Erinnerungen 3/7/14 Tage": "Krankmeldung ohne Bescheinigung: Erinnerung nach 3, 7 und 14 Tagen"', '"Urlaub oder Ausfall ohne Grund -> Ersatzleute nach Wirkung zeigen": "Urlaub oder Ausfall: beste Ersatzleute zuerst zeigen"', '"Urlaubsanspruch aus der Fiche übernehmen": "Urlaubsanspruch aus der Akte übernehmen"'],
  // le compte (jours restants), jamais une absence ni sa raison
  "src/modules/planspiel1215/lesen/innen/modell1222/domaenen/mitarbeiter.js": ['`Urlaub: ${NG}`', '`Urlaub: ${ZU}`', '`Urlaubsanspruch: ${LEER}`', '`Urlaub ${r.jahr}: noch ', '"Urlaubsanspruch eintragen"'],
  "src/modules/planspielFassung/direkt/form/leerGrund.js": ["'Hierher kommen Krankheit, Panne und Planänderung, sobald sie eingetragen sind.'"],
  "src/modules/projekte/lnVersand/LnVersandSchirm.jsx": ["Ist die zuständige Person im Urlaub oder krank und die Vertretung auch nicht bereit, sendet das LN-Management. Der genehmigte Urlaub wird von selbst gelesen"],
  "src/modules/signale1216/signalStandard.js": ['urlaubverw: "Urlaub öffnen"'],
  // l'écran où l'on décide, la sorte de papier qui attend : sans nom de personne
  "src/modules/planspiel1215/host/plan1222/hand/handgriffe/buero.js": ['"Urlaub und Krankmeldung werden im Schirm „Anträge“ entschieden, dort wirkt die Entscheidung auch auf den Plan."'],
  "src/modules/planspiel1215/lesen/innen/modell1222/domaenen/signale.js": ['"Urlaub"], [/krank/i, "Krankmeldung"]'],
};
export const ohneSache = (z, d) => (SACHE_TEXT[d] || []).reduce((t, x) => t.replace(x, () => "_"), z);

const STAND = { dateien: [], c2: [], kandidaten: 0 };
beforeAll(() => {
  STAND.dateien = alleDateien();
  const c2 = c2Beruehrt();
  for (const d of STAND.dateien) {
    const zeilen = fs.readFileSync(path.join(WURZEL, d), "utf8").split("\n");
    const treffer = zeilen.map((z, i) => [i, zeilePruefen(ohneCompte1(z, d), d)]).filter(([, e]) => e.length);
    STAND.kandidaten += treffer.length;
    if (!treffer.length || !c2.has(d)) continue;
    const autoren = blame(d);
    for (const [i] of treffer) if (autoren[i] === "COMPTE2") { const e = zeilePruefen(ohneSache(ohneCompte1(zeilen[i], d), d), d); if (e.length) STAND.c2.push(`${d}:${i + 1} · ${e.join(" ; ")}`); }
  }
}, 600000);

describe("C2-REGLES-ECRAN-APP · les règles d'écran du Chef sur toute l'app, lignes du compte 2", () => {
  it("périmètre : toute l'app (≥ 3000 sources), aucune de paie", () => {
    expect(STAND.dateien.length).toBeGreaterThanOrEqual(3000);
    expect(STAND.dateien.filter((d) => LOHN.test(d))).toEqual([]);
    expect(STAND.kandidaten).toBeGreaterThan(0);   // le scan voit bien les lignes du compte 1 (nommées dans le rapport)
  });

  it("aucune ligne COMPTE2 ne viole une règle d'écran (select, px, h, motif, montant, date, lookbehind)", () => {
    expect(STAND.c2).toEqual([]);
  });

  it("les textes nommés du compte 1 existent une fois, et n'excusent qu'eux-mêmes", () => {
    for (const [d, l] of Object.entries(COMPTE1_TEXT)) {
      const s = fs.readFileSync(path.join(WURZEL, d), "utf8");
      for (const x of l) {
        expect(s.split(x).length - 1, x).toBe(1);
        expect(zeilePruefen(ohneCompte1(`<i ${x}/>`, d), d)).toEqual([]);
        expect(zeilePruefen(ohneCompte1(`<i ${x}/><b>Krank</b>`, d), d)).toContain("R-motif");
        expect(zeilePruefen(ohneCompte1(`<i ${x}/>`, "src/x.jsx"), "src/x.jsx")).toContain("R-motif");
      }
    }
  });

  it("les choses nommées existent une fois, et n'excusent qu'elles-mêmes", () => {
    for (const [d, l] of Object.entries(SACHE_TEXT)) {
      const s = fs.readFileSync(path.join(WURZEL, d), "utf8");
      for (const x of l) expect(s.split(x).length - 1, x).toBe(1);
      expect(zeilePruefen(ohneSache(`  a: ${l[0]}, b: "Krank gemeldet"`, d), d), d).toContain("R-motif");
    }
  });

  it("le patch du compte 1 (besoins/I162) existe et ne touche ni la paie ni un fichier épinglé", () => {
    const p = fs.readFileSync(path.join(WURZEL, PATCH), "utf8");
    const dateien = [...p.matchAll(/^diff --git a\/(\S+) b\//gm)].map((m) => m[1]);
    expect(dateien.length).toBeGreaterThanOrEqual(8);
    expect(dateien.filter((d) => LOHN.test(d) || /^docs\/schalter\/lohn-/.test(d))).toEqual([]);
    expect(dateien.filter((d) => PIN.test(d))).toEqual([]);
    expect(p).not.toMatch(/\(\?<[!=]/);
  });

  it("contre-épreuves : chaque règle mutée rougit, les clés internes restent vertes", () => {
    expect(zeilePruefen("  return <select value={x}>")).toContain("R-select");
    expect(zeilePruefen('  style={{ padding: "12px" }}').some((x) => x.startsWith("R-px"))).toBe(true);
    expect(zeilePruefen(".x{border:1px solid}")).toEqual([]);
    expect(zeilePruefen("  const t = `${n} h`;")).toContain("R-h");
    expect(zeilePruefen("  <b>{fmtH(m)} h</b>")).toContain("R-h");
    expect(zeilePruefen("  <path d={`M${x} ${y}h${b}L${u}h11z`} />")).not.toContain("R-h");
    expect(zeilePruefen("  <path d={`M${x} ${y}h11z`} /><b>{fmtH(m)} h</b>")).toContain("R-h");   // l'heure à côté du tracé reste vue
    expect(zeilePruefen("  const t = `${n} hängen daran`;")).toEqual([]);   // « \\b » ne connaît pas l'umlaut : « hängen » n'est pas une heure
    expect(zeilePruefen('  if (k === "24h") return 1;')).toEqual([]);
    expect(zeilePruefen('  if (k === "jetzt") k = "24h";')).toEqual([]);
    expect(zeilePruefen("  <span>Krank</span>")).toContain("R-motif");
    expect(zeilePruefen('  const t = "Urlaub genehmigt";')).toContain("R-motif");
    expect(zeilePruefen('  if (art === "urlaub") n++;')).toEqual([]);
    expect(zeilePruefen("  const t = `Lohn ${x} €`;")).toContain("R-montant");
    expect(zeilePruefen('  <b>{betrag} €</b>', "src/modules/maHeute/X.jsx")).toContain("R-montant");
    expect(zeilePruefen('  <b>{kosten} €</b>', "src/modules/v2/arbeit/x.js")).toEqual([]);
    expect(zeilePruefen('  g("leistung_gehalten", "Gehaltene Leistungen"), g("kosten_eur", "Kosten", "€")')).toEqual([]);
    expect(zeilePruefen("  const t = `Gehalt ${x} €`;")).toContain("R-montant");
    expect(zeilePruefen("  <i>{d.toISOString().slice(0, 10)}</i>")).toContain("R-date");
    expect(zeilePruefen("  const r = /(?" + "<!a)b/;")).toContain("lookbehind");
    expect(zeilePruefen("  // <select> 12px 8 h Krank")).toEqual([]);
  });
});
