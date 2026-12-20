// K-R3-RESTE (compte 3) — clé concept:v2_quellen_lesung_1219 (AUS) : concept 13.3 l.949-958 (relecture horodatée, source
// contradictoire, échec de lecture) et 13.6 l.984-986 (une source contradictoire suspend les conclusions qui en dépendent :
// constat affiché, « Abgleich nötig »).
//  ① AUS = la base à l'octet, CALCULÉE sur l'arbre TESTÉ (HEAD : train, essai ou branche) moins les blocs du lot (_kr3LesungLot.js, liste
//     fermée), rendue au moment du banc ; aucun sha, aucune empreinte figée (rouge d'outil du train-essai 4 : l'ancienne base était le
//     merge-base avec c3/r3-quellen-zeit-1219, absente de l'essai) + contre-épreuves.
//  ② relecture sans changement ; ③ échec de lecture ; ④ « widerspruch » sur constat ; ⑤ gardes.
// Données INVENTÉES ; aucune paie ; aucun motif d'absence à l'écran.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import process from "node:process";
import { describe, it, expect, beforeEach, afterEach, beforeAll, vi } from "vitest";
import { execFileSync } from "node:child_process";
import { basisAbdruck, vorherLot } from "./_basisAbdruck.js";
import { LOT_DATEIEN } from "./_kr3LesungLot.js";
import { zeigen, SZENEN } from "./_kr3LesungSzenen.jsx";
import { standardZeilen } from "./_rechte.js";
const LZ = await import("../lesung.js");
// K-EMPREINTES : lesung.js n'existe pas sur la base ; le « avant » est rendu dans le worktree de la base (_basisAbdruck.js), où il reste absent

const WURZEL = process.cwd();
// le « avant » = l'arbre TESTÉ (HEAD) moins le lot, bloc par bloc (liste fermée _kr3LesungLot.js ; lesung.js ôté) : le bandeau complet, sans la relecture
const BASIS_REF = "HEAD";
const kopf = () => execFileSync("git", ["rev-parse", "--verify", "HEAD^{commit}"], { cwd: WURZEL, encoding: "utf8" }).trim();
const sha = (s) => createHash("sha256").update(s).digest("hex");
const LESUNG = "concept:v2_quellen_lesung_1219";
const stellen = (ms) => vi.setSystemTime(new Date(ms));
const bild = (name, extra, o = {}) => zeigen(name, extra, { stellen, vorher: () => { if (LZ) LZ._lesungLeeren(); }, ...o });
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const chips = (html) => [...html.matchAll(/data-quelle="([^"]+)"[^>]*data-zustand="([^"]+)"[^>]*>([^<]*)</g)].map((m) => ({ quelle: m[1], zustand: m[2], text: m[3] }));
const z = (c, q) => c.find((r) => r.quelle === q);

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); if (LZ) LZ._lesungLeeren(); });

