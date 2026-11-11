// ============================================================
//  11.11.2026 · M1.c-lohn1 — REVUE COMPLÈTE de lohn (moitié racine), groupe Büro.
//  Chaque `it` était ROUGE avant la correction (constat écrit en commentaire).
//  Données fictives.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({
  ...(await orig()),
  schalterAn: (d) => schalter.an[d] === true,
}));

import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { normSd } from "../../../lib/lohn.js";
import { aussendienstUmschalten } from "../../../lib/lnOptimierung.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { bueroRepository, bueroLohnMonat, bueroSchnappschuss, bueroMitFoto, bueroDatevZeilen, BUERO_FREIGABE_TUEREN_SCHALTER } from "../buero.js";
import { LOHN_FREIGABE_KEY, FREIGEGEBEN, freigabeSchluessel } from "../repository.js";
import { kalenderVorschlag, eintraegeAus } from "../bueroKalender.js";
import { kategorienAusDaten } from "../nachweis.js";
import { bueroTagesZeile } from "../bueroNachweisExcel.js";
import { bueroAussendienstDatev } from "../bueroAussendienst.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); schalter.an = {}; vi.restoreAllMocks(); });

const frei = () => sSet(LOHN_FREIGABE_KEY, { [freigabeSchluessel("2026-08", "m1")]: { status: FREIGEGEBEN } });

describe("Büro ① — les portes de validation sous la Freigabe (interrupteur lohn:buero_freigabe_tueren)", () => {
  it("le nom de l'interrupteur est figé", () => {
    expect(BUERO_FREIGABE_TUEREN_SCHALTER).toBe("lohn:buero_freigabe_tueren");
  });

  it("AN : monatPruefen saute l'homme libéré, comme pruefen le refuse (avant : 1 ligne validée)", async () => {
    schalter.an[BUERO_FREIGABE_TUEREN_SCHALTER] = true;
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 4, akteur: "Anna Test" });
    const f = await bueroRepository.eintragen({ maId: "m2", datum: "2026-08-05", stunden: 3, akteur: "Anna Test" });
    await frei();
    await expect(bueroRepository.pruefen(e.id, "Berta Test")).rejects.toThrow(/freigegeben/);
    expect(await bueroRepository.monatPruefen("2026-08", "Berta Test")).toBe(1);
    const l = await bueroRepository.liste();
    expect(l.find((x) => x.id === e.id).geprueft).toBeFalsy();
    expect(l.find((x) => x.id === f.id).geprueft).toBeTruthy();   // l'homme non libéré est validé
  });

  it("AN : pruefungAufheben, wiederherstellen et loeschen d'une ligne VALIDÉE refusent sous Freigabe (avant : les trois passaient)", async () => {
    schalter.an[BUERO_FREIGABE_TUEREN_SCHALTER] = true;
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 4, akteur: "Anna Test" });
    await bueroRepository.pruefen(e.id, "Berta Test");
    const e2 = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-06", stunden: 4, akteur: "Anna Test" });
    await bueroRepository.pruefen(e2.id, "Berta Test");
    await bueroRepository.loeschen(e2.id, "Berta Test", "probe");
    const e3 = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-07", stunden: 2, akteur: "Anna Test" });
    await frei();
    await expect(bueroRepository.pruefungAufheben(e.id, "probe", "Berta Test", "lohn")).rejects.toThrow(/freigegeben/);
    await expect(bueroRepository.wiederherstellen(e2.id, "Berta Test")).rejects.toThrow(/freigegeben/);
    await expect(bueroRepository.loeschen(e.id, "Berta Test", "probe")).rejects.toThrow(/freigegeben/);
    // une ligne NON validée ne compte pas dans le chiffre libéré : elle se jette toujours
    expect(await bueroRepository.loeschen(e3.id, "Berta Test", "probe")).toBe(true);
  });

  it("AUS (livraison) : rien ne change — monatPruefen valide, les trois portes passent", async () => {
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 4, akteur: "Anna Test" });
    await frei();
    expect(await bueroRepository.monatPruefen("2026-08", "Berta Test")).toBe(1);
    await bueroRepository.pruefungAufheben(e.id, "probe", "Berta Test", "lohn");
    expect(await bueroRepository.loeschen(e.id, "Berta Test", "probe")).toBe(true);
    await bueroRepository.wiederherstellen(e.id, "Berta Test");
  });
});

describe("Büro ② — le calendrier lit les jours fériés de l'année du mois, comme le Nachweis", () => {
  it("le 01.01.2027 est férié au calendrier (avant : nach_vertrag, 8 h, une écriture)", () => {
    const MA = { id: "p-bk", name: "Probe Bürokraft", vertrag: "vollzeit_168", einsatzbereich: "buero" };
    const SD = normSd({ mitarbeiter: [MA], loehne: { "p-bk": { std: 20 } } });
    expect(SD.zuschlaege.feiertage.some((f) => String(f).startsWith("2027-"))).toBe(false);   // la liste brute ne porte pas 2027
    expect(kategorienAusDaten({ monat: "2027-01", ma: MA, buero: [], feiertage: SD.zuschlaege.feiertage, sd: SD })
      .some((x) => x.datum === "2027-01-01" && x.kuerzel === "Feiertag")).toBe(true);
    const k = kalenderVorschlag({ ma: MA, konfigMa: { stundenTag: 8 }, monat: "2027-01", feiertage: SD.zuschlaege.feiertage });
    expect(k.tage[0].art).toBe("feiertag");
    expect(eintraegeAus(k).some((e) => e.datum === "2027-01-01")).toBe(false);
    // avec `sd` (le Bundesland de la maison) : même réponse
    const k2 = kalenderVorschlag({ ma: MA, konfigMa: { stundenTag: 8 }, monat: "2027-01", feiertage: SD.zuschlaege.feiertage, sd: SD });
    expect(k2.tage[0].art).toBe("feiertag");
  });
});

