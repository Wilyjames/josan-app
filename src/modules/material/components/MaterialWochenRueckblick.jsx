// ============================================================
//  MATERIAL · RÉCAPITULATIF DE LA SEMAINE (HOTFIX-FLOTTE, complément 2,
//  point 4). Lecture seule : sorti, rendu, manquant, loué et son coût, par
//  Baustelle ; la semaine suivante, le besoin que le plan annonce.
//  Les montants suivent mieteGeldSicht (même règle que la Buchhaltung Miete).
//  Aucune classe CSS neuve : seulement des classes existantes.
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { materialWochenRueckblick, wochenMontag, tagPlus } from "../wochenRueckblick.js";
import { mieteHeute } from "../miete.js";

const de = (iso) => (iso ? iso.slice(8, 10) + "." + iso.slice(5, 7) + "." + iso.slice(0, 4) : "");
const zahlDe = (n) => String(Math.round((Number(n) || 0) * 100) / 100).replace(".", ",");

export default function MaterialWochenRueckblick({ mat, weeks = [], geld = false, jetzt = null }) {
  const heute = mieteHeute(jetzt || new Date());
  const [montag, setMontag] = useState(() => wochenMontag(heute));
  const laedt = !mat || mat.laedt;
  const r = useMemo(() => (laedt ? null : materialWochenRueckblick({
    bewegungen: mat.bewegungen, miete: mat.miete, inventar: mat.inventar, weeks, montag, heute, geld,
  })), [laedt, mat, weeks, montag, heute, geld]);
  if (!r) return <div className="empty" role="status" data-anker="material-wochen-rueckblick">{tt("Wird geladen …")}</div>;
  const betrag = (n) => (geld && n != null ? euro(n) : "—");
  return (
    <section className="sec" data-anker="material-wochen-rueckblick">
      <div className="sec-h"><span className="sec-n">{secIkone("🗓")}</span>
        <span className="sec-t">{tt("Wochenrückblick Material")}</span>
        <span className="sec-act fns">{tt("KW ab")} {de(r.von)} – {de(r.bis)}</span></div>
      <div className="sec-b">
        <div className="mat-miete-knoepfe no-print">
          <button type="button" className="btn-ghost sm" onClick={() => setMontag(tagPlus(montag, -7))}>‹ {tt("Vorwoche")}</button>
          <button type="button" className="btn-ghost sm" onClick={() => setMontag(wochenMontag(heute))}>{tt("Diese Woche")}</button>
          <button type="button" className="btn-ghost sm" onClick={() => setMontag(tagPlus(montag, 7))}>{tt("Nächste Woche")} ›</button>
        </div>
        {!r.zeilen.length ? <div className="hint" role="status">{tt(leerSatz("In dieser Woche wurde kein Material bewegt und nichts gemietet.", QUELLE.material))}</div> :
          <div className="tbl-wrap"><table className="tbl tbl-karten mat-miete-tabelle" data-anker="material-wochen-rueckblick-tabelle">
            <thead><tr><th>{tt("Baustelle")}</th><th className="num">{tt("Ausgegeben")}</th><th className="num">{tt("Zurück")}</th>
              <th className="num">{tt("Fehlt")}</th><th className="num">{tt("Gemietet")}</th><th className="num">{tt("Mietkosten")}</th></tr></thead>
            <tbody>
              {r.zeilen.map((z) => (
                <tr key={z.baustelle} data-baustelle={z.baustelle}>
                  <td>{z.baustelle}{z.offenArtikel.length > 0 && <div className="hint">{tt("Nicht zurück")}: {z.offenArtikel.map((a) => `${a.titel} (${zahlDe(a.menge)})`).join(" · ")}</div>}</td>
                  <td className="num tnum">{zahlDe(z.ausgegeben)}</td>
                  <td className="num tnum">{zahlDe(z.zurueck)}</td>
                  <td className={z.fehlend > 0 ? "tnum amber" : "num tnum"}>{zahlDe(z.fehlend)}</td>
                  <td className="num tnum">{zahlDe(z.miete)}</td>
                  <td className="num tnum">{betrag(z.mietKosten)}</td>
                </tr>))}
              <tr><td><b>{tt("Summe")}</b></td><td className="num tnum">{zahlDe(r.summe.ausgegeben)}</td><td className="num tnum">{zahlDe(r.summe.zurueck)}</td>
                <td className="num tnum">{zahlDe(r.summe.fehlend)}</td><td className="num tnum">{zahlDe(r.summe.miete)}</td><td className="num tnum">{betrag(r.summe.mietKosten)}</td></tr>
            </tbody></table></div>}
        <div className="hint" data-anker="material-wochen-rueckblick-naechste">
          <b>{tt("Nächste Woche")} ({de(r.naechsteWoche.von)} – {de(r.naechsteWoche.bis)})</b>:{" "}
          {!r.naechsteWoche.geplant ? tt(leerSatz("Der Wochenplan sieht noch kein Material vor.", QUELLE.material))
            : r.naechsteWoche.zeilen.map((z) => `${z.baustelle}: ${z.positionen.map((p) => [p.menge, p.einheit, p.name].filter(Boolean).join(" ")).join(", ")}`).join(" · ")}
        </div>
      </div>
    </section>);
}