describe("① clé AUS = la base (CALCULÉE) à l'octet ; contre-épreuves", () => {
  let F;
  beforeAll(() => { F = basisAbdruck({ wurzel: WURZEL, ref: BASIS_REF, szenen: "_kr3LesungSzenen.jsx", lot: LOT_DATEIEN }); }, 900000);   // base ou bloc introuvable → NON PROUVÉ (rouge)
  it("la base est CALCULÉE (l'arbre testé HEAD moins les blocs du lot, aucun sha dans le banc) et rend les 9 scènes", () => {
    expect(F.sha).toMatch(/^[0-9a-f]{40}$/);
    expect(F.sha).toBe(kopf());
    expect(Object.keys(F.html).sort()).toEqual(Object.keys(SZENEN).sort());
  });
  for (const n of Object.keys(SZENEN)) {
    it(`scène ${n} : clé absente, "aus", "AN", "1", true → octet identique à la base`, async () => {
      for (const extra of [{}, { [LESUNG]: "aus" }, { [LESUNG]: "AN" }, { [LESUNG]: "1" }, { [LESUNG]: true }]) {
        const x = await bild(n, extra);
        expect(sha(x), `${n} ${JSON.stringify(extra)}`).toBe(sha(F.html[n]));
        expect(x).toBe(F.html[n]);
      }
    });
  }
  it("CONTRE-ÉPREUVE : clé AN → le bandeau change là où il y a quelque chose à dire (widerspruch, relecture, échec), pas ailleurs", async () => {
    for (const n of ["widerspruch", "widerspruchEinsatz", "lesungGleich", "lesungFehler"]) {
      const x = await bild(n, { [LESUNG]: "an" });
      expect(sha(x), n).not.toBe(sha(F.html[n]));
    }
    // rien à dire (une seule lecture, aucune contradiction) ou bandeau complet AUS ou sans droit plan : identique même AN
    for (const n of ["voll", "voll48", "mitarbeiter", "vollAus", "lesungEinmal"]) expect(sha(await bild(n, { [LESUNG]: "an" })), n).toBe(sha(F.html[n]));
  });
  it("CONTRE-ÉPREUVE : un écart injecté dans le code de la base (QuellenBand.jsx du worktree) → la comparaison est ROUGE", async () => {
    const M = basisAbdruck({ wurzel: WURZEL, ref: BASIS_REF, szenen: "_kr3LesungSzenen.jsx", lot: LOT_DATEIEN, mutation: (dir) => {
      const f = path.join(dir, "src/modules/v2/anschluss/QuellenBand.jsx"); const alt = fs.readFileSync(f, "utf8");
      const satz = 'tt("Echte Daten · nur lesen")';
      if (alt.split(satz).length - 1 !== 1) throw new Error("NON PROUVÉ : phrase de repère absente de la base");
      fs.writeFileSync(f, alt.replace(satz, 'tt("Echte Daten · nur lesen") + " X"'));
    } });
    const mitBand = Object.keys(SZENEN).filter((n) => F.html[n].includes("Echte Daten · nur lesen"));
    expect(mitBand.length).toBeGreaterThanOrEqual(8);
    for (const n of mitBand) expect(await bild(n), n).not.toBe(M.html[n]);
    for (const n of Object.keys(SZENEN)) if (!mitBand.includes(n)) expect(await bild(n), n).toBe(M.html[n]);
  }, 900000);
  it("base introuvable → Error « NON PROUVÉ » (jamais un vert)", () => {
    expect(() => basisAbdruck({ wurzel: WURZEL, ref: "origin/reprise/gibt-es-nicht-1219", szenen: "_kr3LesungSzenen.jsx", lot: LOT_DATEIEN })).toThrow(/^NON PROUVÉ/);
    // un fichier « créé par le lot » absent de l'arbre testé → NON PROUVÉ, pas un vert
    expect(() => basisAbdruck({ wurzel: WURZEL, ref: BASIS_REF, szenen: "_kr3LesungSzenen.jsx", lot: { "src/modules/v2/anschluss/gibtEsNicht1219.js": null } })).toThrow(/^NON PROUVÉ/);
  }, 900000);
  it("CONTRE-ÉPREUVE : une ligne du lot changée, ôtée ou doublée → bloc introuvable → ROUGE ; témoin : l'arbre testé passe", () => {
    let bloecke = 0;
    for (const [f, liste] of Object.entries(LOT_DATEIEN)) {
      if (liste === null) { expect(fs.existsSync(path.join(WURZEL, f)), f).toBe(true); continue; }
      const heute = fs.readFileSync(path.join(WURZEL, f), "utf8");
      const vor = vorherLot(heute, liste, f);   // témoin : chaque bloc une fois
      expect(vor, f).not.toBe(heute);
      expect(vor, f).not.toMatch(/lesung\.js|quellen_lesung_1219/);   // plus rien du lot dans le code d'avant
      for (const [neu] of liste) {
        bloecke++;
        const mitte = Math.floor(neu.length / 2);
        const mutiert = heute.replace(neu, () => `${neu.slice(0, mitte)}X${neu.slice(mitte)}`);   // une ligne du lot changée
        expect(() => vorherLot(mutiert, liste, f), `${f} mutation`).toThrow(/^NON PROUVÉ/);
        expect(() => vorherLot(heute.replace(neu, () => ""), liste, f), `${f} ôtée`).toThrow(/^NON PROUVÉ/);
        expect(() => vorherLot(heute.replace(neu, () => neu + neu), liste, f), `${f} doublée`).toThrow(/^NON PROUVÉ/);
      }
    }
    expect(bloecke).toBe(16);
  });
});

