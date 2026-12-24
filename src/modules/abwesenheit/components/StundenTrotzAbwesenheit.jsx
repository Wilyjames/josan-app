// MA-TELEFON 24.12.2026 — « ABWESEND UND TROTZDEM STUNDEN », À LEUR PLACE. Le Prüfassistent du Lohn ouvre les Abwesenheiten sur le mois et la personne ; ici, une ligne par jour
//  où les deux existent : l'absence d'un côté, la Schicht comptée de l'autre. Rien n'est décidé ici : la personne corrige l'absence ou la Schicht là où c'est déjà possible.
import { useEffect, useRef } from "react";
import { tt } from "../../../i18n.js";
import { berlinDatum } from "../../../lib/dates.js";
import { namensSchluessel } from "../../../lib/format.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";

/** L'absence lue ce jour-là pour cette personne : son nom dans la grille du mois (« Abwesend » quand le profil ne lit pas le motif), sinon vide. */
export const artAmTag = (zeilen, name, tag) => { const z = (zeilen || []).find((x) => namensSchluessel(x.name) === namensSchluessel(name)); return (z && z.zellen && z.zellen[tag]) || ""; };
const std = (n) => `${Number(n).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${tt("Std.")}`;

export default function StundenTrotzAbwesenheit({ faelle, zeilen }) {
  const ort = useRef(null), viele = new Set(faelle.map((f) => f.name)).size > 1;
  useEffect(() => { const t = setTimeout(() => { if (ort.current) ort.current.scrollIntoView({ block: "start" }); }, 60); return () => clearTimeout(t); }, []);
  return <section className="sec" ref={ort} data-anker="abw.stunden-trotz-abwesenheit">
    <div className="sec-h"><span className="sec-n">{secIkone("⚠")}</span><span className="sec-t">{tt("Abwesend und trotzdem Stunden")}{viele || !faelle[0].name ? "" : `: ${faelle[0].name}`}</span></div>
    <div className="sec-b"><ul>{faelle.map((f, i) => <li key={`${f.name}|${f.tag}|${i}`}><b>{viele ? `${f.name}, ` : ""}{berlinDatum(f.tag)}</b>: {[tt(artAmTag(zeilen, f.name, f.tag) || "Abwesend"), f.von && f.bis ? `${tt("Schicht")} ${f.von}–${f.bis}` : tt("Schicht"), std(f.stunden), f.baustelle].filter(Boolean).join(" · ")}</li>)}</ul>
      <div className="hint">{tt("Abwesenheit oder Schicht berichtigen.")}</div></div>
  </section>;
}
