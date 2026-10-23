// ============================================================
//  BUGS-947 / L12 · S161-8 (MEDIUM), avec S161-7 et S161-5 (LOW) —
//  « LA VALIDATION DES HEURES DE BUREAU N'AVAIT QU'UN DES TROIS VERROUS ».
//
//  `pruefen` est le geste qui FAIT COMPTER des heures pour la paie — le
//  Bloc 15 l'ecrit mot pour mot : « seules les heures VALIDEES font foi ».
//  C'est de l'argent. Elle ne demandait que `wennOffen`, le mois clos, la
//  ou sa voisine `bearbeiten` en demande TROIS : le profil, le mois clos,
//  et la Freigabe.
//
//  CE QUI PASSAIT. La paie d'un homme LIBEREE sur un mois (freigabeSperre)
//  fige le chiffre annonce au salarie. Valider, apres cette liberation,
//  des heures jusque-la non validees les fait entrer dans ce chiffre : le
//  montant dit au salarie cesse d'etre vrai, et aucune porte ne s'y
//  opposait. Et n'importe quel profil pouvait le faire, meme celui a qui
//  l'ecran venait de retirer le droit d'ecrire au Buro.
//
//  LE PROFIL RESTE FACULTATIF, selon l'idiome deja ecrit dans ce fichier
//  (`loeschen`, `wiederherstellen`) : quinze appelants de la maison
//  passent encore `(id, akteur)`, et une garde inconditionnelle les
//  refuserait tous sans rien dire de vrai sur eux. Quand l'ecran le
//  nomme, il tranche.
//
//  S161-7 : `bearbeiten` ne faisait que `trim()` sur la date neuve.
//  « 1.2.26 » donne le mois « 1.2.26 », que `wennOffen` ne reconnait pas
//  et que `freigabeSperre` ignore : les deux gardes repondaient OUI, la
//  ligne etait ecrite, et plus aucun mois ne la trouvait — ses heures
//  disparaissaient de la paie sans un mot.
//
//  S161-5 : le mois par defaut d'une condition de Buerolohn se lisait
//  dans le fuseau DU POSTE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { bisMarke } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { bueroRepository } from "../../../modules/lohn/buero.js";
import { lohnRepository } from "../../../modules/lohn/repository.js";

const MA = "ma-s161";
const MONAT = "2026-08";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

