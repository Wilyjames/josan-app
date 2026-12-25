//  PLANSPIEL 1222 · MOTOR — jamais « ruhig » sans avoir tout lu (recette C2-PLAN-ABNAHME, 22.12). Données inventées.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { befundeAus, BEFUND_DOMAENEN, schirmVon } from "../befunde.js";
import { stoerungenModell } from "../stoerungen.js";
import { titelRein } from "../_form.js";
import { schirmeLesen } from "../lesen.js";
import { motorSpeicher } from "../speicher.js";
import { motorModell } from "../modell.js";
import { MotorTeile } from "../MotorTafel.jsx";
import { probe, JETZT, vor } from "./_probe.js";

const HEUTE = "2026-12-22", o = (id, art, zustand, werte = {}, mehr = {}) => ({ id, art, zustand, zustandText: zustand, titel: "Muster", stand: "nicht gelesen", werte, ...mehr });
const leer = () => Object.fromEntries(BEFUND_DOMAENEN.map((d) => [d, { domaene: d, objekte: [], nichtGelesen: [] }]));
const innen = () => ({ ...leer(),
  wochenplan: { objekte: [o("s1", "schicht", "luecke", { tag: "2026-12-23" }), o("s0", "schicht", "luecke", { tag: "2026-12-21" }), o("sperre:GEHEIM-1", "sperre", "gesperrt", { tag: HEUTE }), o("sperre:GEHEIM-2", "sperre", "abwesend", { tag: HEUTE })], nichtGelesen: [] },
  verwaltung: { objekte: [o("d1", "dokument", "abgelaufen", { ablaufAm: "2026-12-02" }), o("d2", "dokument", "vorhanden", { ablaufAm: "2027-12-02" })], nichtGelesen: [] },
  fuhrpark: { objekte: [o("p1", "panne", "gemeldet", { datum: "2026-12-21" }), o("p2", "panne", "erledigt"), o("f1", "fahrzeug", "werkstatt", { tuevBis: "2027-05-21", tuev: "gültig" }), o("f2", "fahrzeug", "verfuegbar", { tuevBis: "2026-12-10", tuev: "abgelaufen" }), o("f3", "fahrzeug", "verfuegbar", { tuevBis: "2026-12-29", tuev: "läuft bald ab" })], nichtGelesen: [] },
  material: { objekte: [o("a1", "artikel", "niedrig", { bestand: 1, mindest: 6, einheit: "Stück" }), o("a2", "artikel", "niedrig", { bestand: 0, mindest: 6 })], nichtGelesen: [] },
  qm: { objekte: [o("n1", "nichtkonformitaet", "erfasst")], nichtGelesen: [{ id: "einweisungen", text: "Einweisungen: nicht gelesen." }] } });
const netz = (herkunft, frist, daten) => ({ id: `netz:${herkunft}`, quelle: "netz", herkunft, regel: "kette_schritt_wartet", titel: "Meldung übernehmen (Leitung)", daten: { nr: "1", anzahl: 5, ...daten }, frist, schwere: "info", inhaber: [], erste_am: vor(60) });
const S = (fakten, q = {}) => stoerungenModell(fakten && { fakten, gelesenAm: vor(1) }, { jetzt: JETZT, schichten: [], ansichten: ["plan", "fzereignis", "dokumente"], profilNamen: { fuhrpark: "Fuhrpark" }, ...q });
const P = (s, id) => s.plaetze.find((p) => p.id === id);

