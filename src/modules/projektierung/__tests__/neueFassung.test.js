// ============================================================
//  PROJEKTIERUNG · BANC — une nouvelle édition du Sicherungsplan recontrôle la planification
//
//  Concept d'optimisation, Baustein 6 (17.11.2026).
//    ① la clé : éteinte par défaut ;
//    ② la même lecture deux fois : rien ne change, aucune Schicht n'est signalée ;
//    ③ la nouvelle édition raccourcit la validité : la Schicht d'après n'y correspond plus,
//       celle d'avant reste conforme ; l'écart qui existait déjà n'est pas compté comme neuf ;
//    ④ les Schichten passées ou annulées ne sont pas jugées ; sans les deux lectures, rien ;
//    ⑤ l'écran : la phrase, ce qui a changé, la Schicht touchée et son bouton.
//  Plan, personnes et semaines inventés (szenarienFixture.js).
// ============================================================
import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { dossierMit, planMit } from "./szenarienFixture.js";
import { neueFassungAn } from "../schalter.js";
import { FASSUNG_STAND, fassungSatz, neueFassungPruefung } from "../neueFassung.js";
import NeueFassung from "../components/NeueFassung.jsx";

const NR = "XX9-26-00001";
const HEUTE = "2026-03-09";
const VOLL = [["150 SA", "Anna Beispiel"], ["400 ATWS BED", "Emil Probe"], ["425 WS HFE", "Bert Muster"], ["425 WS HFE", "Cem Probe"]];
const slug = (n) => n.toLowerCase().replace(/\s+/g, "-");
const titel = (name, code) => ({ id: `q-${slug(name)}-${code}`, maId: slug(name), name: `Nachweis ${code}`, ablauf: "2027-12-31", fuerFunktionen: [code] });
const QUALIS = [titel("Anna Beispiel", "150"), titel("Emil Probe", "400"), titel("Bert Muster", "425"), titel("Cem Probe", "425")];

/** Une semaine d'un Kasten (lundi 09.03.2026) : une Schicht par jour de `tage`, la même équipe. */
function woche(tage = [1, 3], pers = VOLL, mehr = {}) {
  const b = emptyBlock();
  b.titles = Array(7).fill("Musterstadt Gleismessung km 12,5");
  for (const d of tage) b.days[d] = { ...b.days[d], uhrzeit: "08:00-16:00", z: { sipla: NR }, ...(mehr[d] || {}) };
  b.pers = pers.map(([funktion, gemeldet]) => ({ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d) ? { funktion, gemeldet, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }));
  return [{ tag: "W1", monday: new Date("2026-03-09T00:00:00"), blocks: [b] }];
}
const alt = () => dossierMit({}).dossier;
/** La nouvelle édition : le plan n'est plus en vigueur que jusqu'au mercredi 11.03.2026. */
const neu = () => { const m = planMit({}); m.kopf = { ...m.kopf, ausserKraft: { datum: "11.03.2026", uhrzeit: "17:00" }, ausgabe: "3.0" }; return { ...dossierMit({ modell: m }).dossier, id: "d-neu" }; };
const pruefung = (p = {}) => neueFassungPruefung({ alt: alt(), neu: neu(), weeks: woche(), qualis: QUALIS, heute: HEUTE, haus: {}, ...p });

afterEach(() => _readFromFuerBank(null));

