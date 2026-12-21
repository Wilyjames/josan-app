// ============================================================
//  11.11.2026 · REVUE c-material §17.28 — P004-01 AVAIT UNE CINQUIÈME PORTE,
//  ET ELLE ÉTAIT OUVERTE.
//
//  §17.22 a porté « une Stückzahl est un entier » aux QUATRE portes du
//  magasin (`bewegungBuchen` dans les deux sens, `rueckgabeEinreichen`,
//  `verlustBuchen`). La cinquième ne vit pas dans `repository.js` mais dans
//  le juge pur du monde des Schichten — `verbrauchFehler` (bewegung.js) — et
//  elle laissait passer **0,5 Stück consommé**. Le balayage de famille du
//  §17.12 s'était arrêté au fichier, pas à la règle.
//
//  POURQUOI CE N'EST PAS LE MÊME JUGE QU'AUX QUATRE AUTRES. Une ligne de
//  Verbrauch porte SON unité, et la maison écrit elle-même, en fin de
//  `bewegung.js`, qu'elle peut différer de celle de la fiche (« un Verbrauch
//  peut porter "Stück" pour un article dont la fiche dit "m" ») — c'est la
//  raison d'être de la garde `offen = null`. Juger un Verbrauch sur l'unité
//  de la FICHE aurait donc jugé la mauvaise grandeur.
//
//  LA RÈGLE DESCEND DONC D'UN ÉTAGE. Elle vit maintenant sur une UNITÉ
//  (`stueckGanzFehlerEinheit`, materialName.js, là où vit déjà la table des
//  familles). `stueckGanzFehler` (logic.js) en est le lecteur « fiche », et
//  `verbrauchFehler` le lecteur « ligne ». Une phrase, un juge, deux lectures.
//
//  ET L'ÉCRAN LE DIT AVANT LE CLIC sans une ligne de plus : `MaterialLage-
//  Verbrauch` appelle DÉJÀ `verbrauchFehler` avec `einheit: gewaehlt.einheit`
//  (l. 220-228). Le même juge sert l'écran et la porte — la loi de la maison.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { verbrauchFehler, VERBRAUCH_MENGE_NEGATIV, VERBRAUCH_OHNE_SCHICHT } from "../bewegung.js";
import { stueckGanzFehlerEinheit, STUECK_NICHT_GANZ } from "../materialName.js";
import { stueckGanzFehler } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const SCHIRM = readFileSync(new URL("../components/MaterialLageVerbrauch.jsx", import.meta.url), "utf8");
const RECHT = { rolle: "material" };
const SCHICHT = { sid: "s-1728", baustelle: "HALB-NORD", tag: "2026-11-11" };
const AKTEUR = "Nadja Lager";

describe("§17.28 ① le juge vit sur l'UNITÉ, et connaît toute la famille", () => {
  for (const e of ["Stück", "stk", "Stck", "Stuck", "Stücke", "pcs", "St"])
    it(`« ${e} » : une demi-unité est refusée, et le refus se nomme`, () => {
      expect(stueckGanzFehlerEinheit(e, 0.5)).toBe(STUECK_NICHT_GANZ);
      expect(stueckGanzFehlerEinheit(e, 3)).toBe("");
    });

  it("une longueur garde ses décimales", () => {
    expect(stueckGanzFehlerEinheit("Meter", 12.5)).toBe("");
    expect(stueckGanzFehlerEinheit("kg", 0.5)).toBe("");
  });

  it("sans unité écrite, le catalogue dit « Stück » — comme la fiche", () => {
    expect(stueckGanzFehlerEinheit("", 0.5)).toBe(STUECK_NICHT_GANZ);
    expect(stueckGanzFehlerEinheit(null, 0.5)).toBe(STUECK_NICHT_GANZ);
    expect(stueckGanzFehlerEinheit("   ", 0.5)).toBe(STUECK_NICHT_GANZ);
  });

  it("zéro, le vide et le négatif ne sont pas son affaire — d'autres règles les tiennent", () => {
    for (const m of [0, -1, "", null, undefined, "abc"]) expect(stueckGanzFehlerEinheit("Stück", m)).toBe("");
  });

  it("UNE SEULE AUTORITÉ : le juge de la fiche (`stueckGanzFehler`) est un lecteur de celui-ci", () => {
    expect(stueckGanzFehler({ einheit: "Stck" }, 0.5)).toBe(STUECK_NICHT_GANZ);
    expect(stueckGanzFehler({}, 0.5)).toBe(STUECK_NICHT_GANZ);
    const LOGIC = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
    expect(LOGIC).toContain("return stueckGanzFehlerEinheit(artikelEinheit(artikel), menge);");
    expect(LOGIC, "plus de copie de la phrase hors de son autorité")
      .not.toMatch(/"Stückzahl muss eine ganze Zahl sein"/);
  });
});

