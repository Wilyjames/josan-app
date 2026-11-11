// rev-chat V-04 · prévisualisation : l'en-tête d'un fil d'Abteilung (Lohnbuchhaltung), monté dans la coque MA
// (harnais maTeamB1/werkzeug/fil-premium.cjs). DEV seulement, jamais importé par l'app.
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { ChatFil } from "../components/MaChatSchichten.jsx";
const abteilung = { id: "lohn", label: "Lohnbuchhaltung", ikone: "💶" };
export default function VAbteilungFilKopf() {
  return <QueryClientProvider client={queryClient}><ChatFil aktiv={{ art: "abteilung", konvId: "a_lohn_vorschau", abteilung, archiviert: false }}
    data={{ weeks: [], stammdaten: { mitarbeiter: [] } }} name="Vorschau" michId="ma-13" tt={(s) => s}
    onZurueck={() => {}} onDirekt={() => {}} onEinreichen={() => {}} /></QueryClientProvider>;
}
