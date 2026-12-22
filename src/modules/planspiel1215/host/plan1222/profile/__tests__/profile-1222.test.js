// PLANSPIEL · PLAN 1222 · profile/ — les modèles purs du plan B, sur le VRAI catalogue (docs/planspiel-1215/katalog-1213.json) et
// les vraies définitions de l'app (PROFIL_REGELKREISE, HEBEL, DROLE_LABEL). Aucune base, aucun réseau, aucun nom réel.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { DROLE_LABEL } from "../../../../../../lib/roles.js";
import { PROFIL_REGELKREISE } from "../../../../../zwillingRegler/etape4/profilRegelkreis.js";
import { HEBEL } from "../../../../../zwillingRegler/leitstand/ziele.js";
import { MODUL_KARTE } from "../../../../../zwillingRegler/etape5/modulKarte.js";
import { FUNKTION_ABTEILUNG } from "../../../../../tagesbericht/zwillingLernenKomplett.js";
import { PROFILE, PROFIL_NAME, TERRAIN } from "../daten.js";
import { MODULE, moduleNachDomaene, moduleFuerAnsicht } from "../module.js";
import { REGELN, regelFuer, empfaenger, wirkung, stufeVon, autonomieNach, vertretungStand, mitAbwesenheit, lastJeProfil, uebergang, zeileFiche, zeilenFiltern } from "../zeilen.js";
import { profilKreise, meinZwilling, dreiAktionen, IST_MODULE } from "../kreise.js";
import { FUNKTIONEN, funktionenHeute } from "../funktionen.js";
import { messung, herkunft } from "../../stunde/_vertrag.js";
import { probeStand } from "../../stunde/_probe.js";
import { mechanismen, SCHLUESSEL } from "../mechanismen.js";
import { profileModell } from "../modell.js";
import { schirmStand } from "../schirme.js";
import { ruhig } from "./_schirm.js";
const RUHIG = schirmStand(ruhig(), "2026-12-22");

const Z = JSON.parse(readFileSync("docs/planspiel-1215/katalog-1213.json", "utf8")).zeilen;
const DA = PROFILE.map((p) => ({ profil: p, abwesend: false, vertretung: p === "einsatzleiter" ? "teamleiter" : p === "statistiker" ? "projektmanager" : null }));
const S = vertretungStand(DA);
const standMit = (h) => { const v = Object.values(h).reduce((a, b) => a + b, 0);
  return { profile: PROFILE.map((key) => ({ key, faelle: null, ziele: [], totzeit: null, gewicht: v ? (h[key] || 0) / v : 0, messung: messung({ soll: 100, sollHerkunft: herkunft("leitung"), ist: 100 - (h[key] || 0), istQuelle: "Probe", istZeit: "2026-12-22T05:00:00Z" }) })),
    engpass: { nr: 2, key: "geplant" }, summe: { verlust: v, stimmt: true, organisation: { je: Object.entries(h).map(([profil, stunden]) => ({ profil, stunden })), rest: 0, gruende: [] } } }; };
const erreicht = (p) => ({ ziele: PROFIL_REGELKREISE[p].ziele.map((z) => ({ id: z.id, text: z.text, stand: "erreicht", faelle: 0 })) });

