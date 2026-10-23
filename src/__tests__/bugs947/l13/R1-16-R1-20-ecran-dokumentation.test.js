// ============================================================
//  BUGS-947 · L13 — CE QUE LES DEUX LIGNES DE L08 CHANGENT VRAIMENT,
//  ET LA MOITIE DE MON DIAGNOSTIC QUI ETAIT FAUSSE.
//
//  J avais route deux lignes a la coordination en ecrivant que R1-16 ET
//  R1-20 n atteignaient pas l ecran Dokumentation, et j avais qualifie la
//  tranche de « constat prioritaire a moitie repare ». **L08 les a posees,
//  puis il a MESURE, et sa mesure me contredit a moitie.** Sur son arbre :
//  3 positions / 1500 EUR sans la cle, 5 / 2243 avec, 0 position perdue.
//
//  Les trois deja presentes SONT R1-16 : la maison supprimee est portee par
//  `unterkunftVertraege`, que ce point d appel chargeait et passait DEPUIS
//  TOUJOURS. **R1-16 atteignait donc deja cet ecran.** Ce qui manquait est
//  l Ist, et lui seul — 743 EUR sur 2243.
//
//  Je le verifie ici chez MOI, dans le producteur (`statistik/sammler.js`,
//  mon perimetre), plutot que de le croire : c est la meme discipline que
//  je demande aux autres. Il a raison, et mon rapport est corrige.
//
//  POURQUOI CE BANC EST ICI ET PAS CHEZ LUI. Ses mots : « le banc de bout
//  en bout appartient a L13, chez le lecteur : ici il serait vert pour la
//  mauvaise raison. » Mais le lecteur de MA branche ne passe pas encore la
//  cle — les deux lignes vivent sur la sienne, et pas meme dans
//  l integration. Un banc de bout en bout serait donc ROUGE ici, et un
//  banc rouge ne se commet pas. Je mesure donc le CONTRAT que ses deux
//  lignes doivent satisfaire, au point exact ou le mien le remplit, plus
//  la FORME qu il a relevee — et le cas de bout en bout appartient a la
//  branche qui porte les deux lignes.
//
//  Aucune donnee reelle : trois maisons inventees, ses deux ids exacts.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kostenAusUnterkunft } from "../../../modules/statistik/sammler.js";

const BIS = "2026-05";

// La maison VIVANTE : aucun contrat, aucun `kostenMonat` — donc aucun Soll.
// Un versement reel d avril, et lui seul : c est R1-20 a l etat pur.
const H_VIV = { id: "h-viv", name: "Haus Vivant", baustelle: "BS-A",
  belegungen: [], zahlungen: [] };

// La maison SUPPRIMEE QUI AVAIT UN CONTRAT : sa fiche est partie, ses
// contrats restent (n°125 (c)). C est R1-16, et c est elle qui arrivait deja.
const V_SUP = [
  { unterkunftId: "h-sup-vertrag", partner: "Meier",
    von: "2026-03-01", bis: "2026-05-31", betrag: 500, nebenkosten: 0 },
];

// Les versements : un pour la vivante, un pour une maison supprimee SANS
// contrat — celle que personne ne connait que par son argent.
const ZAHL = [
  { unterkunftId: "h-viv", monat: "2026-04", betragIst: 410 },
  { unterkunftId: "h-sup-zahlung", monat: "2026-04", betragIst: 333 },
];

const lauf = (zahlungen) => kostenAusUnterkunft(
  { unterkuenfte: [H_VIV] },
  { bisMonat: BIS, unterkunftZuordnungen: [], unterkunftVertraege: V_SUP,
    ...(zahlungen ? { unterkunftZahlungen: zahlungen } : {}) });

const somme = (p) => Math.round(p.reduce((s, x) => s + (+x.betrag || 0), 0) * 100) / 100;

// ------------------------------------------------------------
//  ① LES CHIFFRES DE L08, REFAITS CHEZ MOI
// ------------------------------------------------------------
describe("Les deux lignes : ce qu elles ajoutent, au centime", () => {
  it("SANS la cle : 3 positions, 1500 EUR", () => {
    const p = lauf(null);
    expect(p).toHaveLength(3);
    expect(somme(p)).toBe(1500);
  });

  it("AVEC la cle : 5 positions, 2243 EUR", () => {
    const p = lauf(ZAHL);
    expect(p).toHaveLength(5);
    expect(somme(p)).toBe(2243);
  });

  it("et AUCUNE position n est perdue — son `perdues = 0`, mesure et pas cru", () => {
    const avant = lauf(null).map((x) => x.id).sort();
    const apres = new Set(lauf(ZAHL).map((x) => x.id));
    for (const id of avant) expect(apres.has(id), id).toBe(true);
  });
});

