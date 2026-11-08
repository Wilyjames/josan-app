// MA-DESIGN-2b · Plan monté seul (vorschau-mount.jsx, vraie feuille) avec le fragment
// seedPalette.plan.js — banc de la porte, jamais en prod. Le « best » est calculé par les
// fonctions pures du tri-état (les mêmes que useBestaetigung), sans dépôt ni réseau.
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Plan } from "../../../src/modules/maDesign2/plan/Plan.jsx";
import { planPalette, PALETTE_ICH } from "../../../src/modules/maDesign2/seedPalette.plan.js";
import { weekEinsaetze } from "../../../src/lib/woche.js";
import { wochenStatus, neueSeitBestaetigung, nichtBestaetigbareTage, legacyProjektion } from "../../../src/modules/bestaetigung/logic.js";
import { wochenplanListe } from "../../../src/modules/bestaetigung/wochenplanBestaetigen.js";

const { week, conf2, fahrgemeinschaften } = planPalette();
const qc = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], fahrgemeinschaften.fahrgemeinschaften);
const name = PALETTE_ICH;
const all = weekEinsaetze(week);
const eins = all.filter((e) => e.name === name);
const statusMap = wochenStatus(week, {}, conf2);
const best = {
  statusMap, statusVon: (e) => statusMap.get(e.id) || { st: "offen" },
  neueSeit: () => neueSeitBestaetigung(week, name, conf2, statusMap),
  faellige: wochenplanListe(week, name, statusMap, { conf2 }).faellige,
  nichtBestaetigbar: nichtBestaetigbareTage(week, name, statusMap), geaenderte: [], abgelehnte: [],
  alleGruen: legacyProjektion(week, name, statusMap),
};
const data = { weeks: [week, week, week],   // drei Einträge : beide Wochenpfeile aktiv wie im Bild (wi = 1)
  stammdaten: { mitarbeiter: [{ id: "ma-13", name, start: "Depot Nord, Halle 2" }] } };
const nichts = () => {};
export default function PlanVorschau() {
  const [nurUnbest, setNurUnbest] = useState(false);
  const k = { data, name, me: { id: "ma-13", name, start: "Depot Nord, Halle 2" }, week, wi: 1, abs: new Map(), toast: nichts,
    nurLesen: false, wocheFreigegeben: true, hinweise: {}, schichtZiel: null, eins, all, best, bstBusy: false, nurUnbest, setNurUnbest,
    karten: eins, antworte: nichts, wocheOk: nichts, total: eins.filter((e) => e.wirk.zaehlt || e.unbestaetigt).reduce((s, e) => s + e.net, 0),
    notif: "inaktiv", askNotif: nichts, zuWoche: nichts, ist: {}, saveIst: nichts, anwesen: {}, mutiereAnwesen: async () => {}, psaq: {}, setPsaq: nichts,
    lnState: {}, setLnState: nichts, lnForm: null, setLnForm: nichts, lnFileRef: { current: null }, upLn: nichts, lnMonatZu: {},
    prob: null, setProb: nichts, ptxt: "", setPtxt: nichts, sendProblem: nichts, setMsgs: nichts, onChat: nichts, slots: {} };
  return <QueryClientProvider client={qc}><Plan k={k} /></QueryClientProvider>;
}
