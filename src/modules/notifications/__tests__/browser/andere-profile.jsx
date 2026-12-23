/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// C2-EINSTELLEN K1 (23.12.2026) — SCÈNE : la VRAIE cloche (NotificationBell), un compte à trois profils, mode démo, données inventées.
// ?aus=1 (clé éteinte) · ?dark=1 · ?alt=1 (l'ancien panneau). Gestes notés dans window.__gesten. Jouée par scripts/c2-einstellen-1223/andere-profile.mjs.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../data/queryClient.js";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { notificationsRepository } from "../../repository.js";
import { wirdGeliefert } from "../../logic.js";
import { ALLE_PROFILE_SCHALTER } from "../../andereProfile.js";
import NotificationBell from "../../components/NotificationBell.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { ...(q.get("alt") === "1" ? {} : { "glocke:panel_v2": "an" }), ...(q.get("aus") === "1" ? {} : { [ALLE_PROFILE_SCHALTER]: "an" }) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const vor = (min) => new Date(Date.now() - min * 60000).toISOString();
const G = (id, an, prioritaet, titel, text, min) => ({ id, an, typ: "bank", prioritaet, titel, text, ziel: { view: "plan" }, created_at: vor(min), gelesen_am: null, bestaetigt_am: null });
const LISTE = [
  G("m1", "dispo:material", "wichtig", "Bestand niedrig", "Warnwesten Größe L: noch 3 Stück.", 20),
  G("m2", "dispo:material", "info", "Rückgabe gebucht", "Testkraft 4 · Akkuschrauber.", 90),
  ...[1, 2, 3, 4, 5, 6, 7].map((i) => G("f" + i, "dispo:fuhrpark", i === 1 ? "kritisch" : i < 4 ? "wichtig" : "info", i === 1 ? "TÜV abgelaufen" : "Wartung steht an", `XX-AB ${100 + i} · Kombi mit einem langen Namen für die Beispielstadt-Tour`, 60 * i)),
  G("k1", "dispo:kraftstoff", "wichtig", "Tankbeleg fehlt", "XX-AB 107 · Tankung ohne Beleg.", 300),
];
window.__gesten = [];
notificationsRepository.list = async (who) => LISTE.filter((n) => wirdGeliefert(n, who)).map((n) => ({ ...n }));
notificationsRepository.markGelesen = async (who, id) => { window.__gesten.push(["gelesen", who.drole, id]); const n = LISTE.find((x) => x.id === id); if (n) n.gelesen_am = vor(0); await queryClient.invalidateQueries({ queryKey: ["notifications"] }); };

function Buehne() {
  const [drole, setDrole] = useState("material");
  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ minHeight: "100vh", background: "var(--grund)" }}>
        <header className="mainbar"><b style={{ color: "var(--tinte)" }} data-aktiv={drole}>{drole}</b><span style={{ flex: 1 }} />
          <NotificationBell who={{ art: "dispo", drole, kontoId: "k1" }} droles={["material", "fuhrpark", "kraftstoff"]} toast={() => {}}
            onOpen={(n) => window.__gesten.push(["oeffnen", drole, n.id])} onAnderes={(n, p) => { window.__gesten.push(["wechsel", p, n ? n.id : null]); setDrole(p); }} />
        </header>
      </div>
    </QueryClientProvider>
  );
}
createRoot(document.getElementById("root")).render(<Buehne />);