{
  const { lesungMelden, lesungZeiten, lesungErgebnis, zeitenVereinen, _lesungLeeren, quellenLesungAn } = LZ;
  const AN = { [LESUNG]: "an" };

  describe("② relecture sans changement (13.3 : « gelesen » = lu, à l'heure de la lecture)", () => {
    it("AUS : relue à l'identique 25 Std. plus tard → Unterkünfte reste « veraltet » (heure de réception d'origine)", async () => {
      const c = chips(await bild("lesungGleich"));
      expect(z(c, "Unterkünfte").zustand).toBe("veraltet");
      expect(z(c, "Unterkünfte").text).toMatch(/gelesen am 15\.12\.2026 08:30/);
    });
    it("AN : relue à l'identique → « gelesen » à l'heure de la relecture, gültig bis + 24 Std.", async () => {
      const c = chips(await bild("lesungGleich", AN));
      expect(z(c, "Unterkünfte").zustand).toBe("gelesen");
      expect(z(c, "Unterkünfte").text).toBe("Unterkünfte: gelesen · gelesen am 16.12.2026 09:30 · gültig bis 17.12.2026 09:30");
      expect(z(c, "Schulungen").text).toMatch(/gelesen am 16\.12\.2026 09:30/);
      // le Wochenplan n'est pas relu par « Neu lesen » : il reste « veraltet »
      expect(z(c, "Wochenplan").zustand).toBe("veraltet");
    });
    it("AN, une seule lecture à T0 : 25 Std. après → « veraltet » (contre-épreuve : rien n'est rajeuni sans lecture)", async () => {
      expect(z(chips(await bild("lesungEinmal", AN)), "Unterkünfte").zustand).toBe("veraltet");
    });
    it("lesung.js : clé AUS → rien n'est retenu ; AN → heures des champs lus, échec daté ; fusion = la plus récente", () => {
      _lesungLeeren();
      expect(lesungMelden({ unterkuenfte: [] }, { an: () => false, jetzt: () => 5 })).toBe(false);
      expect(lesungZeiten()).toEqual({}); expect(lesungErgebnis()).toBeNull();
      expect(lesungMelden({ unterkuenfte: [] }, { jetzt: () => 5 })).toBe(false);   // défaut : la clé (AUS ici, aucune carte)
      expect(lesungZeiten()).toEqual({});
      lesungMelden({ unterkuenfte: [], katalog: null }, { an: () => true, jetzt: () => 7 });
      expect(lesungZeiten()).toEqual({ unterkuenfte: 7 }); expect(lesungErgebnis()).toEqual({ ok: true, um: 7 });
      lesungMelden({ unterkuenfte: null, katalog: null }, { an: () => true, jetzt: () => 9 });
      expect(lesungZeiten()).toEqual({ unterkuenfte: 7 }); expect(lesungErgebnis()).toEqual({ ok: false, um: 9 });
      lesungMelden(null, { an: () => true, jetzt: () => 11 });
      expect(lesungErgebnis()).toEqual({ ok: false, um: 11 });
      expect(zeitenVereinen({ a: 3, b: 10 }, { a: 5, b: 4, c: 1 })).toEqual({ a: 5, b: 10, c: 1 });
      expect(quellenLesungAn()).toBe(false);
    });
  });

  describe("③ échec de lecture", () => {
    it("AN : « Lesen fehlgeschlagen, TT.MM.JJJJ hh:mm » ; la dernière lecture réussie garde son heure", async () => {
      const x = await bild("lesungFehler", AN);
      expect(x).toContain("data-v2-lesen-fehler");
      expect(text(x)).toContain("Lesen fehlgeschlagen, 16.12.2026 09:30");
      expect(text(x)).not.toContain("letzter Versuch");
      expect(z(chips(x), "Unterkünfte").text).toMatch(/gelesen am 15\.12\.2026 08:30/);
    });
    it("AN, relecture réussie : pas d'échec, « letzter Versuch » ; AUS : jamais « Lesen fehlgeschlagen »", async () => {
      const ok = await bild("lesungGleich", AN);
      expect(ok).not.toContain("data-v2-lesen-fehler");
      expect(text(ok)).toContain("letzter Versuch 16.12.2026 09:30");
      expect(await bild("lesungFehler")).not.toContain("data-v2-lesen-fehler");
    });
  });

  describe("④ « widerspruch » seulement sur constat (13.3 ; 13.6 : la conclusion est suspendue, « Abgleich nötig »)", () => {
    it("AN : Dana planifiée le 16.12.2026 ET absente accordée → Wochenplan et Abwesenheiten « widerspruch », constat sans motif ni id", async () => {
      const x = await bild("widerspruch", AN);
      const c = chips(x);
      expect(z(c, "Wochenplan").zustand).toBe("widerspruch");
      expect(z(c, "Abwesenheiten").zustand).toBe("widerspruch");
      expect(c.filter((r) => r.zustand === "widerspruch").length).toBe(2);
      expect(x).toContain("data-v2-widerspruch-hinweis");
      const t = text(x);
      expect(t).toContain("Widerspruch · Dana Beispiel · 16.12.2026: abwesend (Abwesenheiten, Stand 08:30) ≠ eingeteilt (Wochenplan, Stand 08:30) · Abgleich nötig");
      expect(t).not.toMatch(/urlaub|Familienfeier|grund/i);
      expect(t).not.toMatch(/\be0\d\b|MA-0\d/);
    });
    it("AUS : la même contradiction n'est jamais affirmée", async () => {
      const x = await bild("widerspruch");
      expect(x).not.toContain("data-v2-widerspruch-hinweis");
      expect(chips(x).some((r) => r.zustand === "widerspruch")).toBe(false);
    });
    it("AN sans contradiction : jamais « widerspruch »", async () => {
      const x = await bild("voll", AN);
      expect(chips(x).some((r) => r.zustand === "widerspruch")).toBe(false);
      expect(x).not.toContain("data-v2-widerspruch-hinweis");
    });
    // REFUS A9 : la scène einsatzleiter A le droit → l'ancien test sortait par un `return` et ne prouvait rien. Ici le MÊME profil
    // garde darf.plan (ansicht.plan) mais perd darf.antraege (ansicht.antr ET ansicht.abwesenheiten retirés de la table) — aucun return.
    const OHNE_ANTRAEGE = () => standardZeilen().filter((r) => !(r.rolle === "einsatzleiter" && ["ansicht.antr", "ansicht.abwesenheiten"].includes(r.permission)));
    const pruefeOhneRecht = (x) => {
      const t = text(x), c = chips(x);
      expect(x).not.toContain("data-v2-widerspruch-hinweis");
      expect(c.some((r) => r.zustand === "widerspruch")).toBe(false);
      expect(z(c, "Wochenplan").zustand).not.toBe("widerspruch");          // le plan reste visible (darf.plan), sans constat
      // « Abwesenheiten » n'est nommé NULLE PART ailleurs que la pastille vide « nicht erlaubt » (ni heure, ni état, ni constat)
      expect(z(c, "Abwesenheiten")).toEqual({ quelle: "Abwesenheiten", zustand: "nicht erlaubt", text: "Abwesenheiten: nicht erlaubt" });
      expect(t.split("Abwesenheiten: nicht erlaubt").join("")).not.toMatch(/Abwesenheit/i);
      expect(t).not.toMatch(/abwesend|Widerspruch|Abgleich nötig|urlaub|Familienfeier|grund/i);
    };
    it("AN, profil avec darf.plan SANS darf.antraege : la source protégée n'est jamais comparée ni nommée hors « nicht erlaubt »", async () => {
      pruefeOhneRecht(await bild("widerspruchEinsatz", AN, { zeilen: OHNE_ANTRAEGE() }));
    });
    it("CONTRE-ÉPREUVE ④ : on rend le droit → les mêmes assertions rougissent (le constat apparaît)", async () => {
      const x = await bild("widerspruchEinsatz", AN, { zeilen: standardZeilen() });
      expect(() => pruefeOhneRecht(x)).toThrow();
      expect(x).toContain("data-v2-widerspruch-hinweis");
    });
  });

  describe("⑤ gardes", () => {
    it("lesung.js / quellenZeitVoll.js : sans <select>, sans px, sans lookbehind, sans paie", () => {
      const f = (n) => fs.readFileSync(path.join(WURZEL, "src/modules/v2/anschluss", n), "utf8");
      for (const n of ["lesung.js", "quellenZeitVoll.js", "QuellenZeitVoll.jsx"]) {
        const s = f(n);
        expect(s, n).not.toMatch(/<select|createElement\(["']select/);
        expect(s.replace(/\b1px\b/g, ""), n).not.toMatch(/\d(\.\d+)?px\b/);
        expect(s, n).not.toMatch(/\(\?<[=!]/);
        expect(s, n).not.toMatch(/lohn|woche\.js|vertretungQuelle|AbwesenheitenView/i);
      }
      expect(f("quellenZeitVoll.js")).not.toMatch(/Date\.now|new Date\(/);
    });
    it("la fiche de la clé existe, avec Profil, Rückweg, Empfehlung, Lohn/Projekte, Standardwerte", () => {
      const s = fs.readFileSync(path.join(WURZEL, "docs/schalter/concept-v2-quellen-lesung-1219.md"), "utf8");
      for (const m of ["**Profil**", "**Rückweg**", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs", "Standardwerte"]) expect(s, m).toContain(m);
    });
  });
}
