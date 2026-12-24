// ============================================================
//  lv-lose L2 (09.11.2026, Proprietaire) — « LV & Lose » d'un projet.
//  Un bloc par Los : positions (LV + NT, abgerechnet, offen, Rest), deux
//  jauges (nach LN-Mengen / nach Rechnungen), alarme à 25 % de reste,
//  saisie d'un Leistungsnachweis (Mengen + Rechnungs-Nr.), et
//  « Nachtrag beantragen » qui pose un Nachtrag dans le circuit existant.
//  Écrit par projekteRepository.aendern (droit `projekte`) et
//  nachtragErfassen (droit `nachtrag`) : aucune porte neuve.
//  Lu : state:rechnreg (Rechnungsausgang importé) et state:rechnungzuordnung
//  (validation du LN-Management). Calcul : ../lvLose.js.
// ============================================================
import { useMemo, useState } from "react"; import { fokusMerken, feldGeaendert } from "../feldWert.js";   // m1/ba-04 (11.11, revue F6) : le champ n'écrit que si on l'a changé
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { euro, clean } from "../../../lib/format.js";
import { sGet } from "../../../lib/storage.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import { projekteKeinFalschesGruenAn } from "../../../lib/projekteKeinFalschesGruen1219.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../../ln/rechnungRepository.js";
import { projekteRepository } from "../repository.js";
import { NACHTRAG_KEY } from "../logic.js"; import { trackerAn, vertragZusammenfuehren } from "../trackerEinstellungen.js"; import TrackerParameter from "./TrackerParameter.jsx"; import TrackerLv from "./TrackerLv.jsx";   // T51 W6
import { laufenderLosNachtragFrisch } from "../lvNachtragTuer.js";
import TrackerCockpit from "./TrackerCockpit.jsx"; import TrackerLos from "./TrackerLos.jsx"; import TrackerAlarm from "./TrackerAlarm.jsx"; import TrackerAntrag from "./TrackerAntrag.jsx"; import { trackerStand, trackerParam } from "../trackerDaten.js"; import { alarmZentrale } from "../alarmZentrale.js"; import { heuteIso } from "../../../lib/dates.js";   // T51 W2b (jour de Berlin)
import { projektLvStand, nachtragVorschlagAusLos } from "../lvLose.js"; import { lvSummeKopf } from "../trackerSchalter1204.js"; import { insBild } from "../rechnungOhneLv.js";
import { lvAusWorkbook, loseZusammenfuehren } from "../lvImport.js"; import DatumFeld from "../../../components/DatumFeld.jsx"; import { lnMengenAusEingabe, schreibGeste } from "../eingabe.js";   // audit 11.11
import AbrufVorschlaege from "./AbrufVorschlaege.jsx"; import { lnAbrufVorschlagAn } from "../../../lib/lv/lnAbrufTabelle.js";   // D1 branché (M10 06.12, clé projekte:ln_abruf_vorschlag_1204, AUS = hier)
import { schalterAn } from "../../../data/backendFlag.js"; import { NACHTRAG_MODELL_SCHALTER, modellProjekt } from "../nachtragModell.js"; import NachtragModellPanel, { ModellSchalter, LvImportFeld } from "./NachtragModellPanel.jsx"; import LnStandKarte from "./LnStandKarte.jsx"; import { useLnStandDaten, lnStandFuer } from "../useLnStand.js"; import { lnStandProjekt, lnVerbrauch, verbrauchKurz, lnStandUebersicht } from "../lnStandMassgeblich.js"; import LvDbPanel from "./LvDbPanel.jsx"; import { lvDbAn } from "../lvDb.js"; import { premiumAn, mengeDe } from "../projektPremium.js";   /* M3 LV DB (08.12) */   // M11 (03.12) : NACHTRAG-MODELL-1203, clé AUS = rien

const LV_QK = ["projekte", "lv-rechnungen"];
const BALKEN = { ok: "ok", ohne_lv: "ok", nachtrag: "warnung", erschoepft: "ueber", ueber: "ueber" };
const WORT = { ok: "im Rahmen", ohne_lv: "ohne LV", nachtrag: "Rest ≤ 25 % der Gesamtsumme — Nachtrag beantragen", erschoepft: "ausgeschöpft", ueber: "überschritten" };
const GRUND = { ohne_rechnung: "ohne Rechnung", rechnung_fehlt: "Rechnung nicht im Register", nicht_validiert: "Rechnung nicht bestätigt" };
const KURZ = { nachtrag: "Rest ≤ 25 % der Gesamtmenge", erschoepft: "ausgeschöpft", ueber: "überschritten" };
const deTag = (iso) => (iso ? String(iso).slice(0, 10).split("-").reverse().join(".") : "");
const ENG = { padding: "8px 4px", whiteSpace: "normal" };
const CHIP = { ok: "grau", ohne_lv: "grau", nachtrag: "orange", erschoepft: "rot", ueber: "rot" };
const de = (x) => (premiumAn() ? mengeDe(x) : String(Math.round((+x || 0) * 1000) / 1000).replace(".", ","));   // M3 HOTFIX 08.12 premium (3) : AN → « 30.000 » (milliers groupés) ; AUS = hier
const pct = (q) => (q == null ? "—" : `${Math.round(q * 100)}\u00a0%`);

