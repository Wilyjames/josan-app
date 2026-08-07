// ============================================================
//  G13 — STORNO, LÖSCHUNG, AUSFALL.
//  Mardi 11.08.2026, Fulda Hbf, 3 personnes, tout est déjà engagé :
//  confirmé, 69,37 € d'avance versée, 4 ATWS sortis, logement payé,
//  covoiturage validé, LN demandé, paie provisoire calculée.
//  Puis : la Schicht tombe.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG, SD, PROJEKT } from "./_radiographie.js";
import { weekEinsaetze, aktiveBaustellenNamen, setBestaetigungsTor } from "../lib/woche.js";
import { statusWirkung } from "../lib/lohn.js";
import { berechneLohnMonat, zaehltMit } from "../modules/lohn/logic.js";
import { wochenStatus, wKey, sKey } from "../modules/bestaetigung/logic.js";
import { wirkungVon, dwKey, dsKey } from "../modules/durchfuehrung/logic.js";
import { lnRelevant, lnKey } from "../modules/ln/logic.js";
import { lnManagementListe, lnBaustellenboxen } from "../modules/ln/management.js";
import { baustellenDerWoche, rechnungAbgleich } from "../modules/ln/rechnung.js";
import { projektIst } from "../modules/projekte/logic.js";
import { rueckzahlungsFaelle, RUECKZAHLUNG_GRUND, stornoKandidaten } from "../modules/kraftstoff/logic.js";
import { keinMaterialAusgang, stornoMaterial, materialVerlauf, geplanteAusgabe, artikelStand } from "../modules/material/logic.js";
import { fgWirksam, fgAktualitaet } from "../modules/fahrgemeinschaft/logic.js";
import { aufteilungJeBaustelle, kapazitaetsBilanz } from "../modules/unterkunft/logic.js";
import { abschlussPruefung } from "../modules/abschluss/logic.js";

const P = (x) => JSON.stringify(x);
const MONAT = "2026-08";
const B = "Fulda Hbf";

