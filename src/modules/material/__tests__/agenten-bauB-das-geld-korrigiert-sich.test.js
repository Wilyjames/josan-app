// ============================================================
//  04.09.2026 · CONSTRUCTEUR B — L'ARGENT DU LAGER SE CORRIGE, ET LA
//  CORRECTION SE VOIT.
//
//  CE QUI A FAIT NAÎTRE CE FICHIER — docs/AUTOPILOT/V10/RUNDEN/
//  ecrans-a-construire-2026-09-04.md, liste B, « Argent », verbatim :
//
//    « Material — `bewegungMengeKorrigieren` (la Menge d'une Ausgabe est
//      gravée) ; `annahmeKorrigieren` (réception signée irréversible,
//      modèle : rueckgabeNeuEntscheiden) ; `stornoAufheben` et ouvrir le
//      storno à MATERIAL_SCHREIBT (App.jsx:7754 garde `admin`) ; Ausgabe
//      planifiée dans le futur (`geplantFuer`) ; Verlust / Schaden comme
//      deux types de mouvement nommés. »
//
//  CE QUE MESURE CE BANC — les portes RÉELLES jouées sur le magasin en
//  mémoire (MEM/DEMO), le STOCK relu après chaque geste, le Verlauf relu,
//  la cloche relue, et l'écran RENDU par react-dom/server. Rien n'est
//  supposé.
//
//  RÈGLE APPLIQUÉE (le propriétaire, 04.09.2026) : motif Pflicht, rôle habilité,
//  verrou du mois clos, Verlauf avant → après, cloche au concerné.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand } from "../logic.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import MaterialVerfolgung from "../components/MaterialVerfolgung.jsx";
import { berlinTag } from "../../../lib/dates.js";

const CHEF = "M-B-MATERIAL";
const MANN = "Marek";
const BAUSTELLE = "TB-Lager";
/** Le rôle qui écrit dans le domaine `material` (roles.js, MATERIAL_SCHREIBT). */
const RECHT = { rolle: "material" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: CHEF, rolle: "Material" });
});

/** Un article, une sortie de 4 pièces vers un chantier, au nom d'un homme. */
async function ausgabeVonVier(opt = {}) {
  const art = await materialRepository.inventarSpeichern(
    { rolle: "material", name: "Leitkegel", kategorie: "absperrung", einheit: "Stück", bestand: 20, preis: 14 });
  const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
    menge: 4, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN, empfaengerId: "ma-marek",
    uebergabeArt: opt.uebergabeArt || "direkt" });
  return { artId: art.id, bId: b.id };
}
const lage = async (artId) => {
  const u = await materialRepository.uebersicht();
  const art = u.inventar.find((a) => a.id === artId);
  return { u, art, stand: artikelStand(art, u.bewegungen),
    bew: u.bewegungen.filter((b) => b.artikelId === artId) };
};

// ============================================================
describe("B · ① la Menge gravée se corrige — la pièce reste, le chiffre d'avant aussi", () => {
  it("sans DROIT, la porte refuse — un lecteur ne corrige pas une écriture comptable", async () => {
    const { artId, bId } = await ausgabeVonVier();
    await expect(materialRepository.bewegungMengeKorrigieren(bId, 14, "Tippfehler", CHEF,
      { rolle: "lohn" })).rejects.toThrow(/Materialverwaltung/i);
    expect((await lage(artId)).bew.find((b) => b.id === bId).menge, "rien n'a bougé").toBe(4);
  });

  it("sans MOTIF, la porte refuse — un chiffre ne change jamais en silence", async () => {
    const { bId } = await ausgabeVonVier();
    await expect(materialRepository.bewegungMengeKorrigieren(bId, 14, "  ", CHEF, RECHT))
      .rejects.toThrow(/Grund/i);
  });

  it("avec droit et motif : le stock suit, la Menge d'avant reste lisible, le Verlauf porte les deux", async () => {
    const { artId, bId } = await ausgabeVonVier();
    const neu = await materialRepository.bewegungMengeKorrigieren(bId, 14,
      "4 statt 14 getippt", CHEF, RECHT);
    expect(neu.menge).toBe(14);
    expect(neu.mengeVorher, "le chiffre d'avant ne s'efface pas").toBe(4);
    const l = await lage(artId);
    expect(l.stand.draussen, "quatorze sont dehors").toBe(14);
    expect(l.stand.imLager, "et six restent au Lager").toBe(6);
    const e = (await verlaufListe("material")).find((x) => x.aktion === "bewegung_menge_korrigiert");
    expect(e, "le geste porte son nom au Verlauf").toBeTruthy();
    expect(e.vorher).toBe("4");
    expect(e.nachher).toBe("14");
    expect(e.grund).toMatch(/getippt/);
  });

  it("LA CLOCHE part chez l'homme dont la charge change", async () => {
    const { bId } = await ausgabeVonVier();
    await materialRepository.bewegungMengeKorrigieren(bId, 14, "Nachzählung", CHEF, RECHT);
    // La cloche est BEST-EFFORT (`materialMelden` n'est pas attendu : un
    // journal muet ne fait jamais échouer l'acte comptable). On laisse la file
    // se vider avant de la relire — c'est la file qu'on mesure.
    await new Promise((r) => setTimeout(r, 0));
    const n = await notificationsRepository.list({ art: "ma", id: "ma-marek" });
    expect(n.some((x) => String(x.text || "").includes("vorher 4")),
      "l'homme lit le chiffre d'avant et le chiffre d'après").toBe(true);
  });

  it("elle ne fabrique jamais de stock : plus que ce qu'il y a au Lager est refusé", async () => {
    const { bId } = await ausgabeVonVier();
    await expect(materialRepository.bewegungMengeKorrigieren(bId, 99, "zu viel", CHEF, RECHT))
      .rejects.toThrow(/nicht im Lager verfügbar/i);
  });

  it("MOIS CLOS : la porte refuse et le dit — même avec droit et motif", async () => {
    const { artId, bId } = await ausgabeVonVier();
    const monat = berlinTag(new Date()).slice(0, 7);  //  mois/jour de Berlin, comme le code (bancs datés, A.q-waechter)
    const spy = vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(materialRepository.bewegungMengeKorrigieren(bId, 6, "Nachzählung", CHEF, RECHT))
      .rejects.toThrow(new RegExp(`Monat ${monat} ist geschlossen`));
    spy.mockRestore();
    expect((await lage(artId)).bew.find((b) => b.id === bId).menge, "rien n'a bougé").toBe(4);
  });
});

