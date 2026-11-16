// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION (ronde 7) · LE BÜRO CORRIGE ET JETTE
//  SANS DÉTRUIRE.
//
//  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG) :
//   · ligne 87 — « Büro-Stunden, champ non corrigeable » : le Bloc 15 promet
//     « saisir, CORRIGER et valider », et aucune porte ne corrigeait. Passer
//     de 7,50 h à 5,00 h exigeait de supprimer la ligne et de la ressaisir ;
//   · ligne 88 — `loeschen` (buero.js) faisait un `filter` sec, et le bouton
//     « × » de `BueroTab.jsx` l'appelait SANS confirmation ni motif : des
//     heures payables disparaissaient du magasin, sans retour.
//
//  Les deux portes construites ici font les gestes de la maison : rôle
//  habilité (domaine « buero »), motif obligatoire, verrou du mois clos,
//  ligne de Verlauf AVANT/APRÈS (n°158), cloche au Mitarbeiter dont la paie
//  bouge, et — pour la suppression — une CORBEILLE d'où la ligne revient.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { bueroRepository, bueroLohnMonat, BUERO_KEY, BUERO_ABSCHLUSS_KEY } from "../buero.js";

globalThis.__glockenBuero7 = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenBuero7.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const MA = "ma-buero-7";
const MONAT = "2026-08";
const SD = { mitarbeiter: [{ id: MA, name: "Amina Kessler", stundenlohn: 20 }] };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenBuero7.length = 0;
  setActiveLang("de");
});