const woche = (status = "") => ({
  tag: "KW33", monday: MONTAG,
  blocks: [{ addr: "Bahnhofstr. 1", titles: [B, B, "", "", "", "", ""], rechnr: "",
    days: [{ uhrzeit: "07:00-16:00", kunde: "DB", anr: "A-4711", pnr: "PR-100" },
      { uhrzeit: "07:00-16:00", kunde: "DB", anr: "A-4711", pnr: "PR-100", status }, {}, {}, {}, {}, {}],
    pers: [
      { perDay: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Anna" }, {}, {}, {}, {}, {}] },
      { perDay: [{ funktion: "150 SA", gemeldet: "Bertan" }, { funktion: "150 SA", gemeldet: "Bertan" }, {}, {}, {}, {}, {}] },
      { perDay: [{ funktion: "100 SI", gemeldet: "Carlos" }, { funktion: "100 SI", gemeldet: "Carlos" }, {}, {}, {}, {}, {}] },
    ],
    mat: [{ name: "ATWS-Signalgeber", menge: 4, artikelId: "i1" }] }],
});
const dat = (w) => weekEinsaetze(w).map((e) => ({ ...e, weekTag: "KW33",
  date: new Date(new Date(MONTAG + "T08:00:00").getTime() + e.tag * 86400000) }));

const INV = [{ id: "i1", name: "ATWS-Signalgeber", bestand: 12, mindest: 4, preis: 850 }];
const BEW = [{ id: "b1", artikelId: "i1", typ: "ausgabe", menge: 4, baustelle: B,
  empfaenger: "Anna", ts: "2026-08-11T05:00:00Z", uebergabeArt: "direkt", empfangBestaetigt: true }];
const UK = [{ id: "u1", name: "Pension Nord", adresse: "x", plaetze: 10, kostenMonat: 3000, status: "Aktiv" }];
const ZUO = [{ id: "z1", unterkunftId: "u1", baustelle: B, von: "2026-08-01", bis: "2026-08-31",
  geplant: 3, tatsaechlich: 3 }];
const ANFR = ["m1", "m2", "m3"].map((id, i) => ({ id: "a" + i, maId: id,
  name: ["Anna", "Bertan", "Carlos"][i], status: "ausgezahlt", betragFreigegeben: 69.37,
  schichtId: `KW33_0_1_${i}`, datum: "2026-08-11" }));
const FG = { id: "fg1", datum: "2026-08-11", baustelle: B, status: "Bestätigt",
  fahrer: { maId: "m1", name: "Anna" }, fahrzeugId: "f1", plaetze: 8,
  mitfahrer: [{ maId: "m2", name: "Bertan" }, { maId: "m3", name: "Carlos" }] };

describe("G13", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setBestaetigungsTor(null);

    const ETATS = ["", "Erfolgreich", "Problem", "Ausfallschicht",
      "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Storniert"];

    // ---------- 1. LE PLAN ----------
    for (const st of ETATS) {
      const w = woche(st);
      const E = weekEinsaetze(w);
      const mardi = E.filter((e) => e.tag === 1);
      say("plan." + (st || "leer"), `${E.length} Einsätze · Dienstag zählt ${mardi.map((e) => e.wirk.zaehlt)} · Label "${mardi[0].wirk.label || "—"}" · aktive Baustellen ${P(aktiveBaustellenNamen([w]))}`);
    }

    // ---------- 2. LA CONFIRMATION ----------
    const conf2 = {};
    for (const n of ["Anna", "Bertan", "Carlos"]) conf2[wKey("KW33", n)] = { schichten: {} };
    const E0 = weekEinsaetze(woche(""));
    for (const e of E0) conf2[wKey("KW33", e.name)].schichten[sKey(e)] = { st: "bestaetigt", ts: "2026-08-09T10:00:00Z" };
    for (const st of ["", "Storniert", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt"]) {
      const w = woche(st);
      const m = wochenStatus(w, {}, conf2);
      const E = weekEinsaetze(w);
      say("bestaetigung." + (st || "leer"), E.map((e) => `d${e.tag}:${(m.get(e.id) || {}).st || "AUS DER LISTE"}`).join(" "));
    }

    // ---------- 3. LA PAIE ----------
    for (const st of ETATS) {
      const r = berechneLohnMonat({ einsaetze: dat(woche(st)), sd: SD, konfig: {}, monat: MONAT });
      say("lohn." + (st || "leer"), `${r.summe.count} Schichten · ${Math.round(r.summe.brutto * 100) / 100} EUR · Ausfallmin ${r.summe.ausfallMin}`);
    }
    say("lohn.konstatNichtDurchgefuehrt", (() => {
      const e = dat(woche("")).map((x) => (x.tag === 1 ? { ...x, wirk: wirkungVon("nicht_durchgefuehrt") } : x));
      const r = berechneLohnMonat({ einsaetze: e, sd: SD, konfig: {}, monat: MONAT });
      return `${r.summe.count} Schichten · ${Math.round(r.summe.brutto * 100) / 100} EUR`;
    })());

    // ---------- 4. LE LN ----------
    for (const st of ETATS) {
      const w = woche(st);
      const E = weekEinsaetze(w).filter((e) => e.tag === 1);
      const liste = lnManagementListe(w, {}, SD).filter((z) => z.tag === 1);
      say("ln." + (st || "leer"), `relevant ${E.map((e) => lnRelevant(e))} · nachweisPflichtig ${liste.map((z) => z.nachweisPflichtig)} · Boxen ${lnBaustellenboxen(w, {}, SD).length}`);
    }

    // ---------- 5. LA FACTURE ET LE PROJET ----------
    for (const st of ETATS) {
      const w = woche(st);
      const i = projektIst({ weeks: [w], projekt: PROJEKT });
      say("projekt." + (st || "leer"), `${i.schichten} Schichten · ${i.gesamtStunden} h · Ausfälle ${i.ausfaelle.length}`);
    }
    for (const st of ["", "Storniert"]) {
      const w = woche(st);
      say("rechnung." + (st || "leer"), `${baustellenDerWoche(w).length} fakturierbare Baustelle(n) · ${P(rechnungAbgleich(w, { rows: [] }).eintraege.map((e) => e.klasse))}`);
    }

    // ---------- 6. LE CARBURANT DÉJÀ VERSÉ ----------
    for (const st of ETATS) {
      const f = rueckzahlungsFaelle({ anfragen: ANFR, weeks: [woche(st)] });
      say("kraftstoff." + (st || "leer"), f.length ? `${f.length} Rückzahlung(en) · ${f[0].grundLabel} · ${f.reduce((s, x) => s + x.betrag, 0)} EUR` : "keine");
    }
    const wGeloescht = woche(""); const wLeer = { ...wGeloescht, blocks: [] };
    say("kraftstoff.geloescht", rueckzahlungsFaelle({ anfragen: ANFR, weeks: [wLeer] })
      .map((f) => `${f.anfrage.name} ${f.betrag} EUR — ${f.grundLabel}`));
    say("kraftstoff.nameGetauscht", (() => {
      const w = woche(""); w.blocks[0].pers[0].perDay[1] = { funktion: "150 SA", gemeldet: "Zoe" };
      return rueckzahlungsFaelle({ anfragen: ANFR, weeks: [w] }).map((f) => `${f.anfrage.name} — ${f.grundLabel}`);
    })());
    say("kraftstoff.gruende", P(RUECKZAHLUNG_GRUND));
    say("kraftstoff.doppelteBuchung", rueckzahlungsFaelle({ anfragen: ANFR, weeks: [woche("Storniert")],
      rueckzahlungen: ANFR.map((a) => ({ anfrageId: a.id, status: "offen" })) }).length);
    say("kraftstoff.stornoStorniert", rueckzahlungsFaelle({ anfragen: ANFR, weeks: [woche("Storniert")],
      rueckzahlungen: ANFR.map((a) => ({ anfrageId: a.id, status: "storniert" })) }).length);
    say("kraftstoff.nochNichtBezahlt", rueckzahlungsFaelle({
      anfragen: ANFR.map((a) => ({ ...a, status: "eingereicht" })), weeks: [woche("Storniert")] }).length);

    // ---------- 7. LE MATÉRIEL DÉJÀ SORTI ----------
    say("material.regel", ETATS.map((st) => `${st || "leer"}:${keinMaterialAusgang(st)}`).join(" "));
    for (const st of ["", "Storniert", "Ausfallschicht bezahlt"]) {
      const w = woche(st);
      const g = geplanteAusgabe(INV[0], [w], [], new Date("2026-08-11T05:00:00"));
      say("material.geplant." + (st || "leer"), g ? `${g.menge} auszugeben am ${g.dateIso}` : "nichts");
    }
    say("material.schonDraussen", P(artikelStand(INV[0], BEW)));
    say("material.stornoListe", stornoMaterial(materialVerlauf([woche("Storniert")]))
      .map((v) => `${v.name} x${v.menge} (${v.dayStatus})`));
    say("material.kommtNichtZurueck", "Storno holt kein Material zurueck — es bleibt draussen: "
      + artikelStand(INV[0], BEW).draussen + " Stueck");

    // ---------- 8. LE COVOITURAGE ----------
    for (const st of ETATS) say("fg.wirksam." + (st || "leer"), fgWirksam(FG, st));
    say("fg.nurVorschlag", fgWirksam({ ...FG, status: "Vorschlag" }, ""));
    say("fg.aktualitaet.storniert", fgAktualitaet(FG, {
      eintraege: weekEinsaetze(woche("Storniert")).filter((e) => e.tag === 1)
        .map((e) => ({ name: e.name, baustelle: e.baustelle, status: "Storniert" })),
      fahrzeuge: [{ id: "f1", status: "aktiv" }] }).map((p) => p.text));

    // ---------- 9. LE LOGEMENT DÉJÀ PAYÉ ----------
    for (const st of ["", "Storniert"]) {
      const auf = aufteilungJeBaustelle({ unterkunft: UK[0], zuordnungen: ZUO, monat: MONAT });
      say("unterkunft." + (st || "leer"), `Monat ${auf.betragMonat} EUR · Teile ${P(auf.teile.map((t) => t.betrag))} · Leerstand ${auf.leerstand.betrag} EUR · belegt ${kapazitaetsBilanz(UK[0], ZUO, new Date("2026-08-11")).tatsaechlich}/10`);
    }
    say("unterkunft.regel", "Die Miete des Monats ist bezahlt — ein Storno holt sie nicht zurueck");

    // ---------- 10. LA CLÔTURE ----------
    for (const st of ["", "Storniert", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt"]) {
      const e = dat(woche(st));
      const map = new Map(e.map((x) => [x.id, { st: "bestaetigt" }]));
      const p = abschlussPruefung({ einsaetze: e, statusMap: map,
        lnState: { [lnKey("KW33", 0, 0)]: { st: "geprueft" }, [lnKey("KW33", 0, 1)]: { st: "geprueft" } },
        monat: MONAT });
      say("abschluss." + (st || "leer"), `Einsätze im Monat ${p.einsaetze} · bereit ${p.bereit} · offen ${p.offenGesamt}`);
    }

    // ---------- 11. LE DOUBLE STORNO ET LA RESTAURATION ----------
    const wS = woche("Storniert");
    say("doppelStorno", `${statusWirkung("Storniert").label} -> zweimal storniert bleibt ${statusWirkung(wS.blocks[0].days[1].status).label}`);
    const wRestauriert = woche("");
    say("restauration", `nach Wiederherstellung: ${berechneLohnMonat({ einsaetze: dat(wRestauriert), sd: SD, konfig: {}, monat: MONAT }).summe.count} Schichten · ${Math.round(berechneLohnMonat({ einsaetze: dat(wRestauriert), sd: SD, konfig: {}, monat: MONAT }).summe.brutto * 100) / 100} EUR`);
    say("problemWirdErfolg", `Problem ${P(statusWirkung("Problem"))} -> Erfolgreich ${P(statusWirkung("Erfolgreich"))}`);
    say("ausfallOffen", `"Ausfallschicht" allein: ${P(statusWirkung("Ausfallschicht"))}`);

    // ---------- 12. L'APP AUTOUR : la semaine AVEC le storno ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const c2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const rVor = await radiographie(wk, { conf2: c2, material: { inventar: INV, bewegungen: BEW }, unterkuenfte: UK });
    const wkS = JSON.parse(JSON.stringify(wk)); wkS.blocks[0].days[1].status = "Storniert";
    const rNach = await radiographie(wkS, { conf2: c2, material: { inventar: INV, bewegungen: BEW }, unterkuenfte: UK });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) {
      say("vor." + k, rVor[k]);
      say("nach." + k, rNach[k]);
    }
    for (const k of Object.keys(rVor.profil)) {
      say("profilVor." + k, rVor.profil[k]);
      say("profilNach." + k, rNach.profil[k]);
    }
    say("dispoVor", rVor.dispo); say("dispoNach", rNach.dispo);

    // ---------- 13. LES DROITS ----------
    say("recht.plan", rechte("plan"));
    say("recht.durchfuehrung", rechte("durchfuehrung"));
    say("recht.abschluss", rechte("abschluss"));

    console.log("###G13###\n" + L.join("\n") + "\n###END###");
    expect(ETATS.length).toBe(7);
  });
});
