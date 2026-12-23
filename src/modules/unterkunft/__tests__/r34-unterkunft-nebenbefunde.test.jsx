// ============================================================
//  R34 · Unterkunft, Nebenbefunde des Écran-Tests (27.10) :
//   ① un séjour À VENIR proposait « ↺ Auszug zurücknehmen » : il se retire
//     (« ✕ Aufenthalt entfernen », motif Pflicht, tracé) ; un séjour commencé
//     garde ses portes ;
//   ② « + einquartieren » se voit tout de suite (provisoire jusqu'à la
//     relecture, retiré sur refus) ;
//   ③ « 💶 Zahlung erfassen » : UNE écriture de `state:unterkunft` par geste.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { unterkunftRepository, UNTERKUNFT_KEY } from "../repository.js";
import { aufenthaltRepository, aufenthaltKuenftig } from "../aufenthaltEntfernen.js";
import { mitVorlaeufigenBelegungen, offeneVorlaeufige } from "../logic.js";
import UnterkunftHaeuser from "../components/UnterkunftHaeuser.jsx";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const HAUS = (belegungen) => ({ id: "u1", name: "Pension Rhein", plaetze: 4, status: "Aktiv", belegungen, zahlungen: [] });
const karte = (belegungen) => renderToStaticMarkup(createElement(UnterkunftHaeuser, {
  unterkuenfte: [HAUS(belegungen)], zuordnungen: [], zahlungen: [], vertraege: [], mitarbeiter: [], baustellen: [],
  toast: () => {}, akteur: "banc", drole: "unterkunft" }));

describe("R34 · ① un séjour à venir se retire, il n'a pas eu d'Auszug", () => {
  it("la carte : « Aufenthalt entfernen » pour l'avenir, « Auszug zurücknehmen » pour le commencé", () => {
    const zukunft = karte([{ id: "b1", name: "Andrei Popescu", von: "2099-11-02", bis: "2099-11-06" }]);
    expect(zukunft).toContain('data-anker="unterkunft.haeuser.karte.aufenthalt-entfernen"');
    expect(zukunft).not.toContain("Auszug zurücknehmen");
    expect(zukunft).not.toContain("zieht heute aus");
    const offenZukunft = karte([{ id: "b1", name: "Andrei Popescu", von: "2099-11-02", bis: "" }]);
    expect(offenZukunft).toContain("Aufenthalt entfernen");
    const begonnen = karte([{ id: "b1", name: "Andrei Popescu", von: "2026-01-02", bis: "2026-01-06" }]);
    expect(begonnen).toContain("Auszug zurücknehmen");
    expect(begonnen).not.toContain("Aufenthalt entfernen");
  });

  it("le geste : motif Pflicht, séjour commencé refusé, futur retiré et tracé", async () => {
    expect(aufenthaltKuenftig({ von: "2026-11-02" }, "2026-10-28")).toBe(true);
    expect(aufenthaltKuenftig({ von: "2026-10-28" }, "2026-10-28")).toBe(false);
    const u = await unterkunftRepository.anlegen({ name: "Pension Rhein", plaetze: 2 }, "banc");
    const b = await unterkunftRepository.belegen(u.id, { maId: "m6", name: "Andrei Popescu", von: "2099-11-02", bis: "2099-11-06" }, "banc");
    const alt = await unterkunftRepository.belegen(u.id, { maId: "m7", name: "Alt", von: "2026-01-02", bis: "2026-01-06" }, "banc");
    await expect(aufenthaltRepository.aufenthaltEntfernen(u.id, b.id, "", "banc")).rejects.toThrow(/Grund/);
    await expect(aufenthaltRepository.aufenthaltEntfernen(u.id, alt.id, "Irrtum", "banc")).rejects.toThrow(/begonnen/);
    await aufenthaltRepository.aufenthaltEntfernen(u.id, b.id, "Baustelle verschoben", "banc");
    const nachher = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(nachher.belegungen.map((x) => x.id)).toEqual([alt.id]);
    expect((await verlaufListe()).some((e) => e.aktion === "aufenthalt_entfernt" && e.grund === "Baustelle verschoben")).toBe(true);
    expect(await aufenthaltRepository.aufenthaltEntfernen(u.id, b.id, "rejeu", "banc")).toBeNull();
  });
});

describe("R34 · ② « + einquartieren » se voit avant la relecture", () => {
  it("le provisoire s'ajoute, puis s'efface de lui-même quand la lecture le porte", () => {
    const v = [{ unterkunftId: "u1", belegung: { name: "Andrei Popescu", von: "2026-11-02", bis: "", clientRequestId: "r-1" } }];
    const vorher = [HAUS([])];
    const mit = mitVorlaeufigenBelegungen(vorher, offeneVorlaeufige(vorher, v));
    expect(mit[0].belegungen).toHaveLength(1);
    expect(mit[0].belegungen[0]).toMatchObject({ vorlaeufig: true, name: "Andrei Popescu" });
    expect(vorher[0].belegungen).toHaveLength(0);                       // pas de mutation
    const gelesen = [HAUS([{ id: "b1", name: "Andrei Popescu", von: "2026-11-02", bis: "", clientRequestId: "r-1" }])];
    expect(offeneVorlaeufige(gelesen, v)).toEqual([]);
    expect(mitVorlaeufigenBelegungen(gelesen, offeneVorlaeufige(gelesen, v))[0].belegungen).toHaveLength(1);
  });

  it("l'écran rend la ligne provisoire sans gestes qui viseraient un id inexistant", () => {
    const html = karte([{ id: "vorlaeufig:r-1", vorlaeufig: true, name: "Andrei Popescu", von: "2026-11-02", bis: "" }]);
    expect(html).toContain('data-anker="unterkunft.haeuser.karte.belegung-vorlaeufig"');
  });
});

describe("R34 · ③ une Zahlung = une écriture de state:unterkunft", () => {
  it("le geste de la carte (porte legacy, sans échéance) n'écrit la clé qu'une fois", async () => {
    const u = await unterkunftRepository.anlegen({ name: "Pension Rhein", plaetze: 2, kostenMonat: 600 }, "banc");
    let schreibt = 0, wert = MEM[UNTERKUNFT_KEY];
    Object.defineProperty(MEM, UNTERKUNFT_KEY, { configurable: true, enumerable: true,
      get: () => wert, set: (v) => { schreibt += 1; wert = v; } });
    try {
      await unterkunftRepository.zahlungErfassen(u.id, { monat: "2099-11", betrag: 600, clientRequestId: "z-1" }, "banc");
    } finally { delete MEM[UNTERKUNFT_KEY]; MEM[UNTERKUNFT_KEY] = wert; }
    expect(schreibt).toBe(1);
    expect(((await sGet(UNTERKUNFT_KEY, {})).unterkuenfte || [])[0].zahlungen).toHaveLength(1);
  });
});
