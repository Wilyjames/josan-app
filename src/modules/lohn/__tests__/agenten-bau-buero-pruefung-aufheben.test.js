// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION · UNE VALIDATION D'HEURES SE REPREND.
//
//  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, ligne 86) :
//  « Écriture Büro validée (geprueft) — lohn/buero.js:158 — heures qui font
//    foi — écran : BueroTab.jsx:466-473 chip verte, PLUS AUCUN BOUTON —
//    Lohnbüro — IRRÉVERSIBLE — porte à écrire : pruefungAufheben(id, grund,
//    akteur). »
//
//  L'en-tête de `BueroTab.jsx` le dit lui-même : « seules les heures VALIDÉES
//  font foi ». Un clic sur la mauvaise ligne devenait donc la vérité de la
//  paie du bureau, et le seul recours était de SUPPRIMER l'écriture et de la
//  ressaisir — l'auteur d'origine et sa note partaient avec.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { bueroRepository, BUERO_QK, BUERO_KEY } from "../buero.js";
import BueroTab from "../components/BueroTab.jsx";

globalThis.__glockenBuero = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenBuero.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const MONAT = "2026-08";
const DATUM = "2026-08-22";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenBuero.length = 0;
  setActiveLang("de");
  queryClient.clear();
});

async function gepruefeteZeile() {
  const e = await bueroRepository.eintragen({ maId: "ma-sabine", datum: DATUM,
    stunden: 7.5, notiz: "Büro Speyer", akteur: "Irina" });
  return bueroRepository.pruefen(e.id, "Irina");
}

describe("la porte — pruefungAufheben", () => {
  it("le haken tombe, les HEURES ne bougent pas d'un centième", async () => {
    const g = await gepruefeteZeile();
    expect(g.geprueft.von).toBe("Irina");
    const z = await bueroRepository.pruefungAufheben(g.id, "7,50 h statt 5,00 h validiert", "Irina", "lohn");
    expect(z.geprueft, "la validation est reprise").toBeNull();
    expect(z.stunden, "c'est la VALIDATION qui se reprend, pas les heures").toBe(7.5);
    expect(z.akteur, "l'auteur de la saisie reste").toBe("Irina");
    expect(z.notiz, "sa note reste").toBe("Büro Speyer");
  });

  it("rien n'est effacé : la reprise NOMME qui, quand, pourquoi — et qui avait validé", async () => {
    const g = await gepruefeteZeile();
    const z = await bueroRepository.pruefungAufheben(g.id, "Falsche Zeile", "Wilfrid", "master");
    expect(z.gepruefetZurueck.von).toBe("Wilfrid");
    expect(z.gepruefetZurueck.grund).toBe("Falsche Zeile");
    expect(z.gepruefetZurueck.warVon, "qui avait validé reste au dossier").toBe("Irina");
    expect(z.gepruefetZurueck.ts).toBeTruthy();
  });

  it("SANS MOTIF, la porte refuse", async () => {
    const g = await gepruefeteZeile();
    await expect(bueroRepository.pruefungAufheben(g.id, "  ", "Irina", "lohn")).rejects.toThrow(/Grund/);
    const l = await bueroRepository.liste();
    expect(l[0].geprueft, "un refus n'écrit rien").toBeTruthy();
  });

  it("un rôle SANS droit sur le domaine « buero » est refusé", async () => {
    const g = await gepruefeteZeile();
    // 24.10.2026, RE-VISEE T11 (ordre de Wilfrid : « il doit avoir acces a TOUT
    // dans le lohn et ECRIRE ») : `teamleiter` QUITTE cette liste de temoins —
    // il ecrit desormais les cinq domaines de la paie (roles.js l.1142, 1250,
    // 1436-1438). Les autres temoins ne bougent pas, et la clause garde son
    // sens. Clause re-visee 1:1.
    for (const drole of ["einsatzleiter", "verwaltung", "lnb", "mitarbeiter"]) {
      await expect(bueroRepository.pruefungAufheben(g.id, "Grund", "Wer", drole),
        `« ${drole} » ne reprend pas une validation d'heures`).rejects.toThrow();
    }
    const l = await bueroRepository.liste();
    expect(l[0].geprueft).toBeTruthy();
  });

  it("un appelant SANS profil est refusé — la garde est obligatoire", async () => {
    const g = await gepruefeteZeile();
    await expect(bueroRepository.pruefungAufheben(g.id, "Skript", "Skript")).rejects.toThrow(/Rolle/);
  });

  it("MOIS BÜRO CLOS : la porte refuse, comme les cinq écritures voisines", async () => {
    const g = await gepruefeteZeile();
    await bueroRepository.monatSchliessen(MONAT, "Irina", "lohn");
    await expect(bueroRepository.pruefungAufheben(g.id, "Korrektur", "Irina", "lohn"))
      .rejects.toThrow(/geschlossen/);

    // La sortie existe et fonctionne : on rouvre le mois du bureau, ça passe.
    await bueroRepository.monatOeffnen(MONAT, "Korrektur einer Validierung", "Irina", "lohn");
    const z = await bueroRepository.pruefungAufheben(g.id, "Korrektur", "Irina", "lohn");
    expect(z.geprueft).toBeNull();
  });

  it("une écriture NON validée ne se reprend pas — il n'y a rien à reprendre", async () => {
    const e = await bueroRepository.eintragen({ maId: "ma-sabine", datum: DATUM,
      stunden: 3, akteur: "Irina" });
    await expect(bueroRepository.pruefungAufheben(e.id, "Grund", "Irina", "lohn")).rejects.toThrow();
  });

  it("la ligne de Verlauf porte akteur, avant, après ET le motif (n°158)", async () => {
    const g = await gepruefeteZeile();
    await bueroRepository.pruefungAufheben(g.id, "Doppelt validiert", "Irina", "lohn");
    const zeile = (await verlaufListe()).find((e) => e.aktion === "buero_pruefung_aufgehoben");
    expect(zeile, "la décision sort du module").toBeTruthy();
    expect(zeile.akteur).toBe("Irina");
    expect(zeile.vorher).toBe("geprueft");
    expect(zeile.nachher).toBe("offen");
    expect(zeile.grund).toBe("Doppelt validiert");
  });

  it("la cloche part au Mitarbeiter dont les heures cessent de faire foi", async () => {
    const g = await gepruefeteZeile();
    await bueroRepository.pruefungAufheben(g.id, "Doppelt validiert", "Irina", "lohn");
    const b = globalThis.__glockenBuero.filter((n) => n.typ === "buero_pruefung");
    expect(b.length, "c'est sa paie : il l'apprend").toBe(1);
    expect(b[0].an, "adressée à la personne, pas à un service").toBe("ma:ma-sabine");
    expect(b[0].id, "`id` déterministe — la cloche ne sonne pas deux fois")
      .toBe(`buero-pruefung-aufgehoben:${g.id}`);
    expect(b[0].text).toContain("Doppelt validiert");
  });
});