/** Une écriture Büro de 7,50 h, VALIDÉE — donc elle fait foi pour la paie. */
async function geprueft(stunden = 7.5) {
  const e = await bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-12`,
    stunden, notiz: "Angebote", akteur: "Lohnbüro" });
  await bueroRepository.pruefen(e.id, "Lohnbüro");
  return e;
}

describe("bearbeiten — la ligne survit, le chiffre bouge", () => {
  it("7,50 h deviennent 5,00 h : la même ligne, son auteur d'origine gardé", async () => {
    const e = await geprueft();
    const neu = await bueroRepository.bearbeiten({ id: e.id, stunden: 5,
      grund: "Zwei Stunden waren Baustelle, nicht Büro",
      akteur: "Lohnbüro", rolle: "lohn" });
    expect(neu.id, "la ligne n'est pas remplacée par une autre").toBe(e.id);
    expect(neu.stunden).toBe(5);
    expect(neu.akteur, "celui qui a saisi ne disparaît pas").toBe("Lohnbüro");
    expect(neu.korrigiert.warStunden).toBe(7.5);
    const liste = await bueroRepository.liste();
    expect(liste.length, "une correction n'ajoute pas une seconde ligne").toBe(1);
  });

  it("la validation TOMBE : ce qui faisait foi n'était pas ce chiffre-là", async () => {
    const e = await geprueft();
    expect(bueroLohnMonat(await bueroRepository.liste(), SD, MONAT, {})[MA].stunden).toBe(7.5);
    await bueroRepository.bearbeiten({ id: e.id, stunden: 5, grund: "Korrektur",
      akteur: "Lohnbüro", rolle: "lohn" });
    const nach = bueroLohnMonat(await bueroRepository.liste(), SD, MONAT, {});
    // La ligne existe toujours — elle est SAISIE (`erfasst`) — mais elle ne
    // porte plus une heure qui fait foi, donc plus un euro.
    expect(nach[MA].erfasst, "la saisie corrigée reste visible").toBe(5);
    expect(nach[MA].stunden, "les heures ne font plus foi tant qu'on ne les revalide pas").toBe(0);
    expect(nach[MA].betrag, "et donc aucun euro").toBe(0);
  });

  it("sans motif, rien ne bouge", async () => {
    const e = await geprueft();
    await expect(bueroRepository.bearbeiten({ id: e.id, stunden: 5, grund: "  ",
      akteur: "Lohnbüro", rolle: "lohn" })).rejects.toThrow(/Grund/);
    expect((await bueroRepository.liste())[0].stunden).toBe(7.5);
  });

  it("un rôle sans droit sur le Büro est refusé — et la ligne reste intacte", async () => {
    const e = await geprueft();
    await expect(bueroRepository.bearbeiten({ id: e.id, stunden: 5, grund: "Korrektur",
      akteur: "Sakra", rolle: "sakra" })).rejects.toThrow();
    await expect(bueroRepository.bearbeiten({ id: e.id, stunden: 5, grund: "Korrektur",
      akteur: "?", rolle: null })).rejects.toThrow(/Rolle/);
    expect((await bueroRepository.liste())[0].stunden).toBe(7.5);
  });

  it("le mois clos REFUSE, et refuse aussi qu'on y fasse ENTRER une écriture", async () => {
    const e = await geprueft();
    const auch = await bueroRepository.eintragen({ maId: MA, datum: "2026-09-03",
      stunden: 3, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    await expect(bueroRepository.bearbeiten({ id: e.id, stunden: 5, grund: "Korrektur",
      akteur: "Lohnbüro", rolle: "lohn" })).rejects.toThrow(/geschlossen/);
    // …et le mois d'ARRIVÉE compte autant : déplacer une écriture de septembre
    // vers août écrirait dans un mois photographié.
    await expect(bueroRepository.bearbeiten({ id: auch.id, datum: `${MONAT}-20`,
      grund: "Verschieben", akteur: "Lohnbüro", rolle: "lohn" })).rejects.toThrow(/geschlossen/);
  });

  it("la trace porte l'AVANT, l'APRÈS et le motif ; la cloche part au Mitarbeiter", async () => {
    const e = await geprueft();
    await bueroRepository.bearbeiten({ id: e.id, stunden: 5,
      grund: "Zwei Stunden waren Baustelle", akteur: "Lohnbüro", rolle: "lohn" });
    const sp = (await verlaufListe()).find((x) => x.aktion === "buero_bearbeitet");
    expect(sp, "n°158 : aucun acte sans trace").toBeTruthy();
    expect(sp.akteur).toBe("Lohnbüro");
    expect(String(sp.vorher)).toContain("7.5");
    expect(String(sp.nachher)).toContain("5");
    expect(sp.grund).toBe("Zwei Stunden waren Baustelle");
    const g = globalThis.__glockenBuero7.find((n) => n.an === "ma:" + MA);
    expect(g, "c'est SA paie : il l'apprend").toBeTruthy();
    expect(g.text).toContain("7,5"); // lohn1 B8 : la cloche parle allemand (virgule, comme azk.js:73) ; la trace vorher/nachher (donnée) garde 7.5
  });
});

describe("loeschen — la corbeille, jamais le néant", () => {
  it("la ligne quitte la paie mais reste dans le magasin, avec son motif", async () => {
    const e = await geprueft();
    expect(await bueroRepository.loeschen(e.id, "Lohnbüro", "Doppelt erfasst", "lohn")).toBe(true);
    expect((await bueroRepository.liste()).length, "la paie ne la voit plus").toBe(0);
    const roh = await sGet(BUERO_KEY, []);
    expect(roh.length, "rien n'est détruit").toBe(1);
    expect(roh[0].geloescht).toBe(true);
    expect(roh[0].deletedAt).toBeTruthy();
    expect(roh[0].loeschGrund).toBe("Doppelt erfasst");
    const korb = await bueroRepository.papierkorb();
    expect(korb.map((x) => x.id)).toEqual([e.id]);
  });

  it("les heures jetées cessent de compter pour la paie du bureau", async () => {
    const e = await geprueft();
    await bueroRepository.loeschen(e.id, "Lohnbüro", "Doppelt erfasst", "lohn");
    expect(bueroLohnMonat(await bueroRepository.liste(), SD, MONAT, {})[MA]).toBeUndefined();
  });

  it("wiederherstellen la ramène AVEC son haken — on ne revalide pas ce qui l'était", async () => {
    const e = await geprueft();
    await bueroRepository.loeschen(e.id, "Lohnbüro", "Irrtum", "lohn");
    const zurueck = await bueroRepository.wiederherstellen(e.id, "Lohnbüro", "lohn");
    expect(zurueck.geloescht).toBe(false);
    expect(zurueck.geprueft, "la validation d'origine survit au passage en corbeille").toBeTruthy();
    expect(bueroLohnMonat(await bueroRepository.liste(), SD, MONAT, {})[MA].stunden).toBe(7.5);
  });

  it("un rôle sans droit ne jette rien et ne repêche rien", async () => {
    const e = await geprueft();
    await expect(bueroRepository.loeschen(e.id, "Sakra", "weg", "sakra")).rejects.toThrow();
    expect((await bueroRepository.liste()).length).toBe(1);
    await bueroRepository.loeschen(e.id, "Lohnbüro", "Irrtum", "lohn");
    await expect(bueroRepository.wiederherstellen(e.id, "Sakra", "sakra")).rejects.toThrow();
    expect((await bueroRepository.liste()).length).toBe(0);
  });

  it("le mois clos refuse la corbeille ET le repêchage", async () => {
    const e = await geprueft();
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    await expect(bueroRepository.loeschen(e.id, "Lohnbüro", "weg", "lohn")).rejects.toThrow(/geschlossen/);
    // On rouvre, on jette, on referme : le repêchage bute au même mur.
    await bueroRepository.monatOeffnen(MONAT, "Korrektur", "Lohnbüro", "lohn");
    await bueroRepository.loeschen(e.id, "Lohnbüro", "Irrtum", "lohn");
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    await expect(bueroRepository.wiederherstellen(e.id, "Lohnbüro", "lohn")).rejects.toThrow(/geschlossen/);
    expect(Object.keys(await sGet(BUERO_ABSCHLUSS_KEY, {}))).toContain(MONAT);
  });

  it("la trace nomme le passage en corbeille et le retour", async () => {
    const e = await geprueft();
    await bueroRepository.loeschen(e.id, "Lohnbüro", "Doppelt erfasst", "lohn");
    await bueroRepository.wiederherstellen(e.id, "Lohnbüro", "lohn");
    const sp = await verlaufListe();
    const weg = sp.find((x) => x.aktion === "buero_geloescht");
    expect(weg.nachher).toBe("geloescht");
    expect(weg.grund).toBe("Doppelt erfasst");
    const zurueck = sp.find((x) => x.aktion === "buero_wiederhergestellt");
    expect(zurueck.vorher).toBe("geloescht");
    expect(zurueck.nachher).toBe("geprueft");
  });

  it("l'appel HISTORIQUE — sans rôle — continue de passer : aucun écran n'est cassé", async () => {
    const e = await geprueft();
    // 23.09.2026 (Gate Sweep ⑤) : le motif est devenu obligatoire à la porte
    // (l'écran le demandait déjà) ; ce banc juge l'appel SANS RÔLE.
    expect(await bueroRepository.loeschen(e.id, "Lohnbüro", "Doppelt erfasst")).toBe(true);
    expect((await bueroRepository.liste()).length).toBe(0);
    expect(await bueroRepository.loeschen(e.id, "Lohnbüro", "Doppelt erfasst"),
      "deux fois ne jette pas deux fois").toBe(false);
  });
});
