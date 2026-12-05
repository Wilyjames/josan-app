// ============================================================
//  M40-BV1 (04.12) · SCÈNE DE LA PORTE VISUELLE du lot B1 (plan-dispo) — les écrans que le lot touche, sous la VRAIE
//  feuille de l'app et la carte des clés de PROD (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203,
//  ui:zentrale_kopf = an) plus les clés du lot (einsatzsteuerung:avis_eine_pro_woche_1204, planung:fond_lesen_ohne_cas_1204).
//  DONNÉES INVENTÉES, aucun réseau, rien n'est écrit.
//  ?s=unbest | glocke   ?dark=1 : html[data-theme=dark]   ?vor=1 : l'état d'AVANT (deux cloches pour la même semaine).
// ============================================================
import { createRoot } from "react-dom/client";
import { createElement } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { queryClient } from "../../../data/queryClient.js";
import { emptyBlock } from "../../../lib/woche.js";
import { zuweisungAvise } from "../../../modules/einsatzsteuerung/planStille.js";
import UnbestaetigtBoard from "../../../modules/bestaetigung/components/UnbestaetigtBoard.jsx";
import NotificationCenter from "../../../modules/notifications/components/NotificationCenter.jsx";

const q = new URLSearchParams(location.search);
const VOR = q.get("vor") === "1";
const KARTE = { "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an",
  ...(VOR ? {} : { "einsatzsteuerung:avis_eine_pro_woche_1204": "an", "planung:fond_lesen_ohne_cas_1204": "an" }),
  ...(q.get("gl2") === "1" ? { "glocke:panel_v2": "an" } : {}) };   // ?gl2=1 : le panneau neuf de la cloche (clé de M6, hors carte de prod) — pour comparaison seulement
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
setDemo(true); schalterLeserSetzen(() => KARTE); _readFromFuerBank(KARTE);
try { localStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css + "\nhtml,body{margin:0;font-family:var(--jf)}"; document.head.appendChild(st);

const TAG = "07.12-13.12.26";
const NAMEN = ["Max Beispiel (erfunden)", "Erika Muster (erfunden)", "Jan Probe (erfunden)"];
function woche() {
  const b = emptyBlock();
  for (const d of [0, 1, 3]) { b.titles[d] = "Bf Musterstadt km 12–14 (erfunden)"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Bahnbau Muster AG (erfunden)" }; }
  for (const [i, name] of NAMEN.entries()) {
    const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    for (const d of [0, 1, 3]) if (!(i === 2 && d === 0)) row.perDay[d] = { funktion: i === 0 ? "150 SA" : "100 SI", gemeldet: name, abgerechnet: "", auto: "" };
    b.pers.push(row);
  }
  return { tag: TAG, monday: new Date(2026, 11, 7).toISOString(), blocks: [b] };
}

const s = q.get("s") || "unbest";
let inhalt = null;
// la coque de l'app (comme index.html et App.jsx ; la barre latérale est vide ici) : les feuilles de refonte (basis.js) se posent sous `.shell`
const coque = (kind) => <div className="app-bg"><div className="shell"><aside className="side no-print" /><main className="main"><div className="content">{kind}</div></main></div></div>;
if (s === "unbest") {
  const w = woche();
  queryClient.setQueryData(["bestaetigung", TAG], { conf: {}, conf2: {} });
  queryClient.setQueryData(["unbestaetigt", TAG], { rueck: [], faelle: [], erinnerungen: {} });
  const waState = Object.fromEntries(NAMEN.map((n) => [`${TAG}_${n.toLowerCase()}`, new Date(2026, 11, 4, 16, 0).toISOString()]));
  inhalt = coque(createElement(QueryClientProvider, { client: queryClient },
    createElement(UnbestaetigtBoard, { week: w, drole: "einsatzleiter", waState, conf: {}, setConf() {}, msgs: [], setMsgs() {}, toast() {},
      data: { stammdaten: { mitarbeiter: NAMEN.map((name, i) => ({ id: "ma-b1-" + i, name, tel: "+49 170 000000" + i })) }, weeks: [w] } })));
}
if (s === "glocke") {
  // L'homme M7 (inventé) : 1er envoi mardi + jeudi, puis lundi ajouté et renvoi. AVANT : les deux cloches restent ;
  // APRÈS (clé AN) : l'ancienne est retirée par alteAviseZurueckziehen — l'écran montre ce qui reste.
  const e = (tag) => ({ maId: "M7", baustelle: "Bf Musterstadt (erfunden)", weekTag: TAG, block: 0, tag, pi: 0, name: NAMEN[0] });
  const alt = zuweisungAvise([e(1), e(3)])[0]; const neu = zuweisungAvise([e(0), e(1), e(3)])[0];
  const t = (h) => new Date(Date.now() - h * 36e5).toISOString();
  const liste = [{ ...neu, created_at: t(1) }, ...(VOR ? [{ ...alt, created_at: t(20) }] : []),
    { id: "i-b1", typ: "info", prioritaet: "info", titel: "Wochenplan", text: "Plan KW 50 veröffentlicht.", created_at: t(22), gelesen_am: t(21) }];
  // le panneau comme le monte NotificationBell : `.nbell-panel` sous l'ancre de la cloche, en haut à droite du contenu
  inhalt = coque(<div style={{ position: "relative", marginLeft: "auto", width: 0, height: 0 }}><div className="nbell-panel" data-anker="b1-glocke" {...(q.get("gl2") === "1" ? { "data-gl2": "" } : {})}>
    <NotificationCenter list={liste} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onClose={() => {}} /></div></div>);
}
createRoot(document.getElementById("root")).render(inhalt);
window.__bereit = true;
