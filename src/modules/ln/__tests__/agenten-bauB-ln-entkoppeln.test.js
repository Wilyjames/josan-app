// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION · S77 : LA BAUSTELLE A DISPARU,
//  LE NACHWEIS RESTE JUSTE.
//
//  CE QUI ÉTAIT MESURÉ (liste B, « Dignité ») : « LN — porte `entkoppeln`
//  (S77) : dé-cocher un LN accepté dont le chantier disparaît (personne n'est
//  en faute, différent d'akzeptanzZuruecknehmen). »
//
//  Les deux portes de retour existantes ACCUSENT quelqu'un : `ablehnen` somme
//  le Sakra de corriger (et nourrit l'escalade), `akzeptanzZuruecknehmen`
//  remet le document « à prüfen » et le lui dit. Quand c'est le CHANTIER qui
//  s'en va — client qui annule, semaine replanifiée — le document est bon et
//  le Prüfer avait raison : il ne doit ni redevenir suspect, ni compter comme
//  un rejet. Ce banc joue la porte sur le magasin en mémoire, puis rend l'écran.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { LN_KEY } from "../repository.js";
import { mapStatus } from "../logic.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import {
  lnManagementRepository, lnEntscheider, LN_ENTSCHEIDER_STANDARD,
} from "../managementRepository.js";
import LnManagementView from "../components/LnManagementView.jsx";

// Le magasin DEMO des notifications rend une graine et n'enregistre pas les
// émissions : on capture l'émission pour LIRE la cloche.
globalThis.__glockenEntk = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenEntk.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const KEY = "2026-08-24|0|3";
const MONAT = "2026-08";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenEntk.length = 0;
  setActiveLang("de");
  queryClient.clear();
});

/** Un LN déposé par le Sakra, puis ACCEPTÉ par le LN-Management. */
async function akzeptiert() {
  const rec = { st: "hochgeladen", quelle: "sakra", wer: "Piotr Zielinski",
    fileId: "f-1", fname: "LN-KW35.pdf" };
  const r = await lnManagementRepository.akzeptieren({ key: KEY, rec,
    akteur: "Tobias", baustelle: "BS-KETTE-NORD", wer: "Piotr Zielinski" });
  expect(r.rec.st).toBe("geprueft");
  return r.rec;
}

