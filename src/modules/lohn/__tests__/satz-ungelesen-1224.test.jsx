// Z4 · 24.12.2026 (signalé par A4) — le personnel n'est pas lu : ni « Keine Mitarbeiter-Akte », ni « ohne Satz » 0,00 €.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
vi.mock("../../../data/supabase.js", async (orig) => ({ ...(await orig()), supabase: null }));
import { queryClient } from "../../../data/queryClient.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { lohnSperrenBaustelle, OHNE_AKTE_GRUND } from "../lohnSperrenBaustelle.js";
import LohnSperrenBaustelle from "../components/LohnSperrenBaustelle.jsx";
import { PERSONAL_UNGELESEN, personalUngelesen, satzUngelesen } from "../satzUngelesen.js";
import { LOHN_KONFIG_Q } from "../hooks.js";
import { abschlussPruefung } from "../../abschluss/logic.js";
import LohnBereich from "../components/LohnBereich.jsx";

const sd = { mitarbeiter: [{ id: "m1", name: "Max Beispiel" }] };
const faellt = (k) => leseFehlerMelden(k, new Error("500"));
const fremd = { einsaetze: [{ name: "Ohne Akte", maId: "", funktion: "SAKRA", datum: new Date("2026-10-26T12:00:00Z") }] };
const week = { tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z", blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke"), days: [{ uhrzeit: "07:00-15:00" }],
  pers: [{ perDay: [{ gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" }] }] }] };
const mit = (el) => renderToStaticMarkup(h(QueryClientProvider, { client: queryClient }, el));
afterEach(() => { _leseFehlerVergessen(); setRechteZeilen([]); queryClient.clear(); });

describe("Mitarbeiter nicht gelesen", () => {
  it("la liste : « keine Akte » seulement quand le personnel est lu", () => {
    expect(lohnSperrenBaustelle({ ...fremd, sd })[0].gruende).toEqual([OHNE_AKTE_GRUND]);
    for (const leer of [null, {}, { mitarbeiter: [] }]) expect(lohnSperrenBaustelle({ ...fremd, sd: leer })[0].gruende).toEqual([PERSONAL_UNGELESEN]);
    faellt("app:stammdaten"); expect(lohnSperrenBaustelle({ ...fremd, sd })[0].gruende).toEqual([PERSONAL_UNGELESEN]);
  });
  it("les taux : seuls stammdaten et lohnsaetze comptent", () => {
    expect(satzUngelesen(sd)).toBe(false); faellt("state:antraege"); expect(satzUngelesen(sd)).toBe(false);
    faellt("state:lohnsaetze"); expect(satzUngelesen(sd)).toBe(true); expect(personalUngelesen(sd)).toBe(false);
  });
  it("Postfach : une phrase, aucun nom accusé ; lu : la liste", () => {
    queryClient.setQueryData(["verwaltung", "uebersicht"], { maDokumente: [], dokumentTypen: [] });
    const zeige = (s) => mit(h(LohnSperrenBaustelle, { week, bi: 0, sd: s, drole: "qm" }));
    const weg = zeige({ mitarbeiter: [] }); expect(weg).toContain("lohnsperren-ungelesen"); expect(weg).not.toContain("Max Beispiel"); expect(weg).not.toContain("Keine Mitarbeiter-Akte");
    const da = zeige(sd); expect(da).not.toContain("lohnsperren-ungelesen");
    faellt("app:stammdaten"); expect(zeige(sd)).toContain("lohnsperren-ungelesen");
  });
});

describe("Lohn-Monat", () => {
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-24T09:00:00Z")); }); afterAll(() => vi.useRealTimers());
  const w = { ...week, tag: "07.12-13.12.26", monday: "2026-12-06T23:00:00.000Z" };
  const zeige = (s) => { queryClient.setQueryData(LOHN_KONFIG_Q.queryKey, { nurBestaetigt: false }); return mit(h(LohnBereich, { data: { stammdaten: s, weeks: [w] }, ist: {}, conf: {}, drole: "lohn", toast: () => {}, goto: () => {}, onZiel: () => {} })); };
  it("taux lu et absent : « ohne Satz » ; personnel non lu : « nicht gelesen », jamais « ohne Satz »", () => {
    const da = zeige(sd); expect(da).toContain("lm-row"); expect(da).toContain("ohne Satz");
    const erste = da.slice(da.indexOf("lm-row"), da.indexOf("</tr>", da.indexOf("lm-row"))); expect(erste).toContain("kein Satz"); expect(erste).not.toMatch(/>0,00/);
    faellt("app:stammdaten"); const weg = zeige(sd), zeile = weg.slice(weg.indexOf("lm-row"), weg.indexOf("</table>", weg.indexOf("lm-row")));
    expect(zeile).toContain("nicht gelesen"); expect(zeile).not.toContain("ohne Satz"); expect(zeile).not.toMatch(/>(<b>)?0,00/);
    expect(da).toContain("Kein Stundensatz hinterlegt"); expect(weg).toContain("lohn-pruef-satz-ungelesen"); expect(weg).not.toContain("Kein Stundensatz hinterlegt"); expect(weg).not.toContain("Keine Auffälligkeiten");
    const leer = zeige({ mitarbeiter: [] }); expect(leer).toContain("lohn-pruef-satz-ungelesen"); expect(leer).not.toContain("Kein Stundensatz hinterlegt");
  });
  it("Abschluss : un point non lu, pas 192 ; le mois reste ouvert", () => {
    const punkt = (o) => { const p = abschlussPruefung({ monat: "2026-12", lohnBlocker: 192, ...o }); return [p.bereit, p.punkte.find((x) => x.id === "lohnpruefung")]; };
    expect(punkt({})[1].offen).toBe(192); const [bereit, x] = punkt({ lohnUngelesen: true }); expect(bereit).toBe(false); expect(x.offen).toBe(1); expect(x.label).toContain("nicht gelesen");
  });
});