describe("jamais « ruhig » sans avoir tout lu", () => {
  it("la file vide seule ne prouve rien ; l'écran lu en entier : ruhig ; en partie : nommé", () => {
    expect(S([]).plaetze.some((p) => p.zustand === "ruhig")).toBe(false); expect(P(S([], { innen: undefined }), "bed.fahrzeug").zustand).toBe("ungelesen");
    const s = S([], { innen: leer() }); expect(P(s, "bed.fahrzeug").zustand).toBe("ruhig"); expect(P(s, "g5").zustand).toBe("still"); expect(P(s, "bed.unterkunft")).toMatchObject({ zustand: "teil", fehlt: ["fehlende Betten"] });
    expect(P(S([], { innen: innen() }), "bed.einweisung")).toMatchObject({ zustand: "teil", fehlt: ["Einweisungen"] }); expect(P(S([], { innen: leer(), schichten: null }), "g2").zustand).toBe("teil");
    expect(P(S(null, { innen: innen() }), "g5").zustand).toBe("ungelesen");
  });
  it("les écrans en cours de lecture : dit, ni calme ni « nicht gelesen »", () => { const b = befundeAus(null, { heute: HEUTE, laedt: true }); expect(b.laedt).toBe(true); expect(Object.values(b.quellen).every((q) => q.zustand === "laedt")).toBe(true); });
  it("panne, TÜV, atelier, Nachweis, Schicht vide : sur leur place, avec date, cause, responsable et écran", () => {
    const s = S([], { innen: innen() }); const t = (id) => [...s.da, ...s.voraus].filter((x) => x.platz && x.platz.id === id).map((x) => x.titel);
    expect(t("bed.fahrzeug").sort()).toEqual(["Fahrzeug in der Werkstatt: Muster", "Panne am Fahrzeug", "TÜV abgelaufen: Muster", "TÜV läuft ab: Muster"]); expect(P(s, "bed.fahrzeug")).toMatchObject({ da: 3, voraus: 1, zustand: "rot" });
    expect(s.da.find((x) => x.titel === "Panne am Fahrzeug")).toMatchObject({ wann: "seit 21.12.2026", ursache: "Gemeldet, noch nicht erledigt.", verantwortlich: ["Fuhrpark"], schirm: { pfad: "/fzereignis", name: "Fahrzeug-Ereignisse" } });
    expect(t("bed.person_regel")).toEqual(["Nachweis abgelaufen: Muster"]); expect(t("g2").sort()).toEqual(["Heute nicht da: 2 Personen", "Schicht, für die niemand eingeteilt ist"]); expect(JSON.stringify(s)).not.toMatch(/GEHEIM/);
  });
  it("un Posten sans personne (règle du lecteur V2), 14 jours, jamais annulé ni passé", () => {
    const p = (datum, mehr) => ({ engagementId: datum, datum, baustelle: "Muster Nord", offenePosten: ["SI"], storniert: false, ...mehr });
    const s = S([], { innen: leer(), schichten: [p("2026-12-25"), p("2026-12-21"), p("2027-02-01"), p("2026-12-26", { storniert: true }), p("2026-12-27", { offenePosten: [] })] });
    expect(s.voraus.map((x) => x.titel)).toEqual(["1 Posten ohne Person: Muster Nord"]);
  });
  it("aujourd'hui : la Schicht finie n'a plus besoin de personne ; en cours, de nuit ou sans heure, si (JUMEAU-2, 25.12.)", () => {
    const h = "2026-12-25", um = (z) => new Date(`2026-12-25T${z}:00+01:00`), p = (von, bis) => ({ engagementId: `${von}-${bis}`, datum: h, baustelle: "Nord", offenePosten: ["SI"], storniert: false, von, bis }), l = [p("06:00", "14:00"), p("08:00", "18:00"), p("22:00", "06:00"), p("", "")];
    const z = (jetzt, schichten = l, w = []) => befundeAus({ ...leer(), wochenplan: { objekte: w, nichtGelesen: [] } }, { heute: h, schichten, ...(jetzt ? { jetzt } : {}) }).liste.map((x) => x.id.replace("schirm:posten:", ""));
    expect(z(um("13:59"))).toHaveLength(4); expect(z(um("14:00"))).toEqual(["08:00-18:00", "22:00-06:00", "-"]); expect(z(um("23:30"))).toEqual(["22:00-06:00", "-"]); expect(z(null)).toHaveLength(4); expect(z(+um("23:30"))).toEqual(["22:00-06:00", "-"]);
    const w = (uhrzeit) => [o("w1", "schicht", "luecke", { tag: h, uhrzeit })]; expect(z(um("15:00"), [], w("06:00-14:00"))).toEqual([]); expect(z(um("13:00"), [], w("06:00-14:00"))).toHaveLength(1); expect(z(um("23:00"), [], w("nicht gelesen"))).toHaveLength(1);
  });
});

