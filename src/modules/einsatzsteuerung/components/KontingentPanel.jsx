// ============================================================
//  20.11.2026 · PLANUNG NACH VERTRAG — le petit panneau de la pastille du
//  Wochenplan (clé planung:vertrag_kontingent_durchgehend_1120, AUS).
//  Ouvert par un clic sur KontingentMarke : quota, source, heures, écart,
//  état ; « Für diese Woche freigeben » / « Freigabe zurücknehmen » pour qui
//  porte sonder.vertrag_kontingent_freigabe ; lien « Planung nach Vertrag
//  öffnen » vers l'écran des Stammdaten. Aucune requête à l'ouverture : la
//  Freigabe vient de la page (relue au chargement des semaines).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { STUFE, KONTINGENT_FREIGABE_RECHT, KONTINGENT_TEXT, stundenText, kontingentFreigabe, wochenSollDetail, kontingentGrundText, kontingentInfobulle } from "../../../lib/planung/vertragsKontingent.js";
import { kontingentFreigabeGeben, kontingentFreigabeZuruecknehmen, planungNachVertragAnfordern } from "../../../lib/planung/kontingentDurchgehend.js";
import { quelleText, abweichungText, freigabeText } from "../../../lib/planung/kontingentWoche.js";
import { hatRecht } from "../../../lib/rechte.js";
import { maByName } from "../../../lib/lohn.js";
import { clean } from "../../../lib/format.js";
import { stilEinsetzen } from "../../stammdaten/planungNachVertragStil.js";
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";   // Q9 (13.12) : le refus du serveur, en phrase allemande

const STUFE_CHIP = { [STUFE.FREI]: ["wchip green", "frei"], [STUFE.TOLERANZ]: ["wchip amber", "Toleranz"], [STUFE.UEBER]: ["wchip red", "über"], [STUFE.OHNE_VERTRAG]: ["wchip slate", "ohne Vertrag"] };

/** La pastille d'état (panneau et écran « Planung nach Vertrag »). */
export function StufeChip({ stufe, tt = (x) => x }) {
  const [k, t] = STUFE_CHIP[stufe] || STUFE_CHIP[STUFE.FREI];
  return <span className={k} data-stufe={stufe}>{tt(t)}</span>;
}

