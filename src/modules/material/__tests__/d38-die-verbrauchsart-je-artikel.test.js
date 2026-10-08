// ============================================================
//  DÉCISION 38 — UN VERBRAUCH SOLDE-T-IL LE MATÉRIEL DEHORS ?
//  01.10.2026 · agent D-MATERIAL · `docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md`.
//
//  « Par article, et le défaut est NON. [...] Tant que personne n'a renseigné
//  un article, il est traité comme durable, donc le stock ne bouge pas et le
//  matériel reste compté dehors. »
//
//  CE BANC EST UN BANC DE SOURCE ET DE MAGASIN (MEM). Il ne voit aucun écran
//  dans un navigateur : il mesure la règle pure, le compte « draußen » de
//  `artikelStand`, l'accord entre la porte et les écrans, et la porte qui
//  écrit la colonne. Monde inventé : « Musterstadt », personnes « Muster ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { artikelStand, lagerInventar } from "../logic.js";
import {
  VERBRAUCHSART, verbrauchsartVon, verbrauchSoldiert, verbrauchsartRegel, verbrauchSaldo,
  verbrauchsartFehler, inventarMitVerbrauch, ohneVerbrauchSaldo, VERBRAUCH_SALDO_FELD,
  VERBRAUCHSART_UNBEKANNT, VERBRAUCHSART_OHNE_RECHT, VERBRAUCHSART_OHNE_GRUND, VERBRAUCHSART_OHNE_NAME,
} from "../verbrauchsart.js";
import MaterialVerbrauchsart from "../components/MaterialVerbrauchsart.jsx";

const BS = "Musterstadt Gleis 3";
const TAG = "2026-10-05";
const SCHICHT = { sid: "d38-s1", baustelle: BS, tag: TAG };
const RECHT = { rolle: "material" };
const LAGERIST = "Lena Muster";

const fiche = (o = {}) => ({ id: "d38-sh2", name: "D38 Sh2", einheit: "Stk", bestand: 20,
  kategorie: "signalmittel", ...o });
const ausgabe = (menge, bs = BS) => ({ id: "aus-" + menge + bs, artikelId: "d38-sh2", typ: "ausgabe",
  menge, baustelle: bs, ts: TAG + "T04:00:00.000Z" });
const verbrauch = (menge, o = {}) => ({ id: "vb-" + menge, artikelId: "d38-sh2", menge,
  schicht: SCHICHT, storniert: false, ...o });

// ------------------------------------------------------------
//  ① LA RÈGLE PURE.
// ------------------------------------------------------------
describe("D38 ① — la colonne du catalogue, trois états, défaut NON", () => {
  it("non renseigné = ne solde pas, et ne se montre pas comme un choix", () => {
    expect(verbrauchsartVon(fiche())).toBeNull();
    expect(verbrauchSoldiert(fiche())).toBe(false);
    const r = verbrauchsartRegel(fiche());
    expect(r).toMatchObject({ art: null, angegeben: false, soldiert: false });
    expect(r.satz).toMatch(/nicht angegeben/);
  });

  it("durable renseigné = ne solde pas ; consommable renseigné = solde", () => {
    expect(verbrauchSoldiert(fiche({ verbrauchsart: "dauerhaft" }))).toBe(false);
    expect(verbrauchsartRegel(fiche({ verbrauchsart: "dauerhaft" })).angegeben).toBe(true);
    expect(verbrauchSoldiert(fiche({ verbrauchsart: "verbrauchbar" }))).toBe(true);
  });

  it("la catégorie « Verbrauchsmaterial » ne décide RIEN — elle est un indice nommé", () => {
    const f = fiche({ kategorie: "verbrauch" });
    expect(verbrauchSoldiert(f)).toBe(false);
    expect(verbrauchsartRegel(f).hinweis).toMatch(/Kategorie/);
  });

  it("le juge accepte les deux valeurs et le vide, et refuse le reste en nommant les sorties", () => {
    expect(verbrauchsartFehler("verbrauchbar")).toBeNull();
    expect(verbrauchsartFehler("dauerhaft")).toBeNull();
    expect(verbrauchsartFehler(null)).toBeNull();
    expect(verbrauchsartFehler("")).toBeNull();
    expect(verbrauchsartFehler("einweg")).toBe(VERBRAUCHSART_UNBEKANNT);
  });

  it("le solde ignore un durable, une ligne stornierte et un autre article", () => {
    const zeilen = [verbrauch(6), verbrauch(3, { id: "x", storniert: true }),
      verbrauch(9, { id: "y", artikelId: "autre" })];
    expect(verbrauchSaldo(fiche(), zeilen)).toEqual({ soldiert: false, jeBaustelle: {}, summe: 0 });
    expect(verbrauchSaldo(fiche({ verbrauchsart: "verbrauchbar" }), zeilen))
      .toEqual({ soldiert: true, jeBaustelle: { [BS]: 6 }, summe: 6 });
  });
});

