// NUIT 30.11 · L3 vague 2 (C11) — la puce « überfällig » d'une Klärung LN, sous ln:klaerung_frist_1130 (AUS : rien).
// La règle est celle du serveur (klaerungFrist.js ↔ migration 20261130121000).
import { tt } from "../../../i18n.js";
import { klaerungFristAn, klaerungFristVon, klaerungUeberfaellig } from "../klaerungFrist.js";

const de = (iso) => (iso ? iso.split("-").reverse().join(".") : "");

export default function KlaerungFristChip({ k, heute }) {
  if (!klaerungFristAn() || !k || !["offen", "beantwortet"].includes(k.status)) return null;
  const f = klaerungFristVon(k);
  if (!f) return null;
  const ueber = heute ? klaerungUeberfaellig(k, heute) : klaerungUeberfaellig(k);
  return ueber
    ? <span className="wchip red" data-anker="ln-klaerung-ueberfaellig">⏰ {tt("überfällig")} · {tt("Frist")} {de(f)}</span>
    : <span className="wchip" data-anker="ln-klaerung-frist">{tt("Frist")} {de(f)}</span>;
}
