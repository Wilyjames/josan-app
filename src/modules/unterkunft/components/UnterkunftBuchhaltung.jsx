// ============================================================
//  HOTFIX-FLOTTE (11.11.2026, r28) — BUCHHALTUNG UNTERKUNFT et besoin de la
//  semaine. Lecture seule : aucun geste n'écrit, le calcul est buchhaltung.js.
//  `teil` : "bedarf" (besoin semaine + suivante) ou "buchhaltung" (récap,
//  prévision contre réel, export CSV).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js"; import MonatFeld from "../../../components/MonatFeld.jsx"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : pas de <select> natif · N4 (13.12, app-B BAS) : plus de type="month" natif (MonatFeld)
import { heuteIso } from "../../../lib/dates.js";
import { csvDownload } from "../../../lib/export/datev.js";
import { unterkunftNaechte, gruppieren, achsenWort, prognoseGegenIst, wochenBedarf, buchhaltungCsv, prognoseCsv, BUCHHALTUNG_ACHSEN, radiusSuchLink } from "../buchhaltung.js";

const euro = (x) => (x == null ? "—" : `${(+x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`);
const monatsEnde = (m) => { const [j, mo] = m.split("-").map(Number); return `${m}-${String(new Date(Date.UTC(j, mo, 0)).getUTCDate()).padStart(2, "0")}`; };

export function WochenBedarfTafel({ weeks = [], unterkuenfte = [], mitarbeiter = [], baustellenAdr = {}, regeln = null, kw = null }) {
  const wochen = useMemo(() => wochenBedarf({ kw: kw || heuteIso(), weeks, unterkuenfte, mitarbeiter, baustellenAdr, regeln }),
    [kw, weeks, unterkuenfte, mitarbeiter, baustellenAdr, regeln]);
  return (
    <div className="kf-card ukb-buchhaltung" data-anker="unterkunft.wochenbedarf">
      <h3>{tt("Bedarf dieser und nächster Woche")}</h3>
      {wochen.map((w) => (
        <div key={w.kw} data-kw={w.kw} style={{ marginBottom: 10 }}>
          <b>{w.label}</b> · {w.summe.personen} {tt("Personen")} · {w.summe.naechte} {tt("Nächte")} · {w.summe.betten} {tt("Betten")}
          {w.summe.offen > 0 && <> · <span className="warn">{w.summe.offen} {tt("offen")}</span></>}
          {w.baustellen.length === 0 ? <div className="hint">{tt("Kein Bedarf im Plan.")}</div> :
            <div className="table-scroll tbl-karten tk-dicht"><table className="tbl"><thead><tr><th>{tt("Baustelle")}</th><th>{tt("Personen")}</th><th>{tt("Nächte")}</th><th>{tt("Betten")}</th><th>{tt("gedeckt")}</th><th>{tt("offen")}</th><th>{tt("Status")}</th><th>{tt("Suche")}</th></tr></thead>
              <tbody>{w.baustellen.map((b) => (
                <tr key={b.baustelle} data-status={b.status}><td className="b" data-l={tt("Baustelle")}>{b.baustelle}</td><td data-l={tt("Personen")}>{b.personen}</td><td data-l={tt("Nächte")}>{b.naechte}</td><td data-l={tt("Betten")}>{b.betten}</td>
                  <td data-l={tt("gedeckt")}>{b.gedeckt}</td><td data-l={tt("offen")}>{b.offen + b.pruefen}</td><td data-l={tt("Status")}>{b.status === "gedeckt" ? tt("gedeckt") : tt("offen")}</td><td data-l={tt("Suche")}>{b.adresse && b.status !== "gedeckt" ? <a href={radiusSuchLink(b.adresse, 30)} target="_blank" rel="noreferrer" data-anker="unterkunft.wochenbedarf.umkreis">{tt("Umkreis 30 km")}</a> : "—"}</td></tr>))}</tbody></table></div>}
        </div>))}
    </div>
  );
}

