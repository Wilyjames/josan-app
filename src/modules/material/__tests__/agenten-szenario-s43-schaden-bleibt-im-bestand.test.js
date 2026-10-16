// ============================================================
//  05.09.2026 · S43 — « Verlust, Schaden und der Abzug am 2. des Monats ».
//
//  CE QUI A FAIT NAÎTRE CE FICHIER — le scénario S43 joué À L'ÉCRAN
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/43.json), sur l'article
//  `P-ART-ROTLICHT` : 2 unités sorties à Kowalski, puis 1 Schaden et
//  1 Verlust. Le tableau d'impact du scénario attend, verbatim :
//
//    | Material | `P-RL-0043` rentre defekt, `P-RL-0045` sort de
//      l'inventaire en Verlust | Bestand 8 → 7 · 1 unité marquée `defekt`,
//      non ré-attribuable |
//
//  et nomme la signature d'échec : « l'unité `defekt` repart en Ausgabe ».
//
//  L'ÉCRAN A MONTRÉ 8 → 6. Les DEUX pièces quittaient l'inventaire ; la
//  cassée — physiquement sur l'étagère du dépôt — n'était plus comptée
//  nulle part : ni disponible, ni `defekt`, ni dehors.
//
//  LA DOCTRINE QUI TRANCHE existait déjà, écrite le 09.08 dans
//  `artikelStand` : « L'objet EXISTE encore : on ne le fait pas disparaître
//  de `bestand`, il est physiquement au dépôt et quelqu'un doit décider de
//  le réparer ou de le jeter. Il sort du DISPONIBLE, c'est tout. » Un
//  Schaden est une remise `defekt` saisie depuis le chantier.
//
//  CE BANC MESURE les portes réelles sur le magasin en mémoire, le stock
//  relu après chaque geste, le Verlauf relu, et le refus d'Ausgabe sur la
//  pièce cassée. Rien n'est supposé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand, echtzeitUebersicht } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const CHEF = "P-S43-RITTER";
const MANN = "P-MA-KOWALSKI";
const BAUSTELLE = "P-S41-BAHNHOF-NORD";
const RECHT = { rolle: "material" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: CHEF, rolle: "Material" });
});

/** Le sol du scénario : 8 Rotlichter au Lager, 2 sorties chez Kowalski. */
async function achtRotlichter() {
  const art = await materialRepository.inventarSpeichern(
    { rolle: "material", name: "P-ART-ROTLICHT", kategorie: "absperrung", einheit: "Stück",
      bestand: 8, mindest: 3, preis: 148.5 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
    menge: 2, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN,
    empfaengerId: "p-ma-kowalski", uebergabeArt: "direkt" });
  return art.id;
}
const lage = async (artId) => {
  const u = await materialRepository.uebersicht();
  const art = u.inventar.find((a) => a.id === artId);
  return { u, art, stand: artikelStand(art, u.bewegungen) };
};

