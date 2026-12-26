// ============================================================
//  TeamFahrzeuge — BA-05 TERRAIN (12.11.2026, geste 3). Le Teamleiter lit
//  quel véhicule son équipe tient, le TÜV de ce véhicule et le permis de
//  chacun (validité + dernière Kontrolle). LECTURE SEULE. L'équipe est donnée
//  par l'appelant (`team`) ; le montage (vue, droit de lecture) est à A.
// ============================================================
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { tt } from "../../../i18n.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js";
import { dateLabel } from "../../../lib/dates.js";
import { teamFahrzeugLage, teamFahrzeugZaehler } from "../teamFahrzeuge.js";
import { fzteamLeerKlartextAn, fzteamLeerMotiv, FZTEAM_HILFE, FZTEAM_LEER } from "../../../lib/fzteamLeerKlartext.js";   // hotfix 19.11 (ui:fzteam_leer_klartext_1119, AUS = mot pour mot)

const tuevWort = (r) => !r.fahrzeug ? "—" : !r.tuev ? tt("TÜV unbekannt")
  : r.tuev.stufe === "abgelaufen" ? tt("TÜV abgelaufen") : `${tt("TÜV bis")} ${dateLabel(r.tuevBis)}`;

export default function TeamFahrzeuge({ fp, team = [], now = new Date(), grund = null, woche = null }) {
  const klar = fzteamLeerKlartextAn();
  const zeilen = teamFahrzeugLage({ fahrzeuge: fp?.fahrzeuge || [], protokolle: fp?.protokolle || [], fuehrerscheine: fp?.fuehrerscheine || {}, team, now });
  const z = teamFahrzeugZaehler(zeilen);
  return (
    <section className="sec" data-anker="team-fahrzeuge">
      <div className="sec-h"><span className="sec-t">{tt("FAHRZEUGE MEINES TEAMS")} ({zeilen.length})</span>
        {z.rot > 0 && <span className="kf-chip rot" data-anker="team-fahrzeuge-rot">{z.rot} {tt("dringend")}</span>}
        {z.orange > 0 && <span className="kf-chip orange">{z.orange} {tt("bald fällig")}</span>}</div>
      <div className="sec-b">{klar && <div className="hint" data-anker="team-fahrzeuge-hilfe">{tt(FZTEAM_HILFE)}</div>}
        {!zeilen.length ? (klar ? <div className="hint" data-anker="team-fahrzeuge-leer" data-motiv={fzteamLeerMotiv({ grund, woche })}>{tt(FZTEAM_LEER[fzteamLeerMotiv({ grund, woche })])}</div> : <div className="hint">{tt(leerSatz("Kein Mitarbeiter im Team.", QUELLE.fuhrpark))}</div>)
        : <div className={"table-scroll" + karten(zeilen.length)}><table className="tbl">
          <thead><tr><th>{tt("Mitarbeiter")}</th><th>{tt("Fahrzeug")}</th><th>{tt("TÜV")}</th><th>{tt("Führerschein")}</th><th>{tt("Kontrolle")}</th></tr></thead>
          <tbody>{zeilen.map((r) => (<tr key={r.maId || r.name} data-id={r.maId || ""} data-farbe={r.farbe}>
            <td className="b" data-l={tt("Mitarbeiter")}>{r.name}</td>
            <td data-l={tt("Fahrzeug")}>{r.fahrzeug ? r.fahrzeug.kennzeichen + (r.fahrzeug.name ? " · " + r.fahrzeug.name : "") : tt(leerSatz("kein Firmenwagen", QUELLE.fuhrpark))}</td>
            <td data-l={tt("TÜV")}>{r.tuev ? <span className={"kf-chip " + r.tuev.farbe}>{tuevWort(r)}</span> : tuevWort(r)}</td>
            <td data-l={tt("Führerschein")}><span className={"kf-chip " + r.fuehrerschein.farbe}>{tt(r.fuehrerschein.label)}</span></td>
            <td className="fns" data-l={tt("Kontrolle")}>{r.kontrolle ? `${r.kontrolle.am ? dateLabel(r.kontrolle.am) : "—"}${r.kontrolle.wer ? " · " + r.kontrolle.wer : ""}` : tt("noch nicht kontrolliert")}</td>
          </tr>))}</tbody></table></div>}</div>
    </section>);
}
