// ============================================================
//  G08 — DURCHFÜHRUNG & MONATSABSCHLUSS.
//  Mardi 11.08.2026, Fulda Hbf, 07:00-16:00, équipe de 3 prévue.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG, SD } from "./_radiographie.js";
import {
  DURCH_STATUS, DURCH_META, AUSFALL_GRUENDE, grundLabel,
  eintragVon, statusVon, istFaellig, arbeitsliste, bilanz, badge, wirkungVon,
  dwKey, dsKey,
} from "../modules/durchfuehrung/logic.js";
import { schichtDifferenz, widersprueche } from "../modules/durchfuehrung/differenz.js";
import {
  ABSCHLUSS_STATUS, abschlussPruefung, schnappschuss,
  abweichungZumSchnappschuss, abschlussFehler,
} from "../modules/abschluss/logic.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../modules/abschluss/repository.js";
import { weekEinsaetze, setBestaetigungsTor } from "../lib/woche.js";
import { statusWirkung } from "../lib/lohn.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";

const MONAT = "2026-08";
const P = (x) => JSON.stringify(x);

const woche = (status = "", uhrzeit = "07:00-16:00") => ({
  tag: "KW33", monday: MONTAG,
  blocks: [{ addr: "Bahnhofstr. 1", titles: ["Fulda Hbf", "Fulda Hbf", "", "", "", "", ""],
    days: [{}, { uhrzeit, kunde: "DB Netz", anr: "A-4712", pnr: "PR-100", status }, {}, {}, {}, {}, {}],
    pers: [
      { perDay: [{}, { funktion: "150 SA", gemeldet: "Anna" }, {}, {}, {}, {}, {}] },
      { perDay: [{}, { funktion: "150 SA", gemeldet: "Bertan" }, {}, {}, {}, {}, {}] },
      { perDay: [{}, { funktion: "100 SI", gemeldet: "Carlos" }, {}, {}, {}, {}, {}] },
    ], mat: [] }],
});

