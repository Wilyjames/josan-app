// ============================================================
//  css:v2_mz_heute_1221 (K-MZ-CSS, compte 3, 21.12.2026) — « Heute zuerst » lisible. Banc serveur (le banc Chromium mesure).
//   ① AUS (absente, « aus », « AN », true, "", « ein », illisible) : le rendu À L'OCTET du code d'avant le lot — calculé depuis
//      HeuteZuerst.jsx moins ses compléments connus (_mz01Komplemente.js), importé et rendu dans le même processus ;
//   ② AN : un en-tête par état (jamais « überfällig · » répété), le détail au clic (Ergebnis), « + n weitere » au-delà de 5,
//      une ligne discrète, l'alarme réelle en haut et jamais repliée ; rien du concept retiré (chaque texte d'hier présent) ;
//   ③ CSS : jetons de l'app, aucune unité px hors 1px, titre ≤ var(--fs-md), barre fine aux jetons --linie/--flaeche ;
//      pas de select, pas de lookbehind ;
//   ④ contre-épreuves : chaque garde voit la faute qu'elle doit voir.
//  DONNÉES INVENTÉES. Aucune paie.
// ============================================================
import { basisOrdner } from "../../../../__tests__/_basisDatei.js";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import { vorher } from "../../ansicht/ueberwachung/__tests__/_komplemente.js";
import { HZ_DATEI, HZ_KOMPLEMENTE } from "../../../../__tests__/c3-mz01-1219/_mz01Komplemente.js";
import * as Jetzt from "../HeuteZuerst.jsx";
import { HEUTE1221_CSS, GRUPPE_MAX, kurzFrist, gruppen, heute1221An, V2_MZ_HEUTE_1221 } from "../heute1221.jsx";
import { FAELLE, AUS_WERTE, setzen, zuruecksetzen, rendu } from "./_heute1221Daten.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const QUELLE = fs.readFileSync(path.join(WURZEL, HZ_DATEI), "utf8");
const NEU = fs.readFileSync(path.join(WURZEL, "src/modules/v2/audit104/heute1221.jsx"), "utf8");
const MEINE = HZ_KOMPLEMENTE.filter(([neu]) => neu.includes("heute1221") || neu.includes("HeuteZuerst1221"));
const BASIS = basisOrdner();
const VORHER_DATEI = path.join(WURZEL, "src/modules/v2/audit104", `.hz-vorher-1221-${process.pid}.jsx`);
let Vorher = null;
beforeAll(async () => {
  const __p = BASIS.datei(path.relative(WURZEL, VORHER_DATEI), vorher(QUELLE, MEINE, "HeuteZuerst.jsx"));   // C2 22.12 : copie hors de src/ (outil commun _basisDatei.js)
  Vorher = await import(/* @vite-ignore */ __p);
});
afterAll(() => BASIS.weg());
afterEach(zuruecksetzen);
const sichtbar = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");

describe("① AUS = le code d'avant le lot, à l'octet", () => {
  it("les compléments du lot sont 2, dans la liste fermée de mz01 ; ôtés, le fichier redevient celui d'avant (même nombre de lignes)", () => {
    expect(MEINE).toHaveLength(2);
    expect(vorher(QUELLE, MEINE).split("\n")).toHaveLength(QUELLE.split("\n").length);
    expect(vorher(QUELLE, MEINE)).not.toContain("heute1221");
  });
  it("la clé lit « an » seulement", () => {
    for (const w of AUS_WERTE) { setzen(w); expect(heute1221An(), String(w)).toBe(false); }
    setzen("an"); expect(heute1221An()).toBe(true);
  });
  it("chaque valeur AUS, chaque cas inventé, bloc SUITE ET bloc d'hier : même HTML que le code d'avant", () => {
    for (const suite of ["an", undefined]) for (const w of AUS_WERTE) for (const [n, d] of Object.entries(FAELLE)) {
      setzen(w, { "concept:v2_audit_10_4_suite_1219": suite });
      expect(rendu(Jetzt, d), `${n} · ${String(w)} · suite ${suite}`).toBe(rendu(Vorher, d));
    }
  });
  it("contre-épreuve : clé AN → le code d'avant et l'actuel diffèrent (la preuve est sensible)", () => {
    setzen("an");
    expect(rendu(Jetzt, FAELLE.WIE_PROD)).not.toBe(rendu(Vorher, FAELLE.WIE_PROD));
    setzen("an", { "concept:v2_audit_10_4_suite_1219": undefined });   // le bloc d'hier (suite AUS) n'est pas touché par ce lot
    expect(rendu(Jetzt, FAELLE.WIE_PROD)).toBe(rendu(Vorher, FAELLE.WIE_PROD));
  });
});

