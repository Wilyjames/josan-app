// ============================================================
//  24.12.2026 · PFÄNDUNGEN, LA SAISIE (clé AUS `lohn:pfaendung_1224`). Seule la Lohnbuchhaltung voit cette section.
//  L'app ne calcule pas la part saisissable : elle prend le montant donné par le Steuerberater. Règle : ../pfaendungRegel.js,
//  porte : ../pfaendung.js. Un geste par carte : ändern (à partir d'un mois ouvert), Betrag eines Monats, beenden.
// ============================================================
import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { clean, euroTausend as euro } from "../../../lib/format.js";
import { heuteIso, monthLabel } from "../../../lib/dates.js";
import { queryClient } from "../../../data/queryClient.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import MonatFeld from "../../../components/MonatFeld.jsx";
import ZahlFeld from "../../../components/ZahlFeld.jsx";
import { ZAHL_UNLESBAR, zahlUnlesbar } from "./zahlLesbar.js";
import { darfPfaendung, pfaendungAn, pfaendungRepository, PFAENDUNG_QK } from "../pfaendung.js";
import { eingabeFehler, restVor, vorgesehen } from "../pfaendungRegel.js";
import "./pfaendung.css";

const r2 = (x) => Math.round((Number(String(x ?? "").replace(",", ".")) || 0) * 100) / 100, monatFuer = (m) => { const h = heuteIso().slice(0, 7); return m && m > h ? m : h; };   // was der Betrag mit der nächsten Auszahlung macht
const LEER = { maId: "", glaeubiger: "", aktenzeichen: "", betrag: "", restschuld: "", von: "", bis: "" };
const Feld = ({ wort, kind, breit = false }) => <label className={breit ? "breit" : ""}><span>{tt(wort)}</span>{kind}</label>;

