// ============================================================
//  Z1 · V394 (13.12.2026) — « VERLAUF: 2 VON 4 WOCHEN » au-dessus d'un rejeu du réseau (clé zwilling:verlauf_ehrlich_1213).
//  AUS (absente, ≠ « an », carte illisible) : null — l'écran d'hier, à l'octet. Verlauf non lu : null (l'écran dit déjà
//  « nicht gelesen »). AN : la couverture réelle de la fenêtre ; sous NETZ_MINDEST_WOCHEN semaines, l'avertissement en clair.
//  Monté par NetzRegelTest.jsx et NetzSteuerung.jsx (une ligne chacun). Aucune lecture, aucune écriture.
// ============================================================
import { tt } from "../../../i18n.js";
import { verlaufEhrlichAn } from "../../../lib/zwilling/verlaufEhrlich.js";
import { rejeuAbdeckung } from "../rejeuReglage.js";

export default function VerlaufAbdeckung({ verlauf }) {
  if (!verlaufEhrlichAn()) return null;
  const a = rejeuAbdeckung(verlauf);
  if (!a) return null;
  return (
    <div data-verlauf-abdeckung={a.kein ? "kein" : a.zuWenig ? "zu_wenig" : "genug"} style={{ display: "grid", gap: "var(--sp-1, .25rem)" }}>
      <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }}><b>{tt(a.text)}</b></p>
      {a.warnung ? <p className="tb-hinweis" role="note" style={{ color: "var(--st-warn)" }}>{tt(a.warnung)}</p> : null}
    </div>
  );
}

/** La phrase « Simuliert: vier Wochen nachgespielt … » — sous la clé, quand le Verlauf couvre moins, la couverture réelle. */
export function nachgespieltSatz(verlauf, gestern) {
  if (!verlaufEhrlichAn()) return gestern;
  const a = rejeuAbdeckung(verlauf);
  if (!a) return gestern;
  if (a.kein) return `${gestern} ${a.warnung}`;
  return a.nachgespielt ? gestern.replace(/vier Wochen nachgespielt/, a.nachgespielt) : gestern;
}
