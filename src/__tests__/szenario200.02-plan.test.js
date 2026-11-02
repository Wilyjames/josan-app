// ============================================================
//  LES 200 SCÉNARIOS — ② LA PLANIFICATION ET SES VERROUS (41 à 65)
//
//  Le Kasten est le cœur battant : c'est là qu'un nom entre, qu'un statut
//  tombe, qu'une heure se compte. Tout le reste de l'app — la paie, le LN,
//  le carburant, la rentabilité — n'est qu'une lecture de ce qui est écrit
//  ici. Un statut mal interprété à cet étage se propage partout.
// ============================================================
import { namensSchluessel } from "../lib/format.js"; // n°345
import { describe, it, expect } from "vitest";
import { weekEinsaetze, computeWeek, allEinsaetze, einsaetzeImZeitraum, emptyBlock, aktiveBaustellenNamen, packWeek, unpackWeek } from "../lib/woche.js";
import { statusWirkung } from "../lib/lohn.js";
import { letzterTagMitTeam, teamVomVortagAnwenden } from "../lib/vortag.js";
import { selbstAntwortErlaubt, schichtEnde, sKey } from "../modules/bestaetigung/logic.js";
import { isoDay } from "../lib/dates.js";

const LUNDI = new Date("2026-08-03T00:00:00").toISOString();

/** Un Kasten : `leute` = [{name, funktion?}], sur les jours donnés. */
function kasten({ titel = "Kaiserslautern Hbf", uhrzeit = "07:00-15:30", tage = [0],
  leute = ["Dorian Hellmann"], status = "", mat = [] } = {}) {
  const b = emptyBlock();
  for (const d of tage) {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit, kunde: "InfraGo", anr: "A-2291", status };
  }
  b.pers = leute.map((l) => {
    const nom = typeof l === "string" ? l : l.name;
    const fn = typeof l === "string" ? "100 SI" : (l.funktion || "100 SI");
    return { perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d)
      ? { gemeldet: nom, abgerechnet: "", funktion: fn }
      : { gemeldet: "", abgerechnet: "", funktion: "" })) };
  });
  b.mat = mat;
  return b;
}
const woche = (blocks, tag = "KW32") => ({ tag, monday: LUNDI, blocks });