describe("la porte — entkoppeln", () => {
  it("le LN se découple : le fichier reste, la pièce attend une nouvelle affectation", async () => {
    const rec = await akzeptiert();
    const r = await lnManagementRepository.entkoppeln({
      key: KEY, rec, grund: "Baustelle vom Kunden abgesagt", akteur: "Tobias", rolle: "lnb",
      monat: MONAT, baustelle: "BS-KETTE-NORD", wer: "Piotr Zielinski" });
    expect(r.rec.st).toBe("hochgeladen");
    expect(mapStatus(r.rec), "l'écran le reverra dans « eingereicht »").toBe("eingereicht");
    expect(r.rec.fileId, "le document n'est pas détruit").toBe("f-1");
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY].st).toBe("hochgeladen");
  });

  it("PERSONNE N'EST EN FAUTE : le compteur de rejets ne bouge pas", async () => {
    const rec = await akzeptiert();
    const r = await lnManagementRepository.entkoppeln({
      key: KEY, rec, grund: "Baustelle entfallen", akteur: "Tobias", rolle: "lnb" });
    expect(r.rec.anzahlAblehnungen, "découpler n'est pas refuser").toBeUndefined();
    expect(r.rec.motiv, "aucun motif de rejet n'est posé").toBeUndefined();
  });

  it("rien n'est effacé : le découplage NOMME qui, quand, pourquoi — et qui avait accepté", async () => {
    const rec = await akzeptiert();
    const r = await lnManagementRepository.entkoppeln({
      key: KEY, rec, grund: "Woche neu geplant", akteur: "le propriétaire", rolle: "master",
      baustelle: "BS-KETTE-NORD" });
    expect(r.rec.entkoppelt.von).toBe("le propriétaire");
    expect(r.rec.entkoppelt.grund).toBe("Woche neu geplant");
    expect(r.rec.entkoppelt.warPruefer, "qui avait accepté reste au dossier").toBe("Tobias");
    expect(r.rec.entkoppelt.warBaustelle).toBe("BS-KETTE-NORD");
    expect(r.rec.entkoppelt.ts).toBeTruthy();
  });

  it("SANS MOTIF, la porte refuse", async () => {
    const rec = await akzeptiert();
    await expect(lnManagementRepository.entkoppeln({
      key: KEY, rec, grund: "   ", akteur: "Tobias", rolle: "lnb" })).rejects.toThrow(/Grund/);
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY].st, "un refus n'écrit rien").toBe("geprueft");
  });

  it("un rôle SANS droit sur le domaine « ln » est refusé, et le refus NOMME la liste", async () => {
    const rec = await akzeptiert();
    for (const rolle of ["einsatzleiter", "teamleiter", "lohn", "verwaltung", "mitarbeiter"]) {
      await expect(lnManagementRepository.entkoppeln({
        key: KEY, rec, grund: "Weil", akteur: "Wer", rolle }),
      `« ${rolle} » ne découple pas un LN accepté`).rejects.toThrow(/Nur/);
    }
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY].st).toBe("geprueft");
  });

  it("un appelant SANS profil est refusé — la garde est obligatoire", async () => {
    const rec = await akzeptiert();
    await expect(lnManagementRepository.entkoppeln({
      key: KEY, rec, grund: "Skript", akteur: "Skript" })).rejects.toThrow(/Rolle/);
  });

  // 28.10.2026 · R3.5.1 L-B1 — ZUSICHERUNG ANGEPASST, Inhaber-Entscheid
  // 28.10 14:5xZ : Rücknahmen erlaubt, ohne Lohnwirkung (Wortlaut PR #20,
  // 6472256730, point 3). La reprise passe dans le mois clos, NOTE le mois
  // (« nach Abschluss ») et la clôture reste intacte. Avant : `.rejects.
  // toThrow(/geschlossen/)` puis la même reprise après réouverture.
  it("MOIS CLOS : la porte passe et NOMME le mois — le schnappschuss du Lohn ne bouge pas", async () => {
    const rec = await akzeptiert();
    await abschlussRepository.schliessen({
      monat: MONAT, akteur: "le propriétaire", rolle: "master", erzwungen: true,
      schnappschuss: { lohn: { mitarbeiter: 1, netMin: 0, brutto: null, auszahlung: null } },
    });
    const foto = JSON.stringify(await abschlussRepository.fuerMonat(MONAT));
    const r = await lnManagementRepository.entkoppeln({
      key: KEY, rec, grund: "Baustelle entfallen", akteur: "Tobias", rolle: "lnb", monat: MONAT });
    expect(r.rec.st).toBe("hochgeladen");
    expect(r.lohnMonatZu).toBe(MONAT);
    expect(JSON.stringify(await abschlussRepository.fuerMonat(MONAT))).toBe(foto);
  });

  it("un LN NON accepté ne se découple pas — il n'y a rien à décrocher", async () => {
    await expect(lnManagementRepository.entkoppeln({
      key: KEY, rec: { st: "hochgeladen" }, grund: "Grund", akteur: "Tobias", rolle: "lnb" }))
      .rejects.toThrow(/nicht akzeptiert/);
  });

  it("la ligne de Verlauf porte akteur, avant, après ET le motif (n°158)", async () => {
    const rec = await akzeptiert();
    await lnManagementRepository.entkoppeln({
      key: KEY, rec, grund: "Kunde hat die Baustelle abgesagt", akteur: "Tobias", rolle: "lnb",
      baustelle: "BS-KETTE-NORD", wer: "Piotr Zielinski" });
    const zeile = (await verlaufListe()).find((e) => e.aktion === "ln_entkoppelt");
    expect(zeile, "la décision sort du module").toBeTruthy();
    expect(zeile.akteur).toBe("Tobias");
    expect(zeile.vorher).toBe("akzeptiert");
    expect(zeile.nachher).toBe("entkoppelt");
    expect(zeile.grund).toBe("Kunde hat die Baustelle abgesagt");
  });

  it("la cloche part au Sakra QUAND ON LE CONNAÎT, et elle ne l'accuse pas", async () => {
    const rec = await akzeptiert();
    await lnManagementRepository.entkoppeln({
      key: KEY, rec, grund: "Kunde hat abgesagt", akteur: "Tobias", rolle: "lnb",
      baustelle: "BS-KETTE-NORD", wer: "Piotr Zielinski", maId: "ma-piotr" });
    const g = globalThis.__glockenEntk.filter((n) => n.typ === "ln_entkoppelt");
    expect(g.length, "un découplage sonne une cloche").toBe(1);
    expect(g[0].an).toBe("ma:ma-piotr");
    expect(g[0].id, "`id` déterministe — deux découplages ne sonnent pas deux fois")
      .toBe(`ln-entkoppelt:${KEY}`);
    expect(g[0].prioritaet, "ce n'est pas une sommation").toBe("normal");
    expect(g[0].text).toContain("Kunde hat abgesagt");
  });

  it("SANS maId, la porte fait tout le reste — elle ne sonne simplement personne", async () => {
    const rec = await akzeptiert();
    const r = await lnManagementRepository.entkoppeln({
      key: KEY, rec, grund: "Baustelle entfallen", akteur: "Tobias", rolle: "lnb" });
    expect(r.rec.st).toBe("hochgeladen");
    expect(globalThis.__glockenEntk.filter((n) => n.typ === "ln_entkoppelt")).toHaveLength(0);
  });
});

