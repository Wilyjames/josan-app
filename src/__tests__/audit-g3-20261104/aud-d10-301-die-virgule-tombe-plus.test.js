// ============================================================
//  AUD-D10-301 / AUD-D09-301 (S1) — Business-Audit 04.11.2026, lot g3.
//  « 7,5 » devenait 75 l/100 km, « 380,50 » une panne à 38 050 €, « 7,50 »
//  une Warnweste à 750 € : `<input type="number">` en de-DE avale la
//  virgule. UN champ (`ZahlFeld`) et UNE lecture (`lib/zahlEingabe.js`).
//
//  Ce banc tient : ① la lecture (« 7,5 » → 7.5, « 380,50 » → 380.5,
//  « 1.234,56 » → 1234.56) et ses refus motivés ; ② l'affichage
//  « 1.234,56 » ; ③ le rendu du champ (texte, clavier décimal) ; ④ AUCUN
//  champ décimal ou monétaire de l'app (hors legacy/App.jsx, lot Lohn) n'est
//  encore un `<input type="number">`.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import { zahlEingabeLesen, zahlAnzeige, zahlPunktText, zahlAusWert } from "../../lib/zahlEingabe.js";
import ZahlFeld from "../../components/ZahlFeld.jsx";
import { kostenAusText } from "../../modules/v2/ansicht/zwilling/kostenText.js";   // K-ROUGES-C (remarque A6)

describe("① la lecture d'un nombre tapé à l'allemande", () => {
  it.each([
    ["7,5", 7.5], ["380,50", 380.5], ["1.234,56", 1234.56], ["7.5", 7.5], ["1234.56", 1234.56],
    ["1234,56", 1234.56], ["1.500", 1500], ["12.500", 12500], [" 23,05 € ", 23.05], ["0,5", 0.5],
  ])("« %s » → %s", (t, n) => {
    expect(zahlEingabeLesen(t)).toEqual({ wert: n, fehler: "" });
  });

  it("le séparateur n'est JAMAIS éliminé en silence : 7,50 n'est pas 750", () => {
    expect(zahlPunktText("7,50")).toBe("7.5");
    expect(zahlPunktText("380,50")).toBe("380.5");
    expect(Number(zahlPunktText("7,5"))).toBe(7.5);
  });

  it("ce qui n'est pas un nombre est refusé AVEC un motif, jamais lu de travers", () => {
    for (const t of ["abc", "7,5,0", "1.23.4", "7,5x"]) {
      const r = zahlEingabeLesen(t);
      expect(r.wert, t).toBe(null);
      expect(r.fehler, t).toMatch(/Zahl/);
    }
  });

  it("plus de décimales que permis : refus (la chaîne émise reste sans ambiguïté)", () => {
    expect(zahlEingabeLesen("1,234").fehler).toMatch(/Nachkommastellen/);
    expect(zahlEingabeLesen("1,234", { nachkomma: 3 }).wert).toBe(1.234);
    expect(zahlEingabeLesen("7,5", { nachkomma: 0 }).fehler).toMatch(/ganze Zahl/);
  });

  it("bornes jugées avec un motif", () => {
    expect(zahlEingabeLesen("-1", { min: 0 }).fehler).toMatch(/Mindestens 0/);
    expect(zahlEingabeLesen("101", { max: 100 }).fehler).toMatch(/Höchstens 100/);
  });

  it("vide reste vide, pas zéro (n°450)", () => {
    expect(zahlEingabeLesen("")).toEqual({ wert: "", fehler: "" });
    expect(zahlPunktText("  ")).toBe("");
  });

  it("la valeur d'état (nombre, ou chaîne JavaScript émise) se relit sans facteur mille", () => {
    expect(zahlAusWert("1.5")).toBe(1.5);
    expect(zahlAusWert("1.25")).toBe(1.25);
    expect(zahlAusWert(380.5)).toBe(380.5);
    expect(zahlAusWert("1.234,56")).toBe(1234.56);
  });
});

describe("② l'affichage allemand", () => {
  it("1234.56 → « 1.234,56 », 7.5 → « 7,5 », geld → « 380,50 »", () => {
    expect(zahlAnzeige(1234.56)).toBe("1.234,56");
    expect(zahlAnzeige(7.5)).toBe("7,5");
    expect(zahlAnzeige("380.5", { geld: true })).toBe("380,50");
    expect(zahlAnzeige("")).toBe("");
    expect(zahlAnzeige(null)).toBe("");
  });
  it("l'affichage se relit à l'identique (aller-retour)", () => {
    for (const n of [7.5, 380.5, 1234.56, 12500, 0.05]) expect(zahlEingabeLesen(zahlAnzeige(n)).wert).toBe(n);
  });
});

describe("③ le champ", () => {
  it("rend un champ texte à clavier décimal qui montre la virgule et le millier", () => {
    const html = renderToStaticMarkup(createElement(ZahlFeld, { className: "inp", value: "1234.56", geld: true, onChange: () => {}, type: "number", step: "0.01" }));
    expect(html).toMatch(/type="text"/);
    expect(html).toMatch(/inputMode="decimal"|inputmode="decimal"/);
    expect(html).toMatch(/value="1\.234,56"/);
    expect(html).not.toMatch(/step=/);
  });
});

