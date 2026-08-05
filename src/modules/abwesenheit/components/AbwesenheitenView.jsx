// ============================================================
//  ABWESENHEITEN — L'ÜBERSICHT (n°103), habillée n°93.
//  « on doit avoir tout ces übersicht » : qui a Urlaub et quand, qui est
//  malade et sur quelle période, qui s'est déclaré indisponible. Trois
//  familles, périodes von–bis, statut (aktiv / kommend / vorbei), bandeau
//  « heute abwesend ». LECTURE SEULE — l'action sur la planification et la
//  paie passe par les mécanismes existants (Vorschlag, Zuweisung, Cockpit,
//  bascule « pendeln », règles n°64/n°104).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { dateLabel } from "../../../lib/dates.js";
import { abwesenheitsListe, heuteAbwesend } from "../logic.js";

// dateLabel attend un OBJET Date — nos périodes sont des chaînes ISO.
// (Bug vu en direct le 06.08 : colonnes von/bis vides dans l'Übersicht.)
const tagLabel = (iso) => {
  if (!iso) return "—";
  const d = new Date(String(iso).slice(0, 10) + "T12:00:00");
  return isNaN(d) ? "—" : dateLabel(d);
};

const ART_IC = { Urlaub: "🏖", Krank: "🤒", "Nicht verfügbar": "⛔" };

function StatusPille({ status }) {
  return <span className={"abw-pille " + status}>{tt(status)}</span>;
}

function Familie({ icon, titel, zeilen, mitQuelle, nurAktuelle }) {
  const sichtbar = nurAktuelle ? zeilen.filter((z) => z.status !== "vorbei") : zeilen;
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{icon}</span>
        <span className="sec-t">{titel} ({sichtbar.length})</span></div>
      <div className="sec-b">
        {!sichtbar.length && <div className="hint">{tt("Niemand — zurzeit keine Einträge.")}</div>}
        {!!sichtbar.length && <div className="table-scroll">
          <table className="tbl">
            <thead><tr><th>{tt("Mitarbeiter")}</th><th>{tt("von")}</th><th>{tt("bis")}</th>
              {mitQuelle ? <th className="abw-md">{tt("Quelle")}</th> : <th className="r">{tt("Tage")}</th>}
              <th className="c">{tt("Status")}</th></tr></thead>
            <tbody>{sichtbar.map((z, i) => (
              <tr key={z.antragId || z.name + z.von + i}>
                <td className="b">{z.name}</td>
                <td className="tnum">{tagLabel(z.von)}</td>
                <td className="tnum">{tagLabel(z.bis)}</td>
                {mitQuelle ? <td className="abw-quelle abw-md">{tt(z.quelle)}</td>
                  : <td className="r tnum">{z.tage}</td>}
                <td className="c"><StatusPille status={z.status} /></td>
              </tr>))}</tbody>
          </table>
        </div>}
      </div>
    </section>
  );
}

export default function AbwesenheitenView({ antraege, verf, data }) {
  const [nurAktuelle, setNurAktuelle] = useState(true);
  const liste = useMemo(() => abwesenheitsListe({
    antraege: antraege || [], verf: verf || {},
    mitarbeiter: (data && data.stammdaten && data.stammdaten.mitarbeiter) || [],
    heute: new Date().toISOString(),
  }), [antraege, verf, data]);
  const heute = useMemo(() => heuteAbwesend(liste), [liste]);

  return (
    <div className="kf-lt stk">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">📅</span>
          <span className="sec-t">{tt("ABWESENHEITEN — WER FEHLT WANN")}</span>
          <span className="grow" />
          <label className="abw-tgl no-print">
            <input type="checkbox" checked={nurAktuelle} onChange={(e) => setNurAktuelle(e.target.checked)} />
            {tt("nur aktuelle & kommende")}
          </label>
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Genehmigte Urlaube und Krankmeldungen sowie „kann nicht“-Tage der Mitarbeiter. Alles hier WIRKT bereits: Abwesende erscheinen nicht im Planungs-Vorschlag, werden bei der Zuweisung markiert, das Cockpit warnt — und der Lohn folgt den Regeln (Konditionen).")}</div>
          <div className="abw-heute">
            <b>{tt("Heute abwesend")} ({heute.length}):</b>
            {!heute.length && <span className="abw-alle-da">{tt("niemand — alle an Bord")} 💪</span>}
            {heute.map((h) => (
              <span key={h.name} className="abw-chip">{ART_IC[h.art] || "•"} {h.name}</span>))}
          </div>
        </div>
      </section>
      <Familie icon="🏖" titel={tt("URLAUB (GENEHMIGT)")} zeilen={liste.urlaub} mitQuelle nurAktuelle={nurAktuelle} />
      <Familie icon="🤒" titel={tt("KRANK (BESTÄTIGT)")} zeilen={liste.krank} mitQuelle nurAktuelle={nurAktuelle} />
      <Familie icon="⛔" titel={tt("NICHT VERFÜGBAR (SELBST GEMELDET)")} zeilen={liste.nichtVerfuegbar} nurAktuelle={nurAktuelle} />
    </div>
  );
}