describe("② AN : hiérarchie, rien de retiré", () => {
  const an = (d) => { setzen("an"); return rendu(Jetzt, d); };
  const aus = (d) => { setzen(undefined); return rendu(Jetzt, d); };
  it("le cas du Chef : un en-tête « Überfällig (n) », plus aucun « überfällig · » répété ; « Ergebnis » dans un <details>", () => {
    const html = an(FAELLE.WIE_PROD);
    const alt = aus(FAELLE.WIE_PROD);
    expect((sichtbar(alt).match(/überfällig ·/g) || []).length).toBeGreaterThanOrEqual(13);   // le défaut existe bien AUS
    expect(sichtbar(html)).not.toMatch(/überfällig ·|dringend ·/);
    const n = (html.match(/<li class="v2hz1221-punkt" data-art="[^"]*" data-zustand="ueberfaellig"/g) || []).length;
    expect(n).toBeGreaterThanOrEqual(13);
    expect(sichtbar(html).match(/Überfällig \((\d+)\)/)?.[1]).toBe(String(n));
    expect((html.match(/<h5 class="v2hz1221-kopf">Überfällig/g) || []).length).toBe(1);
    for (const m of html.matchAll(/Ergebnis/g)) expect(html.lastIndexOf("<details", m.index)).toBeGreaterThan(html.lastIndexOf("</details>", m.index));
  });
  it("au plus 5 lignes visibles par groupe, le reste derrière « + n weitere » ; l'alarme réelle en haut, hors de la zone, jamais repliée", () => {
    const html = an(FAELLE.DREISSIG);
    const s = sichtbar(html);
    expect(s).toMatch(/\+ \d+ weitere/);
    for (const g of html.matchAll(/<section class="v2hz1221-gruppe"[\s\S]*?<\/section>/g)) {
      const kopf = g[0].split('<details class="v2hz1221-mehr"')[0];
      expect((kopf.match(/<li /g) || []).length).toBeLessThanOrEqual(GRUPPE_MAX);
    }
    const alarm = html.indexOf('data-zustand="alarm"'), zone = html.indexOf('class="v2hz1221-zone"');
    expect(alarm).toBeGreaterThan(-1);
    expect(alarm).toBeLessThan(zone);
    expect(html).toContain('<h5 class="v2hz1221-kopf">Pflicht-Alarme (1)</h5>');   // le nombre d'hier (« Pflicht-Alarme: 1 ») porté par l'en-tête
    expect(sichtbar(html)).not.toContain("Pflicht-Alarme: 1");
  });
  it("« Kein Tagesziel » et « Pflicht-Alarme: keine » : UNE ligne discrète", () => {
    const html = an(FAELLE.WIE_PROD);
    expect(html).toMatch(/<p class="v2hz1221-leise" data-v2hz="leise">Tagesziel: nicht gelesen · Pflicht-Alarme: keine<\/p>/);
  });
  it("rien du concept retiré : chaque titre, échéance, résultat, fonction et chaque ligne d'hier se retrouvent AN", () => {
    for (const [n, d] of Object.entries(FAELLE)) {
      const neu = sichtbar(an(d));
      const knoten = aus(d).replace(/<style>[\s\S]*?<\/style>/g, "").split(/<[^>]+>/).map((x) => x.replace(/&amp;/g, "&"));
      const stuecke = knoten.flatMap((x) => x.split(/ · |: |·/)).map((x) => x.trim().replace(/^(überfällig|dringend)$/, "")).filter((x) => x.length > 2);
      expect(stuecke.length).toBeGreaterThan(20);
      for (const t of stuecke) expect(neu, `${n} : « ${t} »`).toContain(t);
    }
  });
  it("kurzFrist et gruppen (purs)", () => {
    expect(kurzFrist("bis Mo 21.12., 7:45 Uhr")).toBe("Mo 21.12., 7:45");
    expect(kurzFrist("Frist 13.12.2026")).toBe("13.12.2026");
    expect(kurzFrist("Frist: nicht gemessen")).toBe("Frist: nicht gemessen");
    expect(gruppen([{ key: 1, dringend: false }, { key: 2, art: "alarm", dringend: true }, { key: 3, dringend: true, ueberfaellig: true }, { key: 4, dringend: true }]).map((g) => g.zustand))
      .toEqual(["alarm", "ueberfaellig", "dringend", "offen"]);
  });
});

const CSS_PRUEFEN = (t) => {
  const f = [];
  for (const m of t.matchAll(/(\d*\.?\d+)px/g)) if (m[1] !== "1") f.push(`px : ${m[0]}`);
  for (const m of t.matchAll(/font-size:([^;}]+)/g)) if (!/^var\(--fs-(md|sm|xs|xxs|3xs)\)$/.test(m[1])) f.push(`taille : ${m[1]}`);
  for (const m of t.matchAll(/(?:^|[;{])\s*(?:color|background|border(?:-top)?|scrollbar-color|outline)\s*:([^;}]+)/g)) if (/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(m[1])) f.push(`couleur hors jeton : ${m[1]}`);
  if (/\(\?<[!=]/.test(t)) f.push("lookbehind");
  return f;
};
describe("③ CSS et source", () => {
  it("jetons de l'app, aucun px hors 1px, titre ≤ var(--fs-md), barre fine --linie/--flaeche, hauteur en dvh/rem", () => {
    expect(CSS_PRUEFEN(HEUTE1221_CSS)).toEqual([]);
    expect(HEUTE1221_CSS).toContain("scrollbar-width:thin;scrollbar-color:var(--linie) var(--flaeche)");
    expect(HEUTE1221_CSS).toMatch(/max-height:min\(\d+dvh,\d+rem\);overflow:auto/);
    expect(HEUTE1221_CSS).toMatch(/\.v2hz1221-titel\{[^}]*font-size:var\(--fs-sm\)/);
  });
  it("source : pas de select, pas de lookbehind, aucune I/O ; la clé est bien css:v2_mz_heute_1221", () => {
    expect(V2_MZ_HEUTE_1221).toBe("css:v2_mz_heute_1221");
    expect(NEU).not.toMatch(/<select|\(\?<[!=]|fetch\(|supabase|localStorage/);
    expect(QUELLE).not.toMatch(/\(\?<[!=]/);
  });
  it("la fiche existe : clé, Profil, Empfehlung: an", () => {
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/css-v2-mz-heute-1221.md"), "utf8");
    for (const t of ["css:v2_mz_heute_1221", "**Profil**", "Empfehlung: an"]) expect(f).toContain(t);
  });
});

describe("④ contre-épreuves", () => {
  it("le contrôle CSS voit un px, une taille hors jeton, une couleur en dur, un lookbehind", () => {
    expect(CSS_PRUEFEN(".a{padding:4px}")).toHaveLength(1);
    expect(CSS_PRUEFEN(".a{font-size:var(--fs-lg)}")).toHaveLength(1);
    expect(CSS_PRUEFEN(".a{color:#123456}")).toHaveLength(1);
    expect(CSS_PRUEFEN("/(?<=x)/")).toHaveLength(1);
    expect(CSS_PRUEFEN(".a{border:1px solid var(--linie)}")).toEqual([]);
  });
  it("un complément retiré de la liste → le code d'avant ne se calcule plus (le banc AUS tombe)", () => {
    expect(() => vorher(QUELLE.replace(MEINE[1][0], ""), MEINE)).toThrow(/0 fois/);
  });
  it("une étiquette répétée par ligne serait vue (« überfällig · » dans le rendu AN)", () => {
    setzen("an");
    const html = rendu(Jetzt, FAELLE.WIE_PROD).replace(/<span class="v2hz1221-titel">/g, '<span class="v2hz1221-titel">überfällig · ');
    expect(sichtbar(html)).toMatch(/überfällig ·/);
  });
});
