// ROUGE VOULU : « 1.234,50 » saisi au Kostenmodell est enregistré 1,23 € (et « 12abc » 12 €), sans un mot — à verdir par la correction dans src/modules/statistik/components/StatistikBereich.jsx:88
// ============================================================
//  PARCOURS 068 (11.11.2026) — Geschäftsführung (chefin), zone Statistik.
//  Geste réel, joué dans le build local (monde de banc PGlite, réseau coupé
//  hors 127.0.0.1) : Controlling › Kostenmodell › Eigene Kosten erfassen,
//  Betrag « 1.234,50 » → Speichern. Toast « Kosten erfasst », la liste dit
//  « 1,23 € », state:statistik porte betrag = 1.234.
//  Cause : `const zahl = (s) => … parseFloat(String(s).replace(",", "."))` —
//  « 1.234,50 » → « 1.234.50 » → 1.234 ; « 12abc » → 12. La maison a le
//  lecteur juste : `zahlAusDe` (src/lib/format.js:386 — la virgule décide,
//  les points sont des milliers ; illisible → null).
// ============================================================
import { describe, it, expect } from "vitest";
import { spielen } from "./p068-_lauf.js";

describe("PARCOURS 068 · Kostenmodell : un Betrag allemand garde sa valeur", () => {
  it("« 1.234,50 » → 1234,5 ; « 5,5 » → 5,5 ; « 12abc » n'est pas enregistré", () => {
    const e = spielen("kosten-tausender.szenario.mjs");
    expect(e["P068 Komma"], "témoin : la virgule simple passe déjà").toBe(5.5);
    expect(e["P068 Tausender"], JSON.stringify(e)).toBe(1234.5);
    expect(e["P068 Buchstaben"], "une saisie illisible est refusée, pas tronquée").toBeUndefined();
  }, 600000);
});