// ============================================================
//  L'ÉCRAN — le bouton, pour qui le porte.
// ============================================================
const SD = { mitarbeiter: [{ id: "ma-sabine", name: "Sabine Krüger", buero: true }] };

// L'écran s'ouvre sur le mois COURANT (`monthKey(new Date())`) : la ligne du
// banc de rendu porte donc la date d'aujourd'hui, sinon la table est vide et
// le banc mesurerait un écran sans lignes au lieu d'un bouton absent.
const heute = new Date();
const HEUTE_MONAT = `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, "0")}`;
const HEUTE_TAG = `${HEUTE_MONAT}-${String(heute.getDate()).padStart(2, "0")}`;

const rendre = (drole, eintraege, abschluesse = {}) => {
  MEM[BUERO_KEY] = eintraege;
  queryClient.setQueryData(BUERO_QK, { liste: eintraege, bkonfig: {}, abschluesse });
  queryClient.setQueryData(["abschluss", HEUTE_MONAT], null);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(BueroTab, { einsaetze: [], sd: SD, konfig: {}, ist: {}, statusMap: {},
      toast: null, suche: "", drole })));
};

const ZEILE_GEPRUEFT = {
  id: "b-schirm", maId: "ma-sabine", datum: HEUTE_TAG, von: "", bis: "", stunden: 7.5,
  notiz: "Büro Speyer", akteur: "Irina", ts: `${HEUTE_TAG}T16:00:00.000Z`,
  geprueft: { von: "Irina", ts: `${HEUTE_TAG}T18:00:00.000Z` },
};

describe("l'écran de la reprise d'une validation", () => {
  for (const drole of ["master", "chefin", "lohn"]) {
    it(`« ${drole} » voit « ↩ Entscheidung zurücknehmen » à côté du haken vert`, () => {
      const html = rendre(drole, [ZEILE_GEPRUEFT]);
      expect(html, "la ligne validée est rendue").toContain("Sabine Krüger");
      expect(html, "le haken reste").toContain("✓ Irina");
      expect(html).toContain("Entscheidung zurücknehmen");
    });
  }

  // 24.10.2026, RE-VISEE T11 (ordre de Wilfrid : « il doit avoir acces a TOUT
  // dans le lohn et ECRIRE ») : `teamleiter` QUITTE cette liste de temoins —
  // il ecrit desormais les cinq domaines de la paie (roles.js l.1142, 1250,
  // 1436-1438). Les autres temoins ne bougent pas, et la clause garde son
  // sens. Clause re-visee 1:1.
  for (const drole of ["einsatzleiter", "verwaltung", "statistiker"]) {
    it(`« ${drole} » SUIT les heures et ne reprend aucune validation`, () => {
      const html = rendre(drole, [ZEILE_GEPRUEFT]);
      expect(html, "il lit toujours la ligne").toContain("Sabine Krüger");
      expect(html, "un rôle sans droit ne voit pas la porte").not.toContain("zurücknehmen");
    });
  }
});