// ============================================================
//  LA LISTE DES PROFILS VIENT DÉSORMAIS DE LA MATRICE (`schreibRollen("ln")`)
//  — même résultat qu'avant, une seule source.
// ============================================================
describe("le domaine « ln » de la matrice, et rien d'autre", () => {
  it("standard : master, chefin, lnb", () => {
    expect(LN_ENTSCHEIDER_STANDARD).toEqual(["master", "chefin", "lnb"]);
    expect(lnEntscheider(null)).toEqual(["master", "chefin", "lnb"]);
  });

  it("une surcharge remplace la liste — et l'Administrator n'en sort jamais", () => {
    expect(lnEntscheider({ ln: ["lnb", "teamleiter"] })).toEqual(["master", "lnb", "teamleiter"]);
    expect(lnEntscheider({ ln: ["teamleiter"] })).toEqual(["master", "teamleiter"]);
  });

  it("une surcharge vide ou illisible retombe sur la règle standard", () => {
    expect(lnEntscheider({ ln: [] })).toEqual(["master", "chefin", "lnb"]);
    expect(lnEntscheider({ ln: "lnb" })).toEqual(["master", "chefin", "lnb"]);
  });
});

// ============================================================
//  L'ÉCRAN — le bouton est là pour le rôle habilité, absent pour les autres.
// ============================================================
const TAG = "24.08-30.08";
const MONTAG = new Date("2026-08-24T00:00:00.000Z").toISOString();
const SAKRA = { id: "ma-piotr", name: "Piotr Zielinski" };

function woche() {
  const b = emptyBlock();
  b.addr = "Adresse Homburg";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Homburg";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4713" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? SAKRA.name : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

const AKZEPTIERT = { [`${TAG}|0|0`]: { st: "geprueft", quelle: "sakra", wer: SAKRA.name,
  fileId: "f-ln", fname: "LN-KW35.pdf", pruefer: "Tobias", pruefTs: "2026-08-29T09:00:00.000Z" } };

const rendre = (drole, lnState = AKZEPTIERT, schreibrechte = null) => {
  const w = woche();
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(LnManagementView, {
      data: { weeks: [w], stammdaten: { mitarbeiter: [SAKRA], ...(schreibrechte ? { schreibrechte } : {}) } },
      week: w, wi: 0, lnState, setLnState: () => {},
      updateWeek: () => {}, msgs: [], setMsgs: () => {},
      toast: () => {}, akteur: "LN-Management", drole,
      lnZiel: { key: `${TAG}|0|0`, t: 1 },
    })));
};

describe("l'écran du découplage", () => {
  for (const drole of LN_ENTSCHEIDER_STANDARD) {
    it(`« ${drole} » voit « ⛓ Baustelle entfallen — entkoppeln » sur un LN accepté`, () => {
      const html = rendre(drole);
      expect(html, "la carte du LN est bien rendue").toContain("Homburg");
      expect(html).toContain("entkoppeln");
    });
  }

  for (const drole of ["sakra", "lohn", "einsatzleiter", "material", "teamleiter"]) {
    it(`« ${drole} » LIT le LN accepté et n'a AUCUNE porte pour le découpler`, () => {
      const html = rendre(drole);
      expect(html, "il voit toujours la Baustelle").toContain("Homburg");
      expect(html, "un rôle sans droit ne voit pas la porte").not.toContain("entkoppeln");
    });
  }

  it("les DEUX gestes coexistent sur la carte — accuser et constater ne se confondent pas", () => {
    const html = rendre("lnb");
    expect(html).toContain("Entscheidung zurücknehmen");
    expect(html).toContain("entkoppeln");
  });

  it("la SURCHARGE de la matrice décide, pas une liste recopiée dans l'écran", () => {
    expect(rendre("teamleiter", AKZEPTIERT, { ln: ["lnb", "teamleiter"] })).toContain("entkoppeln");
    expect(rendre("master", AKZEPTIERT, { ln: ["teamleiter"] })).toContain("entkoppeln");
  });

  it("un LN NON accepté n'offre pas le découplage — rien n'est accroché", () => {
    const html = rendre("lnb", { [`${TAG}|0|0`]: { st: "hochgeladen", quelle: "sakra",
      wer: SAKRA.name, fileId: "f-ln", fname: "LN-KW35.pdf" } });
    expect(html, "le LN déposé est bien là").toContain("Homburg");
    expect(html).not.toContain("entkoppeln");
  });
});
