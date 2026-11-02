// ============================================================
//  SMART v2 · LOT H, PARTIE 1 — LE WÖRTERBUCH DE LA MAISON.
//  §15 réponse 9 : « Les corrections sont proposées par tous, acceptées par
//  l'Administrator, avec provenance et date. »
//
//  CE BANC TIENT :
//   ① un mot se normalise (minuscules, sans diacritiques, ß → ss) ;
//   ② proposer : signé, daté, rejoué sans doubler ; un refus nommé pour un
//     mot vide, une sorte inconnue, un nom vide, un auteur sans nom ;
//   ③ TÉMOIN : une PROPOSITION ne résout rien ; acceptée, elle résout ;
//   ④ refuser exige un motif ; refusé, le mot ne résout rien ;
//   ⑤ un mot n'a qu'UN sens accepté ; un acte sur une entrée déjà décidée
//     est refusé ;
//   ⑥ aucune règle de droit ni d'argent : seules cinq sortes de NOMS ;
//   ⑦ la liste donnée n'est jamais modifiée ; une liste non lue n'écrit rien
//     et ne résout rien.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  wortSchluessel, vorschlagen, annehmen, ablehnen, aufloesen, woerterbuchLage,
  WB_STAND, BEDEUTUNG_ARTEN,
} from "../woerterbuch.js";

const ZEIT = "2026-10-07T03:00:00.000Z";
const KANDEL = { art: "baustelle", name: "Kandel" };
const neu = () => vorschlagen([], { wort: "Kändl", bedeutung: KANDEL, von: "Erika Muster", zeit: ZEIT });

describe("Wörterbuch · ① ② proposer", () => {
  it("① le mot se normalise", () => {
    expect(wortSchluessel("  Kändel ")).toBe("kandel");
    expect(wortSchluessel("Straße  Süd")).toBe("strasse sud");
  });
  it("② une proposition est signée, datée, et ne double pas", () => {
    const r = neu();
    expect(r.eintrag).toMatchObject({ wort: "kandl", stand: WB_STAND.VORGESCHLAGEN,
      von: "Erika Muster", zeit: ZEIT, bedeutung: KANDEL });
    const zwei = vorschlagen(r.liste, { wort: "kandl", bedeutung: KANDEL, von: "Otto Muster" });
    expect(zwei.unveraendert).toBe(true);
    expect(zwei.liste).toHaveLength(1);
  });
  it("② les refus sont nommés", () => {
    expect(vorschlagen([], { wort: " ", bedeutung: KANDEL, von: "E" }).refus.code).toBe("wort_leer");
    expect(vorschlagen([], { wort: "x", bedeutung: { art: "lohn", name: "x" }, von: "E" }).refus.code).toBe("art_unbekannt");
    expect(vorschlagen([], { wort: "x", bedeutung: { art: "ort", name: "" }, von: "E" }).refus.code).toBe("name_leer");
    expect(vorschlagen([], { wort: "x", bedeutung: KANDEL, von: "" }).refus.code).toBe("ohne_person");
  });
});

describe("Wörterbuch · ③ ④ ⑤ décider", () => {
  it("③ TÉMOIN : une proposition ne résout rien ; acceptée, elle résout", () => {
    const r = neu();
    expect(aufloesen(r.liste, "kändl")).toBeNull();
    const a = annehmen(r.liste, r.eintrag.id, "Admin Muster", ZEIT);
    expect(a.eintrag).toMatchObject({ stand: WB_STAND.ANGENOMMEN, entschiedenVon: "Admin Muster", entschiedenAm: ZEIT });
    expect(aufloesen(a.liste, "KANDL")).toEqual(KANDEL);
  });
  it("④ un refus exige son motif, et le mot refusé ne résout rien", () => {
    const r = neu();
    expect(ablehnen(r.liste, r.eintrag.id, "Admin Muster", "  ").refus.code).toBe("grund_fehlt");
    const b = ablehnen(r.liste, r.eintrag.id, "Admin Muster", "Kandl ist ein anderer Ort", ZEIT);
    expect(b.eintrag).toMatchObject({ stand: WB_STAND.ABGELEHNT, grund: "Kandl ist ein anderer Ort" });
    expect(aufloesen(b.liste, "kandl")).toBeNull();
  });
  it("⑤ un mot n'a qu'un sens accepté ; une entrée décidée ne se redécide pas", () => {
    const r1 = neu();
    const a = annehmen(r1.liste, r1.eintrag.id, "Admin Muster", ZEIT);
    const r2 = vorschlagen(a.liste, { wort: "kandl", bedeutung: { art: "ort", name: "Kandel (Pfalz)" }, von: "Otto Muster" });
    expect(annehmen(r2.liste, r2.eintrag.id, "Admin Muster").refus.code).toBe("schon_angenommen");
    expect(annehmen(a.liste, r1.eintrag.id, "Admin Muster").refus.code).toBe("schon_entschieden");
    expect(annehmen(a.liste, "gibt-es-nicht", "Admin Muster").refus.code).toBe("unbekannt");
    expect(annehmen(r1.liste, r1.eintrag.id, "").refus.code).toBe("ohne_person");
  });
});

describe("Wörterbuch · ⑥ ⑦ bornes", () => {
  it("⑥ seules cinq sortes de NOMS, aucune règle de droit ni d'argent", () => {
    expect(BEDEUTUNG_ARTEN).toEqual(["baustelle", "person", "kunde", "funktion", "ort"]);
  });
  it("⑦ la liste donnée n'est jamais modifiée, et une liste non lue n'écrit ni ne résout", () => {
    const leer = [];
    const r = vorschlagen(leer, { wort: "kandl", bedeutung: KANDEL, von: "E" });
    expect(leer).toEqual([]);
    expect(r.liste).not.toBe(leer);
    expect(vorschlagen(null, { wort: "kandl", bedeutung: KANDEL, von: "E" }).refus.code).toBe("ungelesen");
    expect(aufloesen(null, "kandl")).toBeNull();
    expect(woerterbuchLage(undefined)).toBeNull();
    const l = woerterbuchLage(r.liste);
    expect([l.offen.length, l.angenommen.length, l.abgelehnt.length, l.gesamt]).toEqual([1, 0, 0, 1]);
  });
});
