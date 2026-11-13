// ============================================================
//  07.10.2026 · Wortlaut 377 — « tu n oublie aucun detail ». Trois défauts
//  mesurés sur l'onglet de la KW 41 (« Einsatzplanung Dispo 2026 (3).xlsx »)
//  par la fenêtre « Tâches manquantes » (docs/AUTOPILOT/CLAUSE-377-…), plus
//  le regroupement d'une Baustelle en ligne (Wortlaut 374/375). Le classeur
//  est reconstruit ici en miniature, cellule par cellule, avec la grammaire
//  mesurée : sept blocs de six colonnes, titre + LN/LO/RE + heure + Kunde.
// ============================================================
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import { dispoLesen, dispoAbsenzLesen, dispoZusammenfuehren } from "../dispoImport.js";
import { absenzZeilen } from "../../modules/einsatzsteuerung/absenzZeilen.js";

const SP = (tag) => 1 + tag * 6;   // première colonne du bloc d'un jour (A = 1)

function blatt() {
  const z = {};
  const setze = (c, r, v) => { z[XLSX.utils.encode_cell({ r: r - 1, c: c - 1 })] = { t: "s", v }; };
  const titel = (tag, r, name, zeit, kunde) => {
    const b = SP(tag);
    setze(b, r, name); setze(b + 1, r, "LN"); setze(b + 2, r, "LO"); setze(b + 3, r, "RE");
    if (zeit) setze(b + 4, r, zeit);
    if (kunde) setze(b + 5, r, kunde);
  };
  const person = (tag, r, fn, name) => { const b = SP(tag); setze(b, r, fn); setze(b + 4, r, name); setze(b + 5, r, name); };
  z.A1 = { t: "d", v: new Date(2026, 9, 5) };
  setze(3, 1, "MO"); setze(5, 1, "Gemeldet als"); setze(6, 1, "Abgerechnet als");
  // ① le bandeau des absences, seconde forme, et un nom sans date
  setze(1, 3, "Mitarbeiter Abwesendheit");
  setze(1, 4, "Boris Mbatchou  06.10.2026  Bahnarzt"); setze(4, 4, "13h"); setze(5, 4, "In frankfurt");
  setze(1, 5, "Erika Muster : von 07.10.2026 bis 08.10.2026");
  setze(1, 6, "Hermann ");
  // ② le mercredi continue sous un titre du mardi
  titel(2, 9, "Niederbrechen/Bad Camberg", "22:00-06:00", "Infrago A837457");
  for (let i = 0; i < 9; i++) person(2, 10 + i, i < 4 ? "SIPO" : "BÜP", `Mittwoch ${i + 1}`);
  setze(SP(2), 20, "Ansprechpartner"); setze(SP(2) + 4, 20, "4.2 :Nico 015116576577");
  titel(1, 15, "( FSG ) Bf Lambrecht (Pfalz)", "21:30 - 05:30", "FWD A830746");
  person(1, 16, "SA", "Boris Mbatchou");
  // ③ « BETRA » à la place de l'heure
  titel(1, 29, "Bf Einsiedlerhof", "BETRA", "Infrago A748651");
  // ④ une Baustelle rund um die Uhr, en deux bandes
  for (const tag of [0, 1, 2]) titel(tag, 40, "Main KORIDOR", "06:00-18:00", "");
  for (const tag of [0, 1, 2]) person(tag, 41, "SIPO", `Tag ${tag}`);
  for (const tag of [0, 1, 2]) titel(tag, 44, "Main KORIDOR", "18:00-06:00", "");
  for (const tag of [0, 1, 2]) person(tag, 45, "SIPO", `Nacht ${tag}`);
  z["!ref"] = "A1:AP50";
  return z;
}
const lesen = () => dispoLesen({ SheetNames: ["05.10.26-11.10.26"], Sheets: { "05.10.26-11.10.26": blatt() } },
  { von: "2026-10-05", bis: "2026-10-11" });
const titelVon = (b) => (b.titles || []).find(Boolean);

