// ============================================================
//  T48 · le bouton « Bautagebuch » du héros de Heute, pour le Sakra de la Schicht seulement.
//  AUS (read_from["doku:bautagebuch"] absent) : rien n'est rendu — Heute reste celui d'aujourd'hui.
//  Sous viewAs (nurLesen) : absent, comme les autres gestes de Heute (fix-heute ①).
//
//  M3 · LOT L2 (30.11.2026, C13) — LE REFUS SE DIT SUR LE BOUTON, LE BROUILLON PART SANS ROUVRIR LA FEUILLE.
//  Le repository promet : « un refus du serveur au rejeu n'est jamais avalé : l'entrée passe
//  "abgelehnt" sur l'appareil, avec le motif du serveur, et l'écran le dit ». L'écran ne le disait
//  qu'à la feuille ROUVERTE : le rejeu tourne en arrière-plan (`online`), et rien sur Heute ne
//  montrait qu'une journée avait été refusée — ni qu'une autre attendait encore sur l'appareil.
//  Et le rejeu n'était armé (`wacheStarten`) qu'à l'ouverture de la feuille : après un redémarrage
//  de l'app, un brouillon hors ligne restait sur le téléphone tant que le Sakra ne la rouvrait pas.
//  Le bouton arme maintenant le rejeu en montant, et porte l'état de CE jour : « Vom Server
//  abgelehnt » (le motif est dans la feuille) ou ⏳ (en attente de réseau). Pas de cloche : le refus
//  vit sur l'appareil du Sakra lui-même, c'est là qu'il doit se voir. Mots déjà au catalogue.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { BAUTAGEBUCH_SCHALTER, OHNE_NETZ_TEXT } from "../logic.js";
import { abgelehnt, ausstehend, aufAenderung, ortSchluessel, wacheStarten } from "../repository.js";
import BautagebuchEintrag from "./BautagebuchEintrag.jsx";

/** L'état de l'appareil pour CE jour de cette Schicht : « abgelehnt », « wartet » ou "". */
export function knopfStand(schicht) {
  if (!schicht || typeof schicht !== "object") return "";
  const k = ortSchluessel({ weekTag: schicht.weekTag, block: schicht.block, tag: schicht.tag });
  if (abgelehnt().some((x) => x && x.schluessel === k)) return "abgelehnt";
  if (ausstehend().some((x) => ortSchluessel(x) === k)) return "wartet";
  return "";
}

export default function BautagebuchKnopf({ schicht, me, nurLesen = false, toast = null, an = null }) {
  const [offen, setOffen] = useState(false);
  const ein = an == null ? schalterAn(BAUTAGEBUCH_SCHALTER) : !!an;
  const sichtbar = !!(ein && !nurLesen && schicht && schicht.binSakra);
  const [stand, setStand] = useState(() => (sichtbar ? knopfStand(schicht) : ""));
  useEffect(() => {
    if (!sichtbar) return undefined;
    wacheStarten();
    setStand(knopfStand(schicht));
    return aufAenderung(() => setStand(knopfStand(schicht)));
  }, [sichtbar, schicht]);
  if (!sichtbar) return null;
  return (<>
    <button type="button" className="mc-btn" onClick={() => setOffen(true)} data-stand={stand || undefined}
      title={stand === "wartet" ? tt(OHNE_NETZ_TEXT) : undefined}>
      📓 {tt("Bautagebuch")}{stand === "abgelehnt" && <b role="status"> · ⚠ {tt("Vom Server abgelehnt")}</b>}{stand === "wartet" && <span role="status"> ⏳</span>}
    </button>
    {offen && <BautagebuchEintrag schicht={schicht} me={me} toast={toast} onClose={() => setOffen(false)} />}
  </>);
}
