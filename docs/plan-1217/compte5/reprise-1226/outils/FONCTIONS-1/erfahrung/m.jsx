import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../src/data/queryClient.js";
import * as STIL from "../src/styles.js";
import LageNeu from "../src/modules/smart/components/LageNeu.jsx";
import { LehrenDerWoche } from "../src/modules/planenSmart/planung/LehrenDerWoche.jsx";
import { baustellenDerWoche, lektionenFuerLage } from "../src/modules/erfahrung/lageQuellen.js";
import { WOCHE, LEHREN } from "./welt.js";

const st = document.createElement("style");
st.textContent = Object.values(STIL).filter((x) => typeof x === "string").join("\n");
document.head.append(st);
queryClient.setDefaultOptions({ queries: { staleTime: Infinity, retry: false } });
queryClient.setQueryData(["lehren", "lage"], LEHREN);
const l = lektionenFuerLage(LEHREN, { baustellen: baustellenDerWoche(WOCHE), heute: "2026-12-30" });
window.geklickt = [];
const liste = { profil: "einsatzleiter", gelesen: true, eintraege: [], vorn: [], danach: [], gruppen: [], andere: [], vertagt: [], nichtGelesen: [], karten: [], zahlen: { offen: 0 }, stand: null };
createRoot(document.getElementById("c")).render(
  <QueryClientProvider client={queryClient}>
    <LageNeu liste={liste} jetzt={Date.parse("2026-12-30T09:00:00Z")} auftraege={[]} lektionen={l} oeffnen={(z) => window.geklickt.push(z)} offen />
    <div style={{ height: 24 }} />
    <LehrenDerWoche week={WOCHE} />
  </QueryClientProvider>);
