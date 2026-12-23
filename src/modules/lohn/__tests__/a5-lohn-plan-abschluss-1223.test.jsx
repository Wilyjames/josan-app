// A5 (23.12.2026) — un mois clos pendant une panne du plan (réserve d'A6), et une semaine d'un mois d'AVANT non lue. Monde inventé.
import { it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PruefassistentPanel from "../components/PruefassistentPanel.jsx";
import { lohnSperreVon as SPERRE, PLAN_SPERRE_FEHLER, PLAN_FRUEHER_SPERRE_FEHLER } from "../abzugSperre.js";
import { berechneLohnMonat } from "../logic.js";
import { azkAuszahlungJeMa } from "../azkAuszahlungMonat.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { wocheUngelesenMelden, planZeitraumUngelesen, _planUngelesenVergessen } from "../../../lib/planUngelesen.js";

afterEach(() => _planUngelesenVergessen());
const MA = { id: "ae-p", name: "AE-Probe", vertrag: "geringfuegig_36" }, SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
const woche = (montag) => Array.from({ length: 5 }, (_, tag) => { const d = new Date(montag + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
  return { id: `${montag}-${tag}`, name: MA.name, monday: new Date(montag + "T00:00:00.000Z").toISOString(), tag, date: d, funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", baustelle: "AE Musterhalle", anr: "A-1", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; });
const brutto = (einsaetze) => { const karte = azkAuszahlungJeMa({ monat: "2026-10", sd: SD, einsaetze, merk: {}, azkKorrekturen: [], personal: [MA], azkEinstellungen: [] });
  return berechneLohnMonat({ einsaetze, sd: SD, konfig: { nurBestaetigt: false }, monat: "2026-10", azkAuszahlungJeMa: karte }).summe.brutto; };
const html = (sperre, plus = {}) => renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}><PruefassistentPanel res={berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, monat: "2026-11", sonderfaelle: null })} monat="2026-11" sd={SD} sperre={sperre} {...plus} /></QueryClientProvider>);

it("une semaine de septembre qui manque change l'argent d'octobre : 600 € de moins, sans qu'octobre manque de rien", () => {
  const sep1 = woche("2026-09-07"), sep2 = woche("2026-09-14"), okt = woche("2026-10-05");
  expect(brutto([...sep1, ...sep2, ...okt]) - brutto([...sep1, ...okt])).toBeCloseTo(600, 2);
});
it("la semaine d'avant ferme ce mois avec sa propre phrase ; la semaine d'après, ou déjà à l'écran, ne ferme rien", () => {
  const vorher = (weeks) => planZeitraumUngelesen(weeks, new Date(2000, 0, 1, 12), new Date(2026, 10, 0, 12));
  wocheUngelesenMelden("09.11-15.11.26"); expect(vorher([])).toBe(false); wocheUngelesenMelden("14.09-20.09.26"); expect(vorher([])).toBe(true); expect(vorher([{ tag: "14.09-20.09.26" }])).toBe(false);
  expect(SPERRE({ planFrueher: true })).toMatchObject({ art: "fehler", text: PLAN_FRUEHER_SPERRE_FEHLER }); expect(SPERRE({ planFehlt: true, planFrueher: true }).text).toBe(PLAN_SPERRE_FEHLER); expect(SPERRE({})).toBe(null);
});
it("mois clos : « geschlossen » reste, la phrase s'ajoute ; tout lu : rien de plus", () => {
  const abschluss = { status: "geschlossen", geschlossenAm: "2026-12-01T09:00:00Z", geschlossenVon: "Lohn" };
  const mit = html(SPERRE({ planFehlt: true }), { abschluss }), ohne = html(null, { abschluss });
  expect(mit).toContain("geschlossen"); expect(mit).toContain("lohn-pruef-beifahrer-geschlossen"); expect(mit).toContain("nicht vollständig geladen"); expect(ohne).toContain("lohn-pruef-beifahrer-geschlossen"); expect(ohne).not.toContain("nicht vollständig geladen");
});
it("tant qu'une lecture manque, ni écart au Vormonat, ni « verändert seit dem Abschluss », ni « Unverändert »", () => {
  const L = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8"), M = readFileSync("src/modules/abschluss/components/MonatsAbschluss.jsx", "utf8");
  expect(L).toContain("vormonatBrutto={planLuecke ? null : vormonatBrutto}"); expect(L).toContain("const abwZu = (!planLuecke && "); expect(L).toContain("if (planLuecke && abzugGesperrt()) return;"); expect(M).toContain("ab.schnappschuss && !abzugSperre "); expect(M).toContain("lohn-abschluss-nicht-vergleichbar");
});
