// ============================================================
//  BEFUND LNS-N01 — « GES. LOHN — STUNDEN » RECOPIAIT « GRUNDLOHN — STUNDEN ».
//  Banc de non-régression, 05.09.2026.
//
//  CE QUI SE PASSAIT. Le gabarit porte TROIS compteurs en heures à droite de
//  l'en-tête (docs/VORLAGE-NACHWEIS.md §1) : `Grundlohn — Stunden`,
//  `Zus. Lohnk. — Stunden`, `Ges. Lohn — Stunden` (le total). Le §5 en donne la
//  règle, mot pour mot : « `Ges. Lohn (Stunden)` = Grundlohn-Stunden +
//  Zus.-Stunden ». `nachweisMonat` écrivait `gesLohnStunden: grundStunden` —
//  une COPIE. La troisième case ne totalisait rien : sur les douze documents du
//  test allégé VT-LNS elle ne différait JAMAIS de la première, le gabarit
//  imprimait deux fois la même valeur, et le lecteur croyait à un contrôle qui
//  n'existait pas (183 h au lieu de 223,5 ; 182,5 h au lieu de 341,5).
//
//  LA RÈGLE : le troisième compteur totalise ce que le décodage lui donne.
//  28.10.2026 · Inhaber : ce total, ce sont les heures PAYÉES — sans les
//  Zulage-Stunden (VORLAGE-NACHWEIS.md §5, note datée).
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";

const R2 = (x) => Math.round(x * 100) / 100;
const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString(); // lundi 10.08.2026
const NAME = "P-LNSN01-GESLOHN";

//  Grundlohn 18,00 €/h ; le code 225 porte un Funktionszusatz (+0,80 €/h), le
//  code 100 n'en porte aucun. Seules les heures du 225 sont donc « porteuses de
//  Zulagen » — c'est ce que le deuxième compteur mesure.
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
  funktionsZusaetze: { "225": 0.8 },
});

const schicht = (tag, funktion, net, von, bis) => ({
  name: NAME, monday: MONTAG, tag, funktion,
  von, bis, net, baustelle: "Speyer Bf", uhrzeit: `${von}-${bis}`,
  wirk: statusWirkung(""),
});

//  Deux journées de 7,5 h sans Zusatz (code 100) et deux de 8,08 h avec (code
//  225) : 15 h + 16,16 h = 31,16 h payées, dont 16,16 h à Zulage.
const EINSAETZE = [
  schicht(0, "100 SI", 450, "07:00", "14:30"),
  schicht(1, "100 SI", 450, "07:00", "14:30"),
  schicht(2, "225 ARB W", 485, "06:45", "15:20"),
  schicht(3, "225 ARB W", 485, "06:45", "15:20"),
];

const nw = () => nachweisMonat({ monat: "2026-08", name: NAME, sd: SD, einsaetze: EINSAETZE });

describe("LNS-N01 · le troisième compteur de l'en-tête totalise enfin les deux premiers", () => {
  it("LA MATIÈRE — les deux premiers compteurs disent deux choses différentes", () => {
    const n = nw();
    expect(n.kopf.grundlohnStunden, "toutes les heures payées").toBe(31.16);
    expect(n.kopf.zusLohnkStunden, "celles qui portent une Zulage").toBe(16.16);
    expect(n.zaehler.funktionen["100"]).toBe(15);
    expect(n.zaehler.funktionen["225"]).toBe(16.16);
    expect(n.lohnkosten.funktionen["225"].zusatz).toBe(0.8);
    expect(n.lohnkosten.funktionen["100"].zusatz, "aucune Zulage sur ce code").toBe(0);
  });

  //  28.10.2026 · INHABER-ENTSCHEID (anpassung datée, même force) : « Zulage-
  //  Stunden zählen nicht in Ges. Lohn Stunden ». Une heure à Zulage est déjà une
  //  heure payée du Grundlohn ; la somme de LNS-N01 la comptait deux fois
  //  (47,32 h pour 31,16 h réellement payées). Ges. Lohn = heures PAYÉES.
  it("INHABER 28.10.2026 — Ges. Lohn = heures payées ; les Zulage-Stunden n'y entrent pas", () => {
    const n = nw();
    expect(n.kopf.gesLohnStunden, "31,16 h payées, pas 31,16 + 16,16").toBe(31.16);
    expect(n.kopf.gesLohnStunden).not.toBe(R2(n.kopf.grundlohnStunden + n.kopf.zusLohnkStunden));
    expect(n.kopf.zusLohnkStunden, "les Zulage-Stunden gardent leur case").toBe(16.16);
  });

  it("INHABER 28.10.2026 — c'est la règle du §5, note datée comprise", async () => {
    const { readFileSync } = await import("node:fs");
    const doc = readFileSync("docs/VORLAGE-NACHWEIS.md", "utf8");
    expect(doc).toContain("Inhaber 28.10.2026 : Zulage-Stunden zählen nicht in Ges. Lohn Stunden");
    expect(doc).not.toMatch(/^- `Ges\. Lohn \(Stunden\)` = Grundlohn-Stunden \+ Zus\.-Stunden\.$/m);
  });

  it("la case peinte du gabarit porte les heures payées — écran et PDF lisent le même champ", async () => {
    const n = nw();
    const d = nachweisVorlageDaten(n);
    expect(d.kopf.zaehlerRechts.map((z) => z.label))
      .toEqual(["Grundlohn", "Zus. Lohnk.", "Ges. Lohn"]);
    expect(d.kopf.zaehlerRechts.map((z) => z.wert)).toEqual([31.16, 16.16, 31.16]);
    expect(d.kopf.zaehlerRechts[2].wert).toBe(n.kopf.gesLohnStunden);
    const { readFileSync } = await import("node:fs");
    const tab = readFileSync("src/modules/lohn/components/NachweisTab.jsx", "utf8");
    expect(tab, "l'écran lit le même champ que le PDF").toMatch(/tt\("Ges\. Lohn Stunden"\)\}:<\/b> \{fh\(n\.kopf\.gesLohnStunden\)\}/);
  });

  it("LA GARDE — sans heure à Zulage, les deux cases coïncident SANS se recopier", () => {
    // La règle du §5 vaut aussi quand elle rend l'égalité : ce n'est plus une
    // copie, c'est une somme dont le second terme est zéro.
    const n = nachweisMonat({ monat: "2026-08", name: NAME, sd: SD,
      einsaetze: EINSAETZE.filter((e) => e.funktion === "100 SI") });
    expect(n.kopf.zusLohnkStunden).toBe(0);
    expect(n.kopf.gesLohnStunden).toBe(n.kopf.grundlohnStunden);
    expect(n.kopf.gesLohnStunden).toBe(15);
  });

  it("LA GARDE — le total se borne au centième, comme les deux compteurs qu'il somme", () => {
    const n = nw();
    for (const [k, v] of Object.entries(n.kopf))
      if (k.endsWith("Stunden")) expect(v, k).toBe(R2(v));
  });
});
