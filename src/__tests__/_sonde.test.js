// ============================================================
//  G19 — LA PANNE. Mardi 11.08.2026, 06:15, Kaiserslautern.
//  Le KL-JS 100 (Vivaro, 8 places) ne démarre pas. À bord :
//  Anna au volant, Bertan et Carlos passagers, 4 ATWS dans le
//  coffre, 69,37 € d'avance carburant déjà versés, et une Schicht
//  confirmée à Fulda pour 07:00. Ce véhicule est déjà tombé
//  deux fois ce trimestre et buvait 11,1 L/100 la semaine dernière.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG } from "./_radiographie.js";
import {
  FAHRZEUG_STATUS, statusInfo, tuevInfo, fahrzeugNutzungssperre,
  VERBRAUCH_STANDARD, effektiverVerbrauch, fahrzeugFehler, kennzeichenNorm,
  fahrzeugFuerMitarbeiterAm, mitarbeiterFuerFahrzeugAm, listeFuerAnfrage,
  WARTUNG_WARNUNG, tuevWartungInfo, wartungFaellig, EREIGNIS_TYPEN,
  ereignisTypLabel, ereignisTypInfo, ereignisFehler, ereignisseAngereichert,
  ereignisseKosten, KFZ_KOSTEN_ART, kfzKostenArtLabel, kfzKostenSumme,
  kfzKostenNachArt, kfzKostenNachFahrzeug, fahrtenJeFahrzeug, fuehrerscheinStatus,
} from "../modules/fuhrpark/logic.js";
import { fahrzeugEinsatzFehler, fgAktualitaet, fgAnalyse, fgWirksam,
  FAHRT_GESPERRTE_STATUS } from "../modules/fahrgemeinschaft/logic.js";
import { echterVerbrauch, verbrauchAbweichung, rueckzahlungsFaelle } from "../modules/kraftstoff/logic.js";
import { artikelStand, letzterEmpfaenger } from "../modules/material/logic.js";
import { statusWirkung } from "../lib/lohn.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { weekEinsaetze, setBestaetigungsTor } from "../lib/woche.js";
import { SD } from "./_radiographie.js";

const P = (x) => JSON.stringify(x);
const D = "2026-08-11";
const HEUTE = new Date("2026-08-11T06:15:00");
const MONAT = "2026-08";
const B = "Fulda Hbf";

