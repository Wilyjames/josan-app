// ============================================================
//  G16 — CONCURRENCE, HORS-LIGNE, DONNÉES DÉGRADÉES.
//  Deux onglets ouverts sur la même semaine ; un KV rempli de
//  legacy sans version, de null, de tableaux absents, de montants
//  en texte, de dates impossibles, d'ids en double et d'orphelins.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG, SD } from "./_radiographie.js";
import { MEM, setDemo, sGet, sSet, kuerzlichGeschrieben, seriellesRepository } from "../lib/storage.js";
import { weekEinsaetze, packWeek, aktiveBaustellenNamen, setBestaetigungsTor } from "../lib/woche.js";
import { statusWirkung, netMinutes, maByName, rateFor } from "../lib/lohn.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { wochenStatus, statusFuer, wKey, sKey } from "../modules/bestaetigung/logic.js";
import { lnManagementListe, lnBaustellenboxen } from "../modules/ln/management.js";
import { baustellenDerWoche, rechnungAbgleich } from "../modules/ln/rechnung.js";
import { projektIst, baustellenRegister } from "../modules/projekte/logic.js";
import { artikelStand, materialVerlauf, echtzeitUebersicht } from "../modules/material/logic.js";
import { kapazitaetsBilanz, aufteilungJeBaustelle } from "../modules/unterkunft/logic.js";
import { echterVerbrauch } from "../modules/kraftstoff/logic.js";
import { fgAnalyse } from "../modules/fahrgemeinschaft/logic.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../modules/abschluss/repository.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { statusVon } from "../modules/durchfuehrung/logic.js";
import { _resetDemo } from "../modules/notifications/repository.js";

const P = (x) => JSON.stringify(x);
const MONAT = "2026-08";

// La semaine DÉGRADÉE : tout ce qu'un vieux KV peut contenir
const KAPUTT = {
  tag: "KW33", monday: MONTAG,
  blocks: [
    null,                                          // bloc null
    { titles: null, days: null, pers: null, mat: null },   // tout absent
    { titles: ["Fulda Hbf"], days: [{ uhrzeit: "07:00-16:00", anr: "A-4711", pnr: "PR-100" }],
      pers: [null, { perDay: null }, { perDay: [{ funktion: "150 SA", gemeldet: "Anna" }] }], mat: null },
    { titles: ["Kassel Gbf", "", "", "", "", "", ""],
      days: [{ uhrzeit: "25:99-99:99", anr: "A-4712" }, {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "100 SI", gemeldet: "Bertan" }, {}, {}, {}, {}, {}, {}] }], mat: [] },
    { titles: ["Erfurt Nord", "", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-16:00", anr: "A-4713", status: undefined }, {}, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: undefined, gemeldet: "Carlos" }, {}, {}, {}, {}, {}, {}] }],
      mat: [null, { name: "", menge: "viele" }, { name: "ATWS", menge: "4" }] },
  ],
};

