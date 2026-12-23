// INFO-STANDARD (23.12.2026) : une réponse qui montre un manque dit aussi ce qui arrive sans geste, le geste, et qui est dran. Noms INVENTÉS.
import { describe, it, expect } from "vitest";
import { FOLGEN, wasJetzt } from "../folgen.js";
import { LESER } from "../leser/index.js";
import { ALLE_FRAGEN, frageAntworten, darfFrage } from "../index.js";
import { erkennen } from "../erkennen.js";
import { formulieren } from "../../../formulierung.js";
import { gliedern } from "../../../lesart.js";
import { DROLE_LABEL } from "../../../../roles.js";

const VERBOTEN = /\b(Problem|Hinweis|Details|Sonstiges|blockiert)\b|^(Prüfen|Offen)\.?$/i;
describe("Was jetzt?", () => {
  it("chaque entrée est une question du catalogue, avec un profil qui existe et peut la voir, et des mots qui disent quelque chose", () => {
    for (const [id, e] of Object.entries(FOLGEN)) {
      expect([id, !!LESER[id]]).toEqual([id, true]); expect([id, /[.!“]$/.test(e.folge) && /[.!“]$/.test(e.tun)]).toEqual([id, true]);
      expect([id, VERBOTEN.test(e.folge) || VERBOTEN.test(e.tun)]).toEqual([id, false]);
      if (e.dran) expect([id, e.dran, !!DROLE_LABEL[e.dran], darfFrage(id, { drole: e.dran })]).toEqual([id, e.dran, true, true]);
    }
  });
  it("sans ligne, sans mesure ou en question de retour : rien", () => {
    expect(wasJetzt("ln-f1", { gemessen: true, zeilen: [] })).toEqual([]); expect(wasJetzt("ln-f1", { gemessen: false, zeilen: [{ text: "a" }] })).toEqual([]);
    expect(wasJetzt("ln-f1", { gemessen: true, rueckfrage: true, zeilen: [{ text: "a" }] })).toEqual([]); expect(wasJetzt("plan-f1", { gemessen: true, zeilen: [{ text: "a" }] })).toEqual([]);
  });
  it("qui demande et doit agir est tutoyé ; un autre lit qui est dran", () => {
    const a = { gemessen: true, zeilen: [{ text: "a" }] }; expect(wasJetzt("fz-f3", a, "fuhrpark")[1].pastille).toBe("Du bist dran"); expect(wasJetzt("fz-f3", a, "chefin")[1].pastille).toBe("Dran: Fuhrpark");
  });
  it("la suite vient avant la liste, et la tête reste la première phrase", () => {
    const f = formulieren({ erkannt: true, refus: null, antwort: { art: "wissen", katalog: "fz-f3", titel: "TÜV", quelle: "Fuhrpark", domain: "x", gemessen: true, kopf: "Bei 1 Fahrzeug ist der TÜV abgelaufen.", zeilen: [{ text: "MU-ST 1: bis 01.12.2026" }], jetzt: wasJetzt("fz-f3", { gemessen: true, zeilen: [1] }) } }, "de");
    expect(f.saetze.map((s) => [!!s.kopf, s.block || null])).toEqual([[true, null], [false, "was_jetzt"], [false, "was_jetzt"], [false, true]]);
    const b = gliedern(f).bloecke[0]; expect([b.titel, b.zahl, b.quellen, b.karten.length]).toEqual(["Was jetzt?", 0, [], 2]);   // deux cartes, pas un nombre à lire
  });
});
