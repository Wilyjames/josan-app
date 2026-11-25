// ============================================================
//  TAGESBERICHT · G3 — LERNEN, LE CALCUL PUR (src/modules/tagesbericht/lernen.js, clé tagesbericht:lernen).
//   ① normaliser : casse, espaces, ponctuation, accents, umlauts (ä → ae comme stammOps.funktionSlug), chiffres,
//     marques du champ et préfixes de liste ; le schluessel = empreinte (lib/erfahrung) du noyau
//   ② écartés, jamais proposés, jamais rendus : UN CAS PAR MOTIF (montant ×3, mot d'argent, nom connu, forme de
//     nom, e-mail, trop court, trop long) ; un texte à montant ne prête jamais son jour ni son texte à son voisin
//   ③ le seuil = le détecteur existant de koordination (importé, pas recopié) : 3 jours DISTINCTS sur 28 ;
//     2 jours → rien ; le même jour deux fois (deux champs, deux personnes) = une fois ; hors fenêtre → rien
//   ④ par fonction : le même texte dans deux fonctions ne s'additionne pas ; fonction archivée → rien
//   ⑤ jamais par personne : clés exactes, aucun profil_id dans la sortie ; < 2 auteurs → ni jours ni nombre
//   ⑥ déjà décidé (refusé ou accepté) → jamais reproposé (même texte normalisé + même fonction) ; tâche fixe en
//     vigueur au même noyau → rien
//  Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import {
  normalisieren, kern, schluesselVon, zeilenVon, ausschlussGrund, namenWoerter, vorschlaegeBerechnen,
  nachFunktion, belegText, lernZeitraum, grundOk, AUSSCHLUSS, AUTOREN_MIN, fnv1a36,
} from "../lernen.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { LERNEN_SCHALTER } from "../schalter.js";
import { empreinte } from "../../../lib/erfahrung/lehren.js";
import { WIEDERKEHR_MAL, WIEDERKEHR_TAGE, GELD_SCHLUESSEL } from "../../koordination/logic.js";

const HEUTE = "2026-11-25";
const P1 = "00000000-0000-4000-8000-0000112523a1";
const P2 = "00000000-0000-4000-8000-0000112523a2";
const TH = { tank: "t-tank", ln: "t-ln", lnAlt: "t-ln-alt" };
const STAMM = {
  funktionen: [{ id: "tank", name: "Tank", position: 1, archiviert: false }, { id: "ln", name: "Leistungsnachweise", position: 2, archiviert: false },
    { id: "alt", name: "Altes Büro", position: 3, archiviert: true }],
  themen: [{ id: TH.tank, funktion_id: "tank", titel: "Tankbelege prüfen", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: TH.ln, funktion_id: "ln", titel: "LN schreiben", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: "t-alt", funktion_id: "alt", titel: "Ablage", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false }],
};
/** Un rapport : jours = [[datum, thema_id, erledigt, geplant]]. */
const bericht = (profil, jours) => ({
  profil_id: profil,
  themen: [{ id: TH.tank, funktion_id: "tank" }, { id: TH.ln, funktion_id: "ln" }, { id: "t-alt", funktion_id: "alt" }],
  tage: jours.map(([datum, thema_id, erledigt = null, geplant = null]) => ({ datum, eintraege: [{ thema_id, erledigt, geplant, zielbezug: null }] })),
});
const rechne = (berichte, o = {}) => vorschlaegeBerechnen({ berichte, stamm: STAMM, heute: HEUTE, ...o });