// ============================================================
describe("B · ② la réception signée n'est plus irréversible", () => {
  /** Une remise « depot » que l'homme REFUSE : 4 pièces reviennent au Lager. */
  async function abgelehnteUebergabe() {
    const { artId, bId } = await ausgabeVonVier({ uebergabeArt: "depot" });
    await materialRepository.uebergabeBestaetigen(bId, MANN,
      { annahme: "abgelehnt", notiz: "falsches Material geliefert" });
    return { artId, bId };
  }

  it("sans DROIT, la porte refuse", async () => {
    const { bId } = await abgelehnteUebergabe();
    await expect(materialRepository.annahmeKorrigieren(bId, { annahme: "voll", grund: "Irrtum" },
      CHEF, { rolle: "lohn" })).rejects.toThrow(/Materialverwaltung/i);
  });

  it("sans MOTIF, la porte refuse", async () => {
    const { bId } = await abgelehnteUebergabe();
    await expect(materialRepository.annahmeKorrigieren(bId, { annahme: "voll", grund: " " },
      CHEF, RECHT)).rejects.toThrow(/Grund/i);
  });

  it("un refus démenti : la contre-écriture s'en va, la première réponse reste lisible", async () => {
    const { artId, bId } = await abgelehnteUebergabe();
    expect((await lage(artId)).stand.draussen, "tout est rentré après le refus").toBe(0);
    const neu = await materialRepository.annahmeKorrigieren(bId,
      { annahme: "voll", grund: "Der Mitarbeiter hatte die falsche Karte angetippt" }, CHEF, RECHT);
    expect(neu.annahme).toBe("voll");
    expect(neu.ersteAnnahme, "la première réponse ne s'efface pas").toBe("abgelehnt");
    const l = await lage(artId);
    expect(l.stand.draussen, "les quatre pièces sont bien chez l'homme").toBe(4);
    expect(l.bew.filter((b) => b.quelle === "annahme_abgelehnt"), "la contre-écriture n'a plus lieu d'être").toHaveLength(0);
    const e = (await verlaufListe("material")).find((x) => x.aktion === "annahme_korrigiert");
    expect(e.vorher).toBe("abgelehnt");
    expect(e.nachher).toBe("bei Mitarbeiter");
    expect(e.grund).toMatch(/falsche Karte/);
  });

  it("une Übergabe SANS réponse ne se corrige pas — elle se répond", async () => {
    const { bId } = await ausgabeVonVier({ uebergabeArt: "depot" });
    await expect(materialRepository.annahmeKorrigieren(bId, { annahme: "voll", grund: "zu früh" },
      CHEF, RECHT)).rejects.toThrow(/noch nicht beantwortet/i);
  });

  it("redire la MÊME réponse ne fabrique ni trace ni écriture", async () => {
    const { bId } = await abgelehnteUebergabe();
    const avant = (await verlaufListe("material")).length;
    await materialRepository.annahmeKorrigieren(bId, { annahme: "abgelehnt", grund: "ohne Wirkung" },
      CHEF, RECHT);
    expect((await verlaufListe("material")).length, "un non-geste ne se journalise pas").toBe(avant);
  });
});

