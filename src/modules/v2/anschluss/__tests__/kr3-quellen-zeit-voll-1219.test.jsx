// K-R3 (compte 3, LISTE-RESTE-V2-1218 §B R3 ; concept 13.3 l.949-958 ; étude-2 E2-519) — les sources et le temps à
// l'écran, complétés sous la clé concept:v2_quellen_zeit_voll_1219 (AUS).
//  ① AUS = bandeau identique À L'OCTET à la base CALCULÉE (K-EMPREINTES : merge-base avec origin/reprise/pose-1218-n-essai, rendue au
//     moment du banc par _basisAbdruck.js ; aucune empreinte figée, aucun sha), pour 5 scènes ; « aus », valeur inconnue = AUS. Contre-épreuve : AN → différent.
//  ② constat de la base : clé maxAlter AN, source lue il y a 48 Std. → AUCUN « veraltet » (jetzt manquant). AN : « veraltet ».
//  ③ 6 états, dates TT.MM.JJJJ hh:mm, S−1/S+1 datées avec l'année, « gültig bis », « Neu lesen », aucun id technique.
// TZ=UTC et TZ=Europe/Berlin (l'heure affichée est celle de Berlin dans les deux).
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import process from "node:process";
import { describe, it, expect, beforeEach, afterEach, beforeAll, vi } from "vitest";
import { basisAbdruck } from "./_basisAbdruck.js";
import { zeigen, SZENEN, T0, vorwoche, folgewoche } from "./_kr3Szenen.jsx";

const WURZEL = process.cwd();
const sha = (s) => createHash("sha256").update(s).digest("hex");
const VOLL = "concept:v2_quellen_zeit_voll_1219";
const stellen = (ms) => vi.setSystemTime(new Date(ms));
const bild = (name, extra) => zeigen(name, extra, { stellen });
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const chips = (html) => [...html.matchAll(/data-quelle="([^"]+)"[^>]*data-zustand="([^"]+)"[^>]*>([^<]*)</g)].map((m) => ({ quelle: m[1], zustand: m[2], text: m[3] }));

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); });

describe("① clé AUS = la base à l'octet (CALCULÉE) ; contre-épreuves", () => {
  let F;
  beforeAll(() => { F = basisAbdruck({ wurzel: WURZEL, szenen: "_kr3Szenen.jsx" }); }, 900000);   // base introuvable → NON PROUVÉ (rouge)
  it("la base est CALCULÉE (merge-base avec la branche de l'essai, aucun sha dans le banc) et rend les 5 scènes", () => {
    expect(F.sha).toMatch(/^[0-9a-f]{40}$/);
    expect(Object.keys(F.html).sort()).toEqual(Object.keys(SZENEN).sort());
  });
  for (const n of Object.keys(SZENEN)) {
    it(`scène ${n} : clé absente, "aus", "AN", "1" → octet identique à la base`, () => {
      for (const extra of [{}, { [VOLL]: "aus" }, { [VOLL]: "AN" }, { [VOLL]: "1" }, { [VOLL]: true }]) {
        const x = bild(n, extra);
        expect(sha(x), `${n} ${JSON.stringify(extra)}`).toBe(sha(F.html[n]));
        expect(x).toBe(F.html[n]);
      }
    });
  }
  it("CONTRE-ÉPREUVE : clé AN → le bandeau change là où il existe (zeit, zeitMaxalter48, zeitAlles), pas ailleurs", () => {
    for (const n of ["zeit", "zeitMaxalter48", "zeitAlles"]) {
      const x = bild(n, { [VOLL]: "an" });
      expect(sha(x), n).not.toBe(sha(F.html[n]));
      expect(x).toContain("data-v2-quellen-zeit-voll");
    }
    // sans concept:v2_quellen_zeit_1218 ou sans droit plan : rien à compléter → identique même AN
    expect(sha(bild("nurEcht", { [VOLL]: "an" }))).toBe(sha(F.html.nurEcht));
    expect(sha(bild("mitarbeiter", { [VOLL]: "an" }))).toBe(sha(F.html.mitarbeiter));
  });
  it("CONTRE-ÉPREUVE : un écart injecté dans le code de la base (QuellenBand.jsx du worktree) → la comparaison est ROUGE", () => {
    const M = basisAbdruck({ wurzel: WURZEL, szenen: "_kr3Szenen.jsx", mutation: (dir) => {
      const f = path.join(dir, "src/modules/v2/anschluss/QuellenBand.jsx"); const alt = fs.readFileSync(f, "utf8");
      const satz = 'tt("Echte Daten · nur lesen")';
      if (alt.split(satz).length - 1 !== 1) throw new Error("NON PROUVÉ : phrase de repère absente de la base");
      fs.writeFileSync(f, alt.replace(satz, 'tt("Echte Daten · nur lesen") + " X"'));
    } });
    const mitBand = Object.keys(SZENEN).filter((n) => F.html[n].includes("Echte Daten · nur lesen"));
    expect(mitBand.length).toBeGreaterThanOrEqual(4);   // les scènes qui montrent le bandeau doivent toutes rougir ; « mitarbeiter » (sans droit plan) n'en montre pas
    for (const n of mitBand) expect(bild(n), n).not.toBe(M.html[n]);
    for (const n of Object.keys(SZENEN)) if (!mitBand.includes(n)) expect(bild(n), n).toBe(M.html[n]);
  }, 900000);
  it("base introuvable → Error « NON PROUVÉ » (jamais un vert)", () => {
    expect(() => basisAbdruck({ wurzel: WURZEL, ref: "origin/reprise/gibt-es-nicht-1219", szenen: "_kr3Szenen.jsx" })).toThrow(/^NON PROUVÉ/);
  });
});

