// ============================================================
//  AUDIT 11.11.2026 · mod-notifications — DER SATZ DER ERREICHBARKEIT.
//  ① « 1 von 5 Mitarbeitern erhalten keine Push-Nachricht » : das Verb folgt
//     der Zahl — EINER erhält, mehrere erhalten.
//  ② « Kein Handy verbunden (2) : Berta » : im Deutschen steht vor dem
//     Doppelpunkt kein Leerzeichen (französische Typografie im Schirm).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import * as E from "../erreichbarkeit.js";
import PushErreichbarkeit from "../components/PushErreichbarkeit.jsx";

const rendere = (daten) => {
  queryClient.setQueryData(E.ERREICHBARKEIT_KEY, daten);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(PushErreichbarkeit, { aktiv: true })));
};
afterEach(() => queryClient.clear());

describe("der Satz folgt der Zahl", () => {
  it("einer : « erhält »", () => {
    expect(E.erreichbarkeitSatz({ aktiv: 5, ohne_geraet: [{ name: "Berta Ohnegerät" }], ohne_konto: [] }).text)
      .toBe("1 von 5 Mitarbeitern erhält keine Push-Nachricht");
  });
  it("mehrere : « erhalten » (wie bisher)", () => {
    expect(E.erreichbarkeitSatz({ aktiv: 5, ohne_geraet: [{ name: "A" }, { name: "B" }], ohne_konto: [{ name: "C" }] }).text)
      .toBe("3 von 5 Mitarbeitern erhalten keine Push-Nachricht");
  });
});

describe("die Zeile in der Glocke", () => {
  it("kein Leerzeichen vor dem Doppelpunkt, die Namen stehen danach", () => {
    const html = rendere({ aktiv: 5, ohne_geraet: [{ name: "Berta Ohnegerät" }], ohne_konto: [{ name: "Dora Ohnekonto" }] });
    expect(html).toContain("2 von 5 Mitarbeitern erhalten keine Push-Nachricht");
    expect(html).not.toMatch(/\) :/);
    expect(html).toMatch(/Kein Handy verbunden<\/b> \(1\): Berta Ohnegerät/);
    expect(html).toMatch(/Kein App-Konto<\/b> \(1\): Dora Ohnekonto/);
  });
});