describe("① la clé", () => {
  it("éteinte par défaut ; le module seul ne l'allume pas", () => {
    expect(neueFassungAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an" });
    expect(neueFassungAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", "projektierung:neue_fassung": "an" });
    expect(neueFassungAn()).toBe(true);
  });
});

describe("② la même lecture deux fois", () => {
  it("rien n'a changé, et aucune Schicht n'est signalée", () => {
    const r = pruefung({ neu: alt() });
    expect(r.geaendert).toBe(0);
    expect(r.zaehler).toMatchObject({ geprueft: 2, neuAbweichend: 0, weiterAbweichend: 0, entspricht: 2 });
    expect(fassungSatz(r.zaehler)).toBe("Alle 2 geplanten Schichten entsprechen auch der neuen Fassung.");
  });
});

describe("③ la nouvelle édition raccourcit la validité", () => {
  it("la Schicht du jeudi ne correspond plus ; celle du mardi reste conforme", () => {
    const r = pruefung();
    expect(r.nummer).toBe(NR);
    expect(r.geaendert).toBeGreaterThan(0);
    expect(r.zaehler).toMatchObject({ geprueft: 2, neuAbweichend: 1, entspricht: 1 });
    expect(r.ungeprueft).toBe(true);   // une lecture neuve est un Entwurf : dit une fois, pas sur chaque Schicht
    expect(r.schichten[0]).toMatchObject({ stand: FASSUNG_STAND.NEU_ABWEICHEND, datum: "2026-03-12", schluessel: "W1|0|3" });
    expect(r.schichten[0].neu.length).toBeGreaterThan(0);
    expect(r.schichten[0].ziel).toMatchObject({ view: "plan", weekTag: "W1", bi: 0 });
    expect(r.schichten[1]).toMatchObject({ stand: FASSUNG_STAND.ENTSPRICHT, datum: "2026-03-10", neu: [] });
    expect(fassungSatz(r.zaehler)).toBe("1 geplante Schicht entspricht der neuen Fassung nicht mehr.");
  });
  it("un écart qui existait déjà sous l'ancienne édition n'est pas compté comme neuf", () => {
    const r = pruefung({ weeks: woche([1], VOLL.slice(0, 3)) });   // un Handschalter manque, avant comme après
    expect(r.zaehler).toMatchObject({ geprueft: 1, neuAbweichend: 0, weiterAbweichend: 1 });
    expect(r.schichten[0].neu).toEqual([]);
    expect(r.schichten[0].bleibt.length).toBeGreaterThan(0);
    expect(fassungSatz(r.zaehler)).toBe("Die neue Fassung bringt keine neue Abweichung. Die bisherigen Abweichungen bleiben.");
  });
});

describe("④ ce qui n'est pas jugé", () => {
  it("une Schicht passée n'est pas comptée", () => {
    const r = pruefung({ heute: "2026-03-11" });
    expect(r.schichten.map((s) => s.datum)).toEqual(["2026-03-12"]);
  });
  it("sans l'une des deux lectures : rien", () => {
    expect(neueFassungPruefung({ alt: null, neu: neu(), weeks: woche(), heute: HEUTE })).toBe(null);
    expect(neueFassungPruefung({ alt: alt(), neu: null, weeks: woche(), heute: HEUTE })).toBe(null);
  });
  it("aucune Schicht ne cite le plan : c'est dit", () => {
    const r = pruefung({ weeks: [] });
    expect(r.zaehler.geprueft).toBe(0);
    expect(fassungSatz(r.zaehler)).toBe("Keine kommende Schicht im Wochenplan nennt diesen Sicherungsplan.");
  });
});

describe("⑤ l'écran", () => {
  const bild = (p = {}) => renderToStaticMarkup(createElement(NeueFassung, { alt: alt(), neu: neu(), data: { weeks: woche() }, qualis: QUALIS, haus: {}, heute: HEUTE, oeffneZiel: () => {}, onVergleich: () => {}, ...p }));
  it("la phrase, ce qui a changé, la Schicht touchée et son bouton", () => {
    const html = bild();
    expect(html).toContain("NEUE FASSUNG DES SICHERUNGSPLANS");
    expect(html).toContain('data-urteil="abweichung"');
    expect(html).toContain('data-betroffen="1"');
    expect(html).toContain("1 geplante Schicht entspricht der neuen Fassung nicht mehr.");
    expect(html).toContain("12.03.2026");
    expect(html).toContain("Im Wochenplan klären");
    expect(html).toContain("Beide Lesungen vergleichen");
    expect(html).toContain("Die neue Fassung ist noch nicht geprüft.");
    expect(html).not.toContain("kf-chip");
  });
  it("tout correspond : la phrase le dit, aucune Schicht n'est listée", () => {
    const html = bild({ neu: alt() });
    expect(html).toContain('data-urteil="entspricht"');
    expect(html).toContain("Im gelesenen Plan hat sich nichts geändert");
    expect(html).not.toContain("projektierung-neue-fassung-schicht");
  });
  it("sans Wochenplan lu : le bloc ne paraît pas", () => {
    expect(bild({ data: {} })).toBe("");
  });
});
