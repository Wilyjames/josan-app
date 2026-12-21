// ============================================================
//  V2 · MODELL · banc C2-CHIFFRES (compte 2, lot 1, 19.12.2026) — concept 6.2, concept 6.3, concept 6.4, concept 6.7.
//  Seulement ce qui manquait (achsen62.js, tafel64.js, distinkt67.js, chiffresSchalter.js) ; l'existant garde ses bancs
//  (zeit/__tests__/zeit.test.js, dossier/__tests__/segmente.test.js, modell/__tests__/entscheidung-1218.test.js).
//  Cas chiffrés du concept. Données fictives, aucun nom réel. TZ=UTC et TZ=Europe/Berlin donnent le même résultat.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join, relative } from "node:path";
import { readFileSync, statSync } from "node:fs";
import { STANDARD_FRISCHE, qualifizieren, qualifizierenText, gemeinsamTragfaehig } from "../achsen62.js";
import { KENNZAHLEN_64, kennzahlenTafel, reserveMobilisierbar, reserveSzenario, mehrkosten } from "../tafel64.js";
import { kennungAufloesen, distinkteStunden } from "../distinkt67.js";
import { V2_CHIFFRES, v2ChiffresAn } from "../chiffresSchalter.js";
import { schichtSegment, berlinMinuten } from "../../kern/zeit.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { HORIZONTE } from "../../zeit/zeitachse.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

const HIER = dirname(fileURLToPath(import.meta.url));
const MODELL = resolve(HIER, ".."), V2 = resolve(MODELL, ".."), SRC = resolve(V2, "../..");
const JETZT = berlinMinuten("2026-12-15", "01:40");
const NACHT = schichtSegment("2026-12-14", "22:00", "06:00");
const um = (tag, uhr) => berlinMinuten(tag, uhr);
const H = 60;