// ------------------------------------------------------------
//  ② LE COMPTE « DRAUSSEN » — HUIT SORTIS, SIX POSÉS.
// ------------------------------------------------------------
describe("D38 ② — artikelStand applique la règle de l'article", () => {
  const bew = [ausgabe(8)];
  const vb = [verbrauch(6)];

  it("non renseigné : les huit restent dehors, le stock ne bouge pas", () => {
    const st = artikelStand(fiche(), bew, { verbrauch: vb });
    expect(st.draussen).toBe(8);
    expect(st.bestand).toBe(20);
    expect(st.verbrauchAusgebucht).toBe(0);
    expect(st.verbrauchsart).toBeNull();
  });

  it("durable : pareil — un durable utilisé revient par une Rückgabe", () => {
    const st = artikelStand(fiche({ verbrauchsart: "dauerhaft" }), bew, { verbrauch: vb });
    expect(st.draussen).toBe(8);
    expect(st.bestand).toBe(20);
  });

  it("consommable : deux dehors, six sortis du patrimoine compté", () => {
    const st = artikelStand(fiche({ verbrauchsart: "verbrauchbar" }), bew, { verbrauch: vb });
    expect(st.draussen).toBe(2);
    expect(st.jeBaustelle[BS]).toBe(2);
    expect(st.verbrauchAusgebucht).toBe(6);
    expect(st.bestand).toBe(14);
    expect(st.imLager).toBe(12);
  });

  it("le solde ne dépasse pas ce qui est dehors : l'excédent est NOMMÉ, pas absorbé", () => {
    const st = artikelStand(fiche({ verbrauchsart: "verbrauchbar" }), [ausgabe(4)], { verbrauch: [verbrauch(6)] });
    expect(st.draussen).toBe(0);
    expect(st.verbrauchAusgebucht).toBe(4);
    expect(st.verbrauchUeberDraussen).toEqual({ [BS]: 2 });
    expect(st.bestand).toBe(16);
  });

  it("la Baustelle du Verbrauch et celle du mouvement se rapprochent à la casse près", () => {
    const st = artikelStand(fiche({ verbrauchsart: "verbrauchbar" }), [ausgabe(8, BS.toUpperCase())],
      { verbrauch: vb });
    expect(st.draussen).toBe(2);
  });
});

// ------------------------------------------------------------
//  ③ LES DEUX MONDES — LA PORTE ET L'ÉCRAN COMPTENT PAREIL.
// ------------------------------------------------------------
describe("D38 ③ — le solde porté par la fiche : l'écran compte comme la porte", () => {
  const bew = [ausgabe(8)];
  const vb = [verbrauch(6)];

  it("une fiche du magasin, lue SANS les verbrauch, donne le même chiffre que la porte", () => {
    const roh = fiche({ verbrauchsart: "verbrauchbar" });
    const [lue] = inventarMitVerbrauch([roh], vb);
    expect(lue[VERBRAUCH_SALDO_FELD]).toEqual({ jeBaustelle: { [BS]: 6 }, summe: 6 });
    const porte = artikelStand(roh, bew, { verbrauch: vb });
    const ecran = artikelStand(lue, bew);
    expect(ecran.draussen).toBe(porte.draussen);
    expect(ecran.imLager).toBe(porte.imLager);
    expect(ecran.bestand).toBe(porte.bestand);
  });

  it("jamais deux fois : fiche portée ET lignes fournies soldent une seule fois", () => {
    const [lue] = inventarMitVerbrauch([fiche({ verbrauchsart: "verbrauchbar" })], vb);
    expect(artikelStand(lue, bew, { verbrauch: vb }).draussen).toBe(2);
  });

  it("un solde porté par une fiche devenue durable ne solde plus rien", () => {
    const [lue] = inventarMitVerbrauch([fiche({ verbrauchsart: "verbrauchbar" })], vb);
    expect(artikelStand({ ...lue, verbrauchsart: "dauerhaft" }, bew).draussen).toBe(8);
  });

  it("un durable ne porte aucun solde, et `ohneVerbrauchSaldo` rend la fiche à écrire", () => {
    const [d] = inventarMitVerbrauch([fiche({ verbrauchsart: "dauerhaft" })], vb);
    expect(VERBRAUCH_SALDO_FELD in d).toBe(false);
    const [c] = inventarMitVerbrauch([fiche({ verbrauchsart: "verbrauchbar" })], vb);
    expect(VERBRAUCH_SALDO_FELD in ohneVerbrauchSaldo(c)).toBe(false);
  });

  it("le tableau du Lager lit la fiche portée : Gesamt saisi, ausgebucht nommé à côté", () => {
    const [lue] = inventarMitVerbrauch([fiche({ verbrauchsart: "verbrauchbar", preis: 10 })], vb);
    const [z] = lagerInventar([lue], [], { bewegungen: bew });
    expect(z.bestand).toBe(20);
    expect(z.verbrauchAusgebucht).toBe(6);
    expect(z.bestandNachVerbrauch).toBe(14);
    expect(z.draussen).toBe(2);
    expect(z.wertBestand).toBe(140);
  });
});