describe("Büro ③ — un mois clos fige aussi le VMA Außendienst", () => {
  const MA = { id: "p-bk", name: "Probe Bürokraft", vertrag: "vollzeit_168", einsatzbereich: "buero" };
  const sd0 = normSd({ mitarbeiter: [MA], loehne: { "p-bk": { std: 20 } } });
  const sd = aussendienstUmschalten(sd0, "p-bk", "2026-12-01");
  const ein = [{ id: "b1", maId: "p-bk", datum: "2026-12-01", stunden: 8, geprueft: { von: "x" } }];
  const z = (l, s) => bueroDatevZeilen(l, s, "2026-12").map((x) => [x.lohnart, x.betrag]);

  it("marque retirée après la clôture : le DATEV du mois clos garde la ligne (avant : elle disparaissait)", () => {
    const vor = bueroLohnMonat(ein, sd, "2026-12", {});
    const foto = bueroSchnappschuss(vor, sd, "2026-12");
    expect(z(vor, sd)).toEqual([[1010, 160], [1005, 8]]);
    expect(z(bueroMitFoto(bueroLohnMonat(ein, sd0, "2026-12", {}), foto), sd0)).toEqual([[1010, 160], [1005, 8]]);
  });

  it("marque posée après la clôture : le DATEV du mois clos ne gagne pas de ligne (avant : + [1005, 8])", () => {
    const vor = bueroLohnMonat(ein, sd0, "2026-12", {});
    const foto = bueroSchnappschuss(vor, sd0, "2026-12");
    expect(z(bueroMitFoto(bueroLohnMonat(ein, sd, "2026-12", {}), foto), sd)).toEqual([[1010, 160]]);
  });

  it("une photo d'AVANT cette règle (sans la marque) garde le calcul vivant — rien ne disparaît d'un mois déjà clos", () => {
    const vor = bueroLohnMonat(ein, sd, "2026-12", {});
    const foto = bueroSchnappschuss(vor, sd, "2026-12");
    const lohnAlt = { ...foto.lohn, jeMitarbeiter: foto.lohn.jeMitarbeiter.map((z) => { const r = { ...z }; delete r.vmaAussendienst; return r; }) };
    delete lohnAlt.vmaFest;
    const alt = { ...foto, lohn: lohnAlt };
    expect(z(bueroMitFoto(bueroLohnMonat(ein, sd, "2026-12", {}), alt), sd)).toEqual([[1010, 160], [1005, 8]]);
  });
});

describe("Büro ④ — petites portes", () => {
  it("le Nachweis Büro rend les heures payées quand von/bis est plus court que stunden (avant : 4)", () => {
    const t = bueroTagesZeile({ kategorie: "buero", std: 6, von: "08:00", bis: "12:00" });
    expect((t.bis - t.von - t.pause) / 60).toBe(6);
    // un von/bis cohérent n'est pas touché
    const u = bueroTagesZeile({ kategorie: "buero", std: 4, von: "08:00", bis: "12:30" });
    expect([u.von, u.bis, u.pause]).toEqual([480, 750, 30]);
  });

  it("eintragen refuse une date illisible, comme bearbeiten (avant : la ligne s'écrivait hors de tout mois)", async () => {
    for (const datum of ["05.08.2026", "1.2.26", "2026-13-45"])
      await expect(bueroRepository.eintragen({ maId: "m1", datum, stunden: 4 })).rejects.toThrow(/Datum/);
    expect(await bueroRepository.liste()).toEqual([]);
  });

  it("un trou dans sd.mitarbeiter ne fait tomber ni la photo ni le DATEV (avant : TypeError)", () => {
    const sd = { mitarbeiter: [null, { id: "m1", name: "Lili Muster" }] };
    const lohn = { m1: { stunden: 8, betrag: 120, fix: false, vmaAussendienst: { tage: 1, satz: 8, betrag: 8 } } };
    expect(() => bueroSchnappschuss(lohn, sd, "2026-08")).not.toThrow();
    expect(() => bueroDatevZeilen(lohn, sd, "2026-08")).not.toThrow();
    expect(() => bueroAussendienstDatev([], lohn, sd, "2026-08")).not.toThrow();
  });

  it("les cloches Büro écrivent la virgule allemande (avant : « 7.5 h »)", async () => {
    const spy = vi.spyOn(notificationsRepository, "sende").mockResolvedValue(null);
    const e = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 7.5, akteur: "Anna Test" });
    await bueroRepository.pruefen(e.id, "Berta Test");
    expect(spy.mock.calls.map((c) => c[0].text)).toContain("2026-08-05 · 7,5 h");
    await bueroRepository.pruefungAufheben(e.id, "probe", "Berta Test", "lohn");
    expect(spy.mock.calls.map((c) => c[0].text).some((t) => /7,5 h — probe/.test(t))).toBe(true);
    expect(spy.mock.calls.map((c) => c[0].text).some((t) => /\d\.\d+ h/.test(t))).toBe(false);
  });
});
