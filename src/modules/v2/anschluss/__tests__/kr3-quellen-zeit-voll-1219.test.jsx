// K-R3 (compte 3, LISTE-RESTE-V2-1218 §B R3 ; concept 13.3 l.949-958 ; étude-2 E2-519) — les sources et le temps à
// l'écran, complétés sous la clé concept:v2_quellen_zeit_voll_1219 (AUS).
//  ① AUS = bandeau identique À L'OCTET à la base (empreinte enregistrée sur e47cec2c41 par ce même banc, KR3_AUFNAHME=1),
//     pour 5 scènes ; « aus », valeur inconnue = AUS. Contre-épreuve : AN → différent.
//  ② constat de la base : clé maxAlter AN, source lue il y a 48 Std. → AUCUN « veraltet » (jetzt manquant). AN : « veraltet ».
//  ③ 6 états, dates TT.MM.JJJJ hh:mm, S−1/S+1 datées avec l'année, « gültig bis », « Neu lesen », aucun id technique.
// TZ=UTC et TZ=Europe/Berlin (l'heure affichée est celle de Berlin dans les deux).
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import process from "node:process";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { zeigen, SZENEN, T0, vorwoche, folgewoche } from "./_kr3Szenen.jsx";
// lesung.js n'existe pas sur la base : chargé seulement hors enregistrement
const LZ = process.env.KR3_AUFNAHME === "1" ? null : await import("../lesung.js");
const { lesungMelden, lesungZeiten, lesungErgebnis, zeitenVereinen, _lesungLeeren } = LZ || {};

const WURZEL = process.cwd();
const FIXTURE = path.join(WURZEL, "src/modules/v2/anschluss/__tests__/__fixtures__/kr3-aus-octet-e47cec2c41.json");
const sha = (s) => createHash("sha256").update(s).digest("hex");
const VOLL = "concept:v2_quellen_zeit_voll_1219";
const stellen = (ms) => vi.setSystemTime(new Date(ms));
const bild = (name, extra) => zeigen(name, extra, { stellen });   // Promise<html>
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const chips = (html) => [...html.matchAll(/data-quelle="([^"]+)"[^>]*data-zustand="([^"]+)"[^>]*>([^<]*)</g)].map((m) => ({ quelle: m[1], zustand: m[2], text: m[3] }));

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); if (LZ) LZ._lesungLeeren(); });
afterEach(() => { vi.useRealTimers(); });

describe("① clé AUS = la base à l'octet ; contre-épreuve", () => {
  if (process.env.KR3_AUFNAHME === "1") {
    it("AUFNAHME (sur la base seulement) : empreinte des scènes", async () => {
      const k = {};
      for (const n of Object.keys(SZENEN)) { const x = await bild(n); k[n] = { sha256: sha(x), laenge: x.length, html: x }; }
      fs.mkdirSync(path.dirname(FIXTURE), { recursive: true });
      fs.writeFileSync(FIXTURE, JSON.stringify({ basis: process.env.KR3_BASIS || "", tz: process.env.TZ || "", szenen: k }, null, 1) + "\n");
      expect(Object.keys(k).length).toBe(9);
    });
    return;
  }
  const F = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
  it("l'empreinte vient de la base e47cec2c41", async () => {
    expect(F.basis).toMatch(/^e47cec2c41/);
    expect(Object.keys(F.szenen).sort()).toEqual(Object.keys(SZENEN).sort());
  });
  for (const n of Object.keys(SZENEN)) {
    it(`scène ${n} : clé absente, "aus", "AN", "1" → octet identique à la base`, async () => {
      for (const extra of [{}, { [VOLL]: "aus" }, { [VOLL]: "AN" }, { [VOLL]: "1" }, { [VOLL]: true }]) {
        const x = await bild(n, extra);
        expect(sha(x), `${n} ${JSON.stringify(extra)}`).toBe(F.szenen[n].sha256);
        expect(x).toBe(F.szenen[n].html);
      }
    });
  }
  it("CONTRE-ÉPREUVE : clé AN → le bandeau change là où il existe, pas ailleurs", async () => {
    for (const n of ["zeit", "zeitMaxalter48", "zeitAlles", "widerspruch", "lesungEinmal", "lesungGleich", "lesungFehler"]) {
      const x = await bild(n, { [VOLL]: "an" });
      expect(sha(x), n).not.toBe(F.szenen[n].sha256);
      expect(x).toContain("data-v2-quellen-zeit-voll");
    }
    // sans concept:v2_quellen_zeit_1218 ou sans droit plan : rien à compléter → identique même AN
    expect(sha(await bild("nurEcht", { [VOLL]: "an" }))).toBe(F.szenen.nurEcht.sha256);
    expect(sha(await bild("mitarbeiter", { [VOLL]: "an" }))).toBe(F.szenen.mitarbeiter.sha256);
  });
});

