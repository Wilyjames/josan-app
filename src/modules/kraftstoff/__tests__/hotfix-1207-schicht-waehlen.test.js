// ============================================================
//  HOTFIX 07.12.2026 — « même quand on sélectionne une Schicht ça ne marche pas »
//  (Kraftstoff-Anfrage, étape ① « Schicht »). Trois causes PROUVÉES, une par bloc :
//
//  ① LA SCHICHT PASSÉE NON CONFIRMÉE : IMPASSE. L'écran disait « erst bestätigen »
//     et « Zur Bestätigung » menait à la Schicht refusée, même PASSÉE — or après
//     sa fin le Mitarbeiter ne se confirme plus lui-même (bestaetigung/befehle.js,
//     `selbstAntwortErlaubt` : « nachträglich bestätigt nur die Einsatzleitung »).
//     La règle du Bloc 17 reste ; le chemin dit désormais QUI peut confirmer.
//  ② LA SCHICHT CHOISIE QUI N'EST PLUS DANS LA LISTE (brouillon repris, Schicht
//     retirée du plan, confirmation perdue) : « Weiter » passait l'étape ① (le
//     juge ne regardait que `schichtId != null`), l'envoi renvoyait à ①, et
//     « Weiter » repassait : une boucle ①→⑤→①.
//  ③ « GILT BIS (GLEICHE SCHICHT) » proposait des jours NON confirmés (et, sous
//     l'interrupteur de correction, déjà demandés) : l'envoi renvoyait à ① avec
//     « Diese Schicht ist noch NICHT bestätigt » alors que la Schicht cochée
//     l'était — même boucle, motif illisible.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { bestaetigungsZiel, nichtBestaetigtText, NICHT_BESTAETIGT_FEHLER } from "../bestaetigungsZiel.js";
import { gewaehlteSchichtFehler, zeitraumBasis, SCHICHT_WEG_TEXT } from "../schichtWahl.js";
import { schrittFehler, fahrtenBis, tageDerSchicht } from "../logic.js";
import { selbstAntwortErlaubt } from "../../bestaetigung/logic.js";

const quelle = fs.readFileSync(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url), "utf8");
const hooks = fs.readFileSync(new URL("../hooks.js", import.meta.url), "utf8");

