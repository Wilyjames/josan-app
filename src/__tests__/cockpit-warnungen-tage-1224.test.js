// A1 (24.12.2026) — « Warnungen & Konflikte » : un fait sur plusieurs jours = une ligne, tous les jours nommés.
import { describe, it, expect } from "vitest";
import { warnungenBuendeln, doppelOrte } from "../lib/cockpitWarnungen1224.js";
import { tageKurz } from "../lib/tageKurz1224.js";
import { DAYS } from "../lib/dates.js";

const ORT = " — Hanau + Kandel", dop = (n, d, o = ORT) => ({ t: `Doppelschicht (Gemeldet): ${n} am ${DAYS[d]}${o}`, tag: d, nach: o, c: "gelb", ziel: { view: "plan" } });
describe("Warnungen & Konflikte, die Tage in einer Zeile", () => {
  it("les jours en mots courts", () => { expect(tageKurz([4, 0, 1, 2, 3, 0])).toBe("Mo bis Fr"); expect(tageKurz([0, 2, 5, 6])).toBe("Mo, Mi, Sa und So"); expect(tageKurz([])).toBe(""); });
  it("cinq cartes de la même Doppelschicht : une ligne « Mo bis Fr », même chemin", () => {
    const r = warnungenBuendeln([0, 1, 2, 3, 4].map((d) => dop("Muster A", d)));
    expect(r).toHaveLength(1); expect(r[0].t).toBe("Doppelschicht (Gemeldet): Muster A Mo bis Fr — Hanau + Kandel"); expect(r[0].ziel).toEqual({ view: "plan" }); expect(r[0].tage).toEqual([0, 1, 2, 3, 4]);
  });
  it("autre personne ou autre Baustelle : sa ligne à elle ; un seul jour garde son texte", () => {
    const r = warnungenBuendeln([dop("Muster A", 0), dop("Muster B", 0), dop("Muster A", 1, " — Fulda")]);
    expect(r.map((w) => w.t)).toEqual([dop("Muster A", 0).t, dop("Muster B", 0).t, dop("Muster A", 1, " — Fulda").t]);
  });
  it("une personne nommée Freitag garde son nom", () => { expect(warnungenBuendeln([dop("Hans Freitag", 4), dop("Hans Freitag", 5)])[0].t).toBe("Doppelschicht (Gemeldet): Hans Freitag Fr und Sa — Hanau + Kandel"); });
  it("sans jour : intact ; l'anniversaire reste en tête, le rouge avant l'orange", () => {
    const g = { t: "Geburtstag", c: "gold" }, n = { t: "Nachweis", c: "gelb", ziel: { view: "stamm" } }, k = { t: `Kritisch: Hanau (${DAYS[2]})`, tag: 2, c: "rot", ziel: { view: "plan" } };
    expect(warnungenBuendeln([g, n, k], { rot: "rot" }).map((w) => w.t)).toEqual([g.t, k.t, n.t]);
  });
  it("les Baustellen de la Doppelschicht se nomment une fois", () => { expect(doppelOrte({ list: [{ baustelle: "Hanau" }, { baustelle: "Kandel " }, { baustelle: "Hanau" }] })).toBe(ORT); expect(doppelOrte({})).toBe(""); });
});
