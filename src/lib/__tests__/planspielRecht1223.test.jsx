// RECHTE-1223 — qui règle quoi, avec la clé éteinte (hier) et allumée. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup as html } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setRechteProfil } from "../rechte.js";
import { akteurLeserSetzen } from "../akteurKarte.js";
import { planspielRechteAn, tiefDarf, tiefZu, simulierenDarf, nurAnsehen, NUR_ANSEHEN, PLANSPIEL_RECHTE_SCHALTER } from "../planspielRecht1223.js";
import * as laden from "../../modules/zwillingRegler/laden.js";
import * as ls from "../../modules/zwillingRegler/leitstand/laden.js";
import * as sk from "../../modules/zwillingRegler/stundenKetteLaden.js";
import * as e7 from "../../modules/zwillingRegler/etape7/stand.js";
import { refus5Text } from "../../modules/zwillingRegler/stufe5/stand.js";
import { fehlerText } from "../../modules/zwillingNeu/steuerung/tun.js";
import { rechteAus } from "../../modules/zwillingNeu/steuerung/lesen.js";
import { steuerungFehler } from "../../modules/tagesbericht/netzSteuerung.js";
import { reglerFehler } from "../../modules/tagesbericht/signalRegler.js";
import { rueckFehlerText, RUECK_NUR_GF } from "../../modules/v2/ansicht/selbst/faelle.js";
import Steuerung from "../../modules/zwillingNeu/steuerung/Steuerung.jsx";
import { daten, JETZT } from "../../modules/zwillingNeu/steuerung/__tests__/beispiel.js";
import EineSeite from "../../modules/zwillingRegler/eineSeite/EineSeite.jsx";
import SollZiele from "../../modules/zwillingRegler/eineSeite/SollZiele.jsx";
import FristenPremium from "../../modules/zwillingRegler/reglerPremium/FristenPremium.jsx";
import { LernenKarte } from "../../modules/zwillingRegler/leitstand/ReglerF2b.jsx";

