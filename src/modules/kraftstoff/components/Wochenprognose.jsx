// ============================================================
//  HOTFIX-FLOTTE K-PROGNOSE (11.11.2026) — LA WOCHENPROGNOSE.
//  ① la semaine SUIVANTE (anticiper) : km, litres, € par Mitarbeiter et par
//    Baustelle, destination = Treffpunkt résolu (marque de la source) ;
//  ② les semaines PASSÉES : Soll (+ tolérance) / Ist en trois lignes (laut
//    Plan · punktuell · nicht zugeordnet), écart en € et en % ;
//  ③ la Begründung par semaine : au-delà de la tolérance la semaine reste
//    « offen » tant que le Tank-Manager ne l'a pas expliquée.
//  Lecture : `useWochenPrognose`, `useWochenBuch` ; écriture : le magasin du
//  module (porte de droit kraftstoff). Rien n'est bloqué ailleurs.
// ============================================================
import { useWechsel } from "../kopfWoche1225.js"; import { useMemo, useState } from "react"; import { kfWort } from "../kfWort.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js";
import { useQueryClient } from "@tanstack/react-query";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { dateLabel, revDate, heuteIso } from "../../../lib/dates.js";
import { kraftstoffRepository } from "../repository.js";
import { auditFix1208An } from "../../fuhrpark/auditFix1208.js";   // AUDIT 08.12 (C6, clé fuhrpark:audit_fix_1208)
import { useWochenPrognose, useWochenBuch, WOCHEN_BUCH_QK } from "../hooks.js";
import { wochenTage, VERBRAUCH_SCHWELLE_STANDARD } from "../verbrauchSchaetzung.js";
import {
  wochenSollIst, wochenRahmen, SOLL_IST_STATUS, AUSGABE_TYP, AUSGABE_TYP_WORT, ORT_QUELLE, begruendungFehler,
} from "../wochenPrognose.js";

const zahl = (x, n = 1) => (x == null ? "—" : String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ","));
const pz = (x) => (x == null ? "—" : `${x > 0 ? "+" : ""}${zahl(x)} %`);
const wocheLabel = (w) => { const t = wochenTage(w); return t.length ? `${w.tag} · ${dateLabel(revDate(t[0]))}` : String(w && w.tag); };

const STATUS_WORT = {
  [SOLL_IST_STATUS.IM_RAHMEN]: "im Rahmen", [SOLL_IST_STATUS.OFFEN]: "offen — Begründung fehlt",
  [SOLL_IST_STATUS.ERKLAERT]: "erklärt", [SOLL_IST_STATUS.OHNE_PROGNOSE]: "keine Fahrt im Plan", [SOLL_IST_STATUS.NICHT_BERECHNET]: "Prognose nicht berechnet — kein Vergleich möglich",
};
const ORT_WORT = { [ORT_QUELLE.TREFFPUNKT]: "Treffpunkt", [ORT_QUELLE.BASIS]: "Baustellenadresse", [ORT_QUELLE.GESCHAETZT]: "geschätzt" };

function Summe({ s }) {
  if (!s || !s.anzahl) return <span className="kfv-leer">{tt(leerSatz("keine Fahrt im Plan", QUELLE.kraftstoff))}</span>;
  // A4 23.12 : aucun trajet chiffré — « 0,00 € · 0 km · 0 l » se lisait comme une prévision de zéro
  if (s.offen >= s.anzahl) return <span className="kfv-offen">{`${tt("nicht berechnet")} · ${s.anzahl} ${tt(s.anzahl === 1 ? "Fahrt" : "Fahrten")}`}</span>;
  return (
    <span className="kfv-schaetz">
      <b className="tnum">{euro(s.eur)}</b>
      <span className="kfv-klein tnum">{`${zahl(s.km)} km · ${zahl(s.liter)} l · ${s.anzahl} ${tt(s.anzahl === 1 ? "Fahrt" : "Fahrten")}`}</span>
      {s.geschaetzt > 0 && <span className="kfv-offen">{`${s.geschaetzt} × ${tt("geschätzt")}`}</span>}
      {s.offen > 0 && <span className="kfv-offen">{`${s.offen} × ${tt("nicht berechnet")}`}</span>}
    </span>
  );
}

