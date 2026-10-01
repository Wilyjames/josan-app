// ============================================================
//  LOT E · 02.10.2026 — LE COMPTE RENDU DU SOIR, À DEUX ÉTAGES.
//
//  UNIT — les trois temps : ce qui a été fait AUJOURD'HUI (le jour, pas les
//  dernières vingt-quatre heures), ce qui reste, ce qui attend demain ; et les
//  lignes sans heure lisible, qui n'entrent dans aucun des trois et que le
//  compte rendu NOMME.
//
//  KETTE — les deux silences, qui ne sont pas le même : une liste non lue
//  n'est pas une journée non mesurée, et « rien à dire » n'est vrai que si
//  l'on a lu.
// ============================================================
import { describe, it, expect } from "vitest";
import { abendBericht, abendSaetze } from "../abend.js";
import { STAND } from "../auftraege.js";

// 19 h, heure locale de la maison : le jour du compte rendu est le 2 octobre.
const SOIR = "2026-10-02T17:00:00.000Z";
const a = (id, stand, zeit, geaendert = null) => ({ id, titel: id, stand, zeit, geaendert });

const LISTE = [
  a("heute-fertig", STAND.ERLEDIGT, "2026-10-02T06:00:00.000Z", "2026-10-02T09:00:00.000Z"),
  a("gestern-fertig", STAND.ERLEDIGT, "2026-10-01T06:00:00.000Z", "2026-10-01T09:00:00.000Z"),
  a("offen", STAND.OFFEN, "2026-10-02T07:00:00.000Z"),
  a("ohne-zeit", STAND.OFFEN, "kein Datum"),
  a("verworfen-heute", STAND.VERWORFEN, "2026-10-02T06:00:00.000Z", "2026-10-02T11:00:00.000Z"),
];

const TAG = {
  gemessen: true,
  geplant: [{ name: "A" }, { name: "B" }],
  offen: [{ id: "x", frist: "2026-10-03" }, { id: "y", frist: "2026-10-09" }, { id: "z", frist: "" }],
};

// ------------------------------------------------------------ UNIT
describe("LOT E · UNIT — les trois temps du soir", () => {
  const b = abendBericht(LISTE, TAG, { jetzt: SOIR });

  it("ce qui a été fait AUJOURD'HUI, et rien d'hier", () => {
    expect(b.heute).toBe("2026-10-02");
    expect(b.getan.map((x) => x.id).sort()).toEqual(["heute-fertig", "verworfen-heute"]);
    expect(b.getan.some((x) => x.id === "gestern-fertig"),
      "un travail soldé hier n'appartient pas à ce soir").toBe(false);
  });

  it("ce qui reste : tout ce qui est encore ouvert, avec ou sans heure", () => {
    expect(b.bleibt.map((x) => x.id).sort()).toEqual(["offen", "ohne-zeit"]);
  });

  it("ce qui attend DEMAIN : l'échéance du lendemain, et elle seule", () => {
    expect(b.morgen.map((x) => x.id)).toEqual(["x"]);
  });

  it("une ligne sans heure lisible n'entre dans aucun des trois temps, et elle est NOMMÉE", () => {
    expect(b.ohneZeit.map((x) => x.id)).toEqual(["ohne-zeit"]);
    const s = abendSaetze(b);
    expect(s.find((x) => x.id === "ohne_zeit"), "la taire ferait un soir qui ment par omission").toBeTruthy();
    expect(s.find((x) => x.id === "ohne_zeit").zahl).toBe(1);
  });

  it("aucun nombre dans une phrase : les comptes voyagent à part", () => {
    for (const s of abendSaetze(b))
      expect(/\d/.test(s.text), `« ${s.text} » porte un nombre`).toBe(false);
  });
});

// ------------------------------------------------------------ KETTE
describe("LOT E · KETTE — deux silences, et ils ne se confondent pas", () => {
  it("LISTE NON LUE : ce n'est pas un soir vide, c'est un soir inconnu", () => {
    const b = abendBericht(null, TAG, { jetzt: SOIR });
    expect(b.auftraegeGelesen).toBe(false);
    expect(b.nichts, "« rien à dire » n'est vrai que si l'on a lu").toBe(false);
    const s = abendSaetze(b);
    expect(s.find((x) => x.id === "ungelesen")).toBeTruthy();
    expect(s.find((x) => x.id === "getan"), "il compte ce qu'il n'a pas lu").toBeFalsy();
  });

  it("JOURNÉE NON MESURÉE : il le dit, et il ne parle pas de demain", () => {
    const b = abendBericht(LISTE, null, { jetzt: SOIR });
    expect(b.tagGemessen).toBe(false);
    expect(b.morgen).toEqual([]);
    const s = abendSaetze(b);
    expect(s.find((x) => x.id === "tag_ungemessen")).toBeTruthy();
    expect(s.find((x) => x.id === "morgen"), "il annonce demain sans avoir lu le jour").toBeFalsy();
    expect(s.find((x) => x.id === "getan"), "la liste, elle, a bien été lue").toBeTruthy();
  });

  it("LES DEUX SILENCES ENSEMBLE se disent tous les deux", () => {
    const s = abendSaetze(abendBericht(null, null, { jetzt: SOIR }));
    expect(s.map((x) => x.id)).toEqual(["ungelesen", "tag_ungemessen"]);
  });

  it("UNE JOURNÉE CALME, lue et vide, le dit comme un fait", () => {
    const b = abendBericht([], { gemessen: true, geplant: [], offen: [] }, { jetzt: SOIR });
    expect(b.nichts).toBe(true);
    expect(abendSaetze(b).find((x) => x.id === "nichts")).toBeTruthy();
  });
});