// ------------------------------------------------------------
//  ④ L'INVENTAIRE : aucun champ décimal/monétaire en `type="number"`.
//  Un champ numérique ENTIER (Personen, Plätze, Stichprobe, Jahr…) n'est pas
//  concerné : la virgule n'y a rien à faire. Est décimal tout champ à `step`
//  fractionnaire, ou dont l'étiquette proche parle d'€ / l/100 / km / %.
// ------------------------------------------------------------
const RACINE = join(__dirname, "..", "..");
const STRIKT_ECARTES = new Set();
// Règle 13:18Z : « digita·lOhne » et « signa·lOhne » ne sont PAS de la paie — chemin EXACT, casse comprise, rien d'autre.
const LOHN_EXAKT = new Set(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
function fichiers(d, out = []) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (n === "__tests__" || n === "node_modules") continue;
    const dep = "src" + p.slice(RACINE.length).replace(/\\/g, "/");   // chemin relatif au dépôt (jamais le préfixe absolu)
    if (/lohn/i.test(dep) && !LOHN_EXAKT.has(dep)) { STRIKT_ECARTES.add(dep.replace(/^src\//, "")); continue; }   // STRICT (ordre n°18) : /lohn/i sur le chemin ENTIER, écarté AVANT toute lecture ou stat ; seules les 2 exceptions exactes (13:18Z) sont lues et jugées
    if (statSync(p).isDirectory()) fichiers(p, out);
    else if (/\.jsx?$/.test(n)) out.push(p);
  }
  return out;
}
const HORS_PERIMETRE = [/legacy[\\/]App\.jsx$/, /modules[\\/]lohn[\\/]/, /components[\\/]TarifFeld\.jsx$/];
// T36 → FAUTE design-stamm-5 (12.11.2026, M2.smart-f4) : la dispense héritée d'App.jsx (3 champs Kraftstoff de
// StammdatenSchirm.jsx en <input type="number">) est LEVÉE — les trois passent par `ZahlFeld`, le fichier est jugé comme les autres.

describe("④ plus aucun champ décimal en <input type=\"number\">", () => {
  it("aucun step fractionnaire, aucun champ € / l/100 km en type=number", () => {
    const fautifs = [];
    for (const f of fichiers(RACINE)) {
      if (HORS_PERIMETRE.some((r) => r.test(f))) continue;
      const L = readFileSync(f, "utf8").split("\n");
      L.forEach((l, i) => {
        if (!/<(input|LeseFeld)\b[^>]*type="number"/.test(l)) return;
        const umfeld = L.slice(Math.max(0, i - 1), i + 1).join(" "); // l'étiquette juste au-dessus et la ligne du champ
        if (/step="0\.\d+"|step="\d*\.\d+"/.test(l) || /€|l\/100|L\/100|Betrag|Kosten|Beitrag|Preis|Budget|Miete|Kaution|Marge|Verbrauch/.test(umfeld))
          fautifs.push(f.slice(RACINE.length) + ":" + (i + 1));
      });
    }
    expect(fautifs).toEqual([]);
  });

  it("règle stricte : hors paie nommée, seul austrittLohnGlocke.js est écarté par /lohn/i (les 2 exceptions exactes sont lues) — un nouveau venu doit être nommé ici", () => {
    fichiers(RACINE);
    const PAIE_NOMMEE = /(^|\/)lohn|AbwesenheitenView|vertretungQuelle|maLohnSicht|lohnPruefung|LohnAusgleichHinweis|LohnkostenAblage/i;
    const nurStrikt = [...STRIKT_ECARTES].filter((x) => /\.jsx?$/.test(x) && !PAIE_NOMMEE.test(x)).sort();
    expect(nurStrikt).toEqual(["modules/stammdaten/austrittLohnGlocke.js"]);   // « …Lohn… » : écarté par la règle stricte, non lu
    // les 2 exceptions exactes ne sont PAS écartées : elles sont dans le parcours, donc lues et jugées comme les autres
    const parcourus = fichiers(RACINE).map((f) => "src" + f.slice(RACINE.length).replace(/\\/g, "/"));
    for (const x of LOHN_EXAKT) expect(parcourus, x).toContain(x);
  });

  it("Fuhrpark : les huit champs de l'audit passent par ZahlFeld", () => {
    const s = readFileSync(join(RACINE, "modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");
    expect((s.match(/<ZahlFeld /g) || []).length).toBeGreaterThanOrEqual(8);
    expect(s).not.toMatch(/type="number" step="0\.0?1"/);
  });
});

describe("⑤ V2Zwilling « Kosten in € » : une frappe illisible vide le coût (K-ROUGES-C, remarque A6)", () => {
  it("lu à l'allemande", () => {
    expect(kostenAusText("1.200,50")).toBe("1200.5");   // texte à point, comme e.target.value de l'ancien type=number
    expect(kostenAusText("12")).toBe("12");
  });
  it("contre-épreuve : « 12a » → \"\", \"\" reste \"\", jamais 0", () => {
    for (const t of ["12a", "", "  ", "abc", "-5", null, undefined]) {
      expect(kostenAusText(t), String(t)).toBe("");
      expect(kostenAusText(t), String(t)).not.toBe(0);
    }
  });
  it("le champ écrit kosten par ce lecteur à CHAQUE frappe (aucune valeur lisible ne survit)", () => {
    const s = readFileSync(join(RACINE, "modules/v2/ansicht/zwilling/V2Zwilling.jsx"), "utf8");
    expect(s).toMatch(/kostenText: t, kosten: kostenAusText\(t\)/);
    expect(s).not.toMatch(/z !== null \? \{ kosten: z \}/);
  });
});
