// ============================================================
//  M1.ba-01 · 12.11.2026 — T10 · KAUTION, CLÉS, ÉTAT DES LIEUX (travail/concepts/T10.md).
//  Rouge sur la 33a @bcf6e6d236 : kautionSchluessel.js n'existe pas, la Kaution n'est qu'un montant.
//  Bancs du concept : retenue avec motif obligatoire · historique des clés · (+ AUS = aujourd'hui).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

let SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));

import { MEM, setDemo, sGet, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository, unterkunftVertragRepository } from "../repository.js";
import * as ks from "../kautionSchluessel.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import UnterkunftVertraege from "../components/UnterkunftVertraege.jsx";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  SCHALTER = { "unterkunft:kaution_schluessel": "an" };
});
const bail = async () => {
  const u = await unterkunftRepository.anlegen({ name: "Haus Linde", plaetze: 4, kostenMonat: 900 }, "Verwaltung");
  return unterkunftVertragRepository.anlegen({ unterkunftId: u.id, partner: "Vermieter Muster", von: "2026-01-01", betrag: 900, kaution: 1800 }, "Verwaltung");
};
const lies = async (id) => (await sGet("state:unterkunft_vertraege", {})).vertraege.find((x) => x.id === id);

describe("T10 · Kaution : versée, rendue, retenue", () => {
  it("retenue : le MOTIF est obligatoire ; avec motif, montant et pièce sont gardés", async () => {
    const v = await bail();
    await ks.kautionBuchen(v.id, { art: "gezahlt", betrag: 1800, datum: "2026-01-02" }, "Verwaltung");
    await expect(ks.kautionBuchen(v.id, { art: "einbehalten", betrag: 200, datum: "2026-12-31", grund: "   " }, "Verwaltung")).rejects.toThrow(/Grund ist Pflicht/);
    expect((await lies(v.id)).kautionBuchungen).toHaveLength(1);
    const { buchung } = await ks.kautionBuchen(v.id, { art: "einbehalten", betrag: "200", datum: "2026-12-31", grund: "Wand beschädigt", belegId: "f-beleg-1" }, "Verwaltung");
    expect(buchung).toMatchObject({ art: "einbehalten", betrag: 200, grund: "Wand beschädigt", belegId: "f-beleg-1" });
    await ks.kautionBuchen(v.id, { art: "zurueck", betrag: 1600, datum: "2027-01-10" }, "Verwaltung");
    expect(ks.kautionSaldo(await lies(v.id))).toEqual({ soll: 1800, gezahlt: 1800, zurueck: 1600, einbehalten: 200, offen: 0 });
    const aktionen = (await verlaufListe()).map((e) => e.aktion);
    expect(aktionen).toEqual(expect.arrayContaining(["kaution_gezahlt", "kaution_einbehalten", "kaution_zurueck"]));
  });

  it("on ne rend ni ne retient plus que ce qui a été versé", async () => {
    const v = await bail();
    await expect(ks.kautionBuchen(v.id, { art: "zurueck", betrag: 1, datum: "2026-02-01" }, "V")).rejects.toThrow(/Mehr als die hinterlegte Kaution/);
    await ks.kautionBuchen(v.id, { art: "gezahlt", betrag: 500, datum: "2026-01-02" }, "V");
    await expect(ks.kautionBuchen(v.id, { art: "einbehalten", betrag: 600, datum: "2026-02-01", grund: "x" }, "V")).rejects.toThrow(/Mehr als/);
    await expect(ks.kautionBuchen(v.id, { art: "gezahlt", betrag: 0, datum: "2026-01-02" }, "V")).rejects.toThrow(/größer als 0/);
  });

  it("« Lohnabzug vorschlagen » ne retient RIEN : une proposition, une cloche au Lohn qui décide", async () => {
    const v = await bail();
    await ks.kautionBuchen(v.id, { art: "gezahlt", betrag: 1800, datum: "2026-01-02" }, "V");
    const { buchung } = await ks.kautionBuchen(v.id, { art: "einbehalten", betrag: 150, datum: "2026-12-31", grund: "Schlüssel verloren", lohnabzug: { maId: "m-1", name: "Anna Muster" } }, "V");
    expect(buchung.lohnabzugVorschlag).toEqual({ maId: "m-1", name: "Anna Muster", status: "vorgeschlagen" });
    const lohn = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(lohn.some((n) => n.id === `uk-kaution-lohnabzug:${buchung.id}`)).toBe(true);
    await expect(ks.kautionBuchen(v.id, { art: "gezahlt", betrag: 1, datum: "2026-01-02", lohnabzug: { maId: "m-1" } }, "V")).rejects.toThrow(/nur bei einem Einbehalt/);
  });

  it("un profil sans droit d'écriture Unterkunft (kraftstoff) n'écrit rien", async () => {
    const v = await bail();
    await expect(ks.kautionBuchen(v.id, { art: "gezahlt", betrag: 10, datum: "2026-01-02" }, "K", { drole: "kraftstoff" })).rejects.toThrow(/Keine Berechtigung/);
    expect((await lies(v.id)).kautionBuchungen).toBeUndefined();
  });
});

