// MA-DESIGN-2b · Stunden monté seul (vorschau-mount.jsx, vraie feuille) avec les fragments
// seedPalette.stunden.js + seedPalette.plan.js (KW 46 geplant) — banc de la porte, jamais en prod.
// La Verwaltung (Urlaubskonto) est posée dans un QueryClient propre au banc, sans dépôt ni réseau.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stunden } from "../../../src/modules/maDesign2/stunden/Stunden.jsx";
import { stundenPalette } from "../../../src/modules/maDesign2/seedPalette.stunden.js";
import { planPalette, PALETTE_ICH } from "../../../src/modules/maDesign2/seedPalette.plan.js";
import { befundKarte } from "../../../src/modules/zeitbefund/leser.js";

const s = stundenPalette();
const { week } = planPalette();
const data = { weeks: [...s.weeks, week], stammdaten: { mitarbeiter: [s.mitarbeiter] } };
const befund = befundKarte({ ist: s.ist, durchfuehrung: {}, anwesen: {}, antraege: s.antraege, conf: {}, zusatz: s.zeitbefunde });
const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
qc.setQueryData(["verwaltung", "uebersicht"], { dokumentTypen: [], maDokumente: [], schulungen: [], kostenPositionen: [],
  urlaubKonto: s.urlaubKonto, maFunktionen: {}, medizinischZugriffe: [], psaArtikel: [] });
export default function StundenVorschau() {
  return <QueryClientProvider client={qc}><Stunden data={data} name={PALETTE_ICH} befund={befund} onZuSchicht={() => {}} /></QueryClientProvider>;
}
