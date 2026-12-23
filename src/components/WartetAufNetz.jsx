// MA-TELEFON 23.12.2026 — une demande encore sur le téléphone dit « wartet auf Netz », pas « Eingereicht » (lib/storage.js, zeileWartet).
import { useSyncExternalStore } from "react";
import { tt } from "../i18n.js";
import { aufSchreiben, zeileWartet } from "../lib/storage.js";
export default function WartetAufNetz({ schluessel, id, children = null }) {
  const wartet = useSyncExternalStore(aufSchreiben, () => zeileWartet(schluessel, id), () => false);
  return wartet ? <span className="st-chip offen" data-anker="wartet-auf-netz">⏳ {tt("wartet auf Netz")}</span> : children;
}
