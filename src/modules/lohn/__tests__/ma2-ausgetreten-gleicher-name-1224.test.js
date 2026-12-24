// MA-2 · 24.12.2026 — eine Person geht, eine andere mit demselben Namen bleibt. Beide Löhne des Monats, auf den Cent.
// Die Wahrheit ist derselbe Monat mit zwei verschiedenen Namen. Schalter wie in der Produktion (lohn:gruppe_maid_1122 und die beiden Austritts-Schalter an).
// Alle Namen und Beträge sind erfunden.
import { afterAll, beforeAll, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { mitarbeiterEntfernen } from "../../../lib/stammdaten.js";
import { berechneLohnMonat } from "../logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { nachweisFicheSicht } from "../nachweisFiche.js";

const AN = { "lohn:gruppe_maid_1122": "an", "lohn:austritt_abwesenheit_1223": "an", "lohn:nach_austritt_unbezahlt_1223": "an" };
beforeAll(() => _readFromFuerBank(AN)); afterAll(() => _readFromFuerBank({}));
const MONAT = "2026-12", tage = Array.from({ length: 31 }, (_, i) => `${MONAT}-${String(i + 1).padStart(2, "0")}`).filter((t) => new Date(t + "T00:00:00").getDay() % 6);
const einsatz = (name, maId, iso, bis) => { const d = new Date(iso + "T00:00:00"), wd = (d.getDay() + 6) % 7, mo = new Date(d); mo.setDate(d.getDate() - wd);
  return { id: `${maId}-${iso}`, name, maId, funktion: "100 SI", von: "08:00", bis, net: netMinutes("08:00", bis, d), date: d, monday: new Date(Date.UTC(mo.getFullYear(), mo.getMonth(), mo.getDate())).toISOString(), tag: wd, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "B" }; };
/** `geht` = p-1 (Austritt 30.12.), `bleibt` = p-2 ; p-2 arbeitet an den Urlaubstagen von p-1 und umgekehrt. */
function monat(nameGeht, nameBleibt, nummern = true) {
  let sd = normSd({ mitarbeiter: [{ id: "p-1", name: nameGeht, vertrag: "vollzeit_168", eintritt: "2024-01-01" }, { id: "p-2", name: nameBleibt, vertrag: "vollzeit_168", eintritt: "2024-01-01" }], loehne: { "p-1": { std: 16 }, "p-2": { std: 21 } }, funktionsZusaetze: {}, zuschlaege: { feiertage: ["2026-12-25"] } });
  sd = mitarbeiterEntfernen(sd, sd.mitarbeiter.findIndex((m) => m.id === "p-1"), "2026-12-30");
  const frei1 = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-25", "2026-12-31"], frei2 = ["2026-12-07", "2026-12-08", "2026-12-25"];
  const einsaetze = [...tage.filter((t) => !frei1.includes(t)).map((t) => einsatz(nameGeht, "p-1", t, "18:00")), ...tage.filter((t) => !frei2.includes(t)).map((t) => einsatz(nameBleibt, nummern ? "p-2" : "", t, "16:00"))];
  const antraege = [{ id: "u1", typ: "urlaub", status: "genehmigt", name: nameGeht, maId: "p-1", von: "2026-12-14", bis: "2026-12-16" }, { id: "u2", typ: "urlaub", status: "genehmigt", name: nameBleibt, ...(nummern ? { maId: "p-2" } : {}), von: "2026-12-07", bis: "2026-12-08" }];
  return { sd, einsaetze, antraege };
}
function lohn({ sd, einsaetze, antraege }) {
  const fuer = kategorienJeMaBauer({ antraege, sd, einsaetze }), azk = azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer: fuer });
  const r = berechneLohnMonat(lohnMonatArgumente({ einsaetze, sd, konfig: { nurBestaetigt: false }, monat: MONAT, kategorienJeMaFuer: fuer, azkAuszahlungFuer: azk }));
  return Object.fromEntries(["p-1", "p-2"].map((id) => { const z = r.rows.filter((A) => A.maId === id); return [id, [z.length, ...z.map((A) => [Math.round(A.brutto * 100), A.count, A.katStunden])]]; }));
}

it("① beide bekommen genau, was sie mit verschiedenen Namen bekämen", () => {
  const wahr = lohn(monat("Erfunden Geht", "Erfunden Bleibt"));
  expect(wahr["p-1"][1][2]).toBe(32); expect(wahr["p-2"][1][2]).toBe(24);   // Urlaub und Feiertag, bei jedem seine
  expect(lohn(monat("Erfunden Gleich", "Erfunden Gleich"))).toEqual(wahr);
});
it("② die aktive Person hat noch Einträge ohne Nummer: sie bleiben bei ihr", () => {
  expect(lohn(monat("Erfunden Gleich", "Erfunden Gleich", false))).toEqual(lohn(monat("Erfunden Geht", "Erfunden Bleibt")));
});
it("③ der Nachweis der aktiven Person trägt keine Schicht der ausgetretenen", () => {
  const { sd, einsaetze } = monat("Erfunden Gleich", "Erfunden Gleich"), v = nachweisFicheSicht(sd, einsaetze, sd.mitarbeiter[0]);
  expect(new Set(v.einsaetze.map((e) => e.maId))).toEqual(new Set(["p-2"]));
});
