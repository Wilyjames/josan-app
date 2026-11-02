// ============================================================
//  F1 · UPDATE 12 — L'ÉTAGE CHAÎNE : DU SCAN AU DOCUMENT.
//  30.09.2026 · Wortlaut 219 ; clause 232 (les onze contrôles de la porte),
//  clause 254 (le SOLL de la Checkliste), clause 228 (le rendu).
//
//  CE QUE L'ÉTAGE UNITÉ NE PEUT PAS PROUVER. `f1-die-recette-des-acht-sh2`
//  mesure la logique pure : elle dit ce que le bilan VAUT. Elle ne dit pas
//  que la PORTE refuse le mauvais acteur, qu'un mois clos la ferme, qu'un
//  second envoi de la file hors ligne n'écrit pas deux fois, ni que le
//  chiffre arrive jusqu'à la colonne IST de la Checkliste et jusqu'à la
//  remarque du Leistungsnachweis. Ce banc-ci passe les VRAIES portes, contre
//  le VRAI magasin (`lib/storage.js`), et lit le VRAI journal.
//
//  LE MONDE EST INVENTÉ. Un article « F1 Probe-Sh2 », une Baustelle
//  « F1-Musterstrecke », deux acteurs nommés par leur rôle. Aucune donnée
//  personnelle, aucune Baustelle réelle.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import {
  planBedarf, bewegungenLesen, schichtBilanz, istJeArtikel, verbrauchAlsGemeldet,
  IST_UNBEKANNT, VERBRAUCH_OHNE_RECHT, STORNO_OHNE_GRUND,
} from "../bewegung.js";
import MaterialLageVerbrauch from "../components/MaterialLageVerbrauch.jsx";
import { checklisteEntwurf } from "../../../lib/checkliste.js";
import { bemerkungBefund, VORLAGE, MATERIAL_MODUS } from "../../../lib/lnwMaterial.js";

const LAGERIST = "F1 Lagerist";
const BAUSTELLE = "F1-Musterstrecke";
const TAG = "2026-10-05";
const ARTIKEL_ID = "f1-probe-sh2";
const SCHICHT = { sid: "f1-sh-1", baustelle: BAUSTELLE, tag: TAG };
/** Le rôle qui écrit dans le domaine `material` (roles.js, MATERIAL_SCHREIBT). */
const RECHT = { rolle: "material" };
/** Un rôle qui n'y écrit pas : le Mitarbeiter porte le matériel, il ne
 *  décide pas de ce que le document dira. */
const OHNE_RECHT = { rolle: "mitarbeiter" };

/** Le magasin de départ : huit Sh2 au Lager, huit sortis sur la Baustelle. */
async function welt() {
  await sSet(MATERIAL_KEY, {
    // 01.10.2026 · DÉCISION 38 — huit sortis, six posés, deux dehors : la
    // chaîne suppose un CONSOMMABLE, et c'est désormais la fiche qui le dit.
    inventar: [{ id: ARTIKEL_ID, name: "F1 Probe-Sh2", kategorie: "signalmittel",
      verbrauchsart: "verbrauchbar",
      einheit: "Stk", bestand: 20, mindest: 4, preis: 12, standort: "F1 Regal",
      notiz: null, createdAt: "2026-10-01T06:00:00.000Z" }],
    bewegungen: [{ id: "f1-aus-1", artikelId: ARTIKEL_ID, typ: "ausgabe", menge: 8,
      baustelle: BAUSTELLE, wer: LAGERIST, empfaenger: "F1 Sakra",
      ts: TAG + "T04:00:00.000Z" }],
    rueckgaben: [], verbrauch: [], vorschlagEntscheidungen: {},
    qrEinzelKategorien: {}, audit: [],
  });
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: LAGERIST, rolle: "Material" });
  vi.restoreAllMocks();
  await welt();
});