// ============================================================
describe("concept 6.2 · deux axes de qualification", () => {
  it("les seuils par défaut existent et viennent du dépôt (5 Min. = NEU_LESEN_MS, 60 Min. = horizon « jetzt »)", () => {
    expect(readFileSync(join(V2, "anschluss/zusatz.js"), "utf8")).toContain(`NEU_LESEN_MS = ${STANDARD_FRISCHE.frischMin} * 60 * 1000`);
    expect(STANDARD_FRISCHE.veraltetMin).toBe(HORIZONTE.find((x) => x.key === "jetzt").bis);
    expect(Object.keys(STANDARD_FRISCHE.quelle)).toEqual(["frischMin", "veraltetMin"]);
  });
  it("mesurée : 211,5 Std. des réponses de confirmation, source, date, périmètre — fraîche → porte la décision", () => {
    const q = qualifizieren({ wert: 211.5, einheit: "Std.", quelle: "Bestätigungsantworten", stand: "2026-12-15 01:38", umfang: "gelesener Umfang KW 51" }, { gelesenAm: JETZT - 2 }, JETZT);
    expect([q.art, q.frische, q.traegtEntscheidung, q.grund, qualifizierenText(q)]).toEqual(["gemessen", "frisch", true, null, "211,5 Std. · aktuell"]);
  });
  it("vieillissante : porte encore, avec le conseil de relire ; périmée : fait historique, ne porte PAS une décision actuelle", () => {
    const w = { wert: 8, einheit: "Std.", quelle: "Tagesbericht", stand: "x", umfang: "y" };
    const alt = qualifizieren(w, { gelesenAm: JETZT - 30 }, JETZT);
    expect([alt.frische, alt.traegtEntscheidung, alt.hinweis]).toEqual(["alternd", true, "wird alt: vor einer Entscheidung neu lesen"]);
    const v = qualifizieren(w, { gelesenAm: JETZT - 61 }, JETZT);
    expect([v.frische, v.historisch, v.traegtEntscheidung, qualifizierenText(v)]).toEqual(["veraltet", true, false, "8 Std. · veraltet (nur Geschichte)"]);
    expect(v.grund).toBe("veraltet: nur Geschichte, trägt keine aktuelle Entscheidung");
  });
  it("estimée (≈, méthode, intervalle), prévue, simulée : la nature reste dite ; ce qui manque empêche la décision", () => {
    const g = qualifizieren({ wert: 7.5, einheit: "Std.", art: "geschaetzt", methode: "Rückmeldeverzug", intervall: { unten: 6, oben: 9 } }, { gelesenAm: JETZT }, JETZT);
    expect([qualifizierenText(g), g.traegtEntscheidung]).toEqual(["≈ 7,5 Std. (6–9) · aktuell", true]);
    const p = qualifizieren({ wert: 40, einheit: "Std.", art: "prognose", horizont: "7 Tage" }, { gelesenAm: JETZT }, JETZT);
    expect([p.traegtEntscheidung, p.grund]).toEqual([false, "es fehlt: Berechnungsdatum, Annahmen"]);
    const s = qualifizieren({ wert: 16, einheit: "Std.", art: "simuliert", szenario: "Renfort sagt zu", abhaengigkeiten: ["Zusage Renfort"] }, { gelesenAm: JETZT }, JETZT);
    expect(qualifizierenText(s)).toBe("16 Std. (Simulation) · aktuell");
  });
  it("inconnue : tiret et motif, jamais 0 ; non lue, contradictoire, non autorisée (rien d'autre que le statut)", () => {
    const u = qualifizieren({ wert: null, einheit: "Std.", motiv: "keine Quelle für Bestätigungen", verantwortlich: "Disposition", naechstePruefung: "2026-12-15" }, { gelesenAm: JETZT }, JETZT);
    expect([qualifizierenText(u), u.traegtEntscheidung, u.grund]).toEqual(["— (keine Quelle für Bestätigungen)", false, "nicht gemessen"]);
    const w = { wert: 8, einheit: "Std.", quelle: "q", stand: "s", umfang: "u" };
    expect(qualifizieren(w, { gelesenAm: null }, JETZT).grund).toBe("nicht gelesen");
    expect(qualifizieren(w, { gelesenAm: JETZT, widerspruch: true }, JETZT).grund).toBe("widersprüchliche Quellen: Schluss ausgesetzt");
    const n = qualifizieren(w, { gelesenAm: JETZT, erlaubt: false }, JETZT);
    expect([n.wert, n.art, n.fehlt, qualifizierenText(n), n.traegtEntscheidung]).toEqual([null, null, [], "keine Berechtigung", false]);
  });
  it("des seuils donnés par l'appelant priment ; plusieurs valeurs : la décision n'est portée que si chacune la porte", () => {
    const w = { wert: 8, einheit: "Std.", quelle: "q", stand: "s", umfang: "u" };
    expect(qualifizieren(w, { gelesenAm: JETZT - 61, frischMin: 120, veraltetMin: 240 }, JETZT).frische).toBe("frisch");
    const a = qualifizieren(w, { gelesenAm: JETZT }, JETZT), b = qualifizieren(w, { gelesenAm: JETZT - 90 }, JETZT);
    expect(gemeinsamTragfaehig([{ name: "Plan", q: a }, { name: "Material", q: b }])).toEqual({ traegt: false, gruende: ["Material: veraltet: nur Geschichte, trägt keine aktuelle Entscheidung"] });
    expect(gemeinsamTragfaehig([{ name: "Plan", q: a }]).traegt).toBe(true);
  });
});