function PrognoseTabelle({ prognose }) {
  return (
    <div className="kfv-rahmen" data-anker="kraftstoff.prognose-tabelle">
      <div className="kfv-schwelle"><b>{tt("Prognose gesamt")}</b>: <Summe s={prognose.summe} /></div>
      <table className="kfv-tab">
        <thead><tr><th scope="col">{tt("Baustelle")}</th><th scope="col">{tt("Ziel")}</th><th scope="col">{tt("Prognose")}</th></tr></thead>
        <tbody>
          {prognose.jeBaustelle.map((b) => (
            <tr key={b.schluessel} data-anker="kraftstoff.prognose-baustelle">
              <th scope="row">{b.baustelle}</th>
              <td>{b.ziel && b.ziel.adresse ? b.ziel.adresse : "—"}
                <span className={"kfv-quelle" + (b.ziel && b.ziel.quelle !== ORT_QUELLE.TREFFPUNKT ? " kfv-flotte" : "")}>
                  {tt(ORT_WORT[b.ziel && b.ziel.quelle] || "geschätzt")}</span></td>
              <td><Summe s={b} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <table className="kfv-tab">
        <thead><tr><th scope="col">{tt("Mitarbeiter")}</th><th scope="col">{tt("Prognose")}</th></tr></thead>
        <tbody>
          {prognose.jeMa.map((m) => (
            <tr key={m.schluessel} data-anker="kraftstoff.prognose-ma"><th scope="row">{m.name}</th><td><Summe s={m} /></td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BegruendungFeld({ si, buch, drole, schreibRechte, wer, werId, toast }) {
  const qc = useQueryClient();
  const alt = (buch && buch.begruendungen && buch.begruendungen[si.weekTag]) || null;
  const [text, setText] = useState(alt ? alt.text : "");
  const [laeuft, setLaeuft] = useState(false);
  const fehler = begruendungFehler({ weekTag: si.weekTag, text });
  const speichern = async () => {
    setLaeuft(true);
    try {
      await kraftstoffRepository.wochenBegruendungSpeichern({ weekTag: si.weekTag, text, akteur: wer, akteurId: werId, rolle: drole, schreibRechte });
      await qc.invalidateQueries({ queryKey: WOCHEN_BUCH_QK });
      if (toast) toast(kfWort(tt("Begründung gespeichert")));
    } catch (e) { if (toast) toast(tt(e.message || "Fehler"), auditFix1208An() ? "err" : undefined); } finally { setLaeuft(false); }   // C6 (clé) : un refus se lit comme un refus
  };
  return (
    <div className="kfv-schwelle" data-anker="kraftstoff.prognose-begruendung">
      {alt && <div className="kfv-klein">{`${tt("Zuletzt")}: ${alt.von || "—"} · ${alt.am ? dateLabel(new Date(alt.am)) : ""}`}</div>}
      <textarea className="inp" rows={3} value={text} aria-label={tt("Begründung der Woche")}
        placeholder={tt("Warum weicht die Woche ab? (z. B. Umleitung, zusätzliche Fahrt, Preis)")}
        onChange={(e) => setText(e.target.value)} />
      <button type="button" className="btn sm" disabled={!!fehler || laeuft} title={laeuft ? tt("Wird gespeichert …") : fehler ? tt(fehler) : ""} onClick={speichern}>{tt("Begründung speichern")}</button>
      {fehler && text && <span className="kfv-offen">{tt(fehler)}</span>}
    </div>
  );
}

function KlasseWahl({ a, drole, schreibRechte, wer, werId, toast }) {
  const qc = useQueryClient();
  const setzen = async (typ) => {
    try {
      await kraftstoffRepository.ausgabeKlassieren({ anfrageId: a.id, typ, akteur: wer, akteurId: werId, rolle: drole, schreibRechte });
      await qc.invalidateQueries({ queryKey: WOCHEN_BUCH_QK });
      if (toast && auditFix1208An()) toast(kfWort(tt("Zugeordnet")));   // C6 (clé) : le geste se confirme
    } catch (e) { if (toast) toast(tt(e.message || "Fehler"), auditFix1208An() ? "err" : undefined); }
  };
  return (
    <JosanWahl className="inp sm" value="" aria-label={tt("Zuordnen")} onChange={(e) => e.target.value && setzen(e.target.value)}>
      <option value="">{tt("Zuordnen …")}</option>
      <option value={AUSGABE_TYP.PLAN}>{tt(AUSGABE_TYP_WORT.plan)}</option>
      <option value={AUSGABE_TYP.PUNKTUELL}>{tt(AUSGABE_TYP_WORT.punktuell)}</option>
    </JosanWahl>
  );
}

/** Une semaine passée : Soll/Ist, statut, Begründung, dépenses à classer. */
export function SollIstWoche({ week, weeks, mitarbeiter, preisEurL, anfragen, buch, toleranzProzent, ...rechte }) {
  const { prognose, laedt } = useWochenPrognose({ week, mitarbeiter, preisEurL });
  const si = useMemo(() => (prognose ? wochenSollIst({ prognose, weeks, anfragen: anfragen || [],
    klassen: (buch && buch.klassen) || {}, toleranzProzent,
    begruendung: buch && buch.begruendungen ? buch.begruendungen[week.tag] : null }) : null),
  [prognose, weeks, anfragen, buch, toleranzProzent, week]);
  if (laedt || !si) return <div className="kfv-leer">{tt("Wird geladen …")}</div>;
  const zeile = (wort, betrag, extra) => (
    <tr><th scope="row">{tt(wort)}</th><td className="tnum">{betrag == null ? tt("nicht berechnet") : euro(betrag)}</td><td>{extra}</td></tr>);
  return (
    <div className="kfv-rahmen" data-anker="kraftstoff.prognose-sollist" data-status={si.status}>
      <table className="kfv-tab">
        <tbody>
          {zeile("Prognose (Soll)", si.nichtBerechnet ? null : si.soll, si.nichtBerechnet ? `${si.sollOffen} ${tt(si.sollOffen === 1 ? "Fahrt" : "Fahrten")} ${tt("ohne Entfernung oder Preis")}` : `${tt("Toleranz")} ${zahl(si.toleranzProzent)} % → ${euro(si.grenze)}${si.sollGeschaetzt ? ` · ${si.sollGeschaetzt} × ${tt("geschätzt")}` : ""}`)}
          {zeile(AUSGABE_TYP_WORT.plan, si.ist.plan, si.nichtBerechnet ? "—" : <b>{`${euro(si.abweichungEur)} · ${pz(si.abweichungPz)}`}</b>)}
          {zeile(AUSGABE_TYP_WORT.punktuell, si.ist.punktuell, `${si.posten.punktuell.length} ${tt(si.posten.punktuell.length === 1 ? "Anfrage" : "Anfragen")}`)}
          {zeile(AUSGABE_TYP_WORT.nicht_zugeordnet, si.ist.nicht_zugeordnet, `${si.posten.nicht_zugeordnet.length} ${tt(si.posten.nicht_zugeordnet.length === 1 ? "Anfrage" : "Anfragen")}`)}
        </tbody>
      </table>
      <div className="kfv-schwelle"><b>{tt("Status")}</b>: {tt(STATUS_WORT[si.status])}</div>
      {si.posten.nicht_zugeordnet.length > 0 && (
        <ul className="kf-liste" data-anker="kraftstoff.prognose-nicht-zugeordnet">
          {si.posten.nicht_zugeordnet.map((a) => (
            <li key={a.id}>{`${a.name || a.maId || "—"} · ${euro(a.betragFreigegeben != null ? a.betragFreigegeben : a.betragVorschlag)}`}
              {a.besonderheitGrund ? ` · ${a.besonderheitGrund}` : ""} <KlasseWahl a={a} {...rechte} /></li>
          ))}
        </ul>
      )}
      {(si.ueberToleranz || si.begruendung) && <BegruendungFeld key={si.weekTag} si={si} buch={buch} {...rechte} />}
    </div>
  );
}

export default function Wochenprognose({ kopf = null, lt, weeks = [], mitarbeiter = [], preisEurL = null, drole = null,
  schreibRechte = null, wer = null, werId = null, toast = null, heute = null }) {
  const rahmen = useMemo(() => wochenRahmen(weeks, heute || heuteIso()), [weeks, heute]);
  const buchQ = useWochenBuch();
  const { prognose, laedt, regeln, fehler } = useWochenPrognose({ week: rahmen.naechste, mitarbeiter, preisEurL });
  const [vergangen, setVergangen] = useState(kopf ? kopf.tag : null); useWechsel(kopf ? kopf.tag : null, (t) => setVergangen(t));
  const vw = rahmen.vergangene.find((w) => w.tag === vergangen) || rahmen.vergangene[0] || null;
  const toleranzProzent = regeln ? regeln.schwelleProzent : VERBRAUCH_SCHWELLE_STANDARD;
  const rechte = { drole, schreibRechte, wer, werId, toast };
  return (
    <section className="sec kfv" data-anker="kraftstoff.wochenprognose">
      <div className="sec-h"><span className="sec-t">{tt("Wochenprognose — Plan, Soll/Ist, Begründung")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Die Prognose zählt nur die Fahrten des Wochenplans (Schichten mit Auto, hin und zurück, zum Treffpunkt der Baustelle). Punktuelle Fahrten (Material holen, Werkstatt, Sonstiges) stehen getrennt und ohne Prognose.")}</div>
        <h4>{tt("Nächste Woche")}{rahmen.naechste ? ` · ${wocheLabel(rahmen.naechste)}` : ""}</h4>
        {!rahmen.naechste && <div className="kfv-leer">{tt("Die nächste Woche ist noch nicht geplant.")}</div>}
        {rahmen.naechste && laedt && !fehler && <div className="kfv-leer">{tt("Wird geladen …")}</div>}
        {rahmen.naechste && fehler && <div className="kfv-leer">{tt("Die Prognose konnte nicht gelesen werden.")}</div>}
        {prognose && <PrognoseTabelle prognose={prognose} />}
        <h4>{tt("Soll/Ist vergangener Wochen")}</h4>
        {!rahmen.vergangene.length && <div className="kfv-leer">{tt(leerSatz("Keine vergangene Woche im Plan.", QUELLE.kraftstoff))}</div>}
        {vw && (
          <>
            <JosanWahl className="inp kfv-woche" value={vw.tag} aria-label={tt("Woche")} onChange={(e) => setVergangen(e.target.value)}>
              {rahmen.vergangene.map((w) => <option key={w.tag} value={w.tag}>{wocheLabel(w)}</option>)}
            </JosanWahl>
            {buchQ.isSuccess && <SollIstWoche key={vw.tag} week={vw} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL}
              anfragen={lt ? lt.anfragen : []} buch={buchQ.data} toleranzProzent={toleranzProzent} {...rechte} />}
          </>
        )}
      </div>
    </section>
  );
}