// ============================================================
//  ① LA PORTE — LES ONZE CONTRÔLES, MESURÉS ET NON DÉCLARÉS.
// ============================================================
describe("F1 chaîne ① — la porte de la consommation confirmée", () => {
  it("le bon acteur écrit, et le journal de la maison le voit", async () => {
    const v = await materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra",
      quelle: "scan", belegId: "f1-foto", belegName: "verbrauch.jpg", geplant: 8,
      ...RECHT });
    expect(v.menge).toBe(6);
    expect(v.schicht).toEqual({ sid: "f1-sh-1", baustelle: BAUSTELLE, tag: TAG });
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.verbrauch).toHaveLength(1);
    const j = (await verlaufListe()).filter((e) => e.aktion === "material_verbrauch_erfasst");
    expect(j).toHaveLength(1);
    expect(j[0].details.menge).toBe(6);
    // K-1676 : le code a son libellé, sinon l'écran dirait le QUOI en
    // allemand bricolé.
    expect(AKTION_LABEL.material_verbrauch_erfasst).toBeTruthy();
    expect(AKTION_LABEL.material_verbrauch_zurueckgenommen).toBeTruthy();
  });

  it("le mauvais acteur est refusé, et le refus DIT pourquoi", async () => {
    await expect(materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra",
      ...OHNE_RECHT })).rejects.toThrow(VERBRAUCH_OHNE_RECHT);
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.verbrauch).toHaveLength(0);
  });

  it("un mois clos ferme la porte — et il nomme le mois", async () => {
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra",
      ...RECHT })).rejects.toThrow(/2026-10/);
  });

  it("le même événement envoyé deux fois n'écrit qu'une ligne (doctrine B)", async () => {
    const a = await materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra",
      ereignisId: "ev-f1-1", ...RECHT });
    const b = await materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra",
      ereignisId: "ev-f1-1", ...RECHT });
    expect(b.id).toBe(a.id);
    expect(b.wiederholterScan).toBe(true);
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.verbrauch).toHaveLength(1);
    // Et la file ne se bloque pas : le second envoi n'a PAS levé d'erreur.
  });

  it("plus utilisé que sorti se refuse — le plafond est celui de la Baustelle", async () => {
    await expect(materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 9, schicht: SCHICHT, akteur: "F1 Sakra",
      ...RECHT })).rejects.toThrow(/Mehr verbraucht als ausgegeben/);
  });

  it("le chemin de retour : sans motif il refuse, avec motif la ligne RESTE", async () => {
    const v = await materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra", ...RECHT });
    await expect(materialRepository.verbrauchZuruecknehmen(v.id, "", LAGERIST, RECHT))
      .rejects.toThrow(STORNO_OHNE_GRUND);
    const zurueck = await materialRepository.verbrauchZuruecknehmen(
      v.id, "Doppelt erfasst", LAGERIST, RECHT);
    expect(zurueck.storniert).toBe(true);
    expect(zurueck.stornoGrund).toBe("Doppelt erfasst");
    const S = await sGet(MATERIAL_KEY, null);
    // Rien n'a été EFFACÉ : le mouvement constaté reste lisible.
    expect(S.verbrauch).toHaveLength(1);
    expect(S.verbrauch[0].id).toBe(v.id);
    const j = (await verlaufListe())
      .filter((e) => e.aktion === "material_verbrauch_zurueckgenommen");
    expect(j).toHaveLength(1);
    expect(j[0].grund).toBe("Doppelt erfasst");
  });

  it("une seconde reprise du même fait est un non-geste, pas une seconde trace", async () => {
    const v = await materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra", ...RECHT });
    await materialRepository.verbrauchZuruecknehmen(v.id, "Doppelt erfasst", LAGERIST, RECHT);
    await materialRepository.verbrauchZuruecknehmen(v.id, "Nochmal", LAGERIST, RECHT);
    const j = (await verlaufListe())
      .filter((e) => e.aktion === "material_verbrauch_zurueckgenommen");
    expect(j).toHaveLength(1);
  });

  it("un verbrauch n'entre PAS dans `bewegungen` — le stock ne se gonfle pas", async () => {
    const vorher = (await sGet(MATERIAL_KEY, null)).bewegungen.length;
    await materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra", ...RECHT });
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.bewegungen).toHaveLength(vorher);
    expect(S.verbrauch).toHaveLength(1);
  });
});