// ============================================================
describe("concept 6.3 · le libellé précise le niveau retenu (exposition unique, équipe indivisible)", () => {
  it("poste seul : niveau Posten ; équipe indivisible : impact direct ET étendu, dits séparément", () => {
    const seul = distinkteStunden([{ id: "P1", segment: NACHT, teilbar: true }], [{ id: "u", ursache: "unterkunft", dienst: "Unterkunft", postenId: "P1", segment: NACHT }]);
    expect(seul.niveau.text).toBe("direkt 8 Std. (Ebene: Posten)");
    const team = [{ id: "A", team: "T", segment: NACHT }, { id: "B", team: "T", segment: NACHT }];
    const r = distinkteStunden(team, [{ id: "u", ursache: "unterkunft", dienst: "Unterkunft", postenId: "A", segment: NACHT }]);
    expect([r.niveau.direktMinuten / H, r.niveau.erweitertMinuten / H, r.niveau.text]).toEqual([8, 16, "direkt 8 Std. · auf das ganze Team erweitert 16 Std."]);
  });
});

// ============================================================
describe("concept 6.4 · tableau de bord et dénominateurs", () => {
  const eingabe = {
    bedarf: { zugeteiltZulaessig: 72, festBestellt: 80 },
    schichten: [{ stunden: 8, bestaetigt: true, beginn: JETZT - 600 }, { stunden: 8, bestaetigt: false, beginn: JETZT - 60 }, { stunden: 8, bestaetigt: false, beginn: JETZT + 600 }],
    dienste: [{ stunden: 16, alleBedingungenGeprueft: true }, { stunden: 16, teilteam: true }, { stunden: 8, quelleUnbekannt: true }],
    leistungen: [{ stunden: 8, faelligAm: JETZT - 10, nachweisAm: JETZT - 20 }, { stunden: 8, faelligAm: JETZT - 10 }, { stunden: 8, faelligAm: JETZT + 10 }],
    einheiten: [{ stunden: 8, zustand: "endgueltig_nicht_erbracht" }, { stunden: 8, zustand: "nicht_erfasst" }],
    reserve: { personen: [{ id: "X", funktionen: ["SAKRA"], zonen: ["Nord"], frei: [NACHT] }], suche: { funktion: "SAKRA", zone: "Nord", segment: NACHT } },
    dokumente: [{ bestimmbar: true }, { bestimmbar: true }, { bestimmbar: true }, { bestimmbar: false }],
    kosten: { a: [{ id: "Miete", stand: "gebunden", betrag: 465 }], b: [{ id: "Miete", stand: "gebunden", betrag: 465 }, { id: "Hotel", stand: "fehlend" }, { id: "Fahrt", stand: "geschaetzt", betrag: 41.3 }] },
  };
  it("les huit indicateurs, dans l'ordre du concept, chacun avec numérateur ET dénominateur écrits", () => {
    const t = kennzahlenTafel(eingabe, JETZT);
    expect(t.zeilen.map((z) => z.key)).toEqual(KENNZAHLEN_64.map((k) => k.key));
    expect(t.zeilen.map((z) => z.satz)).toEqual([
      "72 Std. von 80 Std. · 90 % · Basis Plan",
      "8 Std. von 24 Std. · 33,3 %",
      "16 Std. von 40 Std. · 40 %",
      "8 Std. von 16 Std. · 50 %",
      "8 Std. endgültig verloren · 1 Fälle offen, nicht als Verlust gezählt",
      "1 Person frei · SAKRA · Zone Nord",
      "3 Einheiten von 4 Einheiten · 75 %",
      "Teilsumme – festgestellt +0,00 € · gebunden +0,00 € · geschätzt ≈ +41,30 € · fehlt: Hotel",
    ]);
    const b = t.zeilen[1], p = t.zeilen[2], n = t.zeilen[3];
    expect(b.faellig).toBe("8 Std. von 16 Std. · 50 %");
    expect([p.teilteams, p.quelleUnbekannt]).toEqual(["16 Std.", "8 Std."]);
    expect(n.nichtFaellig).toBe("8 Std. noch nicht fällig");
  });
  it("la couverture documentaire est présentée AVEC les autres pourcentages", () => {
    expect(kennzahlenTafel(eingabe, JETZT).prozente.map((z) => z.key)).toEqual(["bedarf", "bestaetigung", "bereitschaft", "nachweis", "dokumente"]);
  });
  it("dénominateur nul : « ohne Bezug » si l'absence de besoin est établie ; source muette : « nicht gelesen », jamais 0", () => {
    const t = kennzahlenTafel({ schichten: [], dokumente: [] }, JETZT);
    expect(t.zeilen.find((z) => z.key === "bestaetigung").quote).toBe("ohne Bezug");
    const leer = kennzahlenTafel({}, JETZT);
    expect(leer.zeilen.every((z) => z.zustand === "nicht_gelesen" && z.satz === "nicht gelesen · nicht gemessen")).toBe(true);
    expect(kennzahlenTafel({ bedarf: { zugeteiltZulaessig: 10, festBestellt: 0 } }, JETZT).zeilen[0].quote).toBe("nicht gemessen");
  });
  it("une nouvelle commande change la base : deux populations, jamais une amélioration", () => {
    const t = kennzahlenTafel({ bedarf: { zugeteiltZulaessig: 72, festBestellt: 80, quelleUnabhaengig: true, basis: "Bestellung KW 51", vorher: { zaehler: 80, nenner: 100, basis: "Bestellung KW 50" } } }, JETZT);
    expect(t.zeilen[0].satz).toBe("72 Std. von 80 Std. · 90 %");
    expect(t.zeilen[0].zweiPopulationen).toBe("80 % auf Basis Bestellung KW 50 · 90 % auf Basis Bestellung KW 51 – Basis geändert, kein Vergleich");
  });
  it("réserve : fonction, zone et plage ; zone ou disponibilité non lues → à part, jamais dans la réserve", () => {
    const P = [
      { id: "A", funktionen: ["SAKRA", "SIPO"], zonen: ["Nord"], frei: [NACHT] },
      { id: "B", funktionen: ["SAKRA"], zonen: ["Süd"], frei: [NACHT] },
      { id: "C", funktionen: ["SAKRA"], zonen: ["Nord"], frei: [schichtSegment("2026-12-14", "22:00", "02:00")] },
      { id: "D", funktionen: ["SAKRA"] },
    ];
    expect(reserveMobilisierbar(P, { funktion: "SAKRA", zone: "Nord", segment: NACHT })).toEqual({ funktion: "SAKRA", zone: "Nord", anzahl: 1, ids: ["A"], unbekannt: { anzahl: 1, ids: ["D"] } });
  });
  it("scénario simultané : une personne polyvalente apparaît dans deux recherches mais ne compte qu'une fois", () => {
    const P = [{ id: "A", funktionen: ["SAKRA", "SIPO"] }, { id: "B", funktionen: ["SIPO"] }];
    const r = reserveSzenario(P, [{ id: "s1", funktion: "SAKRA", anzahl: 1 }, { id: "s2", funktion: "SIPO", anzahl: 2 }]);
    expect(r.mehrfachKandidat).toEqual(["A"]);
    expect([r.gesucht, r.gedeckt]).toEqual([3, 2]);
    expect(r.jeSuche).toEqual([{ id: "s1", gesucht: 1, gedeckt: 1, ids: ["A"] }, { id: "s2", gesucht: 2, gedeckt: 1, ids: ["B"] }]);
  });
  it("coût supplémentaire : par état, montants manquants nommés, total partiel dit partiel", () => {
    expect(mehrkosten([{ id: "Miete", stand: "festgestellt", betrag: 100 }], [{ id: "Miete", stand: "festgestellt", betrag: 320 }]).text).toBe("festgestellt +220,00 € · gebunden +0,00 € · geschätzt ≈ +0,00 €");
  });
});

