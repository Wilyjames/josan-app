// ============================================================
//  G10 — LOHN. Août 2026 : chantier, bureau, AZK, absences,
//  avance, retenue carburant, arrondis, corrections après clôture.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG } from "./_radiographie.js";
import {
  LOHN_KONFIG_DEF, normLohnKonfig, PERIODEN, periodeLabel, periodenKey,
  periodenTitel, monateVerfuegbar, statusMapAlle, istAusfallBezahlt, zaehltMit,
  lohnEinsatz, berechneLohnMonat, maVerlauf, maMonatDetail, zuschlagNamen,
  csvMonat, datevZeilen, csvDatev, rund2,
} from "../modules/lohn/logic.js";
import {
  statusWirkung, ZUSCHLAG_DEF, zuschlaegeFuer, lohnVoll, PAUSENREGEL,
  pauseMinFor, netMinutes, rateFor, zusatzFuer, isSakraFn, maByName,
} from "../lib/lohn.js";
import {
  LOHN_PRUEF_REGELN_STANDARD, lohnAnomalien, gemischteStunden,
  lohnSimulation, lohnErklaerung,
} from "../modules/lohn/pruefassistent.js";
import { NACHWEIS_SAETZE_STANDARD, nachweisSaetze, VMA_STANDARD, vmaRegel } from "../modules/lohn/nachweis.js";
import { bueroMonat, bueroLohnMonat, bueroSoll, ventilation } from "../modules/lohn/buero.js";
import { weekEinsaetze, setBestaetigungsTor } from "../lib/woche.js";

const MONAT = "2026-08";
const P = (x) => JSON.stringify(x);

// Anna 20 €/h de base · Bertan 22 €/h · Carlos taux explicite 24 € en 100 SI
const SD = {
  mitarbeiter: [{ id: "m1", name: "Anna" }, { id: "m2", name: "Bertan" }, { id: "m3", name: "Carlos" }],
  loehne: {
    m1: { std: 20 },
    m2: { std: 22, zusaetze: { 400: 3 } },   // barème INDIVIDUEL ATWS +3
    m3: { "100 SI": 24 },                     // taux explicite, il dit le total
  },
  funktionsZusaetze: { 400: 2, 150: 1 },      // barème global
  zuschlaege: ZUSCHLAG_DEF,
};

const woche = (uhrzeit, status = "", tage = [1], fn = "150 SA", name = "Anna") => ({
  tag: "KW33", monday: MONTAG,
  blocks: [{ addr: "x", titles: ["Fulda Hbf", "Fulda Hbf", "Fulda Hbf", "Fulda Hbf", "Fulda Hbf", "Fulda Hbf", "Fulda Hbf"],
    days: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d)
      ? { uhrzeit, kunde: "DB", anr: "A-4712", pnr: "PR-100", status } : {})),
    pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? { funktion: fn, gemeldet: name } : {})) }],
    mat: [] }],
});
const dat = (w) => weekEinsaetze(w).map((e) => ({ ...e,
  date: new Date(new Date(MONTAG + "T08:00:00").getTime() + e.tag * 86400000), weekTag: "KW33" }));

