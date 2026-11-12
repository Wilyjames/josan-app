// ============================================================
//  07.10.2026 — le propriétaire, mot pour mot : « BE ( Bahnerder ) doit etre BAE et
//  ATWS -B doit etre ATWS -BED ».
//
//  LE SIGLE CHANGE, LE CODE NON. 250 et 400 portent la paie, les taux, le
//  Nachweis et les papiers ; seul ce qui s'affiche change. Ce banc tient les
//  deux bouts :
//   ① l'écriture officielle est « 250 BAE » et « 400 ATWS BED » ;
//   ② tout ce qui a été écrit AVANT se lit encore (« BE », « 250 BE »,
//     « ATWS B », « 302 SAS/BE », « SAS/BE ») et désigne le même code ;
//   ③ LA PAIE NE BOUGE PAS : un barème clé « 250 BE » paie la même chose,
//     re-clé par normSd ET lu brut ; TÉMOIN : sans taux, Grundlohn + Zusatz ;
//   ④ la combinaison 302 se lit sous ses deux sigles, et son libellé
//     enregistré suit le catalogue — un libellé choisi par la maison non ;
//   ⑤ l'équipement du Bahnerder et la question à l'assistant suivent.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  FUNKTIONEN, funktionsCode, normFunktion, funktionsLabel, funktionKurz, kombiAusText,
  normKombinationen, setKombinationen, FRUEHERE_KUERZEL,
} from "../funktionen.js";
import { normSd, rateFor } from "../lohn.js";
import { psaFor, PSA_BASE } from "../psa.js";
import { funktionAus } from "../assistent/faktenraum.js";

describe("① l'écriture officielle", () => {
  it("250 BAE et 400 ATWS BED, les codes inchangés", () => {
    expect(funktionsLabel("250")).toBe("250 BAE");
    expect(funktionsLabel("400")).toBe("400 ATWS BED");
    expect(FUNKTIONEN).toContain("250 BAE");
    expect(FUNKTIONEN).toContain("400 ATWS BED");
    expect(FUNKTIONEN).not.toContain("250 BE");
    expect(FUNKTIONEN).not.toContain("400 ATWS B");
  });
});

describe("② ce qui a été écrit avant se lit encore", () => {
  it("chaque ancienne écriture désigne le même code et se réécrit", () => {
    for (const alt of ["BE", "250 BE", "250", "BAE", "Bahnerder"]) {
      expect(funktionsCode(alt), alt).toBe("250");
      expect(normFunktion(alt), alt).toBe("250 BAE");
    }
    for (const alt of ["ATWS B", "400 ATWS B", "ATWS-BED", "ATWS BED", "ATWS-B", "400"]) {
      expect(funktionsCode(alt), alt).toBe("400");
      expect(normFunktion(alt), alt).toBe("400 ATWS BED");
    }
    expect(FRUEHERE_KUERZEL).toEqual({ 200: ["ARB"], 250: ["BE"], 400: ["ATWS B"] }); // 21.10.2026, Wortlaut 552 : ARB → HELFER
  });
  it("une paire d'avant s'écrit avec les sigles du jour", () => {
    expect(funktionKurz("300 SAS", "250 BE")).toBe("SAS/BAE");
    expect(funktionKurz("150 SA", "ATWS B")).toBe("SA/ATWS BED");
  });
});

describe("③ la paie ne bouge pas", () => {
  const sdMit = (loehne) => ({ mitarbeiter: [{ id: "m1", name: "Adel Muster" }], loehne });
  it("un taux explicite clé « 250 BE » paie la même chose, re-clé ou lu brut", () => {
    const roh = sdMit({ m1: { std: 15, "250 BE": 19.5 } });
    expect(rateFor(roh, "m1", "250 BAE"), "lu brut, par code").toBe(19.5);
    const neu = normSd(roh);
    expect(neu.loehne.m1["250 BAE"], "re-clé par normSd").toBe(19.5);
    expect(neu.loehne.m1["250 BE"]).toBeUndefined();
    expect(rateFor(neu, "m1", "250 BAE")).toBe(19.5);
    expect(rateFor(neu, "m1", "BE"), "l'ancienne écriture de la cellule").toBe(19.5);
  });
  it("TÉMOIN : sans taux explicite, la composition Grundlohn + Zusatz est la même sous les deux sigles", () => {
    const sd = normSd(sdMit({ m1: { std: 15 } }));
    expect(rateFor(sd, "m1", "250 BAE")).toBe(rateFor(sd, "m1", "250 BE"));
    expect(rateFor(sd, "m1", "400 ATWS BED")).toBe(rateFor(sd, "m1", "ATWS B"));
    expect(rateFor(sd, "m1", "250 BAE")).toBeGreaterThan(0);
  });
});

describe("④ la combinaison 302", () => {
  it("se lit sous l'ancien et le nouveau sigle ; l'ordre reste un fait", () => {
    setKombinationen(null);
    expect(kombiAusText("SAS/BAE").code).toBe("302");
    expect(kombiAusText("SAS/BE").code).toBe("302");
    expect(kombiAusText("302 SAS/BE").code).toBe("302");
    expect(kombiAusText("BE/SAS")).toBeNull();
  });
  it("un libellé enregistré qui n'est que la forme courte suit le catalogue ; un libellé maison reste", () => {
    const [a, b] = normKombinationen([
      { code: "302", kuerzel: "SAS/BE", erste: "300", zweite: "250" },
      { code: "306", kuerzel: "Spezial", erste: "150", zweite: "400" },
    ]);
    expect(a.kuerzel).toBe("SAS/BAE");
    expect(b.kuerzel).toBe("Spezial");
  });
});

describe("⑤ l'équipement et l'assistant suivent", () => {
  it("le Bahnerder garde son équipement propre", () => {
    expect(psaFor({}, "250 BAE")).toContain("Funkgerät");
    expect(psaFor({}, "BE")).toEqual(psaFor({}, "250 BAE"));
    expect(psaFor({}, "250 BAE")).not.toEqual(PSA_BASE);
  });
  it("l'assistant comprend le nouveau sigle ET l'ancien", () => {
    expect(funktionAus("Wer kann morgen die BAE machen?")).toBe("250 BAE");
    expect(funktionAus("Wer kann morgen die BE machen?")).toBe("250 BAE");
    expect(funktionAus("Wer ist frei als ATWS BED?")).toBe("400 ATWS BED");
    expect(funktionAus("Wer ist frei als ATWS B?")).toBe("400 ATWS BED");
  });
});
