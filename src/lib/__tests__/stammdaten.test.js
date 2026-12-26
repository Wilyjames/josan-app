// ============================================================
//  LES DONNÉES PERSONNELLES NE DOIVENT PAS PARTIR DANS LE BUNDLE.
//
//  INCIDENT DU 08.08.2026. `src/lib/stammdaten.js` portait
//  `MITARBEITER_STANDARD` : la liste livrée le 20.07 — 64 salariés,
//  24 numéros de portable, 22 adresses privées, en clair dans le code.
//
//  Le code compilé est servi en statique. Vérifié ce jour-là :
//    GET https://josan-cockpit.de/assets/woche-*.js
//    → 200, sans aucune authentification, 24 numéros dedans.
//  Ouvrir le site suffisait pour repartir avec l'annuaire.
//
//  Second effet, indépendant : la fusion faisait `basis.tel || alt.tel`
//  — la constante d'abord, la base ensuite. Corriger un numéro dans
//  l'app ne tenait donc pas ; au rechargement, l'ancien revenait.
//
//  Ce banc empêche le RETOUR. Il ne relit pas une intention : il fouille
//  les fichiers de production livrés.
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import process from "node:process";
import * as Stammdaten from "../stammdaten.js";
import { KUNDEN_STANDARD, mitarbeiterAlphabetisch, mitStandardStammdaten } from "../stammdaten.js";

const RACINE = path.resolve(process.cwd(), "src");

/** Tous les fichiers qui partent dans le bundle (les bancs restent dehors). */
function produktionsDateien(dir = RACINE, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__") produktionsDateien(f, out); }
    else if (/\.(js|jsx)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(f);
  }
  return out;
}
const FICHIERS = produktionsDateien();
const lis = (f) => fs.readFileSync(f, "utf8");
const court = (f) => f.replace(RACINE + path.sep, "").replace(/\\/g, "/");

describe("Aucune donnée personnelle dans le code livré", () => {
  // Les seuls numéros admis dans le code : ceux, manifestement inventés, du
  // jeu de démonstration. Tout autre échoue. Interdire « les numéros » en
  // bloc n'aurait pas tenu — la démo en a besoin ; et lister les VRAIS
  // numéros pour les exclure les remettrait dans le dépôt. Une liste blanche
  // renverse la charge : ajouter un numéro devient un geste visible, discuté.
  const DEMO_NUMMERN = [
    "+49 151 2345678", "+49 160 1122334", "+49 160 9988776",
    "49000000001", "49000000002",
  ];

  it("aucun numéro de portable en dehors de ceux, inventés, de la démo", () => {
    // 49 15x / 16x / 17x + 7 chiffres — la forme d'un mobile allemand.
    const re = /(?:00|\+)?49\s?1[5-7]\d[\s-]?\d{6,}/g;
    const coupables = [];
    for (const f of FICHIERS)
      for (const t of (lis(f).match(re) || []))
        if (!DEMO_NUMMERN.some((d) => d.replace(/\s/g, "") === t.replace(/\s/g, "")))
          coupables.push(court(f) + " → " + t);
    expect([...new Set(coupables)], "un numéro réel repart dans le bundle public").toEqual([]);
  });

  it("aucune des adresses privées de l'incident ne revient", () => {
    // Les cinq domiciles qui étaient publiés dans le jeu de démonstration.
    const ADRESSEN = [
      "Alzeyer Str. 113", "Langgasse 27", "Pfungstädter Str. 23",
      "Heidelberger Str. 15", "Jahnstraße 2, Kirrweiler",
    ];
    const coupables = [];
    for (const f of FICHIERS) {
      const src = lis(f);
      for (const a of ADRESSEN) if (src.includes(a)) coupables.push(court(f) + " → " + a);
    }
    expect(coupables, "une adresse privée est revenue").toEqual([]);
  });

  it("la liste des Mitarbeiter n'existe plus dans le code", () => {
    // Elle avait fait son travail le 20.07 ; la base est la seule source.
    expect(Stammdaten.MITARBEITER_STANDARD, "MITARBEITER_STANDARD est revenue").toBeUndefined();
    expect(lis(path.join(RACINE, "lib/stammdaten.js"))).not.toContain("MITARBEITER_STANDARD = [");
  });
});

describe("mitStandardStammdaten — les clients oui, les personnes non", () => {
  it("classe tous les Mitarbeiter par nom sans modifier la liste source", () => {
    const source = [
      { id: "3", name: "Öztürk" },
      { id: "2", name: "alain" },
      { id: "1", name: "Änne" },
      { id: "4", name: "" },
    ];
    expect(mitarbeiterAlphabetisch(source).map((m) => m.id)).toEqual(["2", "1", "3", "4"]);
    expect(source.map((m) => m.id)).toEqual(["3", "2", "1", "4"]);
    expect(mitStandardStammdaten({ mitarbeiter: source }).mitarbeiter.map((m) => m.id))
      .toEqual(["2", "1", "3", "4"]);
  });

  it("ajoute les clients standard sans perdre les vôtres", () => {
    const sd = mitStandardStammdaten({ kunden: ["Eigenkunde"] });
    expect(sd.kunden).toEqual(expect.arrayContaining([...KUNDEN_STANDARD, "Eigenkunde"]));
  });

  it("un client enregistré comme fiche garde son nom, jamais « [object Object] »", () => {
    const sd = mitStandardStammdaten({ kunden: [{ id: "k1", name: "Eigenkunde" }, "Eigenkunde", { id: "k2" }] });
    expect(sd.kunden).toEqual([...KUNDEN_STANDARD, "Eigenkunde"]);
  });

  it("n'invente AUCUN Mitarbeiter", () => {
    expect(mitStandardStammdaten({}).mitarbeiter).toEqual([]);
    expect(mitStandardStammdaten().mitarbeiter).toEqual([]);
  });

  it("ne réécrit plus le téléphone ni l'adresse — la saisie fait foi", () => {
    // C'était le second défaut : la constante gagnait, et la correction
    // faite dans l'app disparaissait au rechargement suivant.
    const saisi = { id: "m1", name: "Enno Sandmark", tel: "0000 111", start: "Neue Adresse 1", sprache: "fr", pin: "9999" };
    const sd = mitStandardStammdaten({ mitarbeiter: [saisi] });
    expect(sd.mitarbeiter).toHaveLength(1);
    expect(sd.mitarbeiter[0]).toMatchObject({ tel: "0000 111", start: "Neue Adresse 1", pin: "9999", sprache: "fr" });
  });

  it("laisse le reste des Stammdaten intact", () => {
    const sd = mitStandardStammdaten({ verbrauch: 7, loehne: { m1: { std: 12 } } });
    expect(sd.verbrauch).toBe(7);
    expect(sd.loehne).toEqual({ m1: { std: 12 } });
  });
});