describe("G10", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setBestaetigungsTor(null);

    // ---------- 1. LES RÈGLES DE BASE ----------
    say("konfig.standard", P(LOHN_KONFIG_DEF));
    say("konfig.norm", P(normLohnKonfig({ rundung: "quatsch", zielStundenWoche: -3 })));
    say("konfig.nurBestaetigt", `defaut ${normLohnKonfig({}).nurBestaetigt} · explizit false ${normLohnKonfig({ nurBestaetigt: false }).nurBestaetigt}`);
    say("pausenleiter", P(PAUSENREGEL));
    say("pause", [300, 480, 540, 600, 660, 780].map((m) => `${m / 60} h -> ${pauseMinFor(m)} min Pause`));
    say("netMinutes", ["07:00-16:00", "07:00-12:00", "22:00-06:00", "07:00-07:00", "07:00-20:00"]
      .map((u) => { const [a, b] = u.split("-"); return `${u} = ${netMinutes(a, b)} min`; }));
    say("perioden", PERIODEN);
    say("periodenKey", PERIODEN.map((p) => `${p}: ${periodenKey(new Date("2026-08-11T08:00:00"), p)}`));

    // ---------- 2. LE TAUX ----------
    say("rate.Anna_150SA", `${rateFor(SD, "m1", "150 SA")} EUR (20 Grund + 1 global)`);
    say("rate.Anna_400ATWS", `${rateFor(SD, "m1", "400 ATWS B")} EUR (20 + 2 global)`);
    say("rate.Bertan_400ATWS", `${rateFor(SD, "m2", "400 ATWS B")} EUR (22 + 3 INDIVIDUEL, nicht 2)`);
    say("rate.Carlos_100SI", `${rateFor(SD, "m3", "100 SI")} EUR (expliziter Satz)`);
    say("rate.Carlos_150SA", `${rateFor(SD, "m3", "150 SA")} EUR (kein Grundlohn -> keine Schaetzung)`);
    say("rate.unbekannt", rateFor(SD, "m9", "150 SA"));
    say("zusatzFuer", `individuell ${zusatzFuer("400 ATWS B", SD.loehne.m2, SD)} · global ${zusatzFuer("400 ATWS B", SD.loehne.m1, SD)}`);
    say("isSakraFn", ["150 SA", "175 SA W", "100 SI", "300 SAS"].map((f) => `${f}:${isSakraFn(f)}`));

    // ---------- 3. LE MOIS SANS ANOMALIE ----------
    const wNormal = woche("07:00-16:00", "", [1, 2, 3]);
    const eNormal = dat(wNormal);
    const r1 = berechneLohnMonat({ einsaetze: eNormal, sd: SD, konfig: {}, monat: MONAT });
    say("normal", `${r1.summe.count} Schichten · ${r1.summe.netMin} min · Grund ${rund2(r1.summe.grund)} · Zuschlaege ${rund2(r1.summe.zuschlagSum)} · Brutto ${rund2(r1.summe.brutto)} EUR`);
    say("normal.zeile", `Anna ${r1.rows[0].count}x · ${r1.rows[0].netMin} min · ${rund2(r1.rows[0].brutto)} EUR · ohne Satz ${r1.rows[0].ohneSatz}`);

    // ---------- 4. LES MAJORATIONS ----------
    say("zuschlagRegeln", ZUSCHLAG_DEF.regeln.map((r) => `${r.name} ${r.proz} % (${r.typ}${r.von ? " " + r.von + "-" + r.bis : ""}) aktiv ${r.aktiv}`));
    const wNacht = woche("22:00-06:00", "", [1]);
    const rNacht = berechneLohnMonat({ einsaetze: dat(wNacht), sd: SD, konfig: {}, monat: MONAT });
    say("nacht", `${rNacht.summe.netMin} min · Grund ${rund2(rNacht.summe.grund)} · Zuschlag ${rund2(rNacht.summe.zuschlagSum)} · Brutto ${rund2(rNacht.summe.brutto)} EUR`);
    say("nacht.detail", P(rNacht.rows[0].zuschlaege));
    const wSonntag = woche("07:00-16:00", "", [6]);
    const rSo = berechneLohnMonat({ einsaetze: dat(wSonntag), sd: SD, konfig: {}, monat: MONAT });
    say("sonntag", `Zuschlag ${rund2(rSo.summe.zuschlagSum)} EUR · ${P(rSo.rows[0].zuschlaege)}`);
    const wSamstag = woche("07:00-16:00", "", [5]);
    say("samstag.regelInaktiv", `Zuschlag ${rund2(berechneLohnMonat({ einsaetze: dat(wSamstag), sd: SD, konfig: {}, monat: MONAT }).summe.zuschlagSum)} EUR`);
    const sdSa = { ...SD, zuschlaege: { ...ZUSCHLAG_DEF, regeln: ZUSCHLAG_DEF.regeln.map((r) => (r.id === "z-sa" ? { ...r, aktiv: true } : r)) } };
    say("samstag.regelAktiv", `Zuschlag ${rund2(berechneLohnMonat({ einsaetze: dat(wSamstag), sd: sdSa, konfig: {}, monat: MONAT }).summe.zuschlagSum)} EUR`);
    // Feiertag : 03.10 tombe hors KW33 — on teste la table
    say("feiertage", ZUSCHLAG_DEF.feiertage);
    say("zuschlagNamen", zuschlagNamen(SD));

    // ---------- 5. LES STATUTS ----------
    for (const st of ["", "Erfolgreich", "Problem", "Ausfallschicht", "Ausfallschicht bezahlt",
      "Ausfallschicht unbezahlt", "Storniert"]) {
      const w2 = woche("07:00-16:00", st, [1]);
      const rr = berechneLohnMonat({ einsaetze: dat(w2), sd: SD, konfig: {}, monat: MONAT });
      say("status." + (st || "leer"), `${rr.summe.count} Schichten · ${rund2(rr.summe.brutto)} EUR · Ausfallmin ${rr.summe.ausfallMin} · wirkung ${statusWirkung(st).label || "normal"}`);
    }
    const wAusfall = woche("22:00-06:00", "Ausfallschicht bezahlt", [1]);
    say("ausfall.ohneZuschlag", `${rund2(berechneLohnMonat({ einsaetze: dat(wAusfall), sd: SD, konfig: {}, monat: MONAT }).summe.brutto)} EUR`);
    say("ausfall.mitZuschlagOption", `${rund2(berechneLohnMonat({ einsaetze: dat(wAusfall), sd: SD, konfig: { ausfallBezahltZuschlaege: true }, monat: MONAT }).summe.brutto)} EUR`);
    say("istAusfallBezahlt", ["Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", ""]
      .map((s) => `${s || "normal"}: ${istAusfallBezahlt({ status: s })}`));

    // ---------- 6. LA CONFIRMATION COMMANDE LA PAIE ----------
    const eB = dat(woche("07:00-16:00", "", [1, 2]));
    const alleOffen = new Map(eB.map((e) => [e.id, { st: "offen" }]));
    const eineBest = new Map(eB.map((e, i) => [e.id, { st: i === 0 ? "bestaetigt" : "offen" }]));
    say("bestaetigt.ohne", `${berechneLohnMonat({ einsaetze: eB, sd: SD, konfig: {}, statusMap: alleOffen, monat: MONAT }).summe.count} Schichten`);
    say("bestaetigt.eine", `${berechneLohnMonat({ einsaetze: eB, sd: SD, konfig: {}, statusMap: eineBest, monat: MONAT }).summe.count} Schichten`);
    say("bestaetigt.optionAus", `${berechneLohnMonat({ einsaetze: eB, sd: SD, konfig: { nurBestaetigt: false }, statusMap: alleOffen, monat: MONAT }).summe.count} Schichten`);
    const eAusfall = dat(woche("07:00-16:00", "Ausfallschicht bezahlt", [1]));
    say("bestaetigt.ausfallTrotzdem", `${berechneLohnMonat({ einsaetze: eAusfall, sd: SD, konfig: {}, statusMap: new Map(eAusfall.map((e) => [e.id, { st: "offen" }])), monat: MONAT }).summe.count} Schicht — Storno nicht mehr bestaetigbar`);
    say("zaehltMit", `normal+offen ${zaehltMit(eB[0], {}, alleOffen)} · normal+bestaetigt ${zaehltMit(eB[0], {}, new Map([[eB[0].id, { st: "bestaetigt" }]]))}`);

    // ---------- 7. LES HEURES RÉELLES (IST) ----------
    const eIst = dat(woche("07:00-16:00", "", [1]));
    const istOk = { [eIst[0].id]: { st: "ok", von: "07:00", bis: "19:00" } };
    const rIst = berechneLohnMonat({ einsaetze: eIst, sd: SD, konfig: {}, ist: istOk, monat: MONAT });
    say("ist.laenger", `${rIst.summe.netMin} min · ${rund2(rIst.summe.brutto)} EUR (Plan waere ${berechneLohnMonat({ einsaetze: eIst, sd: SD, konfig: {}, monat: MONAT }).summe.netMin} min)`);
    say("ist.offen", `${berechneLohnMonat({ einsaetze: eIst, sd: SD, konfig: {}, ist: { [eIst[0].id]: { st: "offen", von: "07:00", bis: "19:00" } }, monat: MONAT }).summe.netMin} min — nicht entschieden, Plan gilt`);
    say("ist.istCount", rIst.rows[0].istCount);
    say("lohnEinsatz", P(lohnEinsatz(SD, {}, eIst[0], null)).slice(0, 200));

    // ---------- 8. L'ARRONDI ----------
    const wKrumm = woche("07:07-16:23", "", [1, 2]);
    for (const mod of ["none", "cent", "euro"]) {
      const rr = berechneLohnMonat({ einsaetze: dat(wKrumm), sd: SD, konfig: { rundung: mod }, monat: MONAT });
      say("rundung." + mod, `${rr.summe.brutto} -> ${rr.summe.bruttoGerundet} EUR`);
    }

    // ---------- 9. LE BUREAU ET L'AZK ----------
    const bueroRows = [
      { id: "b1", maId: "m1", datum: "2026-08-05", von: "09:00", bis: "17:00", stunden: 7.5, notiz: "Buero" },
      { id: "b2", maId: "m1", datum: "2026-08-06", von: "09:00", bis: "13:00", stunden: 4, notiz: "Schulung" },
    ];
    say("bueroMonat", P(bueroMonat(bueroRows, SD, MONAT)));
    say("bueroLohn.ungeprueft", P(bueroLohnMonat(bueroRows, SD, MONAT)));
    say("bueroLohn.geprueft", P(bueroLohnMonat(bueroRows.map((b) => ({ ...b, geprueft: true })), SD, MONAT)));
    say("bueroLohn.fixgehalt", P(bueroLohnMonat(bueroRows.map((b) => ({ ...b, geprueft: true })), SD, MONAT,
      { m1: { modus: "fix", fixgehalt: 2400 } })));
    say("bueroSoll", P(bueroSoll({ stundenTag: 8, stundenWoche: 40, stundenMonat: 173 })));
    say("bueroSoll.ohneRegel", P(bueroSoll({})));
    say("ventilation", P(ventilation({ stunden: 24.75, betrag: 519.75 }, { stunden: 11.5, betrag: 230 })));
    say("nachweisSaetze", P(nachweisSaetze({})));
    say("nachweisSaetze.eigen", P(nachweisSaetze({ nachweisSaetze: { uez: 30 } })));
    say("vma", `${P(vmaRegel({}))} — ab ${VMA_STANDARD.abStunden} h ${VMA_STANDARD.satz} EUR`);
    // D1 : la regle du Feiertag DESACTIVEE — que dit le Nachweis, que paie le Lohn ?
    const sdOhneFei = { ...SD, zuschlaege: { ...ZUSCHLAG_DEF,
      regeln: ZUSCHLAG_DEF.regeln.map((r) => (r.id === "z-fei" ? { ...r, aktiv: false } : r)) } };
    const wFeiertag = { tag: "KW40", monday: "2026-09-28",
      blocks: [{ addr: "x", titles: ["Fulda Hbf", "", "", "", "", "", ""],
        days: [{}, {}, {}, {}, {}, {}, {}], pers: [{ perDay: [{}, {}, {}, {}, {}, {}, {}] }], mat: [] }] };
    wFeiertag.blocks[0].titles[5] = "Fulda Hbf";
    wFeiertag.blocks[0].days[5] = { uhrzeit: "07:00-16:00", kunde: "DB", anr: "A-1", pnr: "PR-100" };
    wFeiertag.blocks[0].pers[0].perDay[5] = { funktion: "150 SA", gemeldet: "Anna" };
    const eFei = weekEinsaetze(wFeiertag).map((e) => ({ ...e,
      date: new Date("2026-10-03T08:00:00"), weekTag: "KW40" }));
    say("D1.lohn_regelAktiv", `${rund2(berechneLohnMonat({ einsaetze: eFei, sd: SD, konfig: {}, monat: "2026-10" }).summe.zuschlagSum)} EUR Zuschlag`);
    say("D1.lohn_regelAus", `${rund2(berechneLohnMonat({ einsaetze: eFei, sd: sdOhneFei, konfig: {}, monat: "2026-10" }).summe.zuschlagSum)} EUR Zuschlag`);
    say("D1.nachweis_regelAktiv", `FZ ${nachweisSaetze(SD).fz} %`);
    say("D1.nachweis_regelAus", `FZ ${nachweisSaetze(sdOhneFei).fz} %`);
    say("D1.nachweis_regelFehltGanz", `FZ ${nachweisSaetze({ zuschlaege: { regeln: [], feiertage: [] } }).fz} %`);
    say("D1.konstante", P(NACHWEIS_SAETZE_STANDARD));

    // ---------- 10. L'ASSISTANT DE CONTRÔLE ----------
    say("pruefRegeln", P(LOHN_PRUEF_REGELN_STANDARD));
    const zeilen = [
      { maId: "m1", name: "Anna", stunden: 24.75, brutto: 528, zuschlaege: 0, schichten: [
        { datum: "2026-08-11", baustelle: "Fulda Hbf", stunden: 8.25, durchgefuehrt: false, bestaetigt: true },
        { datum: "2026-08-12", baustelle: "Fulda Hbf", stunden: 8.25, bestaetigt: false },
        { datum: "2026-08-13", baustelle: "Fulda Hbf", stunden: 8.25 }] },
      { maId: "m2", name: "Bertan", stunden: 30, brutto: 660, zuschlaege: 0, schichten: [
        { datum: "2026-08-11", baustelle: "Fulda Hbf", stunden: 8.25 },
        { datum: "2026-08-11", baustelle: "Fulda Hbf", stunden: 8.25 }] },
      { maId: "m3", name: "Carlos", stunden: 20, brutto: 480, zuschlaege: 0, schichten: [
        { datum: "2026-08-11", baustelle: "Fulda Hbf", stunden: 20 }] },
    ];
    say("anomalien", lohnAnomalien(zeilen).map((a) => `${a.name}: ${a.typ} (${a.schwere}) — ${a.text}`));
    say("anomalien.sauber", lohnAnomalien([{ maId: "m1", name: "Anna", stunden: 8, brutto: 168,
      schichten: [{ datum: "2026-08-11", baustelle: "Fulda", stunden: 8, durchgefuehrt: true, bestaetigt: true }] }]).length);
    say("gemischteStunden", P(gemischteStunden({ satzBuero: 18, satzBaustelle: 21, schichten: [{ art: "buero", stunden: 7.5 }, { art: "baustelle", stunden: 8.25 }, { art: "baustelle", stunden: 8.25 }] })));
    say("simulation", P(lohnSimulation({ zeilen, anomalien: lohnAnomalien(zeilen), vormonatBrutto: 1500 })).slice(0, 300));
    say("erklaerung", P(lohnErklaerung({ grundlohn: 20, zulagen: [{ label: "ATWS-Zusatz", betrag: 2 }], zuschlagProzent: 25, stunden: 24.75 })));

    // ---------- 11. LES EXPORTS ----------
    say("csvMonat", csvMonat(r1, SD).split("\n").slice(0, 3));
    say("datevZeilen", P(datevZeilen(r1, SD)).slice(0, 300));
    say("csvDatev", csvDatev(r1, SD).split("\n").slice(0, 3));
    say("monateVerfuegbar", monateVerfuegbar(eNormal));
    say("periodeLabel", PERIODEN.map((x) => periodeLabel(x)));
    say("datev.ohneStammdaten", P(datevZeilen(r1)).slice(0, 130));
    say("maMonatDetail", P(maMonatDetail({ einsaetze: eNormal, sd: SD, konfig: {}, name: "Anna", monat: MONAT })).slice(0, 220));
    say("maVerlauf", P(maVerlauf({ einsaetze: eNormal, sd: SD, konfig: {}, name: "Anna", periode: "woche" })).slice(0, 220));

    // ---------- 12. L'APP AUTOUR ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2 });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ---------- 13. LES DROITS ----------
    say("recht.lohn", rechte("lohn"));
    say("recht.stundenloehne", rechte("stundenloehne"));
    say("recht.abschluss", rechte("abschluss"));

    console.log("###G10###\n" + L.join("\n") + "\n###END###");
    expect(r1.summe.count).toBe(3);
  });
});