describe("① normaliser", () => {
  it("casse, espaces, ponctuation, umlauts (ä → ae), accents, ß, chiffres, marques et préfixes de liste", () => {
    expect(normalisieren("  Tankbelege   PRÜFEN!! ")).toBe("tankbelege pruefen");
    expect(normalisieren("**Tankbelege** //prüfen//")).toBe("tankbelege pruefen");
    expect(normalisieren("Café-Rechnung, Straße")).toBe("cafe rechnung strasse");
    expect(normalisieren("Akte 2026/11 ablegen")).toBe("akte ablegen");
    expect(zeilenVon("- Post holen\n1. Ablage machen\n[x] Fax senden\n\n  ")).toEqual(["Post holen", "Ablage machen", "Fax senden"]);
  });
  it("le noyau retire les mots vides ; deux écritures du même texte ont le même schluessel (empreinte de lib/erfahrung)", () => {
    expect(kern("Die Tankbelege heute prüfen")).toBe("tankbelege pruefen");
    expect(schluesselVon("- tankbelege PRUEFEN!")).toBe(schluesselVon("Tankbelege prüfen"));
    expect(schluesselVon("Tankbelege prüfen")).toBe(empreinte("tankbelege pruefen"));
    expect(schluesselVon("Tankbelege prüfen")).toMatch(/^[0-9a-z]{1,7}$/);   // la forme que le serveur accepte
    expect(schluesselVon("Tankkarten prüfen")).not.toBe(schluesselVon("Tankbelege prüfen"));
  });
  it("frontière S6-K ⑥ : lernen.js n'importe PAS l'Erfahrungsgedächtnis ; sa copie fnv1a36 rend exactement empreinte de lib/erfahrung", () => {
    const quelle = readFileSync(fileURLToPath(new URL("../lernen.js", import.meta.url)), "utf8");
    expect(quelle).not.toMatch(/from\s+["'][^"']*erfahrung/);
    const proben = ["", "a", "tankbelege pruefen", "ln schreiben", "post holen ablage", "äöüß", "x".repeat(500), null, undefined, 12345,
      "Café-Rechnung Straße", "\u{1F600} emoji", "tab\tund\nzeile"];
    for (let i = 0; i < 200; i += 1) proben.push(String.fromCharCode(...Array.from({ length: (i % 37) + 1 }, (_, j) => 32 + ((i * 7919 + j * 104729) % 900))));
    for (const p of proben) expect(fnv1a36(p), String(p)).toBe(empreinte(p));
  });
});

describe("② écartés : un cas par motif, jamais proposés", () => {
  const namen = namenWoerter(["Bea Berg", "carl.conrad"]);
  const FAELLE = [
    ["betrag_waehrung", "Rechnung 120 € prüfen"],
    ["waehrung_betrag", "EUR 45 an Lieferant überweisen"],
    ["preis_dezimal", "Barkasse 12,50 abgleichen"],
    ["geld_wort", "Kosten der Reinigung prüfen"],
    ["name_bekannt", "Unterlagen von Bea abholen"],
    ["name_anrede", "Rückruf bei Herrn Krause machen"],
    ["email", "Mail an info@beispiel.invalid schreiben"],
    ["zu_kurz", "Post"],
    ["zu_lang", "Ablage " + "sortieren ".repeat(14)],
  ];
  for (const [code, zeile] of FAELLE) {
    it(`motif « ${code} » : « ${zeile.slice(0, 40)} »`, () => {
      expect(ausschlussGrund(zeile, { namen })).toBe(code);
      // trois jours d'affilée et deux auteurs : toujours rien
      const r = rechne([bericht(P1, [["2026-11-20", TH.tank, zeile], ["2026-11-23", TH.tank, zeile]]), bericht(P2, [["2026-11-24", TH.tank, zeile]])],
        { namen: ["Bea Berg", "carl.conrad"] });
      expect(r.vorschlaege).toEqual([]);
      expect(r.ausgeschlossen[code]).toBe(3);
    });
  }
  it("les variantes des montants : « 1.234,56 », « 12.50 », « 5 Euro », « €8 » ; un jour daté (« 12.05.2026 ») et une heure restent", () => {
    for (const z of ["Saldo 1.234,56 buchen", "Porto 12.50 erfassen", "Spende 5 Euro sammeln", "Gebühr €8 klären"]) expect(ausschlussGrund(z), z).not.toBeNull();
    expect(ausschlussGrund("Frist 12.05.2026 eintragen")).toBeNull();
    expect(ausschlussGrund("Besprechung um 14:30 vorbereiten")).toBeNull();
  });
  it("le mot d'argent est GELD_SCHLUESSEL de koordination, tel quel (prudence : « Lohnliste » aussi)", () => {
    expect(AUSSCHLUSS.geld_wort).toBe(GELD_SCHLUESSEL);
    expect(ausschlussGrund("Lohnliste vorbereiten")).toBe("geld_wort");
  });
  it("un nom de compte : chaque mot de 3 lettres et plus ; « Frau » seule (sans nom) n'écarte pas", () => {
    expect([...namenWoerter(["Bea Berg", "carl.conrad", "Al"])].sort()).toEqual(["bea", "berg", "carl", "conrad"]);
    expect(ausschlussGrund("Akte Conrad ablegen", { namen })).toBe("name_bekannt");
    expect(ausschlussGrund("frauenbeauftragte informieren")).toBeNull();
  });
  it("un texte à montant ne prête ni son jour ni son texte à la forme sans montant (même noyau)", () => {
    const r = rechne([bericht(P1, [["2026-11-20", TH.tank, "Rechnung prüfen"], ["2026-11-23", TH.tank, "Rechnung prüfen"],
      ["2026-11-24", TH.tank, "Rechnung 120 € prüfen"]]), bericht(P2, [["2026-11-24", TH.tank, "Rechnung 99,90 prüfen"]])]);
    expect(r.vorschlaege).toEqual([]);   // 2 jours seulement sans montant
    const r2 = rechne([bericht(P1, [["2026-11-20", TH.tank, "Rechnung prüfen"], ["2026-11-23", TH.tank, "Rechnung prüfen"],
      ["2026-11-24", TH.tank, "Rechnung prüfen"], ["2026-11-25", TH.tank, "Rechnung 120 € prüfen"]])]);
    expect(r2.vorschlaege.map((v) => v.text)).toEqual(["Rechnung prüfen"]);
    expect(JSON.stringify(r2)).not.toMatch(/120|€/);
  });
});

describe("③ le seuil : le détecteur existant de koordination (3 jours distincts sur 28)", () => {
  it("importé, pas recopié : lernen.js n'écrit ni 3 ni 28", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/lernen.js"), "utf8");
    expect(src).toMatch(/import \{[^}]*istWiederkehrend[^}]*\} from "\.\.\/koordination\/logic\.js"/);
    expect(src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")).not.toMatch(/\b(28|WIEDERKEHR_MAL\s*=)\b/);
    expect([WIEDERKEHR_MAL, WIEDERKEHR_TAGE]).toEqual([3, 28]);
  });
  it("3 jours distincts → proposé ; 2 jours → rien", () => {
    const drei = rechne([bericht(P1, [["2026-11-02", TH.tank, "Postfach leeren"], ["2026-11-10", TH.tank, null, "Postfach leeren"], ["2026-11-24", TH.tank, "Postfach leeren"]])]);
    expect(drei.vorschlaege.map((v) => [v.funktion_id, v.text])).toEqual([["tank", "Postfach leeren"]]);
    const zwei = rechne([bericht(P1, [["2026-11-10", TH.tank, "Postfach leeren"], ["2026-11-24", TH.tank, "Postfach leeren"]])]);
    expect(zwei.vorschlaege).toEqual([]);
  });
  it("le même jour deux fois (Erledigt ET Geplant, ou deux personnes) compte UNE fois", () => {
    const r = rechne([bericht(P1, [["2026-11-23", TH.tank, "Postfach leeren", "Postfach leeren"]]), bericht(P2, [["2026-11-23", TH.tank, "Postfach leeren"], ["2026-11-24", TH.tank, "Postfach leeren"]])]);
    expect(r.vorschlaege).toEqual([]);
  });
  it("hors de la fenêtre (plus de 28 jours) : ne compte pas ; un jour futur non plus", () => {
    const r = rechne([bericht(P1, [["2026-10-20", TH.tank, "Postfach leeren"], ["2026-11-23", TH.tank, "Postfach leeren"], ["2026-11-24", TH.tank, "Postfach leeren"], ["2026-11-27", TH.tank, "Postfach leeren"]])]);
    expect(r.vorschlaege).toEqual([]);
    expect(lernZeitraum(HEUTE)).toEqual({ von: "2026-10-28", bis: HEUTE });
    expect(lernZeitraum("25.11.2026")).toBeNull();
  });
});

