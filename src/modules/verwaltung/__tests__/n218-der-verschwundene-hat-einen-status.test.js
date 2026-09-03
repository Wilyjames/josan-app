// ============================================================
//  n°218 — L'ID NU N'EST PAS UN NOM.
//
//  MESURÉ EN PRODUCTION le 17.08.2026 (TEST 39, écran Schulungen) :
//    THEMA « FINALTEST — Sicherheitsunterweisung » · MITARBEITER « 22zxqsj »
//  L'id `22zxqsj` (FINALTEST-MA-01, retiré des stammdaten après l'ancienne
//  campagne) s'affichait TEL QUEL dans la colonne MITARBEITER — un
//  identifiant technique imprimé à un humain, sans un mot d'explication.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT : l'échec du lookup est
//  DÉTECTÉ (c'est la branche `|| mitarbeiterId` elle-même) et converti en
//  silence au lieu d'être dit. La règle maison existait à trois lignes de
//  là : la Baustelle disparue de la table Kosten porte le suffixe
//  « nicht mehr vorhanden » (VerwaltungBereich, rameau Baustelle). Le
//  rameau Mitarbeiter, lui, ne le portait pas — ni les sept autres sites
//  de la famille (docs médicaux, journal des accès DSGVO, notification
//  d'expiration, Fuhrpark ×4).
//
//  DOCTRINE n°189 : « wer nicht mitkommt hat einen Namen » — et quand le
//  nom n'existe plus, le TROU se dit, il ne se maquille pas (leçon
//  « abgelaufen != fehlt » : un vide se nomme, jamais ne se condamne).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schulungenAngereichert, laeuftAbListe } from "../logic.js";

const NOW = new Date("2026-08-17T12:00:00");
const MITARBEITER = [{ id: "ma-anna", name: "Anna Muster" }];

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la logique PORTE le fait, au lieu de le taire.
// ---------------------------------------------------------------
describe("n218 · UNIT — l'échec du lookup devient un fait nommé (maFehlt)", () => {

  it("le cas de production : Mitarbeiter supprimé → maFehlt vrai, l'id reste lisible", () => {
    const [s] = schulungenAngereichert(
      [{ id: "s1", mitarbeiterId: "22zxqsj", thema: "FINALTEST", von: "2026-08-24", bis: "2026-08-25" }],
      MITARBEITER, NOW);
    expect(s.maFehlt, "le trou est un FAIT, pas un silence").toBe(true);
    expect(s.maName, "l'id reste pour la traçabilité").toBe("22zxqsj");
  });

  it("Mitarbeiter présent → maFehlt faux, le nom s'affiche", () => {
    const [s] = schulungenAngereichert(
      [{ id: "s1", mitarbeiterId: "ma-anna", thema: "X", von: "2026-08-24" }], MITARBEITER, NOW);
    expect(s.maFehlt).toBe(false);
    expect(s.maName).toBe("Anna Muster");
  });

  it("Gruppenschulung (sans Mitarbeiter) → ni nom ni trou", () => {
    const [s] = schulungenAngereichert(
      [{ id: "s1", mitarbeiterId: "", thema: "Gruppe", von: "2026-08-24" }], MITARBEITER, NOW);
    expect(s.maName).toBeNull();
    expect(s.maFehlt).toBe(false);
  });

  it("laeuftAbListe porte le même fait — la notification en a besoin", () => {
    const typen = [{ id: "t1", name: "Schein", kategorie: "schein" }];
    const docs = [{ id: "d1", mitarbeiterId: "weg-ma", typId: "t1", ablaufAm: "2026-08-10" }];
    const [d] = laeuftAbListe(docs, typen, MITARBEITER, NOW);
    expect(d.status).toBe("abgelaufen");
    expect(d.maFehlt, "le destinataire de la cloche doit le lire").toBe(true);
    const [ok] = laeuftAbListe(
      [{ id: "d2", mitarbeiterId: "ma-anna", typId: "t1", ablaufAm: "2026-08-10" }], typen, MITARBEITER, NOW);
    expect(ok.maFehlt).toBe(false);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la logique parle, et chaque ÉCRAN de la famille
//  répète le même mot. Voisin aval lu en SOURCE, commentaires retirés,
//  mesuré par structure (I11) — le défaut vivait exactement entre la
//  fonction qui savait et l'écran qui se taisait.
// ---------------------------------------------------------------
const ohneKommentare = (p) => readFileSync(p, "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

describe("n218 · KETTE — les huit sites disent « nicht mehr vorhanden »", () => {

  it("la table Schulungen consomme maFehlt", () => {
    const src = ohneKommentare("src/modules/verwaltung/components/VerwaltungBereich.jsx");
    expect(src).toMatch(/s\.maFehlt\s*\?\s*" · "\s*\+\s*tt\("nicht mehr vorhanden"\)/);
  });

  it("l'affichage baldAb ET la notification d'expiration consomment maFehlt", () => {
    const src = ohneKommentare("src/modules/verwaltung/components/VerwaltungBereich.jsx");
    expect(src).toMatch(/d\.maFehlt\s*\?\s*" · "\s*\+\s*tt\("nicht mehr vorhanden"\)/);
    // 03.09.2026 — LA CLOCHE A CHANGÉ DE MAISON, PAS DE LANGUE. L'émission
    // d'échéance vivait dans un `useEffect` de cet écran : elle ne partait donc
    // que si quelqu'un ouvrait l'onglet « Dokumente & Scheine » (défaut mesuré
    // par R07). Elle est descendue au magasin —
    // `verwaltungRepository.dokumentAblaufMelden` — et le mot du n°218 la suit :
    // c'est là qu'il se lit maintenant. Le site est adapté, l'exigence non.
    const rep = ohneKommentare("src/modules/verwaltung/repository.js");
    expect(rep, "la cloche aussi — pas seulement l'écran")
      .toMatch(/d\.maFehlt\s*\?\s*" \("\s*\+\s*tt\("nicht mehr vorhanden"\)/);
  });

  it("le rameau MA de la table Kosten suit le rameau Baustelle", () => {
    const src = ohneKommentare("src/modules/verwaltung/components/VerwaltungBereich.jsx");
    expect(src).toMatch(/p\.mitarbeiterId \+ " · " \+ tt\("nicht mehr vorhanden"\)/);
  });

  it("le journal des accès DSGVO ne montre plus d'id nu", () => {
    const src = ohneKommentare("src/modules/verwaltung/components/VerwaltungBereich.jsx");
    expect(src).toMatch(/z\.mitarbeiterId \+ " · " \+ tt\("nicht mehr vorhanden"\)/);
  });

  it("le Fuhrpark — carte, fiche et historique — parle la même langue", () => {
    const src = ohneKommentare("src/modules/fuhrpark/components/FuhrparkBereich.jsx");
    expect(src).toMatch(/f\.mitarbeiterId \+ " · " \+ tt\("nicht mehr vorhanden"\)/);
    expect(src).toMatch(/z\.mitarbeiterId \+ " · " \+ tt\("nicht mehr vorhanden"\)/);
  });

  it("la chaîne est traduite dans les 5 langues — elle préexistait, on la réutilise", () => {
    const i18n = readFileSync("src/i18n.auto.js", "utf8");
    expect((i18n.match(/"nicht mehr vorhanden"/g) || []).length).toBe(5);
  });
});