function Formular({ start, sd, drole = null, alt = 0, knopf, ab = null, onAb = null, onFertig, onZu, toast }) {
  const [w, setW] = useState(start), [lesbar, setLesbar] = useState({}), [busy, setBusy] = useState(false);
  const setzen = (k) => (e) => setW((x) => ({ ...x, [k]: e.target.value }));
  const zahl = (k, wort) => <Feld wort={wort} kind={<ZahlFeld className="inp" punktIstDezimal value={w[k]} aria-label={tt(wort)} onGueltig={(g) => setLesbar((x) => ({ ...x, [k]: g }))} onChange={setzen(k)} />} />;
  const text = (k, wort) => <Feld wort={wort} kind={<input className="inp" value={w[k]} aria-label={tt(wort)} onChange={setzen(k)} />} />;
  const fehler = zahlUnlesbar(lesbar) ? ZAHL_UNLESBAR : eingabeFehler(w);
  const speichern = async () => {
    setBusy(true);
    try { await onFertig(w); } catch (e) { toast && toast(tt((e && e.message) || "Nicht gespeichert"), "err"); }
    setBusy(false);
  };
  return (
    <div className="pfd-form" data-testid="pfaendung-formular">
      {onAb ? <Feld wort="Gilt ab" kind={<MonatFeld className="inp" value={ab} aria-label={tt("Gilt ab")} onChange={(e) => onAb(e.target.value)} />} />
        : <Feld wort="Mitarbeiter" kind={<JosanWahl className="inp" value={w.maId} aria-label={tt("Mitarbeiter")} onChange={setzen("maId")}>
          <option value="">{tt("— Mitarbeiter —")}</option>
          {((sd && sd.mitarbeiter) || []).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </JosanWahl>} />}
      {text("glaeubiger", "Gläubiger")}{text("aktenzeichen", "Aktenzeichen")}
      {zahl("betrag", "Betrag je Monat (€)")}{zahl("restschuld", "Geschuldet insgesamt (€)")}
      {!onAb && <Feld wort="Beginn" kind={<MonatFeld className="inp" value={w.von} aria-label={tt("Beginn")} onChange={setzen("von")} />} />}
      <Feld wort="Letzter Monat (leer = offen)" kind={<MonatFeld className="inp" value={w.bis} aria-label={tt("Letzter Monat (leer = offen)")} onChange={setzen("bis")} />} />
      {!fehler && w.maId && r2(w.betrag) !== r2(alt) && <div className="breit"><FolgenLohnTor geste="auszahlung" drole={drole} daten={{ maId: w.maId, betrag: r2(w.betrag) - r2(alt), monat: monatFuer(onAb ? ab : w.von) }} /></div>}
      <div className="pfd-akt">
        <button className="btn-ghost" onClick={onZu}>{tt("Abbrechen")}</button>
        <button className="btn-prim fp-einst-btn" disabled={busy || !!fehler} title={fehler ? tt(fehler) : ""} data-testid="pfaendung-speichern" onClick={speichern}>{tt(knopf)}</button>
        {fehler && <span className="hint">{tt(fehler)}</span>}
      </div>
    </div>
  );
}

function Karte({ p, sd, monat, drole, bearbeiter, toast, neu }) {
  const [offen, setOffen] = useState(null), [ab, setAb] = useState(monat > p.von ? monat : p.von), [einzel, setEinzel] = useState(""), [gut, setGut] = useState(true);
  const betrag = vorgesehen(p, ab), rest = restVor(p, monat), aus = !!(p.bis && p.bis < monat), bezahlt = rest === 0;
  const einzelSetzen = async (b) => {
    try { await pfaendungRepository.monatSetzen({ id: p.id, monat: ab, betrag: b, drole }); toast && toast(tt("Gespeichert")); setOffen(null); setEinzel(""); await neu(); }
    catch (e) { toast && toast(tt((e && e.message) || "Nicht gespeichert"), "err"); }
  };
  const hatEinzel = p.monate && p.monate[ab] != null;
  return (
    <div className={"pfd-karte kf-item " + (aus || bezahlt ? "grau" : "blau")} data-testid="pfaendung-karte" data-id={p.id}>
      <div className="kf-item-h"><b className="kf-item-t">{p.maName || p.maId}</b><span className="grow" />
        <span className="kf-chip blau tnum">{vorgesehen(p, monat) == null ? tt("Betrag fehlt") : `${euro(vorgesehen(p, monat))} ${tt("je Monat")}`}</span></div>
      <div className="pfd-werte">
        <span><i>{tt("Gläubiger")}</i>{p.glaeubiger}</span>
        {p.aktenzeichen && <span><i>{tt("Aktenzeichen")}</i>{p.aktenzeichen}</span>}
        <span><i>{tt("Zeitraum")}</i>{p.bis ? `${monthLabel(p.von)} ${tt("bis")} ${monthLabel(p.bis)}` : `${tt("ab")} ${monthLabel(p.von)}`}</span>
        {rest != null && <span><i>{tt("Noch offen")}</i><b className="tnum">{bezahlt ? tt("alles bezahlt") : euro(rest)}</b></span>}
      </div>
      {!offen && <div className="kf-lt-akt no-print pfd-knoepfe">
        <button className="btn-ghost sm" onClick={() => setOffen("aendern")}>{tt("Ändern")}</button>
        <button className="btn-ghost sm" onClick={() => setOffen("monat")}>{tt("Betrag für einen Monat")}</button>
      </div>}
      {offen === "aendern" && <Formular sd={sd} drole={drole} alt={betrag || 0} ab={ab} onAb={setAb} knopf="Speichern" toast={toast} onZu={() => setOffen(null)}
        start={{ maId: p.maId, glaeubiger: p.glaeubiger, aktenzeichen: p.aktenzeichen, betrag: betrag == null ? "" : betrag.toFixed(2), restschuld: p.restschuld == null ? "" : p.restschuld.toFixed(2), von: p.von, bis: p.bis || "" }}
        onFertig={async (w) => { await pfaendungRepository.aendern({ ...w, id: p.id, ab, drole, akteur: bearbeiter }); toast && toast(tt("Gespeichert")); setOffen(null); await neu(); }} />}
      {offen === "monat" && <div className="pfd-form" data-testid="pfaendung-monat">
        <Feld wort="Monat" kind={<MonatFeld className="inp" value={ab} aria-label={tt("Monat")} onChange={(e) => setAb(e.target.value)} />} />
        <Feld wort="Betrag (€)" kind={<ZahlFeld className="inp" punktIstDezimal value={einzel} placeholder={betrag == null ? "" : betrag.toFixed(2).replace(".", ",")} aria-label={tt("Betrag (€)")} onGueltig={setGut} onChange={(e) => setEinzel(e.target.value)} />} />
        {einzel !== "" && gut && r2(einzel) !== r2(betrag) && <div className="breit"><FolgenLohnTor geste="auszahlung" drole={drole} daten={{ maId: p.maId, name: p.maName || "", betrag: r2(einzel) - r2(betrag), monat: ab }} /></div>}
        <div className="pfd-akt">
          <button className="btn-ghost" onClick={() => setOffen(null)}>{tt("Abbrechen")}</button>
          {hatEinzel && <button className="btn-ghost" onClick={() => einzelSetzen(null)}>{tt("Wieder der normale Betrag")}</button>}
          <button className="btn-prim fp-einst-btn" disabled={einzel === "" || !gut} title={einzel === "" ? tt("Betrag eintragen") : ""} data-testid="pfaendung-monat-speichern" onClick={() => einzelSetzen(einzel)}>{tt("Speichern")}</button>
        </div>
      </div>}
    </div>
  );
}

export default function PfaendungTeil({ sd, drole = null, bearbeiter = null, toast }) {
  const an = pfaendungAn() && darfPfaendung(drole);
  const q = useQuery({ queryKey: PFAENDUNG_QK, queryFn: () => pfaendungRepository.stand(), enabled: an });
  const [neuOffen, setNeuOffen] = useState(false);
  if (!an) return null;
  const monat = heuteIso().slice(0, 7), neu = () => queryClient.invalidateQueries({ queryKey: PFAENDUNG_QK });
  const vorbei = (p) => !!(p.bis && p.bis < monat) || restVor(p, monat) === 0;
  const liste = [...((q.data && q.data.pfaendungen) || [])].sort((a, b) => vorbei(a) - vorbei(b) || clean(a.maName).localeCompare(clean(b.maName), "de"));
  return (
    <section className="sec" data-anker="lohn-pfaendungen" data-testid="lohn-pfaendungen">
      <div className="sec-h"><span className="sec-n">{secIkone("⚖")}</span><span className="sec-t">{tt("PFÄNDUNGEN")} ({liste.filter((p) => !vorbei(p)).length})</span><span className="grow" />
        {!neuOffen && <button className="btn-ghost sm no-print" data-testid="pfaendung-neu" onClick={() => setNeuOffen(true)}>{tt("Neue Pfändung")}</button>}</div>
      <div className="sec-b">
        <div className="hint">{tt("Trag den Betrag ein, den das Steuerbüro nennt. Er geht jeden Monat nach Brutto, VMA und den anderen Abzügen von der Auszahlung ab, nie mehr, als da ist. Nur die Lohnbuchhaltung sieht diese Seite.")}</div>
        {neuOffen && <Formular start={{ ...LEER, von: monat }} sd={sd} drole={drole} knopf="Pfändung anlegen" toast={toast} onZu={() => setNeuOffen(false)}
          onFertig={async (w) => { const m = ((sd && sd.mitarbeiter) || []).find((x) => String(x.id) === String(w.maId)); await pfaendungRepository.anlegen({ ...w, maName: m ? m.name : "", drole, akteur: bearbeiter }); toast && toast(tt("Pfändung angelegt")); setNeuOffen(false); await neu(); }} />}
        {q.isError && <div className="hint rot" role="alert">{tt("Pfändungen nicht geladen. Seite neu laden.")}</div>}
        {!q.isLoading && !q.isError && !liste.length && !neuOffen && <div className="hint lohn-leer">{tt("Keine Pfändung eingetragen.")}</div>}
        {liste.map((p) => <Karte key={p.id} p={p} sd={sd} monat={monat} drole={drole} bearbeiter={bearbeiter} toast={toast} neu={neu} />)}
      </div>
    </section>
  );
}
