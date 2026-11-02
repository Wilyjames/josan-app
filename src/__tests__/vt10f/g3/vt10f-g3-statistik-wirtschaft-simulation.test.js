// ============================================================
//  VT10F · G3 · STATISTIK ③ — SIMULATION LOCALE, WIRTSCHAFTS-REGELN, ET LA
//  FRONTIÈRE AVEC LE LOHN/NACHWEIS
//
//  Contrat (docs/AUTOPILOT/VT10F/CONTRAT.md) :
//   · Simulation locale — §L de wirtschaft.js : « que se passe-t-il si… »,
//     ne touche JAMAIS le réel ;
//   · Wirtschafts-Regeln modifiées puis retour au standard —
//     `kostenmodellSetzen` / `kostenmodellZuruecksetzen`, la seule porte de
//     réglage du repository Statistik ;
//   · la Statistik ne modifie JAMAIS Lohn/Nachweis à rebours ; elle ne
//     reçoit que des Lohnkosten agrégés PAR Baustelle, sans noms/taux.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { vi } from "vitest";
import { sGet } from "../../../lib/storage.js";
import { simulation, baustellenStatus } from "../../../modules/statistik/wirtschaft.js";
import { kostenmodell, wirkungFuer, baustellenBasis } from "../../../modules/statistik/logic.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { weltBauen, alsAkteur, AKTEURE, DATENSATZ } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const E2 = (x) => Math.round((+x || 0) * 100) / 100;

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  await weltBauen();
});
afterAll(() => vi.useRealTimers());

// ============================================================
//  ① LA SIMULATION — PURE, ELLE NE TOUCHE JAMAIS LE RÉEL
// ============================================================
describe("§L · la Simulation locale répond « et si… » sans écrire un centime réel", () => {
  it("B03 (rouge, −1.000) : une mesure chiffrée en Simulation change le résultat SIMULÉ, jamais le réel", async () => {
    // Le point de départ : la ligne réelle de B03, telle que l'écran la lit.
    const erloes = 9000, kosten = 10000; // même arithmétique que l'oracle §8 (B03 : 9.000 − 10.000 = −1.000).
    const avantSimulation = await statistikRepository.uebersicht();

    const sim = simulation({
      erloes, kosten,
      massnahmen: [{ label: "VT10F G3 — Fremdleistung renégociée", kostenDelta: -1500 }],
    });
    expect(sim.vorher.ergebnis, "l'état AVANT la mesure, recalculé pour comparaison").toBe(-1000);
    expect(sim.nachher.ergebnis, "10.000 − 1.500 coûts, 9.000 d'Erlös inchangé").toBe(500);
    expect(sim.nachher.ergebnis).toBe(E2(erloes - (kosten - 1500)));
    expect(sim.schritte).toHaveLength(1);
    expect(sim.schritte[0].ergebnis).toBe(500);

    // Le réel n'a PAS bougé : ni le sidecar Statistik, ni le Verlauf.
    const apresSimulation = await statistikRepository.uebersicht();
    expect(apresSimulation).toEqual(avantSimulation);
    const v = await verlaufListe("statistik");
    expect((v || []).some((e) => /simulation/i.test(String(e.aktion || ""))),
      "aucune ligne de journal pour une simulation — elle n'écrit rien").toBe(false);
  });

  it("le statut dérivé de la marge simulée suit les mêmes seuils que le vrai tableau", () => {
    const rouge = simulation({ erloes: 100000, kosten: 96800, massnahmen: [] }); // marge 3,2 %
    expect(rouge.nachher.status).toBe("rot");
    const s = baustellenStatus({ marge: rouge.nachher.marge });
    expect(s.stufe).toBe("rot");
  });
});

// ============================================================
//  ② WIRTSCHAFTS-REGELN (KOSTENMODELL) — MODIFIÉES PUIS RETOUR AU STANDARD
// ============================================================
describe("le Kostenmodell — réglé par catégorie, puis remis au standard, au mot près", () => {
  it("kraftstoff : direkt (standard) → pauschal_tage → retour exact, avec deux lignes de Verlauf", async () => {
    const S0 = await statistikRepository.uebersicht();
    const standardAvant = S0.einstellungen.kostenmodell.kraftstoff || null; // absent = standard de la maison.
    expect(wirkungFuer({ kategorie: "kraftstoff" }, kostenmodell(S0.einstellungen)))
      .not.toBe("__jamais__"); // sonde vivante : la fonction répond bien sur ce monde.

    const reg = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.kostenmodellSetzen({
      kategorie: "kraftstoff", wirkung: "pauschal_tage",
      akteur: AKTEURE.statistiker.name, drole: "statistiker", monat: null,
    }));
    expect(reg.kostenmodell.kraftstoff).toBe("pauschal_tage");
    // Une position qui NOMME sa Baustelle continue de partir en direct — le
    // réglage change ce que l'app PROPOSE, jamais les positions déjà écrites
    // avec leur propre Baustelle (règle de la maison, logic.js#wirkungFuer).
    const S1 = await statistikRepository.uebersicht();
    expect(wirkungFuer({ kategorie: "kraftstoff", baustelle: "Une Baustelle nommée" },
      kostenmodell(S1.einstellungen))).toBe("direkt");
    expect(wirkungFuer({ kategorie: "kraftstoff", baustelle: null },
      kostenmodell(S1.einstellungen)), "sans Baustelle propre, la catégorie réglée décide").toBe("pauschal_tage");

    const retour = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.kostenmodellZuruecksetzen({
      kategorie: "kraftstoff", akteur: AKTEURE.statistiker.name, drole: "statistiker", monat: null, grund: "Zurück zum Standard" }));
    expect(retour.kostenmodell.kraftstoff, "retour au standard = absence de réglage").toBeUndefined();
    const S2 = await statistikRepository.uebersicht();
    expect(S2.einstellungen.kostenmodell.kraftstoff ?? null, "retour exact au standard d'avant")
      .toBe(standardAvant);

    const v = await verlaufListe("statistik");
    const pose = (v || []).find((e) => e.aktion === "kostenmodell_gesetzt" && e.ref === "kraftstoff");
    const remis = (v || []).find((e) => e.aktion === "kostenmodell_zurueckgesetzt" && e.ref === "kraftstoff");
    expect(pose.nachher).toBe("pauschal_tage");
    expect(remis.vorher).toBe("pauschal_tage");
    expect(remis.nachher).toBeNull();
  });

  it("Kategorie inconnue de Wirkung, ou Kategorie absente : refusés, aucune écriture", async () => {
    await expect(alsAkteur(AKTEURE.statistiker, () => statistikRepository.kostenmodellSetzen({
      kategorie: "material", wirkung: "vole_au_vent",
      akteur: AKTEURE.statistiker.name, drole: "statistiker", monat: null,
    }))).rejects.toThrow(/Wirkung/i);
    await expect(alsAkteur(AKTEURE.statistiker, () => statistikRepository.kostenmodellSetzen({
      kategorie: "", wirkung: "direkt",
      akteur: AKTEURE.statistiker.name, drole: "statistiker", monat: null,
    }))).rejects.toThrow(/Kategorie/i);
  });
});

