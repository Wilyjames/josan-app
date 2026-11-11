/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  HOTFIX-TEAM-CSS (11.11.2026) · scène du banc navigateur : l'écran Team RÉEL, coque COMPLÈTE (barre latérale comprise) (TeamChat → KommTeam, KommVollbild)
//  dans la coque du Dispo (.shell › .main › header.mainbar + .content › section.zentrale + Team), feuilles réelles,
//  mode démo (setDemo : tout dans la mémoire de l'onglet, AUCUN réseau), données ERFUNDEN (example.test).
//  Modèle : src/modules/dispoteam/__tests__/browser/bank.jsx. Variante de team.jsx AVEC la barre latérale.
// ============================================================
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import TeamChat from "../../../modules/dispoteam/components/TeamChat.jsx";
import { setDemo, sSet } from "../../../lib/storage.js";
import { NACHRICHTEN_KEY } from "../../../modules/dispoteam/logic.js";

setDemo(true);   // KEIN Netz

const ICH = { email: "bank.eins@example.test", name: "Bank Eins", drole: "einsatzleiter", id: "k-1" };
const ZWEI = { email: "bank.zwei@example.test", name: "Bank Zwei", drole: "teamleiter", id: "k-2" };
const profile = { eins: ICH, zwei: ZWEI };
const msgs0 = [{ id: "d1", from: ZWEI.email, fromId: ZWEI.id, fromName: ZWEI.name, to: [ICH.email], toIds: [ICH.id], text: "Morgen 7 Uhr an Tor 3.", ts: new Date(Date.now() - 30 * 60000).toISOString(), readBy: [ZWEI.id, ZWEI.email, ICH.id, ICH.email] }];

function Buehne() {
  const [liste, setListe] = useState(msgs0);
  return (
    <div className="app-bg"><div className="shell">
      {/* la barre latérale du Dispo : sans elle, .shell pose le .main dans sa colonne étroite (280 px)
          et les trois colonnes de Team n'ont pas leur largeur réelle — le volet droit se mesure alors à 0. */}
      <aside className="side no-print" style={{ width: 280 }}><nav className="side-nav" /></aside>
      <main className="main">
      <header className="mainbar no-print"><div className="mainbar-t">Team</div><div className="mainbar-tools no-print"><button type="button" className="mbt" aria-label="Abmelden">A</button></div></header>
      <div className="content">
        <section className="zentrale no-print"><nav className="zentrale-glieder"><button type="button" className="zentrale-glied an">Team</button></nav></section>
        <TeamChat account={{ email: ICH.email, id: ICH.id }} drole="einsatzleiter" dispoProfiles={profile} dispoMsgs={liste} onListe={setListe}
          toast={() => {}} go={() => true} data={{ stammdaten: { mitarbeiter: [] } }} antraege={[]} />
      </div>
    </main></div></div>);
}
const s = document.createElement("style");
s.textContent = css;
document.head.prepend(s);
await sSet(NACHRICHTEN_KEY, msgs0);
createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}><Buehne /></QueryClientProvider>);
