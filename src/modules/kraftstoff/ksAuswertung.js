// ============================================================
//  n°1058-b · ui:entete_alle_1123 (avec n°1055 AN) — LE PASSAGE ENTRE LE LEITSTAND ET L'AUSWERTUNG.
//  La barre `ks-ansicht` (Leitstand | Auswertung, App.jsx) quitte l'écran : « Auswertung » devient une
//  pastille de la bande, et les quatre Bereiche du Leitstand restent des pastilles sous l'Auswertung.
//  KraftstoffFuelView (App.jsx) POSE ici où mène la pastille (`oeffnen`) et l'onglet choisi depuis
//  l'Auswertung (`start`) : DANS UN EFFET (useLayoutEffect, avant la peinture), jamais pendant le rendu,
//  et l'état revient à `null` au démontage (note M3, qz66 : aucune annonce fantôme). Le Leitstand S'ABONNE
//  (useKsAuswertung) : il se rerend quand l'état change. Sous AUS rien n'est posé (`null`) : le Leitstand
//  d'aujourd'hui, octet pour octet. Aucune donnée, aucune écriture.
// ============================================================
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { aktivZeigen } from "../gemeinsam/ModulBereiche.jsx";
import { KF_BEREICHE_AUSWERTUNG } from "./kfBereiche.js";

let ziel = null;
const hoerer = new Set();
/** `{ start, oeffnen }` sous AN ; `null` sous AUS et après démontage. */
export function ksAuswertungSetzen(z) { const neu = z || null; if (neu === ziel) return; ziel = neu; hoerer.forEach((f) => f()); }
export function ksAuswertung() { return ziel; }
const abo = (f) => { hoerer.add(f); return () => hoerer.delete(f); };
const lies = () => ziel;
/** Lu par le Leitstand (abonné). MA-TELEFON 24.12 : et, au téléphone, l'onglet qui vient de s'ouvrir est ramené dans le cadre de sa rangée. */
export function useKsAuswertung() {
  const letzter = useRef(null);
  useEffect(() => {
    const leiste = document.querySelector(".kf-reiter"), offen = leiste && leiste.querySelector("[role=tab].on");
    if (offen === letzter.current) return;
    letzter.current = offen; if (offen) aktivZeigen(leiste, "[role=tab].on");
  });
  return useSyncExternalStore(abo, lies, lies);
}
/** Posé par KraftstoffFuelView : sous `aktiv` seulement, dans un effet, remis à `null` au démontage. */
export function useKsAuswertungPosen(aktiv, start, setStart, setSeg) {
  useLayoutEffect(() => {
    if (!aktiv) return undefined;
    ksAuswertungSetzen({ start, oeffnen: () => { setStart(undefined); setSeg("v1"); } });
    return () => ksAuswertungSetzen(null);
  }, [aktiv, start, setStart, setSeg]);
}
/** Ce que le Leitstand AJOUTE à son annonce : rien sans état ; sinon la pastille Auswertung. */
export function ksAuswertungBand(z, setSeg) {
  if (!z || typeof z.oeffnen !== "function") return {};
  return { bereiche: KF_BEREICHE_AUSWERTUNG, onWahl: (x) => (x === "v1" ? z.oeffnen() : setSeg(x)) };
}