// ============================================================
describe("S43 · le Schaden reste au patrimoine, le Verlust en sort", () => {
  it("après l'Ausgabe de 2 : Bestand 8, dehors 2, disponible 6", async () => {
    const artId = await achtRotlichter();
    const { art, stand } = await lage(artId);
    expect(art.bestand).toBe(8);
    expect(stand.draussen).toBe(2);
    expect(stand.imLager, "6 im Lager · 2 draußen").toBe(6);
    expect(stand.defekt).toBe(0);
  });

  it("un SCHADEN ne touche PAS le Bestand : la pièce rentre defekt", async () => {
    const artId = await achtRotlichter();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "schaden",
      baustelle: BAUSTELLE, menge: 1, grund: "Glas zerbrochen", wer: CHEF, ...RECHT });
    const { art, stand } = await lage(artId);
    expect(art.bestand, "l'objet est encore au dépôt — le patrimoine ne bouge pas").toBe(8);
    expect(stand.defekt, "il est compté À PART, dans la casse").toBe(1);
    expect(stand.draussen, "l'homme n'en est plus comptable").toBe(1);
    expect(stand.imLager, "et il n'est plus disponible").toBe(6);
  });

  it("un VERLUST écrit le trou : le Bestand tombe", async () => {
    const artId = await achtRotlichter();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 1, grund: "Zwischen zwei Schwellen gefallen",
      wer: CHEF, ...RECHT });
    const { art, stand } = await lage(artId);
    expect(art.bestand, "la marchandise a disparu — personne ne l'a").toBe(7);
    expect(stand.defekt).toBe(0);
    expect(stand.draussen).toBe(1);
  });

  it("LE TABLEAU D'IMPACT S43 : 1 Schaden + 1 Verlust ⇒ Bestand 8 → 7, 1 defekt", async () => {
    const artId = await achtRotlichter();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "schaden",
      baustelle: BAUSTELLE, menge: 1, grund: "Glas zerbrochen", wer: CHEF, ...RECHT });
    await materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 1, grund: "Zwischen zwei Schwellen gefallen",
      wer: CHEF, ...RECHT });
    const { art, stand } = await lage(artId);
    expect(art.bestand, "8 → 7, et pas 8 → 6").toBe(7);
    expect(stand.defekt, "1 unité marquée defekt").toBe(1);
    expect(stand.draussen, "plus rien dehors").toBe(0);
    expect(stand.imLager, "6 disponibles").toBe(6);
  });

  it("signature d'échec : l'unité defekt NE REPART PAS en Ausgabe", async () => {
    const artId = await achtRotlichter();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "schaden",
      baustelle: BAUSTELLE, menge: 1, grund: "Glas zerbrochen", wer: CHEF, ...RECHT });
    await materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 1, grund: "Zwischen zwei Schwellen gefallen",
      wer: CHEF, ...RECHT });
    // 6 disponibles : la 7e (la cassée) est comptée mais gelée.
    await expect(materialRepository.bewegungBuchen({ artikelId: artId, typ: "ausgabe",
      menge: 7, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN }))
      .rejects.toThrow(/nicht im Lager verfügbar/i);
    const b = await materialRepository.bewegungBuchen({ artikelId: artId, typ: "ausgabe",
      menge: 6, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN });
    expect(b.menge, "les 6 saines sortent encore").toBe(6);
  });

  it("la table Lager DÉDOUBLE la ligne : une pour le disponible, une pour la casse", async () => {
    const artId = await achtRotlichter();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "schaden",
      baustelle: BAUSTELLE, menge: 1, grund: "Glas zerbrochen", wer: CHEF, ...RECHT });
    const u = await materialRepository.uebersicht();
    const rows = echtzeitUebersicht({ inventar: u.inventar, bewegungen: u.bewegungen })
      .filter((r) => r.material === "P-ART-ROTLICHT");
    const dispo = rows.find((r) => r.status === "im Lager" || r.status === "zurück im Lager");
    const kaputt = rows.find((r) => r.status === "defekt");
    expect(dispo && dispo.menge, "le disponible ne parle pas de la casse").toBe(6);
    expect(kaputt && kaputt.menge, "la casse a SA ligne et SA quantité").toBe(1);
    expect(kaputt && kaputt.letzteBewegung, "et son mouvement porte son nom").toBe("Schaden");
  });

  it("n°158 — la trace du Schaden nomme ce qui a bougé (le defekt), pas « 8 → 8 »", async () => {
    const artId = await achtRotlichter();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "schaden",
      baustelle: BAUSTELLE, menge: 1, grund: "Glas zerbrochen", wer: CHEF, ...RECHT });
    const e = (await verlaufListe("material")).find((x) => x.aktion === "material_schaden");
    expect(e, "la casse laisse une ligne de Verlauf").toBeTruthy();
    expect(e.vorher).toBe("8 · defekt 0");
    expect(e.nachher).toBe("8 · defekt 1");
    expect(e.details.wert, "la trace chiffre la casse au prix catalogue").toBe(148.5);
  });

  it("le VERLUST garde sa trace chiffrée sur le Bestand", async () => {
    const artId = await achtRotlichter();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 1, grund: "Zwischen zwei Schwellen gefallen",
      wer: CHEF, ...RECHT });
    const e = (await verlaufListe("material")).find((x) => x.aktion === "material_verlust");
    expect(e.vorher).toBe("8");
    expect(e.nachher).toBe("7");
    expect(e.details.wert).toBe(148.5);
  });
});