export default function UnterkunftBuchhaltung({ unterkuenfte = [], vertraege = [], zahlungen = [], weeks = [], mitarbeiter = [],
  baustellenAdr = {}, regeln = null }) {
  const [monat, setMonat] = useState(heuteIso().slice(0, 7));
  const [achse, setAchse] = useState("woche");
  const von = `${monat}-01`, bis = monatsEnde(monat);
  const r = useMemo(() => unterkunftNaechte({ von, bis, unterkuenfte, vertraege, zahlungen }), [von, bis, unterkuenfte, vertraege, zahlungen]);
  const zeilen = useMemo(() => gruppieren(r.naechte, achse), [r, achse]);
  const prog = useMemo(() => prognoseGegenIst({ von, bis, naechte: r.naechte, weeks, unterkuenfte, mitarbeiter, baustellenAdr, regeln }),
    [von, bis, r, weeks, unterkuenfte, mitarbeiter, baustellenAdr, regeln]);
  const summe = zeilen.reduce((s, z) => s + z.kosten, 0);
  const leer = r.leerstand.reduce((s, z) => s + z.kosten, 0);
  const sollSumme = Object.values(r.soll).reduce((s, x) => s + x, 0);
  const istSumme = Object.values(r.ist).reduce((s, x) => s + x, 0);
  return (
    <div className="kf-card ukb-buchhaltung" data-anker="unterkunft.buchhaltung">
      <h3>{tt("Buchhaltung Unterkunft")}</h3>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        <label>{tt("Monat")} <MonatFeld className="inp" value={monat} onChange={(e) => e.target.value && setMonat(e.target.value)} data-anker="unterkunft.buchhaltung.monat" /></label>
        <label>{tt("Gruppiert nach")} <JosanWahl value={achse} aria-label={tt("Gruppiert nach")} onChange={(e) => setAchse(e.target.value)} data-anker="unterkunft.buchhaltung.achse">
          {Object.entries(BUCHHALTUNG_ACHSEN).map(([k, a]) => <option key={k} value={k}>{tt(a.titel)}</option>)}</JosanWahl></label>
        <button className="btn ghost sm" data-anker="unterkunft.buchhaltung.csv" onClick={() => csvDownload(buchhaltungCsv(zeilen, achse), `unterkunft-buchhaltung-${monat}-${achse}.csv`)}>⬇ CSV</button>
      </div>
      <div className="hint">{tt("Soll")} {euro(sollSumme)} · {tt("Ist bezahlt")} {euro(istSumme)} · {tt("auf Nächte verteilt")} {euro(summe)} · {tt("Häuser ohne eine einzige Nacht im Monat")} {euro(leer)}</div>
      <div className="table-scroll tbl-karten tk-dicht"><table className="tbl"><thead><tr><th>{tt(BUCHHALTUNG_ACHSEN[achse].titel)}</th><th>{tt("Nächte")}</th><th>{tt("Personen")}</th><th>{tt("Betten")}</th><th>{tt("Kosten")}</th><th>{tt("€ pro Nacht")}</th><th>{tt("€ pro Person")}</th></tr></thead>
        <tbody>{zeilen.length === 0 ? <tr><td colSpan={7}>{tt("Keine Nächte in diesem Monat.")}</td></tr> : zeilen.map((z) => (
          <tr key={z.schluessel}><td className="b" data-l={tt(BUCHHALTUNG_ACHSEN[achse].titel)}>{achsenWort(z.schluessel, achse)}</td><td data-l={tt("Nächte")}>{z.naechte}</td><td data-l={tt("Personen")}>{z.personen}</td><td data-l={tt("Betten")}>{z.betten}</td><td data-l={tt("Kosten")}>{euro(z.kosten)}</td><td data-l={tt("€ pro Nacht")}>{euro(z.kostenProNacht)}</td><td data-l={tt("€ pro Person")}>{euro(z.kostenProPerson)}</td></tr>))}</tbody></table></div>
      {r.leerstand.length > 0 && <div className="hint" data-anker="unterkunft.buchhaltung.leerstand">{tt("Ohne eine einzige Nacht im Monat")}: {r.leerstand.map((l) => `${l.haus} ${euro(l.kosten)}`).join(" · ")}</div>}
      <h4>{tt("Prognose (Wochenplan) gegen Ist")}</h4>
      <div className="hint">{tt("Preis pro Nacht")}: {euro(prog.preisProNacht)} ({tt(prog.preisQuelle)})
        {" "}<button className="btn ghost sm" data-anker="unterkunft.buchhaltung.prognose-csv" onClick={() => csvDownload(prognoseCsv(prog), `unterkunft-prognose-${monat}.csv`)}>⬇ CSV</button></div>
      <div className="table-scroll tbl-karten tk-dicht"><table className="tbl"><thead><tr><th>KW</th><th>{tt("Plan-Nächte")}</th><th>{tt("Prognose")}</th><th>{tt("Ist-Nächte")}</th><th>{tt("Ist")}</th><th>{tt("Abweichung")}</th></tr></thead>
        <tbody>{prog.wochen.map((w) => (
          <tr key={w.kw}><td className="b" data-l="KW">{w.label}</td><td data-l={tt("Plan-Nächte")}>{w.planNaechte}</td><td data-l={tt("Prognose")}>{euro(w.prognose)}</td><td data-l={tt("Ist-Nächte")}>{w.istNaechte}{w.stand !== "vorbei" && w.istNaechte > 0 ? ` ${tt("gebucht")}` : ""}</td><td data-l={tt("Ist")}>{euro(w.istKosten)}</td>
            <td data-l={tt("Abweichung")}>{w.stand === "kommt" ? tt("noch nicht begonnen") : w.stand === "laeuft" ? tt("läuft noch") : euro(w.abweichung)}{w.abweichungPz != null && ` (${w.abweichungPz.toLocaleString("de-DE")} %)`}</td></tr>))}</tbody></table></div>
    </div>
  );
}
