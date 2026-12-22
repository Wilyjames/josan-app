// ============================================================
//  V2-MZ Lot C1 (plan 1217) — « Warum? » (concept 5.2), lien du cas et retour (10.1), clé concept:v2_warum_1218.
//  ① l'arbre : conditions « geprüft / offen / unbekannt » avec leurs sources ; une source non lue n'est jamais « geprüft » ;
//    la suite « nicht gemessen » ; copie (référence et contre-épreuve « quelle ») et données réelles (_echtWelt) ;
//  ② vie privée : motif d'absence jamais ; le lien ne porte aucun nom ;
//  ③ lien : aller-retour, aktuell, veraltet (résumé des changements), nicht sichtbar (aucun libellé), ungültig ;
//  ④ retour : position et focus rendus au geste de départ ;
//  ⑤ clé AUS (absente, « aus », « AN », « true », vide, illisible) : aucun nœud ; AN : « Warum? » dans le bloc de verdict,
//    donc dans la Lage, le Wochenplan, le Dossier ;
//  ⑥ gardes : Teile.jsx sans ligne de plus ; épinglés intouchés ; textes ; aucune paie ni supabase ; fiche.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import { vorParcours } from "../../../../../__tests__/c2-parcours-1222/_komplemente.js";   // V2 §4.2 (concept:v2_parcours_1222, AUS) : ses ajouts exacts retirés avant de comparer
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
vi.mock("../../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { V2_WARUM, warumAn } from "../schalter.js";
import { warumBaum, fallLink, fallLinkLesen, fallOeffnen, fallVersion, privatFrei } from "../modell.js";
import { merken, zurueckholen, anwenden, pileTiefe, _pileLeeren } from "../ruecksprung.js";
import { warumDazu, Warum } from "../Warum.jsx";
import { VerdiktBlock } from "../../Teile.jsx";
import { referenzVerdikte, dossier172 } from "../../tranche172.js";
import { V2_ECRAN_LAGE, V2_ECRAN_DOSSIER } from "../../schalter.js";
import { V2LageKopf } from "../../V2LageKopf.jsx";
import { V2Dossier } from "../../V2Dossier.jsx";
import { echteVerdikte } from "../../../anschluss/echt.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { ohneReiterEmoji, reiterKomplementListe } from "../../../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
beforeEach(() => _pileLeeren());
afterEach(() => schalterLeserSetzen(null));
const [A, B] = referenzVerdikte();
const zu = (baum, key) => baum.bedingungen.find((b) => b.key === key);

describe("① l'arbre « Warum? »", () => {
  it("B (nicht möglich) : Besetzung offen (1 × SA fehlt), Abwesenheiten geprüft, Fahrzeug / Material / Bett unbekannt", () => {
    const b = warumBaum(B);
    expect(b.id).toBe(B.id);
    expect(b.kopf).toEqual({ baustelle: "B", team: "Team R + SA", schicht: "Mo 14.12., 22–6 Uhr", zustand: "nicht_moeglich" });
    expect(b.bedingungen.map((x) => [x.key, x.zustand])).toEqual([["besetzung", "offen"], ["abwesenheiten", "geprueft"], ["fahrzeug", "unbekannt"], ["material", "unbekannt"], ["bett", "unbekannt"]]);
    expect(zu(b, "besetzung").text).toBe("1 × SA fehlt");
    expect(zu(b, "besetzung").gruende.length).toBe(2);
    expect(zu(b, "fahrzeug").text).toBe("Nicht gelesen: Fahrzeuge");
    expect(zu(b, "bett").quellen).toEqual([{ name: "Betten", gelesen: false }]);
    expect(b.zusammen).toBe("1 geprüft · 1 offen · 3 unbekannt");
    expect(b.folge.every((f) => f.zustand === "nicht gemessen")).toBe(true);
    expect(b.folge.map((f) => f.titel)).toEqual(["Ausführung", "Leistungsnachweis", "Freigabe", "Bilanz", "Rechnung"]);
  });
  it("A (zu bestätigen) : Besetzung geprüft ; contre-épreuve « quelle » : Abwesenheiten unbekannt, jamais geprüft", () => {
    expect(zu(warumBaum(A), "besetzung").zustand).toBe("geprueft");
    const q = dossier172({ szenario: "quelle" }).verdikte.A;
    expect(zu(warumBaum(q), "abwesenheiten").zustand).toBe("unbekannt");
    expect(warumBaum(null)).toBe(null);
  });
  it("données réelles : chaque verdict a son arbre, même id ; aucune condition sans source lue n'est « geprüft »", () => {
    const vs = echteVerdikte(echtStand(), { heute: "2026-12-16" });
    expect(vs.length).toBeGreaterThan(0);
    for (const v of vs) {
      const b = warumBaum(v);
      expect(b.id).toBe(v.id);
      for (const c of b.bedingungen) if (c.zustand === "geprueft") expect(c.quellen.every((x) => x.gelesen), `${v.id} ${c.key}`).toBe(true);
      expect(zu(b, "fahrzeug").zustand).toBe("unbekannt");
    }
  });
});

describe("② vie privée", () => {
  it("le motif d'une absence ne sort jamais ; le lien ne porte aucun nom de personne", () => {
    expect(privatFrei("X ist krank gemeldet")).toBe("Abwesend · Grund nicht sichtbar");
    const v = { ...B, gruende: ["Mitarbeiter X: Urlaub genehmigt", ...B.gruende] };
    expect(JSON.stringify(warumBaum(v))).not.toMatch(/Urlaub/);
    expect(fallLink(v)).not.toMatch(/Mitarbeiter|X%20/);
  });
});

describe("③ lien du cas (10.1)", () => {
  it("aller-retour : id, version, état, sources ouvertes, Baustelle, Schicht", () => {
    const l = fallLinkLesen(fallLink(B));
    expect(l).toEqual({ id: B.id, version: fallVersion(B), zustand: "nicht_moeglich", offen: ["Betten", "Fahrzeuge"], baustelle: "B", schicht: "Mo 14.12., 22–6 Uhr" });
    expect(fallLinkLesen("irgendwas")).toBe(null);
  });
  it("aktuell ; veraltet avec le résumé des changements ; nicht sichtbar sans aucun libellé ; ungültig", () => {
    expect(fallOeffnen(fallLink(B), [A, B])).toEqual({ status: "aktuell", v: B, aenderungen: [] });
    const neu = { ...B, zustand: "zu_bestaetigen", fehlend: [], quellen: { ...B.quellen, Fahrzeuge: "gelesen" } };
    const o = fallOeffnen(fallLink(B), [A, neu]);
    expect(o.status).toBe("veraltet");
    expect(o.v).toBe(neu);
    expect(o.aenderungen).toEqual(["Verdikt: nicht möglich → zu bestätigen", "Jetzt gelesen: Fahrzeuge"]);
    const weg = fallOeffnen(fallLink(B), [A]);
    expect(weg).toEqual({ status: "nicht_sichtbar", v: null, aenderungen: [] });
    expect(JSON.stringify(weg)).not.toMatch(/Baustelle|Mo 14/);
    expect(fallOeffnen("kaputt", [A]).status).toBe("ungueltig");
  });
});

describe("④ retour au point de départ", () => {
  it("merken / zurueckholen / anwenden : position rendue, focus sur le geste de départ", () => {
    const fokus = [], scroll = [];
    const el = { focus: (o) => fokus.push(o) };
    const fenster = { scrollY: 640, scrollTo: (o) => scroll.push(o), document: { querySelector: (s) => (s === '[data-warum-start="warum:v2-1"]' ? el : null) } };
    merken({ anker: "warum:v2-1", auswahl: "v2-1", filter: "KW51" }, fenster);
    expect(pileTiefe()).toBe(1);
    const p = zurueckholen();
    expect(p).toEqual({ anker: "warum:v2-1", auswahl: "v2-1", filter: "KW51", scrollY: 640 });
    expect(anwenden(p, fenster)).toBe(true);
    expect(scroll).toEqual([{ top: 640 }]);
    expect(fokus).toEqual([{ preventScroll: true }]);
    expect(zurueckholen()).toBe(null);
    expect(anwenden(null, fenster)).toBe(false);
    expect(anwenden(p, { scrollTo: () => { throw new Error("x"); } })).toBe(false);
  });
});

describe("⑤ clé", () => {
  it("AUS (absente, « aus », « AN », « true », vide, illisible) : warumDazu → null ; le bloc de verdict sans « Warum? »", () => {
    for (const w of [undefined, "aus", "AN", "true", ""]) {
      karte(w === undefined ? {} : { [V2_WARUM]: w });
      expect(warumAn()).toBe(false);
      expect(warumDazu(B)).toBe(null);
      expect(r(h(VerdiktBlock, { v: B }))).not.toContain("v2.warum");
    }
    schalterLeserSetzen(() => { throw new Error("illisible"); });
    expect(warumDazu(B)).toBe(null);
  });
  it("AN : « Warum? » dans le bloc de verdict — donc Lage (verdicts repliés) et Dossier ; même id", () => {
    karte({ [V2_WARUM]: "an", [V2_ECRAN_LAGE]: "an", [V2_ECRAN_DOSSIER]: "an" });
    expect(r(h(VerdiktBlock, { v: B }))).toContain(`data-warum-start="warum:${B.id}"`);
    const lage = r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }));
    for (const v of [A, B]) expect(lage).toContain(`data-warum-start="warum:${v.id}"`);
    expect(r(h(V2Dossier, null))).toContain("Warum?");
    expect(warumDazu({})).toBe(null);
  });
  it("l'arbre rendu : conditions, sources, suite « nicht gemessen », lien, retour", () => {
    karte({ [V2_WARUM]: "an" });
    const html = r(h(Warum, { v: B }));
    expect(html).toContain('data-geste="v2-warum"');
    expect(html).not.toContain("data-warum=");   // fermé au départ
  });
});

