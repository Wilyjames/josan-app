// V2 · §5.4 (clé concept:v2_identitaet_1222) — ce que la clé montre dans le Kasten et dans la facette. AUS : jamais monté.
import { useMemo } from "react";
import { useAppStand } from "../../v2/anschluss/QuellenBand.jsx";
import { zuSchirm } from "../../suche/ziel.js";
import { chipText } from "../einsatzProjekt.js";
import { herkunftVon, nichtZugeordnet } from "../identitaet1222.js";

/** « Kopie von … » : l'origine de la Schicht copiée. */
export function HerkunftKopie({ D, tt = (x) => x }) {
  const stand = useAppStand();
  const weeks = stand && Array.isArray(stand.weeks) ? stand.weeks : null;
  const h = useMemo(() => herkunftVon(D, weeks), [D, weeks]);
  if (!h) return null;
  const text = h.art === "gefunden" ? [h.datum, h.baustelle].filter(Boolean).join(" · ")
    : h.art === "nicht_gelesen" ? tt("Original nicht gelesen") : tt("Original nicht in den gelesenen Wochen");
  return <span className="wchip" data-anker="kasten-herkunft" data-art={h.art}>⧉ {tt("Kopie von")}: {text}</span>;
}

/** Projekt ou Los ambigu : les candidats (la liste lue sous les droits de la personne), la pièce manquante, qui tranche. */
export function ProjektUnklar({ r, projekte, tt = (x) => x }) {
  const oeffnen = (k) => zuSchirm("projekte", "projekt:" + k.projektId, { extra: { oeffnen: "nachtraege", losId: k.losId } });
  return (
    <details data-anker="kasten-projekt-chip" data-art="mehrdeutig">
      <summary className="wchip red" style={{ textTransform: "none", letterSpacing: "normal" }}>⚠ {tt("Projekt nicht eindeutig — nicht zugeordnet")}</summary>
      <div className="fns">{tt("Möglich")}: {r.kandidaten.map((k) => (
        <button type="button" className="linkbtn" key={`${k.projektId}|${k.losId}`} title={tt("Projekt öffnen")} onClick={() => oeffnen(k)}>
          {chipText({ art: "mehrdeutig", kandidaten: [k] }, projekte, () => "").replace(/^⚠ : /, "")}
        </button>))}</div>
      <div className="fns">{tt("Es fehlt")}: {tt("eine Projekt-Nr., die nur zu einem Projekt oder Los gehört")}</div>
      <div className="fns">{tt("Klärt")}: {tt("Projektmanager")}</div>
      <div className="fns">{tt("Bis dahin zählen die Stunden dieser Schicht zu keinem Projekt.")}</div>
    </details>
  );
}

/** La ligne sous la facette : ce qui n'est à aucun projet, tant que personne n'a tranché. */
export function NichtZugeordnet({ week, projekte, tt = (x) => x }) {
  const n = useMemo(() => nichtZugeordnet(week, projekte), [week, projekte]);
  if (!n || !n.schichten) return null;
  const std = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(n.stunden);
  return <span className="wchip red" data-anker="woche-nicht-zugeordnet">{tt("nicht zugeordnet")}: {n.schichten} {tt(n.schichten === 1 ? "Schicht" : "Schichten")} · {std} {tt("Std.")}{n.ohneZeit ? ` · ${n.ohneZeit} ${tt("ohne Uhrzeit")}` : ""}</span>;
}