describe("chaque fait une seule fois", () => {
  const nieder = (n) => Array.from({ length: n }, (_, i) => ({ id: `m${i}`, quelle: "assistent", herkunft: "material_nachbestell_radar", regel: "bestand_niedrig", titel: `Nachbestellen · ${i}`, objekt_art: "material", objekt_ref: `h${i}`, frist: "2026-12-29", schwere: "info", inhaber: ["material"], erste_am: vor(9) }));
  it("file et écran disent la même chose : le plus complet des deux", () => {
    for (const [n, m] of [[0, 2], [1, 2], [2, 2], [3, 3]]) { const p = P(S(nieder(n), { innen: innen() }), "bed.material"); expect(p.da + p.voraus, String(n)).toBe(m); }
  });
  it("« Frist morgen : … » ne répète pas son constat ; seul, il compte comme à venir", () => {
    const a = { id: "e1", quelle: "ereignis", herkunft: "ausfall", titel: "x", daten: { tag: "2026-12-23", handelt: "einsatzleiter", ursache: "Ersatz finden" }, frist: "2026-12-23T00:00:00.000Z", schwere: "rot", inhaber: [], erste_am: vor(5) };
    const v = { id: "w1", quelle: "ereignis", herkunft: "vorausblick", regel: "frist_droht", titel: "Frist morgen: x", daten: { quelle_fakt: "e1", quelle_regel: "ausfall" }, frist: "2026-12-23T00:00:00.000Z", schwere: "orange", inhaber: [], erste_am: vor(5) };
    expect(S([a, v]).da).toHaveLength(1); expect(S([a, v]).voraus).toHaveLength(0); expect(S([a]).da[0]).toMatchObject({ titel: "Schicht ohne Besetzung", wann: "am 23.12.2026", ursache: "Ersatz finden" }); expect(S([v]).voraus.map((x) => x.platz.id)).toEqual(["g2"]);
  });
  it("un Ablauf ouvert : « in Bearbeitung », sur la place, sans compter comme une perturbation ; Lohn et Arbeitsunfall : pas ici", () => {
    const s = S([netz("unterkunft_problem", "2026-12-23", { name: "Problem in der Unterkunft (Meldung eines Mitarbeiters)" }), netz("abwesenheit_ersatz", "2026-12-20", { name: "Krankmeldung oder Absage: Ersatz" }), netz("arbeitsunfall", null), netz("monatsabschluss_lohn", null)], { innen: leer() });
    expect(s.da).toEqual([]); expect(s.laeuft.map((x) => [x.platz.id, x.titel, x.schritt])).toEqual([["g2", "Ausfall einer Person: Ersatz und Folgen", "Schritt 1 von 5: Meldung übernehmen"], ["bed.unterkunft", "Problem in der Unterkunft", "Schritt 1 von 5: Meldung übernehmen"]]);
    expect(P(s, "g2").zustand).toBe("orange"); expect(P(s, "bed.unterkunft").zustand).toBe("voraus"); expect(JSON.stringify(s)).not.toMatch(/Krank/);
  });
  it("la liste des Abläufe de l'app passe avant la file ; terminé ou annulé : rien ; pas lue : dit", () => {
    const k = (id, modell, lage, mehr) => ({ kette: { id, eroeffnetAm: vor(60), kontext: { folge: { modell: { id: modell, name: "Panne, Schaden (Netz)" } }, anlass: "GEHEIM" }, ...mehr }, lage });
    const l = [{ nr: 1, stand: "erledigt", titel: "a" }, { nr: 2, stand: "offen", titel: "Ersatz planen", profil: "fuhrpark", aufgabe: { deadline: "2026-12-22" } }];
    const s = S([{ ...netz("fahrzeug_schaden", null), objekt_ref: "k1" }], { innen: leer(), dossiers: [k("k1", "fahrzeug_schaden", l), k("k2", "fahrzeug_schaden", [l[0]]), k("k3", "fahrzeug_schaden", l, { abgebrochen: { am: "x" } }), k("k4", "vorschuss", l)] });
    expect(s.laeuft).toHaveLength(1); expect(s.laeuft[0]).toMatchObject({ titel: "Panne, Schaden", schritt: "Schritt 2 von 2: Ersatz planen", wann: "heute", verantwortlich: ["Fuhrpark"] }); expect(JSON.stringify(s)).not.toMatch(/GEHEIM/); expect(s.nichtGelesen).toEqual([]);
    expect(S([], { innen: leer() }).nichtGelesen.map((x) => x.id)).toEqual(["dossiers"]);
  });
  it("les écarts d'heures : une seule ligne pour la Lohnbuchhaltung, avec les mois et le nombre, sans nom ; un seul reste tel quel ; mois inconnu : pas de mois inventé", () => {
    const f = (i, tag) => ({ id: `kompass:lohn_ist_abweichung:x${i}`, quelle: "kompass", herkunft: "wortlaut-268", regel: "lohn_ist_abweichung", titel: `Mehr Ist-Stunden · GEHEIM ${i}`, objekt_art: "schicht", objekt_ref: `s${i}`, daten: { tag, stunden: 2 }, schwere: "orange", inhaber: ["lohn"], erste_am: vor(60 + i) });
    const viele = Array.from({ length: 234 }, (_, i) => f(i, i < 137 ? "2026-10-05" : "2026-11-05")), s = S(viele, { innen: leer(), profilNamen: { lohn: "Lohnbuchhaltung" } });
    expect(s.da).toHaveLength(1); expect(s.da[0]).toMatchObject({ titel: "Ist-Stunden Oktober und November prüfen: 234 Fälle", verantwortlich: ["Lohnbuchhaltung"], stunden: null, platz: { id: "g6" } }); expect(JSON.stringify(s)).not.toMatch(/GEHEIM/);
    expect(S([f(1, "2026-10-05"), f(2, "")], { innen: leer() }).da[0].titel).toBe("Ist-Stunden prüfen: 2 Fälle"); expect(S([f(1, "2026-10-05")], { innen: leer() }).da[0].id).toBe("kompass:lohn_ist_abweichung:x1");
  });
  it("une règle sans objet dit son titre et son nombre ; une longue liste de lecteurs n'est pas un responsable", () => {
    const f = { id: "k", quelle: "kompass", herkunft: "ln_fehlt", regel: "ln_fehlt", titel: "LN fehlt", daten: { text: "LN fehlt", anzahl: 18, ursache: "Kein Nachweis." }, schwere: "rot", inhaber: ["chefin", "lnb", "master", "qm"], erste_am: vor(9) };
    expect(S([f], { profilNamen: { lnb: "LN-Management", master: "Administrator" } }).da[0]).toMatchObject({ titel: "LN fehlt: 18 Fälle", verantwortlich: ["LN-Management"], ursache: "Kein Nachweis." });
  });
});

