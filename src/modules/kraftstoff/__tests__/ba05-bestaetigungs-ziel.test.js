// BA-05 · E2E Tank : « Zur Bestätigung » ne mène plus à une semaine passée.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { bestaetigungsZiel } from "../bestaetigungsZiel.js";

const S = [
  { schichtId: "a", datum: new Date(2026, 9, 26), bestaetigt: false },
  { schichtId: "b", datum: new Date(2026, 10, 9), bestaetigt: true },
  { schichtId: "c", datum: new Date(2026, 10, 16), bestaetigt: false },
  { schichtId: "d", datum: new Date(2026, 10, 17), bestaetigt: false },
];
const HEUTE = new Date(2026, 10, 11);

describe("bestaetigungsZiel", () => {
  it("la Schicht refusée gagne", () => { expect(bestaetigungsZiel(S, "d", HEUTE).schichtId).toBe("d"); });
  it("sans refus : la première À VENIR, pas la plus ancienne passée", () => { expect(bestaetigungsZiel(S, null, HEUTE).schichtId).toBe("c"); });
  it("refus d'une Schicht déjà confirmée ignoré", () => { expect(bestaetigungsZiel(S, "b", HEUTE).schichtId).toBe("c"); });
  it("seules des passées : la plus récente", () => { expect(bestaetigungsZiel(S.slice(0, 2), null, HEUTE).schichtId).toBe("a"); });
  it("tout confirmé → null", () => { expect(bestaetigungsZiel([S[1]], null, HEUTE)).toBe(null); });
});

describe("KraftstoffAnfrage branche le helper et garde la raison du refus", () => {
  const src = fs.readFileSync(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url), "utf8");
  it("le bouton vise bestaetigungsZiel(…)", () => { expect(src).toMatch(/bestaetigungsZiel\(schichten, abgelehnt/); expect(src).not.toMatch(/const ziel = schichten\.find\(\(s\) => !s\.bestaetigt\)/); });
  it("« Weiter » sur une Schicht refusée répète la raison, pas « Bitte Schicht wählen. »", () => { expect(src).toMatch(/schritt === 1 && !entwurf\.schichtId && abgelehnt/); });
});

describe("useMeineSchichten relit la confirmation à chaque ouverture de l'assistant", () => {
  // E2E 11.11 : le MA confirme dans le Plan, revient sur Tank < 30 s (staleTime
  // global) → la Schicht restait « nicht bestätigt », refus répété.
  const src = fs.readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
  const bloc = src.slice(src.indexOf("export function useMeineSchichten"), src.indexOf("return { schichten: q.data"));
  it("refetchOnMount: \"always\"", () => { expect(bloc).toMatch(/refetchOnMount:\s*"always"/); });
});
