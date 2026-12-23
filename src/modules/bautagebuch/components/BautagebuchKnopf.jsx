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
import { aufAenderung, wacheStarten } from "../repository.js";
import { knopfStand } from "../knopfStand.js";
import BautagebuchEintrag from "./BautagebuchEintrag.jsx";

export default function BautagebuchKnopf({ schicht, me, nurLesen = false, toast = null, an = null, klasse = "mc-btn" }) {
  const [offen, setOffen] = useState(false);
  const ein = an == null ? schalterAn(BAUTAGEBUCH_SCHALTER) : !!an;
  const sichtbar = !!(ein && !nurLesen && schicht && schicht.binSakra);
  // L'état se LIT au rendu (deux petits magasins locaux) ; un changement des magasins fait seulement
  // re-rendre. Aucun setState dans le corps de l'effet.
  const [, setRunde] = useState(0);
  const stand = sichtbar ? knopfStand(schicht) : "";
  useEffect(() => {
    if (!sichtbar) return undefined;
    wacheStarten();
    return aufAenderung(() => setRunde((n) => n + 1));
  }, [sichtbar]);
  if (!sichtbar) return null;
  return (<>
    <button type="button" className={klasse} onClick={() => setOffen(true)} data-stand={stand || undefined}
      title={stand === "wartet" ? tt(OHNE_NETZ_TEXT) : undefined}>
      📓 {tt("Bautagebuch")}{stand === "abgelehnt" && <b role="status"> · ⚠ {tt("Vom Server abgelehnt")}</b>}{stand === "wartet" && <span role="status"> ⏳</span>}
    </button>
    {stand ? <p className="mx-hint2" data-anker="bautagebuch.wartet">{tt(stand === "wartet" ? OHNE_NETZ_TEXT : "Das Büro hat deinen Eintrag nicht bekommen. Öffne ihn, dort steht der Grund, und sende ihn neu.")}</p> : null}
    {offen && <BautagebuchEintrag schicht={schicht} me={me} toast={toast} onClose={() => setOffen(false)} />}
  </>);
}