// ============================================================
describe("concept 6.7 · heures distinctes sans effacer le travail de chaque service", () => {
  const P = [{ id: "P1", engagementId: "E-14-N", segment: NACHT, teilbar: true }];
  const logement = { id: "u", ursache: "unterkunft", dienst: "Unterkunft", postenId: "P1", segment: { von: um("2026-12-14", "22:00"), bis: um("2026-12-15", "02:00") } };
  const material = { id: "m", ursache: "material", dienst: "Material", postenId: "P1", segment: { von: um("2026-12-15", "00:00"), bis: um("2026-12-15", "06:00") } };
  it("logement 22–2 et matériel 0–6 : 4 + 6 − 2 = 8 Std. ; chaque service garde ses heures et voit les MÊMES identifiants", () => {
    const r = distinkteStunden(P, [logement, material]);
    expect(r.exposition.direktMinuten / H).toBe(8);
    expect(r.jeDienst).toEqual({ Material: { minuten: 6 * H, posten: ["P1"], engagements: ["E-14-N"] }, Unterkunft: { minuten: 4 * H, posten: ["P1"], engagements: ["E-14-N"] } });
    expect(r.gemeinsam).toEqual(["P1"]);
  });
  it("affichage : « 8 Std. bedroht · 2 Ursachen · 0 Std. … · 8 Std., wenn beide behoben sind » (deux causes complètes)", () => {
    const r = distinkteStunden(P, [{ ...logement, segment: NACHT }, { ...material, segment: NACHT }]);
    expect(r.text).toBe("8 Std. bedroht · 2 Ursachen · 0 Std. durch eine einzelne Maßnahme · 8 Std., wenn beide behoben sind");
  });
  it("identité stable à travers un remplacement : le signal sur l'ancienne affectation reste sur le même poste ; boucle → zu klären", () => {
    expect(kennungAufloesen("Z-alt", [{ alt: "Z-alt", neu: "Z-mitte" }, { alt: "Z-mitte", neu: "P1" }])).toEqual({ id: "P1", weg: ["Z-alt", "Z-mitte", "P1"], zuKlaeren: false });
    const r = distinkteStunden(P, [{ ...logement, postenId: "Z-alt" }, material], { ersetzt: [{ alt: "Z-alt", neu: "P1" }] });
    expect(r.exposition.direktMinuten / H).toBe(8);
    expect(r.jeDienst.Unterkunft.posten).toEqual(["P1"]);
    const k = distinkteStunden(P, [{ ...logement, postenId: "a" }], { ersetzt: [{ alt: "a", neu: "b" }, { alt: "b", neu: "a" }] });
    expect([k.zuKlaeren, k.exposition.direktMinuten, k.exposition.offen.anzahl]).toEqual([["u"], 0, 1]);
  });
  it("deux personnes distinctes aux mêmes heures restent deux contributions", () => {
    const r = distinkteStunden([{ id: "P1", segment: NACHT, teilbar: true }, { id: "P2", segment: NACHT, teilbar: true }],
      [{ id: "a", ursache: "u", dienst: "Unterkunft", postenId: "P1", segment: NACHT }, { id: "b", ursache: "u", dienst: "Unterkunft", postenId: "P2", segment: NACHT }]);
    expect([r.exposition.direktMinuten / H, r.jeDienst.Unterkunft.minuten / H, r.jeDienst.Unterkunft.posten]).toEqual([16, 16, ["P1", "P2"]]);
  });
  it("les 107 Std. et les 176,5 Std. vues en ligne restent des agrégats distincts, jamais additionnés", () => {
    const r = distinkteStunden(P, [logement], { aggregate: [{ name: "Unterkunft-Liste", stunden: 107 }, { name: "Material-Liste", stunden: 176.5 }] });
    expect(r.aggregate.text).toBe("107 Std. (Unterkunft-Liste) und 176,5 Std. (Material-Liste) bleiben getrennte Summen, bis die Schichten abgeglichen sind");
    expect(r.aggregate.liste.every((a) => a.abgeglichen === false)).toBe(true);
    expect(JSON.stringify(r)).not.toContain("283,5");
  });
});

