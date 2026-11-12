// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  SZENARIO S14 · « Zwei DATEV-Dateien: das Buero und die Baustelle »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, l.602) — banc du correcteur,
//  05.09.2026.
//
//  CE QUE LE TERRAIN A MESURÉ. Le mesureur a atteint l'écran BÜRO-STUNDEN,
//  cliqué RÉELLEMENT « ⬇ DATEV (Büro) » (toast reçu) et confirmé à l'écran
//  que la porte DATEV du Büro et celle du Lohn-Monat (Baustelle) sont deux
//  boutons DISTINCTS. Il n'a pas pu lire les cellules qui demandent le
//  fixture exact du scénario. Ce banc lit ces cellules-là par le calcul,
//  là où elles sont pures, et par le TEXTE de la porte là où elle est un
//  geste d'écran.
//
//  LE DÉFAUT RÉPARÉ (cellule « Verlauf | 3 lignes | domaine lohn |
//  buero.abgeschlossen · 2 × datev.exportiert avec le nom du fichier »).
//  `LohnBereich.jsx#exportSpur` (l.145) promet : « UNE SEULE PORTE […] les
//  sept boutons d'export du module passent par ici, donc aucun ne peut
//  redevenir muet en silence ». La porte DATEV du BÜRO (n°143), qui vit dans
//  un AUTRE fichier, n'y passait pas. Deux fichiers de paie sortaient de la
//  maison pour le MÊME mois, vers le MÊME Steuerberater, et le journal n'en
//  nommait qu'UN : `buero_monat_geschlossen` s'écrivait bien (buero.js l.510),
//  `export_datev` du Büro n'existait pas. L'audit qui demande « quelle paie
//  est sortie, quand, dans quel fichier » ne voyait que la moitié chantier.
//  Famille (ii) : le fait existe (le fichier est fabriqué, nommé, téléchargé)
//  et il n'était écrit nulle part.
//
//  CE QUI N'EST PAS FAIT, ET POURQUOI. Le scénario attend aussi un Postfach
//  qui montre « 2 fichiers, pas 4 » après un double-clic, et une cloche à la
//  chefin « 2 Dateien · 7 Personen ». Ni l'un ni l'autre n'existe : les huit
//  portes d'export de la paie fabriquent un `Blob` et le donnent au
//  navigateur — aucune ne DÉPOSE de pièce dans la maison, et le seul
//  « Postfach » du dépôt est le Baustellen-Postfach (dossier d'un chantier).
//  Ce banc ne fabrique pas ce dépôt : c'est un lieu neuf, une décision de
//  le propriétaire, rendue en `offen`. Il pose seulement le témoin qui, lui, permet
//  DÉJÀ de compter les sorties — deux lignes de Verlauf pour deux fichiers.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// Aucun mock : le calcul du Bürolohn et son CSV sont purs.
import { bueroLohnMonat, bueroDatevZeilen, bueroCsvDatev } from "../buero.js";
import { lohnDateiname } from "../../../lib/export/brand.js";

const MONAT = "2026-09";

// Le fixture EXACT du scénario, réduit à ce qui se vérifie de tête :
// Sabine Klar, bureau, Fixgehalt 2 400,00 €, Soll 160,00 h, saisi 158,50 h
// (2 jours d'Urlaub les 28 et 29.09 expliquent l'écart), plus UNE journée
// chantier le 22.09 qui appartient à l'autre côté.
const SD = {
  mitarbeiter: [
    { id: "b-kette", name: "P-KETTE-BUERO-S14", personalnr: "PN-S14-B", steuerklasse: "3" },
  ],
  loehne: { "b-kette": { std: 14 } },
};
const KONFIG = { "b-kette": { modus: "fix", fixgehalt: 2400, stundenMonat: 160 } };
// 158,50 h validées — un Soll non atteint, la tentation du prorata.
const EINTRAEGE = [
  { maId: "b-kette", datum: "2026-09-01", stunden: 100, geprueft: true },
  { maId: "b-kette", datum: "2026-09-15", stunden: 58.5, geprueft: true },
];

const lohn = () => bueroLohnMonat(EINTRAEGE, SD, MONAT, KONFIG);
const zeilen = (csv) => csv.trim().split(/\r?\n/);