// ============================================================
//  ② DU MAGASIN AU BILAN, PUIS AUX DEUX DOCUMENTS.
// ============================================================
/** Le Kasten inventé : une A-Nummer, un jour, huit Sh2 planifiés. */
const woche = () => ({
  tag: "2026-W41", monday: "2026-10-05",
  blocks: [{
    titles: [BAUSTELLE], adressen: [BAUSTELLE],
    days: [{ uhrzeit: "06:00-14:00", kunde: "F1 Kunde", anr: "A-F1-0001", status: "" },
      {}, {}, {}, {}, {}, {}],
    mat: [{ tag: 0, name: "F1 Probe-Sh2", artikelId: ARTIKEL_ID, menge: "8", einheit: "Stk" }],
    personen: [], eigentum: { massnahme: "josan" },
  }],
});

async function bilanzVonWelt() {
  const S = await sGet(MATERIAL_KEY, null);
  const bedarf = planBedarf([{ name: "F1 Probe-Sh2", artikelId: ARTIKEL_ID,
    menge: "8", einheit: "Stk", d: 0 }]);
  const roh = [...S.bewegungen,
    ...S.verbrauch.map((v) => ({ ...v, typ: "verbrauch" }))];
  return schichtBilanz({ bedarf, bewegungen: bewegungenLesen(roh).bewegungen,
    schicht: SCHICHT, inventar: S.inventar });
}

