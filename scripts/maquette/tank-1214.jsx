// HOTFIX tank_ma_premium_1214 · harnais de capture (données INVENTÉES). URL : /scripts/maquette/tank-1214.html?fall=leer|abgelehnt|offen|saldo&an=1&dunkel=1&buero=1
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../src/data/queryClient.js";
import { css } from "../../src/styles.js";
import { setDemo, sSet } from "../../src/lib/storage.js";
import { _readFromFuerBank } from "../../src/data/backendFlag.js";
import { schalterLeserSetzen } from "../../src/lib/schalterKarte.js";
import { FUELREQ_KEY } from "../../src/modules/kraftstoff/repository.js";
import TankMa from "../../src/modules/maB3/TankMa.jsx";

const p = new URLSearchParams(location.search);
const fall = p.get("fall") || "leer";
const karte = { "kraftstoff:wochen_archiv": "an", "kraftstoff:ma_nachtraeglich": "ein", ...(p.get("an") === "1" ? { "hotfix:tank_ma_premium_1214": "an" } : {}) };
_readFromFuerBank(karte); schalterLeserSetzen(() => karte);
if (p.get("dunkel") === "1") document.documentElement.setAttribute("data-theme", "dark");
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
setDemo(true);
const MA = "ma-99";
const A = (id, nummer, extra) => ({ id, nummer, maId: MA, name: "Testperson", hinRueck: true, ...extra });
(async () => {
  const anfragen = fall === "abgelehnt" ? [A("ka-1", "KA-201", { status: "abgelehnt", besonderheit: false, createdAt: "2026-10-17T16:00:00Z", schichtInfo: { baustelle: "Baustelle Nord", datum: "17.10.2026", uhrzeit: "18:00-06:00" }, kmBerechnet: 25.8, betragVorschlag: 4.13, ablehnungsgrund: "Test" })]
    : fall === "offen" ? [A("ka-2", "KA-202", { status: "eingereicht", besonderheit: false, createdAt: "2026-12-14T07:00:00Z", schichtInfo: { baustelle: "Baustelle Süd", datum: "15.12.2026", uhrzeit: "07:00-15:30" }, kmBerechnet: 41.2, betragVorschlag: 7.35 })]
      : fall === "saldo" ? [A("ka-3", "KA-203", { status: "abgeschlossen", besonderheit: false, createdAt: "2026-12-01T07:00:00Z", schichtInfo: { baustelle: "Baustelle West", datum: "01.12.2026", uhrzeit: "07:00-15:30" }, kmBerechnet: 60, betragVorschlag: 10.7, betragFreigegeben: 10.7 })]
        : [];
  const bewegungen = fall === "saldo" ? [{ id: "bw-1", maId: MA, betrag: 12.4, grund: "tankbeleg_differenz", createdAt: "2026-12-02T09:00:00Z" }] : [];
  await sSet(FUELREQ_KEY, { anfragen, transaktionen: [], belege: [], bewegungen, konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], verbrauchRegeln: { wegToleranzProzent: 5 } });
  const me = { id: MA, name: "Testperson" };
  const E = <TankMa me={me} name={me.name} sd={{ preis: 1.7 }} toast={() => {}} mitKopf />;
  createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}><div className="maapp">{E}</div></QueryClientProvider>);
  window.__ok = 1;
})();