describe("② la planification et ses verrous", () => {
  it("041 · un Einsatz écrit produit exactement une ligne, avec ses minutes nettes", () => {
    const E = weekEinsaetze(woche([kasten()]));
    expect(E).toHaveLength(1);
    expect(E[0].name).toBe("Dorian Hellmann");
    expect(E[0].net, "8h30 moins 30 min de pause légale").toBe(480);
  });

  it("042 · trois jours planifiés donnent trois lignes, pas une", () => {
    expect(weekEinsaetze(woche([kasten({ tage: [0, 1, 2] })]))).toHaveLength(3);
  });

  it("043 · une case sans heure ni chantier ne crée rien", () => {
    const b = kasten();
    b.days[0] = { uhrzeit: "", kunde: "", anr: "", status: "" };
    b.titles[0] = "";
    expect(weekEinsaetze(woche([b]))).toHaveLength(0);
  });

  it("044 · le nom FACTURÉ prime sur le nom déclaré, partout", () => {
    const b = kasten();
    b.pers[0].perDay[0].abgerechnet = "Bertil Bornemann";
    const [e] = weekEinsaetze(woche([b]));
    expect(e.name).toBe("Bertil Bornemann");
    expect(e.gm).toBe("Dorian Hellmann");
  });

  // ---------- Les cinq statuts et leurs effets ----------
  it("045 · Erfolgreich : ça compte, ça paie, ça majore, ça donne droit au carburant", () => {
    const w = statusWirkung("Erfolgreich");
    expect([w.zaehlt, w.lohn, w.zuschl, w.fuel]).toEqual([true, true, true, true]);
  });

  it("046 · Storniert : plus rien nulle part (n°116)", () => {
    const w = statusWirkung("Storniert");
    expect([w.zaehlt, w.lohn, w.zuschl, w.fuel]).toEqual([false, false, false, false]);
  });

  it("047 · Ausfallschicht BEZAHLT : payée, mais sans majoration ni carburant", () => {
    const w = statusWirkung("Ausfallschicht bezahlt");
    expect(w.zaehlt).toBe(true); expect(w.lohn).toBe(true);
    expect(w.zuschl, "on ne majore pas un chantier qui n'a pas eu lieu").toBe(false);
    expect(w.fuel).toBe(false);
  });

  it("048 · Ausfallschicht UNBEZAHLT : documentée, jamais payée", () => {
    const w = statusWirkung("Ausfallschicht unbezahlt");
    expect(w.zaehlt).toBe(false); expect(w.lohn).toBe(false);
  });

  it("049 · Problem reste une prestation exécutée — le litige ne retire pas le travail", () => {
    const w = statusWirkung("Problem");
    expect(w.zaehlt).toBe(true); expect(w.lohn).toBe(true);
  });

  it("050 · un Schicht STORNIERT sort du décompte de la semaine", () => {
    const c = computeWeek(woche([kasten({ tage: [0, 1], status: "Storniert" })]));
    expect(c.perMA["Dorian Hellmann"]).toBeUndefined();
  });

  it("051 · le décompte par Mitarbeiter additionne ses minutes", () => {
    const c = computeWeek(woche([kasten({ tage: [0, 1, 2] })]));
    expect(c.perMA[namensSchluessel("Dorian Hellmann")].count).toBe(3); // n°345
    expect(c.perMA[namensSchluessel("Dorian Hellmann")].net).toBe(1440);
  });

  it("052 · deux personnes sur le même jour comptent séparément", () => {
    const c = computeWeek(woche([kasten({ leute: ["Dorian Hellmann", "Timon Neuber"] })]));
    expect(Object.keys(c.perMA).sort()).toEqual([namensSchluessel("Dorian Hellmann"), namensSchluessel("Timon Neuber")]); // n°345 : les cles sont internes et abaissees
  });

  it("053 · le décompte par FONCTION suit le catalogue, pas le texte libre", () => {
    const c = computeWeek(woche([kasten({ leute: [{ name: "A", funktion: "250 BAE" }] })]));
    expect(Object.keys(c.perFn)).toContain("250 BAE");
  });

  // ---------- Ce qui traverse plusieurs semaines ----------
  it("054 · allEinsaetze rassemble toutes les semaines, indice compris", () => {
    const data = { weeks: [woche([kasten()], "KW32"), woche([kasten({ tage: [1] })], "KW33")] };
    const all = allEinsaetze(data);
    expect(all).toHaveLength(2);
    expect(new Set(all.map((e) => e.wi))).toEqual(new Set([0, 1]));
  });

  it("055 · on retrouve les Schichten d'une personne sur une PÉRIODE (n°33)", () => {
    const data = { weeks: [woche([kasten({ tage: [0, 1, 2] })])] };
    const t = einsaetzeImZeitraum(data, "Dorian Hellmann", "2026-08-03", "2026-08-05");
    expect(t).toHaveLength(3);
    expect(t.map((x) => x.datum)).toEqual(["2026-08-03", "2026-08-04", "2026-08-05"]);
  });

  it("056 · une période hors plan ne trouve rien — et ne plante pas", () => {
    const data = { weeks: [woche([kasten()])] };
    expect(einsaetzeImZeitraum(data, "Dorian Hellmann", "2026-12-01", "2026-12-31")).toEqual([]);
    expect(einsaetzeImZeitraum(null, "X", null, null)).toEqual([]);
  });

  it("057 · les chantiers ACTIFS se listent sans doublon ni case vide", () => {
    const noms = aktiveBaustellenNamen([
      woche([kasten({ titel: "Speyer Bf" }), kasten({ titel: "Speyer Bf", tage: [1] })]),
    ]);
    expect(noms).toEqual(["Speyer Bf"]);
  });

  // ---------- La sérialisation : ce qui part en base et revient ----------
  it("058 · une semaine emballée puis déballée est identique à l'original", () => {
    const w = woche([kasten({ tage: [0, 1], mat: [{ name: "Kabel", menge: 250, einheit: "Meter", tag: 0 }] })]);
    const r = unpackWeek(packWeek(w));
    expect(weekEinsaetze(r)).toHaveLength(2);
    expect(r.blocks[0].mat[0].name).toBe("Kabel");
    expect(r.blocks[0].mat[0].einheit, "l'unité survit à l'aller-retour (n°109)").toBe("Meter");
  });

  // ---------- Team vom Vortag ----------
  it("059 · le dernier jour actif avant celui-ci est retrouvé", () => {
    const b = kasten({ tage: [0, 1] });
    expect(letzterTagMitTeam(b, 2)).toBe(1);
  });

  it("060 · reprendre l'équipe de la veille remplit le vide, sans écraser", () => {
    const b = kasten({ tage: [0], leute: ["Dorian Hellmann", "Timon Neuber"] });
    b.days[1] = { ...b.days[0] }; b.titles[1] = b.titles[0];
    b.pers[1].perDay[1] = { gemeldet: "Fabian Nack", abgerechnet: "", funktion: "100 SI" };
    const { namen: noms } = teamVomVortagAnwenden(b, 0, 1, {});
    expect(noms).toEqual(["Dorian Hellmann"]);
    expect(b.pers[1].perDay[1].gemeldet, "la case occupée reste intacte").toBe("Fabian Nack");
  });

  it("061 · un verrou passé à darfName écarte la personne mais GARDE sa ligne", () => {
    const b = kasten({ tage: [0], leute: ["Dorian Hellmann"] });
    b.days[1] = { ...b.days[0] }; b.titles[1] = b.titles[0];
    const { namen: noms } = teamVomVortagAnwenden(b, 0, 1, { darfName: () => false });
    expect(noms).toEqual([]);
    expect(b.pers[0].perDay[1].funktion, "l'Einsatzleiter voit qu'il lui manque quelqu'un").toBe("100 SI");
    expect(b.pers[0].perDay[1].gemeldet).toBe("");
  });

  // ---------- La confirmation (Cahier §2) ----------
  it("062 · la clé d'une Schicht identifie bloc, jour et ligne — jamais la position", () => {
    expect(sKey({ block: 1, tag: 3, pi: 2 })).toBe("b1:t3:p2");
  });

  it("063 · la fin d'une Schicht se calcule sur le vrai jour", () => {
    const fin = schichtEnde({ tag: 0, von: "07:00", bis: "15:30" }, LUNDI);
    expect(isoDay(fin)).toBe("2026-08-03");
  });

  it("064 · avant la fin, le Mitarbeiter peut confirmer lui-même", () => {
    const e = { tag: 0, von: "07:00", bis: "15:30" };
    expect(selbstAntwortErlaubt(e, LUNDI, new Date("2026-08-03T09:00:00"))).toBe(true);
  });

  it("065 · APRÈS la fin, il ne peut plus — seule l'Einsatzleitung tranche (§2)", () => {
    const e = { tag: 0, von: "07:00", bis: "15:30" };
    expect(selbstAntwortErlaubt(e, LUNDI, new Date("2026-08-06T09:00:00"))).toBe(false);
    // Une Schicht sans horaire ne se ferme jamais toute seule.
    expect(selbstAntwortErlaubt({ tag: 0, von: "", bis: "" }, LUNDI)).toBe(true);
  });
});
