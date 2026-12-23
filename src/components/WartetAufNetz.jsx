// MA-TELEFON 23.12.2026 — une demande encore sur le téléphone dit « wartet auf Netz », pas « Eingereicht » (lib/storage.js, zeileWartet).
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { aufSchreiben, zeileWartet } from "../lib/storage.js";
export default function WartetAufNetz({ schluessel, id, liste = null, klasse = "st-chip offen", children = null }) {
  const wartet = zeileWartet(schluessel, id, liste), [, neu] = useState(wartet);
  // Au montage, on ne redessine que si la file a bougé entre le dessin et l'écoute.
  useEffect(() => { const h = () => neu(zeileWartet(schluessel, id, liste)); if (zeileWartet(schluessel, id, liste) !== wartet) h(); return aufSchreiben(h); }, [schluessel, id, liste]);   // eslint-disable-line react-hooks/exhaustive-deps -- `wartet` : l état du premier dessin suffit
  return wartet ? <span className={klasse} data-anker="wartet-auf-netz">⏳ {tt("wartet auf Netz")}</span> : children;
}
