// ============================================================
//  AUDIT 04.11.2026 · lot g1 — CE QUE L'ÉCRAN DIT, EN ALLEMAND ET LISIBLE.
//
//   AUD-D19-G1-009  le Verlauf : « bi: 6 · tag: 3 · datum: 2026-11-26 ·
//                   weekTag: 23.11-29 » et les clés « zuweisung:m04:23 » ;
//   AUD-D19-G1-003  la Sentinelle : les phrases `was` étaient françaises
//                   (« une écriture de base est partie … », « la porte du
//                   planning … », « La cascade n a pas atteint … ») ;
//   AUD-D19-G1-005  la Diagnose montrait « (src/__tests__/gate-sweep.test.js,
//                   2026-11-03) » à l'utilisateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { bezugText, refText, verlaufSuchen } from "../../lib/konsequenzen.js";
import { diagnose } from "../../lib/diagnose.js";
import { SentinelleKonstate } from "../../modules/diagnose/components/SystemLupe.jsx";

describe("AUD-D19-G1-009 · Verlauf, ligne « Bezug »", () => {
  it("la cellule du Wochenplan se lit", () => {
    const t = refText({ bi: 6, tag: 3, datum: "2026-11-26", weekTag: "23.11-29.11.26" });
    expect(t).toBe("Kasten 7 · Donnerstag · Datum 26.11.2026 · Woche 23.11-29.11.26");
    expect(t).not.toMatch(/\bbi:|weekTag|2026-11-26/);
  });
  it("même chose quand la cellule vit dans `details` (ref = identifiant)", () => {
    const t = bezugText({ ref: "ab12cd3", details: { bi: 0, tag: 6, datum: "2026-11-29" } });
    expect(t).toBe("Kasten 1 · Sonntag · Datum 29.11.2026 · #ab12cd3");
  });
  it("une clé technique « art:id:… » cède la place au sujet de `details`", () => {
    expect(bezugText({ ref: "zuweisung:m04:23", details: { name: "E. Muster", baustelle: "Musterstadt" } }))
      .toBe("Name: E. Muster · Baustelle: Musterstadt");
    // sans sujet, la clé reste : rien n'est caché sans remplaçant
    expect(bezugText({ ref: "zuweisung:m04:23" })).toBe("Zuweisung: m04:23");
  });
  it("n°136 tient : une semaine rangée sous `tag` reste telle quelle, la recherche trouve toujours", () => {
    const ref = { tag: "10.08-16.08.26", name: "Danel", schichtKey: "k1" };
    expect(bezugText({ ref })).toBe("Tag: 10.08-16.08.26 · Name: Danel · Schicht-Schlüssel: k1");
    expect(verlaufSuchen([{ id: "1", ref: { bi: 6, tag: 3 }, aktion: "x" }], { text: "Kasten 7" })).toHaveLength(1);
  });
});

describe("AUD-D19-G1-003 · Sentinelle et cascade en allemand", () => {
  const SENT = readFileSync(new URL("../../lib/sentinelle.js", import.meta.url), "utf8");
  it("aucune phrase `was` française n'est plus écrite", () => {
    const wasZeilen = SENT.split("\n").filter((l) => /^\s*was:/.test(l));
    expect(wasZeilen.length).toBeGreaterThanOrEqual(3);
    for (const l of wasZeilen) expect(l, l).not.toMatch(/\b(une|la|le|les|du|plus personne|diverge)\b/);
  });
  it("un constat ancien (phrase française stockée) s'affiche en allemand", () => {
    const html = renderToStaticMarkup(createElement(SentinelleKonstate, { konstate: [
      { art: "schreiben_beim_laden", schluessel: "state:lohnkosten", am: "2026-10-30T17:17:00Z",
        was: "une écriture de base est partie avant le premier geste de l'utilisateur (famille i)" },
      { art: "alle_gesperrt", schluessel: "planungstuer|2026-10-30", am: "2026-10-30T14:26:00Z", gesperrt: 125, gesamt: 125,
        was: "la porte du planning bloque 125 sur 125 — plus personne de planifiable" },
    ] }));
    expect(html).not.toContain("une écriture de base");
    expect(html).not.toContain("la porte du planning");
    expect(html).toContain("Basis-Schreiben vor der ersten Geste");
  });
  it("la marque de la cascade : le motif se lit en allemand, le jour en TT.MM.JJJJ", () => {
    const r = diagnose({ divergenz: { offen: true, anzahl: 13, seit: "2026-10-28", wer: "Kaskade", geste: "kaskade",
      grund: "La cascade n a pas atteint les tables : timeout" } });
    const b = r.befunde.find((x) => x.pruefung === "divergenz_offen");
    expect(b.text).toContain("Die Kaskade hat die Tabellen nicht erreicht: timeout");
    expect(b.text).toContain("seit 28.10.2026");
    expect(b.text).not.toContain("La cascade");
    expect(readFileSync(new URL("../../lib/baustelleCascade.js", import.meta.url), "utf8")).not.toContain("La cascade n a pas atteint");
  });
});

describe("AUD-D19-G1-005 · la Diagnose ne montre plus le chemin du banc", () => {
  it("la phrase garde « erklärt befreit » et le Stand, l'origine passe en herkunft", () => {
    const r = diagnose({ aktionen: [{ id: "a", typ: "t", hatVerlauf: true }, { id: "b", typ: "t", hatVerlauf: null, befreit: "lesend" }],
      aktionenQuelle: "src/__tests__/gate-sweep.test.js, 2026-11-03" });
    const b = r.befunde.find((x) => x.pruefung === "aktionen_ohne_verlauf");
    expect(b.text).toContain("1 erklärt befreit");
    expect(b.text).not.toContain("src/");
    expect(b.text).not.toMatch(/2026-11-03/);
    expect(b.text).toContain("Stand 03.11.2026");
    expect(b.herkunft).toBe("src/__tests__/gate-sweep.test.js, 2026-11-03");
  });
});