if (process.env.KR3_AUFNAHME !== "1") {
  describe("② « veraltet » enfin déclenché (étude-2 E2-519)", () => {
    it("constat AUS : maxAlter AN, Wochenplan lu il y a 48 Std. (maxAlter 24 Std.) → aucun « veraltet »", async () => {
      expect(chips(await bild("zeitMaxalter48")).filter((c) => c.zustand === "veraltet")).toEqual([]);
    });
    it("AN : 48 Std. après la lecture → les sources de 24 Std. sont « veraltet », celles de 7 Tage non ; le hinweis le dit", async () => {
      const x = await bild("zeitMaxalter48", { [VOLL]: "an" });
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
    it("AN : 1 Std. après la lecture → aucun « veraltet », aucun hinweis", async () => {
      const x = await zeigen("zeitMaxalter48", { [VOLL]: "an" }, { stellen: (ms) => vi.setSystemTime(new Date(Math.min(ms, (T0 + 60) * 60000))) });
      expect(chips(x).filter((c) => c.zustand === "veraltet")).toEqual([]);
      expect(x).not.toContain("data-v2-veraltet-hinweis");
    });
    it("AN sans maxAlter (clé maxAlter AUS) : jamais « veraltet », la phrase « nicht festgelegt » reste", async () => {
      const x = await bild("zeit", { [VOLL]: "an" });
      expect(chips(x).filter((c) => c.zustand === "veraltet")).toEqual([]);
      expect(text(x)).toMatch(/Gültigkeitsdauer der Quellen nicht festgelegt/);
      expect(chips(x).every((c) => !/gültig bis/.test(c.text))).toBe(true);
    });
  });

  describe("③ l'écran complété", () => {
    it("15 sources, chacune dans un des 6 états du concept 13.3 ; résumé « n von 15 Quellen gelesen »", async () => {
      const x = await bild("zeitAlles", { [VOLL]: "an" });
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
    it("dates complètes TT.MM.JJJJ hh:mm ; jamais « TT.MM. » sans année", async () => {
      const t = text(await bild("zeitAlles", { [VOLL]: "an" }));
      expect(t).toMatch(/gelesen am \d{2}\.\d{2}\.\d{4} \d{2}:\d{2}/);
      expect(t).not.toMatch(/\b\d{2}\.\d{2}\.(?!\d)/);
      expect(t).not.toMatch(/\d{4}-\d{2}-\d{2}/);   // en-tête : plus de date ISO
      expect(t).toContain("14.12.2026 – 20.12.2026");
    });
    it("S−1 / S+1 datées avec l'année : lues (zeitAlles) / non lues (zeit)", async () => {
      expect(text(await bild("zeitAlles", { [VOLL]: "an" }))).toContain("Vorwoche (S−1) 07.12.2026–13.12.2026: gelesen · Folgewoche (S+1) 21.12.2026–27.12.2026: gelesen");
      expect(text(await bild("zeit", { [VOLL]: "an" }))).toContain("Vorwoche (S−1) 07.12.2026–13.12.2026: nicht gelesen · Folgewoche (S+1) 21.12.2026–27.12.2026: nicht gelesen");
      expect(chips(await bild("zeit", { [VOLL]: "an" })).find((r) => r.quelle === "Wochenplan").zustand).toBe("teilweise");
      expect(vorwoche().monday < folgewoche().monday).toBe(true);
    });
    it("« nicht gelesen » : « Lesezeit nicht gemessen », jamais 0 ; « nicht erlaubt » : ni heure ni validité", async () => {
      const c = chips(await bild("zeit", { [VOLL]: "an" }));
      const m = c.find((r) => r.quelle === "Material");
      expect(m.zustand).toBe("nicht gelesen");
      expect(m.text).toBe("Material: nicht gelesen · Lesezeit nicht gemessen");
      for (const r of c.filter((x) => x.zustand === "nicht erlaubt")) expect(r.text).toBe(`${r.quelle}: nicht erlaubt`);
    });
    it("« Neu lesen » présent, « Zuständig » gardé sous sa clé", async () => {
      const x = await bild("zeitAlles", { [VOLL]: "an" });
      expect(x).toContain("data-v2-neu-lesen");
      expect(text(x)).toContain("Neu lesen");
      expect(x).toContain("data-v2-zustaendig");
      expect(await bild("zeit", { [VOLL]: "an" })).not.toContain("data-v2-zustaendig");
    });
    it("aucun id technique visible (ids des personnes du banc e01…e06, MA-01…, uuid)", async () => {
      const t = text(await bild("zeitAlles", { [VOLL]: "an" }));
      expect(t).not.toMatch(/\be0\d\b|MA-0\d|[0-9a-f]{8}-[0-9a-f]{4}-/);
      expect(t).not.toMatch(/concept:|fix:|data-/);
    });
  });

  describe("⑤ suite K-R3 : relecture horodatée, « widerspruch » sur constat, échec de lecture", () => {
    const z = (c, q) => c.find((r) => r.quelle === q);
    it("relecture SANS changement : AUS / sans relecture → Unterkünfte « veraltet » 25 Std. après ; AN + relecture identique → « gelesen » à l'heure de la relecture", async () => {
      // constat (contre-épreuve) : une seule lecture à T0, 25 Std. plus tard → veraltet (maxAlter 24 Std.)
      const einmal = chips(await bild("lesungEinmal", { [VOLL]: "an" }));
      expect(z(einmal, "Unterkünfte").zustand).toBe("veraltet");
      // relue à l'identique (mêmes objets) : appStand n'horodate pas (même référence), lesung.js si
      const gleich = chips(await bild("lesungGleich", { [VOLL]: "an" }));
      expect(z(gleich, "Unterkünfte").zustand).toBe("gelesen");
      expect(z(gleich, "Unterkünfte").text).toBe("Unterkünfte: gelesen · gelesen am 16.12.2026 09:30 · gültig bis 17.12.2026 09:30");
      expect(z(gleich, "Schulungen").text).toMatch(/gelesen am 16\.12\.2026 09:30/);
      // AUS (même relecture) : le bandeau R3 d'avant, l'heure de réception d'origine
      expect(chips(await bild("lesungGleich")).find((r) => r.quelle === "Unterkünfte").text).toBe("Unterkünfte: gelesen · Stand 15.12. 08:30");
    });
    it("lesung.js : clé AUS → rien n'est retenu ; AN → heures des champs lus, échec daté ; fusion = la plus récente", async () => {
      _lesungLeeren();
      expect(lesungMelden({ unterkuenfte: [] }, { an: () => false, jetzt: () => 5 })).toBe(false);
      expect(lesungZeiten()).toEqual({}); expect(lesungErgebnis()).toBeNull();
      lesungMelden({ unterkuenfte: [], katalog: null }, { an: () => true, jetzt: () => 7 });
      expect(lesungZeiten()).toEqual({ unterkuenfte: 7 }); expect(lesungErgebnis()).toEqual({ ok: true, um: 7 });
      lesungMelden({ unterkuenfte: null, katalog: null }, { an: () => true, jetzt: () => 9 });
      expect(lesungZeiten()).toEqual({ unterkuenfte: 7 }); expect(lesungErgebnis()).toEqual({ ok: false, um: 9 });
      lesungMelden(null, { an: () => true, jetzt: () => 11 });
      expect(lesungErgebnis()).toEqual({ ok: false, um: 11 });
      expect(zeitenVereinen({ a: 3, b: 10 }, { a: 5, b: 4, c: 1 })).toEqual({ a: 5, b: 10, c: 1 });
      _lesungLeeren();
    });
    it("échec de lecture : « Lesen fehlgeschlagen, TT.MM.JJJJ hh:mm » ; la dernière lecture réussie garde son heure", async () => {
      const x = await bild("lesungFehler", { [VOLL]: "an" });
      expect(x).toContain("data-v2-lesen-fehler");
      expect(text(x)).toContain("Lesen fehlgeschlagen, 16.12.2026 09:30");
      expect(text(x)).not.toContain("letzter Versuch");
      expect(z(chips(x), "Unterkünfte").text).toMatch(/gelesen am 15\.12\.2026 08:30/);
      const ok = await bild("lesungGleich", { [VOLL]: "an" });
      expect(ok).not.toContain("data-v2-lesen-fehler");
      expect(text(ok)).toContain("letzter Versuch 16.12.2026 09:30");
    });
    it("« widerspruch » : Dana planifiée le 16.12.2026 ET absente accordée → Wochenplan et Abwesenheiten « widerspruch », constat affiché, sans motif ni id", async () => {
      const x = await bild("widerspruch", { [VOLL]: "an" });
      const c = chips(x);
      expect(z(c, "Wochenplan").zustand).toBe("widerspruch");
      expect(z(c, "Abwesenheiten").zustand).toBe("widerspruch");
      expect(c.filter((r) => r.zustand === "widerspruch").length).toBe(2);
      const t = text(x);
      expect(t).toContain("Widerspruch · Dana Beispiel · 16.12.2026: abwesend (Abwesenheiten, Stand 08:30) ≠ eingeteilt (Wochenplan, Stand 08:30) · Abgleich nötig");
      expect(t).toMatch(/2 widerspruch/);
      expect(t).not.toMatch(/urlaub|Familienfeier|grund/i);
      expect(t).not.toMatch(/\be0\d\b/);
    });
    it("sans contradiction : jamais « widerspruch » (même données sans l'absence ; profil sans droit antraege : rien)", async () => {
      expect(chips(await bild("zeitAlles", { [VOLL]: "an" })).some((r) => r.zustand === "widerspruch")).toBe(false);
      expect(await bild("zeitAlles", { [VOLL]: "an" })).not.toContain("data-v2-widerspruch-hinweis");
      expect(await bild("widerspruch")).not.toContain("data-v2-widerspruch-hinweis");   // AUS : rien
    });
  });

  describe("④ gardes", () => {
    it("quellenZeitVoll.js pur (aucune horloge) ; textes sans <select>, sans px, sans « h », sans lookbehind", async () => {
      const f = (n) => fs.readFileSync(path.join(WURZEL, "src/modules/v2/anschluss", n), "utf8");
      expect(f("quellenZeitVoll.js")).not.toMatch(/Date\.now|new Date\(/);
      for (const n of ["quellenZeitVoll.js", "QuellenZeitVoll.jsx", "lesung.js"]) {
        const s = f(n);
        expect(s, n).not.toMatch(/<select|createElement\(["']select/);
        expect(s.replace(/\b1px\b/g, ""), n).not.toMatch(/\d(\.\d+)?px\b/);
        expect(s, n).not.toMatch(/\d\s?h\b(?![-\w])/);
        expect(s, n).not.toMatch(/\(\?<[!=]/);
        expect(s, n).not.toMatch(/lohn|woche\.js|vertretungQuelle|AbwesenheitenView/i);
      }
    });
    it("la fiche de la clé existe, avec Profil, Rückweg, Empfehlung, Lohn/Projekte, Standardwerte", async () => {
      const s = fs.readFileSync(path.join(WURZEL, "docs/schalter/concept-v2-quellen-zeit-voll-1219.md"), "utf8");
      for (const m of ["**Profil**", "**Rückweg**", "Empfehlung: an", "Lohn/Projekte : manuell, auf Wunsch des Chefs", "Standardwerte"]) expect(s, m).toContain(m);
    });
  });
}
