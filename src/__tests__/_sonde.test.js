// ============================================================
//  G04 — FAHRGEMEINSCHAFT & KRAFTSTOFF. Un seul scénario chiffré :
//  mardi 11.08.2026, Homburg Saar Gleis 3, 6 personnes, 3 villes
//  + 1 Unterkunft, 2 Vivaros identiques.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte } from "./_radiographie.js";
import {
  fgAnalyse, fgAktualitaet, fgWirksam, fgStatistik, fgFehler, kraftstoffKonflikte,
  maFgStatusAm, startpunktVon, umwegKm, ersparnisRechnen, scoreRechnen, sitzplaetze,
  wohnzone, doppelFahrer, zusammenlegungsVorschlaege, leerfahrten, fahrtFehler,
  fahrzeugEinsatzFehler, freiePlaetze, ueberbelegt, maFahrtAm, planVorschlaege,
  FG_REGELN_STANDARD,
} from "../modules/fahrgemeinschaft/logic.js";
import {
  echterVerbrauch, verbrauchAbweichung, belegFehlt, stornoKandidaten, offeneZuordnungen,
} from "../modules/kraftstoff/logic.js";
import { belegverlustPruefung as bvP } from "../modules/kraftstoff/plausibilitaet.js";
import { fuehrerscheinStatus, fahrzeugFuerMitarbeiterAm } from "../modules/fuhrpark/logic.js";

// ---------------- LE DÉCOR, CHIFFRÉ ----------------
const D = "2026-08-11";                       // mardi
const ZIEL = "Homburg Saar, Gleis 3";
const A_KL = "Kaiserstr. 5, 67655 Kaiserslautern";
const A_LS = "Hauptstr. 12, 66849 Landstuhl";
const A_NW = "Talstr. 7, 67433 Neustadt";
const A_PN = "Bahnhofstr. 2, 66424 Homburg";  // Pension Nord
const LAGER = "Merkurstr. 40, 67657 Kaiserslautern";

const KM = {
  [A_KL + "|" + ZIEL]: 35, [A_LS + "|" + ZIEL]: 20,
  [A_NW + "|" + ZIEL]: 30, [A_PN + "|" + ZIEL]: 3, [LAGER + "|" + ZIEL]: 33,
  [A_KL + "|" + A_LS]: 19, [A_KL + "|" + A_NW]: 30, [A_KL + "|" + A_PN]: 35,
  [A_LS + "|" + A_NW]: 42, [A_LS + "|" + A_PN]: 22, [A_NW + "|" + A_PN]: 60,
  [LAGER + "|" + A_LS]: 20, [LAGER + "|" + A_KL]: 3,
};
const dist = (a, b) => {
  if (!a || !b) return null;
  if (a === b) return 0;
  const v = KM[a + "|" + b] ?? KM[b + "|" + a];
  return v == null ? null : v;
};