function Balken({ label, wert, soll, stufe, testid, an = false }) {
  const q = soll > 0 ? wert / soll : 0; const text = an ? `${tt("Rest")} ${pct(soll > 0 ? 1 - q : null)}: ${euro(soll - wert)}` : `${pct(q)} · ${tt("Rest")}: ${euro(soll - wert)}`;   // T51 E14 : AN → le % qui RESTE
  return (
    <div data-testid={testid} style={{ minWidth: 0 }}>
      <div className="fns">{tt(label)}: {euro(wert)} / {euro(soll)}</div>
      <div className="pj-balken" title={text}>
        <div className={"pj-fuell " + (BALKEN[stufe] || "ok")} style={{ width: Math.min(100, Math.max(0, Math.round(q * 100))) + "%" }} />
        <span className="pj-balken-t">{text}</span>
      </div>
    </div>
  );
}

export function LnErfassen({ los, onSpeichern, premium = false, vorgabe = null }) {   // M11 : réutilisé tel quel par l'onglet Los du Nachtrag-Modell · NM 14.12 : premium = projekte:nachtrag_premium_1213
  const [ln, setLn] = useState((vorgabe && vorgabe.ln) || ""), [nr, setNr] = useState((vorgabe && vorgabe.rechnungNr) || ""), [datum, setDatum] = useState((vorgabe && vorgabe.datum) || "");   // 23.12 : depuis « Rechnung … nicht im LV », le numéro et le jour sont déjà là
  const [mengen, setMengen] = useState({});
  const gelesen = lnMengenAusEingabe(mengen), summe = Object.keys(gelesen.mengen).length; const [laeuft, setLaeuft] = useState(false);   // audit 11.11 : « 5,5 » est une quantité (`+"5,5"` valait NaN : bouton gris)
  const sperre = !clean(ln) || !summe || gelesen.ungueltig.length > 0 || laeuft;
  const grund = !clean(ln) ? tt("LN-Nummer fehlt") : gelesen.ungueltig.length ? `${tt("Menge ist keine Zahl")}: ${gelesen.ungueltig.join(", ")}` : !summe ? tt("Keine Menge erfasst") : laeuft ? tt("Wird gespeichert …") : "";
  const speichern = async () => {
    setLaeuft(true);   // audit 11.11 : un seul envoi à la fois, et la saisie RESTE si l'écriture échoue (elle était vidée avant la réponse)
    const ok = await onSpeichern({ ln: clean(ln), rechnungNr: clean(nr), datum: datum || null, mengen: gelesen.mengen });
    setLaeuft(false); if (ok === false) return;
    setLn(""); setNr(""); setDatum(""); setMengen({});
  };
  // NM 14.12 (clé AN) : même état, même enregistrement ; un en-tête de carte, trois champs alignés, un tableau à en-têtes
  // (Position · Kurztext · Menge · Einheit), l'unité collée à la quantité, le bouton en pied de carte.
  if (premium) return (
    <details className="lnp13" data-testid="lv-ln-erfassen">
      <summary className="lnp13-k">{tt("Leistungsnachweis erfassen")}</summary>
      <div className="lnp13-b no-print">
        <div className="lnp13-felder">
          <label className="lnp13-feld"><span className="lbl">{tt("LN")}</span><input className="inp" value={ln} onChange={(e) => setLn(e.target.value)} placeholder="LN 5" /></label>
          <label className="lnp13-feld"><span className="lbl">{tt("Rechnungs-Nr.")}</span><input className="inp" value={nr} onChange={(e) => setNr(e.target.value)} /></label>
          <label className="lnp13-feld"><span className="lbl">{tt("Datum")}</span><DatumFeld className="inp" value={datum} onChange={(e) => setDatum(e.target.value)} /></label>
        </div>
        <div className="lnp13-scroll">
          <table className="tbl lnp13-tbl">
            <thead><tr><th scope="col">{tt("Position")}</th><th scope="col">{tt("Kurztext")}</th><th scope="col" className="r">{tt("Menge")}</th></tr></thead>
            <tbody>
              {los.positionen.map((p) => (
                <tr key={p.nr}>
                  <td className="tnum lnp13-nr">{p.nr}</td><td className="lnp13-text">{p.kurztext}</td>
                  <td className="lnp13-menge"><span className="lnp13-mf"><input className="inp" inputMode="decimal" aria-label={`${tt("Menge")} ${p.nr}`}
                    value={mengen[p.nr] ?? ""} onChange={(e) => setMengen({ ...mengen, [p.nr]: e.target.value })} /><span className="lnp13-eh">{p.einheit}</span></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="lnp13-fuss">
          {grund && !laeuft && <span className="fns">{grund}</span>}
          <button type="button" className="btn-dark" disabled={sperre} title={grund} onClick={speichern}>{tt("LN speichern")}</button>
        </div>
      </div>
    </details>
  );
  return (
    <details data-testid="lv-ln-erfassen" open={vorgabe ? true : undefined} ref={vorgabe ? insBild : undefined}>
      <summary className="linkbtn" style={{ minHeight: 44, display: "flex", alignItems: "center" }}>{tt("Leistungsnachweis erfassen")}</summary>
      <div className="fgrid no-print pj-abstand">
        <label className="f2"><span className="lbl">{tt("LN")}</span><input className="inp" value={ln} onChange={(e) => setLn(e.target.value)} placeholder="LN 5" /></label>
        <label className="f2"><span className="lbl">{tt("Rechnungs-Nr.")}</span><input className="inp" value={nr} onChange={(e) => setNr(e.target.value)} /></label>
        <label className="f2"><span className="lbl">{tt("Datum")}</span><DatumFeld className="inp" value={datum} onChange={(e) => setDatum(e.target.value)} /></label>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="tbl"><tbody>
          {los.positionen.map((p) => (
            <tr key={p.nr}>
              <td className="tnum">{p.nr}</td><td>{p.kurztext}</td>
              <td><input className="inp w-kurz" inputMode="decimal" aria-label={`${tt("Menge")} ${p.nr}`}
                value={mengen[p.nr] ?? ""} onChange={(e) => setMengen({ ...mengen, [p.nr]: e.target.value })} /></td>
              <td className="fns">{p.einheit}</td>
            </tr>
          ))}
        </tbody></table>
      </div>
      <button type="button" className="btn-dark" disabled={!clean(ln) || !summe || gelesen.ungueltig.length > 0 || laeuft} title={!clean(ln) ? tt("LN-Nummer fehlt") : gelesen.ungueltig.length ? `${tt("Menge ist keine Zahl")}: ${gelesen.ungueltig.join(", ")}` : !summe ? tt("Keine Menge erfasst") : laeuft ? tt("Wird gespeichert …") : ""} style={{ minHeight: 44 }}
        onClick={async () => {
          setLaeuft(true);   // audit 11.11 : un seul envoi à la fois, et la saisie RESTE si l'écriture échoue (elle était vidée avant la réponse)
          const ok = await onSpeichern({ ln: clean(ln), rechnungNr: clean(nr), datum: datum || null, mengen: gelesen.mengen });
          setLaeuft(false); if (ok === false) return;
          setLn(""); setNr(""); setDatum(""); setMengen({});
        }}>{tt("LN speichern")}</button>
    </details>
  );
}

/** La Rechnungs-Nr. d'un LN qui n'en a pas (ligne `i` des abrufe du Los). M11 : sorti de LosBlock, même balisage, réutilisé par l'onglet Los du modèle. */
export function LnRechnungNrFeld({ a, i, onLos }) {
  return (
    <input className="inp w-kurz" aria-label={`${tt("Rechnungs-Nr.")} ${a.ln || i + 1}`} placeholder={tt("Rechnungs-Nr.")}
      onBlur={(e) => clean(e.target.value) && onLos((l) => ({ ...l, abrufe: l.abrufe.map((x, j) => (j === i ? { ...x, rechnungNr: clean(e.target.value) } : x)) }))} />
  );
}

/** Le Rechnungsschlüssel du Los. M11 : sorti de LosBlock, même balisage, réutilisé par l'onglet Los du modèle. */
export function RechnungsSchluesselFeld({ losId, schluessel = [], onLos }) {
  const [schl, setSchl] = useState((schluessel || []).join(", "));
  return (
    <div className="fgrid no-print pj-abstand">
      <label className="f2"><span className="lbl">{tt("Rechnungen erkennen an (Objekt / Baustelle, zusätzlich zur Projekt-Nr.)")}</span>
        <input className="inp" value={schl} onChange={(e) => setSchl(e.target.value)} onFocus={fokusMerken("lv.schluessel:" + losId)}
          onBlur={(e) => feldGeaendert("lv.schluessel:" + losId, e) && onLos((l) => ({ ...l, rechnungsSchluessel: schl.split(",").map(clean).filter(Boolean) }))} /></label>
    </div>
  );
}

function LosBlock({ s, los, darf, darfNachtrag, onLos, onNachtrag, an = false, t = null, gesperrt = "", projekt = null, vorgabe = null }) {
  // T51 F1 (audit ba-13) : sous AN, les chiffres sont ceux du Tracker (tracker.js via trackerDaten : au PAIEMENT, E2 ; % Rest, E14).
  // Même position = même Rest partout. AUS : losStand, à l'identique.
  const T = an && t ? t : null; const tPos = (nr) => (T ? T.positionen.find((x) => x.nr === clean(nr).replace(/\.+$/, "")) : null);
  const tStufe = (st) => (/erschöpft/i.test(st || "") ? "erschoepft" : /alarm/i.test(st || "") ? "nachtrag" : "ok");
  const alarm = T ? T.kpi.posAlarm : s.alarmPositionen.length; const losAlarm = T ? T.kpi.posAlarm > 0 : s.alarm;
  return (
    <div className="kf-item-h" data-testid={`lv-los-${s.projektNr}`} style={{ display: "block", padding: "10px 0", borderTop: "1px solid var(--line, #ddd)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <b>{s.projektNr}</b><span>{s.titel}</span>
        {s.zeitraum && s.zeitraum.von && <span className="fns">{deTag(s.zeitraum.von)} – {deTag(s.zeitraum.bis)}</span>}
        <span className={"kf-chip " + (CHIP[s.budget.stufe] || "grau")} data-testid="lv-budget-stufe">{tt("Budget")}: {T ? tt(T.kpi.status) : tt(WORT[s.budget.stufe])}</span>
        {alarm > 0 && <span className="kf-chip orange" data-testid="lv-alarm-positionen">{alarm} {tt(alarm === 1 ? "Position ≤ 25 % Rest" : "Positionen ≤ 25 % Rest")}</span>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 8, margin: "8px 0" }}>
        {T ? <>
          <Balken label="bezahlt (Rechnungen)" wert={T.kpi.bezahltNetto} soll={T.kpi.budget} stufe={tStufe(T.kpi.status)} testid="lv-balken-rechnungen" an />
          <Balken label="bezahlt (LN-Mengen)" wert={T.summe.betragBezahlt} soll={T.summe.betragGesamt} stufe={tStufe(T.summe.status)} testid="lv-balken-mengen" an />
        </> : <>
        <Balken label="abgerechnet (LN + Rechnung)" wert={s.budget.nachAbrechnung} soll={s.budget.soll} stufe={s.budget.stufe} testid="lv-balken-rechnungen" an={an} />
        <Balken label="nach LN-Mengen" wert={s.budget.nachMengen} soll={s.budget.soll} stufe={s.budget.stufe} testid="lv-balken-mengen" an={an} />
        </>}
      </div>
      {s.budget.ohneLn.length > 0 && <div className="hint" data-testid="lv-ohne-ln">{tt("Rechnungen ohne LN — nicht abgezogen, bis ein LN sie nennt")}: {s.budget.ohneLn.join(", ")}</div>}
      {s.budget.abweichung && <div className="hint" data-testid="lv-abweichung">{tt("Rechnungen und bestätigte LN-Mengen weichen voneinander ab — Rechnung ohne LN oder LN ohne Rechnung prüfen.")}</div>}
      {s.unbekanntePositionen.length > 0 && <div className="hint">{tt("LN-Mengen für unbekannte Positionen")}: {s.unbekanntePositionen.join(", ")}</div>}
      <div style={{ overflowX: "auto" }}>
        <table className="tbl" data-testid="lv-positionen">
          <thead><tr>
            <th style={ENG}>{tt("Position")}</th><th className="r" style={ENG} title={tt("LV + Nachtrag")}>{tt("Soll")}</th>
            <th className="r" style={ENG} title={tt("abgerechnet (Rechnung bestätigt)")}>{tt("Ist")}</th><th className="r" style={ENG}>{tt("Rest")}</th><th className="r" style={ENG}>{an ? tt("% Rest") : "%"}</th>
          </tr></thead>
          <tbody>
            {s.positionen.map((p0) => { const tp = tPos(p0.nr); const p = tp ? { ...p0, soll: tp.gesamt, ist: tp.mengeBezahlt, rest: tp.rest, mengeNT: tp.mengeNT, offen: tp.inOffenenRE, quote: tp.gesamt > 0 ? 1 - tp.restAnteil : null, stufe: tStufe(tp.status) } : p0; return (
              <tr key={p.nr} data-stufe={p.stufe}>
                <td style={{ ...ENG, minWidth: 0 }}>
                  <div className="fns tnum">{p.nr} · {euro(p.preis)}/{p.einheit || tt("Einheit")}</div>
                  <div>{p.kurztext}</div>
                  {p.offen > 0 && <div className="fns">{tt("offen")}: {de(p.offen)}</div>}
                  {KURZ[p.stufe] && <span className={"kf-chip " + CHIP[p.stufe]}>{tt(KURZ[p.stufe])}</span>}
                </td>
                <td className="r tnum" style={ENG}>{de(p.soll)}{p.mengeNT ? <div className="fns">{tt("davon NT")} {de(p.mengeNT)}</div> : null}</td>
                <td className="r tnum" style={ENG}>{de(p.ist)}</td>
                <td className="r tnum" style={ENG}>{de(p.rest)}</td>
                <td className="r tnum" style={ENG}>{an ? pct(p.quote == null ? null : 1 - p.quote) : pct(p.quote)}</td>
              </tr>
            ); })}
          </tbody>
        </table>
      </div>
      {s.abrufe.length > 0 && (
        <ul className="kf-liste pj-abstand" data-testid="lv-abrufe">
          {s.abrufe.map((a, i) => (
            <li key={i} className="kf-item-z" style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", minHeight: 44 }}>
              <b>{a.ln || `LN ${i + 1}`}</b>
              <span className="fns">{a.rechnungNr ? `${tt("Rechnung")} ${a.rechnungNr}` : tt("ohne Rechnung")}</span>
{T && T.ln[i] ? <span className={"kf-chip " + (T.ln[i].status === "Bezahlt" ? "grau" : "orange")} data-testid="lv-ln-status">{tt(T.ln[i].status || "–")}</span>
                : <span className={"kf-chip " + (a.gezaehlt ? "grau" : "orange")}>{a.gezaehlt ? tt("abgezogen") : `${tt("offen")} · ${tt(GRUND[a.grund])}`}</span>}
              {darf && !a.rechnungNr && <LnRechnungNrFeld a={a} i={i} onLos={onLos} />}
            </li>
          ))}
        </ul>
      )}
      {darf && <RechnungsSchluesselFeld losId={s.id} schluessel={los.rechnungsSchluessel} onLos={onLos} />}
      {darf && projekt && lnAbrufVorschlagAn() && <AbrufVorschlaege projekt={projekt} losId={s.id} positionen={los.positionen || []} onLos={onLos} />}
      {darf && <LnErfassen key={vorgabe ? vorgabe.rechnungNr : "leer"} vorgabe={vorgabe && { ...vorgabe, ln: `LN ${(los.abrufe || []).length + 1}` }} los={s} onSpeichern={(abruf) => onLos((l) => ({ ...l, abrufe: [...(l.abrufe || []), abruf] }))} />}
      {darfNachtrag && losAlarm && (
        <button type="button" className="btn-ghost sm" data-testid="lv-nachtrag-beantragen" style={{ minHeight: 44 }} disabled={an && !!gesperrt}
          title={an && gesperrt ? gesperrt : ""}
          onClick={() => onNachtrag(s)}>{tt("Nachtrag beantragen")}</button>
      )}
      {darfNachtrag && losAlarm && an && gesperrt && <div className="hint" data-testid="lv-nachtrag-gesperrt">{gesperrt}</div>}{/* T51 F3 : un NT du Los déjà eingereicht / in Prüfung → pas de doublon ; le dépôt n'est pas touché */}
    </div>
  );
}

/** M11 (NACHTRAG-MODELL-1203) : l'enveloppe. Clé AN + projet du modèle → les vues du modèle SEULES ; sinon l'écran d'hier,
 *  inchangé. Le test vit ici, avant tout hook de l'écran d'hier (règle des hooks). */
export default function LvLosePanel(props) {
  const lvDb = lvDbAn() ? <LvDbPanel {...props} /> : null;   // M3 LV DB (08.12) : sous projekte:lv_db_1208 seulement, « LV einstellen » sous le panneau ; AUS = null, rien d'autre ne bouge
  if (schalterAn(NACHTRAG_MODELL_SCHALTER) && modellProjekt(props && props.projekt)) return lvDb ? <><NachtragModellPanel {...props} />{lvDb}</> : <NachtragModellPanel {...props} />;
  return lvDb ? <><LvLosePanelHeute {...props} />{lvDb}</> : <LvLosePanelHeute {...props} />;
}

function LvLosePanelHeute({ projekt = {}, darf = false, darfNachtrag = false, akteur = null, toast = null, reiterStart = "cockpit", antragStart = null, darfLeitung = false }) {
  const q = useQuery({ queryKey: LV_QK, queryFn: async () => {
    // Audit 10.11.2026 (baustelle-ln M2) : les Nachträge — la Menge-NT accordée compte dans le Soll et l'alarme.
    const [reg, zuordnung, nachtraege] = await Promise.all([sGet("state:rechnreg", { rows: [] }), sGet(RECHNUNG_ZUORDNUNG_KEY, {}), sGet(NACHTRAG_KEY, [])]);
    return { reg: (reg && reg.rows) || [], zuordnung: zuordnung || {}, nachtraege: Array.isArray(nachtraege) ? nachtraege : [] };
  } });
  const lnDaten = useLnStandDaten(lnStandProjekt(projekt)); const lnRecs = useMemo(() => lnStandFuer(projekt, lnDaten), [projekt, lnDaten]); const lnUe = useMemo(() => (lnRecs ? lnStandUebersicht(projekt, lnRecs) : null), [projekt, lnRecs]);   // projekte:ln_stand_massgeblich_1211 (AUS : null)
  const lvUngelesen = projekteKeinFalschesGruenAn() && (!q.isSuccess || !!leseFehlerFuer(["state:rechnreg", RECHNUNG_ZUORDNUNG_KEY, NACHTRAG_KEY])) ? (q.isError || q.isSuccess ? "fehlt" : "laedt") : null;   const an = trackerAn(); const stand = useMemo(() => projektLvStand(projekt, { ...(q.data || { reg: [], zuordnung: {} }), trackerAn: an, ...(lnRecs ? { lnVerbrauch: verbrauchKurz(lnVerbrauch(projekt, lnRecs)) } : {}) }), [projekt, q.data, an, lnRecs]);   // T51 W6 : AN → seuil des Parameter du Tracker · ln_stand_massgeblich_1211 : AN → les LN envoyés font foi   // fix:projekte_kein_falsches_gruen_1219 : registre non lu ≠ « rien facturé »
  const [reiter, setReiter] = useState(reiterStart);   // T51 W2b : onglets, AN seulement
  const [antragLos, setAntragLos] = useState(antragStart); const [vorgabe, setVorgabe] = useState(null);
  const tBloecke = useMemo(() => { if (!an || !stand || lvUngelesen) return []; try { return alarmZentrale(projekt, { ...(q.data || {}), heute: heuteIso() }); } catch { return []; } }, [an, stand, projekt, q.data, lvUngelesen]);   // F6 (ba-14) : Handlungsbedarf par Los dans le Cockpit   // T51 W5 (ba-01) : le Los du NT-Antrag, AN seulement
  const tStand = useMemo(() => { if (!an || !stand || lvUngelesen) return null; try { return trackerStand(projekt, q.data || {}, { heute: heuteIso() }); } catch (e) { return { fehler: String((e && e.message) || e) }; } }, [an, stand, projekt, q.data, lvUngelesen]);   // un calcul qui casse ne fait pas tomber l'écran : il le dit
  // T51 F3 (audit ba-13) : sous AN, un Nachtrag du même Los déjà eingereicht ou in Prüfung bloque un second « Nachtrag beantragen ».
  const nachtragGesperrt = (losId) => { if (!an) return ""; const n = ((q.data && q.data.nachtraege) || []).find((x) => x && x.ref === `lv:${losId}` && ["eingereicht", "pruefung"].includes(x.status));
    return n ? `${tt("Für dieses Los läuft bereits ein Nachtrag")} (${clean(n.nr) || clean(n.id)}, ${tt(n.status === "pruefung" ? "in Prüfung" : "eingereicht")}) — ${tt("nachfassen statt neu beantragen")}.` : ""; };
  const antragOeffnen = (losId) => { const g = nachtragGesperrt(losId); if (g) { melde(g, "err"); return; } setAntragLos(losId); };   // F2 : le NT-Antrag (W5) propose J = max(NT-Vorschlag E6, NT-Bedarf), lu du Tracker
  const melde = (t, art) => { if (toast) toast(t, art); };
  const speichern = async (patch) => {
    if (!projekt.id) return false;
    return schreibGeste(() => projekteRepository.aendern(projekt.id, patch, akteur), toast);   // audit 11.11 : true = écrit ; un refus parle en « err » et rend false
  };
  const losAendern = (id) => (fn) => speichern((p) => ({ lose: (p.lose || []).map((l) => (l.id === id ? fn(l) : l)) }));
  const importieren = async (file) => {
    if (!file) return;
    try {
      const { leseWorkbook } = await import("../../../lib/excel.js");   // chunk existant (chargé à la demande) ; lvImport est pur, sans xlsx
      const r = lvAusWorkbook(leseWorkbook(new Uint8Array(await file.arrayBuffer())));
      if (!r.lose.length) { melde(tt("Keine LV-Tabelle gefunden (Spalten Positionen · Kurztext · Preis · Menge - LV)."), "err"); return; }
      if (!(await speichern((p) => ({ vertrag: vertragZusammenfuehren(p.vertrag, r.vertrag, an), lose: loseZusammenfuehren(p.lose || [], r.lose, { an }) })))) return;   // audit 11.11 : pas de « importiert » après un refus
      melde(`${r.lose.length} ${tt(r.lose.length === 1 ? "Los importiert" : "Lose importiert")}${r.fehler.length ? ` · ${tt("nicht als LV gelesen")}: ${r.fehler.map((x) => x.blatt).join(", ")}` : ""}`, r.fehler.length ? "warn" : undefined);
    } catch (e) { melde(String((e && e.message) || e), "err"); }
  };
  const nachtrag = async (s) => {
    const laeuft = await laufenderLosNachtragFrisch(projekt.id, s.id); if (laeuft) { melde(`${tt("Für dieses Los läuft schon ein Nachtrag")}${laeuft.nr ? ` (${laeuft.nr})` : ""} — ${tt("erst prüfen, entscheiden oder stornieren; er steht unten in der Liste.")}`, "err"); return; } const v = nachtragVorschlagAusLos(s);   // m1/ba-04 (revue F3) : un seul Nachtrag en cours par Los — sinon la Menge-NT partait deux fois
    // Audit 10.11.2026 (baustelle-ln M1) : le Nachtrag part CHIFFRÉ — Menge-NT proposée × Preis du LV, position par
    // position (lvLose.js, nachtragVorschlagAusLos) ; les positions voyagent avec lui (M2 : la Menge accordée compte).
    const fehlt = v.positionen.map((p) => `${p.nr} ${p.kurztext}: ${tt("Rest")} ${de(p.rest)} ${p.einheit} / ${de(p.soll)} → ${tt("NT")} ${de(p.menge)} ${p.einheit} × ${euro(p.preis)} = ${euro(p.betrag)}`).join("; ");
    const eine = v.positionen.length === 1 ? v.positionen[0] : null;
    try {
      await projekteRepository.nachtragErfassen({ projektId: projekt.id, ref: `lv:${s.id}`, typ: "budget",
        betreff: v.titel, betrag: v.betrag, menge: eine ? eine.menge : 0, einheit: eine ? eine.einheit || "" : "",
        positionen: v.positionen.map((p) => ({ nr: p.nr, kurztext: p.kurztext, einheit: p.einheit, preis: p.preis, menge: p.menge })),
        begruendung: fehlt || `${tt("Budget")}: ${tt("Rest")} ${euro(s.budget.rest)} — ${tt("Betrag bitte unter „Bearbeiten“ eintragen")}` }, akteur);
      melde(tt("Nachtrag erfasst — er steht unten in der Liste zur Prüfung."));
    } catch (e) { melde(String((e && e.message) || e), "err"); }
  };
  const v = projekt.vertrag || {};
  const kopf = an ? lvSummeKopf(tStand) : null;   // M10-C5 C4-D2b (clé projekte:lv_summe_tracker_1204, AUS = hier)
  return (
    <section className="sec" data-testid="lv-lose">
      <div className="sec-h"><span className="sec-n">{secIkone("📑")}</span><span className="sec-t">{tt("LV & Lose").toUpperCase()}</span>{/* int15 #10 (accord M3 13:42) : le titre comme les autres cartes — tuile d'icône, capitales */}
        {stand && lvUngelesen ? <span className="kf-chip grau" data-testid="lv-projekt-stufe">{tt("nicht gelesen")}</span> : stand && <span className={"kf-chip " + (CHIP[stand.stufe] || "grau")} data-testid="lv-projekt-stufe">{stand.alarmLose ? `${stand.alarmLose} ${tt(stand.alarmLose === 1 ? "Los im Alarm" : "Lose im Alarm")}` : tt(CHIP[stand.gesamtStufe] === "grau" ? "im Rahmen" : WORT[stand.gesamtStufe])}</span>}
      </div>
      <div className="sec-b">
        {(v.vergabeNr || v.massnahme) && <div className="fns">{[v.auftraggeber, v.vergabeNr && `${tt("Vergabe-Nr.")} ${v.vergabeNr}`, v.massnahme].filter(Boolean).join(" · ")}</div>}
        {stand && lvUngelesen ? <div className="hint" role="status" data-testid="lv-nicht-gelesen">{tt(lvUngelesen === "laedt" ? "LV-Abrechnung wird gelesen …" : "LV-Abrechnung nicht gelesen — Rest und Alarm nicht berechnet")}</div> : stand && <div className="fns" data-testid="lv-projekt-summe">{tt("Alle Lose")}: {euro(kopf ? kopf.nach : stand.nachAbrechnung)} / {euro(kopf ? kopf.soll : stand.soll)} · {tt("Rest")} {euro(kopf ? kopf.rest : stand.rest)}{stand.gesamtStufe !== "ok" && stand.gesamtStufe !== "ohne_lv" ? ` · ${tt(WORT[stand.gesamtStufe])}` : ""}</div>}
        {!stand && <div className="hint">{tt("Noch kein LV. Mengenermittlung (xlsx) importieren: ein Blatt je Los.")}</div>}
        {lnUe && <LnStandKarte lnStand={lnUe} versandGelesen={!lnDaten || lnDaten.versandGelesen !== false} />}{lnUe && Object.keys(lnUe.jeLos).map((id) => <LnStandKarte key={id} lnStand={lnUe} losId={id} positionen={((projekt.lose || []).find((l) => l && l.id === id) || {}).positionen} />)}{/* ln_stand_massgeblich_1211 (AUS : null) */}
        {an && stand && (
          <div className="trk-reiter no-print" role="tablist" aria-label={tt("Nachtrag-Tracker")} data-testid="trk-reiter">
            {[["cockpit", tt("Cockpit")], ...stand.lose.map((s) => [`los:${s.id}`, ((projekt.lose || []).find((l) => l.id === s.id) || {}).kurz || s.projektNr || s.id]), ["alarm", tt("Alarm-Zentrale")], ["lose", tt("LV & Lose")], ["parameter", tt("Parameter")], ["lv", tt("LV")]].map(([id, wort]) => (
              <button key={id} type="button" role="tab" aria-selected={reiter === id} className={"chip-pick" + (reiter === id ? " on" : "")} data-testid={`trk-reiter-${id}`} onClick={() => setReiter(id)}>{wort}</button>
            ))}
          </div>
        )}
        {an && tStand && tStand.fehler && reiter.match(/^(cockpit|los:)/) && <div className="hint" role="alert" data-testid="trk-rechenfehler">{tt("Tracker-Berechnung nicht möglich")}: {tStand.fehler}</div>}
        {an && stand && !lvUngelesen && reiter === "alarm" && <TrackerAlarm projekt={projekt} daten={q.data || { reg: [], zuordnung: {}, nachtraege: [] }} heute={heuteIso()} darf={darfNachtrag}
          onAktion={({ art, losId }) => { if (art === "beantragen") antragOeffnen(losId); else if (art === "nachfassen" && typeof document !== "undefined") { const z = document.querySelector('[data-tracker="register"]'); if (z && z.scrollIntoView) z.scrollIntoView({ behavior: "smooth" }); } }} />}{/* T51 W4 (ba-13) */}
        {an && tStand && !tStand.fehler && reiter === "cockpit" && <TrackerCockpit projekt={projekt} stand={tStand} onLos={(id) => setReiter(`los:${id}`)} bloecke={tBloecke} onErfassen={darf ? (losId, x) => { setVorgabe({ ...x, losId }); setReiter("lose"); } : null} />}
        {an && tStand && !tStand.fehler && tStand.lose.map((t, i) => reiter === `los:${t.losId}` && <TrackerLos key={t.losId} los={(projekt.lose || []).find((l) => l.id === t.losId) || {}} t={t} rang={i} param={tStand.param} darf={darf} onSpeichern={speichern} />)}
        {stand && !lvUngelesen && (!an || reiter === "lose") && stand.lose.map((s) => (
          <LosBlock key={s.id} s={s} los={(projekt.lose || []).find((l) => l.id === s.id) || {}} darf={darf} darfNachtrag={darfNachtrag}
            onLos={losAendern(s.id)} onNachtrag={an ? (x) => antragOeffnen(x.id) : nachtrag} an={an}
            t={tStand && !tStand.fehler ? tStand.lose.find((x) => x.losId === s.id) : null} gesperrt={nachtragGesperrt(s.id)} projekt={projekt} vorgabe={stand.lose.length === 1 || (vorgabe && vorgabe.losId === s.id) ? vorgabe : null} />
        ))}{an && stand && reiter === "parameter" && <TrackerParameter projekt={projekt} nachtraege={(q.data && q.data.nachtraege) || []} darf={darf} onSpeichern={speichern} />}{an && stand && reiter === "lv" && <TrackerLv projekt={projekt} darf={darf} onSpeichern={speichern} />}{/* T51 W6 : AN seulement — Parameter et LV du Tracker */}
        {an && antragLos && tStand && !tStand.fehler && <TrackerAntrag key={antragLos} projekt={projekt} losId={antragLos} param={trackerParam(projekt)}
          lose={(projekt.lose || []).filter(Boolean).map((los) => ({ los, losT: (tStand.lose || []).find((x) => x.losId === los.id) })).filter((x) => x.losT)}
          nachtraege={(q.data && q.data.nachtraege) || []} akteur={akteur} darf={darfNachtrag} toast={toast}
          onSchliessen={() => setAntragLos(null)} onGeaendert={() => q.refetch && q.refetch()} />}{/* T51 W5 (ba-01) : AN seulement */}
        {darf && <LvImportFeld onDatei={importieren} />}
        {schalterAn(NACHTRAG_MODELL_SCHALTER) && (darf || darfLeitung) && (projekt.lose || []).some(Boolean) && <ModellSchalter projekt={projekt} darfLeitung={darfLeitung} onSpeichern={speichern} />}{/* M11 : clé AN seulement — allumer le modèle la première fois (Leitung) */}
      </div>
    </section>
  );
}