// ============================================================
describe("B · ③ le Storno se lève — sans fabriquer de stock", () => {
  async function stornierteAusgabe() {
    const { artId, bId } = await ausgabeVonVier();
    await materialRepository.ausgabeStornieren(bId, CHEF, "falsche Baustelle", { rolle: "material" });
    return { artId, bId };
  }

  it("sans DROIT, la porte refuse", async () => {
    const { bId } = await stornierteAusgabe();
    await expect(materialRepository.stornoAufheben(bId, "Irrtum", CHEF, { rolle: "lohn" }))
      .rejects.toThrow(/Materialverwaltung/i);
  });

  it("sans MOTIF, la porte refuse", async () => {
    const { bId } = await stornierteAusgabe();
    await expect(materialRepository.stornoAufheben(bId, "   ", CHEF, RECHT)).rejects.toThrow(/Grund/i);
  });

  it("avec droit et motif : la marchandise repart, la trace porte les deux états", async () => {
    const { artId, bId } = await stornierteAusgabe();
    expect((await lage(artId)).stand.draussen, "le storno a tout ramené").toBe(0);
    const befreit = await materialRepository.stornoAufheben(bId,
      "Der Storno galt der Nachbarzeile", CHEF, RECHT);
    expect(befreit.storniert, "la marque de storno tombe").toBeFalsy();
    expect(befreit.stornoAufgehobenGrund).toMatch(/Nachbarzeile/);
    const l = await lage(artId);
    expect(l.stand.draussen, "les quatre pièces sont de nouveau sur le chantier").toBe(4);
    expect(l.bew.filter((b) => b.quelle === "storno"), "la contre-écriture est retirée").toHaveLength(0);
    const e = (await verlaufListe("material")).find((x) => x.aktion === "ausgabe_storno_aufgehoben");
    expect(e.nachher).toBe("auf Baustelle");
    expect(e.grund).toMatch(/Nachbarzeile/);
  });

  it("une Ausgabe NON stornée n'a rien à lever — ni écriture, ni trace", async () => {
    const { bId } = await ausgabeVonVier();
    const avant = (await verlaufListe("material")).length;
    await materialRepository.stornoAufheben(bId, "ohne Wirkung", CHEF, RECHT);
    expect((await verlaufListe("material")).length).toBe(avant);
  });
});

// ============================================================
describe("B · ④ Verlust et Schaden : deux types NOMMÉS, et le patrimoine baisse", () => {
  it("sans DROIT / sans MOTIF, la porte refuse", async () => {
    const { artId } = await ausgabeVonVier();
    await expect(materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 2, grund: "weg", wer: CHEF, rolle: "lohn" }))
      .rejects.toThrow(/Materialverwaltung/i);
    await expect(materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 2, grund: " ", wer: CHEF, rolle: "material" }))
      .rejects.toThrow(/Grund/i);
  });

  it("un VERLUST solde ce qui est dehors ET écrit le trou dans le Bestand", async () => {
    const { artId } = await ausgabeVonVier();
    const v = await materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 2, grund: "Beim Rückbau verschwunden", wer: CHEF, rolle: "material" });
    expect(v.typ, "le type porte son nom").toBe("verlust");
    const l = await lage(artId);
    expect(l.art.bestand, "le patrimoine compté baisse de deux").toBe(18);
    expect(l.stand.draussen, "et l'homme n'en est plus comptable que pour deux").toBe(2);
    const e = (await verlaufListe("material")).find((x) => x.aktion === "material_verlust");
    expect(e.vorher).toBe("20");
    expect(e.nachher).toBe("18");
    expect(e.details.wert, "la trace chiffre la perte au prix de l'article").toBe(28);
  });

  it("un SCHADEN porte son propre nom et son propre Zustand", async () => {
    const { artId } = await ausgabeVonVier();
    const s = await materialRepository.verlustBuchen({ artikelId: artId, art: "schaden",
      baustelle: BAUSTELLE, menge: 1, grund: "Vom Bagger überfahren", wer: CHEF, rolle: "material" });
    expect(s.typ).toBe("schaden");
    expect(s.zustand).toBe("defekt");
    expect((await verlaufListe("material")).some((x) => x.aktion === "material_schaden")).toBe(true);
  });

  it("on ne perd jamais plus que ce qui est sur le chantier", async () => {
    const { artId } = await ausgabeVonVier();
    await expect(materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 9, grund: "zu viel", wer: CHEF, rolle: "material" }))
      // MÊME PHRASE que les deux autres plafonds de chantier du module : la
      // dette des motifs de refus ne grandit pas (banc A8) — un refus de plus
      // ne veut pas dire une phrase de plus à traduire en cinq langues.
      .rejects.toThrow(/Auf dieser Baustelle liegt nicht so viel/i);
  });
});

