// AUDIT 1111 · aup-dk-03 — `senden` (dokumentation/repository.js) archive la pièce
// envoyée avec stand: "vorlaeufig" ÉCRIT EN DUR, alors que `erstellen` passe
// le vrai état (r.stand, calculé par standVon : mois clos → « endgueltig »).
// Mois 2026-10 clos, Fassung ohneBetraege envoyée au Teamleiter : le registre
// et la table d'archive disent « vorläufig », le PDF dit « Stand: endgültig ».
// Banc de SOURCE : le chemin complet (zusammenstellen Lohn + envoi) n'est pas
// l'objet ; la règle est que l'envoi archive avec le même état que la pièce.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../../modules/dokumentation/repository.js", import.meta.url), "utf8");

describe("aup-dk-03 · l'envoi archive la pièce avec son état réel", () => {
  it("senden ne fige pas stand: \"vorlaeufig\"", () => {
    const i = SRC.indexOf("let archivFehler = null;");
    expect(i).toBeGreaterThan(0);
    const bloc = SRC.slice(i, SRC.indexOf("archivEintrag = a.eintrag;", i));
    expect(bloc).toMatch(/this\.archivieren\(/);
    expect(bloc, "l'état est écrit en dur").not.toMatch(/stand:\s*"vorlaeufig"/);
  });
});
