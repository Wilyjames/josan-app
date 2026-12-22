// V2 · §4.2 [T14] (clé concept:v2_parcours_1222) — l'effet de tous les jours choisis, sous les boutons des deux feuilles du Kasten. AUS : null.
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { parcoursAn } from "../../../lib/parcours1222.js";
import { auswahlWirkung } from "./wirkungAuswahl1222.js";

const std = (min) => `${min > 0 ? "+" : "−"}${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(Math.abs(min) / 60)} Std.`;

export default function WirkungAuswahl(props) {
  return parcoursAn() ? <Innen {...props} /> : null;
}

function Innen({ week, bogen, art, gesperrt }) {
  const sperre = [0, 1, 2, 3, 4, 5, 6, 7].filter((d) => gesperrt && gesperrt(d)).join("");
  const w = useMemo(() => auswahlWirkung(week, bogen, art, (d) => sperre.includes(String(d))), [week, bogen, art, sperre]);
  if (!w) return null;
  return (
    <div className="hint" role="status" data-anker="zwilling.vor-speichern-auswahl">
      <b>{tt("Vor dem Speichern")} · {w.tage.length} {tt(w.tage.length === 1 ? "Tag" : "Tage")}</b>
      <ul>
        <li>{tt("Stunden")}: {w.minuten ? std(w.minuten) : tt("unverändert")}{w.personen ? ` · ${w.personen} ${tt(w.personen === 1 ? "Person" : "Personen")}` : ""}</li>
        <li>{tt("Besetzung")}: {w.besetzung ? `${tt("es fehlen")} ${w.besetzung.vor} → ${w.besetzung.nach}` : tt("unverändert")}</li>
        <li>{tt("Arbeitszeit")}: {w.arbzg.length ? `⚠ ${w.arbzg.map((x) => `${x.name} (${tt(x.tagKurz)})`).join(", ")}` : tt("kein neuer Verstoß")}</li>
        {w.naechsteWoche ? <li>{tt("Montag der nächsten Woche: nicht gerechnet")}</li> : null}
      </ul>
      <small>{tt("Wer beim Speichern an einer Sperre scheitert, wird nicht eingeplant und danach genannt.")}</small>
    </div>
  );
}
