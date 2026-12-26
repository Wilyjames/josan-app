// 26.12.2026 · A4 : der Teamleiter darf den Abschluss-Stand nicht lesen, die offenen Punkte des Monats schon.
// Seit dem 24.12. stand bei ihm nur noch der Satz ; die Punkte mit ihren Türen (wie am 22.12.) sind wieder da, ohne « offen » zu behaupten und ohne Schließen.
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { leseAblehnungSetzen, leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { ABSCHLUSS_KEY } from "../repository.js";
import MonatsAbschluss from "../components/MonatsAbschluss.jsx";

const pruefung = { bereit: false, offenGesamt: 5, punkte: [{ id: "bestaetigt", label: "Alle Stunden bestätigt", offen: 3, hinweis: "" }, { id: "ln", label: "Leistungsnachweise vollständig", offen: 2, hinweis: "" }] };
const malen = (p = {}) => renderToStaticMarkup(<QueryClientProvider client={queryClient}><MonatsAbschluss monat="2026-11" monatLabel="November 2026" pruefung={pruefung} lohnRes={{ rows: [], total: {} }}
  drole="teamleiter" schreibRechte={{ abschluss: ["master", "lohn", "teamleiter"] }} goto={() => {}} toast={() => {}} {...p} /></QueryClientProvider>);
const verweigert = () => leseAblehnungSetzen(ABSCHLUSS_KEY, async () => {});

describe("Monatsabschluss ohne Leserecht", () => {
  beforeEach(() => { queryClient.clear(); _leseFehlerVergessen(); leseAblehnungSetzen(ABSCHLUSS_KEY, null); setActiveLang("de"); });
  it("die offenen Punkte stehen da, jeder mit seiner Tür", () => {
    verweigert(); const h = malen();
    expect(h).toContain("MONATSABSCHLUSS"); expect(h).toContain("Alle Stunden bestätigt"); expect(h).toContain("Leistungsnachweise vollständig");
    expect(h.match(/<button[^>]*class="linkbtn"[^>]*>[^<]*(<!-- -->)?[^<]*offen/g).length).toBeGreaterThanOrEqual(2);
  });
  it("der Stand selbst bleibt « nur Lohnbüro » : nicht offen, nicht geschlossen, nichts zu schließen", () => {
    verweigert(); const h = malen();
    expect(h).toContain('data-anker="abschluss.kein-recht"'); expect(h).toContain("nur Lohnbüro");
    for (const x of ["lohn-abschluss-zustand-offen", "lohn-abschluss-zustand-geschlossen", "lohn-abschluss-schliessen", "lohn-abschluss-erzwungen"]) expect(h).not.toContain(x);
  });
  it("ohne Prüfung (Monat & Statistik) bleibt es beim Satz", () => {
    verweigert(); const h = malen({ pruefung: null, nurZustand: true });
    expect(h).toContain("abschluss.kein-recht"); expect(h).not.toContain("MONATSABSCHLUSS");
  });
  it("eine gefallene Lesung ist kein fehlendes Recht : wie bisher unbekannt, mit Neuladen", () => {
    leseFehlerMelden(ABSCHLUSS_KEY, Object.assign(new Error("Failed to fetch"), { status: 503 })); const h = malen();
    expect(h).toContain("Abschluss-Stand nicht lesbar"); expect(h).not.toContain("Alle Stunden bestätigt");
  });
});