describe("G16", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    const essai = (nom, fn) => {
      try { const v = fn(); say(nom, typeof v === "string" ? v : P(v).slice(0, 200)); }
      catch (e) { say(nom, "EXCEPTION: " + e.message); }
    };
    setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
    setBestaetigungsTor(null);

    // ---------- 1. LA SEMAINE DÉGRADÉE TRAVERSE TOUT ----------
    essai("weekEinsaetze", () => weekEinsaetze(KAPUTT).map((e) => `${e.name}/${e.funktion || "—"}/${e.net}min`));
    essai("packWeek", () => `${(packWeek(KAPUTT).blocks || []).length} Blöcke überlebt`);
    essai("aktiveBaustellen", () => aktiveBaustellenNamen([KAPUTT]));
    const E = weekEinsaetze(KAPUTT).map((e) => ({ ...e, weekTag: "KW33",
      date: new Date(new Date(MONTAG + "T08:00:00").getTime() + (e.tag || 0) * 86400000) }));
    essai("lohn", () => { const r = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: {}, monat: MONAT });
      return `${r.summe.count} Schichten · ${Math.round(r.summe.brutto * 100) / 100} EUR · ohne Satz ${r.rows.reduce((s, x) => s + x.ohneSatz, 0)}`; });
    essai("bestaetigung", () => `${wochenStatus(KAPUTT, {}, {}).size} Einträge`);
    essai("lnListe", () => `${lnManagementListe(KAPUTT, {}, SD).length} Zeilen`);
    essai("lnBoxen", () => `${lnBaustellenboxen(KAPUTT, {}, SD).length} Boxen`);
    essai("rechnung", () => `${baustellenDerWoche(KAPUTT).length} Baustellen · ${P(rechnungAbgleich(KAPUTT, { rows: [] }).bilanz)}`);
    essai("projekt", () => { const i = projektIst({ weeks: [KAPUTT],
      projekt: { id: "p", pnr: "PR-100", anrs: ["A-4711"], baustellen: [] } });
      return `${i.schichten} Schichten · ${i.gesamtStunden} h`; });
    essai("register", () => baustellenRegister({ weeks: [KAPUTT] }).flatMap((g) => g.eintraege).map((c) => c.namen.join("/")));
    essai("materialVerlauf", () => materialVerlauf([KAPUTT]).map((v) => `${v.name || "(ohne Name)"} x${v.menge}`));
    essai("fgAnalyse", () => fgAnalyse({ datum: "2026-08-10", baustelle: "Fulda Hbf",
      eintraege: weekEinsaetze(KAPUTT), mitarbeiter: null, unterkuenfte: null,
      fuehrerscheine: null, zuordnungen: null, fahrzeuge: null }).vorschlaege.length + " Vorschläge");

    // ---------- 2. LES VALEURS IMPOSSIBLES ----------
    say("uhrzeit.kaputt", `"25:99-99:99" -> ${netMinutes("25:99", "99:99")} min`);
    say("uhrzeit.leer", `"" -> ${netMinutes("", "")} min`);
    say("uhrzeit.null", `null -> ${netMinutes(null, undefined)} min`);
    say("uhrzeit.gleich", `07:00-07:00 -> ${netMinutes("07:00", "07:00")} min`);
    say("uhrzeit.mitternacht", `22:00-24:00 -> ${netMinutes("22:00", "24:00")} min · 22:00-06:00 -> ${netMinutes("22:00", "06:00")} min`);
    say("uhrzeit.wasKostetDas", (() => {
      const w = { tag: "KW33", monday: MONTAG, blocks: [{ titles: ["X", "", "", "", "", "", ""],
        days: [{ uhrzeit: "25:99-99:99", anr: "A-1" }, {}, {}, {}, {}, {}, {}],
        pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Anna" }, {}, {}, {}, {}, {}, {}] }], mat: [] }] };
      const e = weekEinsaetze(w).map((x) => ({ ...x, weekTag: "KW33", date: new Date(MONTAG + "T08:00:00") }));
      const r = berechneLohnMonat({ einsaetze: e, sd: SD, konfig: {}, monat: MONAT });
      return r.summe.netMin + " min = " + Math.round(r.summe.netMin / 60 * 10) / 10 + " h -> " + Math.round(r.summe.brutto * 100) / 100 + " EUR fuer EINE Schicht";
    })());
    essai("statusWirkung.undefined", () => statusWirkung(undefined).label || "normal");
    essai("statusWirkung.zahl", () => statusWirkung(42).label || "normal");
    essai("maByName.ohneSd", () => P(maByName({}, "Anna") || null));
    essai("maByName.null", () => P(maByName(null, "Anna") || null));
    essai("rateFor.ohneLoehne", () => rateFor({ mitarbeiter: [] }, "m1", "150 SA"));
    essai("rateFor.stringSatz", () => rateFor({ mitarbeiter: [{ id: "m1" }], loehne: { m1: { std: "20" } } }, "m1", "100 SI"));
    essai("artikelStand.stringMenge", () => P(artikelStand({ id: "i1", bestand: "12" },
      [{ artikelId: "i1", typ: "ausgabe", menge: "4", baustelle: "X" }])));
    essai("artikelStand.mengeText", () => P(artikelStand({ id: "i1", bestand: 12 },
      [{ artikelId: "i1", typ: "ausgabe", menge: "viele", baustelle: "X" }])));
    essai("kapazitaet.stringPlaetze", () => P(kapazitaetsBilanz({ id: "u1", plaetze: "10" },
      [{ unterkunftId: "u1", von: "2026-08-01", bis: "2026-08-31", geplant: "3", tatsaechlich: "3" }],
      new Date("2026-08-11"))));
    essai("aufteilung.datumKaputt", () => P(aufteilungJeBaustelle({ unterkunft: { id: "u1", plaetze: 10, kostenMonat: 3000 },
      zuordnungen: [{ id: "z", unterkunftId: "u1", baustelle: "X", von: "nicht-ein-datum", bis: "auch-nicht", geplant: 3 }],
      monat: MONAT })));
    essai("verbrauch.kmText", () => P(echterVerbrauch({
      anfragen: [{ id: "a1", fahrzeugId: "f1" }, { id: "a2", fahrzeugId: "f1" }],
      transaktionen: [{ id: "t1", anfrageId: "a1" }, { id: "t2", anfrageId: "a2" }],
      belege: [{ transaktionId: "t1", kmStand: "40000", belegBetrag: "80" },
        { transaktionId: "t2", kmStand: "abc", belegBetrag: "80" }] },
    { preisEurL: 1.8, fahrzeuge: [{ id: "f1", kennzeichen: "X" }] })));

    // ---------- 3. LES DOUBLONS ET LES ORPHELINS ----------
    const doppelt = { ...KAPUTT, blocks: [KAPUTT.blocks[3], KAPUTT.blocks[3]] };
    essai("doppelteIds", () => { const ids = weekEinsaetze(doppelt).map((e) => e.id);
      return `${ids.length} Einsätze · ${new Set(ids).size} verschiedene Ids`; });
    essai("orphanMaterial", () => P(echtzeitUebersicht({ inventar: [{ id: "i1", name: "ATWS", bestand: 5 }],
      bewegungen: [{ artikelId: "i9", typ: "ausgabe", menge: 2, baustelle: "X", ts: "2026-08-10" }] }).length
      + " Zeilen (Bewegung ohne Artikel wird nicht erfunden)"));
    essai("orphanRechnung", () => P(rechnungAbgleich(KAPUTT,
      { rows: [{ nr: "RE-1", anr: "A-9999", eingNetto: 500 }] }).bilanz));

    // ---------- 4. DEUX ONGLETS SUR LA MÊME SCHICHT ----------
    const W = bauWoche({ tage: [1], leute: [{ funktion: "150 SA", gemeldet: "Anna" }] });
    const e0 = weekEinsaetze(W)[0];
    const tab1 = { st: "bestaetigt", ts: "2026-08-09T10:00:00.000Z" };
    const tab2 = { st: "abgelehnt", grund: "krank", ts: "2026-08-09T10:00:05.000Z" };
    say("zweiTabs.spaetereGewinnt", P(statusFuer(e0, W.monday, null, tab2 && String(tab2.ts) > String(tab1.ts) ? tab2 : tab1)));
    say("zweiTabs.legacyVsNeu", P(statusFuer(e0, W.monday, "2026-08-09T11:00:00.000Z|whatsapp", tab1)));
    say("zweiTabs.neuGewinnt", P(statusFuer(e0, W.monday, "2026-08-09T09:00:00.000Z|whatsapp",
      { st: "abgelehnt", ts: "2026-08-09T12:00:00.000Z" })));
    say("zweiTabs.symmetrisch", "die JÜNGSTE Entscheidung gilt, aus welcher Quelle auch immer");

    // ---------- 5. L'ÉCRITURE SÉRIALISÉE ----------
    let gleichzeitig = 0, maximum = 0;
    const langsam = seriellesRepository("state:test_seriell", {
      async schreiben(n) {
        gleichzeitig++; maximum = Math.max(maximum, gleichzeitig);
        const s = await sGet("state:test_seriell", { liste: [] });
        await new Promise((r) => setTimeout(r, 5));
        await sSet("state:test_seriell", { liste: [...s.liste, n] });
        gleichzeitig--;
        return n;
      },
    });
    await Promise.all([1, 2, 3, 4, 5].map((n) => langsam.schreiben(n)));
    const st = await sGet("state:test_seriell", { liste: [] });
    say("seriell.gleichzeitig", `max ${maximum} gleichzeitige Schreibung(en)`);
    say("seriell.nichtsVerloren", `${st.liste.length} von 5 geschrieben · ${P(st.liste)}`);

    // ---------- 6. L'ÉCHO DE SA PROPRE ÉCRITURE ----------
    await sSet("state:echo_test", { a: 1 });
    say("echo.direkt", kuerzlichGeschrieben("state:echo_test"));
    say("echo.andereKey", kuerzlichGeschrieben("state:nie_geschrieben"));
    say("echo.fensterVorbei", kuerzlichGeschrieben("state:echo_test", 0));

    // ---------- 7. DEUX ONGLETS SUR LE MÊME MOIS / LE MÊME CONSTAT ----------
    const snap = { monat: MONAT, lohn: { brutto: 528, netMin: 1485, einsaetze: 3, mitarbeiter: 3 } };
    const r1 = await abschlussRepository.schliessen({ monat: MONAT, schnappschuss: snap, akteur: "Tab 1" });
    let r2;
    try { r2 = await abschlussRepository.schliessen({ monat: MONAT, schnappschuss: snap, akteur: "Tab 2" }); }
    catch (e) { r2 = "REFUS: " + e.message; }
    say("zweiTabs.monat", `Tab1 ${r1.status} · Tab2 ${typeof r2 === "string" ? r2 : r2.status}`);
    await durchfuehrungRepository.setzen({ tag: "KW33", name: "Anna", schichtKey: "b0:t1:p0",
      status: "durchgefuehrt", akteur: "Tab 1" });
    await durchfuehrungRepository.setzen({ tag: "KW33", name: "Anna", schichtKey: "b0:t1:p0",
      status: "nicht_durchgefuehrt", grundId: "krank", akteur: "Tab 2" });
    const dS = await sGet("state:durchfuehrung", {});
    say("zweiTabs.konstat", `letzter gewinnt: ${statusVon(dS, "KW33", "Anna", "b0:t1:p0")} · Akteur ${((dS.KW33_Anna || {}).schichten || {})["b0:t1:p0"].akteur}`);
    say("zweiTabs.keinDoppel", `${Object.keys((dS.KW33_Anna || {}).schichten || {}).length} Eintrag/Einträge fuer diese Schicht`);

    // ---------- 8. HORS-LIGNE PUIS RECONNEXION ----------
    const vorher = await sGet(ABSCHLUSS_KEY, {});
    say("offline.vorhanden", `${Object.keys(vorher).length} Monat(e) im Speicher`);
    say("offline.relektureIdentisch", P(await sGet(ABSCHLUSS_KEY, {})) === P(vorher));
    say("offline.unbekannteKey", P(await sGet("state:gibt_es_nicht", { fallback: true })));

    // ---------- 9. L'APP AUTOUR, SUR LA SEMAINE DÉGRADÉE ----------
    let r;
    try { r = await radiographie(KAPUTT, { conf2: {} }); }
    catch (e) { say("radiographie", "EXCEPTION: " + e.message); r = null; }
    if (r) {
      for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
        "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
        "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("kaputt." + k, r[k]);
      for (const k of Object.keys(r.profil)) say("kaputtProfil." + k, r.profil[k]);
      say("kaputtDispo", r.dispo);
    }

    // ---------- 10. LES DROITS ----------
    say("recht.plan", rechte("plan"));
    say("recht.speicher", rechte("speicher"));
    say("recht.diagnose", rechte("diagnose"));

    console.log("###G16###\n" + L.join("\n") + "\n###END###");
    expect(KAPUTT.blocks.length).toBe(5);
  });
});