// ============================================================
describe("clé concept:v2_chiffres_1219 AUS : app identique à l'octet, moteurs purs", () => {
  const NEU = ["achsen62.js", "tafel64.js", "distinkt67.js", "chiffresSchalter.js"];
  const alle = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? alle(p) : [p]; });
  it("la clé est AUS par défaut (aucune carte) et sa fiche existe avec « Profil » et « Empfehlung: an »", () => {
    expect(V2_CHIFFRES).toBe("concept:v2_chiffres_1219");
    expect(v2ChiffresAn()).toBe(false);
    const f = readFileSync(resolve(SRC, "../docs/schalter/concept-v2-chiffres-1219.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* : .+$/m);
    expect(f).toContain("Empfehlung: an");
    expect(f).toContain("Lohn/Projekte : manuell, auf Wunsch des Chefs");
  });
  it("aucun fichier de l'app (hors bancs) n'importe les nouveaux modules ; modell/index.js ne les ré-exporte pas", () => {
    const code = alle(SRC).filter((p) => /\.(jsx?|mjs)$/.test(p) && !/__tests__/.test(p) && !NEU.some((n) => p.endsWith(`/modell/${n}`)) && !p.includes("/v2/ansicht/tafel/"));   // C2-INTEGRATION : seul consommateur admis, l'écran ansicht/tafel/ (c2-ecran-tafel, clé AUS concept:v2_ecran_tafel_1219)
    const treffer = code.filter((p) => NEU.some((n) => readFileSync(p, "utf8").includes(n.replace(/\.js$/, ""))));
    expect(treffer.map((p) => relative(SRC, p))).toEqual([]);
  });
  it("purs : aucun réseau, stockage, supabase ni paquet externe ; aucun fichier de paie atteint", () => {
    for (const n of ["achsen62.js", "tafel64.js", "distinkt67.js"]) {
      const r = reinheit(join(MODELL, n), { erlaubtUnter: V2 });
      expect(r.verboten).toEqual([]);
      expect(r.dateien.filter((p) => /lohn|woche\.js$|vertretungQuelle|lohnPruefung/i.test(p))).toEqual([]);
    }
  });
});