// ------------------------------------------------------------
//  ② LA MOITIE DE MON DIAGNOSTIC QUI ETAIT FAUSSE
// ------------------------------------------------------------
describe("R1-16 arrivait DEJA : la maison supprimee vit de ses contrats", () => {
  it("les trois positions presentes sans la cle sont les trois mois du contrat", () => {
    expect(lauf(null).map((x) => x.id)).toEqual([
      "unterkunft:h-sup-vertrag:2026-03",
      "unterkunft:h-sup-vertrag:2026-04",
      "unterkunft:h-sup-vertrag:2026-05",
    ]);
  });

  it("et elles DISENT la suppression, avec le nom du partenaire", () => {
    for (const p of lauf(null)) {
      expect(p.bezeichnung).toMatch(/gelöscht · Meier/);
      expect(p.betrag).toBe(500);
    }
  });

  it("le chemin est `unterkunftVertraege`, que le lecteur passait depuis toujours", () => {
    // Sans les contrats, la maison supprimee n existe plus nulle part : c est
    // bien eux qui la portent, et c est pour cela que R1-16 arrivait.
    const sans = kostenAusUnterkunft({ unterkuenfte: [H_VIV] },
      { bisMonat: BIS, unterkunftVertraege: [], unterkunftZahlungen: ZAHL });
    expect(sans.some((x) => x.id.includes("h-sup-vertrag"))).toBe(false);
  });
});

describe("Ce qui manquait est l Ist, et lui seul : 743 EUR sur 2243", () => {
  it("les deux positions neuves sont ses deux ids exacts", () => {
    const avant = new Set(lauf(null).map((x) => x.id));
    const neuves = lauf(ZAHL).filter((x) => !avant.has(x.id));
    expect(neuves.map((x) => x.id).sort()).toEqual([
      "unterkunft:ist:h-sup-zahlung:2026-04",
      "unterkunft:ist:h-viv:2026-04",
    ]);
    expect(somme(neuves)).toBe(743);
  });

  it("l une est une maison supprimee SANS contrat, connue de son seul argent", () => {
    // Ce sous-cas n existe que par `istJeHaus.keys()` : sans la cle, cette
    // maison n a aucune porte vers les couts — ni fiche, ni contrat.
    const p = lauf(ZAHL).find((x) => x.id === "unterkunft:ist:h-sup-zahlung:2026-04");
    expect(p.betrag).toBe(333);
    expect(p.bezeichnung).toMatch(/gelöschte Unterkunft/);
    expect(p.bezeichnung).toMatch(/\(bezahlt\)/);
  });

  it("l autre est une maison VIVANTE dont le mois n a aucun Soll", () => {
    const p = lauf(ZAHL).find((x) => x.id === "unterkunft:ist:h-viv:2026-04");
    expect(p.betrag).toBe(410);
    expect(p.baustelle).toBe("BS-A");
    expect(p.bezeichnung).toMatch(/\(bezahlt\)/);
  });

  it("et le Soll reste l autorite : un mois deja chiffre ne recoit pas d Ist", () => {
    // La regle du bloc, et c est elle qui empeche la double position.
    const p = kostenAusUnterkunft({ unterkuenfte: [H_VIV] }, { bisMonat: BIS,
      unterkunftVertraege: [{ unterkunftId: "h-viv", von: "2026-04-01",
        bis: "2026-04-30", betrag: 600, nebenkosten: 0 }],
      unterkunftZahlungen: [{ unterkunftId: "h-viv", monat: "2026-04", betragIst: 410 }] });
    expect(p.map((x) => x.id)).toContain("unterkunft:h-viv:2026-04");
    expect(p.map((x) => x.id)).not.toContain("unterkunft:ist:h-viv:2026-04");
    expect(somme(p)).toBe(600);
  });
});

// ------------------------------------------------------------
//  ③ LA FORME, QU IL A RELEVEE — et elle compte
// ------------------------------------------------------------
describe("La forme de la cle : un tableau brut serait eternellement vide", () => {
  const DOK = readFileSync(new URL(
    "../../../modules/dokumentation/repository.js", import.meta.url), "utf8");
  /** Le seul corps qui nous concerne : `LESER.statistik`. Une assertion
   *  portee sur tout le fichier passerait a cause de `LESER.unterkunft`, qui
   *  lit cette meme cle depuis toujours — le faux vert qu il a nomme. */
  const corps = () => {
    const i = DOK.indexOf("LESER.statistik = async");
    const j = DOK.indexOf("LESER.projekte = async", i);
    expect(i, "le lecteur de la Statistik existe").toBeGreaterThan(0);
    return DOK.slice(i, j > i ? j : undefined);
  };

  it("le producteur accepte bien `unterkunftZahlungen`, cote a cote avec ses soeurs", () => {
    const SAM = readFileSync(new URL(
      "../../../modules/statistik/sammler.js", import.meta.url), "utf8");
    expect(SAM).toMatch(/unterkunftZuordnungen = \[\], unterkunftVertraege = \[\], unterkunftZahlungen = \[\]/);
  });

  it("le magasin est un OBJET : la cle se lit `{ zahlungen: [...] }`, jamais brute", () => {
    // Tant que `LESER.statistik` ne passe pas la cle, ce cas garde la forme
    // exigee pour le jour ou il la passera : il ne peut pas etre vert par
    // accident, et il mordra si on la passe brute.
    const c = corps();
    if (!/unterkunftZahlungen/.test(c)) {
      expect(c, "les soeurs sont bien dans cette forme-la")
        .toMatch(/unterkunftVertraege: leer\(\w+ && \w+\.vertraege\)/);
      return;
    }
    expect(c, "la cle passee, mais pas brute")
      .toMatch(/unterkunftZahlungen: leer\(\w+ && \w+\.zahlungen\)/);
  });
});
