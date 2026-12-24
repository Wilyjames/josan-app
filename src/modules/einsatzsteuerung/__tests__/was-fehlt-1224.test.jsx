// 24.12. (point 15, vu à l'écran) : « ⛔ 111 Schichten unvollständig » et « Unterkunft nicht bereit · prüfen: 116 » ne disaient pas ce qui manque.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as R } from "react-dom/server";
import { lueckenJeWort, lueckenSatz } from "../karteGruende1223.js";
import { unterkunftStand } from "../unterkunftStand1222.js";
import UnterkunftStand from "../components/UnterkunftStand1222.jsx";

const TAG = (x = {}) => ({ uhrzeit: "06:00-14:00", kunde: "K", anr: "1", ap: "A", tp: "Tor", status: "Offen", marken: {}, ...x });
const LEER = () => ({});
const kasten = (titel, tage) => ({ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, (_, d) => tage[d] || LEER()), pers: [], mat: [] });

describe("Wochenplan : ce qui manque se lit à côté du nombre", () => {
  it("les manques comptés par Schicht, le plus fréquent d'abord ; un jour vide ne compte pas", () => {
    const week = { blocks: [kasten("Ledermuseum", { 0: TAG({ tp: "" }), 1: TAG({ tp: "", ap: "" }) }), null] };
    const l = lueckenJeWort(week), n = Object.fromEntries(l.map((x) => [x.wort, x.n]));
    expect(n.Treffpunkt).toBe(2); expect(n.Ansprechpartner).toBe(1); expect(n.Kunde).toBeUndefined();
    expect(lueckenSatz([{ wort: "Treffpunkt", n: 111 }, { wort: "Material", n: 40 }, { wort: "Kunde", n: 2 }], undefined, 2)).toBe("Treffpunkt fehlt bei 111, Material fehlt bei 40");
  });
});

describe("Plan senden : la nuit non vérifiée dit sa raison", () => {
  const person = (nm) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d < 2 ? { gemeldet: nm, abgerechnet: nm, funktion: "SI" } : {})) });
  const week = { tag: "KW 51", monday: "2026-12-14T00:00:00.000Z", blocks: [{ ...kasten("Ort Eins", { 0: TAG(), 1: TAG() }), pers: [person("Muster A"), person("Muster B")] }] };
  const stand = unterkunftStand({ week, unterkuenfte: [], mitarbeiter: [{ name: "Muster A", start: "" }, { name: "Muster B", start: "" }], baustellenAdr: { "Ort Eins": "Teststraße 1, 60311 Frankfurt" } });
  it("sans adresse de départ : « Startadresse fehlt », comptée par personne, jamais « prüfen: 4 » ni « nicht bereit »", () => {
    expect(stand.naechte).toMatchObject({ noetig: 4, pruefen: 4, fehlt: 0 });
    expect(stand.gruende).toEqual([{ text: "Startadresse fehlt", personen: 2 }]);
    const html = R(h(UnterkunftStand, { stand }));
    expect(html).toContain("Unterkunft noch nicht geprüft · Bett belegt: 0 / 4 Nächte · Startadresse fehlt: 2 Personen");
    expect(html).not.toMatch(/prüfen: \d|nicht bereit/);
  });
});