describe("F1 chaîne ② — le même bilan dans Material, la Checkliste et le LN", () => {
  it("sans consommation confirmée : l'IST de la Checkliste reste vide ET motivé", async () => {
    const index = istJeArtikel(await bilanzVonWelt());
    const e = checklisteEntwurf(grappe(), { akte: "F1-AKTE", verbrauchIndex: index });
    const zeile = e.tabellen.a4.find((z) => z.material === "F1 Probe-Sh2");
    expect(zeile.soll).toBe("8 Stk");
    expect(zeile.ist).toBeNull();
    const ist = e.zuErgaenzen.find((o) => o.feld === "ist");
    expect(ist.grund).toContain("bestätigten Verbrauch");
    expect(ist.grund).toContain("F1 Probe-Sh2");
    expect(ist.grund).toContain("eine Lagerausgabe ist kein Verbrauch");
  });

  it("après la confirmation : le MÊME chiffre en Material, en Checkliste et au LN", async () => {
    await materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra",
      quelle: "scan", geplant: 8, ...RECHT });
    const bilanz = await bilanzVonWelt();
    // ① Material : le bilan par Schicht.
    const z = bilanz.zeilen[0];
    expect(z.ausgegeben).toBe(8);
    expect(z.bestaetigterVerbrauch).toBe(6);
    expect(z.offen).toBe(2);
    // ② La Checkliste : la cellule IST.
    const e = checklisteEntwurf(grappe(), { akte: "F1-AKTE", verbrauchIndex: istJeArtikel(bilanz) });
    expect(e.tabellen.a4.find((x) => x.material === "F1 Probe-Sh2").ist).toBe("6 Stk");
    // La note « Spalte IST » ne se pose plus : il n'y a plus rien à compléter.
    expect(e.zuErgaenzen.some((o) => o.feld === "ist")).toBe(false);
    // ③ Le Leistungsnachweis : la remarque, par le moteur RÉEL de L1.
    const { gemeldet, ohneZuordnung } = verbrauchAlsGemeldet(bilanz,
      { zuordnung: { [z.schluessel]: "sh2" } });
    expect(ohneZuordnung).toEqual([]);
    expect(gemeldet).toEqual([{ artikel: "sh2", menge: 6 }]);
    const bem = bemerkungBefund({
      vorlage: VORLAGE.INFRAGO, tag: TAG, gemeldet,
      material: [{ artikel: "sh2", menge: 8, von: TAG, bis: TAG,
        modus: MATERIAL_MODUS.AUFENTHALT, status: "Aufbau und Abbau" }],
    });
    // ============================================================
    //  DEUX RÈGLES SE CONTREDISENT, ET LE BANC MESURE CELLE QUI TIENT.
    //
    //  Le CONCEPT (update 12) : « les remarques des LN lisent uniquement le
    //  fait confirmé ». Les MANUELS (L1, `mengeAmTag`) : une quantité
    //  déclarée INFÉRIEURE à la commande ne descend pas le document — le
    //  Nachweis est facturé tel qu'il est commandé, et seul un SURPLUS se
    //  nomme (« 9 x Sh2 (8 bestellt, 1 zusätzlich) »).
    //
    //  Le fait confirmé ARRIVE au moteur — c'est la part de F1, et elle est
    //  mesurée ci-dessous. Ce que le moteur en fait ensuite est la règle de
    //  L1, et un garde existant ne s'affaiblit jamais. L'arbitrage part en
    //  `offen`.
    // ============================================================
    expect(bem.text).toContain("8 x Sh2");
    // Et la preuve que le fait confirmé n'est pas ignoré : au-dessus de la
    // commande, c'est LUI qui s'imprime, avec l'écart nommé.
    const mehr = bemerkungBefund({
      vorlage: VORLAGE.INFRAGO, tag: TAG, gemeldet: [{ artikel: "sh2", menge: 9 }],
      material: [{ artikel: "sh2", menge: 8, von: TAG, bis: TAG,
        modus: MATERIAL_MODUS.AUFENTHALT, status: "Aufbau und Abbau" }],
    });
    expect(mehr.text).toContain("9 x Sh2 (8 bestellt, 1 zusätzlich)");
  });

  it("une consommation retirée retire aussi le chiffre des deux documents", async () => {
    const v = await materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra", ...RECHT });
    await materialRepository.verbrauchZuruecknehmen(v.id, "Falsch erfasst", LAGERIST, RECHT);
    const bilanz = await bilanzVonWelt();
    expect(bilanz.zeilen[0].bestaetigterVerbrauch).toBeNull();
    const e = checklisteEntwurf(grappe(), { akte: "F1-AKTE", verbrauchIndex: istJeArtikel(bilanz) });
    expect(e.tabellen.a4.find((x) => x.material === "F1 Probe-Sh2").ist).toBeNull();
    expect(verbrauchAlsGemeldet(bilanz, { zuordnung: { ["a:" + ARTIKEL_ID]: "sh2" } }).gemeldet)
      .toEqual([]);
  });

  it("sans index, la Checkliste se comporte EXACTEMENT comme hier", () => {
    const e = checklisteEntwurf(grappe(), { akte: "F1-AKTE" });
    expect(e.tabellen.a4.every((z) => z.ist === null)).toBe(true);
    expect(e.zuErgaenzen.some((o) => o.feld === "ist")).toBe(true);
  });
});

/** La grappe que la Checkliste attend, bâtie sur la semaine inventée. */
function grappe() {
  const w = woche();
  return {
    namen: [BAUSTELLE], adressen: [BAUSTELLE], anrs: ["A-F1-0001"],
    betras: ["F1-BETRA"], siplas: ["F1-SIPLA"], wochen: [w], ln: null,
    zeitraum: { von: new Date(TAG + "T00:00:00Z"), bis: new Date(TAG + "T23:59:59Z") },
    material: (w.blocks[0].mat || []).map((m) => ({ ...m, d: m.tag,
      dd: new Date(TAG + "T06:00:00Z"), weekTag: w.tag, bi: 0, ohneAusgang: false })),
    einsaetze: [{ funktion: "SIPO", zweitfunktion: "", name: "F1 Person" }],
    team: [], ereignisse: [], eigentum: { massnahme: "josan" }, kunden: ["F1 Kunde"],
  };
}