// ============================================================
//  ③ LA FRONTIÈRE — la Statistik ne modifie JAMAIS Lohn/Nachweis à rebours,
//     et elle ne reçoit que des Lohnkosten agrégés, sans noms ni taux
// ============================================================
describe("la frontière Statistik ↔ Lohn/Nachweis — une porte à sens unique", () => {
  it("un geste Statistik (Kostenmodell, Eigene Kosten, Zuordnung) laisse state:lohn* et state:nachweis EXACTEMENT intacts", async () => {
    const avantLohnkonfig = await sGet("state:lohnkonfig", null);
    const avantIst = await sGet("state:ist", null);
    const avantAntraege = await sGet("state:antraege", null);
    const avantNachweis = await sGet("state:nachweis", null);

    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.kostenmodellSetzen({
      kategorie: "unterkunft", wirkung: "pauschal_umsatz",
      akteur: AKTEURE.statistiker.name, drole: "statistiker", monat: null,
    }));
    const pos = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: "frei", kategorieFrei: "VT10F G3", bezeichnung: "VT10F G3 — frontière",
      betrag: 42, datum: "2026-10-01", akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }));
    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
      kostenId: pos.id, status: "bestaetigt", akteur: AKTEURE.statistiker.name, drole: "statistiker",
    }));

    expect(await sGet("state:lohnkonfig", null)).toEqual(avantLohnkonfig);
    expect(await sGet("state:ist", null)).toEqual(avantIst);
    expect(await sGet("state:antraege", null)).toEqual(avantAntraege);
    expect(await sGet("state:nachweis", null)).toEqual(avantNachweis);

    // Nettoyage.
    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.kostenmodellZuruecksetzen({
      kategorie: "unterkunft", akteur: AKTEURE.statistiker.name, drole: "statistiker", monat: null, grund: "Zurück zum Standard" }));
    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenLoeschen(
      pos.id, AKTEURE.statistiker.name, { drole: "statistiker", grund: "VT10F G3 — fin du test" }));
  });

  it("le Statistiker ne voit NI nom NI taux individuel — seulement la masse par Baustelle", async () => {
    await kalenderSpielen(DATENSATZ.periode.bis);
    const { planungRepository } = await import("../../../data/repositories/planung.js");
    const { buildGeld, normFin } = await import("../../../lib/geld.js");
    const { stammdatenLesenNorm } = await import("../welt/welt.js");

    const idx = await planungRepository.listWeeks();
    const weeks = [];
    for (const tag of idx || []) weeks.push(await planungRepository.readWeek(tag));
    const sd = await stammdatenLesenNorm();
    const fin = normFin(await sGet("state:finanzen", null));
    const geld = buildGeld({ weeks, stammdaten: sd }, fin, { ist: await sGet("state:ist", {}), fuelwk: {} });

    const bs = baustellenBasis({ einsaetze: geld.all, lohnBy: geld.lohnBy, fuelBy: {},
      erloes: geld.erloes, lohnTeile: geld.lohnTeileBy, periode: "jahr", ankerIso: new Date(2026, 9, 15) });
    const namen = (DATENSATZ.mitarbeiter || []).map((m) => m.name);
    const nummern = (DATENSATZ.mitarbeiter || []).map((m) => m.personalnr).filter(Boolean);
    const ids = (DATENSATZ.mitarbeiter || []).map((m) => m.id);
    for (const r of bs.values()) {
      const roh = JSON.stringify({ ...r, _tage: [...(r._tage || [])], _lohnLinien: [...(r._lohnLinien || [])] });
      for (const n of [...namen, ...nummern, ...ids])
        expect(roh, `${r.baustelle} porte « ${n} »`).not.toContain(n);
      for (const verboten of ["satz", "stundensatz", "mitarbeiter", "personalnr", "name"])
        expect(Object.keys(r), `${r.baustelle}.${verboten}`).not.toContain(verboten);
      expect(typeof r.lohnCt, "le Lohn est UN nombre par chantier").toBe("number");
    }
  }, 60000);
});
