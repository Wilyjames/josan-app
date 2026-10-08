// ============================================================
//  Wortlaut 455, lot C — « VERBUNDEN » SUR LES CINQ OBJETS QUI MANQUAIENT
//  (concept V5 SMART V2 §2.4 et §12.3 : LN, véhicule, mois, dossier, document).
//
//  CE BANC TIENT, pour chacun :
//   ① un monde VIDE ne rend aucun groupe lu, et chaque groupe dit pourquoi ;
//   ② avec ses sources, il lit ce que l'écran du module lit (mêmes fonctions) ;
//   ③ ce qui n'a pas encore de lecteur se dit `nicht_angeschlossen` ;
//   ④ un objet mal formé ne reçoit aucun groupe.
// ============================================================
import { describe, it, expect } from "vitest";
import { verbundenFuer, VERBUNDEN_GRUND } from "../verbunden.js";
import { emptyBlock } from "../../woche.js";
import { entscheidungen } from "../../entscheidungen.js";

const JETZT = "2026-10-07T08:00:00.000Z";
const nachTitel = (r) => Object.fromEntries(r.gruppen.map((g) => [g.titel, g]));

function macheWoche() {
  const b = emptyBlock();
  b.titles[0] = "Kandel"; b.titles[1] = "Kandel";
  [0, 1].forEach((d) => { b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGO", anr: "A-9001" }; });
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  [0, 1].forEach((d) => { perDay[d] = { funktion: "100 SI", gemeldet: "Adel Mansour", abgerechnet: "", auto: "" }; });
  b.pers = [{ perDay }];
  return { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
}

const OBJEKTE = [
  { art: "ln", baustelle: "Kandel", weekTag: "05.10-11.10.26" },
  { art: "fahrzeug", id: "fz1" },
  { art: "monat", monat: "2026-10" },
  { art: "dossier", id: "schicht_problem:s1" },
  { art: "dokument", id: "d1" },
];

describe("① un monde vide : rien de lu, et chaque groupe dit pourquoi", () => {
  for (const o of OBJEKTE) {
    it(o.art, () => {
      // Sans profil, comme le banc E1 : la file ne se lit pas sans les droits.
      const r = verbundenFuer(o, {});
      expect(r.gruppen.length).toBeGreaterThan(0);
      for (const g of r.gruppen) {
        expect(g.gelesen, `« ${g.titel} » prétend avoir lu un monde vide`).toBe(false);
        expect(VERBUNDEN_GRUND[g.grund], `« ${g.titel} » muet sans motif connu`).toBeTruthy();
      }
    });
  }
});

describe("② avec ses sources", () => {
  it("le LN : ses personnes par jour", () => {
    const r = verbundenFuer(OBJEKTE[0], { weeks: [macheWoche()], lnState: {}, jetzt: JETZT }, { profil: "chefin" });
    const g = nachTitel(r)["Schicht und Personen"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege.map((e) => e.zahl)).toEqual([1, 1]);
    expect(g.eintraege[0].namen).toContain("Adel Mansour");
    expect(nachTitel(r)["Stand des Nachweises"].gelesen).toBe(true);
  });

  it("le véhicule : son conducteur du jour, son TÜV, ses pièces comptées", () => {
    const welt = { jetzt: JETZT,
      stammdaten: { mitarbeiter: [{ id: "m1", name: "Adel Mansour" }] },
      fzZuordnungen: [{ fahrzeugId: "fz1", mitarbeiterId: "m1", von: "2026-09-01" }],
      fahrzeuge: [{ id: "fz1", kennzeichen: "KA-J 1", tuevBis: "2026-10-10" }],
      fzProtokolle: [{ fahrzeugId: "fz1" }, { fahrzeugId: "fz2" }] };
    const g = nachTitel(verbundenFuer(OBJEKTE[1], welt));
    expect(g.Fahrer.eintraege[0].namen[0]).toBe("Adel Mansour");
    expect(g["TÜV"].eintraege[0].text).toBe("TÜV läuft bald ab");
    expect(g["Protokolle und Kosten"].eintraege).toEqual([expect.objectContaining({ text: "Übergabeprotokolle", zahl: 1 })]);
  });

  it("le dossier : la tâche d'origine, ou « nicht mehr in der Liste »", () => {
    const welt = { jetzt: JETZT, problemSchichten: [{ sid: "s1", name: "Kandel", baustelle: "Kandel" }] };
    const id = entscheidungen(welt).find((e) => e.regel === "schicht_problem" && !e.nichtGemessen).id;
    const da = nachTitel(verbundenFuer({ art: "dossier", id }, welt, { profil: "chefin" }));
    expect(da.Ursprung.eintraege[0].text).not.toBe("Die Aufgabe steht nicht mehr in der Liste");
    const weg = nachTitel(verbundenFuer({ art: "dossier", id: "gibt:es-nicht" }, welt, { profil: "chefin" }));
    expect(weg.Ursprung.eintraege[0].text).toBe("Die Aufgabe steht nicht mehr in der Liste");
  });

  it("le document : sa personne et son échéance", () => {
    const welt = { maDokumente: [{ id: "d1", maName: "Adel Mansour", typId: "t1", ablaufAm: "2027-01-31" }],
      dokumentTypen: [{ id: "t1", name: "Bahnübergangsposten-Schein" }] };
    const g = nachTitel(verbundenFuer(OBJEKTE[4], welt, { profil: "chefin" }));
    const texte = g["Person und Frist"].eintraege.map((e) => [e.text, e.namen[0]]);
    expect(texte).toEqual([["Gehört zu", "Adel Mansour"], ["Dokumentart", "Bahnübergangsposten-Schein"], ["Gültig bis", "2027-01-31"]]);
  });
});

describe("③ ce qui n'a pas de lecteur se nomme", () => {
  it("chaque objet nomme au moins une dette `nicht_angeschlossen`", () => {
    for (const o of OBJEKTE) {
      const r = verbundenFuer(o, {}, { profil: "chefin" });
      expect(r.gruppen.some((g) => g.grund === "nicht_angeschlossen"), o.art).toBe(true);
    }
  });
});

describe("④ un objet mal formé", () => {
  it("ne reçoit aucun groupe", () => {
    expect(verbundenFuer({ art: "ln", baustelle: "Kandel" }, {}).gruppen).toEqual([]);
    expect(verbundenFuer({ art: "monat", monat: "Oktober" }, {}).gruppen).toEqual([]);
    expect(verbundenFuer({ art: "fahrzeug" }, {}).gruppen).toEqual([]);
  });
});
