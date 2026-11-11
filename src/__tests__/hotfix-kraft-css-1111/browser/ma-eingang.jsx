/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  HOTFIX-KRAFT-CSS (11.11.2026) · scène du banc navigateur : le panneau
//  « Neu von Mitarbeitern » du Leitstand Kraftstoff (KraftstoffMaEingang),
//  dans la coque du bureau (.app-bg › .shell › .main › .content › .zentrale),
//  feuilles RÉELLES (styles.js), mode démo (aucun réseau).
//  DONNÉES ERFUNDEN : noms fictifs neutres (Muster / Beispiel / Vorlage),
//  plaques fictives, aucune personne réelle — ni ici ni dans les captures.
//  La première ligne porte le titre LONG de la capture (nom sur 2 lignes,
//  pastille qui tombait dessous) ; les autres portent un titre court.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import KraftstoffMaEingang from "../../../modules/kraftstoff/components/KraftstoffMaEingang.jsx";

setDemo(true);   // KEIN Netz

// 5 lignes = « 2 Anfragen · 3 Belege (5) » de la capture, sur trois jours.
const EINTRAEGE = [
  { id: "mb:1", titel: "Muster Beispielsen Vorlagenberg · DA-AB 7010", datum: "2026-11-09T07:12:00.000Z",
    baustelle: "Baustelle Nord", meta: ["84,20 €", "Tankbeleg eingereicht"], marke: { text: "Beleg zu prüfen", ton: "blue" } },
  { id: "ma:2", titel: "Muster Zwei · DA-CD 2041", datum: "2026-11-10T06:30:00.000Z",
    baustelle: "Baustelle Süd", meta: ["60,00 €", "120 km", "Anfrage"], marke: { text: "Anfrage offen", ton: "amber" } },
  { id: "mb:3", titel: "Muster Drei · DA-EF 3052", datum: "2026-11-10T09:05:00.000Z",
    baustelle: "Baustelle Süd", meta: ["47,90 €", "Tankbeleg eingereicht"], marke: { text: "Beleg zu prüfen", ton: "blue" } },
  { id: "mb:4", titel: "Muster Vier · DA-GH 4063", datum: "2026-11-11T05:48:00.000Z",
    baustelle: "Baustelle Nord", meta: ["112,45 €", "Tankbeleg eingereicht"], marke: { text: "Beleg zu prüfen", ton: "blue" } },
  { id: "ma:5", titel: "Muster Fünf · DA-IJ 5074", datum: "2026-11-11T08:20:00.000Z",
    baustelle: "Baustelle West", meta: ["75,00 €", "90 km", "Anfrage"], marke: { text: "Anfrage offen", ton: "amber" } },
];

function Buehne() {
  return (
    <div className="app-bg"><div className="shell">
      <aside className="side no-print" style={{ width: 280 }}><nav className="side-nav" /></aside>
      <main className="main">
        <header className="mainbar no-print"><div className="mainbar-t">Kraftstoff</div></header>
        <div className="content">
          <section className="zentrale no-print"><nav className="zentrale-glieder"><button type="button" className="zentrale-glied an">Leitstand</button></nav></section>
          <KraftstoffMaEingang eintraege={EINTRAEGE} titel="Neu von Mitarbeitern: 2 Anfragen · 3 Belege"
            leer="Keine neue Kraftstoff-Anfrage und kein neuer Beleg von Mitarbeitern." />
        </div>
      </main>
    </div></div>);
}
const s = document.createElement("style");
s.textContent = css;
document.head.prepend(s);
createRoot(document.getElementById("root")).render(<Buehne />);
