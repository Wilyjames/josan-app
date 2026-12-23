// MA-TELEFON 23.12.2026 — une demande encore sur le téléphone dit « wartet auf Netz », pas « Eingereicht » (lib/storage.js, zeileWartet).
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { aufRejeu, aufSchreiben, zeileWartet } from "../lib/storage.js";
export default function WartetAufNetz({ schluessel, id, liste = null, klasse = "st-chip offen", children = null }) {
  const wartet = zeileWartet(schluessel, id, liste), [, neu] = useState(wartet);
  // La file renvoyée au retour du réseau n'annonce que `aufRejeu` : sans lui, l'étiquette restait jusqu'à la relecture suivante (42 s mesurées par MA-RECETTE).
  // Au montage, on ne redessine que si la file a bougé entre le dessin et l'écoute.
  useEffect(() => { const h = () => neu(zeileWartet(schluessel, id, liste)); if (zeileWartet(schluessel, id, liste) !== wartet) h(); const a = aufSchreiben(h), b = aufRejeu(h); return () => { a(); b(); }; }, [schluessel, id, liste]);   // eslint-disable-line react-hooks/exhaustive-deps -- `wartet` : l état du premier dessin suffit
  return wartet ? <span className={klasse} data-anker="wartet-auf-netz">⏳ {tt("wartet auf Netz")}</span> : children;
}
