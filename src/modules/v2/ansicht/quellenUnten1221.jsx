// ============================================================
//  C2-QUELLEN-UNTEN (21.12.2026, hotfix du Chef : « toutes ces infos doivent être en fin de page ») — css:v2_quellen_unten_1221.
//  Le bandeau des sources V2 (QuellenBand : « Echte Daten · nur lesen », « Noch kein Wochenplan geöffnet », « n von 15 Quellen
//  gelesen », les puces, « Neu lesen », « Zuständig ») quitte le haut des cartes et descend en FIN DE PAGE, replié.
//  Clé AN : à sa place, seulement une petite ligne « N Quellen nicht gelesen » (si N > 0) ; le bandeau complet, tel quel, dans un
//  <details> fermé « Quellen: X gelesen · N nicht gelesen », monté (portail React) dans un emplacement posé APRÈS la dernière
//  section `.v2e` du conteneur de page. Plusieurs bandeaux sur une page : un seul (le premier monté) descend, les autres ne
//  rendent que la petite ligne. Sans section V2 autour : le <details> reste à sa place, fermé.
//  Clé absente ou ≠ « an » : `quellenUnten(el)` rend `el` lui-même → à l'octet. Rien lu, rien calculé de plus, rien écrit.
// ============================================================
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import { seiteVon, letzteSektion, zaehlen, ORT_ATTR } from "./quellenUnten1221Schalter.js";

// Un emplacement par conteneur de page ; le premier bandeau monté le possède, les suivants attendent (ordre de montage).
const ORTE = new Map();   // seite → { host, warte: [id…], hoerer: Set<fn> }
let naechste = 1;
const melden = (e) => { for (const f of [...e.hoerer]) f(); };

function ortNehmen(seite, id) {
  let e = ORTE.get(seite);
  if (!e) {
    const host = document.createElement("div");
    host.className = "v2e"; host.setAttribute(ORT_ATTR, ""); host.setAttribute("data-anker", "v2.quellen.unten");
    e = { host, warte: [], hoerer: new Set() }; ORTE.set(seite, e);
  }
  e.warte.push(id);
  return e;
}
function ortLassen(seite, id) {
  const e = ORTE.get(seite);
  if (!e) return;
  e.warte = e.warte.filter((x) => x !== id);
  if (!e.warte.length) { e.host.remove(); ORTE.delete(seite); } else melden(e);
}
/** Place l'emplacement juste après la dernière section `.v2e` (sinon à la fin du conteneur). */
function setzen(seite, host) {
  const l = letzteSektion(seite);
  if (l) { if (l.nextSibling !== host) seite.insertBefore(host, l.nextSibling); }
  else if (seite.lastChild !== host) seite.appendChild(host);
}

export function QuellenUnten({ band }) {
  const anker = useRef(null);
  const [ort, setOrt] = useState(undefined);   // undefined : pas encore cherché ; { host, eigen, vorOrt }
  const [z, setZ] = useState({ gelesen: 0, nicht: 0 });
  useLayoutEffect(() => {
    const id = naechste++;
    const seite = seiteVon(anker.current);
    if (!seite) { setOrt({ host: anker.current, eigen: false, vorOrt: true }); return undefined; }
    const e = ortNehmen(seite, id);
    const neu = () => { setzen(seite, e.host); setOrt({ host: e.host, eigen: e.warte[0] === id, vorOrt: false }); };
    e.hoerer.add(neu); neu();
    const mo = typeof MutationObserver === "function" ? new MutationObserver(() => { if (e.warte[0] === id) setzen(seite, e.host); }) : null;
    if (mo) mo.observe(seite, { childList: true });   // React ajoute ou remonte une section : l'emplacement reste en bas
    return () => { if (mo) mo.disconnect(); e.hoerer.delete(neu); ortLassen(seite, id); };
  }, []);
  const wurzel = ort ? ort.host : null;
  useEffect(() => {
    if (!wurzel) return undefined;
    const neu = () => setZ((alt) => { const n = zaehlen(wurzel); return n.gelesen === alt.gelesen && n.nicht === alt.nicht && n.erlaubtNicht === alt.erlaubtNicht && String(n.pruefen || "") === String(alt.pruefen || "") ? alt : n; });
    neu();
    const mo = typeof MutationObserver === "function" ? new MutationObserver(neu) : null;
    if (mo) mo.observe(wurzel, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-gelesen"] });
    return () => { if (mo) mo.disconnect(); };
  }, [wurzel]);
  // 23.12. : la ligne dit quoi faire. Le bouton ouvre le pli en bas de page (les sources nommées, « Neu lesen »).
  const zeigen = () => {
    const d = wurzel && wurzel.querySelector("details[data-v2-quellen-falte]");
    if (!d) return;
    d.setAttribute("open", "");
    const ziel = d.querySelector("[data-v2-neu-lesen]") || d.querySelector("summary");
    if (d.scrollIntoView) d.scrollIntoView({ block: "center" });
    if (ziel) ziel.focus({ preventScroll: true });
  };
  const pruefen = z.pruefen || [];
  const zeile = z.nicht > 0 || pruefen.length ? (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
      {z.nicht > 0 ? <p className="v2e-leise" data-v2-quellen-nicht="">{z.nicht} {tt(z.nicht === 1 ? "Quelle nicht gelesen" : "Quellen nicht gelesen")}</p> : null}
      {pruefen.length ? <p className="v2e-leise" data-v2-quellen-pruefen="">{tt("Bitte prüfen")}: {pruefen.map(([q, w]) => `${tt(q)} (${tt(w)})`).join(", ")}</p> : null}
      <button type="button" className="v2e-knopf" data-v2-quellen-zeigen="" onClick={zeigen}>{tt("Quellen zeigen")}</button>
    </div>
  ) : null;
  const falte = (
    <details className="v2e-karte" data-v2-quellen-falte="">
      <summary style={{ cursor: "pointer", fontWeight: 600 }}>{tt("Quellen")}: {z.gelesen} {tt("gelesen")} · {z.nicht} {tt("nicht gelesen")}{pruefen.length ? ` · ${pruefen.length} ${tt("zu prüfen")}` : ""}{z.erlaubtNicht ? ` · ${z.erlaubtNicht} ${tt("nicht erlaubt")}` : ""}</summary>
      {band}
    </details>
  );
  return (
    <div ref={anker} data-v2-quellen-anker="" style={{ display: "contents" }}>
      {zeile}
      {!ort ? null : ort.vorOrt ? falte : ort.eigen ? createPortal(falte, ort.host) : null}
    </div>
  );
}