// C2-MUTATION-BANCS (I44) : Math.round → Math.floor restait vert (tous les cas chiffrés tombaient juste). Cas où l'arrondi compte.
describe("C2-MUTATION-BANCS · concept 6.4 / 6.7 · arrondis au plus proche", () => {
  it("coût supplémentaire : 1,10 € → 1,30 € = +0,20 € (pas +0,19 € : 1,3 − 1,1 = 0,1999… en flottant)", () => {
    expect(mehrkosten([{ id: "M", stand: "festgestellt", betrag: 1.1 }], [{ id: "M", stand: "festgestellt", betrag: 1.3 }]).text).toBe("festgestellt +0,20 € · gebunden +0,00 € · geschätzt ≈ +0,00 €");
  });
  it("somme d'un service non rapprochée : 7,46 Std. → « 7,5 Std. », 7,44 → « 7,4 Std. »", () => {
    const P = [{ id: "P1", segment: schichtSegment("2026-12-14", "06:00", "14:00"), teilbar: true }];
    const r = distinkteStunden(P, [], { aggregate: [{ name: "Liste A", stunden: 7.46 }, { name: "Liste B", stunden: 7.44 }] });
    expect(r.aggregate.text).toBe("7,5 Std. (Liste A) und 7,4 Std. (Liste B) bleiben getrennte Summen, bis die Schichten abgeglichen sind");
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    // I170e (COORD2 10:41Z) : la PREUVE devient prouvable sous le surveillant (qui cache les vrais noms de paie) — des NOMS
    // fabriqués passés au même prédicat que __ohnePaie (__istPaie), AVANT toute lecture : fs espionné, 0 appel. La garde reste.
    { const __spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
      try {
        const __namen = ["LohnX.jsx", "lohnY.js", "AbwesenheitenView.jsx", "Normal.jsx"];
        expect(__namen.filter((n) => !__istPaie(__join(__paieWurzel, "src/components", n)))).toEqual(["Normal.jsx"]);
        expect(__spione.map((s) => s.mock.calls.length)).toEqual([0, 0, 0, 0]);
      } finally { __spione.forEach((s) => s.mockRestore()); } }
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});
