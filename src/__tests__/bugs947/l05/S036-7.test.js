//  S036-7 (LOW) — zuFrage(null) levait un TypeError.
//
//  `zuFrage` se protege d'une lecture absente (`const l = lesart || {}`), puis
//  appelle aussitot `l.bedingungen.includes(...)` sur l'objet vide. Le garde
//  ne gardait rien : la fonction mourait sur « Cannot read properties of
//  undefined (reading 'includes') » au lieu de dire qu'elle n'a pas de
//  famille. `lesen` pose toujours `bedingungen`, donc seul un appel direct
//  avec un mauvais argument le rencontre — mais un garde qui ne garde pas est
//  pire que pas de garde.
import { describe, it, expect } from "vitest";
import { zuFrage, lesen } from "../../../lib/assistent/grammatik.js";

describe("S036-7 — une lecture absente n'est pas une panne", () => {
  it("zuFrage(null) rend une absence de famille, avec ce qui manque", () => {
    const r = zuFrage(null);
    expect(r.familie).toBe(null);
    expect(r.fehlt).toEqual(["verb", "zeit", "objekt"]);
  });

  it("zuFrage(undefined) et zuFrage({}) de meme", () => {
    expect(zuFrage(undefined).familie).toBe(null);
    expect(zuFrage({}).familie).toBe(null);
  });

  it("une lecture sans bedingungen ne tue pas la branche de la qualite", () => {
    expect(zuFrage({ objekt: "abweichung", ort: "Kandel" }).familie).toBe("abweichungen");
    expect(zuFrage({ verb: "was_fehlt" }).familie).toBe("was_fehlt");
  });

  it("une lecture reelle passe comme avant", () => {
    const r = zuFrage(lesen("Wer arbeitet am 2. Oktober"));
    expect(r.familie).toBe("tageslage");
  });
});
