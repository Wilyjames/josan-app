// ============================================================
//  LAUF 4 · TÉMOIN — LA SURCHARGE VIVANTE MORD AUSSI AUX PORTES MAISON
//  (18.10.2026, train 4, colonne PRÜFSTAND, famille LIVE RIGHT REMOVED).
//
//  CE QUE LE BANC DES 28 JOURS A MESURÉ : le droit retiré dans les Stammdaten
//  (la surcharge vivante, `setSchreibRechteAktuell`) ne retirait rien à trois
//  familles de portes gardées À LA MAIN — « droit dateien retiré à lnb,
//  l'écriture passe encore », pareil pour akten (projekte/akte) et pour la
//  Sperrregel (verwaltung). torwache.js:78 lit la surcharge depuis le 17.09 ;
//  ces gardes-là appelaient `darfSchreiben` sans elle, et la porte obéissait
//  à la matrice d'usine en ignorant la décision écrite de la direction.
//
//  CE TÉMOIN TIENT LES DEUX BOUTS, pour chacune des trois : le droit RETIRÉ
//  refuse (ou n'écrit rien, pour la garde silencieuse de dateien), et SANS
//  surcharge rien n'a changé — celui qui écrivait hier écrit encore. Un
//  correctif de droit qui retire un droit d'usine serait un autre défaut.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { dateienRepository } from "../../modules/dateien/repository.js";
import { aktenRepository } from "../../modules/projekte/repository.js";
import { dokumentRegelSetzen } from "../../modules/verwaltung/repository.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

beforeEach(() => { setSchreibRechteAktuell(null); setVerlaufAkteur(null); });
afterEach(() => { setSchreibRechteAktuell(null); setVerlaufAkteur(null); });

describe("dateien · darfDateien lit la surcharge vivante", () => {
  it("le droit « dateien » retiré à « lnb » : la porte n'écrit plus", async () => {
    setSchreibRechteAktuell({ dateien: ["master"] });
    await dateienRepository.statusSetzen("t4-d1", "bearbeitet", "Essai", "lnb");
    const S = await dateienRepository.statusList();
    expect(S["t4-d1"], "l'écriture d'un droit retiré doit rester muette").toBeUndefined();
  });

  it("sans surcharge, lnb écrit comme hier (la matrice d'usine ne bouge pas)", async () => {
    await dateienRepository.statusSetzen("t4-d2", "bearbeitet", "Essai", "lnb");
    const S = await dateienRepository.statusList();
    expect(S["t4-d2"] && S["t4-d2"].status).toBe("bearbeitet");
  });

  it("l'appelant muet (cascade déclarée ohneWache) passe, surcharge ou pas", async () => {
    // Le Datencenter, les Aushänge et la fermeture d'un chantier jouent cette
    // porte sous la session de l'acte amont, déjà jugé : la juger une seconde
    // fois casserait la chaîne (doctrine torwache.js, « CE QU'ELLE NE JUGE
    // PAS »). Le refus de l'acteur direct qui se tait est l'affaire de la
    // fiche de la porte, pas d'un second verrou.
    setSchreibRechteAktuell({ dateien: ["master"] });
    await dateienRepository.statusSetzen("t4-d3", "neu", "Kaskade", "");
    const S = await dateienRepository.statusList();
    expect(S["t4-d3"] && S["t4-d3"].status).toBe("neu");
  });
});

describe("akten · setzen et konsolidieren lisent la surcharge et la session", () => {
  it("le droit « projekte » retiré à « projektmanager » : setzen refuse", async () => {
    setSchreibRechteAktuell({ projekte: ["master"] });
    await expect(aktenRepository.setzen({ eintraege: [] }, { drole: "projektmanager", akteur: "Essai" }))
      .rejects.toThrow(/Keine Berechtigung/);
  });

  it("sans surcharge, projektmanager écrit le registre comme hier", async () => {
    const neu = await aktenRepository.setzen({ eintraege: [] }, { drole: "projektmanager", akteur: "Essai", grund: "LAUF 4, témoin" });
    expect(neu && Array.isArray(neu.eintraege)).toBe(true);
  });

  it("la SESSION l'emporte sur le rôle déclaré : une session qm ne passe pas en portant l'eingabe d'un projektmanager", async () => {
    setVerlaufAkteur({ name: "Essai QM", drole: "qm" });
    await expect(aktenRepository.setzen({ eintraege: [] }, { drole: "projektmanager", akteur: "Essai" }))
      .rejects.toThrow(/Keine Berechtigung/);
  });

  it("le droit « akte » retiré à « lnb » : konsolidieren refuse avant de toucher au monde", async () => {
    setSchreibRechteAktuell({ akte: ["master"] });
    await expect(aktenRepository.konsolidieren({ gruppe: { kunde: "Essai" } }, { drole: "lnb", akteur: "Essai" }))
      .rejects.toThrow(/Keine Berechtigung/);
  });

  it("sans surcharge, lnb consolide comme hier (le refus de droit ne vient pas)", async () => {
    // L'acceptation complète dépend du monde (gruppe réelle) ; ce que ce
    // témoin fige est que le REFUS DE DROIT ne tombe plus à tort.
    try {
      await aktenRepository.konsolidieren({ gruppe: { kunde: "Essai" } }, { drole: "lnb", akteur: "Essai" });
    } catch (e) {
      expect(String(e && e.message), "un refus de droit sans surcharge serait une régression")
        .not.toMatch(/Keine Berechtigung/);
    }
  });
});

describe("verwaltung · la Sperrregel obéit à la décision écrite", () => {
  const schreiben = async () => true;

  it("surcharge posée sans « verwaltung » : la porte refuse", async () => {
    setSchreibRechteAktuell({ verwaltung: ["master", "chefin"] });
    await expect(dokumentRegelSetzen("auch_fehlend", { drole: "verwaltung", stammdaten: { dokumentRegel: "nur_abgelaufen", mitarbeiter: [] }, schreiben }))
      .rejects.toThrow(/nicht schreiben/);
  });

  it("surcharge posée, chefin y figure : la porte écrit", async () => {
    setSchreibRechteAktuell({ verwaltung: ["master", "chefin"] });
    const r = await dokumentRegelSetzen("auch_fehlend", { drole: "chefin", stammdaten: { dokumentRegel: "nur_abgelaufen", mitarbeiter: [] }, schreiben });
    expect(r.geaendert).toBe(true);
  });

  it("SANS surcharge, teamleiter garde son entrée du Wortlaut (la matrice d'usine ne la connaît pas, et ne doit pas la retirer)", async () => {
    const r = await dokumentRegelSetzen("auch_fehlend", { drole: "teamleiter", stammdaten: { dokumentRegel: "nur_abgelaufen", mitarbeiter: [] }, schreiben });
    expect(r.geaendert).toBe(true);
  });

  it("hors liste d'entrée, rien n'a changé : qm reste refusé", async () => {
    await expect(dokumentRegelSetzen("auch_fehlend", { drole: "qm", stammdaten: { dokumentRegel: "nur_abgelaufen", mitarbeiter: [] }, schreiben }))
      .rejects.toThrow(/Keine Berechtigung/);
  });
});