{
  describe("② « veraltet » enfin déclenché (étude-2 E2-519)", () => {
    it("constat AUS : maxAlter AN, Wochenplan lu il y a 48 Std. (maxAlter 24 Std.) → aucun « veraltet »", () => {
      expect(chips(bild("zeitMaxalter48")).filter((c) => c.zustand === "veraltet")).toEqual([]);
    });
    it("AN : 48 Std. après la lecture → les sources de 24 Std. sont « veraltet », celles de 7 Tage non ; le hinweis le dit", () => {
      const x = bild("zeitMaxalter48", { [VOLL]: "an" });
      const c = chips(x);
      const z = (q) => c.find((r) => r.quelle === q);
      expect(z("Wochenplan").zustand).toBe("veraltet");
      expect(z("Verfügbarkeit").zustand).toBe("veraltet");
      expect(z("Abwesenheiten").zustand).toBe("veraltet");
      expect(z("Stammdaten").zustand).toBe("gelesen");
      expect(z("Stammdaten").text).toBe("Stammdaten: gelesen · gelesen am 15.12.2026 08:30 · gültig bis 22.12.2026 08:30");
      expect(z("Wochenplan").text).toBe("Wochenplan: veraltet · gelesen am 15.12.2026 08:30 · abgelaufen seit 16.12.2026 08:30");
      expect(x).toContain("data-v2-veraltet-hinweis");
      expect(text(x)).toMatch(/Veraltet: Wochenplan, Abwesenheiten, Verfügbarkeit\. Entscheidungen, die fest darauf bauen, sind ungültig/);
    });
    it("AN : 1 Std. après la lecture → aucun « veraltet », aucun hinweis", () => {
      const x = zeigen("zeitMaxalter48", { [VOLL]: "an" }, { stellen: () => vi.setSystemTime(new Date((T0 + 60) * 60000)) });
      expect(chips(x).filter((c) => c.zustand === "veraltet")).toEqual([]);
      expect(x).not.toContain("data-v2-veraltet-hinweis");
    });
    it("AN sans maxAlter (clé maxAlter AUS) : jamais « veraltet », la phrase « nicht festgelegt » reste", () => {
      const x = bild("zeit", { [VOLL]: "an" });
      expect(chips(x).filter((c) => c.zustand === "veraltet")).toEqual([]);
      expect(text(x)).toMatch(/Gültigkeitsdauer der Quellen nicht festgelegt/);
      expect(chips(x).every((c) => !/gültig bis/.test(c.text))).toBe(true);
    });
  });

  describe("③ l'écran complété", () => {
    it("15 sources, chacune dans un des 6 états du concept 13.3 ; résumé « n von 15 Quellen gelesen »", () => {
      const x = bild("zeitAlles", { [VOLL]: "an" });
      const c = chips(x);
      expect(c.length).toBe(15);
      const ZUST = ["gelesen", "teilweise", "nicht gelesen", "veraltet", "widerspruch", "nicht erlaubt"];
      for (const r of c) expect(ZUST, r.quelle).toContain(r.zustand);
      const t = text(x);
      const n = c.filter((r) => r.zustand === "gelesen").length;
      expect(t).toContain(`${n} von 15 Quellen gelesen`);
      expect(t).toContain("Beurteilt am 17.12.2026 08:30");
      expect(c.some((r) => r.zustand === "widerspruch")).toBe(false);   // aucun détecteur : jamais affirmé
    });
    it("dates complètes TT.MM.JJJJ hh:mm ; jamais « TT.MM. » sans année", () => {
      const t = text(bild("zeitAlles", { [VOLL]: "an" }));
      expect(t).toMatch(/gelesen am \d{2}\.\d{2}\.\d{4} \d{2}:\d{2}/);
      expect(t).not.toMatch(/\b\d{2}\.\d{2}\.(?!\d)/);
      expect(t).not.toMatch(/\d{4}-\d{2}-\d{2}/);   // en-tête : plus de date ISO
      expect(t).toContain("14.12.2026 – 20.12.2026");
    });
    it("S−1 / S+1 datées avec l'année : lues (zeitAlles) / non lues (zeit)", () => {
      expect(text(bild("zeitAlles", { [VOLL]: "an" }))).toContain("Vorwoche (S−1) 07.12.2026–13.12.2026: gelesen · Folgewoche (S+1) 21.12.2026–27.12.2026: gelesen");
      expect(text(bild("zeit", { [VOLL]: "an" }))).toContain("Vorwoche (S−1) 07.12.2026–13.12.2026: nicht gelesen · Folgewoche (S+1) 21.12.2026–27.12.2026: nicht gelesen");
      expect(chips(bild("zeit", { [VOLL]: "an" })).find((r) => r.quelle === "Wochenplan").zustand).toBe("teilweise");
      expect(vorwoche().monday < folgewoche().monday).toBe(true);
    });
    it("« nicht gelesen » : « Lesezeit nicht gemessen », jamais 0 ; « nicht erlaubt » : ni heure ni validité", () => {
      const c = chips(bild("zeit", { [VOLL]: "an" }));
      const m = c.find((r) => r.quelle === "Material");
      expect(m.zustand).toBe("nicht gelesen");
      expect(m.text).toBe("Material: nicht gelesen · Lesezeit nicht gemessen");
      for (const r of c.filter((x) => x.zustand === "nicht erlaubt")) expect(r.text).toBe(`${r.quelle}: nicht erlaubt`);
    });
    it("« Neu lesen » présent, « Zuständig » gardé sous sa clé", () => {
      const x = bild("zeitAlles", { [VOLL]: "an" });
      expect(x).toContain("data-v2-neu-lesen");
      expect(text(x)).toContain("Neu lesen");
      expect(x).toContain("data-v2-zustaendig");
      expect(bild("zeit", { [VOLL]: "an" })).not.toContain("data-v2-zustaendig");
    });
    it("aucun id technique visible (ids des personnes du banc e01…e06, MA-01…, uuid)", () => {
      const t = text(bild("zeitAlles", { [VOLL]: "an" }));
      expect(t).not.toMatch(/\be0\d\b|MA-0\d|[0-9a-f]{8}-[0-9a-f]{4}-/);
      expect(t).not.toMatch(/concept:|fix:|data-/);
    });
  });

  describe("④ gardes", () => {
    it("quellenZeitVoll.js pur (aucune horloge) ; textes sans <select>, sans px, sans « h », sans lookbehind", () => {
      const f = (n) => fs.readFileSync(path.join(WURZEL, "src/modules/v2/anschluss", n), "utf8");
      expect(f("quellenZeitVoll.js")).not.toMatch(/Date\.now|new Date\(/);
      for (const n of ["quellenZeitVoll.js", "QuellenZeitVoll.jsx"]) {
        const s = f(n);
        expect(s, n).not.toMatch(/<select|createElement\(["']select/);
        expect(s.replace(/\b1px\b/g, ""), n).not.toMatch(/\d(\.\d+)?px\b/);
        expect(s, n).not.toMatch(/\d\s?h\b(?![-\w])/);
        expect(s, n).not.toMatch(/\(\?<[!=]/);
        expect(s, n).not.toMatch(/lohn|woche\.js|vertretungQuelle|AbwesenheitenView/i);
      }
    });
    it("la fiche de la clé existe, avec Profil, Rückweg, Empfehlung, Lohn/Projekte, Standardwerte", () => {
      const s = fs.readFileSync(path.join(WURZEL, "docs/schalter/concept-v2-quellen-zeit-voll-1219.md"), "utf8");
      for (const m of ["**Profil**", "**Rückweg**", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs", "Standardwerte"]) expect(s, m).toContain(m);
    });
  });
}