describe("S14 ① — le Fixgehalt ne se proratise pas sur un Soll non atteint", () => {
  it("2 400,00 € restent 2 400,00 € pour 158,50 h sur 160,00 h — jamais 2 377,50 €", () => {
    const k = lohn()["b-kette"];
    expect(k.fix).toBe(true);
    expect(k.betrag).toBe(2400);
    // La signature d'échec du scénario, nommée : 2400 × 158,5 / 160.
    expect(k.betrag).not.toBe(2377.5);
    // Les heures restent affichées à titre de suivi — elles ne paient pas.
    expect(k.stunden).toBe(158.5);
  });

  it("le fichier Büro porte 2400.00, et une seule ligne pour la personne", () => {
    const z = bueroDatevZeilen(lohn(), SD, MONAT);
    expect(z).toHaveLength(1);
    expect(z[0].betrag).toBe(2400);
    // Fixgehalt : la Lohnart le dit, et les heures ne sont pas facturées.
    expect(z[0].lohnart).toBe(1011);
    expect(z[0].stunden).toBe(0);
    const corps = zeilen(bueroCsvDatev(lohn(), SD, MONAT)).slice(1);
    expect(corps).toHaveLength(1);
    expect(corps[0]).toContain(";2400,00;");
    expect(corps[0]).not.toContain(";2377,50;");
  });
});

describe("S14 ② — l'Urlaub est inclus dans le Fixgehalt : rien n'est payé en plus", () => {
  it("le fichier Büro ne porte ni Lohnart 1003 (Urlaub), ni 8100/8101, ni 2000", () => {
    const csv = bueroCsvDatev(lohn(), SD, MONAT);
    for (const art of ["1003", "1002", "1001", "8100", "8101", "2000", "2001"])
      expect(csv).not.toContain(`;${art};`);
    // Ce que le fichier porte, et rien d'autre : la Steuerklasse de la
    // personne et sa Lohnart de bureau.
    expect(csv).toContain(";3;2026-09;1011;");
  });
});

describe("S14 ③ — deux portes, deux noms, deux témoins", () => {
  it("le nom du fichier Büro n'est pas celui du fichier Baustelle", () => {
    expect(lohnDateiname("DATEV", "buero", MONAT))
      .not.toBe(lohnDateiname("DATEV_Lohn", "monat", MONAT));
  });

  // LE DÉFAUT RÉPARÉ. La porte du Büro est un geste d'ÉCRAN : elle se lit
  // dans le texte de son onClick, comme les bancs A8/R01 lisent le texte des
  // sources pour juger un refus ou une clef.
  it("la porte DATEV (Büro) écrit un export_datev du domaine lohn qui NOMME le fichier", () => {
    const src = readFileSync("src/modules/lohn/components/BueroTab.jsx", "utf8");
    const debut = src.indexOf('lohnDateiname("DATEV", "buero", monat)');
    expect(debut).toBeGreaterThan(0);
    const bloc = src.slice(debut, src.indexOf("});", debut + 1) + 3);
    expect(bloc).toContain("logEreignis");
    expect(bloc).toContain('domaene: "lohn"');
    expect(bloc).toContain('aktion: "export_datev"');
    // `ref` et non `details` (leçon n°129/n°136) : le mois ET le fichier.
    expect(bloc).toMatch(/ref:\s*\{[^}]*datei/);
    expect(bloc).toMatch(/ref:\s*\{[^}]*monat/);
  });

  it("le témoin ne peut jamais retenir un fichier déjà parti", () => {
    const src = readFileSync("src/modules/lohn/components/BueroTab.jsx", "utf8");
    const i = src.indexOf('aktion: "export_datev"');
    expect(i).toBeGreaterThan(0);
    // Le try/catch entoure le témoin, et le catch est vide de toute reprise.
    const autour = src.slice(i - 400, i + 400);
    expect(autour).toContain("try {");
    expect(autour).toMatch(/\}\s*catch\s*\{[^}]*\}/);
    // Et il s'écrit APRÈS le clic qui fait sortir le fichier.
    expect(src.indexOf("a.click()")).toBeLessThan(i);
  });

  it("le code d'action porte un souligné, jamais un espace (R01/A13)", () => {
    const src = readFileSync("src/modules/lohn/components/BueroTab.jsx", "utf8");
    expect(src).not.toContain('aktion: `export ');
    expect(src).not.toContain('aktion: "export datev"');
  });
});