describe("④ par fonction", () => {
  it("le même texte dans deux fonctions ne s'additionne pas (2 + 2 jours → rien)", () => {
    const r = rechne([bericht(P1, [["2026-11-20", TH.tank, "Ordner sortieren"], ["2026-11-23", TH.tank, "Ordner sortieren"],
      ["2026-11-20", TH.ln, "Ordner sortieren"], ["2026-11-24", TH.ln, "Ordner sortieren"]])]);
    expect(r.vorschlaege).toEqual([]);
  });
  it("chaque fonction a ses propositions, rangées par position de fonction ; une fonction archivée ne propose rien", () => {
    const jours = (th, t) => [["2026-11-20", th, t], ["2026-11-23", th, t], ["2026-11-24", th, t]];
    const r = rechne([bericht(P1, [...jours(TH.ln, "Nachweise scannen"), ...jours(TH.tank, "Karten sperren"), ...jours("t-alt", "Archiv räumen")])]);
    expect(r.vorschlaege.map((v) => [v.funktion_id, v.funktion, v.text])).toEqual([["tank", "Tank", "Karten sperren"], ["ln", "Leistungsnachweise", "Nachweise scannen"]]);
    expect(nachFunktion(r.vorschlaege).map((g) => [g.funktion_id, g.vorschlaege.length])).toEqual([["tank", 1], ["ln", 1]]);
  });
});

