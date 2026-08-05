// ============================================================
//  ABWESENHEITEN — L'ÜBERSICHT (n°103).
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

const STATUS_META = {
  aktiv:   { label: "aktiv",   farbe: "#A2332F", bg: "#F7E9E7" },
  kommend: { label: "kommend", farbe: "#B06A22", bg: "#F8EFE3" },
  vorbei:  { label: "vorbei",  farbe: "#72767E", bg: "#F1ECE2" },
};

function StatusPille({ status }) {
  const m = STATUS_META[status] || STATUS_META.vorbei;
  return <span style={{ background: m.bg, color: m.farbe, fontWeight: 800, fontSize: 11,
    padding: "3px 9px", borderRadius: 999 }}>{tt(m.label)}</span>;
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
              {mitQuelle ? <th>{tt("Quelle")}</th> : <th className="r">{tt("Tage")}</th>}
              <th className="c">{tt("Status")}</th></tr></thead>
            <tbody>{sichtbar.map((z, i) => (
              <tr key={z.antragId || z.name + z.von + i}>
                <td className="b">{z.name}</td>
                <td>{dateLabel(z.von)}</td>
                <td>{dateLabel(z.bis)}</td>
                {mitQuelle ? <td style={{ fontSize: 12 }}>{tt(z.quelle)}</td>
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
          <label className="chk no-print" style={{ padding: "0 14px", color: "#fff", fontSize: 12 }}>
            <input type="checkbox" checked={nurAktuelle} onChange={(e) => setNurAktuelle(e.target.checked)} />
            {tt("nur aktuelle & kommende")}
          </label>
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Genehmigte Urlaube und Krankmeldungen sowie „kann nicht“-Tage der Mitarbeiter. Alles hier WIRKT bereits: Abwesende erscheinen nicht im Planungs-Vorschlag, werden bei der Zuweisung markiert, das Cockpit warnt — und der Lohn folgt den Regeln (Konditionen).")}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10, alignItems: "center" }}>
            <b style={{ fontSize: 13 }}>{tt("Heute abwesend")} ({heute.length}):</b>
            {!heute.length && <span className="hint" style={{ margin: 0, padding: "4px 10px" }}>{tt("niemand — alle an Bord")} 💪</span>}
            {heute.map((h) => (
              <span key={h.name} className="wchip" style={{ background: "#F7E9E7", color: "#A2332F", fontWeight: 800 }}>
                {h.art === "Urlaub" ? "🏖" : h.art === "Krank" ? "🤒" : "⛔"} {h.name}
              </span>))}
          </div>
        </div>
      </section>
      <Familie icon="🏖" titel={tt("URLAUB (GENEHMIGT)")} zeilen={liste.urlaub} mitQuelle nurAktuelle={nurAktuelle} />
      <Familie icon="🤒" titel={tt("KRANK (BESTÄTIGT)")} zeilen={liste.krank} mitQuelle nurAktuelle={nurAktuelle} />
      <Familie icon="⛔" titel={tt("NICHT VERFÜGBAR (SELBST GEMELDET)")} zeilen={liste.nichtVerfuegbar} nurAktuelle={nurAktuelle} />
    </div>
  );
}