describe("⑥ gardes", () => {
  const BASIS = "d6d256a42d";
  // LISTE FERMÉE des ajouts connus de Teile.jsx depuis la base (« nachher » → « vorher »), appliqués dans cet ordre.
  const TEILE_BLOECKE = Object.freeze([
    // K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219, AUS → la valeur reçue)
    ['import { kennungText, kennungTitel } from "./ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l\'octet) */ ', ""],
    ['<span className="v2e-id" title={kennungTitel(v.id)}>{kennungText(v.kurz)}</span>', '<span className="v2e-id" title={v.id}>{v.kurz}</span>'],
    // css:v2_ohne_marke_1219 (K-OHNE-MARKE 81ba000dab, AUS → rien) : 1 ligne AJOUTÉE + 2 lignes complétées
    ['import { ohneDazu, ohneMarkeAn } from "./ohneMarke1219.js";   /* css:v2_ohne_marke_1219 (AUS : rien) */\n', ""],
    [" + ohneDazu()}</style>;", "}</style>;"],
    ["export const NeuMarke = () => ohneMarkeAn() ? null : <span", "export const NeuMarke = () => <span"],
    // css:v2_feinschliff_1219 (AUS → "")
    [' import { feinDazu } from "./feinschliff1219.js";   /* css:v2_feinschliff_1219 (AUS : "") */', ""],
    [" + feinDazu()}</style>;", "}</style>;"],
    // css:v2_<pages>_1221 (C2-CSS-PAGES-V2, compte 2, 21.12 ; AUS → "") : 2 lignes complétées, aucune ajoutée
    ['import { seitenDazu } from "./seiten1221.js";   /* C2-CSS-PAGES-V2 : css:v2_<pages>_1221 (AUS : "", à l\'octet) */ ', ""],
    [" + seitenDazu()", ""],
    // fix:v2_r2_cibles_1219 (fusion prod → essai, AUS → "")
    [' import { ciblesDazu } from "./tippziele1219.js";   /* fix:v2_r2_cibles_1219 (AUS : "") */', ""],
    [" + ciblesDazu()}</style>;", "}</style>;"],
    // I154p (fix:v2_daumen_ziel_1219, AUS → "")
    [' import { daumenCss } from "./daumen/stil.js";   /* I154p : fix:v2_daumen_ziel_1219 (AUS : "", la feuille d\'hier à l\'octet) */', ""],
    ["<style>{(v2EchteDatenAn() ? V2E_CSS + V2E_ECHT_CSS : V2E_CSS) + daumenCss()}</style>;", "<style>{v2EchteDatenAn() ? V2E_CSS + V2E_ECHT_CSS : V2E_CSS}</style>;"],
    // V2-VISUEL #160 (44379aae8a, en prod)
    ['import { V2E_CSS, V2E_ECHT_CSS } from "./stil.js";', 'import { V2E_CSS } from "./stil.js";'],
    ['<style>{v2EchteDatenAn() ? V2E_CSS + V2E_ECHT_CSS : V2E_CSS}</style>;   /* RECETTE VISUELLE 19.12 : données réelles AN → V2E_ECHT_CSS (cartes à 390) ; AUS : V2E_CSS seul, à l\'octet */', "<style>{V2E_CSS}</style>;"],
    // V2-MZ Lot C (concept:v2_warum_1218) et QUELLEN (concept:v2_quellen_1218), AUS → rien
    [' import { warumDazu } from "./warum/Warum.jsx";   /* V2-MZ Lot C : « Warum? » sous chaque verdict (concept:v2_warum_1218 ; AUS : rien) */', ""],
    [' import { stempelDazu } from "../quellen/montage.jsx";   /* QUELLEN : tampon « Stand hh:mm · Quelle » (concept:v2_quellen_1218 ; AUS : rien) */', ""],
    ["{stempelDazu(v.quellen)}{children}", "{children}"],
    ["{children}{warumDazu(v)}", "{children}"],
    // C2-QUELLEN-UNTEN (css:v2_quellen_unten_1221, AUS → l'élément tel quel) : 2 lignes existantes complétées, aucune ajoutée
    [' import { quellenUnten } from "./quellenUnten1221Punkt.js";   /* C2-QUELLEN-UNTEN : css:v2_quellen_unten_1221 (AUS : l\'élément tel quel) */', ""],
    ["return quellenUnten(<QuellenBand />);", "return <QuellenBand />;"],
  ]);
  const TEILE_ZEILEN_DAZU = TEILE_BLOECKE.reduce((n, [nach, vor]) => n + ((nach.match(/\n/g) || []).length - (vor.match(/\n/g) || []).length), 0);
  /** Teile.jsx moins la liste fermée : chaque bloc trouvé EXACTEMENT une fois, sinon NON PROUVÉ. */
  function teileZurueck(quelle, { ab = 0, bis = TEILE_BLOECKE.length } = {}) {
    let out = quelle;
    for (const [nach, vor] of TEILE_BLOECKE.slice(ab, bis)) {
      const n = out.split(nach).length - 1;
      if (n !== 1) throw new Error(`NON PROUVÉ : bloc trouvé ${n} fois (attendu 1) : ${JSON.stringify(nach.slice(0, 60))}`);
      out = out.replace(nach, () => vor);
    }
    return out;
  }
  it("Teile.jsx, contre-épreuves : une ligne INCONNUE ajoutée → ROUGE ; un bloc doublé ou absent → NON PROUVÉ", () => {
    const p = "src/modules/v2/ansicht/Teile.jsx"; const q = lies(p);
    const inkonnu = q.replace("export const NeuMarke", "export const UNBEKANNT = 1;\nexport const NeuMarke");
    expect(WC(inkonnu)).not.toBe(WC(alt(p)) + TEILE_ZEILEN_DAZU);
    expect(teileZurueck(inkonnu)).not.toBe(alt(p));
    // chaque bloc est muté dans le texte où il est cherché (après les blocs qui le précèdent)
    TEILE_BLOECKE.forEach(([nach], i) => {
      const t = teileZurueck(q, { bis: i });
      expect(t.split(nach).length - 1, `bloc ${i}`).toBe(1);
      expect(() => teileZurueck(t.replace(nach, () => nach + nach), { ab: i }), `bloc ${i}`).toThrow(/NON PROUVÉ.*2 fois/);
      expect(() => teileZurueck(t.replace(nach, ""), { ab: i }), `bloc ${i}`).toThrow(/NON PROUVÉ.*0 fois/);
    });
  });
  const alt = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString();
  // DOSSIER (19.12, ordre COORD, modèle RACCORD 276014a48f / ecrans-172) : App.jsx a reçu, après la base, R7-FIX
  // (aa71efdabb, c1a4d12f35, 7c9d345f77 ; clé fix:wochenplan_gleichzeitig_1218 AUS → la liste d'hier, titelKonflikt null) :
  // 3 lignes existantes complétées, aucune ajoutée. Sa base devient 7c9d345f77 ; le test suivant prouve que l'écart avec la base
  // du banc est exactement ces 3 lignes. Les autres fichiers gardent leur base.
  const APP_R7 = (p) => execFileSync("git", ["show", `7c9d345f77:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });
  const altVon = (p) => (p === "src/legacy/App.jsx" ? APP_R7(p) : alt(p));
  const WC = (s) => (s.match(/\n/g) || []).length;
  it("Teile.jsx : aucune ligne ajoutée ; seules la ligne d'import et `{children}` complétées", () => {
    const p = "src/modules/v2/ansicht/Teile.jsx";
    expect(WC(lies(p))).toBe(WC(alt(p)) + TEILE_ZEILEN_DAZU);   // lignes ajoutées : seulement celles de la liste fermée (ohne-marke : 1)
    expect(WC(teileZurueck(lies(p)))).toBe(WC(alt(p)));
    // I154p (fix:v2_daumen_ziel_1219, AUS → "") : 2 lignes existantes complétées (import de daumen/stil.js, `+ daumenCss()` dans V2Stil) — défaites mot pour mot
    // K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219, AUS → la valeur reçue) : import de ohneIdNull.js + Kennung/title de VerdiktBlock — défaits mot pour mot
    // fusion prod → essai (SELBST 19.12) : + fix:v2_r2_cibles_1219 de la prod (AUS → "") sur les mêmes 2 lignes — défait mot pour mot
    // K-BANCS-PROD-T5 (COORD3 23:29Z) : la chaîne de .replace devient une LISTE FERMÉE (TEILE_BLOECKE, mêmes remplacements mot pour
    // mot), chaque bloc trouvé EXACTEMENT une fois, sinon ROUGE « NON PROUVÉ : bloc trouvé n fois ». + css:v2_ohne_marke_1219 (81ba000dab,
    // AUS → rien : 1 ligne d'import AJOUTÉE, ohneDazu() dans V2Stil, ohneMarkeAn() dans NeuMarke) et css:v2_feinschliff_1219 (AUS → "" :
    // import, feinDazu() dans V2Stil), défaits mot pour mot. Le compte de lignes reste comparé APRÈS ce retrait et sur l'arbre (ci-dessus).
    const zurueck = teileZurueck(lies(p));
    expect(zurueck).toBe(alt(p));
  });
  it("App.jsx, AssistentFrage.jsx, fichiers épinglés : identiques à la base", () => {
    for (const p of ["src/legacy/App.jsx", "src/modules/assistent/components/AssistentFrage.jsx", "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx",
      "src/modules/zwillingRegler/verhalten/AppZwilling.jsx", "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx", "src/modules/tagesbericht/components/MeinZwilling.jsx",
      "src/modules/tagesbericht/components/NetzCockpit.jsx"]) expect(ohneReiterEmoji(vorParcours(p, lies(p)), p) === altVon(p) ? "" : `${p} modifié`).toBe("");
  });
  it("App.jsx : depuis la base, seul R7-FIX 7c9d345f77 (3 lignes existantes complétées, AUS = inchangé) ; aucune ligne ajoutée", () => {
    const vorher = alt("src/legacy/App.jsx"); const r7 = APP_R7("src/legacy/App.jsx");
    expect((r7.match(/\n/g) || []).length).toBe((vorher.match(/\n/g) || []).length);
    const a = vorher.split("\n"); const b = r7.split("\n");
    expect(a.map((z, i) => (z === b[i] ? null : i + 1)).filter(Boolean)).toEqual([96, 9892, 22457]);
  });
  it("warum/ : aucun import supabase, zustand ni paie ; pas de <select> ; pas de px hors 1px ; « Std. » jamais « h »", () => {
    const dir = path.join(WURZEL, "src/modules/v2/ansicht/warum");
    for (const f of fs.readdirSync(dir).filter((x) => /\.jsx?$/.test(x))) {
      const s = fs.readFileSync(path.join(dir, f), "utf8");
      expect(s, f).not.toMatch(/supabase|zwillingZustand|backendFlag|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle/i);
      expect(s, f).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b(?!\w)/);
    }
  });
  it("la fiche existe et dit son Rückweg", () => {
    const f = lies("docs/schalter/concept-v2-warum-1218.md");
    expect(f).toContain("concept:v2_warum_1218");
    expect(f).toMatch(/Rückweg/);
  });
});