const MA = [
  { id: "m1", name: "Anna", start: A_KL },
  { id: "m2", name: "Bertan", start: A_KL },
  { id: "m3", name: "Carlos", start: A_LS },
  { id: "m4", name: "Dora", start: A_NW },
  { id: "m5", name: "Emre", start: "" },      // loge à la Pension Nord
  { id: "m6", name: "Fatima", start: "" },
];
const FS = {
  m1: { nummer: "KL-A-1", gueltigBis: "2031-04-30" },
  m2: { nummer: "KL-B-2", gueltigBis: "2029-12-31" },
  m3: { nummer: "KL-C-3", gueltigBis: "2030-06-30" },
  m5: { nummer: "HO-E-5", gueltigBis: "2026-08-09" },          // expiré avant-hier
  m6: { nummer: "HO-F-6", gueltigBis: "2032-01-31", privatAuto: true, privatAutoSitze: 5 },
};
const FZ = [
  { id: "f1", kennzeichen: "KL-JS 100", name: "Opel Vivaro", typ: "bus", sitze: 8,
    verbrauch: 8.2, status: "aktiv", tuevBis: "2027-05-31" },
  { id: "f2", kennzeichen: "KL-JS 200", name: "Opel Vivaro", typ: "bus", sitze: 8,
    verbrauch: 8.2, status: "aktiv", tuevBis: "2027-09-30" },
];
const ZUO = [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", von: "2026-01-01", bis: "" }];
const UK = [{ id: "u1", name: "Pension Nord", adresse: A_PN, plaetze: 10, kostenMonat: 3000,
  belegungen: [{ maId: "m5", von: "2026-08-01", bis: "2026-08-31" },
    { maId: "m6", von: "2026-08-01", bis: "2026-08-31" }] }];

const EIN = MA.map((m) => ({ maId: m.id, name: m.name, von: "07:00", bis: "16:00",
  baustelle: ZIEL, status: "" }));

const P = (x) => JSON.stringify(x);

describe("G04", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));

    // ============ 1. L'ANALYSE DU JOUR ============
    const an = fgAnalyse({ datum: D, baustelle: ZIEL, baustellenAdr: ZIEL,
      eintraege: EIN, mitarbeiter: MA, unterkuenfte: UK, fuehrerscheine: FS,
      zuordnungen: ZUO, fahrzeuge: FZ, dist,
      fruehereFahrgemeinschaften: [{ status: "Bestätigt", baustelle: ZIEL,
        fahrer: { maId: "m1", name: "Anna" } }] });
    say("vorschlaege", an.vorschlaege.length);
    an.vorschlaege.forEach((v, i) => {
      say(`v${i}.fahrer`, `${v.fahrer.name} (${v.fahrer.startQuelle}) ${v.fahrzeugArt} ${v.kennzeichen || "privat"} ${v.plaetze}P`);
      say(`v${i}.mitfahrer`, v.mitfahrer.map((m) => `${m.name} Umweg ${m.umweg}km`));
      say(`v${i}.km`, `Ref ${v.kmReferenz} -> FG ${v.kmFahrgemeinschaft} = -${v.kmErsparnis} km · ${v.liter} L · ${v.betrag} €`);
      say(`v${i}.score`, `${v.score.summe} ${v.score.stufe} :: ${v.score.punkte.map((p) => p.p + " " + p.grund).join(" | ")}`);
      say(`v${i}.treff`, `${v.treffpunkt || "—"} · Abfahrt ${v.abfahrtEmpfohlen} · Nr${v.fahrzeugNr} · Sim ${v.simulation} · ${v.hinweis || "—"}`);
    });
    say("alleine", an.alleine.map((a) => `${a.name}: ${a.grund}`));
    say("adressePruefen", an.adressePruefen.map((a) => a.name));
    say("ohneFahrer", an.ohneFahrer.map((o) => o.grund));
    say("bereitsUnterwegs", an.bereitsUnterwegs.map((b) => b.name));

    // ============ 2. LES POINTS DE DÉPART ============
    say("start.Anna", startpunktVon({ ma: MA[0], name: "Anna", datum: D, unterkuenfte: UK }));
    say("start.Emre", startpunktVon({ ma: MA[4], name: "Emre", datum: D, unterkuenfte: UK }));
    say("start.Lager", startpunktVon({ ma: MA[0], name: "Anna", datum: D, unterkuenfte: UK, manuell: LAGER }));
    say("zone", wohnzone(A_KL).schluessel + " / " + wohnzone(A_PN).schluessel
      + " / Region " + wohnzone(A_KL).region + " vs " + wohnzone(A_PN).region);

    const anLager = fgAnalyse({ datum: D, baustelle: ZIEL, baustellenAdr: ZIEL,
      eintraege: EIN.slice(0, 3), mitarbeiter: MA, unterkuenfte: UK, fuehrerscheine: FS,
      zuordnungen: ZUO, fahrzeuge: FZ, dist, startManuell: { m1: LAGER, m2: LAGER } });
    say("lager.v0", anLager.vorschlaege.length
      ? `${anLager.vorschlaege[0].fahrer.start} (${anLager.vorschlaege[0].fahrer.startQuelle}) + ${anLager.vorschlaege[0].mitfahrer.map((m) => m.name + " " + m.umweg + "km")}`
      : "keiner");

    // ============ 3. LES DÉTOURS ============
    say("umweg.Bertan", umwegKm(dist, A_KL, A_KL, ZIEL));
    say("umweg.Carlos", umwegKm(dist, A_KL, A_LS, ZIEL));
    say("umweg.Dora", umwegKm(dist, A_KL, A_NW, ZIEL));
    say("regel", `Umweg max ${FG_REGELN_STANDARD.umwegMaxKm} km / ${FG_REGELN_STANDARD.umwegMaxMin} min · Startabstand max ${FG_REGELN_STANDARD.startDistanzMaxKm} km · Zeitfenster ${FG_REGELN_STANDARD.zeitToleranzMin} min · ${FG_REGELN_STANDARD.verbrauchL100} L/100 · ${FG_REGELN_STANDARD.kraftstoffPreis} €/L`);

    // ============ 4. ADRESSE MANQUANTE PUIS CORRIGÉE ============
    const maSansAdr = MA.map((m) => (m.id === "m3" ? { ...m, start: "" } : m));
    const an2 = fgAnalyse({ datum: D, baustelle: ZIEL, baustellenAdr: ZIEL, eintraege: EIN,
      mitarbeiter: maSansAdr, unterkuenfte: UK, fuehrerscheine: FS, zuordnungen: ZUO,
      fahrzeuge: FZ, dist });
    say("ohneAdr.pruefen", an2.adressePruefen.map((a) => `${a.name}: ${a.grund}`));
    say("ohneAdr.imAuto", an2.vorschlaege.flatMap((v) => v.mitfahrer.map((m) => m.name)));
    say("korrigiert.imAuto", an.vorschlaege.flatMap((v) => v.mitfahrer.map((m) => m.name)));

    // ============ 5. DÉJÀ EN ROUTE (autre chantier) ============
    const fahrten = [{ id: "t9", datum: D, baustelle: "Neustadt Bf", fahrerId: "m9",
      fahrerName: "Gustav", plaetze: 4, mitfahrer: [{ maId: "m3", name: "Carlos" }] }];
    const an3 = fgAnalyse({ datum: D, baustelle: ZIEL, baustellenAdr: ZIEL, eintraege: EIN,
      mitarbeiter: MA, unterkuenfte: UK, fuehrerscheine: FS, zuordnungen: ZUO,
      fahrzeuge: FZ, dist, fahrten });
    say("unterwegs", an3.bereitsUnterwegs.map((b) => `${b.name}: ${b.grund}`));
    const mf = maFahrtAm(fahrten, "m3", D);
    say("unterwegs.rolle", mf ? `${mf.rolle} nach ${mf.fahrt.baustelle}` : "keine");
    say("unterwegs.restAuto", an3.vorschlaege.map((v) => v.fahrer.name + " + " + v.mitfahrer.map((m) => m.name).join(",")));

    // ============ 6. FIN DE SCHICHT DÉCALÉE ============
    const anBis = fgAnalyse({ datum: D, baustelle: ZIEL, baustellenAdr: ZIEL,
      eintraege: EIN.map((e) => (e.maId === "m3" ? { ...e, bis: "14:00" } : e)),
      mitarbeiter: MA, unterkuenfte: UK, fuehrerscheine: FS, zuordnungen: ZUO,
      fahrzeuge: FZ, dist });
    say("frueherSchluss", anBis.vorschlaege.map((v) =>
      v.fahrer.name + " + " + v.mitfahrer.map((m) => m.name).join(",")));
    say("frueherSchluss.CarlosDrin", anBis.vorschlaege
      .some((v) => v.mitfahrer.some((m) => m.name === "Carlos")));

    // ---- LE PERMIS EST-IL JUGÉ AU JOUR DU TRAJET ? ----
    // Emre : permis expiré le 09.08, voiture privée déclarée, trajet le 11.08.
    const FSp = { ...FS, m5: { ...FS.m5, privatAuto: true, privatAutoSitze: 4 } };
    const anP = fgAnalyse({ datum: D, baustelle: ZIEL, baustellenAdr: ZIEL,
      eintraege: EIN.filter((e) => ["m5", "m6"].includes(e.maId)), mitarbeiter: MA,
      unterkuenfte: UK, fuehrerscheine: { m5: FSp.m5 }, zuordnungen: [], fahrzeuge: FZ, dist });
    say("permisAmFahrttag.fahrer", anP.vorschlaege.map((v) => v.fahrer.name + " " + v.fahrzeugArt));
    say("permisAmFahrttag.ohneFahrer", anP.ohneFahrer.map((o) => o.grund));
    say("permisAmFahrttag.heute", fuehrerscheinStatus(FS.m5).status);
    say("permisAmFahrttag.amTag", fuehrerscheinStatus(FS.m5, new Date(D + "T06:00:00")).status);
    say("permisAmFahrttag.akt", fgAktualitaet({ id: "x", datum: D, baustelle: ZIEL,
      status: "Bestätigt", fahrer: { maId: "m5", name: "Emre" }, fahrzeugId: "privat",
      plaetze: 4, mitfahrer: [{ maId: "m6", name: "Fatima" }] },
    { eintraege: EIN, fahrzeuge: FZ, fuehrerscheine: FS }).map((p) => p.text));
    // l'écran « nicht optimiert » : le bouton « Fahrt anlegen »
    const wk = { tag: "KW33", monday: "2026-08-10", blocks: [{ addr: ZIEL,
      titles: [ZIEL, ZIEL, "", "", "", "", ""],
      days: [{}, { uhrzeit: "07:00-16:00", kunde: "DB", anr: "A-4712", pnr: "PR-100" },
        {}, {}, {}, {}, {}],
      pers: [{ perDay: [{}, { funktion: "150 SA", gemeldet: "Emre" }, {}, {}, {}, {}, {}] },
        { perDay: [{}, { funktion: "150 SA", gemeldet: "Fatima" }, {}, {}, {}, {}, {}] }],
      mat: [] }] };
    const pv = planVorschlaege({ weeks: [wk], datumIso: D,
      mitarbeiter: [{ id: "m5", name: "Emre", start: A_PN }, { id: "m6", name: "Fatima", start: A_PN }],
      fuehrerscheine: { m5: FSp.m5, m6: FS.m6 },
      zuordnungen: [{ id: "z9", fahrzeugId: "f2", mitarbeiterId: "m5", von: "2026-01-01", bis: "" }],
      unterkuenfte: UK });
    say("planVorschlag.kandidaten", pv.flatMap((v) => v.fahrerKandidaten.map((f) => f.name + " " + f.art)));
    say("planVorschlag.ohneSchein", pv.flatMap((v) => (v.fahrerOhneSchein || []).map((f) => f.name + " — " + f.grund)));

    // ============ 7. PERMIS & VÉHICULE ============
    say("fs.Emre", fuehrerscheinStatus(FS.m5, new Date(D + "T06:00:00")));
    say("fs.Fatima", fuehrerscheinStatus(FS.m6, new Date(D + "T06:00:00")).status);
    say("fs.ohne", fuehrerscheinStatus(null).status);
    say("zuordnung.Anna", fahrzeugFuerMitarbeiterAm(ZUO, "m1", D));
    say("zuordnung.Bertan", fahrzeugFuerMitarbeiterAm(ZUO, "m2", D) || "keins");
    say("zuordnung.vorher", fahrzeugFuerMitarbeiterAm(ZUO, "m1", "2025-06-01") || "keins");

    // ============ 8. LA FG VALIDÉE, PUIS LE RÉEL QUI BOUGE ============
    const fgOk = { id: "fg1", datum: D, baustelle: ZIEL, status: "Bestätigt",
      fahrer: { maId: "m1", name: "Anna" }, fahrzeugId: "f1", plaetze: 8,
      mitfahrer: [{ maId: "m2", name: "Bertan" }, { maId: "m3", name: "Carlos" }],
      kmErsparnis: 102, liter: 8.4, betrag: 15.06 };
    say("akt.stabil", fgAktualitaet(fgOk, { eintraege: EIN, fahrzeuge: FZ, fuehrerscheine: FS }));
    say("akt.panne", fgAktualitaet(fgOk, { eintraege: EIN,
      fahrzeuge: [{ ...FZ[0], status: "werkstatt" }, FZ[1]] }).map((p) => p.typ + ": " + p.text));
    say("akt.tuev", fgAktualitaet(fgOk, { eintraege: EIN, fahrzeuge: FZ,
      sperreFn: () => "TÜV seit 12 Tagen abgelaufen — Fahrverbot" }).map((p) => p.typ + ": " + p.text));
    say("akt.fahrerWeg", fgAktualitaet(fgOk, { eintraege: EIN.filter((e) => e.maId !== "m1"),
      fahrzeuge: FZ }).map((p) => p.typ + ": " + p.text));
    say("akt.passagierWeg", fgAktualitaet(fgOk, { eintraege: EIN.filter((e) => e.maId !== "m3"),
      fahrzeuge: FZ }).map((p) => p.typ + ": " + p.text));
    say("akt.permisWeg", fgAktualitaet({ ...fgOk, fahrer: { maId: "m5", name: "Emre" } },
      { eintraege: EIN, fahrzeuge: FZ, fuehrerscheine: FS }).map((p) => p.typ + ": " + p.text));
    say("akt.zuVoll", fgAktualitaet({ ...fgOk, plaetze: 2,
      mitfahrer: [...fgOk.mitfahrer, { maId: "m4", name: "Dora" }] },
    { eintraege: EIN, fahrzeuge: FZ }).map((p) => p.text));
    say("akt.problemSchicht", fgAktualitaet(fgOk, {
      eintraege: EIN.map((e) => (e.maId === "m2" ? { ...e, status: "Problem" } : e)),
      fahrzeuge: FZ }).map((p) => p.text));
    say("akt.storniert", fgAktualitaet(fgOk, {
      eintraege: EIN.map((e) => (e.maId === "m3" ? { ...e, status: "Storniert" } : e)),
      fahrzeuge: FZ }).map((p) => p.text));
    say("fehler.zuVieleMitfahrer", fgFehler({ ...fgOk, plaetze: 1 }));
    say("fehler.ohneMitfahrer", fgFehler({ ...fgOk, mitfahrer: [] }));
    say("fehler.ok", fgFehler(fgOk));

    // ============ 9. LES STATUTS DE SCHICHT ============
    say("wirksam.normal", fgWirksam(fgOk, ""));
    say("wirksam.storniert", fgWirksam(fgOk, "Storniert"));
    say("wirksam.ausfall", fgWirksam(fgOk, "Ausfallschicht bezahlt"));
    say("wirksam.nurVorschlag", fgWirksam({ ...fgOk, status: "Vorschlag" }, ""));

    // ============ 10. KRAFTSTOFF vs FAHRGEMEINSCHAFT ============
    const anf3 = ["m1", "m2", "m3"].map((id, i) => ({ id: "a" + i, maId: id, datum: D,
      baustelle: ZIEL, name: MA.find((m) => m.id === id).name }));
    say("kk.dreiAnfragenEinAuto", kraftstoffKonflikte([fgOk], anf3).map((k) => k.text));
    say("kk.eineAnfrage", kraftstoffKonflikte([fgOk], [anf3[0]]).length);
    const fg2 = { id: "fg2", datum: D, baustelle: ZIEL, status: "Bestätigt", plaetze: 5,
      fahrer: { maId: "m6", name: "Fatima" }, mitfahrer: [{ maId: "m5", name: "Emre" }],
      kmErsparnis: 6, liter: 0.5, betrag: 0.92 };
    say("kk.zweiAutosZweiAnfragen", kraftstoffKonflikte([fgOk, fg2],
      [anf3[0], { id: "a9", maId: "m6", datum: D, baustelle: ZIEL, name: "Fatima" }]).length);
    say("kk.nurVorschlag", kraftstoffKonflikte([{ ...fgOk, status: "Vorschlag" }], anf3).length);

    // ============ 11. CONSOMMATION RÉELLE : 2 VIVAROS IDENTIQUES ============
    const fuel = {
      anfragen: [{ id: "a1", fahrzeugId: "f1", name: "Anna" },
        { id: "a2", fahrzeugId: "f1", name: "Anna" },
        { id: "a3", fahrzeugId: "f2", name: "Bertan" },
        { id: "a4", fahrzeugId: "f2", name: "Bertan" }],
      transaktionen: [{ id: "t1", anfrageId: "a1", maId: "m1", betrag: 80 },
        { id: "t2", anfrageId: "a2", maId: "m1", betrag: 80 },
        { id: "t3", anfrageId: "a3", maId: "m2", betrag: 80 },
        { id: "t4", anfrageId: "a4", maId: "m2", betrag: 80 }],
      belege: [
        { transaktionId: "t1", kmStand: 40000, belegBetrag: 80, status: "ok" },
        { transaktionId: "t2", kmStand: 40560, belegBetrag: 80, status: "ok" }, // 560 km
        { transaktionId: "t3", kmStand: 30000, belegBetrag: 80, status: "ok" },
        { transaktionId: "t4", kmStand: 30400, belegBetrag: 80, status: "ok" }, // 400 km
      ], bewegungen: [] };
    const ev = echterVerbrauch(fuel, { preisEurL: 1.8, fahrzeuge: FZ });
    ev.forEach((z) => say("verbrauch." + z.kennzeichen,
      `${z.km} km · ${z.liter} L · ${z.eur} € · IST ${z.istVerbrauch} L/100 (Soll ${z.sollVerbrauch}) · ${z.eurJe100} €/100km · ${z.messungen} Messung(en)`));
    ev.forEach((z) => say("abweichung." + z.kennzeichen, verbrauchAbweichung(z)));
    // compteur qui recule : l'intervalle est écarté, pas de chiffre faux
    // 1er plein 40 000 km le 03.08, 2e plein saisi 39 000 au lieu de 41 000 le 10.08
    const evRueck = echterVerbrauch({ ...fuel, belege: [
      { transaktionId: "t1", kmStand: 40000, belegBetrag: 80, status: "ok", createdAt: "2026-08-03" },
      { transaktionId: "t2", kmStand: 39000, belegBetrag: 80, status: "ok", createdAt: "2026-08-10" }] },
    { preisEurL: 1.8, fahrzeuge: FZ });
    say("verbrauch.rueckwaerts", evRueck.map((z) => `${z.kennzeichen}: ${z.messungen} Messung, ${z.km} km, IST ${z.istVerbrauch} L/100`));
    say("verbrauch.rueckwaerts.abweichung", evRueck.map((z) => verbrauchAbweichung(z)));
    // saut absurde : 40 000 → 99 000 (59 000 km en une semaine)
    const evSprung = echterVerbrauch({ ...fuel, belege: [
      { transaktionId: "t1", kmStand: 40000, belegBetrag: 80, status: "ok", createdAt: "2026-08-03" },
      { transaktionId: "t2", kmStand: 99000, belegBetrag: 80, status: "ok", createdAt: "2026-08-10" }] },
    { preisEurL: 1.8, fahrzeuge: FZ });
    say("verbrauch.sprung", evSprung.map((z) => `${z.kennzeichen}: ${z.messungen} Messung, ${z.km} km`));
    // même km deux fois : intervalle nul
    const evGleich = echterVerbrauch({ ...fuel, belege: [
      { transaktionId: "t1", kmStand: 40000, belegBetrag: 80, status: "ok" },
      { transaktionId: "t2", kmStand: 40000, belegBetrag: 80, status: "ok" }] },
    { preisEurL: 1.8, fahrzeuge: FZ });
    say("verbrauch.gleich", evGleich.map((z) => `${z.kennzeichen}: ${z.messungen} Messung, IST ${z.istVerbrauch}`));

    // ============ 12. LE BELEG QUI MANQUE ============
    say("beleg.ok", belegFehlt({ transaktion: { id: "t1" }, beleg: { status: "ok" } }));
    say("beleg.fehlt", belegFehlt({ transaktion: { id: "t9" }, beleg: null }));
    say("beleg.verlustErfasst", belegFehlt({ transaktion: { id: "t9" }, beleg: null, belegVerlust: true }));
    say("verlust.1x", bvP({ maId: "m1", monat: "2026-08", verlauf: [], istTankManager: true }));
    say("verlust.2x", bvP({ maId: "m1", monat: "2026-08",
      verlauf: [{ maId: "m1", monat: "2026-08" }], istTankManager: true }).grund);
    say("verlust.nichtManager", bvP({ maId: "m1", monat: "2026-08", verlauf: [],
      istTankManager: false }).grund);
    say("storno", stornoKandidaten({ ...fuel, belege: [] }, () => false)
      .map((s) => `${s.maId} ${s.betrag} €`));
    say("storno.schichtZaehlt", stornoKandidaten({ ...fuel, belege: [] }, () => true).length);
    say("offeneZuordnung", offeneZuordnungen({ b1: { automatisch: true, status: "vorschlag" },
      b2: { automatisch: true, status: "freigegeben" }, b3: { automatisch: false } })
      .map((z) => z.belegId));

    // ============ 13. LES FAHRTEN RÉELLES ============
    const f2 = [
      { id: "x1", datum: D, baustelle: ZIEL, fahrerId: "m1", fahrerName: "Anna", plaetze: 8,
        mitfahrer: [{ maId: "m2", name: "Bertan" }] },
      { id: "x2", datum: D, baustelle: ZIEL, fahrerId: "m3", fahrerName: "Carlos", plaetze: 4,
        mitfahrer: [] },
    ];
    say("leerfahrt", leerfahrten(f2, D).map((l) => l.text));
    say("zusammenlegen", zusammenlegungsVorschlaege(f2, D).map((z) => z.text + ` — spart ${z.einsparung} Auto`));
    say("doppelFahrer", doppelFahrer([...f2, { id: "x3", datum: D, baustelle: "Anderswo",
      fahrerId: "m9", fahrerName: "Gustav", mitfahrer: [{ maId: "m2", name: "Bertan" }] }], D)
      .map((d) => `${d.name} in ${d.baustellen.join(" + ")}`));
    say("freiePlaetze", `${freiePlaetze(f2[0])} frei · überbelegt ${ueberbelegt({ ...f2[0], plaetze: 0 })}`);
    say("fahrtFehler.ohneFahrer", fahrtFehler({ datum: D, baustelle: ZIEL }));
    say("fahrtFehler.ok", fahrtFehler(f2[0]));
    say("fzSperre.werkstatt", fahrzeugEinsatzFehler({ status: "werkstatt" }));
    say("fzSperre.stillgelegt", fahrzeugEinsatzFehler({ status: "stillgelegt" }));
    say("fzSperre.privat", fahrzeugEinsatzFehler(null));
    say("sitze", `bus ${sitzplaetze({ typ: "bus" })} · auto ${sitzplaetze({ typ: "auto" })} · gesetzt ${sitzplaetze({ sitze: 5 })}`);

    // ============ 14. STATISTIK DU MODULE ============
    const stat = fgStatistik([
      { ...fgOk, durchgefuehrt: true },
      { ...fg2, durchgefuehrt: false },
      { id: "fg3", datum: D, baustelle: ZIEL, status: "Abgelehnt",
        ablehnGrund: "Mitfahrer lehnt ab — private Termine nach der Schicht" },
      { id: "fg4", datum: D, baustelle: ZIEL, status: "Abgelehnt",
        ablehnGrund: "Fahrer lehnt ab — braucht sein Auto für Arzttermin" },
      { id: "fg5", datum: D, baustelle: ZIEL, status: "Problem" },
      { id: "fg6", datum: D, baustelle: ZIEL, status: "Beendet" },
    ], an.vorschlaege);
    say("stat", `vorgeschlagen ${stat.vorgeschlagen} · bestätigt ${stat.bestaetigt} · abgelehnt ${stat.abgelehnt} · Problem ${stat.problem} · beendet ${stat.beendet} · Autos vermieden ${stat.fahrzeugeVermieden} · Auslastung ${stat.auslastung}`);
    say("stat.geschaetzt", `${stat.geschaetzt.km} km · ${stat.geschaetzt.liter} L · ${stat.geschaetzt.betrag} €`);
    say("stat.real", `${stat.bestaetigtReal.km} km · ${stat.bestaetigtReal.liter} L · ${stat.bestaetigtReal.betrag} €`);
    say("stat.ablehnGruende", stat.ablehnGruende);
    say("stat.jeBaustelle", stat.jeBaustelle);

    // ============ 15. L'INDICATEUR PAR MITARBEITER ============
    for (const m of MA) say("fgStatus." + m.name,
      maFgStatusAm({ fahrgemeinschaften: [fgOk], vorschlaege: an.vorschlaege,
        maIdOderName: m.id, datum: D, baustelle: ZIEL }).stufe);
    say("fgStatus.problem", maFgStatusAm({ fahrgemeinschaften: [{ ...fgOk, status: "Problem" }],
      maIdOderName: "m1", datum: D, baustelle: ZIEL }).stufe);

    // ============ 16. ÉCONOMIE NÉGATIVE / SEUIL ============
    say("ersparnis.negativ", ersparnisRechnen({ kmReferenz: 60, kmFahrgemeinschaft: 130 }));
    const sN = scoreRechnen({ umweg: 25, gleicheZeit: true, auslastung: 0.25 });
    say("score.grosserUmweg", `${sN.summe} ${sN.stufe} :: ${sN.punkte.map((p) => p.p + " " + p.grund).join(" | ")}`);

    // ============ 17. L'APP AUTOUR : la semaine complète ============
    const week = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1], anr: "A-4711",
      leute: [{ funktion: "150 SA", gemeldet: "Anna" },
        { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = {
      KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } },
    };
    const r = await radiographie(week, { conf2, fahrzeuge: FZ, unterkuenfte: UK });
    say("app.einsatz", `${r.einsatzplanung.anzahl} Einsätze · ${r.einsatzplanung.namen} · zählt ${r.einsatzplanung.zaehlt} · unbestätigt ${r.einsatzplanung.unbestaetigt}`);
    say("app.lohn", r.lohn);
    say("app.bestaetigung", r.bestaetigung);
    say("app.durchfuehrung", r.durchfuehrung);
    say("app.ln", r.ln);
    say("app.rechnung", r.rechnung);
    say("app.projekte", r.projekte);
    say("app.statistik", r.statistik);
    say("app.statistikDetail", r.statistikDetail);
    say("app.material", r.material);
    say("app.materialQr", r.materialQr);
    say("app.fahrgemeinschaft", r.fahrgemeinschaft);
    say("app.fuhrpark", r.fuhrpark);
    say("app.abschluss", r.abschluss);
    say("app.chat", r.chat);
    say("app.sync", r.sync);
    say("app.ruhig", r.ruhig);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ============ 18. LES DROITS ============
    say("recht.fahrgemeinschaft", rechte("fahrgemeinschaft"));
    say("recht.kraftstoff", rechte("kraftstoff"));
    say("recht.fuhrpark", rechte("fuhrpark"));

    console.log("###G04###\n" + L.join("\n") + "\n###END###");
    expect(an.vorschlaege.length).toBeGreaterThan(0);
  });
});
