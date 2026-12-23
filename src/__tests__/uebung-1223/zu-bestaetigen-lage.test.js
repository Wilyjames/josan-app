// Übung C2 (12.→13.01.2027), point 4 : la Lage de la Chefin disait « zu bestätigen — Verfügbarkeit nicht erklärt » et
// « 3 · Bestätigt: nicht gelesen » pour une Schicht que les deux personnes avaient confirmée au téléphone.
// Cause : la V2 ne lisait que `state:verf`. Une Zusage vaut déclaration pour CETTE Schicht (personal/antwortWirkung.js).
// Tout est inventé, en mémoire ; la porte de confirmation est la vraie (lib/woche.js).
import { describe, it, expect, afterEach } from "vitest";
import { weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { namensSchluessel } from "../../lib/format.js";
import { v2BestaetigteLaden } from "../../lib/v2Zufuhr.js";
import { personalEingabeAusApp } from "../../modules/v2/personal/lesen/quellen.js";
import { personalPruefen } from "../../modules/v2/personal/motor.js";
import { anschlussLesen } from "../../modules/v2/anschluss/lesen.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { appStand, appStandMelden, appStandVersion, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { wocheSelbstAnstossen, _wocheSelbstLeeren } from "../../modules/v2/anschluss/wocheSelbst1221.js";
import { appTorSetzen, _appTorLeeren } from "../../modules/v2/kern/appTor.js";
import { ketteEinsatz } from "../../modules/v2/ansicht/lagekomplett/modell.js";

const TAG = "11.01-17.01.27", ISO = "2027-01-12";
const woche = (uhr = "08:00-16:00", leute = [["Mila Muster", "p-1"], ["Kim Probe", "p-2"]]) => {
  const leer = () => Array.from({ length: 7 }, () => ({}));
  const days = leer(); days[1] = { uhrzeit: uhr };
  const titles = Array(7).fill(""); titles[1] = "Probeort";
  return { tag: TAG, monday: "2027-01-11T11:00:00.000Z", blocks: [{ titles, days, pers: leute.map(([gemeldet, maId]) => { const perDay = leer(); perDay[1] = { gemeldet, funktion: "100 SI", maId }; return { perDay }; }) }] };
};
const zusage = (...wer) => ({ conf: {}, conf2: Object.fromEntries(wer.map(([name, pi]) => [`${TAG}_${namensSchluessel(name)}`, { schichten: { [`b0:t1:p${pi}`]: { st: "bestaetigt", ts: "2027-01-12T05:50:00.000Z", v: null, snap: null } } }])) });
const richter = { qualifikationFuer: () => "ja", abwesenheitAm: () => null, schulungAm: () => null, maPlanbar: () => ({ planbar: true }) };
const app = { sd: { mitarbeiter: [{ id: "p-1", name: "Mila Muster" }, { id: "p-2", name: "Kim Probe" }] }, qualis: [], antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [], verf: {} };
const urteil = (w, bestaetigungen, verf = {}) => personalPruefen(personalEingabeAusApp({ weeks: [w], ...app, verf, von: ISO, bis: ISO, richter, bestaetigungen })).verdikte[0];

afterEach(() => setBestaetigungsTor(null));

describe("eine Zusage erklärt die Verfügbarkeit für diese Schicht", () => {
  it("v2Zufuhr sagt je Schicht, wer zugesagt hat (Tor der App, nichts neu gerechnet)", async () => {
    const w = woche(); setBestaetigungsTor(zusage(["Mila Muster", 0]));
    expect(weekEinsaetze(w).length).toBe(2);
    expect(await v2BestaetigteLaden({ weeks: [w] })).toEqual({ [`${TAG}|0|1`]: { von: "08:00", bis: "16:00", ja: [{ maId: "p-1", name: "Mila Muster" }] } });
  });
  it("Tor nicht geladen: null, nie « niemand »", async () => { expect(await v2BestaetigteLaden({ weeks: [woche()] })).toBe(null); });
  it("beide zugesagt: bereit; eine fehlt: nur sie ist « nicht erklärt »", async () => {
    const w = woche();
    setBestaetigungsTor(zusage(["Mila Muster", 0], ["Kim Probe", 1]));
    expect(urteil(w, await v2BestaetigteLaden({ weeks: [w] })).zustand).toBe("bereit");
    setBestaetigungsTor(zusage(["Mila Muster", 0]));
    const v = urteil(w, await v2BestaetigteLaden({ weeks: [w] }));
    expect(v.zustand).toBe("zu_bestaetigen");
    const offen = v.gruende.map((g) => g.text).join(" ");
    expect(offen).toContain("p-2"); expect(offen).not.toContain("p-1");
  });
  it("die Zusage gilt nur für ihre Uhrzeit und ihre Person; ein « nein » bleibt nein", async () => {
    const w = woche(); setBestaetigungsTor(zusage(["Mila Muster", 0], ["Kim Probe", 1]));
    const b = await v2BestaetigteLaden({ weeks: [w] });
    expect(urteil(woche("18:00-23:00"), b).zustand).toBe("zu_bestaetigen");
    expect(urteil(woche("08:00-16:00", [["Mila Muster", "p-1"], ["Neu Person", "p-3"]]), b).zustand).not.toBe("bereit");
    expect(urteil(w, b, { "p-1": { [ISO]: "nein" } }).zustand).not.toBe("bereit");
  });
  it("ohne diese Lesung: wie bisher « zu bestätigen »", () => { expect(urteil(woche(), null).zustand).toBe("zu_bestaetigen"); });
  it("anschlussLesen reicht sie durch", async () => {
    const w = woche(); setBestaetigungsTor(zusage(["Mila Muster", 0], ["Kim Probe", 1]));
    const a = anschlussLesen({ ...app, weeks: [w], bestaetigungen: await v2BestaetigteLaden({ weeks: [w] }) }, { von: ISO, bis: ISO, richter });
    expect(personalPruefen(a.eingabe).verdikte[0].zustand).toBe("bereit");
  });
});

describe("Glied 3 « Bestätigt » einer Schicht, die noch kommt", () => {
  const V = (bestaetigt) => ({ baustelle: "Probeort", zustand: "bereit", segment: { von: 1000, bis: 1480 }, quellen: { Wochenplan: "gelesen" }, fehlend: [], gruende: [], ...(bestaetigt ? { bestaetigt } : {}) });
  const drei = (v) => ketteEinsatz(v, [], { jetzt: 500 }).glieder[2];
  it("2 von 2: erfüllt; 1 von 2: offen; nicht gelesen bleibt nicht gelesen", () => {
    expect(drei(V({ ja: 2, soll: 2 }))).toMatchObject({ zustand: "erfuellt", wert: "2 von 2 bestätigt" });
    expect(drei(V({ ja: 1, soll: 2 }))).toMatchObject({ zustand: "offen", wert: "1 von 2 bestätigt" });
    expect(drei(V(null)).zustand).toBe("ungelesen");
  });
});

describe("die V2 liest die Zusagen selbst (auch bei offenem Wochenplan)", () => {
  afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _wocheSelbstLeeren(); _appTorLeeren(); });
  it("legt sie ab, einmal: gleicher Inhalt weckt niemanden", async () => {
    schalterLeserSetzen(() => ({ "concept:v2_echte_daten_1217": "an", "fix:v2_wochenplan_selbst_1221": "an" }));
    const w = woche(); setBestaetigungsTor(zusage(["Mila Muster", 0]));
    appStandMelden({ weeks: [w], sd: app.sd, week: w });   // der Wochenplan ist offen: er behält die Hand
    appTorSetzen({ v2Zufuhr: () => ({ v2WocheLaden: async () => ({ weeks: [w], week: w }), v2BestaetigteLaden }) });
    await wocheSelbstAnstossen({ sofort: true, darf: () => true });
    expect(appStand().bestaetigungen[`${TAG}|0|1`].ja).toEqual([{ maId: "p-1", name: "Mila Muster" }]);
    const vorher = appStandVersion();
    await wocheSelbstAnstossen({ sofort: true, darf: () => true });
    expect(appStandVersion()).toBe(vorher);
  });
});
