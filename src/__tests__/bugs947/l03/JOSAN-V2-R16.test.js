// BUGS-947 / L03 — JOSAN-V2-R16
// Les chemins de conflit se batissaient sur l index de la BASE
// (`blocks.${iB}`, `pers.${i}`, `mat.${i}`). `konfliktAnwenden` les applique a
// la semaine FUSIONNEE, ou un Kasten, une ligne ou une position ajoutee avant
// decale tout ce qui suit. « Garder la mienne » reposait donc ma valeur dans
// LE MAUVAIS Kasten, sur la LIGNE D UN AUTRE ou sur UNE AUTRE position.
import { describe, it, expect } from "vitest";
import { planZusammenfuehren, konfliktAnwenden } from "../../../lib/planMerge.js";
import { unpackWeek, packWeek, leererTag } from "../../../lib/woche.js";

const sid = (n) => `s1-r16-${n}`;
const tagMit = (n, f = {}) => ({ ...leererTag(sid(n)), ...f });
const zelle = (f = {}) => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", ...f });
const zeile = (name) => ({ perDay: Array.from({ length: 7 }, () => zelle({ gemeldet: name })) });

function kasten(name, nr, { tage = {}, personen = [], material = [] } = {}) {
  return {
    addr: "", rechnr: "",
    titles: Array.from({ length: 7 }, () => name),
    days: Array.from({ length: 7 }, (_, d) => tagMit(`${nr}-${d}`, tage[d] || {})),
    pers: personen, mat: material,
  };
}
const woche = (blocks) => unpackWeek(packWeek({ tag: "2026-KW40", monday: "2026-09-28T00:00:00.000Z", blocks }));
const tief = (x) => JSON.parse(JSON.stringify(x));
const titel = (w) => (w.blocks || []).map((b) => (b.titles || []).find(Boolean) || "");

describe("JOSAN-V2-R16 — le chemin d un conflit designe le Kasten du RESULTAT", () => {
  it("un Kasten insere par le serveur ne detourne plus « garder la mienne »", () => {
    const basis = woche([
      kasten("Nordstrecke", "A", { tage: { 1: { uhrzeit: "06:00-14:00" } } }),
      kasten("Suedtunnel", "B", { tage: { 1: { uhrzeit: "07:00-15:00" } } }),
    ]);
    const server = tief(basis);
    server.blocks.unshift(kasten("Westbruecke", "C", { tage: { 1: { uhrzeit: "05:00-13:00" } } }));
    server.blocks[2].days[1].uhrzeit = "08:00-16:00";
    const meins = tief(basis);
    meins.blocks[1].days[1].uhrzeit = "09:00-17:00";

    const r = planZusammenfuehren(basis, meins, woche(server.blocks));
    expect(titel(r.ergebnis)).toEqual(["Westbruecke", "Nordstrecke", "Suedtunnel"]);
    expect(r.konflikte).toHaveLength(1);
    // L index du RESULTAT, pas celui de la base : Suedtunnel est en 2.
    expect(r.konflikte[0].pfad).toBe("blocks.2.days.1.uhrzeit");

    const ang = konfliktAnwenden(r.ergebnis, r.konflikte[0].pfad, r.konflikte[0].meins);
    expect(ang.gesetzt).toBe(true);
    const nach = ang.woche.blocks.map((b) => [(b.titles || []).find(Boolean), b.days[1].uhrzeit]);
    expect(nach).toEqual([
      ["Westbruecke", "05:00-13:00"],
      ["Nordstrecke", "06:00-14:00"],   // JAMAIS ecrit : c est le Kasten du voisin
      ["Suedtunnel", "09:00-17:00"],
    ]);
  });

  it("une ligne de personnel ajoutee par le serveur ne detourne plus le chemin", () => {
    const basis = woche([kasten("Nordstrecke", "A", {
      personen: [zeile("Aylin Kaya"), zeile("Tomasz Nowak")],
    })]);
    const server = tief(basis);
    server.blocks[0].pers.unshift(zeile("Mirela Pop"));
    server.blocks[0].pers[2].perDay[1].funktion = "325 BUEP";
    const meins = tief(basis);
    meins.blocks[0].pers[1].perDay[1].funktion = "100 SI";

    const r = planZusammenfuehren(basis, meins, woche(server.blocks));
    const namen = r.ergebnis.blocks[0].pers.map((p) => p.perDay[1].gemeldet);
    expect(namen).toEqual(["Mirela Pop", "Aylin Kaya", "Tomasz Nowak"]);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].pfad).toBe("blocks.0.pers.2.perDay.1.funktion");

    const ang = konfliktAnwenden(r.ergebnis, r.konflikte[0].pfad, r.konflikte[0].meins);
    expect(ang.gesetzt).toBe(true);
    const zeilen = ang.woche.blocks[0].pers.map((p) => [p.perDay[1].gemeldet, p.perDay[1].funktion]);
    expect(zeilen).toEqual([
      ["Mirela Pop", ""],
      ["Aylin Kaya", ""],              // JAMAIS ecrit : c est la ligne du voisin
      ["Tomasz Nowak", "100 SI"],
    ]);
  });

  it("une position de materiel ajoutee par le serveur ne detourne plus le chemin", () => {
    const pos = (name, menge) => ({ tag: "Mo", name, menge, status: "geplant", standort: "Lager" });
    const basis = woche([kasten("Nordstrecke", "A", {
      material: [pos("ATWS", "2"), pos("Absperrgitter", "40")],
    })]);
    const server = tief(basis);
    server.blocks[0].mat.unshift(pos("Warnleuchte", "8"));
    server.blocks[0].mat[2].menge = "60";
    const meins = tief(basis);
    meins.blocks[0].mat[1].menge = "50";

    const r = planZusammenfuehren(basis, meins, woche(server.blocks));
    expect(r.ergebnis.blocks[0].mat.map((m) => m.name))
      .toEqual(["Warnleuchte", "ATWS", "Absperrgitter"]);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].pfad).toBe("blocks.0.mat.2.menge");

    const ang = konfliktAnwenden(r.ergebnis, r.konflikte[0].pfad, r.konflikte[0].meins);
    expect(ang.gesetzt).toBe(true);
    expect(ang.woche.blocks[0].mat.map((m) => [m.name, m.menge])).toEqual([
      ["Warnleuchte", "8"],
      ["ATWS", "2"],                   // JAMAIS ecrit
      ["Absperrgitter", "50"],
    ]);
  });

  it("un Kasten supprime par le serveur donne un chemin qui ne designe RIEN", () => {
    const basis = woche([
      kasten("Nordstrecke", "A", { tage: { 1: { uhrzeit: "06:00-14:00" } } }),
      kasten("Suedtunnel", "B", { tage: { 1: { uhrzeit: "07:00-15:00" } } }),
    ]);
    const server = tief(basis); server.blocks.splice(1, 1);
    const meins = tief(basis); meins.blocks[1].days[1].uhrzeit = "09:00-17:00";

    const r = planZusammenfuehren(basis, meins, woche(server.blocks));
    expect(titel(r.ergebnis)).toEqual(["Nordstrecke"]);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].server).toBeNull();
    // Le Kasten n est plus dans le resultat : le chemin ne doit designer
    // aucun autre Kasten, et la porte doit le dire.
    const ang = konfliktAnwenden(r.ergebnis, r.konflikte[0].pfad, r.konflikte[0].meins);
    expect(ang.gesetzt).toBe(false);
    expect(titel(ang.woche)).toEqual(["Nordstrecke"]);
  });
});
