// ============================================================
//  BA-07 F2 (audit métier GF, 11.11.2026) — LE CHAMP DU JOSAN-ASSISTENT
//  PROPOSAIT AU STATISTIKER « Was fehlt für meine Schicht? ».
//
//  Vu au banc local (statistiker, 1440 px) : l'exemple du champ est la
//  première question permise ; pour un profil de bureau c'était
//  `was_fehlt`, la question de la Schicht du Mitarbeiter (Sakra-Mappe).
//  Un Statistiker n'a pas de Schicht. Règle : `was_fehlt` n'est l'exemple
//  que du Mitarbeiter, ou quand c'est la seule question permise.
// ============================================================
import { describe, it, expect } from "vitest";
import { platzhalterFrageId } from "../components/AssistentFrage.jsx";

describe("BA-07 F2 — l'exemple du champ suit le profil", () => {
  it("bureau : was_fehlt n'est pas l'exemple quand une autre question est permise", () => {
    expect(platzhalterFrageId(["was_fehlt", "abweichungen", "tageslage"], "statistiker")).toBe("abweichungen");
  });
  it("Mitarbeiter : sa Schicht reste l'exemple", () => {
    expect(platzhalterFrageId(["was_fehlt", "abweichungen"], "mitarbeiter")).toBe("was_fehlt");
  });
  it("seule question permise : elle reste l'exemple ; rien de connu → null", () => {
    expect(platzhalterFrageId(["was_fehlt"], "chefin")).toBe("was_fehlt");
    expect(platzhalterFrageId(["inconnue"], "chefin")).toBe(null);
  });
});