const FZ = [
  { id: "f1", kennzeichen: "KL-JS 100", name: "Opel Vivaro", typ: "bus", sitze: 8,
    verbrauch: 8.2, status: "verfuegbar", tuevBis: "2027-05-31", wartungBis: "2026-10-15" },
  { id: "f2", kennzeichen: "KL-JS 200", name: "Opel Vivaro", typ: "bus", sitze: 8,
    verbrauch: 8.2, status: "verfuegbar", tuevBis: "2026-08-05", wartungBis: "2027-01-01" },
  { id: "f3", kennzeichen: "KL-JS 300", name: "Caddy", typ: "auto", sitze: 4,
    verbrauch: 6.4, status: "werkstatt", tuevBis: "2027-09-30" },
];
const ZUO = [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", von: "2026-01-01", bis: "" }];
const FS = { m1: { nummer: "A1", gueltigBis: "2031-01-01" },
  m2: { nummer: "B2", gueltigBis: "2030-06-30" },
  m3: { nummer: "C3", gueltigBis: "2026-08-09" } };

const woche = (status = "") => ({
  tag: "KW33", monday: MONTAG,
  blocks: [{ addr: "x", titles: [B, B, "", "", "", "", ""],
    days: [{}, { uhrzeit: "07:00-16:00", kunde: "DB", anr: "A-4711", pnr: "PR-100", status }, {}, {}, {}, {}, {}],
    pers: [
      { perDay: [{}, { funktion: "150 SA", gemeldet: "Anna" }, {}, {}, {}, {}, {}] },
      { perDay: [{}, { funktion: "150 SA", gemeldet: "Bertan" }, {}, {}, {}, {}, {}] },
      { perDay: [{}, { funktion: "100 SI", gemeldet: "Carlos" }, {}, {}, {}, {}, {}] }],
    mat: [{ name: "ATWS-Signalgeber", menge: 4, artikelId: "i1" }] }],
});
const dat = (w) => weekEinsaetze(w).map((e) => ({ ...e, weekTag: "KW33",
  date: new Date(new Date(MONTAG + "T08:00:00").getTime() + e.tag * 86400000) }));

const FG = { id: "fg1", datum: D, baustelle: B, status: "Bestätigt",
  fahrer: { maId: "m1", name: "Anna" }, fahrzeugId: "f1", plaetze: 8,
  mitfahrer: [{ maId: "m2", name: "Bertan" }, { maId: "m3", name: "Carlos" }] };
const ANFR = ["m1", "m2", "m3"].map((id, i) => ({ id: "a" + i, maId: id,
  name: ["Anna", "Bertan", "Carlos"][i], status: "ausgezahlt", betragFreigegeben: 69.37,
  schichtId: `KW33_0_1_${i}`, datum: D }));

describe("G19", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setBestaetigungsTor(null);

    // ---------- 1. LE VÉHICULE TOMBE ----------
    say("statusListe", FAHRZEUG_STATUS);
    for (const s of FAHRZEUG_STATUS) say("status." + s, P(statusInfo(s)));
    const kaputt = { ...FZ[0], status: "werkstatt" };
    say("sperre.werkstatt", fahrzeugEinsatzFehler(kaputt));
    say("sperre.stillgelegt", fahrzeugEinsatzFehler({ ...FZ[0], status: "stillgelegt" }));
    say("sperre.verfuegbar", fahrzeugEinsatzFehler(FZ[0]));
    say("sperre.gesperrteStatus", P(FAHRT_GESPERRTE_STATUS));
    say("nutzungssperre.tuevAbgelaufen", fahrzeugNutzungssperre(FZ[1], HEUTE));
    say("nutzungssperre.tuevOk", fahrzeugNutzungssperre(FZ[0], HEUTE));
    say("tuev.abgelaufen", P(tuevInfo(FZ[1].tuevBis, HEUTE)));
    say("tuev.ok", P(tuevInfo(FZ[0].tuevBis, HEUTE)));

    // ---------- 2. LE COVOITURAGE APPREND LA PANNE ----------
    say("fg.vorher", `${fgWirksam(FG, "")} · Fahrer ${FG.fahrer.name} · ${FG.mitfahrer.length} Mitfahrer`);
    const eintraege = weekEinsaetze(woche()).filter((e) => e.tag === 1)
      .map((e) => ({ name: e.name, baustelle: e.baustelle, von: e.von, bis: e.bis, status: "" }));
    say("fg.nachPanne", fgAktualitaet(FG, { eintraege,
      fahrzeuge: [kaputt, FZ[1], FZ[2]], fuehrerscheine: FS }).map((p) => `${p.typ}: ${p.text}`));
    say("fg.nachPanneUndTuev", fgAktualitaet({ ...FG, fahrzeugId: "f2" }, { eintraege,
      fahrzeuge: FZ, sperreFn: (f) => fahrzeugNutzungssperre(f, HEUTE) }).map((p) => p.text));
    say("fg.fahrzeugWeg", fgAktualitaet(FG, { eintraege, fahrzeuge: [FZ[1]] }).map((p) => p.text));

    // ---------- 3. LE VÉHICULE DE REMPLACEMENT ----------
    const dist = (a, b) => (a === b ? 0 : 35);
    const MA = [{ id: "m1", name: "Anna", start: "Kaiserstr. 5, 67655 Kaiserslautern" },
      { id: "m2", name: "Bertan", start: "Kaiserstr. 5, 67655 Kaiserslautern" },
      { id: "m3", name: "Carlos", start: "Kaiserstr. 5, 67655 Kaiserslautern" }];
    const ein = weekEinsaetze(woche()).filter((e) => e.tag === 1)
      .map((e) => ({ maId: { Anna: "m1", Bertan: "m2", Carlos: "m3" }[e.name], name: e.name,
        von: e.von, bis: e.bis, baustelle: B }));
    const ersatzOk = fgAnalyse({ datum: D, baustelle: B, baustellenAdr: B, eintraege: ein,
      mitarbeiter: MA, fuehrerscheine: FS,
      zuordnungen: [{ id: "z9", fahrzeugId: "f2", mitarbeiterId: "m1", von: "2026-01-01", bis: "" }],
      fahrzeuge: FZ, dist });
    say("ersatz.vorhanden", ersatzOk.vorschlaege.map((v) => `${v.fahrer.name} mit ${v.kennzeichen} (${v.plaetze}P) + ${v.mitfahrer.map((m) => m.name)}`));
    const ersatzKeiner = fgAnalyse({ datum: D, baustelle: B, baustellenAdr: B, eintraege: ein,
      mitarbeiter: MA, fuehrerscheine: FS,
      zuordnungen: [{ id: "z9", fahrzeugId: "f1", mitarbeiterId: "m1", von: "2026-01-01", bis: "" }],
      fahrzeuge: [kaputt, FZ[2]], dist });
    say("ersatz.keiner", `${ersatzKeiner.vorschlaege.length} Vorschlag · ohneFahrer ${P(ersatzKeiner.ohneFahrer.map((o) => o.grund))}`);
    // le passager devient conducteur
    const passagierFaehrt = fgAnalyse({ datum: D, baustelle: B, baustellenAdr: B, eintraege: ein,
      mitarbeiter: MA, fuehrerscheine: FS,
      zuordnungen: [{ id: "z8", fahrzeugId: "f2", mitarbeiterId: "m2", von: "2026-01-01", bis: "" }],
      fahrzeuge: [kaputt, FZ[1]], dist });
    say("ersatz.passagierWirdFahrer", passagierFaehrt.vorschlaege.map((v) => `${v.fahrer.name} faehrt jetzt (${v.kennzeichen})`));
    // conducteur indisponible mais véhicule dispo
    const ohneFahrer = fgAnalyse({ datum: D, baustelle: B, baustellenAdr: B, eintraege: ein,
      mitarbeiter: MA, fuehrerscheine: { m3: FS.m3 },
      zuordnungen: [{ id: "z7", fahrzeugId: "f2", mitarbeiterId: "m3", von: "2026-01-01", bis: "" }],
      fahrzeuge: FZ, dist });
    say("ersatz.fahrerSchein abgelaufen", `${ohneFahrer.vorschlaege.length} Vorschlag · ${P(ohneFahrer.ohneFahrer.map((o) => o.grund))}`);
    // le groupe éclate en deux voitures
    const zweiAutos = fgAnalyse({ datum: D, baustelle: B, baustellenAdr: B, eintraege: ein,
      mitarbeiter: MA, fuehrerscheine: FS,
      zuordnungen: [{ id: "za", fahrzeugId: "f3", mitarbeiterId: "m1", von: "2026-01-01", bis: "" }],
      fahrzeuge: [{ ...FZ[2], status: "verfuegbar", sitze: 1 }], dist });
    say("ersatz.zweiAutos", zweiAutos.vorschlaege.map((v) => `Auto ${v.fahrzeugNr}: ${v.fahrer.name} + ${v.mitfahrer.length} · ${v.hinweis || "alle drin"}`));
    say("listeFuerAnfrage", listeFuerAnfrage([kaputt, FZ[1], FZ[2]]).map((f) => `${f.kennzeichen} ${f.gesperrt ? "GESPERRT: " + f.gesperrt : "nutzbar"}`));

    // ---------- 4. L'ARGENT ET LE MATÉRIEL DÉJÀ PARTIS ----------
    const BEW = [{ id: "b1", artikelId: "i1", typ: "ausgabe", menge: 4, baustelle: B,
      empfaenger: "Anna", ts: "2026-08-10T18:00:00Z", uebergabeArt: "direkt", empfangBestaetigt: true }];
    const INV = { id: "i1", name: "ATWS-Signalgeber", bestand: 12 };
    say("material.imKaputtenAuto", P(artikelStand(INV, BEW)));
    say("material.beiWem", P(letzterEmpfaenger(BEW, "i1", B) || null).slice(0, 60));
    say("material.regel", "Die Panne holt nichts zurueck — 4 ATWS bleiben im Wagen, sie muessen umgeladen werden");
    for (const st of ["", "Problem", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Storniert"]) {
      const f = rueckzahlungsFaelle({ anfragen: ANFR, weeks: [woche(st)] });
      say("kraftstoff." + (st || "faehrt trotzdem"), f.length
        ? `${f.length} Rueckzahlung(en) · ${f[0].grundLabel} · ${f.reduce((s, x) => s + x.betrag, 0)} EUR` : "keine");
    }

    // ---------- 5. LA SCHICHT ----------
    for (const st of ["", "Problem", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Storniert"]) {
      const r = berechneLohnMonat({ einsaetze: dat(woche(st)), sd: SD, konfig: {}, monat: MONAT });
      const w = statusWirkung(st);
      say("schicht." + (st || "verspaetet aber gefahren"),
        `${r.summe.count} bezahlt · ${Math.round(r.summe.brutto * 100) / 100} EUR · ${w.label || "normal"} · Kraftstoff ${w.fuel}`);
    }

    // ---------- 6. L'ÉVÉNEMENT ENREGISTRÉ ----------
    say("ereignisTypen", EREIGNIS_TYPEN.map((t) => `${t}=${ereignisTypLabel(t)}`));
    say("ereignisTypInfo", EREIGNIS_TYPEN.map((t) => `${t}:${P(ereignisTypInfo(t))}`).slice(0, 3));
    say("ereignis.ohneFahrzeug", ereignisFehler({ typ: "panne", datum: D }));
    say("ereignis.ohneTyp", ereignisFehler({ fahrzeugId: "f1", datum: D }));
    say("ereignis.ok", ereignisFehler({ fahrzeugId: "f1", typ: "panne", datum: D, beschreibung: "springt nicht an" }));
    const EREIG = [
      { id: "e1", fahrzeugId: "f1", typ: "panne", datum: "2026-06-12", kosten: 480, beschreibung: "Anlasser" },
      { id: "e2", fahrzeugId: "f1", typ: "panne", datum: "2026-07-20", kosten: 320, beschreibung: "Batterie" },
      { id: "e3", fahrzeugId: "f1", typ: "panne", datum: D, kosten: 2400, beschreibung: "springt nicht an — Motor" },
      { id: "e4", fahrzeugId: "f2", typ: "unfall", datum: "2026-05-02", kosten: 1800, beschreibung: "Parkschaden" },
    ];
    say("ereignisse.angereichert", ereignisseAngereichert(EREIG, FZ)
      .map((e) => `${e.kennzeichen || e.fahrzeugId} · ${e.typLabel || e.typ} · ${e.datum} · ${e.kosten} EUR`));
    say("ereignisse.kosten", ereignisseKosten(EREIG));
    say("ereignisse.wiederholt", `KL-JS 100: ${EREIG.filter((e) => e.fahrzeugId === "f1" && e.typ === "panne").length} Pannen in 3 Monaten, zusammen ${EREIG.filter((e) => e.fahrzeugId === "f1").reduce((s, e) => s + e.kosten, 0)} EUR`);

    // ---------- 7. LA CONSOMMATION AVANT LA PANNE ----------
    const fuel = { anfragen: [{ id: "a1", fahrzeugId: "f1" }, { id: "a2", fahrzeugId: "f1" }],
      transaktionen: [{ id: "t1", anfrageId: "a1" }, { id: "t2", anfrageId: "a2" }],
      belege: [{ transaktionId: "t1", kmStand: 40000, belegBetrag: 80, createdAt: "2026-08-03" },
        { transaktionId: "t2", kmStand: 40400, belegBetrag: 80, createdAt: "2026-08-10" }] };
    const ev = echterVerbrauch(fuel, { preisEurL: 1.8, fahrzeuge: FZ })[0];
    say("verbrauch", `${ev.kennzeichen}: ${ev.km} km · IST ${ev.istVerbrauch} L/100 (Soll ${ev.sollVerbrauch})`);
    say("verbrauch.abweichung", P(verbrauchAbweichung(ev)));
    say("verbrauch.warnung", "11,1 L/100 statt 8,2 = +35 % — das Zeichen VOR der Panne");

    // ---------- 8. L'ENTRETIEN ET LE COÛT ----------
    say("wartungWarnung", P(WARTUNG_WARNUNG));
    say("wartung.faellig", wartungFaellig(FZ, HEUTE).map((f) => `${f.kennzeichen || f.fahrzeugId}: ${f.grund || f.typ || P(f)}`));
    for (const f of FZ) say("tuevWartung." + f.kennzeichen, P(tuevWartungInfo(f.tuevBis, HEUTE)));
    say("kostenArten", KFZ_KOSTEN_ART.map((a) => `${a}=${kfzKostenArtLabel(a)}`));
    const KOSTEN = [
      { id: "k1", fahrzeugId: "f1", art: "reparatur", betrag: 2400, datum: D },
      { id: "k2", fahrzeugId: "f1", art: "versicherung", betrag: 620, datum: "2026-01-15" },
      { id: "k3", fahrzeugId: "f1", art: "leasing", betrag: 380, datum: "2026-08-01" },
      { id: "k4", fahrzeugId: "f2", art: "kfz_steuer", betrag: 210, datum: "2026-03-01" },
    ];
    say("kosten.summe", kfzKostenSumme(KOSTEN));
    say("kosten.nachArt", P(kfzKostenNachArt(KOSTEN)));
    say("kosten.nachFahrzeug", P(kfzKostenNachFahrzeug(KOSTEN)));
    say("kosten.f1Gesamt", `KL-JS 100: ${KOSTEN.filter((k) => k.fahrzeugId === "f1").reduce((s, k) => s + k.betrag, 0)} EUR in 2026, davon 2 400 EUR heute`);

    // ---------- 9. LES TRAJETS ET LE VÉHICULE ----------
    say("effektiverVerbrauch.fiche", P(effektiverVerbrauch(FZ[0], {})));
    say("effektiverVerbrauch.ohne", P(effektiverVerbrauch({ typ: "bus" }, {})));
    say("verbrauchStandard", P(VERBRAUCH_STANDARD));
    say("zuordnung.Anna", fahrzeugFuerMitarbeiterAm(ZUO, "m1", D));
    say("zuordnung.werFaehrtF1", P(mitarbeiterFuerFahrzeugAm(ZUO, "f1", D)));
    say("fahrtenJeFahrzeug", P(fahrtenJeFahrzeug([{ id: "x1", datum: D, fahrzeugId: "f1", km: 70 }], FZ)).slice(0, 160));
    say("fahrzeugFehler.ohneKennzeichen", fahrzeugFehler({ typ: "bus" }));
    say("fahrzeugFehler.ok", fahrzeugFehler(FZ[0]));
    say("kennzeichenNorm", `"kl-js 100" -> ${kennzeichenNorm("kl-js 100")}`);
    say("fs.Carlos", P(fuehrerscheinStatus(FS.m3, HEUTE)));

    // ---------- 10. L'APP AUTOUR ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2, fahrzeuge: [kaputt, FZ[1], FZ[2]],
      material: { inventar: [INV], bewegungen: BEW } });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ---------- 11. LES DROITS ----------
    say("recht.fuhrpark", rechte("fuhrpark"));
    say("recht.fahrgemeinschaft", rechte("fahrgemeinschaft"));
    say("recht.kraftstoff", rechte("kraftstoff"));

    console.log("###G19###\n" + L.join("\n") + "\n###END###");
    expect(FZ.length).toBe(3);
  });
});