const AN = { [PLANSPIEL_RECHTE_SCHALTER]: "an" };
const als = (profil, karte = AN) => { _readFromFuerBank(karte); akteurLeserSetzen(() => null); setRechteProfil(profil); };
const zahl = (h, wort) => h.split(wort).length - 1;
const BUERO = ["chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "unterkunft", "fahrgemeinschaft", "projektmanager", "qm"];
beforeEach(() => als(null, {}));

describe("le droit", () => {
  it("clé AUS : tout reste comme hier", () => {
    als("lohn", {});
    expect(planspielRechteAn()).toBe(false);
    for (const x of [true, false, undefined]) { expect(tiefDarf(x)).toBe(x); expect(simulierenDarf(x)).toBe(x); }
    expect(tiefZu()).toBe(null); expect(nurAnsehen("hier")).toBe("hier");
  });
  it("clé AN : l'Administrator seul règle ; simuler : aussi Geschäftsführung et Einsatzleitung", () => {
    als("master"); expect(tiefDarf(false)).toBe(true); expect(tiefZu()).toBe(null); expect(simulierenDarf(false)).toBe(true);
    for (const p of BUERO) { als(p); expect(tiefDarf(true), p).toBe(false); expect(tiefZu()).toBe(NUR_ANSEHEN); expect(simulierenDarf(true), p).toBe(["chefin", "einsatzleiter"].includes(p)); }
    als("mitarbeiter"); expect(simulierenDarf(true)).toBe(false);
  });
  it("un refus se dit partout avec la même phrase ; les autres refus ne changent pas", () => {
    const f = [laden.refusText, ls.refusText, sk.refusText, e7.refusText, refus5Text, fehlerText, (r) => steuerungFehler(r).text, (r) => reglerFehler(r).text, (r) => rueckFehlerText(r, "x")];
    const nein = { fehler: "nein", code: "42501" }, anders = { fehler: "nein", code: "22023" };
    const hier = f.map((g) => g(nein)), hierAnders = f.map((g) => g(anders));
    expect(hier).not.toContain(NUR_ANSEHEN); expect(hier).toContain(RUECK_NUR_GF);
    als("chefin"); expect(f.map((g) => g(nein))).toEqual(f.map(() => NUR_ANSEHEN)); expect(f.map((g) => g(anders))).toEqual(hierAnders);
  });
});

describe("Zwilling-Steuerung", () => {
  const seite = (d) => html(<Steuerung d={d} jetzt={JETZT} kannZurueck={() => true} />);
  it("les droits lus : la marque du serveur compte ; la Geschäftsführung arrête, elle ne règle pas", () => {
    expect(rechteAus(true, { darf: false }, { darf: false })).toEqual({ darf: true, darfStopp: true });   // clé AUS : hier
    als("chefin"); expect(rechteAus(true, { darf: false }, { darf: true })).toEqual({ darf: false, darfStopp: true }); expect(rechteAus(true, null, null)).toEqual({ darf: false, darfStopp: true });
    als("master"); expect(rechteAus(false, null, null)).toEqual({ darf: true, darfStopp: true }); expect(rechteAus(false, { darf: true }, { darf: true })).toEqual({ darf: true, darfStopp: true });
    als("qm"); expect(rechteAus(false, null, null)).toEqual({ darf: false, darfStopp: false });
  });
  it("Geschäftsführung : arrêter oui, revenir sur un réglage non, et la phrase une fois", () => {
    als("chefin"); const h = seite(daten({ darf: false, darfStopp: true }));
    expect(h).toContain("Alles anhalten"); expect(h).not.toContain('data-geste="zst-zurueck"'); expect(zahl(h, NUR_ANSEHEN)).toBe(1);
  });
  it("les autres : aucun bouton qui règle", () => {
    als("qm"); const h = seite(daten({ darf: false, darfStopp: false }));
    expect(h).not.toContain("Alles anhalten"); expect(h).not.toContain("Rückgängig"); expect(zahl(h, NUR_ANSEHEN)).toBe(1);
  });
  it("l'Administrator : l'écran complet, sans la phrase", () => {
    const d = daten({ darf: true, darfStopp: true }), hier = seite(d);
    als("master"); expect(seite(d)).toBe(hier); expect(hier).not.toContain(NUR_ANSEHEN);
  });
});

describe("Ziele et Fristen", () => {
  const MATRIX = [{ profil: "qm", konten: 1, abwesend: false, vertretung: null, fristen: 0, zeilen: 12, stufen: { 1: 4 } }];
  const ZIELE = [{ modell: "m1", name: "Nachweis prüfen", ist: { quote: 82 }, soll: 90 }];
  const D = { darf_regeln: true, matrix: MATRIX, ziele: ZIELE, fristen: [], szenarien: [], verlauf: [] };
  const TR = { darf_regeln: true, konten: [{ id: "k1", name: "Konto Eins" }], profile: [{ profil: "qm", quelle: "haupt", konten: ["k1"], gewaehlt: [] }] };
  const eine = (d = D) => html(<EineSeite daten={d} P={{}} traegerStart={TR} />);
  it("une page par profil : Vertretung selon einstellen, Soll et Stufen à l'Administrator", () => {
    const hier = eine(); expect(hier).toContain("es-soll-speichern"); expect(hier).toContain("Stufen einstellen");
    als("einsatzleiter"); let h = eine(); expect(h).toContain("es-vertretung-waehlen"); expect(h).not.toContain("es-soll-speichern"); expect(h).toContain("Stufen ansehen"); expect(zahl(h, NUR_ANSEHEN)).toBe(1);
    h = eine({ ...D, darf_regeln: false }); expect(h).not.toContain("es-vertretung-waehlen"); expect(zahl(h, NUR_ANSEHEN)).toBe(1);
    als("master"); expect(eine()).toBe(hier);
  });
  it("Soll des Profilziels : la marque de sa propre lecture, pas celle des Fristen", () => {
    const s = (darf) => html(<SollZiele daten={{ darf_regeln: true }} start={{ profil: { darf_regeln: darf, soll: [] }, bedingung: { soll: [] }, lesung: { darf_regeln: darf, soll: [] } }} />);
    als("chefin"); expect(s(false)).toContain(NUR_ANSEHEN);
  });
  it("Gesamt-Soll proposé : pas de bouton éteint", () => {
    const l = { glieder: [1, 2, 3, 4, 5, 6].map((nr) => ({ nr, fehler: null, wochen: 0 })), wochen: [], sollVorschlag: 0.8, sollWochen: 4 }, k = (darf) => html(<LernenKarte lernen={l} darf={darf} onSoll={() => {}} />);
    expect(k(false)).toContain("disabled"); als("chefin"); expect(k(false)).not.toContain("<button"); expect(k(false)).toContain(NUR_ANSEHEN); als("master"); expect(k(true)).toContain("lernen-soll");
  });
  it("Fristen sans le droit : pas de Speichern éteint, la phrase ; avec le droit : comme hier", () => {
    const f = (darf) => html(<FristenPremium daten={{ darf_regeln: darf, fristen: [] }} P={{}} />), hier = f(true);
    expect(f(false)).toContain("frist-speichern"); als("qm"); expect(f(false)).not.toContain("frist-speichern"); expect(f(false)).toContain(NUR_ANSEHEN);
    als("einsatzleiter"); expect(f(true)).toBe(hier);
  });
});
