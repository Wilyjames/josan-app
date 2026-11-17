/* eslint-disable react-refresh/only-export-components -- 17.11.2026 : des constantes et fonctions pures sont exportées avec leur écran (pour les bancs et les écrans voisins) ; le rechargement complet de ce fichier en développement est accepté */ // ============================================================
//  HOTFIX-TEAM-CSS (11.11.2026) · scène du banc navigateur : la TÊTE de la colonne de gauche de Team —
//  la sortie RÉELLE du plein écran (VollbildLeiste, KommVollbild.jsx) devant le titre RÉEL d'une rubrique
//  (AufgabenPanel, KommRubriken.jsx), dans le cadre de KommTeam (#komm-maquette.teamapp › #app › #left),
//  feuilles RÉELLES (styles.js + les feuilles du module). Données ERFUNDEN, aucun réseau.
//  `?voll=aus` : on a quitté le plein écran — le geste lit « ⤢ Vollbild » (l'état de la capture de Proprietaire).
//  11.11 (hotfix « Team standard menu caché ») : plus de mémoire de session ; « aus » = un clic sur « Zurück » au montage.
//  Sans paramètre : plein écran — le geste lit « ⤡ Zurück ». La faute est la même dans les deux.
// ============================================================
import { createRoot } from "react-dom/client"; import { useLayoutEffect } from "react";
import { css } from "../../../styles.js";
import "../../../modules/dispoteam/komm/kommRahmen.css";
import { AufgabenPanel } from "../../../modules/dispoteam/komm/KommRubriken.jsx";
import VollbildLeiste from "../../../modules/dispoteam/komm/KommVollbild.jsx";

const jetzt = Date.now();
const AUS = new URLSearchParams(location.search).get("voll") === "aus";
function Zurueck() { useLayoutEffect(() => { if (AUS) { const k = document.querySelector('[data-anker="team.vollbild.zurueck"]'); if (k) k.click(); } }, []); return null; }

const T = (n, titel, x) => ({ id: "T-91" + n, titel, status: "zugewiesen", prioritaet: "normal", gesetztVon: "Bank", besitzerId: null, besitzerRolle: "einsatzleiter", ...x });
const todos = { laedt: false, todoSpeichern: async () => {}, alleTodos: [
  T(0, "Einsatzplan der kommenden Woche prüfen und freigeben"),
  T(1, "Begehung der Baustelle vorbereiten und Unterlagen zusammenstellen", { status: "offen" }) ] };

const s = document.createElement("style");
s.textContent = css;
document.head.prepend(s);
// Le cadre RÉEL de KommTeam : .teamapp › .shell › .app[data-view] › rail + #left + #chat (sans lui,
// la colonne n'a ni sa largeur ni ses marges, et les bords gauches ne veulent plus rien dire).
createRoot(document.getElementById("root")).render(
  <div id="komm-maquette" className="teamapp" style={{ height: "100vh" }}><div className="shell">
    <div id="app" className="app" data-view="list">
      <nav className="rail" id="rail" aria-label="Bereiche" />
      <aside className="left" id="left" aria-label="Chats"><VollbildLeiste /><Zurueck />
        <AufgabenPanel todos={todos} ich={{ kontoId: "k-ich", drole: "einsatzleiter", name: "Bank" }} jetzt={jetzt} darfModul go={() => {}} />
      </aside>
      <main className="chat" id="chat" aria-label="Gespräch" />
    </div>
  </div></div>);