describe("① les absences de la seconde forme sont lues, et montrées", () => {
  it("une date, un motif, l'heure et le lieu ; la première forme marche toujours ; un nom seul est incomplet", () => {
    const w = lesen().wochen[0];
    expect(w.absenzen).toEqual([
      { name: "Boris Mbatchou", von: "2026-10-06", bis: "2026-10-06", grund: "Bahnarzt", zeit: "13h", ort: "In frankfurt", roh: "Boris Mbatchou  06.10.2026  Bahnarzt" },
      { name: "Erika Muster", von: "2026-10-07", bis: "2026-10-08", roh: "Erika Muster : von 07.10.2026 bis 08.10.2026" },
      { name: "Hermann", von: "", bis: "", unvollstaendig: true, roh: "Hermann " },
    ]);
  });
  it("la lecture pure de la ligne reste une fonction sans contexte", () => {
    expect(dispoAbsenzLesen("Fabian Manga   06.10.2026   Bahnarzt")).toMatchObject({ name: "Fabian Manga", von: "2026-10-06", grund: "Bahnarzt" });
    expect(dispoAbsenzLesen("SIPO")).toBeNull();
  });
  it("l'aperçu dit qu'un absent est planifié le même jour", () => {
    const z = absenzZeilen(lesen().wochen);
    const boris = z.find((a) => a.name === "Boris Mbatchou");
    expect(boris.eingeplant).toEqual([{ tag: 1, baustelle: "( FSG ) Bf Lambrecht (Pfalz)", uhrzeit: "21:30 - 05:30" }]);
    expect(z.find((a) => a.name === "Hermann").unvollstaendig).toBe(true);
  });
});

describe("② chaque jour lit sa propre colonne", () => {
  it("le mercredi garde ses neuf personnes et son Ansprechpartner sous le titre du mardi", () => {
    const blocks = lesen().wochen[0].week.blocks;
    const nb = blocks.find((b) => titelVon(b) === "Niederbrechen/Bad Camberg");
    expect(nb.pers.filter((p) => p.perDay[2].gemeldet).length).toBe(9);
    expect(nb.days[2].ap).toBe("4.2 :Nico 015116576577");
    const la = blocks.find((b) => titelVon(b) === "( FSG ) Bf Lambrecht (Pfalz)");
    expect(la.pers.some((p) => p.perDay[2].gemeldet), "le Kasten du mardi n'a pas de mercredi").toBe(false);
    expect(la.titles[2]).toBe("");
  });
  it("deux Baustelles différentes ne partagent jamais un Kasten", () => {
    for (const b of lesen().wochen[0].week.blocks)
      expect(new Set(b.titles.filter(Boolean).map((t) => t.trim())).size).toBeLessThanOrEqual(1);
  });
});

describe("③ « BETRA » n'est pas une heure", () => {
  it("il entre dans la Betra du jour, et l'heure reste vide", () => {
    const b = lesen().wochen[0].week.blocks.find((x) => titelVon(x) === "Bf Einsiedlerhof");
    expect(b.days[1].uhrzeit).toBe("");
    expect(b.days[1].z.betra).toBe("BETRA");
    expect(b.days[1].anr).toBe("A748651");
  });
});

describe("④ une Baustelle rund um die Uhr tient une ligne, Tag et Nacht", () => {
  it("les deux bandes partagent la ligne, la Spur se lit sur l'heure", () => {
    const k = lesen().wochen[0].week.blocks.filter((b) => titelVon(b) === "Main KORIDOR");
    expect(k.length).toBe(2);
    expect(k[0].zeile).toBeTruthy();
    expect(k[1].zeile).toBe(k[0].zeile);
    expect(k.map((b) => b.spur)).toEqual(["T", "N"]);
  });
  it("une Baustelle seule n'a ni ligne ni Spur ; la fusion garde ce qui est déjà posé", () => {
    const w = lesen().wochen[0].week;
    expect(w.blocks.find((b) => titelVon(b) === "Bf Einsiedlerhof").zeile).toBeUndefined();
    const vorher = JSON.parse(JSON.stringify(w));
    vorher.blocks.forEach((b) => { delete b.zeile; delete b.spur; });
    const f = dispoZusammenfuehren(vorher, w);
    const k = f.blocks.filter((b) => titelVon(b) === "Main KORIDOR");
    expect(k.map((b) => b.spur)).toEqual(["T", "N"]);
    expect(f.blocks.length, "le réimport reste idempotent").toBe(w.blocks.length);
  });
});