describe("T10 · clés : qui, depuis quand, retour — l'historique", () => {
  it("historique d'une clé : deux détenteurs successifs, jamais deux à la fois, rien d'effacé", async () => {
    const v = await bail();
    const a = await ks.schluesselAusgeben(v.id, { bezeichnung: "Haustür 1", inhaber: "Anna Muster", inhaberMaId: "m-1", seit: "2026-01-05" }, "V");
    await expect(ks.schluesselAusgeben(v.id, { bezeichnung: "haustür 1", inhaber: "Bert Beispiel", seit: "2026-02-01" }, "V")).rejects.toThrow(/noch bei Anna Muster/);
    await expect(ks.schluesselZurueck(v.id, a.schluessel.id, { datum: "2026-01-01" }, "V")).rejects.toThrow(/vor der Ausgabe/);
    await ks.schluesselZurueck(v.id, a.schluessel.id, { datum: "2026-01-31" }, "V");
    await expect(ks.schluesselZurueck(v.id, a.schluessel.id, { datum: "2026-02-01" }, "V")).rejects.toThrow(/Schon zurückgegeben/);
    await ks.schluesselAusgeben(v.id, { bezeichnung: "Haustür 1", inhaber: "Bert Beispiel", seit: "2026-02-01" }, "V");
    await ks.schluesselAusgeben(v.id, { bezeichnung: "Briefkasten", inhaber: "Bert Beispiel", seit: "2026-02-01" }, "V");
    const w = await lies(v.id);
    expect(ks.schluesselHistorie(w, "Haustür 1").map((k) => [k.inhaber, k.seit, k.zurueckAm])).toEqual([
      ["Anna Muster", "2026-01-05", "2026-01-31"], ["Bert Beispiel", "2026-02-01", null]]);
    expect(ks.schluesselAusgegeben(w).map((k) => k.bezeichnung).sort()).toEqual(["Briefkasten", "Haustür 1"]);
    expect((await verlaufListe()).filter((e) => e.aktion === "schluessel_ausgegeben")).toHaveLength(3);
  });
});

describe("T10 · protocole Einzug / Auszug", () => {
  it("état obligatoire ; défauts, compteurs et photos gardés", async () => {
    const v = await bail();
    await expect(ks.protokollAnlegen(v.id, { art: "einzug", datum: "2026-01-02", zustand: "" }, "V")).rejects.toThrow(/Zustand ist Pflicht/);
    await expect(ks.protokollAnlegen(v.id, { art: "umzug", datum: "2026-01-02", zustand: "gut" }, "V")).rejects.toThrow(/Einzug oder Auszug/);
    await ks.protokollAnlegen(v.id, { art: "einzug", datum: "2026-01-02", zustand: "gut", zaehler: "Strom 1234", fotoIds: ["f1", "f2"] }, "V");
    await ks.protokollAnlegen(v.id, { art: "auszug", datum: "2026-12-31", zustand: "Wand beschädigt", maengel: "Loch Flur" }, "V");
    const p = (await lies(v.id)).protokolle;
    expect(p.map((x) => [x.art, x.zustand, x.fotoIds.length])).toEqual([["einzug", "gut", 2], ["auszug", "Wand beschädigt", 0]]);
  });
});

describe("T10 · écran du contrat", () => {
  const zeig = (vertraege) => renderToStaticMarkup(createElement(UnterkunftVertraege, {
    unterkuenfte: [{ id: "u1", name: "Haus Linde", status: "Aktiv", plaetze: 4, belegungen: [] }], vertraege, zahlungen: [], toast: () => {}, akteur: "banc", drole: "unterkunft" }));
  const V = { id: "v1", unterkunftId: "u1", partner: "Vermieter Muster", von: "2026-01-01", bis: "", betrag: 900, nebenkosten: 0, kaution: 1800, status: "Aktiv",
    kautionBuchungen: [{ id: "b1", art: "gezahlt", betrag: 1800, datum: "2026-01-02" }],
    schluessel: [{ id: "s1", bezeichnung: "Haustür 1", inhaber: "Anna Muster", seit: "2026-01-05", zurueckAm: null }], protokolle: [] };
  it("ALLUMÉ : solde de Kaution, clé sortie avec « zurück », gestes Kaution / Schlüssel / Protokoll", () => {
    const h = zeig([V]);
    expect(h).toContain('data-anker="unterkunft.kaution-saldo"');
    expect(h).toContain('data-anker="unterkunft.schluessel-draussen"');
    expect(h).toContain('data-anker="unterkunft.schluessel-zurueck"');
    for (const a of ["kaution-buchen", "schluessel-ausgeben", "protokoll-anlegen"]) expect(h).toContain(`data-anker="unterkunft.${a}"`);
  });
  it("ÉTEINT (AUS) : l'écran d'aujourd'hui — la Kaution comme montant seul, aucun bloc T10", () => {
    SCHALTER = {};
    expect(ks.ukKautionSchluesselAn()).toBe(false);
    const h = zeig([V]);
    expect(h).not.toContain('data-anker="unterkunft.kaution-schluessel"');
    expect(h.replace(/<[^>]+>/g, " ")).toMatch(/Kaution\s*:/);
  });
});