// ============================================================
describe("B · ⑤ l'Ausgabe planifiée pour plus tard", () => {
  it("la date se pose sur la pièce et se relit", async () => {
    const art = await materialRepository.inventarSpeichern(
      { rolle: "material", name: "Absperrgitter", kategorie: "absperrung", einheit: "Stück", bestand: 30 });
    const morgen = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 5, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN, geplantFuer: morgen });
    expect(b.geplantFuer).toBe(morgen);
  });

  it("une date PASSÉE n'est pas un plan — la porte le dit", async () => {
    const art = await materialRepository.inventarSpeichern(
      { rolle: "material", name: "Warnband", kategorie: "verbrauch", einheit: "Rolle", bestand: 10 });
    await expect(materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 1, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MANN, geplantFuer: "2020-01-01" }))
      .rejects.toThrow(/Vergangenheit/i);
  });

  it("un RETOUR ne se planifie pas — il se constate", async () => {
    const { artId } = await ausgabeVonVier();
    const morgen = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    await expect(materialRepository.bewegungBuchen({ artikelId: artId, typ: "rueckgabe",
      menge: 1, baustelle: BAUSTELLE, wer: MANN, geplantFuer: morgen }))
      .rejects.toThrow(/im Voraus planen/i);
  });
});

// ============================================================
describe("B · ⑥ l'écran RENDU : le droit décide du bouton, la lecture ne change pas", () => {
  const morgen = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const mat = () => ({
    inventar: [{ id: "a1", name: "Leitkegel", kategorie: "absperrung", einheit: "Stück", bestand: 20 }],
    bewegungen: [
      { id: "b1", artikelId: "a1", typ: "ausgabe", menge: 4, baustelle: BAUSTELLE,
        wer: "Lager", empfaenger: MANN, empfaengerId: "ma-marek", zustand: "einsatzbereit",
        ts: "2026-09-03T08:00:00.000Z" },
      { id: "b2", artikelId: "a1", typ: "ausgabe", menge: 2, baustelle: BAUSTELLE,
        wer: "Lager", empfaenger: MANN, storniert: true, storniertGrund: "falsche Zeile",
        zustand: "einsatzbereit", ts: "2026-09-03T09:00:00.000Z" },
      { id: "b3", artikelId: "a1", typ: "ausgabe", menge: 3, baustelle: BAUSTELLE,
        wer: "Lager", empfaenger: MANN, geplantFuer: morgen, zustand: "einsatzbereit",
        ts: "2026-09-03T10:00:00.000Z" },
    ],
    rueckgaben: [], audit: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
    fehlschlagVerbuchen: async () => {}, bewegungMengeKorrigieren: async () => {},
    annahmeKorrigieren: async () => {}, stornoAufheben: async () => {}, verlustBuchen: async () => {},
  });
  const props = (drole) => ({ mat: mat(), weeks: [], mitarbeiter: [], wer: CHEF,
    toast: () => {}, drole, startTab: "journal" });

  it("le rôle qui écrit voit les quatre gestes de l'argent", () => {
    const html = renderToStaticMarkup(createElement(MaterialVerfolgung, props("material")));
    expect(html, "corriger la Menge").toMatch(/✎ Menge/);
    expect(html, "lever le Storno").toMatch(/Storno aufheben/);
    expect(html, "déclarer une perte").toMatch(/✖ Verlust/);
    expect(html, "déclarer un dégât").toMatch(/💥 Schaden/);
  });

  it("le rôle qui ne fait que lire ne les voit pas — et lit quand même tout", () => {
    const html = renderToStaticMarkup(createElement(MaterialVerfolgung, props("lohn")));
    expect(html).not.toMatch(/✎ Menge/);
    expect(html).not.toMatch(/Storno aufheben/);
    expect(html).not.toMatch(/✖ Verlust/);
    // LA LECTURE NE CHANGE PAS.
    expect(html, "le nom de l'homme reste lisible").toMatch(new RegExp(MANN));
    expect(html, "le motif du storno reste lisible").toMatch(/falsche Zeile/);
  });

  it("l'Ausgabe PLANIFIÉE se voit et se filtre", () => {
    const html = renderToStaticMarkup(createElement(MaterialVerfolgung, props("material")));
    expect(html, "la date est sur la ligne").toMatch(/geplant für/);
    expect(html, "et l'écran offre son filtre").toMatch(/Nur geplante Ausgaben/);
  });
});