describe("① une Schicht passée non confirmée ne renvoie plus vers une impasse", () => {
  it("preuve : après la fin de la Schicht, le Mitarbeiter ne peut plus confirmer lui-même", () => {
    const e = { tag: 0, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00" };
    expect(selbstAntwortErlaubt(e, new Date(2026, 10, 16), new Date(2026, 11, 7, 12))).toBe(false);
  });
  it("useMeineSchichten porte, pour chaque Schicht, si le MA peut encore la confirmer lui-même", () => {
    const bloc = hooks.slice(hooks.indexOf("export function useMeineSchichten"), hooks.indexOf("return { schichten: q.data"));
    expect(bloc).toMatch(/selbstBestaetigbar:\s*selbstAntwortErlaubt\(e, week\.monday\)/);
  });
  it("le refus d'une Schicht passée dit qui confirme (Einsatzleitung), pas « erst bestätigen »", () => {
    const t = nichtBestaetigtText({ schichtId: "x", bestaetigt: false, selbstBestaetigbar: false });
    expect(t).toMatch(/Einsatzleitung/);
    expect(t).not.toBe(NICHT_BESTAETIGT_FEHLER);
    expect(nichtBestaetigtText({ schichtId: "y", bestaetigt: false, selbstBestaetigbar: true })).toBe(NICHT_BESTAETIGT_FEHLER);
    expect(nichtBestaetigtText({ schichtId: "z", bestaetigt: false })).toBe(NICHT_BESTAETIGT_FEHLER);
  });
  it("« Zur Bestätigung » ne vise pas la Schicht refusée PASSÉE quand une autre est encore confirmable", () => {
    const S = [
      { schichtId: "alt", datum: new Date(2026, 10, 30), bestaetigt: false, selbstBestaetigbar: false },
      { schichtId: "neu", datum: new Date(2026, 11, 9), bestaetigt: false, selbstBestaetigbar: true },
    ];
    expect(bestaetigungsZiel(S, "alt", new Date(2026, 11, 7)).schichtId).toBe("neu");
    // la Schicht refusée encore confirmable garde la priorité (BA-05)
    expect(bestaetigungsZiel(S, "neu", new Date(2026, 11, 7)).schichtId).toBe("neu");
  });
  it("l'écran branche le texte par Schicht (clic ET « Weiter »)", () => {
    expect(quelle).toMatch(/setFehler\(tt\(nichtBestaetigtText\(s\)\)\)/);
  });
});

describe("② « Weiter » à l'étape ① juge la Schicht CHOISIE contre la liste", () => {
  const liste = [{ schichtId: "w1_0_1_0", datum: new Date(2026, 11, 8), bestaetigt: true }];
  it("preuve : l'ancien juge laissait passer un id absent de la liste", () => {
    expect(schrittFehler(1, { schichtId: "verschwunden" })).toBe(null);
  });
  it("id absent de la liste → motif dit, pas de passage", () => {
    expect(gewaehlteSchichtFehler({ schichtId: "verschwunden" }, liste)).toBe(SCHICHT_WEG_TEXT);
  });
  it("Schicht de la liste non confirmée → le motif du Bloc 17", () => {
    expect(gewaehlteSchichtFehler({ schichtId: "u" }, [{ schichtId: "u", bestaetigt: false }])).toBe(NICHT_BESTAETIGT_FEHLER);
  });
  it("confirmée, Besonderheit, aucune Schicht, liste en chargement → rien à dire ici", () => {
    expect(gewaehlteSchichtFehler({ schichtId: "w1_0_1_0" }, liste)).toBe(null);
    expect(gewaehlteSchichtFehler({ besonderheit: true, schichtId: "x" }, liste)).toBe(null);
    expect(gewaehlteSchichtFehler({ schichtId: null }, liste)).toBe(null);
    expect(gewaehlteSchichtFehler({ schichtId: "x" }, [], { laedt: true })).toBe(null);
  });
  it("l'écran l'appelle dans `weiter` (hors correction)", () => {
    const w = quelle.slice(quelle.indexOf("const weiter = () =>"), quelle.indexOf("const zurueck = () =>"));
    expect(w).toMatch(/gewaehlteSchichtFehler\(entwurf, schichten, \{ laedt: schichtenLaedt \}\)/);
  });
});

describe("③ « Gilt bis » ne propose que des jours demandables", () => {
  const d = (n) => new Date(2026, 11, n);
  const S = [
    { schichtId: "2026-W50_0_0_0", datum: d(7), tag: 0, bestaetigt: true },
    { schichtId: "2026-W50_0_1_0", datum: d(8), tag: 1, bestaetigt: false },
    { schichtId: "2026-W50_0_2_0", datum: d(9), tag: 2, bestaetigt: true },
    { schichtId: "2026-W50_0_3_0", datum: d(10), tag: 3, bestaetigt: true },
  ];
  it("preuve : la liste brute offrait le jour non confirmé", () => {
    expect(tageDerSchicht(S, S[0]).map((s) => s.schichtId)).toContain("2026-W50_0_1_0");
  });
  it("sans jour non confirmé ni jour déjà demandé ; la Schicht choisie reste", () => {
    const basis = zeitraumBasis(S, S[0], (id) => id === "2026-W50_0_3_0");
    expect(tageDerSchicht(basis, S[0]).map((s) => s.schichtId)).toEqual(["2026-W50_0_0_0", "2026-W50_0_2_0"]);
    expect(fahrtenBis(basis, S[0], "2026-W50_0_2_0").map((f) => f.schichtId)).toEqual(["2026-W50_0_0_0", "2026-W50_0_2_0"]);
  });
  it("l'écran calcule `fahrten` et FahrtenWahl sur la même base", () => {
    expect(quelle).toMatch(/fahrtenBis\(zeitraum, gewaehlteSchicht,/);
    expect(quelle).toMatch(/tageDerSchicht\(zeitraum, gewaehlteSchicht\)/);
    expect(quelle).not.toMatch(/tageDerSchicht\(schichten, gewaehlteSchicht\)/);
  });
});
