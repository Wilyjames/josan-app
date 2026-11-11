// ============================================================
//  PARCOURS 003 (11.11.2026) — LA SCÈNE DES BANCS « TANK » DU MITARBEITER.
//
//  Monte les VRAIS composants de l'onglet Tank (aucune copie) dans le même
//  emboîtement que l'app (.app-bg > .maapp > .macontent > Blatt), avec la
//  vraie feuille de style de la maison (`css` de src/styles.js, qui contient
//  la palette MA) et ma-b3.css. Construite par vite dans un dossier temporaire
//  (tank-buehne.mjs), servie en local, jouée par Playwright. Réseau coupé,
//  stockage en mode démo (local) : rien ne sort.
//
//  #neu   : TankBlattNeu (l'assistant « Neue Kraftstoff-Anfrage »).
//  #beleg : TankBlattBeleg pour une Anfrage payée dont le Beleg manque ;
//           chaque appel de `onEinreichen` est noté dans window.__eingereicht.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { css } from "../../styles.js";
import { setDemo } from "../../lib/storage.js";
import "../../modules/maB3/ma-b3.css";
import Blatt from "../../modules/maB3/Blatt.jsx";
import TankBlattNeu from "../../modules/maB3/TankBlattNeu.jsx";
import TankBlattBeleg from "../../modules/maB3/TankBlattBeleg.jsx";

setDemo(true);
const st = document.createElement("style");
st.textContent = css;
document.head.appendChild(st);

// Monde inventé : aucune personne réelle.
const me = { id: "ma-bank-1", name: "Bank Person", start: "Musterweg 5, 67592 Flörsheim-Dalsheim" };
const bezahlt = {
  id: "a-bank-1", nummer: "KA-1", status: "angenommen", besonderheit: true, motiv: "materialabholung",
  besonderheitGrund: "Materialabholung", schichtId: null, betragFreigegeben: 25,
  transaktion: { id: "t-bank-1", betrag: 25, gesendetAm: "2026-11-10T23:14:49.742Z" }, beleg: { status: "fehlt" },
};
window.__eingereicht = [];
const einreichen = async (args, opt) => {
  window.__eingereicht.push({ belegBetrag: args.belegBetrag, kmStand: args.kmStand });
  if (opt && typeof opt.geschrieben === "function") opt.geschrieben({});
  return { differenz: 0 };
};

const inhalt = location.hash === "#beleg"
  ? <TankBlattBeleg anfrage={bezahlt} onEinreichen={einreichen} onErgaenzen={einreichen} toast={() => {}} onClose={() => { window.__zu = true; }} />
  : <TankBlattNeu me={me} name={me.name} sd={{ mitarbeiter: [] }} toast={() => {}} onClose={() => { window.__zu = true; }} />;

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="tank"><div>
      <Blatt onClose={() => { window.__zu = true; }}>{inhalt}</Blatt>
    </div></div></div></div>
  </QueryClientProvider>);
