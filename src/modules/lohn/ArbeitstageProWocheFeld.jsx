// ============================================================
//  14.11.2026 · P1 P54 (b) — le champ « Arbeitstage/Woche » d'un Teilzeit (Stammdaten › Löhne, colonne Vertrag).
//  Sous lohn:urlaub_mindest_teilzeit (AUS) : rien n'est rendu, l'écran reste celui d'avant.
//  AN, Teilzeit : un nombre 1–7 ; vide = l'indication « kein Mindesturlaub geprüft ».
// ============================================================
import { tt } from "../../i18n.js";
import ZahlFeld from "../../components/ZahlFeld.jsx";
import { arbeitstageFeldSichtbar, arbeitstageProWoche, urlaubMindestHinweis } from "../../lib/vertrag.js";

export default function ArbeitstageProWocheFeld({ ma, disabled = false, onSetzen }) {
  if (!arbeitstageFeldSichtbar(ma)) return null;
  const h = urlaubMindestHinweis(ma);
  const titel = !h ? tt("Arbeitstage pro Woche (gesetzlicher Mindesturlaub: 4 × Tage)")
    : h.code === "fehlt" ? tt("Arbeitstage pro Woche fehlen — kein gesetzlicher Mindesturlaub geprüft")
    : `${tt("Urlaubsanspruch auf den gesetzlichen Mindesturlaub angehoben")}: ${h.vorher} → ${h.mindest}`;
  return (<span className="no-print" data-anker="lohn.vertrag.arbeitstage" title={titel}>
    <ZahlFeld className="inp cell stkl" nachkomma={0} min={1} max={7} disabled={disabled} placeholder={tt("Tage/Wo.")}
      value={arbeitstageProWoche(ma) ?? ""} onWert={(v) => onSetzen && onSetzen(v === "" || v == null ? null : Number(v))} />
    {h && h.code === "fehlt" && <span className="wchip orange">{tt("Tage/Woche fehlen")}</span>}
    {h && h.code === "angehoben" && <span className="wchip blue">{`${tt("Mindesturlaub")} ${h.mindest}`}</span>}
  </span>);
}
