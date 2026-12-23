// A2-TERRAIN · 23.12.2026 — lot 3 : la feuille « Arbeitsunfall melden » au téléphone emploie la palette qui a une forme.
// Vu avant : date écrite deux fois l'une sur l'autre, « Ja / Nein » de 14 px, « Choose File » du navigateur.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("../fotoSchalter.js", () => ({ unfallFotoAn: () => true }));
const LISTE = vi.fn(async () => []);
vi.mock("../../bautagebuch/repository.js", () => ({ bautagebuchRepository: { liste: LISTE } }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: () => true }));
import ArbeitsunfallMelden from "../components/ArbeitsunfallMelden.jsx";
import { QUELLEN } from "../../assistent/wissen/quellen-betrieb.js";

describe("Arbeitsunfall melden", () => {
  const t = renderToStaticMarkup(h(ArbeitsunfallMelden, { jetzt: () => new Date(2026, 11, 23, 9, 0) }));
  it("Datum : die Hülle der Krankmeldung (das Feld des Browsers bleibt unsichtbar)", () => { expect(t).toMatch(/class="datum-feld mx-c2-dat/); });
  it("Ja / Nein : eine Taste je Daumen", () => {
    expect(t.match(/class="mx-seg full"/g)).toHaveLength(2); expect(t).not.toContain("chip-pick");
    expect(t.match(/min-height:var\(--mx-ziel\)/g)).toHaveLength(4);
  });
  it("Foto : unsere Worte, nicht die des Browsers", () => { expect(t).toContain("Foto hinzufügen"); expect(t).toMatch(/id="au-foto"[^>]*hidden|hidden[^>]*id="au-foto"/); });
});
describe("Bautagebuch für Josan", () => {
  it("der Mitarbeiter fragt nicht an der Bürotür ; das Büro liest wie bisher", async () => {
    expect(await QUELLEN.betriebBautagebuch({ drole: null, person: { name: "Testperson (erfunden)" } })).toBeNull();   // la forme réelle : drole vide
    expect(await QUELLEN.betriebBautagebuch({ drole: "mitarbeiter" })).toBeNull(); expect(LISTE).not.toHaveBeenCalled();
    expect(await QUELLEN.betriebBautagebuch({ drole: "einsatzleiter" })).toEqual([]); expect(LISTE).toHaveBeenCalledTimes(1);
  });
});
