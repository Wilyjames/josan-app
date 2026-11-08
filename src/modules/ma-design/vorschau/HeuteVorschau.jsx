// L'aperçu de DEV de Heute nourri du seed des images (jamais en prod : l'app ne l'importe pas).
// Monté par scripts/maquette/vorschau.cjs : le moment vient de ?moment= (vor | laeuft | nach | frei).
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaHeute from "../MaHeute.jsx";
import MaKopf from "../MaKopf.jsx";
import { heuteSeed } from "./heuteSeed.js";

export default function HeuteVorschau({ moment = null }) {
  const m = moment || (typeof location !== "undefined" ? new URLSearchParams(location.search).get("moment") : null) || "vor";
  const seed = heuteSeed(m);
  const [qc] = useState(() => {
    const c = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity, refetchOnWindowFocus: false } } });
    c.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: seed.checkins });
    c.setQueryData(["sonstige_antraege", "papierkorb"], []);
    c.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
    return c;
  });
  return <QueryClientProvider client={qc}><MaKopf {...seed.kopf} /><MaHeute {...seed.props} /></QueryClientProvider>;
}
