// t-mateam · TEAM POINT 3 (11.11) — le corps d'une bulle VOCALE dans le fil de Team : le lecteur du chat (SpracheBlase :
// ▶/⏸, forme d'onde, durée ; le son se charge au premier ▶, membres du fil seulement — le serveur juge) ; échu après 90 jours,
// « abgelaufen » sans appel ; retiré, « Gelöscht ». Rien (null) pour un message sans vocal : la bulle garde son texte.
import { SpracheBlase } from "../chat/components/ChatSprache.jsx";
import { spracheAbgelaufen } from "../chat/sprache/vertrag.js"; import { alsTextAn } from "../chat/sprache/alsText1226.js"; import SpracheText from "./SpracheText.jsx";

export default function SpracheInhalt({ m, tt = (s) => s, jetzt, onWily = null }) {   // jetzt : pour les bancs ; absent, spracheAbgelaufen prend l'heure
  if (!m || !m.sprache || !m.sprache.id) return null;
  if (m.zurueckgezogen) return tt("Gelöscht");
  const weg = spracheAbgelaufen(m.ts, jetzt), blase = <SpracheBlase sprache={m.sprache} tt={tt} abgelaufen={weg} />;
  return weg || !alsTextAn() ? blase : <>{blase}<SpracheText id={m.sprache.id} tt={tt} onWily={onWily ? (text) => onWily({ ...m, text }) : null} /></>;
}
