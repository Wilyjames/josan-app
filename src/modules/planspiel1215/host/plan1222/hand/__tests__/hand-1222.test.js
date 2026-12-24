import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { handPlan, handAusfuehren, handZurueck, kannZurueck, abweichung } from "../index.js";
import { ART, WERTE, STAND } from "../_vertrag.js";
import { HANDGRIFFE, handgriff } from "../katalog.js";
import { handFensterMelden, handFenster, handAn } from "../fenster.js";
import { echtePorten } from "../porten.js";
import { handFuer } from "../gesten.js";
import { werteAus, datumLesen } from "../gestenForm.js";
import { eingeplantUrteil, tagIso, wocheText } from "../form.js";
import { heuteWert, reglerLesen } from "../reglerPorten.js";
import { falscheWelt, AKTIONEN as A } from "./_falsch.js";

const plan = (w, l, mehr = {}) => handPlan(l, { porten: w.p, ...mehr });
const ja = (w, p, mehr = {}) => handAusfuehren(p, { ja: true, porten: w.p, ...mehr });

describe("hand — la porte et le catalogue", () => {
  it("AUS : la fenêtre ne garde rien ; AN : elle garde la référence", () => {
    expect(handFensterMelden({ a: 1 }, () => false)).toBe(null); expect(handFenster()).toBe(null);
    const f = { a: 1 }; handFensterMelden(f, () => true); expect(handFenster()).toBe(f);
    handFensterMelden(f, () => { throw new Error("x"); }); expect(handFenster()).toBe(null); expect(handAn(() => false)).toBe(false);
  });
  it("chaque art du contrat a un geste et ses champs ; aucun geste n'est hors contrat", () => {
    const arten = Object.values(ART).sort();
    expect(HANDGRIFFE.map((h) => h.art).sort()).toEqual(arten); expect(Object.keys(WERTE).sort()).toEqual(arten);
    for (const h of HANDGRIFFE) for (const k of ["titel", "lesen", "pruefen", "satz", "betroffen", "zurueck", "tun", "ziel", "zielName", "neu"]) expect(h[k], `${h.art}.${k}`).toBeTruthy();
    for (const h of HANDGRIFFE) if (typeof h.zurueck === "function" || h.zurueck.moeglich) expect(typeof h.rueck, h.art).toBe("function");
  });
  it("aucune écriture directe : ni sSet, ni supabase, ni rpc dans hand/", () => {
    const wo = "src/modules/planspiel1215/host/plan1222/hand/", alle = [...fs.readdirSync(wo), ...fs.readdirSync(`${wo}handgriffe`).map((x) => `handgriffe/${x}`)].filter((x) => /\.jsx?$/.test(x));
    for (const f of alle) expect(fs.readFileSync(wo + f, "utf8"), f).not.toMatch(/\bsSet\(|supabase|\.rpc\(|<select/);
  });
  it("les portes réelles existent toutes dans l'app (rien n'est appelé)", async () => {
    const p = echtePorten(), ist = (o, ns) => { for (const n of ns) { const f = n.split(".").reduce((x, k) => x && x[k], o); expect(typeof f, n).toBe("function"); } };
    const [plan1, senden, best, fuhr, fahrt, haus, proj, antr, ln, mat, koord, regl] = await Promise.all([p.plan(), p.senden(), p.bestaetigung(), p.fuhrpark(), p.fahrten(), p.unterkunft(), p.projekte(), p.antraege(), p.ln(), p.material(), p.koordination(), p.regler()]);
    ist(plan1, ["lage", "uebernehmen", "kontext", "ketten.vorbereiten", "ketten.freigeben", "ketten.schrittAusfuehren", "ketten.schrittZurueckziehen"]);
    ist(senden, ["lage", "senden", "melden"]); ist(best, ["bestaetigen", "einsaetze", "status", "sKey", "alleSchichten", "monatZu", "repo.list", "repo.antwort"]);
    ist(fuhr, ["uebersicht", "zuordnen"]); ist(fahrt, ["fahrten.liste", "fahrten.einsteigen", "fahrten.aussteigen", "gemeinschaften.liste", "gemeinschaften.fahrerWechseln"]);
    ist(haus, ["zuordnen", "entfernen", "repo.liste", "repo.belegungAendern", "repo.freigeben", "repo.belegungWiederOeffnen"]); ist(proj, ["bewegen", "naechste", "repo.liste", "repo.nachtraege", "repo.nachtragErfassen"]);
    ist(antr, ["darf", "repo.uebersicht", "repo.antragBearbeiten", "repo.genehmigungZuruecknehmen"]); ist(ln, ["boxen", "verantwortliche", "repo.list", "repo.anfordern", "repo.erledigen"]);
    ist(mat, ["baustellen", "geplant", "stand", "ausgeben", "repo.uebersicht", "repo.ausgabeStornieren"]); ist(koord, ["uebersicht", "todoSpeichern", "todoLoeschen"]); ist(regl, ["reglerLesen"]);
  }, 60000);
});

describe("hand — chaque geste : lire, faire, défaire", () => {
  for (const [name, a] of Object.entries(A)) it(name, async () => {
    const w = falscheWelt(), p = await plan(w, [a]);
    expect(p.schritte[0].stand, p.schritte[0].grund).toBe("bereit"); expect(p.schritte[0].satz.length).toBeGreaterThan(10); expect(p.schritte[0].betroffen.length).toBeGreaterThan(0);
    expect(p.schritte[0].satz).not.toMatch(/undefined|null|NaN|\d{4}-\d{2}-\d{2}/); expect(w.namen()).toEqual([]);   // lire n'écrit rien
    const e = await ja(w, p); expect(e.stand, e.schritte[0].grund).toBe("ganz"); expect(w.namen().length).toBeGreaterThan(0);
    const z = p.schritte[0].zurueck.moeglich; expect(kannZurueck(e.schritte[0])).toBe(z);
    const vorher = w.namen().length, r = await handZurueck(e, { porten: w.p });
    if (z) { expect(r.stand, r.schritte[0].grund).toBe("zurueck"); expect(w.namen().length).toBeGreaterThan(vorher); } else expect(w.namen().length).toBe(vorher);
  });
  it("Ersatz : un seul Ja, pour un seul pas de la chaîne, avec le jugement de l'app, au nom de la personne", async () => {
    const w = falscheWelt(); await ja(w, await plan(w, [A.ersatz]));
    expect(w.ruf.find((r) => r[0] === "freigeben")[1]).toMatchObject({ schritte: ["plan_ersetzen"], von: "Dora Leitung" });
    const d = w.ruf.find((r) => r[0] === "schrittAusfuehren")[1].darfEingeplant; expect(d({ name: "Carl Probe", maId: "m3", datum: "2026-12-22", funktion: "150" })).toBe(false); expect(d({ name: "Berta Muster", maId: "m9", datum: "2026-12-22", funktion: "" })).toBe(null);
    expect(w.namen()).toContain("updateWeek");
  });
  it("Fahrzeug : ce que l'écran a vu part avec le geste (erwartetMaId), et au retour l'ancienne personne revient", async () => {
    const w = falscheWelt(), e = await ja(w, await plan(w, [A.fahrzeug])); await handZurueck(e, { porten: w.p });
    expect(w.ruf.filter((r) => r[0] === "zuordnen").map((r) => [r[1].erwartetMaId, r[1].mitarbeiterId])).toEqual([["m1", "m2"], ["m2", "m1"]]);
  });
});

describe("hand — ce qui ne part pas, et pourquoi", () => {
  const stand = async (a, mehr) => (await plan(falscheWelt(mehr), [a])).schritte[0];
  it("inconnu, angabe, droit, non lu, écran, refus", async () => {
    expect((await stand({ art: "lohn.zahlen", werte: {} })).stand).toBe("unbekannt");
    expect((await stand({ ...A.ersatz, werte: { ...A.ersatz.werte, ersatz: "" } }))).toMatchObject({ stand: "angabe_fehlt", fehlt: ["ersatz"] });
    expect((await stand(A.fahrzeug, { rechte: false })).stand).toBe("ohne_recht");
    expect((await stand(A.ersatz, { wocheWeg: true })).stand).toBe("nicht_gelesen");
    expect((await stand({ art: "rechnung.lexoffice", werte: {} }))).toMatchObject({ stand: "nur_bildschirm", schirm: { ziel: { view: "finanzen" } } });
    expect((await stand({ ...A.antrag, werte: { antragId: "a2", status: "genehmigt" } })).stand).toBe("nur_bildschirm");
    expect((await stand({ ...A.antrag, werte: { antragId: "urlaub", status: "genehmigt" } })).stand).toBe("nur_bildschirm");
    expect((await stand(A.antrag, { drole: "material" })).stand).toBe("ohne_recht"); expect((await stand(A.vertretung, { drole: "material" })).stand).toBe("ohne_recht");
    expect((await stand({ ...A.ersatz, werte: { ...A.ersatz.werte, ersatz: "Carl Probe", ersatzMaId: "m3" } })).grund).toBe("Carl Probe darf für diese Schicht nicht eingeplant werden: Führerschein.");
    expect((await stand({ ...A.ersatz, werte: { ...A.ersatz.werte, ersatz: "Carl Probe" } })).stand).toBe("gesperrt");   // nom et maId ne vont pas ensemble : pas jugé, rien ne part
    expect((await stand({ ...A.material, werte: { ...A.material.werte, menge: 11 } })).grund).toBe("Im Lager sind nur 10 Stück.");
    expect((await stand({ ...A.material, werte: { ...A.material.werte, empfaenger: "Carl Probe" } })).stand).toBe("angabe_fehlt");
  });
  it("le jugement de l'app : autre semaine, homonymes ou sources pas lues → pas jugé ; le motif d'une absence reste dehors", () => {
    const f = falscheWelt().fenster, x = { name: "Berta Muster", maId: "m2", datum: "2026-12-22", funktion: "" };
    expect(eingeplantUrteil(f, x, "KW52").ok).toBe(true); expect(eingeplantUrteil(f, x, "KW53").ok).toBe(null); expect(eingeplantUrteil({ ...f, darf: null }, x, "KW52").ok).toBe(null);
    expect(eingeplantUrteil({ ...f, stammdaten: { mitarbeiter: [{ id: "m2", name: "Berta Muster" }, { id: "m8", name: "Berta Muster" }] } }, x, "KW52").ok).toBe(null);
    expect(eingeplantUrteil({ ...f, darf: () => ({ erlaubt: false, gruende: [{ code: "abwesend", text: "Krank" }] }) }, x, "KW52")).toEqual({ ok: false, text: "abwesend" });
  });
  it("App.jsx : la porte de la fenêtre donne tout ce que la main lit, sur la ligne existante", () => {
    const l = fs.readFileSync("src/legacy/App.jsx", "utf8").split("\n").find((x) => x.includes("handFensterMelden({"));
    for (const k of ["weeks:", "week,", "stammdaten:", "updateWeek:", "setMsgs:", "setWaState:", "waState:", "hinweise:", "lnState:", "antraege:", "toast:", "darf:planTuerDarf", "ziel:oeffneZiel"]) expect(l, k).toContain(k);
  });
  it("Ersatz ohne gemeldete Abwesenheit : la phrase le dit", async () => {
    const w = falscheWelt(); w.fenster.antraege = [];
    expect((await plan(w, [A.ersatz])).schritte[0]).toMatchObject({ stand: "gesperrt", grund: expect.stringContaining("keine Abwesenheit gemeldet") });
  });
  it("l'état a changé depuis la probe : rien ne part, et le champ est nommé", async () => {
    const w = falscheWelt(), p = await plan(w, [{ ...A.fahrzeug, basis: { maId: "m3" } }, A.aufgabe], { simuliertAm: "2026-12-22T07:00:00Z" });
    expect(p).toMatchObject({ veraltet: 1, darfStarten: false }); expect(p.schritte[0].geaendert).toEqual(["maId"]);
    expect((await ja(w, p)).stand).toBe("nichts"); expect(w.namen()).toEqual([]);
  });
  it("Aufgabe sans date : le pas dit quand même qui reçoit quoi (JUMEAU-1, J1-11)", async () => {
    const w = falscheWelt(), { deadline, ...werte } = A.aufgabe.werte, s = (await plan(w, [{ ...A.aufgabe, werte }])).schritte[0];
    expect(s.stand).toBe(STAND.fehlt); expect(s.fehlt).toEqual(["deadline"]); expect(s.satz).toMatch(/bekommt die Aufgabe „Reifen prüfen“\.$/); expect(s.satz).not.toBe(s.titel); expect(deadline).toBeTruthy();
    const { titel, ...ohne } = werte; expect((await plan(w, [{ ...A.aufgabe, werte: ohne }])).schritte[0].satz).toBe("Aufgabe zuweisen");
  });
  it("probe sans base : le plan le dit", async () => { const w = falscheWelt(); expect((await plan(w, [A.aufgabe], { simuliertAm: "x" })).basisFehlt).toBe(true); expect((await plan(w, [A.aufgabe])).basisFehlt).toBe(false); });
  it("l'état change entre la liste et le Ja : rien n'est commencé", async () => {
    const w = falscheWelt(), p = await plan(w, [A.aufgabe, A.fahrzeug]); w.welt.fz[0].mitarbeiterId = "m3";
    const e = await ja(w, p); expect(e.stand).toBe("nichts"); expect(e.schritte.map((s) => s.stand)).toEqual(["ausgelassen", "veraltet"]); expect(w.namen()).toEqual([]);
  });
  it("sans Ja rien ; deux fois Ja : une seule exécution", async () => {
    const w = falscheWelt(), p = await plan(w, [A.aufgabe]);
    expect((await handAusfuehren(p, { porten: w.p })).stand).toBe("nichts"); await Promise.all([ja(w, p), ja(w, p)]); expect(w.namen()).toEqual(["todoSpeichern"]);
  });
});

describe("hand — le résultat dit la vérité", () => {
  it("un refus au milieu : „nur teilweise“, la suite n'est pas commencée, et le Verlauf le note sans nom", async () => {
    const w = falscheWelt({ kaputt: { zuordnen: "Kein gültiger Führerschein" } }), p = await plan(w, [A.aufgabe, A.fahrzeug, A.ln], { simuliertAm: "2026-12-22T07:00:00Z" }), gesehen = [];
    const e = await ja(w, p, { onSchritt: (s) => gesehen.push(s.stand) });
    expect(e.schritte.map((s) => s.stand)).toEqual(["erledigt", "fehler", "ausgelassen"]); expect(e.stand).toBe("teilweise"); expect(e.satz).toBe("Nur teilweise übernommen: 1 von 3 erledigt, 2 offen."); expect(e.schritte[1].grund).toBe("Kein gültiger Führerschein");
    expect(gesehen).toEqual(["laeuft", "erledigt", "laeuft", "fehler", "ausgelassen"]);
    const v = w.ruf.find((r) => r[0] === "verlauf")[1]; expect(v).toMatchObject({ aktion: "szenario_uebernommen", nachher: "teilweise" }); expect(JSON.stringify(v.details)).not.toMatch(/Beispiel|Muster/);
  });
  it("un refus de la chaîne garde sa phrase", async () => { const w = falscheWelt({ refus: "Die Abwesenheit ist nicht belegt." }); expect((await ja(w, await plan(w, [A.ersatz]))).schritte[0]).toMatchObject({ stand: "fehler", grund: "Die Abwesenheit ist nicht belegt." }); });
  it("envoi annulé dans la boîte de l'app : pas „erledigt“", async () => { const w = falscheWelt({ sendenNein: true }); expect((await ja(w, await plan(w, [A.senden]))).schritte[0]).toMatchObject({ stand: "fehler", grund: "Abgebrochen" }); });
  it("envoi où l'app a écarté quelqu'un : „zum Teil“, et la personne est nommée", async () => {
    const w = falscheWelt({ gesperrt: ["Berta Muster"] }), e = await ja(w, await plan(w, [A.senden]));
    expect(e.schritte[0]).toMatchObject({ stand: "zum_teil", grund: "Gesendet an 1 von 2. Nicht gesendet an: Berta Muster." }); expect(e.satz).toBe("Nur teilweise übernommen: 0 von 1 erledigt, 1 nur zum Teil.");
  });
  it("hors ligne : „wartet“, jamais „erledigt“, et pas de Rückgängig", async () => { const w = falscheWelt({ wartet: true }), e = await ja(w, await plan(w, [A.fahrzeug])); expect(e.schritte[0].stand).toBe("wartet"); expect(e.stand).toBe("teilweise"); expect(kannZurueck(e.schritte[0])).toBe(false); });
  it("un pas laissé de côté ou réservé à un écran rend le résultat partiel", async () => {
    const w = falscheWelt(), p = await plan(w, [{ ...A.aufgabe, id: "x" }, A.fahrzeug, { art: "rechnung.lexoffice", werte: {} }]);
    const e = await ja(w, p, { ohne: ["x"] }); expect(e.schritte.map((s) => s.stand)).toEqual(["ausgelassen", "erledigt", "nur_bildschirm"]); expect(e.stand).toBe("teilweise");
  });
  it("nos propres pas ne rendent pas la suite „geändert“ : Ersatz puis Plan senden, deux séjours dans la même maison", async () => {
    const w = falscheWelt(), e = await ja(w, await plan(w, [A.ersatz, A.senden, A.belegen, { ...A.belegen, werte: { ...A.belegen.werte, maId: "m3", name: "Carl Probe" } }])); expect(e.stand, JSON.stringify(e.schritte.map((s) => s.grund))).toBe("ganz");
  });
  it("Rückgängig : le dernier d'abord ; un refus s'arrête et se dit", async () => {
    const w = falscheWelt(), e = await ja(w, await plan(w, [A.fahrzeug, A.ln, A.aufgabe])), ab = w.namen().length;
    w.welt.kaputt = { erledigen: "schon beantwortet" };
    const r = await handZurueck(e, { porten: w.p }); expect(w.namen().slice(ab)).toEqual(["todoLoeschen", "erledigen"]);
    expect(r.stand).toBe("teilweise"); expect(r.schritte[1].grund).toBe("Rückgängig ging nicht: schon beantwortet"); expect(r.schritte[0].stand).toBe(STAND.erledigt);
    w.welt.kaputt = {}; expect((await handZurueck(r, { nur: [r.schritte[0].id], porten: w.p })).schritte[0].stand).toBe("zurueckgenommen");
  });
  it("mois clos : la Bestätigung ne se reprend plus", async () => { const w = falscheWelt(), e = await ja(w, await plan(w, [A.bestaetigen])); w.welt.monatZu = true; expect((await handZurueck(e, { porten: w.p })).schritte[0].grund).toContain("Monat ist abgeschlossen"); });
  it("une 2e demande de LN est une Erinnerung, sans Rückgängig", async () => { const w = falscheWelt({ anfragen: [{ key: "KW52|0|box", status: "offen", mahnungen: 1 }] }), p = await plan(w, [A.ln]); expect(p.schritte[0].satz).toMatch(/^Erinnerung/); expect(p.schritte[0].zurueck.moeglich).toBe(false); });
});

describe("hand — les gestes d'un objet", () => {
  it("selon le type et l'état ; chaque geste donne des werte complètes", () => {
    const ids = (o) => handFuer(o).map((g) => g.name);
    const s = { typ: "schicht", id: "s", person: "Anton Beispiel", weekTag: "KW52", block: 0, tag: 1, pi: 0 };
    expect(ids(s)).toEqual(["Ersatz einsetzen", "Andere Person einplanen", "Schicht bestätigen", "Plan senden", "Aufgabe zuweisen"]); expect(ids({ ...s, status: "bestaetigt" })).not.toContain("Schicht bestätigen");
    expect(ids({ typ: "fahrzeug", id: "f1" })).toEqual(["Fahrer zuordnen", "Aufgabe zuweisen"]); expect(ids({ typ: "fahrzeug", id: "f1", person: "X" })).toContain("Fahrzeug frei machen");
    expect(ids({ typ: "antrag", id: "a", status: "genehmigt" })).toEqual([]); expect(ids({ typ: "antrag", id: "a", status: "offen" })).toEqual(["Genehmigen", "Ablehnen"]);
    expect(ids({ typ: "bett", id: "x", unterkunftId: "u1", belegungId: "b1", bis: "2026-12-30" })).toEqual(["Belegung ändern"]); expect(ids({ typ: "profil", id: "lohn" })).toEqual([]);
    expect(handFuer(null)).toEqual([]); expect(ids({ typ: "beleg", id: "1" })).toEqual([]);
    for (const o of [s, { typ: "person", id: "m1", name: "A" }, { typ: "baustelle", id: "b", name: "Halle", weekTag: "KW52", block: 0 }, { typ: "fahrzeug", id: "f" }, { typ: "fahrt", id: "x", person: "A", maId: "m" }, { typ: "fahrt", id: "g", gemeinschaft: true }, { typ: "unterkunft", id: "u" }, { typ: "bett", id: "1", unterkunftId: "u" }, { typ: "bett", id: "1", unterkunftId: "u", belegungId: "b" }, { typ: "material", id: "x" }, { typ: "antrag", id: "a" }, { typ: "projekt", id: "p" }, { typ: "nachtrag", id: "n", status: "erfasst" }, { typ: "nachtrag", id: "n", status: "genehmigt" }, { typ: "profil", id: "fuhrpark" }])
      for (const g of handFuer(o)) {
        const { werte } = werteAus(g, Object.fromEntries(g.felder.map((f) => [f.k, { id: f.art === "datum" ? "5.1.2027" : f.art === "zahl" ? "2,5" : "id1", name: "N" }])));
        for (const k of WERTE[g.art].split(" ").filter((x) => x && !x.endsWith("?"))) expect(String(werte[k] ?? ""), `${o.typ} ${g.name} ${k}`).not.toBe("");
        expect(handgriff(g.art)).toBeTruthy();
      }
  });
  it("les dates et nombres allemands", () => {
    expect(wocheText("21.12-27.12.26")).toBe("Woche 21.12. bis 27.12.2026"); expect(tagIso(new Date(2026, 11, 21), 1)).toBe("2026-12-22"); expect(tagIso(new Date(2026, 11, 21), 6)).toBe("2026-12-27"); expect(tagIso("", 1)).toBe("");   // la semaine réelle porte un objet Date
    expect(datumLesen("5.1.2027")).toBe("2027-01-05"); expect(datumLesen("31.02.2027")).toBe(null); expect(datumLesen("2027-01-05")).toBe(null);
    const g = { werte: {}, felder: [{ k: "bis", name: "Bis", art: "datum", pflicht: false, setzt: (o) => ({ bis: o.id }) }] };
    const mg = { werte: {}, felder: [{ k: "menge", name: "Menge", art: "zahl", setzt: (v) => ({ menge: v.id }) }] }; expect(["1.250", "1.250,5", "2.5"].map((id) => werteAus(mg, { menge: { id } }).werte.menge)).toEqual([1250, 1250.5, 2.5]); expect(werteAus(mg, { menge: { id: "viel" } }).fehlt).toBe("Menge");   // P1 23.12
    expect(werteAus(g, { bis: { id: "morgen" } }).fehlt).toContain("TT.MM.JJJJ"); expect(werteAus(g, {})).toEqual({ werte: {}, fehlt: "" });
  });
  it("la valeur en vigueur d'un réglage ; pas lue → null, jamais 0", async () => {
    expect(heuteWert("profil.fuhrpark.vertretung", { regler: { matrix: [{ profil: "fuhrpark", vertretung: "material" }] } })).toBe("material"); expect(heuteWert("soll.glied.3", { soll: { soll: [{ ziel: "glied:3", wert: 0.955 }] } })).toBe(95.5);
    expect(heuteWert("soll.glied.4", { soll: { soll: [] } })).toBe(undefined); expect(heuteWert("selbst.bereich.planung", { selbst: { bereiche: [{ bereich: "planung", stufe: 3 }] } })).toBe(3);
    expect(await reglerLesen("soll", "soll.gesamt", "chefin", { soll: async () => null })).toBe(null); expect(abweichung({ a: 1 }, { a: "1", b: 2 })).toEqual([]);
  });
});
