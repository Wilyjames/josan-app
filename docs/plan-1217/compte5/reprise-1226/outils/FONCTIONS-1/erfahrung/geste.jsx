import { createRoot } from "react-dom/client"; import { QueryClientProvider } from "@tanstack/react-query"; import { queryClient } from "../src/data/queryClient.js";
import * as STIL from "../src/styles.js"; import { sSet, sGet } from "../src/lib/storage.js"; import { setVerlaufAkteur } from "../src/lib/verlauf.js"; import { frageHostSetzen } from "../src/lib/frage.js";
import { LehrenDerWoche } from "../src/modules/planenSmart/planung/LehrenDerWoche.jsx"; import { WOCHE, LEHREN } from "./welt.js";
const st = document.createElement("style"); st.textContent = Object.values(STIL).filter((x) => typeof x === "string").join("\n"); document.head.append(st);
window.lies = () => sGet("state:lehren", null); window.gefragt = [];
(async () => { setVerlaufAkteur({ name: "Max Muster", drole: new URLSearchParams(location.search).get("p") || "teamleiter" }); await sSet("state:lehren", LEHREN);
  frageHostSetzen((f) => { window.gefragt.push(f && (f.titel || Object.keys(f))); f.aufloesen(true, "Kunde hat gewechselt"); });
  createRoot(document.getElementById("c")).render(<QueryClientProvider client={queryClient}><LehrenDerWoche week={WOCHE} /></QueryClientProvider>); })();