describe("⑤ jamais par personne", () => {
  const jours = [["2026-11-20", TH.tank, "Kassenbuch abgleichen"], ["2026-11-23", TH.tank, "Kassenbuch abgleichen"], ["2026-11-24", TH.tank, "Kassenbuch abgleichen"]];
  it("un seul auteur : ni jours ni nombre (belegt null) ; aucune clé de personne ; aucun uuid de profil dans la sortie", () => {
    const r = rechne([bericht(P1, jours)]);
    expect(r.vorschlaege).toHaveLength(1);
    expect(Object.keys(r.vorschlaege[0]).sort()).toEqual(["belegt", "funktion", "funktion_id", "schluessel", "text"]);
    expect(r.vorschlaege[0].belegt).toBeNull();
    expect(belegText(r.vorschlaege[0])).toBe("Wiederholt sich in den Berichten dieser Funktion");
    expect(JSON.stringify(r)).not.toContain(P1);
    expect(JSON.stringify(r)).not.toMatch(/profil|autor|person/i);
  });
  it(`au moins ${AUTOREN_MIN} auteurs : les jours et leur nombre, jamais qui`, () => {
    const r = rechne([bericht(P1, jours.slice(0, 2)), bericht(P2, jours.slice(2))]);
    expect(r.vorschlaege[0].belegt).toEqual({ tage: ["2026-11-20", "2026-11-23", "2026-11-24"], anzahl: 3 });
    expect(belegText(r.vorschlaege[0])).toBe("An 3 Tagen in 4 Wochen geschrieben");
    const j = JSON.stringify(r);
    expect(j).not.toContain(P1);
    expect(j).not.toContain(P2);
  });
  it("ausgeschlossen : des nombres par motif, jamais un texte", () => {
    const r = rechne([bericht(P1, [["2026-11-24", TH.tank, "Rechnung 120 € prüfen\nPost"]])]);
    expect(r.ausgeschlossen).toEqual({ betrag_waehrung: 1, zu_kurz: 1 });
  });
});

describe("⑥ déjà décidé, déjà une tâche", () => {
  const jours = (t, th = TH.tank) => [["2026-11-20", th, t], ["2026-11-23", th, t], ["2026-11-24", th, t]];
  it("refusé (même texte normalisé + même fonction) : ne revient jamais ; accepté non plus ; une autre fonction, si", () => {
    const t = "Ordner sortieren";
    const k = schluesselVon(t);
    const berichte = [bericht(P1, [...jours("ordner SORTIEREN!"), ...jours(t, TH.ln)])];
    for (const art of ["abgelehnt", "angenommen"]) {
      const r = rechne(berichte, { entscheide: [{ funktion_id: "tank", schluessel: k, art }] });
      expect(r.vorschlaege.map((v) => v.funktion_id), art).toEqual(["ln"]);
      expect(r.ausgeschlossen.entschieden, art).toBe(3);
    }
  });
  it("une tâche fixe EN VIGUEUR au même noyau : rien ; une tâche close (gueltig_bis passé) : proposé", () => {
    expect(rechne([bericht(P1, jours("Die Tankbelege prüfen"))]).vorschlaege).toEqual([]);
    const stamm = { ...STAMM, themen: STAMM.themen.map((t) => (t.id === TH.tank ? { ...t, gueltig_bis: "2026-11-01" } : t)) };
    expect(vorschlaegeBerechnen({ berichte: [bericht(P1, jours("Tankbelege prüfen"))], stamm, heute: HEUTE }).vorschlaege).toHaveLength(1);
  });
  it("sans jour valide, sans stamm : rien, sans lever", () => {
    expect(vorschlaegeBerechnen({ berichte: [bericht(P1, jours("Ordner sortieren"))], stamm: STAMM, heute: "heute" }).vorschlaege).toEqual([]);
    expect(vorschlaegeBerechnen({ berichte: [bericht(P1, jours("Ordner sortieren"))], heute: HEUTE }).vorschlaege).toEqual([]);
    expect(vorschlaegeBerechnen().vorschlaege).toEqual([]);
  });
  it("le motif de refus : 3 à 300 caractères après trim ; la clé propre", () => {
    expect([grundOk(""), grundOk("  ab "), grundOk("abc"), grundOk("x".repeat(300)), grundOk("x".repeat(301))]).toEqual([false, false, true, true, false]);
    expect(LERNEN_SCHALTER).toBe("tagesbericht:lernen");
  });
});
