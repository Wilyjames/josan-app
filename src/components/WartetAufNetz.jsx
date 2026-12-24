// MA-TELEFON 23.12.2026 — une demande encore sur le téléphone dit « wartet auf Netz », pas « Eingereicht » (lib/storage.js, zeileWartet).
import { useEffect, useRef, useState } from "react";
import { tt } from "../i18n.js";
import { aufRejeu, aufSchreiben, zeileWartet } from "../lib/storage.js";
export default function WartetAufNetz({ schluessel, id, liste = null, klasse = "st-chip offen", children = null, wort = "wartet auf Netz" }) {
  const wartet = zeileWartet(schluessel, id, liste), [, neu] = useState(0), gezeigt = useRef(wartet);
  useEffect(() => { gezeigt.current = wartet; });
  // La file renvoyée au retour du réseau n'annonce que `aufRejeu` : sans lui, l'étiquette restait jusqu'à la relecture suivante (42 s mesurées par MA-RECETTE).
  // On compare avec ce qui est À L'ÉCRAN, pas avec l'état du montage : une écriture partie entre deux dessins laissait « wartet auf Netz » pour toujours.
  useEffect(() => { const h = () => { if (zeileWartet(schluessel, id, liste) !== gezeigt.current) neu((x) => x + 1); }; h(); const a = aufSchreiben(h), b = aufRejeu(h); return () => { a(); b(); }; }, [schluessel, id, liste]);
  return wartet ? <span className={klasse} data-anker="wartet-auf-netz">⏳ {tt(wort)}</span> : children;
}
