// ============================================================
//  ZIEL → PLAN · zielPlan1224/dreiPlaene.worker.js (ZWILLING-SMART-4, T4, 24.12.2026) — LE CALCUL HORS DU FIL DE L'ÉCRAN.
//  Même forme que einsatzsteuerung/besterPlan/rechnen.worker.js : reçoit l'état déjà lu par la page, sa carte des clés et les noms des outils
//  des métiers qu'elle a posés ; rend, plan après plan, le résultat du même code que la page. Aucun réseau, aucune écriture, aucune clé de session.
// ============================================================
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../fuhrpark/logic.js";
import { sitzplaetze } from "../fahrgemeinschaft/sitze.js";
import { artikelStand, materialVerlauf } from "../material/logic.js";
import { suchLinks, suchFiche } from "../unterkunft/entscheidung.js";
import { v2WerkzeugeSetzen } from "../v2/anschluss/werkzeugTor.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { werDaSetzen } from "../../lib/verfuegbarkeit/wirksam1226.js";
import { dreiPlaeneSchritte } from "./dreiPlaene.js";

const WERKZEUGE = { fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, artikelStand, materialVerlauf, suchLinks, suchFiche };
self.onmessage = (e) => {
  const { stand, o, betraege, wege, karte, werDa, werkzeuge } = e.data || {};
  try {
    schalterLeserSetzen(() => karte || {}); werDaSetzen(werDa || null);
    v2WerkzeugeSetzen(Object.fromEntries(Object.entries(WERKZEUGE).filter(([n]) => (werkzeuge || []).includes(n))));
    const weg = wege ? new Map(wege) : null;
    for (const wert of dreiPlaeneSchritte(stand, { ...o, darfBetraege: () => betraege === true, anfahrt: weg ? (id) => weg.get(String(id)) || null : null })) self.postMessage({ wert });
  } catch (f) { self.postMessage({ fehler: String((f && f.message) || f).slice(0, 200) }); }
};