describe("die 1535 Zeilen", () => {
  it("die Last je Profil sind die Zahlen des Konzepts (Kap. 10), dazu 76 an alle", () => {
    const l = lastJeProfil(Z, S);
    expect(Object.fromEntries(Object.entries(l).map(([p, x]) => [p, x.eigen]))).toEqual({ master: 141, chefin: 275, teamleiter: 170, einsatzleiter: 264, statistiker: 22, kraftstoff: 100, fuhrpark: 101,
      verwaltung: 148, lohn: 190, material: 132, lnb: 111, projektmanager: 70, unterkunft: 82, fahrgemeinschaft: 56, qm: 114, mitarbeiter: 186, sakra: 22 });
    // une ligne à la fois nommée et « à tous » compte une fois, comme nommée
    for (const p of PROFILE) { const beide = Z.filter((z) => z.v.includes(p) && z.v.includes("cockpit")).length; expect(l[p].alle).toBe(76 - beide); expect(l[p].heute).toBe(l[p].eigen + l[p].alle); }
    expect(lastJeProfil(null)).toBeNull();
  });
  it("jede Zeile hat Empfänger, jeder Empfänger genau eine Regel von 1 bis 10", () => {
    const gesehen = new Set();
    for (const z of Z) { const e = empfaenger(z, S); expect(e.length).toBeGreaterThan(0); for (const x of e) { expect(x.regeln).toHaveLength(1); expect(x.regeln[0]).toBeLessThan(11); gesehen.add(x.regeln[0]); } }
    expect([...gesehen].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(REGELN).toHaveLength(11);
    expect(regelFuer({ m: "ln" }, "lnb")).toBe(1); expect(regelFuer({ m: "ln" }, "material")).toBe(2); expect(regelFuer({ m: "arbeitsunfall" }, "qm")).toBe(8);
  });
  it("Abwesenheit: die Zeilen gehen zur Vertretung und kommen genau so zurück", () => {
    const vorher = lastJeProfil(Z, S), weg = mitAbwesenheit(S, "einsatzleiter"), mitte = lastJeProfil(Z, weg);
    expect(mitte.einsatzleiter).toMatchObject({ heute: 0, abgegeben: vorher.einsatzleiter.heute, an: "teamleiter", stand: "abwesend" });
    expect(mitte.teamleiter.heute).toBe(vorher.teamleiter.heute + mitte.teamleiter.uebernommen); expect(mitte.teamleiter.von).toEqual(["einsatzleiter"]);
    const [g] = uebergang(Z, S, weg); expect(g).toMatchObject({ von: "einsatzleiter", nach: "teamleiter", richtung: "geht", neu: mitte.teamleiter.uebernommen, zeilen: vorher.einsatzleiter.heute });
    const zurueck = mitAbwesenheit(weg, "einsatzleiter", false); expect(lastJeProfil(Z, zurueck)).toEqual(vorher);
    expect(uebergang(Z, weg, zurueck)[0]).toMatchObject({ von: "teamleiter", nach: "einsatzleiter", richtung: "kommt_zurueck" });
    expect(S.einsatzleiter.abwesend).toBe(false);   // l'état lu n'est jamais modifié
  });
  it("ohne Vertretung bleiben die Zeilen beim Profil und es wird gesagt; nicht gelesen bleibt unbekannt", () => {
    const l = lastJeProfil(Z, mitAbwesenheit(S, "lnb")); expect(l.lnb).toMatchObject({ stand: "ohne_vertretung", an: null, abgegeben: 0 });
    expect(empfaenger(Z[0], null).every((e) => e.stand === "unbekannt" || TERRAIN.includes(e.profil))).toBe(true);
  });
  it("Fiche: Regel, Stufe und Wirkung; ohne Lesung keine erfundene Stufe", () => {
    const z = Z.find((x) => x.id === "7b53b1dddf"), a = autonomieNach({ zeilen: [{ id: z.id, stufe: 3, grenze: 4, gesetzt: true }] });
    const fi = zeileFiche(z, { stand: S, autonomie: a });
    expect(fi.stufe.text).toBe("Stufe 3 · Nach Ja ausführen (höchstens 4)"); expect(fi.empfaenger[0].warum[0].label).toBeTruthy();
    expect(stufeVon(z, null)).toMatchObject({ stufe: null, text: "nicht gelesen" });
    const w = wirkung(z); expect(w.eigen.map((x) => x.key)).toContain("geplant"); expect(w.kreuz.map((x) => x.key)).toEqual(expect.arrayContaining(["unterkunft", "bilanz"]));
    for (const x of Z) { const y = wirkung(x), k = [...y.eigen, ...y.kreuz].map((p) => p.key); expect(new Set(k).size).toBe(k.length); }
    expect(zeilenFiltern(Z, { profil: "statistiker" })).toHaveLength(98); expect(zeilenFiltern(null)).toBeNull();
  });
});

describe("die 73 Module", () => {
  it("73 in 9 Bereichen, keine Zeile geht verloren", () => {
    const r = moduleNachDomaene(Z);
    expect(r.anzahl).toBe(73); expect(new Set(MODULE.map((x) => x.id)).size).toBe(73); expect(r.domaenen).toHaveLength(9);
    expect(r.domaenen.map((d) => d.zeilen)).toEqual([180, 161, 215, 163, 132, 162, 178, 231, 113]);
    for (const d of r.domaenen) expect([...d.module, ...d.ausserhalb].reduce((s, x) => s + x.zeilen, 0)).toBe(d.zeilen);
    expect(MODULE.filter((x) => x.technisch)).toHaveLength(15);
    for (const x of r.domaenen.flatMap((d) => d.module)) expect(x.technisch).toBe(x.zeilen === 0);
    for (const x of moduleNachDomaene(null).domaenen.flatMap((d) => d.module)) expect(x.zeilen).toBeNull();
  });
  it("jedes Modul ist ein Ordner der App, jeder Link führt in ein Fenster und zurück", () => {
    for (const x of MODULE) { expect(existsSync(`src/modules/${x.id}`), x.id).toBe(true); expect(x.tut.length).toBeGreaterThan(10);
      if (x.ansicht) { expect(MODUL_KARTE[x.ansicht], x.id).toBeTruthy(); expect(moduleFuerAnsicht(x.ansicht)).toContain(x); } }
    expect(moduleFuerAnsicht("gibtsnicht")).toEqual([]);
  });
});

describe("die 15 Kreise und Mein Zwilling", () => {
  const code = { regelkreise: PROFIL_REGELKREISE, hebel: HEBEL, katalog: new Map(Z.map((z) => [z.id, z])) };
  it("Namen, Ziele, Hebel und Module kommen aus der App", () => {
    expect(Object.keys(PROFIL_REGELKREISE).sort()).toEqual([...PROFILE].sort()); for (const p of PROFILE) expect(PROFIL_NAME[p]).toBe(DROLE_LABEL[p]);
    const { kreise } = profilKreise(code); expect(kreise).toHaveLength(15);
    for (const k of kreise) { expect(k.ziele.length).toBeGreaterThan(0); expect(k.hebel.length).toBeGreaterThan(0); expect(k.hebel.every((h) => h.imKatalog)).toBe(true); expect(k.module.length).toBe(IST_MODULE[k.profil].length); expect(k.haeltText).toBeTruthy();
      expect(k.zustand).toBe("nicht_gelesen"); expect(k.abstandText).toBe("nicht gelesen"); }
  });
  it("Gewicht, Verlust und Rest kommen aus dem gemeinsamen Stand (Probe von STUNDE), nichts wird neu gerechnet", () => {
    const stand = probeStand(), r = profilKreise({ ...code, stand }), je = Object.fromEntries(r.kreise.map((k) => [k.profil, k]));
    for (const p of stand.profile) expect(je[p.key].gewicht.anteil).toBe(p.gewicht === 0 && p.messung.nichtGelesen ? null : p.gewicht);
    expect(r.kreise.reduce((s, k) => s + k.verlust, 0) + r.summe.rest).toBeCloseTo(stand.summe.verlust); expect(r.summe).toMatchObject({ verlust: stand.summe.verlust, stimmt: true });
    expect(je.einsatzleiter).toMatchObject({ bremst: true, zustand: "rot" }); expect(je.kraftstoff).toMatchObject({ einheit: "Fälle", abstandText: "2 Fälle über dem Soll", zustand: "orange" });
    expect(je.master.verlust).toBeNull(); expect(je.projektmanager.soll.text).toBe("nicht festgelegt"); expect(je.lnb.soll.wert - je.lnb.ist.wert - je.lnb.unterwegs).toBeCloseTo(je.lnb.abstand); expect(je.master.ist).toMatchObject({ wert: null, text: "nicht gelesen", nichtGelesen: "Konten der App" }); expect(je.verwaltung.soll.herkunft).toBe("Startwert"); expect(je.verwaltung.abstandText).toBe("8 Std. über dem Soll");
  });
  it("Abweichung ist orange, der Engpass rot, im Soll grün; ohne Stand gibt es keine Summe", () => {
    const r = profilKreise({ ...code, stand: standMit({ einsatzleiter: 30, lnb: 10 }) }), z = (p) => r.kreise.find((k) => k.profil === p);
    expect(z("einsatzleiter")).toMatchObject({ zustand: "rot", abstandText: "30 Std. fehlen", verlustText: "30 Std. verloren" }); expect(z("einsatzleiter").gewicht.text).toBe("75 % der verlorenen Stunden");
    expect(z("lnb").zustand).toBe("orange"); expect(z("lohn")).toMatchObject({ zustand: "gruen", abstandText: "im Soll" }); expect(z("qm")).toMatchObject({ zustand: "nicht_gelesen", abstandText: "nicht gelesen" });
    expect(profilKreise({ ...code, schirm: RUHIG, stand: standMit({}) }).kreise.find((k) => k.profil === "qm")).toMatchObject({ zustand: "teils", abstandText: "im Soll" }); expect(profilKreise(code).summe).toBeNull();
    const z2 = profilKreise({ ...code, ziele: { lnb: erreicht("lnb"), chefin: erreicht("chefin") } }).kreise; expect(z2.find((k) => k.profil === "lnb").zustand).toBe("nicht_gelesen"); expect(z2.find((k) => k.profil === "chefin").zustand).toBe("gruen");   // un maillon sans stand lu n'est jamais vert
  });
  it("höchstens drei Aktionen, nach Stunden; unbekannte Stunden zuletzt", () => {
    const a = dreiAktionen([{ id: 1, text: "a" }, { id: 2, text: "b", stunden: 8 }, { id: 3, text: "c", stunden: 24 }, { id: 4, text: "d", stunden: 16 }]);
    expect(a.map((x) => x.id)).toEqual([3, 4, 2]); expect(a[0].stundenText).toBe("löst 24 Std."); expect(dreiAktionen(null)).toBeNull();
    expect(dreiAktionen([{ id: 1, text: "a" }])[0].stundenText).toBe("Stunden nicht gemessen");
  });
  it("„Alles erledigt“ nur, wenn es wahr ist", () => {
    const kreise = profilKreise({ ...code, stand: standMit({}), ziele: { lnb: erreicht("lnb") } }), arbeit = { gelesen: true, aktionen: [], stumm: [], faelle: 0 };
    const wahr = (o) => meinZwilling({ profil: "lnb", kreise, arbeit, ...o }).erledigt;
    expect(wahr({})).toEqual({ wahr: true, satz: "Alles erledigt", offen: [] });
    expect(wahr({ arbeit: null }).wahr).toBe(false); expect(wahr({ arbeit: { ...arbeit, stumm: [{ regel: "x" }] } }).wahr).toBe(false);
    expect(wahr({ arbeit: { ...arbeit, aktionen: [{ id: 1, text: "a" }] } }).offen).toEqual(["1 Fall ist offen."]);
    expect(wahr({ kreise: profilKreise({ ...code, stand: standMit({}) }) }).wahr).toBe(false);
    expect(wahr({ kreise: profilKreise({ ...code, stand: standMit({ lnb: 4 }), ziele: { lnb: erreicht("lnb") } }) }).offen).toEqual(["Der Stand liegt neben dem Soll: 4 Std. fehlen", "Hier gehen Stunden verloren: 4 Std."]);
    expect(wahr({ kreise: profilKreise({ ...code, ziele: { lnb: erreicht("lnb") } }) }).wahr).toBe(false);
    expect(meinZwilling({ profil: "mitarbeiter", kreise })).toBeNull();
  });
});

describe("die 17 Funktionen", () => {
  const T = "2026-12-22", tag = (o) => ({ datum: T, werktag: true, konflikt: false, rang: null, ...o });
  const plan = { funktionen: [], fenster: [{ profil_id: "u1", von: "2026-12-21", bis: "2026-12-24" }], kann_nicht: [{ funktion_id: "qm", datum: T, profil_id: "u2" }],
    raenge: [{ funktion_id: "qm", profil_id: "u3", rang: 2, gueltig_ab: "2026-01-01" }, { funktion_id: "qm", profil_id: "u2", rang: 1, gueltig_ab: "2026-01-01" }],
    tage: [tag({ funktion_id: "qm", traeger: "u3", art: "vertretung", rang: 2 }), tag({ funktion_id: "steuer", traeger: null, art: "ungedeckt" }), tag({ funktion_id: "verwaltung", traeger: "u4", art: "haupt" }),
      tag({ funktion_id: "verwaltung", datum: "2026-12-23", traeger: null, art: "ungedeckt" })] };
  const stamm = { zuordnungen: [{ funktion_id: "qm", profil_id: "u1", art: "haupt", gueltig_ab: "2026-01-01" }] };
  const namen = { u1: "Person Eins", u3: "Person Drei" };
  it("17, mit der Abteilung der App", () => {
    expect(FUNKTIONEN).toHaveLength(17); for (const x of FUNKTIONEN) expect(x.abteilung).toBe(FUNKTION_ABTEILUNG[x.id] || null);
  });
  it("Träger, Vertretung, wer heute trägt, Abwesenheit ohne Grund", () => {
    const r = funktionenHeute({ plan, stamm, heute: T, namen, namenErlaubt: true }), q = r.funktionen.find((x) => x.id === "qm");
    expect(q).toMatchObject({ zustand: "vertreten", traeger: { name: "Person Drei", art: "vertretung" } }); expect(q.titular[0]).toMatchObject({ name: "Person Eins", text: "abwesend bis 24.12.2026" });
    expect(q.vertretung.map((v) => [v.rang, v.kannNicht])).toEqual([[1, true], [2, false]]); expect(r.ungedeckt).toBe(1); expect(r.funktionen.find((x) => x.id === "verwaltung").naechsteLuecke).toBe("23.12.2026");
  });
  it("ohne Recht kein Name, ohne Lesung kein erfundener Stand", () => {
    const r = funktionenHeute({ plan, stamm, heute: T, namen, namenErlaubt: false }); expect(JSON.stringify(r)).not.toMatch(/Person (Eins|Drei)|"u[1-4]"/);
    const n = funktionenHeute({ heute: T, darfLesen: false }); expect(n.ungedeckt).toBeNull(); expect(r.funktionen.find((x) => x.id === "sicherung").zustandText).toBe("In der App nicht angelegt"); expect(funktionenHeute({ plan: { ...plan, von: "2026-12-01", bis: "2026-12-02" }, heute: T }).gelesen).toBe(false); expect(n.funktionen).toHaveLength(17); expect(n.grund).toContain("nur die Leitung"); expect(n.funktionen.every((x) => x.zustand === "nicht_gelesen")).toBe(true);
  });
});

describe("die alten Verteilwege und das ganze Modell", () => {
  it("markiert, solange es sie gibt", () => {
    const { katalog, rueckbau, eine } = SCHLUESSEL, k = (...l) => Object.fromEntries(l.map((x) => [x, "an"]));
    expect(mechanismen({}).noch).toBe(4); expect(mechanismen(k(katalog)).liste.map((x) => x.zustand)).toEqual(["teilweise", "teilweise", "teilweise", "alt"]);
    const p = mechanismen(k(katalog, rueckbau, eine)); expect(p.liste.map((x) => x.zustand)).toEqual(["abgeloest", "abgeloest", "abgeloest", "teilweise"]); expect(p.satz).toBe("1 von 4 alten Wegen ist noch da.");
    expect(mechanismen(null).noch).toBeNull();
  });
  it("leer: alles sagt „nicht gelesen“; gespielt: die Abwesenheit wirkt nur in der Kopie", () => {
    const leer = profileModell({ profil: "lnb", heute: "2026-12-22" }); expect(leer.mein.erledigt.wahr).toBe(false); expect(leer.last).toBeNull(); expect(leer.zeile("x")).toBeNull();
    const m = profileModell({ profil: "teamleiter", heute: "2026-12-22", quellen: { katalog: Z, vertretungen: DA }, spiel: { abwesend: ["einsatzleiter"] } });
    expect(m.spielt).toBe(true); expect(m.mein.uebernimmt[0].name).toBe("Einsatzleitung"); expect(m.uebergang[0].nach).toBe("teamleiter"); expect(DA.every((x) => !x.abwesend)).toBe(true);
  });
});
