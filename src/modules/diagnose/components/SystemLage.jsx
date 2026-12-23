// A3-PERSONAL (23.12.2026) — INFO-STANDARD : System-Health beginnt mit der Lage (Schlüssel personal:lage_zuerst_1223, AUS = nichts).
import { tt } from "../../../i18n.js";
import LageZuerst from "../../gemeinsam/LageZuerst.jsx";
import { hinZu } from "../../gemeinsam/hinZu.js";
import { personalLageAn } from "../../verwaltung/personalLage.js";
import { systemLage } from "../systemLage.js";

export default function SystemLage({ befunde }) {
  if (!personalLageAn()) return null;
  return <LageZuerst lage={systemLage(befunde)} anker="diagnose.lage" knopf={(f, erster) => (
    <button type="button" className={erster ? "bst-ok" : "btn-ghost sm"} data-anker="lage-tun" onClick={() => hinZu(`[data-pruefung="${f.id}"]`)}>{tt(f.tun.text)}</button>)} />;
}