// ------------------------------------------------------------
//  ④ LA PORTE QUI ÉCRIT LA COLONNE, ET LA LECTURE DU MAGASIN.
// ------------------------------------------------------------
async function welt(o = {}) {
  await sSet(MATERIAL_KEY, {
    inventar: [fiche(o)], bewegungen: [ausgabe(8)], rueckgaben: [], verbrauch: [],
    vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [],
  });
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: LAGERIST, rolle: "Material", drole: "material" });
  await welt();
});

describe("D38 ④ — verbrauchsartSetzen et uebersicht", () => {
  it("sans Verbrauch, la colonne se pose sans motif, et la trace porte la PERSONNE", async () => {
    const neu = await materialRepository.verbrauchsartSetzen("d38-sh2", "verbrauchbar", RECHT);
    expect(neu.verbrauchsart).toBe("verbrauchbar");
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.inventar[0].verbrauchsart).toBe("verbrauchbar");
    const a = S.audit.find((x) => x.aktion === "material_verbrauchsart_gesetzt");
    expect(a.wer).toBe(LAGERIST);
    const v = (await verlaufListe()).find((e) => e.aktion === "material_verbrauchsart_gesetzt");
    expect(v.akteur).toBe(LAGERIST);
  });

  it("le droit : un profil hors Materialverwaltung est refusé, nommément", async () => {
    await expect(materialRepository.verbrauchsartSetzen("d38-sh2", "verbrauchbar", { rolle: "mitarbeiter" }))
      .rejects.toThrow(VERBRAUCHSART_OHNE_RECHT);
  });

  it("une valeur inconnue est refusée", async () => {
    await expect(materialRepository.verbrauchsartSetzen("d38-sh2", "einweg", RECHT))
      .rejects.toThrow(VERBRAUCHSART_UNBEKANNT);
  });

  it("le nom : ni personne en session ni nom passé — refus ; un libellé de rôle n'est pas un nom", async () => {
    setVerlaufAkteur(null);
    await expect(materialRepository.verbrauchsartSetzen("d38-sh2", "verbrauchbar", RECHT))
      .rejects.toThrow(VERBRAUCHSART_OHNE_NAME);
    await expect(materialRepository.verbrauchsartSetzen("d38-sh2", "verbrauchbar", { ...RECHT, wer: "Material" }))
      .rejects.toThrow(VERBRAUCHSART_OHNE_NAME);
    const ok = await materialRepository.verbrauchsartSetzen("d38-sh2", "verbrauchbar", { ...RECHT, wer: "Mia Beispiel" });
    expect(ok.verbrauchsart).toBe("verbrauchbar");
  });

  it("quand un Verbrauch existe, le changement DÉPLACE du stock : motif obligatoire", async () => {
    await materialRepository.verbrauchBuchen({ artikelId: "d38-sh2", menge: 6, schicht: SCHICHT,
      akteur: "Sven Muster", ...RECHT });
    await expect(materialRepository.verbrauchsartSetzen("d38-sh2", "verbrauchbar", RECHT))
      .rejects.toThrow(VERBRAUCHSART_OHNE_GRUND);
    await materialRepository.verbrauchsartSetzen("d38-sh2", "verbrauchbar",
      { ...RECHT, grund: "Sh2 bleiben auf der Strecke" });
    const a = (await sGet(MATERIAL_KEY, null)).audit.find((x) => x.aktion === "material_verbrauchsart_gesetzt");
    expect(a.vorher).toEqual({ verbrauchsart: null, draussen: 8 });
    expect(a.nachher).toEqual({ verbrauchsart: "verbrauchbar", draussen: 2 });
    expect(a.grund).toBe("Sh2 bleiben auf der Strecke");
  });

  it("idempotent, et la même porte est son chemin de retour (vers le vide)", async () => {
    await materialRepository.verbrauchsartSetzen("d38-sh2", "verbrauchbar", RECHT);
    await materialRepository.verbrauchsartSetzen("d38-sh2", "verbrauchbar", RECHT);
    let S = await sGet(MATERIAL_KEY, null);
    expect(S.audit.filter((x) => x.aktion === "material_verbrauchsart_gesetzt")).toHaveLength(1);
    await materialRepository.verbrauchsartSetzen("d38-sh2", null, RECHT);
    S = await sGet(MATERIAL_KEY, null);
    expect(S.inventar[0].verbrauchsart).toBeNull();
  });

  it("uebersicht attache le solde aux écrans, et le magasin n'en garde rien", async () => {
    await welt({ verbrauchsart: "verbrauchbar" });
    await materialRepository.verbrauchBuchen({ artikelId: "d38-sh2", menge: 6, schicht: SCHICHT,
      akteur: "Sven Muster", ...RECHT });
    const U = await materialRepository.uebersicht();
    expect(U.inventar[0][VERBRAUCH_SALDO_FELD]).toEqual({ jeBaustelle: { [BS]: 6 }, summe: 6 });
    expect(artikelStand(U.inventar[0], U.bewegungen).draussen).toBe(2);
    const S = await sGet(MATERIAL_KEY, null);
    expect(VERBRAUCH_SALDO_FELD in S.inventar[0]).toBe(false);
  });

  it("le REJEU d'un Verbrauch déjà soldé rend l'enregistrement, il ne bute pas sur le plafond", async () => {
    await welt({ verbrauchsart: "verbrauchbar" });
    const a = { artikelId: "d38-sh2", menge: 6, schicht: SCHICHT, akteur: "Sven Muster",
      ereignisId: "evt-d38-1", ...RECHT };
    const erst = await materialRepository.verbrauchBuchen(a);
    const wieder = await materialRepository.verbrauchBuchen(a);
    expect(wieder.id).toBe(erst.id);
    expect(wieder.wiederholterScan).toBe(true);
    expect((await sGet(MATERIAL_KEY, null)).verbrauch).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ⑤ LA CELLULE DU TABLEAU (rendu serveur — pas un navigateur).
// ------------------------------------------------------------
describe("D38 ⑤ — MaterialVerbrauchsart dit le défaut comme un défaut", () => {
  const html = (p) => renderToStaticMarkup(createElement(MaterialVerbrauchsart, p));
  it("non renseigné : la pastille « zählt als dauerhaft », jamais un choix", () => {
    const h = html({ artikel: fiche(), onSetzen: async () => {} });
    expect(h).toContain('data-verbrauchsart=""');
    expect(h).toContain("zählt als dauerhaft");
    expect(h).toContain('aria-haspopup="listbox"');
  });
  // 01.10.2026 · audit-schirm-rendu : une liste vide passée pour `artikel`
  // peignait « mat-verbrauchsart-undefined » et une pastille « nicht angegeben ».
  it("fiche absente, liste ou sans id : « nicht gelesen » dit, jamais undefined ni un défaut", () => {
    for (const artikel of [undefined, null, [], {}, { name: "Kabel" }]) {
      const h = html({ artikel, onSetzen: async () => {} });
      expect(h).toContain("mat-verbrauchsart-ungelesen");
      expect(h).toContain("Artikel nicht gelesen");
      expect(h).not.toContain("undefined");
      expect(h).not.toContain("zählt als dauerhaft");
      expect(h).not.toContain('aria-haspopup="listbox"');
    }
  });
  it("en lecture : la valeur et pas de sélecteur ; l'ausgebucht se nomme", () => {
    const h = html({ artikel: { ...fiche({ verbrauchsart: VERBRAUCHSART.VERBRAUCHBAR }), verbrauchAusgebucht: 6 },
      lesen: true, sperrGrund: "Nur die Materialverwaltung darf die Verbrauchsart eines Artikels festlegen" });
    expect(h).not.toContain('aria-haspopup="listbox"');
    expect(h).toContain("Verbrauchsmaterial");
    expect(h).toContain("durch Verbrauch ausgebucht");
    expect(h).toContain("6 Stk");
  });
});
