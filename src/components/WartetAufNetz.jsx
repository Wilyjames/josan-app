// MA-TELEFON 23.12.2026 — une demande encore sur le téléphone dit « wartet auf Netz », pas « Eingereicht » (lib/storage.js, zeileWartet).
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { aufSchreiben, zeileWartet } from "../lib/storage.js";
export default function WartetAufNetz({ schluessel, id, liste = null, klasse = "st-chip offen", children = null }) {
  const [, neu] = useState(false);
  useEffect(() => { const h = () => neu(zeileWartet(schluessel, id, liste)); h(); return aufSchreiben(h); }, [schluessel, id, liste]);
  return zeileWartet(schluessel, id, liste) ? <span className={klasse} data-anker="wartet-auf-netz">⏳ {tt("wartet auf Netz")}</span> : children;
}
