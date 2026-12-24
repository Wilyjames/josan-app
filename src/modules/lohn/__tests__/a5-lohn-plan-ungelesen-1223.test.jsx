// A5 (23.12.2026, signalé par MA-3) — un plan non lu n'est pas « der Monat kann abgeschlossen werden ». Données inventées.
import { it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PruefassistentPanel from "../components/PruefassistentPanel.jsx";
import { lohnSperreVon, LOHN_QUELLEN, planSperreText } from "../abzugSperre.js";
import { berechneLohnMonat } from "../logic.js";
import { normSd } from "../../../lib/lohn.js";
import { wocheUngelesenMelden, wocheGelesen, planZeitraumUngelesen, _planUngelesenVergessen } from "../../../lib/planUngelesen.js";

afterEach(() => _planUngelesenVergessen());
const SD = normSd({ mitarbeiter: [], loehne: {}, zuschlaege: { regeln: [], feiertage: [] } }), res = berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, monat: "2026-12", sonderfaelle: null });
const html = (sperre) => renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}><PruefassistentPanel res={res} monat="2026-12" sd={SD} sperre={sperre} /></QueryClientProvider>);
const dez = (weeks) => planZeitraumUngelesen(weeks, new Date(2026, 11, 1, 12), new Date(2026, 11, 31, 12));

it("tout est lu : la phrase d'avant ; une lecture tombée : ni « abgeschlossen werden » ni « abschlussbereit »", () => {
  expect(html(null)).toMatch(/der Monat kann abgeschlossen werden/); expect(html(null)).not.toMatch(/lohn-pruef-luecke/);
  expect(html({ art: "laedt", text: "x" })).toMatch(/der Monat kann abgeschlossen werden/);
  const h = html(lohnSperreVon({ planFehlt: true })); expect(h).toMatch(/lohn-pruef-luecke/); expect(h).toContain("nicht vollständig geladen"); expect(h).not.toMatch(/abgeschlossen werden|abschlussbereit/);
});
it("le plan manquant ferme l'export et l'Abschluss ; une semaine qui n'est pas de ce mois, ou déjà tenue à l'écran, ne ferme rien", () => {
  expect(lohnSperreVon({ planFehlt: true })).toMatchObject({ art: "fehler", text: planSperreText() }); expect(lohnSperreVon({})).toBe(null);
  wocheUngelesenMelden("09.11-15.11.26"); expect(dez([])).toBe(false);
  wocheUngelesenMelden("14.12-20.12.26"); expect(dez([])).toBe(true); expect(dez([{ tag: "14.12-20.12.26" }])).toBe(false); wocheGelesen("14.12-20.12.26"); expect(dez([])).toBe(false);
});
it("les Bestätigungen, la fiche et les taux comptent aussi ; l'écran branche la garde sur export, Freigabe et Abschluss", () => {
  for (const k of ["app:stammdaten", "state:lohnsaetze", "state:conf", "state:conf2"]) expect(LOHN_QUELLEN).toContain(k);
  const L = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8"); expect(L).toContain("azk: azkSperre, planFehlt, planKw: planFehlt ?"); expect(L).toContain("if ((planFehlt || grundlageOffen) && abzugGesperrt()) return;"); expect(L).toContain("sperre={abzugSperre || (planFrueher ?");
});
it("24.12 (B5.4) : tant que les absences se lisent, ni Export ni Freigabe ne partent avec un montant sans elles", () => {
  expect(lohnSperreVon({ laedt: true })).toMatchObject({ art: "laedt", text: "Lohn-Grundlagen werden geladen — gleich noch einmal versuchen." });
  const L = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
  expect(L).toContain("const grundlageLaedt = antraegeQ.isLoading || vwQ.isLoading;"); expect(L).toContain("lohnSperreVon({ laedt: grundlageLaedt,");
  expect(L).toContain("!((planFehlt || grundlageOffen) && abzugGesperrt()) && planTor(\"Lohn-Freigabe für alle\")");   // « Alle prüfbaren freigeben » : la même porte
});
it("24.12 (A6) : une lecture TOMBÉE ferme aussi la Freigabe, seule et pour tous, comme l'export", () => {
  expect(lohnSperreVon({ leseFehler: { key: "state:antraege" } })).toMatchObject({ art: "fehler", detail: "state:antraege" });
  const L = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
  expect(L).toContain("const grundlageOffen = grundlageLaedt || !!quelleGefallen;"); expect(L).toContain("const quelleGefallen = useLeseFehler(LOHN_QUELLEN);"); expect(LOHN_QUELLEN).toContain("state:antraege");
  expect(L.split("(planFehlt || grundlageOffen) && abzugGesperrt()")).toHaveLength(3);
});