const isoMontag = (week) => { const d = new Date(week && week.monday); return isNaN(d) ? null
  : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/** `kontext` : { name, week, sd, drole, vonName, oeffnen, toast }. Sans jugement : rien. */
export default function KontingentPanel(props) {
  if (!props || !props.urteil || !props.urteil.stufe || typeof props.schliessen !== "function") return null;
  return <PanelInhalt {...props} />;
}

function PanelInhalt({ urteil, kontext, tt = (x) => x, schliessen, platz = null }) {
  const { name, week, sd, drole, vonName = "", oeffnen = null, toast = null } = kontext || {};
  const ma = maByName(sd, name);
  const maRef = clean(ma && ma.id) || clean(name);
  const woche = clean(week && week.tag);
  const [, setStand] = useState(0);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  const box = useRef(null);
  useEffect(() => {
    stilEinsetzen();
    const taste = (e) => { if (e.key === "Escape") schliessen(); };
    const klick = (e) => { if (box.current && !box.current.contains(e.target) && !(e.target.closest && e.target.closest("[data-kontingent-knopf]"))) schliessen(); };
    document.addEventListener("keydown", taste); document.addEventListener("mousedown", klick);
    if (box.current && box.current.focus) box.current.focus();
    return () => { document.removeEventListener("keydown", taste); document.removeEventListener("mousedown", klick); };
  }, [schliessen]);
  const detail = urteil.stufe === STUFE.OHNE_VERTRAG ? null : wochenSollDetail(sd, ma, isoMontag(week));
  const freigabe = urteil.stufe === STUFE.OHNE_VERTRAG ? null : kontingentFreigabe(maRef, woche);
  const darf = !!drole && hatRecht(KONTINGENT_FREIGABE_RECHT, drole) === true;
  const geste = async (fn, ok) => {
    setBusy(true); setFehler("");
    try { await fn(); if (toast) toast(`${name}: ${tt(ok)}`, "ok"); }
    catch (e) { const m = fehlerKlartext((e && e.message) || String(e)); setFehler(m); if (toast) toast(m, "err"); }
    finally { setBusy(false); setStand((x) => x + 1); }
  };
  return (
    <div className="card kontingent-panel" role="dialog" aria-label={`${tt("Planung nach Vertrag")}: ${name}`} ref={box} tabIndex={-1} style={platz || undefined}
      data-anker="plan.vertrag-kontingent.panel" onClick={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()}>
      <b>{name}</b>
      <dl>
        <dt>{tt("Wochenkontingent")}</dt><dd>{urteil.sollMin != null ? `${stundenText(urteil.sollMin)} h` : "—"}</dd>
        <dt>{tt("Quelle")}</dt><dd>{quelleText(detail, tt)}</dd>
        <dt>{tt("Geplant")}</dt><dd>{stundenText(urteil.istMin)} h</dd>
        <dt>{tt("Abweichung")}</dt><dd>{abweichungText(urteil.monat ? urteil.monat.prozent : urteil.prozent)}</dd>
        <dt>{tt("Stand")}</dt><dd><StufeChip stufe={urteil.stufe} tt={tt} />{urteil.toleranz != null && <span style={{ fontWeight: 400, color: "var(--tx-muted)" }}> · {tt("Toleranz")} {urteil.toleranz} %</span>}</dd>
      </dl>
      {urteil.beides && <KontingentZweiSummen urteil={urteil} tt={tt} />}{freigabe && <p className="hint" data-testid="kontingent-panel-freigegeben">{freigabeText(freigabe, tt)}</p>}
      {darf && urteil.stufe !== STUFE.OHNE_VERTRAG && woche && (freigabe
        ? <button type="button" className="btn-ghost" disabled={busy} data-testid="kontingent-panel-zuruecknehmen"
            onClick={() => geste(() => kontingentFreigabeZuruecknehmen({ maRef, woche, von: vonName }), "Freigabe zurückgenommen")}>{tt("Freigabe zurücknehmen")}</button>
        : urteil.stufe !== STUFE.UEBER ? <p className="hint" data-testid="kontingent-panel-automatisch">{tt(KONTINGENT_TEXT.automatisch)}</p> /* HF2b 20.11 : frei / Toleranz → rien à débloquer */ : <button type="button" className="btn-prim" disabled={busy} data-testid="kontingent-panel-freigeben"
            onClick={() => geste(() => kontingentFreigabeGeben({ maRef, woche, name, urteil, von: vonName }), "für diese Woche freigegeben")}>{tt("Für diese Woche freigeben")}</button>)}
      {fehler && <p className="hint" role="alert" style={{ color: "var(--st-gefahr)" }}>{fehler}</p>}
      <div className="rowbtns">
        {oeffnen && <button type="button" className="btn-ghost" data-testid="kontingent-panel-oeffnen"
          onClick={() => { planungNachVertragAnfordern(woche); schliessen(); oeffnen(); }}>{tt("Planung nach Vertrag öffnen")}</button>}
        <button type="button" className="btn-ghost" onClick={schliessen}>{tt("Schließen")}</button>
      </div>
    </div>
  );
}

// 22.11 (2) · LES DEUX SOMMES (clé planung:vertrag_kontingent_monat_1122) : la semaine et le mois, chacune avec sa barre
// et son infobulle, celle qui juge marquée ; et, s'il faut une Freigabe, la phrase qui dit POURQUOI.
export function KontingentZweiSummen({ urteil, tt = (x) => x }) {
  const b = urteil && urteil.beides;
  if (!b) return null;
  const grund = kontingentGrundText(urteil, tt);
  const zeile = (was, titel) => {
    const s = b[was]; if (!s) return null;
    const breite = Math.max(2, Math.min(100, Math.round((s.istMin / Math.max(1, s.sollMin)) * 100)));
    return (
      <div className="kt2-zeile" data-seg={was} data-stufe={s.stufe} data-massgeblich={b.grund === was ? "" : undefined} title={kontingentInfobulle(urteil, was, tt)}>
        <span className="kt2-kopf"><b>{titel}</b><span>{stundenText(s.istMin)} h / {stundenText(s.sollMin)} h</span></span>
        <span className="kt2-balken" aria-hidden="true"><span style={{ width: `${breite}%` }} /></span>
        <span className="kt2-rolle">{tt(b.grund === was ? "maßgeblich" : "nur zur Information")}</span>
      </div>
    );
  };
  return (
    <div className="kt2-summen" data-testid="kontingent-zwei-summen">
      {zeile("woche", tt("Diese Woche"))}
      {zeile("monat", b.monat ? `${tt("Monat")} ${b.monat.schluessel.slice(5)}.${b.monat.schluessel.slice(0, 4)}` : "")}
      {grund && <p className="kt2-grund" role="note" data-testid="kontingent-grund">{grund}</p>}
    </div>
  );
}
