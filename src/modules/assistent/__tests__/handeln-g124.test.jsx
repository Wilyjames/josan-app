// ============================================================
//  12.11.2026 · SUITE JOSAN ASSISTANT (RAPPORT m2-josan-suite, G1 · G2 · G4),
//  derrière josan.handeln (et smart.zwilling_woche pour G1).
//  G1 : la Schicht préparée est simulée sur le Zwilling (CH9, `ersatzSimulieren`) ;
//       « Simuliert auf dem Zwilling : n Konflikte », motifs nommés ; montré, pas bloquant.
//  G2 : le brouillon « wartet auf Ja » apparaît sur la carte des tâches de la Lage.
//  G4 : une relance qui parle d'une absence propose la Ersatz-Kette dans le même
//       brouillon ; 0 Kette sans oui ; 1 avec oui.
//  AUS : tout est comme avant (même objet, même texte, aucun rendu neuf).
//  Les vrais modules : catalogue, livre des ordres, Zwilling Musterstadt, Lage.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { welt } from "../../../lib/zwilling/__tests__/_musterstadt-welt.js";
import { AUSNAHME } from "../../../lib/bedarfsprognose.js";
import { AUSNAHME_TEXT } from "../../../lib/zwilling/machbarkeit.js";
import { zuAuftrag } from "../../../lib/assistent/auftragKatalog.js";
import { auftragAusfuehren } from "../../../lib/assistent/auftragLauf.js";
import { auftraegeLesen, auftragNeu, auftragMerken, STUFE } from "../../../lib/assistent/auftraege.js";
import { lageFuer } from "../../../lib/smart/lage.js";
import * as H from "../handeln.js";
import { mitArbzgTor } from "../handelnTueren.js";
import AuftragKarte from "../components/AuftragKarte.jsx";
import Lage from "../../smart/components/Lage.jsx";

const EIN = { "josan.handeln": "ein", "smart.zwilling_woche": "an" };
afterEach(() => _readFromFuerBank({}));

function speicher() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; }
const ALLE = ["planSchreiben", "planZuruecknehmen", "sende", "logEreignis", "gehZu", "veilleSetzen", "ketteStarten", "unterkunftEntscheiden"];
const befehlVon = (lesart) => ({ ...zuAuftrag(lesart, { tueren: ALLE }), titel: null, lesart });
const AKTEUR = { name: "Eva Einsatz", rolle: "einsatzleiter" };

