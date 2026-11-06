// ============================================================
//  QCM C10 · Inhaber 30.10.2026 — « QM et EL voient les blocages de paie d'un
//  chantier ? » a) « Oui, une liste sans montants ».
//  ROT AUF DER BASIS : es gibt weder die Liste je Baustelle noch das Recht.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lohnSperrenBaustelle, kastenEinsaetze, LOHNSPERREN_RECHT, OHNE_AKTE_GRUND } from "../../modules/lohn/lohnSperrenBaustelle.js";
import LohnSperrenBaustelle from "../../modules/lohn/components/LohnSperrenBaustelle.jsx";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { weekEinsaetze } from "../../lib/woche.js";

const week = { tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z",
  blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke"), days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }],
    pers: [{ perDay: [{ gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" }, { gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" }] },
      { perDay: [{ gemeldet: "Erika Muster", maId: "m2", funktion: "SAKRA" }] },
      { perDay: [{ gemeldet: "Ohne Akte" }] }] },
  { addr: "", titles: Array(7).fill("Andere"), days: [{ uhrzeit: "07:00-15:00" }], pers: [{ perDay: [{ gemeldet: "Fremd Person", funktion: "SAKRA" }] }] }] };
const sd = { mitarbeiter: [{ id: "m1", name: "Max Beispiel", stundenlohn: 18.5 }, { id: "m2", name: "Erika Muster", stundenlohn: 21 }, { id: "m3", name: "Fremd Person" }] };
const dokumentTypen = [{ id: "t1", name: "Bahnarzt-Untersuchung", pflicht: true }];
const maDokumente = [{ id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-01-31" }];
const liste = () => lohnSperrenBaustelle({ einsaetze: kastenEinsaetze(weekEinsaetze(week), week, 0), sd, maDokumente, dokumentTypen,
  jetzt: new Date("2026-10-30T12:00:00Z") });
afterEach(() => setRechteZeilen([]));

describe("C10 · Lohnsperren einer Baustelle, ohne Beträge", () => {
  it("das Recht : im Katalog, Standard QM + EL (+ master, chefin)", () => {
    expect(LOHNSPERREN_RECHT).toBe("sonder.lohnsperren_baustelle");
    expect([...standardRollen(LOHNSPERREN_RECHT)].sort()).toEqual(["chefin", "einsatzleiter", "master", "qm"]);
  });
  it("nur dieser Kasten ; gesperrt, wer einen Grund hat ; ohne Akte benannt", () => {
    const l = liste();
    expect(l.map((x) => x.name)).toEqual(["Max Beispiel", "Ohne Akte"]);
    expect(l[0].gruende.join(" ")).toMatch(/Bahnarzt-Untersuchung \(abgelaufen/);
    expect(l[1].gruende).toEqual([OHNE_AKTE_GRUND]);
  });
  it("kein Betrag : nur Name und Gründe, kein €, kein Satz", () => {
    for (const x of liste()) expect(Object.keys(x).sort()).toEqual(["gruende", "name"]);
    expect(JSON.stringify(liste())).not.toMatch(/€|18[.,]5|stundenlohn/i);
  });
  it("ohne Recht kein Abschnitt ; mit Recht der Abschnitt", () => {
    const zeige = (drole) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
      h(LohnSperrenBaustelle, { week, bi: 0, sd, drole })));
    expect(zeige("teamleiter")).toBe("");
    expect(zeige("qm")).toContain("lohnsperren-baustelle");
    expect(zeige("einsatzleiter")).toContain("Lohnsperren dieser Baustelle");
    setRechteZeilen([{ rolle: "administrator", permission: LOHNSPERREN_RECHT }, { rolle: "teamleiter", permission: LOHNSPERREN_RECHT }]);
    expect(zeige("teamleiter"), "einstellbar").toContain("lohnsperren-baustelle");
    expect(zeige("qm"), "entzogen").toBe("");
  });
  it("das Baustellen-Postfach trägt den Abschnitt", () => {
    const src = readFileSync(new URL("../../modules/dateien/components/BaustellenPostfach.jsx", import.meta.url), "utf8");
    expect(src).toContain("<LohnSperrenBaustelle week={week} bi={kasten.bi} sd={data && data.stammdaten} drole={drole} />");
  });
});