const eintragen = () => bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-12`,
  stunden: 7.5, notiz: "Angebote", akteur: "Lohnbüro" });

/** La paie de cet homme, LIBEREE sur ce mois : le chiffre est annonce. */
const freigeben = async () => {
  await lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: MA,
    name: "Anna", akteur: "Irina", drole: "lohn" });
  expect(await lohnRepository.freigabeSperre({ monat: MONAT, mitarbeiterId: MA }))
    .toBeTruthy();
};

describe("S161-8 · ① le verrou de la Freigabe", () => {
  it("une fois la paie liberee, les heures ne passent plus au vert", async () => {
    const e = await eintragen();
    await freigeben();
    await expect(bueroRepository.pruefen(e.id, "Lohnbüro"))
      .rejects.toThrow(/freigegeben/);
  });

  it("…et la ligne n'a pas recu son haken", async () => {
    const e = await eintragen();
    await freigeben();
    await bueroRepository.pruefen(e.id, "Lohnbüro").catch(() => {});
    const l = await bueroRepository.liste();
    expect(l.find((x) => x.id === e.id).geprueft,
      "sans ce verrou, le montant dit au salarie cessait d'etre vrai").toBeUndefined();
  });

  it("sans Freigabe, la validation passe comme avant", async () => {
    const e = await eintragen();
    const neu = await bueroRepository.pruefen(e.id, "Lohnbüro");
    expect(neu.geprueft).toMatchObject({ von: "Lohnbüro" });
  });
});

describe("S161-8 · ② le profil, facultatif mais tranchant", () => {
  it("un profil qui n'a pas le droit d'ecrire au Buro est refuse", async () => {
    const e = await eintragen();
    await expect(bueroRepository.pruefen(e.id, "Irena", "fahrer"))
      .rejects.toThrow(/Büro-Stunden erfassen/);
  });

  it("un profil habilite passe", async () => {
    const e = await eintragen();
    expect((await bueroRepository.pruefen(e.id, "Irena", "lohn")).geprueft).toBeTruthy();
  });

  it("l'appel HISTORIQUE — sans profil — continue de passer : aucun ecran casse", async () => {
    const e = await eintragen();
    expect((await bueroRepository.pruefen(e.id, "Lohnbüro")).geprueft).toBeTruthy();
  });

  it("…et l'ecran de la maison le nomme desormais", () => {
    const jsx = readFileSync(
      new URL("../../../modules/lohn/components/BueroTab.jsx", import.meta.url), "utf8");
    expect(jsx).toContain("bueroRepository.pruefen(e.id, wer, drole || null, schreibRechte)");
  });
});

describe("S161-7 · une date illisible n'est pas une date", () => {
  it("« 1.2.26 » est refuse au lieu de sortir la ligne de tous les mois", async () => {
    const e = await eintragen();
    await expect(bueroRepository.bearbeiten({ id: e.id, datum: "1.2.26",
      grund: "Falscher Tag", akteur: "Lohnbüro", rolle: "lohn" }))
      .rejects.toThrow(/Datum/);
    const l = await bueroRepository.liste();
    expect(l.find((x) => x.id === e.id).datum, "elle reste dans son mois").toBe(`${MONAT}-12`);
  });

  it("une vraie date passe", async () => {
    const e = await eintragen();
    const neu = await bueroRepository.bearbeiten({ id: e.id, datum: `${MONAT}-13`,
      grund: "Falscher Tag", akteur: "Lohnbüro", rolle: "lohn" });
    expect(neu.datum).toBe(`${MONAT}-13`);
  });

  it("une date absente garde celle de la ligne", async () => {
    const e = await eintragen();
    const neu = await bueroRepository.bearbeiten({ id: e.id, stunden: 5,
      grund: "Zwei Stunden waren Baustelle", akteur: "Lohnbüro", rolle: "lohn" });
    expect(neu.datum).toBe(`${MONAT}-12`);
    expect(neu.stunden).toBe(5);
  });
});

describe("S161-5 · le mois courant est celui de Berlin", () => {
  it("la source nomme Europe/Berlin, elle ne lit plus le fuseau du poste", () => {
    const src = readFileSync(new URL("../../../modules/lohn/buero.js", import.meta.url), "utf8");
    const i = src.indexOf("const laufenderMonat =");
    expect(i).toBeGreaterThan(-1);
    expect(src).toContain('timeZone: "Europe/Berlin"');
    expect(bisMarke(src, i, ";\n"), "plus de getFullYear()/getMonth() nus")
      .not.toMatch(/getFullYear\(\)/);
  });
});

describe("R1-4 · les deux cloches du salarie visent un onglet qu'il a", () => {
  it("plus un seul `view: \"lohn\"` sur une cloche `ma:`", () => {
    const src = readFileSync(new URL("../../../modules/lohn/buero.js", import.meta.url), "utf8")
      .replace(/^[ \t]*\/\/.*$/gm, "");
    // Les deux qui restent partent a `dispo:chefin` / `dispo:lohn` : ces
    // profils-la ONT une vue Lohn, et leur cible est juste.
    for (const m of src.matchAll(/an: "ma:" \+ e\.maId[\s\S]{0,400}?\}\);/g))
      expect(m[0], "une cloche au salarie ne mene pas a la vue Lohn")
        .not.toContain('view: "lohn"');
    expect(src.split('ziel: { tab: "stunden" }').length - 1,
      "les quatre cloches `ma:` de ce fichier visent le meme onglet").toBe(4);
  });
});