/** Musterstadt, plus une ligne LIBRE « 100 SI » le mardi 13.10 à Beispielhausen. */
function weltOffen() {
  const w = welt();
  const b = w.weeks[0].blocks[0];
  b.pers.push({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers[b.pers.length - 1].perDay[1] = { funktion: "100 SI" };
  return w;
}
const darf = () => ({ erlaubt: true, gruende: [] });
const schicht = (person) => ({ verb: "plane", person, ort: "Beispielhausen", zeit: { iso: "2026-10-13" }, funktion: "100 SI" });
function hoestTueren(w, extra = {}) {
  const ruf = { planSchreiben: 0, sende: 0, ketteStarten: 0 };
  const basis = {
    planSchreiben: async () => { ruf.planSchreiben += 1; return { ok: true }; },
    sende: async () => { ruf.sende += 1; return { ok: true }; },
    logEreignis: async () => {},
    empfaengerFuer: async (n) => (n ? "ma:x" : null),
    ketteStarten: async () => { ruf.ketteStarten += 1; return { ok: true, geoeffnet: "abwesenheiten" }; },
  };
  const ctx = { weeks: () => w.weeks, anzeige: () => 0, stammdaten: () => w.sd, darf, drole: () => "einsatzleiter", ...extra };
  return { t: mitArbzgTor(basis, ctx), basis, ruf };
}
const zw = (b) => (b.pruefungen || []).find((p) => p.art === "zwilling");

describe("G1 · AUS", () => {
  it("clés éteintes : mitArbzgTor rend l'objet lui-même ; le brouillon garde la phrase d'avant", async () => {
    _readFromFuerBank({});
    const w = weltOffen();
    const { t, basis } = hoestTueren(w);
    expect(t).toBe(basis);
    _readFromFuerBank({ "josan.handeln": "ein" });   // handeln EIN, Zwilling AUS
    const h = hoestTueren(w);
    expect(h.t).toBe(h.basis);
    const b = await H.handelnBefehl(befehlVon(schicht("Carla Muster")), { tueren: h.t });
    expect(zw(b)).toEqual({ art: "zwilling", stand: H.PRUEFUNG.OFFEN, text: "Zwilling: nicht simuliert (die Simulation gibt es noch nicht)." });
  });
});

describe("G1 · EIN : simulé avant le oui", () => {
  beforeEach(() => _readFromFuerBank(EIN));
  it("personne libre : 0 Konflikte, contrôle OK, 0 écriture", async () => {
    const w = weltOffen();
    const { t, ruf } = hoestTueren(w, { verf: () => w.verf, antraege: () => w.antraege, dokumente: () => w.dokumente });
    expect(typeof t.zwillingVorschau).toBe("function");
    const b = await H.handelnBefehl(befehlVon(schicht("Carla Muster")), { tueren: t });
    expect([zw(b).stand, zw(b).text, zw(b).zahl]).toEqual([H.PRUEFUNG.OK, "Simuliert auf dem Zwilling", 0]);
    expect(b.blockiert).toBe(false);
    expect(ruf.planSchreiben).toBe(0);
  });
  it("personne qui a dit « nein » : 1 Konflikt nommé ; montré, pas bloquant", async () => {
    const w = weltOffen();
    const { t, ruf } = hoestTueren(w, { verf: () => w.verf, antraege: () => w.antraege, dokumente: () => w.dokumente });
    const b = await H.handelnBefehl(befehlVon(schicht("Emil Beispiel")), { tueren: t });
    expect([zw(b).stand, zw(b).zahl, zw(b).gruende]).toEqual([H.PRUEFUNG.OFFEN, 1, [AUSNAHME_TEXT[AUSNAHME.NICHT_VERFUEGBAR]]]);
    expect(b.blockiert).toBe(false);
    const html = renderToStaticMarkup(createElement(AuftragKarte, { befehl: b }));
    expect(html).toContain('data-anker="assistent.befehl.zwilling.zahl">1</b>');
    expect(html).toContain(AUSNAHME_TEXT[AUSNAHME.NICHT_VERFUEGBAR]);
    expect(ruf.planSchreiben).toBe(0);
  });
  it("l'hôte ne passe pas les disponibilités : jamais un « 0 » sans réserve", async () => {
    const w = weltOffen();
    const { t } = hoestTueren(w);   // comme le PATCH JA5 : weeks, anzeige, stammdaten, darf
    const b = await H.handelnBefehl(befehlVon(schicht("Carla Muster")), { tueren: t });
    const z = zw(b);
    expect(z.text).toBe("Simuliert auf dem Zwilling");
    expect(z.unsicher.length + z.vorbehalt.length).toBeGreaterThan(0);
  });
  it("cellule introuvable (Baustelle inconnue) : « nicht beurteilbar », aucun chiffre", async () => {
    const w = weltOffen();
    const { t } = hoestTueren(w);
    const b = await H.handelnBefehl(befehlVon({ ...schicht("Carla Muster"), ort: "Nirgendwo" }), { tueren: t });
    expect(zw(b).stand).toBe(H.PRUEFUNG.OFFEN);
    expect(zw(b).text).toBe(H.ZWILLING_TEXT.NICHT_GELESEN);
    expect("zahl" in zw(b)).toBe(false);
  });
});

describe("G2 · le brouillon « wartet auf Ja » sur la carte des tâches", () => {
  const JETZT = "2026-11-12T08:00:00.000Z";
  const rendu = (liste) => renderToStaticMarkup(createElement(Lage, {
    lage: lageFuer("einsatzleiter", null, { jetzt: JETZT, quellen: { auftraege: liste } }),
    drole: "einsatzleiter", jetzt: JETZT, relaisLaden: () => null, radarLaden: () => [], onGehZu: () => {},
  }));
  async function mitEntwurf() {
    const sp = speicher();
    _readFromFuerBank({ "josan.handeln": "ein" });
    const b = await H.handelnBefehl(befehlVon({ verb: "erinnere", person: "Anna Arndt", roh: "Erinnere Anna an die Stunden" }),
      { tueren: { empfaengerFuer: async () => "ma:a", sende: async () => ({ ok: true }) } });
    const id = H.entwurfMerken(sp, b, { akteur: AKTEUR, jetzt: "2026-11-10T07:00:00.000Z" });
    return { sp, id };
  }
  it("pure : une ligne par brouillon ouvert ; le oui la retire ; une autre préparation n'y entre pas", async () => {
    const { sp, id } = await mitEntwurf();
    auftragMerken(sp, auftragNeu({ titel: "Etwas anderes", stufe: STUFE.VORBEREITEN, person: AKTEUR }));
    expect(H.wartendeEntwuerfe(auftraegeLesen(sp)).map((e) => [e.id, e.titel])).toEqual([[id, "Erinnern"]]);
    H.entwurfSchliessen(sp, id, true);
    expect(H.wartendeEntwuerfe(auftraegeLesen(sp))).toEqual([]);
    expect(H.wartendeEntwuerfe(null)).toBeNull();
  });
  it("EIN : la Lage montre « Wartet auf dein Ja » dans « Deine Aufgaben »", async () => {
    const { sp } = await mitEntwurf();
    const html = rendu(auftraegeLesen(sp));
    const aufgaben = html.slice(html.indexOf('data-anker="start.aufgaben"'), html.indexOf('data-anker="start.alle"'));
    expect(aufgaben).toContain('data-anker="start.entwurf"');
    expect(aufgaben).toContain("Wartet auf dein Ja");
    expect(aufgaben).toContain("Erinnern");
    expect(aufgaben).toContain('data-anker="start.entwurf.oeffnen"');
  });
  it("AUS : aucune ligne, même avec le brouillon au livre", async () => {
    const { sp } = await mitEntwurf();
    _readFromFuerBank({});
    expect(rendu(auftraegeLesen(sp))).not.toContain("start.entwurf");
  });
});

describe("G4 · la relance d'une absence propose la Ersatz-Kette", () => {
  const KRANK = { verb: "erinnere", person: "Anna Arndt", roh: "Erinnere Anna, Bernd ist krank" };
  const NORMAL = { verb: "erinnere", person: "Anna Arndt", roh: "Erinnere Anna an die Stunden" };
  it("AUS : le befehl lui-même, aucune Kette", async () => {
    _readFromFuerBank({});
    const { basis, ruf } = hoestTueren(weltOffen());
    const b0 = befehlVon(KRANK);
    expect(await H.handelnBefehl(b0, { tueren: basis })).toBe(b0);
    expect(ruf.ketteStarten).toBe(0);
  });
  it("EIN : l'étape Kette est dans le brouillon ; 0 Kette sans oui ; oui → 1 envoi et 1 Kette", async () => {
    _readFromFuerBank({ "josan.handeln": "ein" });
    const { basis, ruf } = hoestTueren(weltOffen());
    const b = await H.handelnBefehl(befehlVon(KRANK), { tueren: basis });
    expect(b.auftrag.schritte.map((s) => s.porte)).toEqual(["sende", "ketteStarten"]);
    expect(b.auftrag.schritte[1].args).toMatchObject({ kette: "abwesenheit", person: "Anna Arndt" });
    expect(b.entwurf.zeilen).toContainEqual(["Danach", "Ersatz-Kette öffnen"]);
    expect(ruf.ketteStarten).toBe(0);
    const lauf = await auftragAusfuehren(b.auftrag, { akteur: AKTEUR, tueren: basis, speicher: speicher() });
    expect(lauf.ok).toBe(true);
    expect([ruf.sende, ruf.ketteStarten]).toEqual([1, 1]);
  });
  it("EIN : sans mot d'absence, ou sans la porte de l'hôte, rien n'est ajouté", async () => {
    _readFromFuerBank({ "josan.handeln": "ein" });
    const { basis } = hoestTueren(weltOffen());
    const b1 = await H.handelnBefehl(befehlVon(NORMAL), { tueren: basis });
    expect(b1.auftrag.schritte.map((s) => s.porte)).toEqual(["sende"]);
    const { ketteStarten, ...ohne } = basis;
    const b2 = await H.handelnBefehl(befehlVon(KRANK), { tueren: ohne });
    expect(typeof ketteStarten).toBe("function");
    expect(b2.auftrag.schritte.map((s) => s.porte)).toEqual(["sende"]);
  });
});
