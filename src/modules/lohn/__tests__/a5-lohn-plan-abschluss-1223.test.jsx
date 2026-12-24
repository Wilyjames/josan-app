// A5 (23.12.2026) — un mois clos pendant une panne du plan (réserve d'A6), et une semaine d'un mois d'AVANT non lue. Monde inventé.
import { it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PruefassistentPanel from "../components/PruefassistentPanel.jsx";
import { lohnSperreVon as SPERRE, planSperreText, planFrueherText } from "../abzugSperre.js";
import { berechneLohnMonat } from "../logic.js";
import { azkAuszahlungJeMa } from "../azkAuszahlungMonat.js";
import { planFrueherTor } from "../planTor.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { wocheUngelesenMelden, planZeitraumUngelesen, planUngeleseneKw, _planUngelesenVergessen } from "../../../lib/planUngelesen.js";

const spuren = []; let bricht = false; vi.mock("../../../lib/verlauf.js", async (o) => ({ ...(await o()), logEreignis: async (e) => { if (bricht) throw new Error("x"); spuren.push(e); } }));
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
it("la semaine d'avant se dit par son nom et ne ferme rien ; celle du mois même ferme, par son nom aussi", () => {
  const anfang = new Date(2000, 0, 1, 12), davor = new Date(2026, 10, 0, 12), vorher = (weeks) => planZeitraumUngelesen(weeks, anfang, davor);
  wocheUngelesenMelden("09.11-15.11.26"); expect(vorher([])).toBe(false); expect(planUngeleseneKw([], anfang, davor)).toBe(""); wocheUngelesenMelden("14.09-20.09.26"); expect(vorher([])).toBe(true); expect(vorher([{ tag: "14.09-20.09.26" }])).toBe(false);
  expect(planUngeleseneKw([], anfang, davor)).toBe("KW 38 (14.09-20.09.26)"); expect(planFrueherText("KW 38 (14.09-20.09.26)")).toContain("KW 38");
  for (const t of ["05.10-11.10.26", "07.09-13.09.26", "28.09-04.10.26"]) wocheUngelesenMelden(t); expect(planUngeleseneKw([], anfang, davor)).toBe("KW 37 (07.09-13.09.26), KW 38 (14.09-20.09.26), KW 40 (28.09-04.10.26) und 1 weitere");
  expect(SPERRE({ planFrueher: true })).toBe(null); expect(SPERRE({ planFehlt: true, planKw: "KW 46" })).toMatchObject({ art: "fehler", text: planSperreText("KW 46") }); expect(planSperreText("KW 46")).toContain("KW 46 fehlt");
});
it("la question : rien à demander sans semaine manquante ; « nein » arrête sans trace ; « ja » laisse passer et le Verlauf nomme geste et semaine", async () => {
  const fragen = [], tor = (ja, plus = {}) => planFrueherTor({ fehlt: true, kw: "KW 38", monat: "2026-11", geste: "CSV-Export", fragen: async (f) => { fragen.push(f); return ja; }, ...plus });
  expect(await tor(true, { fehlt: false })).toBe(true); expect(fragen).toHaveLength(0);
  expect(await tor(false)).toBe(false); expect(spuren).toHaveLength(0); expect(fragen[0].text).toBe("CSV-Export · es fehlt KW 38");
  expect(await tor(true)).toBe(true); expect(spuren[0]).toMatchObject({ aktion: "lohn_trotz_fehlender_woche", ref: "2026-11", details: { geste: "CSV-Export", wochen: "KW 38" } });
  bricht = true; expect(await tor(true)).toBe(true); bricht = false;
});
it("chaque geste d'argent passe par la question : cinq exports, Freigabe seule et pour tous, Abschluss", () => {
  const L = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8"), M = readFileSync("src/modules/abschluss/components/MonatsAbschluss.jsx", "utf8"), F = readFileSync("src/modules/lohn/components/SammelFreigabeKnopf.jsx", "utf8");
  for (const g of ["CSV-Export", "DATEV-Export", "Gesamt-Export", "PDF-Export", "Excel-Export"]) expect(L).toContain(`if (abzugGesperrt()) return; if (!(await planTor("${g}"))) return;`);
  expect(L).toContain('if (!(await planTor("Lohn-Freigabe"))) return;'); expect(L).toContain('!abzugGesperrt() && planTor("Lohn-Freigabe für alle")'); expect(F).toContain("if (vorher && !(await vorher())) return;"); expect(M).toContain('if (planTor && !(await planTor("Monatsabschluss"))) return;');
});
it("la phrase de la semaine d'avant s'ajoute, les points du mois restent lisibles", () => { const h = html({ art: "frage", text: planFrueherText("KW 38") }); expect(h).toContain("lohn-pruef-frueher"); expect(h).toContain("der Monat kann abgeschlossen werden"); expect(h).not.toContain("lohn-pruef-luecke"); });
it("mois clos : « geschlossen » reste, la phrase s'ajoute ; tout lu : rien de plus", () => {
  const abschluss = { status: "geschlossen", geschlossenAm: "2026-12-01T09:00:00Z", geschlossenVon: "Lohn" };
  const mit = html(SPERRE({ planFehlt: true }), { abschluss }), ohne = html(null, { abschluss });
  expect(mit).toContain("geschlossen"); expect(mit).toContain("lohn-pruef-beifahrer-geschlossen"); expect(mit).toContain("nicht vollständig geladen"); expect(ohne).toContain("lohn-pruef-beifahrer-geschlossen"); expect(ohne).not.toContain("nicht vollständig geladen");
});
it("tant qu'une lecture manque, ni écart au Vormonat, ni « verändert seit dem Abschluss », ni « Unverändert »", () => {
  const L = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8"), M = readFileSync("src/modules/abschluss/components/MonatsAbschluss.jsx", "utf8");
  expect(L).toContain("vormonatBrutto={planUnvoll ? null : vormonatBrutto}"); expect(L).toContain("const abwZu = (!planFehlt && "); expect(L).toContain('"freigeben", () => freigeben(name, auszahlung, A)); if (g) return g; } if (abzugGesperrt()) return;'); expect(M).toContain("ab.schnappschuss && !abzugSperre "); expect(M).toContain("lohn-abschluss-nicht-vergleichbar");
});
