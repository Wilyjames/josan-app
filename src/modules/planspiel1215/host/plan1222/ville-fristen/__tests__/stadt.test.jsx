import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { compte4Anlegen, LOTS } from "../../compte4/tor.js";
import * as LOT from "../../compte4/lots/ville-fristen.js";
import { villeFristenAn, VILLE_FRISTEN_SCHALTER } from "../schalter.js";
import { inDieStadt } from "../stadt.jsx";
import { OptionenAnsicht } from "../OptionenAnsicht.jsx";
import { optionenAus, annahmenSauber } from "../optionen.js";
import { markenAus } from "../haeuser.js";
import { diensteAus, nachweiseAus } from "../lesen.js";
import { emptyBlock } from "../../../../../../lib/woche.js";
import { JETZT, GELESEN, stand, dienst, posten } from "./_welt.js";

describe("ville-fristen · branchement", () => {
  it("AUS : le même objet, rien n'est chargé ; seul « an » allume", () => {
    const laden = vi.fn(), a = {}; expect(LOTS.some((l) => l.laden === LOT.laden)).toBe(true); expect(LOT.an()).toBe(false); expect(compte4Anlegen(a, { lots: [{ an: LOT.an, laden }] })).toBe(a); expect(laden).not.toHaveBeenCalled();
    expect(villeFristenAn((k) => k === VILLE_FRISTEN_SCHALTER)).toBe(true); expect(villeFristenAn(() => "ein")).toBe(false);
  });
  it("la vue : décider et partir séparés du reste, sources manquantes nommées ; sur une Baustelle, les siennes seulement", () => {
    const bauen = (x) => { const w = { laedt: false, stand: stand(x), annahmen: annahmenSauber() }; w.optionen = optionenAus(w.stand); return { bestand: { abonnieren: () => () => {}, jetzt: () => w, lesen() {} }, namen: () => true, hausVon: () => "bau.1" }; };
    const text = (stadt, nur) => renderToStaticMarkup(<OptionenAnsicht stadt={stadt} nur={nur} />).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    const s = bauen({ dienste: [dienst({ posten: [posten({ bestaetigt: false })] })], gelesen: { ...GELESEN, fahrten: false } });
    expect(text(s)).toMatch(/Was abläuft · 1 .*1 Lösung geht in den nächsten 24 Stunden verloren.*Zusagen für Musterstadt Gbf Entscheiden bis heute, 21:30 Uhr noch 11 Std. 30 Min.*Nicht gelesen: Fahrten/);
    expect(text(s, "Woanders")).toContain("Auf dieser Baustelle läuft gerade nichts ab"); expect(text(bauen({ gelesen: {} }))).toContain("Wochenplan: nicht gelesen");
  });
  it("ville pas démarrée : on attend, rien n'est touché", () => { expect(inDieStadt({}, { fenster: {}, bestand: {} })).toBe(null); });
  it("maisons : une marque, la limite la plus proche, sous 24 heures seulement", () => {
    const z = (zustand, minute) => ({ zustand, baustelle: "A", entscheidenBis: { minute } });
    expect(markenAus([z("dringend", JETZT), z("dringend", JETZT + 60), z("offen", JETZT)], () => "bau.1")).toEqual([{ haus: "bau.1", text: "bis 10:00" }]);
  });
  it("lecture : postes vides, absents et heures du Wochenplan ; un Nachweis renouvelé ne compte pas", () => {
    const b = emptyBlock(); b.titles[1] = "Musterstadt Gbf"; Object.assign(b.days[1], { uhrzeit: "22:00-06:00" });
    b.pers = [0, 1].map((i) => ({ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d === 1 ? "100 SI" : "", gemeldet: d === 1 && !i ? "Falk Demowski" : "", maId: i ? "" : "m1", abgerechnet: "" })) }));
    const D = diensteAus([{ tag: "KW52", monday: "2026-12-20T23:00:00.000Z", blocks: [b] }], { jetzt: JETZT, antraege: [{ typ: "krank", status: "genehmigt", maId: "m1", von: "2026-12-22", bis: "2026-12-22" }] });
    expect(D).toHaveLength(1); expect(D[0]).toMatchObject({ iso: "2026-12-22", von: "22:00", baustelle: "Musterstadt Gbf" });
    expect(D[0].posten.map((p) => [p.besetzt, p.fehlt])).toEqual([[true, true], [false, false]]);
    const q = (ablauf) => ({ maId: "m1", name: "SIPO", ablauf }), E = [dienst()];
    expect(nachweiseAus(E, [q("2026-12-17")])).toEqual([expect.objectContaining({ ablauf: "2026-12-17" })]);
    expect(nachweiseAus(E, [q("2026-12-17"), q("2027-12-17")])).toEqual([]); expect(nachweiseAus(E, null)).toBe(null);
  });
});
