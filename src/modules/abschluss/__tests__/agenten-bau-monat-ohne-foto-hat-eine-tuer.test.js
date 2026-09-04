// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION · UN MOIS FERMÉ SANS PHOTO A UNE SORTIE.
//
//  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, ligne 326) :
//  « ⚠ Mois fermé sans photo → plus aucun bouton de réouverture —
//    MonatsAbschluss.jsx:167 `{geschlossen && ab.schnappschuss && (` englobe le
//    bouton :224-226, alors que abschluss/repository.js:128 autorise
//    schnappschuss: null (cas décrit :123-125) — rien ne se rend —
//    master/chefin/lohn — IRRÉVERSIBLE (latent) — remplacer :167 par
//    `{geschlossen && (` et ne conditionner que les chiffres. »
//  Rang 1 ter des priorités de l'audit, point 9.
//
//  La PORTE existait déjà (`oeffnen`, motif obligatoire, trace n°158) : ce
//  n'est pas elle qu'on construit, c'est le chemin qui y mène.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abschlussRepository } from "../repository.js";
import MonatsAbschluss from "../components/MonatsAbschluss.jsx";

const MONAT = "2026-08";
const LOHN_RES = { summe: { netMin: 0, brutto: 0, auszahlung: 0 }, zeilen: [] };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
});

const rendre = (drole, ab) => {
  queryClient.setQueryData(["abschluss", MONAT], ab);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(MonatsAbschluss, {
      monat: MONAT, monatLabel: "August 2026", pruefung: null,
      lohnRes: LOHN_RES, drole, toast: null, goto: null,
    })));
};

const ZU_OHNE_FOTO = {
  monat: MONAT, status: "geschlossen", schnappschuss: null, erzwungen: false,
  notiz: null, geschlossenVon: "Lohnbuchhaltung", geschlossenAm: "2026-09-01T06:00:00.000Z",
  verlauf: [{ id: "v1", aktion: "geschlossen", akteur: "Lohnbuchhaltung", ts: "2026-09-01T06:00:00.000Z" }],
};

const ZU_MIT_FOTO = {
  ...ZU_OHNE_FOTO,
  schnappschuss: { lohn: { mitarbeiter: 7, netMin: 6520, brutto: 12480.5, auszahlung: 11840.2 },
    offenBeimSchliessen: 0 },
};

describe("le mois clos SANS photo — la porte de sortie existe encore", () => {
  for (const drole of ["master", "chefin", "lohn"]) {
    it(`« ${drole} » voit « Monat wieder öffnen » même sans photo`, () => {
      const html = rendre(drole, ZU_OHNE_FOTO);
      expect(html, "le mois clos se rend").toContain("MONATSABSCHLUSS");
      expect(html, "avant le 04.09 : rien ne se rendait du tout").toContain("Monat wieder öffnen");
    });
  }

  it("qui a fermé reste nommé, même sans photo", () => {
    const html = rendre("lohn", ZU_OHNE_FOTO);
    expect(html).toContain("Lohnbuchhaltung");
  });

  for (const drole of ["einsatzleiter", "teamleiter", "verwaltung", "statistiker", "kraftstoff"]) {
    it(`« ${drole} » voit le mois clos et n'a AUCUNE porte de réouverture`, () => {
      const html = rendre(drole, ZU_OHNE_FOTO);
      expect(html).toContain("MONATSABSCHLUSS");
      expect(html, "rouvrir un mois de paie n'est pas son droit").not.toContain("wieder öffnen");
    });
  }

  it("sans photo, aucun CHIFFRE n'est inventé — ni brut, ni versé, ni écart", () => {
    const html = rendre("lohn", ZU_OHNE_FOTO);
    expect(html, "un « 0,00 € » serait un mensonge").not.toContain("Netto-Stunden");
    expect(html).not.toContain("Brutto");
    expect(html).not.toContain("Auszahlung");
  });
});

describe("le mois clos AVEC photo — rien ne change", () => {
  it("les chiffres de la photo restent rendus, et la porte aussi", () => {
    const html = rendre("lohn", ZU_MIT_FOTO);
    expect(html).toContain("Netto-Stunden");
    expect(html).toContain("Brutto");
    expect(html).toContain("Monat wieder öffnen");
  });

  it("un mois OUVERT ne montre pas la porte de réouverture", () => {
    const html = rendre("lohn", { monat: MONAT, status: "offen", verlauf: [] });
    expect(html).not.toContain("wieder öffnen");
  });
});

describe("la porte au bout du chemin — le dépôt tenait déjà parole", () => {
  it("un mois fermé SANS photo se rouvre : motif exigé, rôle jugé, trace n°158", async () => {
    // Le cas décrit par repository.js:116-127 : un appelant qui n'apporte pas
    // de photo n'écrase pas celle qu'on avait — ici, il n'y en a jamais eu.
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Irina", rolle: "lohn",
      schnappschuss: null, erzwungen: true });
    const rec = await abschlussRepository.fuerMonat(MONAT);
    expect(rec.status).toBe("geschlossen");
    expect(rec.schnappschuss, "le dépôt autorise bien une photo nulle").toBeNull();

    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "   ",
      akteur: "Irina", rolle: "lohn" }), "jamais en silence").rejects.toThrow(/Grund/);
    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur eines Abzugs",
      akteur: "Wer", rolle: "einsatzleiter" }), "jamais par n'importe qui").rejects.toThrow();

    const auf = await abschlussRepository.oeffnen({ monat: MONAT,
      grund: "Ohne Foto geschlossen — Korrektur eines Abzugs", akteur: "Irina", rolle: "lohn" });
    expect(auf.status).toBe("offen");
    const zeile = (await verlaufListe()).find((e) => e.aktion === "lohn_monat_wieder_geoeffnet");
    expect(zeile.grund).toBe("Ohne Foto geschlossen — Korrektur eines Abzugs");
    expect(zeile.vorher).toBe("geschlossen");
    expect(zeile.nachher).toBe("offen");
  });
});