describe("les mots", () => {
  it("aucun reste du catalogue", () => {
    expect(titelRein("<Name>: bestätigt / abgelehnt / unsicher")).toBe("Rückmeldung eines Mitarbeiters: bestätigt, abgelehnt oder unsicher"); expect(titelRein("Andere (Grund Pflicht)")).toBe("Andere"); expect(titelRein("Übergabe / Rückgabe")).toBe("Übergabe / Rückgabe");
  });
  it("la planche : ni « ruhig » faux, ni « Stufe » sans son sens ; un bouton par perturbation réglable", () => {
    const q = { ...probe(), innen: innen(), schichten: [], ansichten: ["plan", "fzereignis", "ln"] }, t = renderToStaticMarkup(h(MotorTeile, { ort: "rk.stoerung", teile: ["stoerungen", "stufen"], modell: motorModell(q, { jetzt: JETZT, profil: "chefin" }) }));
    expect(t).toMatch(/Nicht alles gelesen bei: [^<]*Unterkunft/); expect(t).toMatch(/href="[^"]*ort=%2Ffzereignis"[^>]*>Öffnen: Fahrzeug-Ereignisse/); expect(t).toMatch(/Er schlägt vor \(Stufe 2\)/); expect(t).not.toMatch(/undefined|NaN|\[object/);
  });
  it("aucun bouton vers un écran que le profil n'a pas", () => { expect(schirmVon("plan", "g2", [])).toBe(null); expect(schirmVon("plan", "g2", null)).toBe(null); expect(schirmVon("abwesenheiten", "g2", ["plan"])).toEqual({ pfad: "/plan", name: "Wochenplan" }); });
});

describe("la lecture des écrans", () => {
  it("un refus ou une chute vaut null ; sans intérieur : rien de lu", async () => {
    const lesen = vi.fn(async ({ domaene }) => { if (domaene === "qm") throw new Error("x"); return domaene === "material" ? { art: "kein" } : { modell: { domaene, objekte: [] } }; });
    const r = await schirmeLesen({ innen: { lesen }, _q: { leitstand: { weeks: [] } } }); expect(lesen).toHaveBeenCalledTimes(BEFUND_DOMAENEN.length); expect(r.innen.qm).toBe(null); expect(r.innen.material).toBe(null); expect(r.innen.fuhrpark.objekte).toEqual([]); expect(r.schichten).toEqual([]);
    expect(await schirmeLesen(null)).toEqual({ innen: null, schichten: null });
  });
  it("à l'ouverture de la ville : aucun écran lu ; à la première place : une fois ; le nom ne fait rien relire", async () => {
    const L = { motorLesen: vi.fn(async () => probe()), motorHoeren: () => () => {}, schirmeLesen: vi.fn(async () => ({ innen: innen(), schichten: [] })) }, sp = motorSpeicher({ uhr: () => JETZT, laden: async () => L });
    const a = sp.halten({ profil: "chefin" }); await vi.waitFor(() => expect(sp.stand()).not.toBe(null)); expect(L.schirmeLesen).not.toHaveBeenCalled(); expect(sp.stand().stoerungen.laedt).toBe(true);
    const b = sp.halten({ profil: "chefin", namen: true, schirme: true }); await vi.waitFor(() => expect(sp.stand().stoerungen.laedt).toBe(false)); expect(L.schirmeLesen).toHaveBeenCalledTimes(1); expect(L.motorLesen).toHaveBeenCalledTimes(1);
    const c = sp.halten({ profil: "chefin", schirme: true }); expect(L.schirmeLesen).toHaveBeenCalledTimes(1); c(); b(); a();
  });
});