describe("§17.28 ② le juge pur du Verbrauch refuse la demi-pièce", () => {
  const bon = { artikelId: "a1", name: "Sh2", menge: 4, schicht: SCHICHT, akteur: AKTEUR };

  it("0,5 Stück consommé est refusé, et le refus NOMME sa raison", () => {
    expect(verbrauchFehler({ ...bon, menge: 0.5, einheit: "Stück" })).toBe(STUECK_NICHT_GANZ);
  });

  it("la forme allemande « 0,5 » est lue comme un nombre, pas comme un texte", () => {
    expect(verbrauchFehler({ ...bon, menge: "0,5", einheit: "Stk" })).toBe(STUECK_NICHT_GANZ);
  });

  it("12,5 Meter passe — la règle ne mord que la pièce", () => {
    expect(verbrauchFehler({ ...bon, menge: 12.5, einheit: "Meter" })).toBe(null);
  });

  it("l'unité de LA LIGNE décide, pas celle de la fiche — c'est tout l'objet du §17.28", () => {
    // Le juge ne reçoit pas d'article : il ne peut pas se tromper de grandeur.
    expect(verbrauchFehler({ ...bon, menge: 2.5, einheit: "m" })).toBe(null);
    expect(verbrauchFehler({ ...bon, menge: 2.5, einheit: "Stück" })).toBe(STUECK_NICHT_GANZ);
  });

  it("sans unité écrite le catalogue dit « Stück » — et un appelant ancien (aucune unité) reste jugé", () => {
    expect(verbrauchFehler({ ...bon, menge: 0.5 })).toBe(STUECK_NICHT_GANZ);
  });

  it("l'ORDRE est tenu : le négatif et la Schicht gardent leur rang", () => {
    expect(verbrauchFehler({ ...bon, menge: -0.5, einheit: "Stück" })).toBe(VERBRAUCH_MENGE_NEGATIV);
    expect(verbrauchFehler({ ...bon, menge: 0.5, einheit: "Stück", schicht: null })).toBe(STUECK_NICHT_GANZ);
    expect(verbrauchFehler({ ...bon, menge: 2, einheit: "Stück", schicht: null })).toBe(VERBRAUCH_OHNE_SCHICHT);
  });
});

describe("§17.28 ③ LA PORTE refuse, et n'écrit rien", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false);
    _resetDemo();
    setVerlaufAkteur({ name: AKTEUR, rolle: "Material" });
  });

  const welt = async (einheit, raus = 10) => {
    const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "HALB-Sh2 " + einheit,
      kategorie: "signalmittel", einheit, bestand: 20, mindest: 0, preis: 12 });
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: raus,
      baustelle: SCHICHT.baustelle, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    return art;
  };

  it("`verbrauchBuchen` refuse 0,5 Stück — et le Verbrauch n'existe pas", async () => {
    const art = await welt("Stck");
    await expect(materialRepository.verbrauchBuchen({ artikelId: art.id, name: art.name, menge: 0.5,
      einheit: "Stück", schicht: SCHICHT, akteur: AKTEUR, quelle: "hand", ...RECHT }))
      .rejects.toThrow(STUECK_NICHT_GANZ);
    expect((await materialRepository.uebersicht()).verbrauch || []).toHaveLength(0);
  });

  it("sans unité dans l'appel, la porte prend celle de la fiche — et refuse quand même", async () => {
    const art = await welt("Stück");
    await expect(materialRepository.verbrauchBuchen({ artikelId: art.id, name: art.name, menge: 0.5,
      schicht: SCHICHT, akteur: AKTEUR, quelle: "hand", ...RECHT })).rejects.toThrow(STUECK_NICHT_GANZ);
    expect((await materialRepository.uebersicht()).verbrauch || []).toHaveLength(0);
  });

  it("TÉMOIN — 12,5 Meter sur un article en mètres s'écrit, lui", async () => {
    const art = await welt("Meter", 20);   // 20 dehors : le plafond ne doit pas voler la mesure
    const v = await materialRepository.verbrauchBuchen({ artikelId: art.id, name: art.name, menge: 12.5,
      einheit: "Meter", schicht: SCHICHT, akteur: AKTEUR, quelle: "hand", ...RECHT });
    expect(v.menge).toBe(12.5);
    expect((await materialRepository.uebersicht()).verbrauch).toHaveLength(1);
  });

  it("TÉMOIN — 4 Stück entières s'écrivent : la porte n'a pas été murée", async () => {
    const art = await welt("Stück");
    const v = await materialRepository.verbrauchBuchen({ artikelId: art.id, name: art.name, menge: 4,
      einheit: "Stück", schicht: SCHICHT, akteur: AKTEUR, quelle: "hand", ...RECHT });
    expect(v.menge).toBe(4);
  });
});

describe("§17.28 ④ l'écran le dit AVANT le clic, par le MÊME juge", () => {
  it("`MaterialLageVerbrauch` passe l'unité de la ligne au juge de la porte", () => {
    expect(SCHIRM).toContain("einheit: gewaehlt.einheit, schicht, akteur:");
    expect(SCHIRM).toContain("const f = verbrauchFehler({ ...eingabe, akteur: \"geprüft\" },");
    expect(SCHIRM).toContain("if (f) { setFehler(f); return; }");
  });
});