describe("G08", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
    setBestaetigungsTor(null);

    const W = woche();
    const E = weekEinsaetze(W);
    say("plan", `${E.length} Einsätze · ${E.map((e) => e.name)} · ${E[0].von}-${E[0].bis}`);

    // ---------- 1. QUAND UN CONSTAT DEVIENT POSSIBLE ----------
    say("status.liste", DURCH_STATUS);
    say("status.meta", Object.entries(DURCH_META).map(([k, v]) => `${k}: ${v.ic} ${v.label} (${v.chip})`));
    say("gruende", AUSFALL_GRUENDE.map((g) => `${g.id} = ${g.label}`));
    say("grundLabel.unbekannt", `"${grundLabel("nix")}"`);
    say("faellig.vorEnde", istFaellig(E[0], W.monday, new Date("2026-08-11T15:00:00")));
    say("faellig.nachEnde", istFaellig(E[0], W.monday, new Date("2026-08-11T16:30:00")));
    say("faellig.exaktEnde", istFaellig(E[0], W.monday, new Date("2026-08-11T16:00:00")));
    const nacht = weekEinsaetze(woche("", "22:00-06:00"))[0];
    say("faellig.nachtVorEnde", istFaellig(nacht, W.monday, new Date("2026-08-12T05:00:00")));
    say("faellig.nachtNachEnde", istFaellig(nacht, W.monday, new Date("2026-08-12T07:00:00")));

    // ---------- 2. LA LISTE DE TRAVAIL ----------
    const JETZT = new Date("2026-08-12T08:00:00");
    const leer = arbeitsliste(W, {}, JETZT, E);
    say("liste.leer", `${leer.length} fällig · Status ${P(leer.map((z) => z.status))}`);
    say("bilanz.leer", P(bilanz(leer)));
    say("badge.leer", badge(leer));
    const state = {
      [dwKey("KW33", "Anna")]: { schichten: { [dsKey(E[0])]: { st: "durchgefuehrt", akteur: "EL", ts: "2026-08-12T07:00:00Z" } } },
      [dwKey("KW33", "Bertan")]: { schichten: { [dsKey(E[1])]: { st: "nicht_durchgefuehrt", grundId: "nicht_erschienen", notiz: "kein Anruf", akteur: "EL", ts: "2026-08-12T07:05:00Z" } } },
    };
    const liste = arbeitsliste(W, state, JETZT, E);
    say("liste", liste.map((z) => `${z.name}: ${z.status}${z.grundId ? " (" + grundLabel(z.grundId) + ")" : ""}${z.notiz ? " — " + z.notiz : ""}${z.akteur ? " [" + z.akteur + "]" : ""}`));
    say("liste.reihenfolge", liste.map((z) => z.status));
    say("bilanz", P(bilanz(liste)));
    say("badge", badge(liste));
    say("statusVon.Anna", statusVon(state, "KW33", "Anna", dsKey(E[0])));
    say("statusVon.Carlos", statusVon(state, "KW33", "Carlos", dsKey(E[2])));
    say("eintrag.Bertan", P(eintragVon(state, "KW33", "Bertan", dsKey(E[1]))));
    say("liste.vorEnde", arbeitsliste(W, state, new Date("2026-08-11T12:00:00"), E).length);

    // ---------- 3. L'EFFET D'UN CONSTAT ----------
    say("wirkung.durchgefuehrt", wirkungVon("durchgefuehrt"));
    say("wirkung.offen", wirkungVon("offen"));
    say("wirkung.nicht", P(wirkungVon("nicht_durchgefuehrt")));
    const datiert = E.map((e) => ({ ...e, date: new Date("2026-08-11T08:00:00"), weekTag: "KW33" }));
    const lohnOhne = berechneLohnMonat({ einsaetze: datiert, sd: SD, konfig: {}, monat: MONAT });
    say("lohn.ohneKonstat", `${lohnOhne.summe.count} Schichten · ${Math.round(lohnOhne.summe.brutto * 100) / 100} EUR`);
    const eMitKonstat = datiert.map((e) => {
      const w = wirkungVon(statusVon(state, "KW33", e.name, dsKey(e)));
      return w ? { ...e, wirk: w } : e;
    });
    const lohnMit = berechneLohnMonat({ einsaetze: eMitKonstat, sd: SD, konfig: {}, monat: MONAT });
    say("lohn.mitKonstat", `${lohnMit.summe.count} Schichten · ${Math.round(lohnMit.summe.brutto * 100) / 100} EUR`);
    say("lohn.differenz", Math.round((lohnOhne.summe.brutto - lohnMit.summe.brutto) * 100) / 100 + " EUR nicht bezahlt");

    // ---------- 4. LE DIFF PLAN / RÉEL ----------
    const plan = { von: "07:00", bis: "16:00", fahrzeug: "KL-JS 100", personen: [
      { name: "Anna", funktion: "150 SA" }, { name: "Bertan", funktion: "150 SA" },
      { name: "Carlos", funktion: "100 SI" }] };
    const alleDa = plan.personen.map((p) => ({ ...p, anwesend: true }));
    const faelle = [
      ["genauWieGeplant", { ...plan, personen: alleDa }],
      ["einerFehlt", { ...plan, personen: [{ name: "Anna", anwesend: true }, { name: "Bertan", anwesend: false, grund: "krank" }, { name: "Carlos", anwesend: true }] }],
      ["ersetzt", { ...plan, personen: [{ name: "Anna", anwesend: true }, { name: "Carlos", anwesend: true }, { name: "Dora", anwesend: true }] }],
      ["zweiErsatzleute", { ...plan, personen: [{ name: "Anna", anwesend: true }, { name: "Dora", anwesend: true }, { name: "Emre", anwesend: true }] }],
      ["zweiStundenFrueher", { ...plan, bis: "14:00", personen: alleDa }],
      ["dreiStundenSpaeter", { ...plan, bis: "19:00", personen: alleDa }],
      ["andereFunktion", { ...plan, personen: [{ name: "Anna", funktion: "175 SA W", anwesend: true }, { name: "Bertan", funktion: "150 SA", anwesend: true }, { name: "Carlos", funktion: "100 SI", anwesend: true }] }],
      ["anderesFahrzeug", { ...plan, fahrzeug: "KL-JS 200", personen: alleDa }],
      ["einePersonAndereZeit", { ...plan, personen: [{ name: "Anna", von: "09:00", bis: "16:00", anwesend: true }, { name: "Bertan", anwesend: true }, { name: "Carlos", anwesend: true }] }],
      ["niemandDa", { ...plan, personen: [] }],
    ];
    for (const [nom, ist] of faelle) {
      const d = schichtDifferenz({ plan, ist });
      say("diff." + nom, `wieGeplant ${d.wieGeplant} · geplant ${d.zahlen.geplant} anwesend ${d.zahlen.anwesend} fehlend ${d.zahlen.fehlend} ersatz ${d.zahlen.ersatz} :: ${d.unterschiede.map((u) => u.text).join(" | ") || "nichts"}`);
    }

    // ---- l'heure d'UNE personne quand le plan ne la repete pas sur elle ----
    const planOhnePersonZeit = { von: "07:00", bis: "16:00", personen: [
      { name: "Anna", funktion: "150 SA" }, { name: "Bertan", funktion: "150 SA" }] };
    const istAnnaSpaet = { von: "07:00", bis: "16:00", personen: [
      { name: "Anna", anwesend: true, von: "09:00", bis: "16:00" },
      { name: "Bertan", anwesend: true, von: "07:00", bis: "16:00" }] };
    const dSpaet = schichtDifferenz({ plan: planOhnePersonZeit, ist: istAnnaSpaet });
    say("D1.spaetOhnePlanZeit", `wieGeplant ${dSpaet.wieGeplant} :: ${dSpaet.unterschiede.map((u) => u.text).join(" | ") || "NICHTS"}`);
    const planMitPersonZeit = { von: "07:00", bis: "16:00", personen: [
      { name: "Anna", funktion: "150 SA", von: "07:00", bis: "16:00" },
      { name: "Bertan", funktion: "150 SA", von: "07:00", bis: "16:00" }] };
    const dSpaet2 = schichtDifferenz({ plan: planMitPersonZeit, ist: istAnnaSpaet });
    say("D1.spaetMitPlanZeit", `wieGeplant ${dSpaet2.wieGeplant} :: ${dSpaet2.unterschiede.map((u) => u.text).join(" | ") || "NICHTS"}`);
    say("D1.wahrheit", "Anna kam 2 Stunden spaeter — 2 Stunden bezahlt, die niemand gearbeitet hat");

    // ---------- 5. LES SEPT CONTRADICTIONS ----------
    const kontra = [
      ["abwesendMitZeiten", { personen: [{ name: "Anna", anwesend: false, von: "07:00", bis: "16:00" }] }, ""],
      ["nichtGeplantAnwesend", { personen: [{ name: "Zoe", anwesend: true }] }, ""],
      ["funktionOhneSchein", { personen: [{ name: "Anna", anwesend: true, funktion: "400 ATWS B", funktionUnmoeglich: true }] }, ""],
      ["funktionAnders_aberErlaubt", { personen: [{ name: "Anna", anwesend: true, funktion: "400 ATWS B" }] }, ""],
      ["anderesFahrzeug", { fahrzeug: "KL-JS 999", personen: [{ name: "Anna", anwesend: true }] }, ""],
      ["endeVorBeginn", { von: "16:00", bis: "07:00", personen: [{ name: "Anna", anwesend: true }] }, ""],
      ["nachtschichtErklaert", { von: "22:00", bis: "06:00", nachtschicht: true, personen: [{ name: "Anna", anwesend: true }] }, ""],
      ["ausfallMitAktivitaet", { von: "07:00", bis: "16:00", personen: [{ name: "Anna", anwesend: true }] }, "Ausfallschicht bezahlt"],
      ["erfolgOhnePersonal", { von: "07:00", bis: "16:00", personen: [] }, "Erfolgreich"],
      ["allesSauber", { von: "07:00", bis: "16:00", fahrzeug: "KL-JS 100", personen: alleDa }, "Erfolgreich"],
    ];
    for (const [nom, i, st] of kontra) {
      const w = widersprueche({ plan, ist: i, status: st });
      say("kontra." + nom, `${w.length} :: ${w.map((x) => x.typ + " — " + x.text).join(" | ") || "keine"}`);
    }

    // ---------- 6. LES STATUTS DE SCHICHT ----------
    for (const st of ["", "Erfolgreich", "Problem", "Ausfallschicht bezahlt",
      "Ausfallschicht unbezahlt", "Storniert"]) {
      const w = statusWirkung(st);
      say("schichtStatus." + (st || "leer"), `zaehlt ${w.zaehlt} · lohn ${w.lohn} · zuschl ${w.zuschl} · fuel ${w.fuel} · ${w.label || "—"}`);
    }

    // ---------- 7. LA CLÔTURE ----------
    say("abschluss.statusListe", ABSCHLUSS_STATUS);
    const alleBestaetigt = new Map(datiert.map((e) => [e.id, { st: "bestaetigt" }]));
    const keinerBestaetigt = new Map(datiert.map((e) => [e.id, { st: "offen" }]));
    const lnVoll = { "KW33|0|1": { st: "geprueft" } };
    const cas = [
      ["allesOffen", { einsaetze: datiert, statusMap: keinerBestaetigt, lnState: {}, monat: MONAT }],
      ["nurBestaetigt", { einsaetze: datiert, statusMap: alleBestaetigt, lnState: {}, monat: MONAT }],
      ["bestaetigtUndLn", { einsaetze: datiert, statusMap: alleBestaetigt, lnState: lnVoll, monat: MONAT }],
      ["mitOffenenBelegen", { einsaetze: datiert, statusMap: alleBestaetigt, lnState: lnVoll, offeneBelege: 12, monat: MONAT }],
      ["mitOffenenIstZeiten", { einsaetze: datiert, statusMap: alleBestaetigt, lnState: lnVoll, offeneIstZeiten: 5, monat: MONAT }],
      ["mitOffenenKosten", { einsaetze: datiert, statusMap: alleBestaetigt, lnState: lnVoll, offeneVorschlaege: 3, monat: MONAT }],
      ["andererMonat", { einsaetze: datiert, statusMap: alleBestaetigt, lnState: lnVoll, monat: "2026-09" }],
    ];
    for (const [nom, arg] of cas) {
      const p = abschlussPruefung(arg);
      say("pruefung." + nom, `bereit ${p.bereit} · offen ${p.offenGesamt} · Einsätze ${p.einsaetze} :: ${p.punkte.map((x) => `${x.id}=${x.offen}`).join(" ")}`);
    }
    say("pruefung.lnProSchicht", abschlussPruefung({ einsaetze: datiert,
      statusMap: alleBestaetigt, lnState: {}, monat: MONAT }).punkte.find((p) => p.id === "ln").offen
      + " LN fehlt fuer 3 Personen auf EINER Schicht");
    say("pruefung.lnFormen", ["geprueft", "excel", "whatsapp", "offen"].map((st) =>
      `${st}: ${abschlussPruefung({ einsaetze: datiert, statusMap: alleBestaetigt,
        lnState: { "KW33|0|1": { st } }, monat: MONAT }).punkte.find((p) => p.id === "ln").offen}`));
    say("pruefung.hinweise", abschlussPruefung({ einsaetze: datiert, statusMap: keinerBestaetigt,
      lnState: {}, monat: MONAT }).punkte.map((p) => `${p.label}: ${p.hinweis}`));

    // ---------- 8. LA PHOTO ET LES ÉCARTS ----------
    const lohnRes = berechneLohnMonat({ einsaetze: datiert, sd: SD, konfig: {}, monat: MONAT });
    const pruef = abschlussPruefung({ einsaetze: datiert, statusMap: alleBestaetigt, lnState: lnVoll, monat: MONAT });
    const snap = schnappschuss({ monat: MONAT, lohnRes,
      rentabilitaet: { summe: { erloes: 0, kosten: 528, gewinn: -528 }, zeilen: [{}] }, pruefung: pruef });
    say("snapshot", `${snap.monat} · ${snap.lohn.mitarbeiter} MA · ${snap.lohn.einsaetze} Einsätze · ${snap.lohn.netMin} min · ${snap.lohn.brutto} EUR · Rentabilität ${P(snap.rentabilitaet)} · offen beim Schliessen ${snap.offenBeimSchliessen}`);
    say("abweichung.gleich", P(abweichungZumSchnappschuss(snap, lohnRes)));
    // le mois clos, PUIS quelqu'un allonge la Schicht de 3 h : la photo doit le dire
    const spaeter = weekEinsaetze(woche("", "07:00-19:00"))
      .map((e) => ({ ...e, date: new Date("2026-08-11T08:00:00"), weekTag: "KW33" }));
    const lohnKorrigiert = berechneLohnMonat({ einsaetze: spaeter, sd: SD, konfig: {}, monat: MONAT });
    say("abweichung.nachKorrektur", P(abweichungZumSchnappschuss(snap, lohnKorrigiert)));
    say("abweichung.ohneSnapshot", abweichungZumSchnappschuss(null, lohnRes));
    const snapForce = schnappschuss({ monat: MONAT, lohnRes,
      pruefung: abschlussPruefung({ einsaetze: datiert, statusMap: keinerBestaetigt, lnState: {}, monat: MONAT }) });
    say("snapshot.erzwungen", `offen beim Schliessen: ${snapForce.offenBeimSchliessen}`);

    // ---------- 9. LA CLÔTURE ÉCRITE ----------
    say("fehler.ohneMonat", abschlussFehler({}));
    say("fehler.falscherMonat", abschlussFehler({ monat: "August" }));
    say("fehler.falscherStatus", abschlussFehler({ monat: MONAT, status: "halb" }));
    say("fehler.ok", abschlussFehler({ monat: MONAT }));
    const essai = async (nom, fn) => {
      try { const v = await fn(); say("repo." + nom, typeof v === "string" ? v : (v === undefined ? "ok" : P(v)).slice(0, 190)); }
      catch (e) { say("repo." + nom, "REFUS: " + e.message); }
    };
    await essai("schliessen", async () => (await abschlussRepository.schliessen(
      { monat: MONAT, schnappschuss: snap, akteur: "Chefin", notiz: "Monat sauber" })).status);
    await essai("zweitesSchliessen", () => abschlussRepository.schliessen(
      { monat: MONAT, schnappschuss: snap, akteur: "Chefin" }));
    await essai("istGeschlossen", () => abschlussRepository.istGeschlossen(MONAT));
    await essai("oeffnenOhneGrund", () => abschlussRepository.oeffnen({ monat: MONAT, akteur: "Chefin" }));
    await essai("oeffnenMitGrund", async () => (await abschlussRepository.oeffnen(
      { monat: MONAT, grund: "Nachtrag vom Kunden", akteur: "Chefin" })).status);
    await essai("nochmalOeffnen", () => abschlussRepository.oeffnen(
      { monat: MONAT, grund: "nochmal", akteur: "Chefin" }));
    await essai("wiederSchliessen", async () => {
      const r = await abschlussRepository.schliessen({ monat: MONAT, schnappschuss: snap, akteur: "Chefin" });
      return `${r.status} · Wiedereroeffnungsgrund bewahrt: ${r.wiedergeoeffnetGrund || "VERLOREN"}`; });
    const st = await sGet(ABSCHLUSS_KEY, {});
    say("repo.kv", P(st[MONAT] || null).slice(0, 320));

    // ---------- 10. L'APP AUTOUR ----------
    setBestaetigungsTor(null);
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2, lnState: lnVoll });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ---------- 11. LES DROITS ----------
    say("recht.durchfuehrung", rechte("durchfuehrung"));
    say("recht.abschluss", rechte("abschluss"));
    say("recht.plan", rechte("plan"));

    console.log("###G08###\n" + L.join("\n") + "\n###END###");
    expect(E.length).toBe(3);
  });
});