// ============================================================
//  ③ L'ÉCRAN — LES ANCRES, LE MOTIF DU VIDE, ET LA PROVENANCE.
// ============================================================
describe("F1 chaîne ③ — l'écran Material-Lage mit Verbrauch", () => {
  const rendre = (props) => renderToStaticMarkup(createElement(MaterialLageVerbrauch, props));

  it("sans consommation confirmée, la cellule ÉCRIT son inconnu — pas un blanc", async () => {
    const html = rendre({ ...(await sichten()), lesen: true, sperrGrund: "" });
    expect(html).toContain(IST_UNBEKANNT);
    expect(html).toContain('data-anker="mlv-ist-offen-a:' + ARTIKEL_ID + '"');
    // Et le motif est dans le `title` : tout refus dit pourquoi.
    expect(html).toContain("Lagerausgabe ist kein Verbrauch");
  });

  it("les ancres de l'écran sont là, tableau ET pile", async () => {
    const html = rendre(await sichten());
    for (const a of ["mlv", "mlv-kopf", "mlv-tbl-wrap", "mlv-tbl", "mlv-pile",
      "mlv-neu", "mlv-neu-artikel", "mlv-neu-menge", "mlv-neu-buchen",
      "mlv-zeile-a:" + ARTIKEL_ID, "mlv-fiche-a:" + ARTIKEL_ID]) {
      expect(html, a).toContain('data-anker="' + a + '"');
    }
  });

  it("après confirmation, le chiffre et sa provenance sont à l'écran", async () => {
    await materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra",
      quelle: "scan", ...RECHT });
    const html = rendre(await sichten());
    expect(html).toContain('data-anker="mlv-ist-a:' + ARTIKEL_ID + '"');
    expect(html).toContain("6 Stk");
    expect(html).toContain('data-anker="mlv-herkunft-a:' + ARTIKEL_ID + '"');
    // La pastille porte le mot ET la teinte : le statut vit dans sa pastille.
    expect(html).toContain('data-anker="mlv-zst-benutzt"');
  });

  it("une Schicht annulée montre sa marque, et les mouvements restent", async () => {
    await materialRepository.verbrauchBuchen({
      artikelId: ARTIKEL_ID, menge: 6, schicht: SCHICHT, akteur: "F1 Sakra", ...RECHT });
    const html = rendre({ ...(await sichten()), storniert: true });
    expect(html).toContain('data-anker="mlv-kopf-storniert"');
    expect(html).toContain("6 Stk");
  });

  it("en lecture seule, l'écran DIT pourquoi il est figé", async () => {
    const html = rendre({ ...(await sichten()), lesen: true,
      sperrGrund: "Monat 2026-10 ist geschlossen" });
    expect(html).toContain('data-anker="mlv-gesperrt"');
    expect(html).toContain("Monat 2026-10 ist geschlossen");
    expect(html).not.toContain('data-anker="mlv-neu-buchen"');
  });

  it("aucune couleur en dur et aucun !important neuf dans le bloc de style", async () => {
    const { css } = await import("../../../styles.js");
    const von = css.indexOf("== ANKER-F1-MATERIALLAGE ==");
    const bis = css.indexOf("---- fin ANKER-F1-MATERIALLAGE ----");
    expect(von, "le bloc nommé existe").toBeGreaterThan(0);
    const bloc = css.slice(von, bis);
    expect(bloc).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(bloc).not.toMatch(/\brgba?\s*\(/);
    expect(bloc).not.toMatch(/!important/);
    // Charte 4B : la bascule téléphone est en FIN de bloc, et elle existe.
    expect(bloc).toMatch(/@media\(max-width:430px\)/);
    expect(bloc.lastIndexOf("@media")).toBeGreaterThan(bloc.length - 900);
  });
});

/** Ce que l'écran reçoit : le bilan de la Schicht et ses lignes de verbrauch. */
async function sichten() {
  const S = await sGet(MATERIAL_KEY, null);
  const roh = [...S.bewegungen, ...S.verbrauch.map((v) => ({ ...v, typ: "verbrauch" }))];
  return {
    bedarf: planBedarf([{ name: "F1 Probe-Sh2", artikelId: ARTIKEL_ID,
      menge: "8", einheit: "Stk", d: 0 }]),
    bewegungen: bewegungenLesen(roh).bewegungen,
    schicht: SCHICHT,
    verbrauchZeilen: S.verbrauch,
  };
}
