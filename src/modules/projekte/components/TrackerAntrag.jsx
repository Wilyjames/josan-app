// ============================================================
//  T51 · W5 (M1.ba-01, 12.11.2026) — LE FORMULAIRE NT-ANTRAG (feuille « NT-Antrag »).
//  Plan : docs/T51-W5-PLAN.md §2, §4 ; §8-1 (K = 0 refuse) ; E10, E11, E6 du propriétaire (M1 10:58Z).
//  Piloté par ses props SEULEMENT : l'hôte (LvLosePanel, W6) lui passe chaque Los avec son losTracker
//  (trackerStand de trackerDaten.js, W2b) et les Parameter. Rien n'est recalculé ici (E6).
//  Monté par l'hôte SEULEMENT sous read_from["projekte:nachtrag_tracker"] = "an" ; AUS : jamais peint.
//  Saisie K par position, vidée au changement de Los (D4) ; « Nr. beim Auftraggeber » (E10) ;
//  « Ins Register übernehmen » = un nachtragErfassen (erfasst, ref lv:<losId>, un geste = un Nachtrag) ;
//  « PDF » = ntAntragPdf : un Nachtrag enregistré fige sa date au premier PDF (E11).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { euro, uid } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { projekteRepository } from "../repository.js";
import { ntAntrag, ntAntragEingang, ntAntragPositionen } from "../ntAntrag.js";

const pct = (x) => (x == null || !Number.isFinite(+x) ? "–" : `${(Math.round(+x * 1000) / 10).toFixed(1).replace(".", ",")} %`);
const menge = (x) => (x == null || !Number.isFinite(+x) ? "–" : (Math.round(+x * 1000) / 1000).toLocaleString("de-DE", { maximumFractionDigits: 3 }));   // P1 23.12 : « 1.260 », comme le PDF

/**
 * @param projekt   le projet (vertrag, id)
 * @param lose      [{ los, losT }] — le Los de l'app et son losTracker
 * @param losId     le Los présélectionné (celui du bouton « Nachtrag beantragen »)
 * @param param     trackerParam(projekt) (mwst, …)
 * @param nachtraege les Nachträge (pour retrouver celui de ce formulaire, une fois enregistré)
 */
export default function TrackerAntrag({ projekt: pP = null, lose: lP = null, losId = "", param = null, nachtraege = null,
  akteur = null, darf = false, toast = null, onSchliessen = null, onGeaendert = null, onUebernehmen = null, nrVorschau = null, onLos = null }) {   // onLos(id) optionnel : le Los choisi remonte (avertissement du modèle)
  // M11 (NACHTRAG-MODELL-1203, D10) : `onUebernehmen({ antrag, los, nrKunde, crid })` (optionnel) écrit le Nachtrag à la place
  // du nachtragErfassen d'ici et rend le Nachtrag ; `nrVorschau(losId, gespeichert)` (optionnel) = le n° NT-<Los>-NNN affiché.
  const projekt = pP && typeof pP === "object" ? pP : {};   // peint à vide sans contrat (banc audit-schirm-rendu)
  const lose = Array.isArray(lP) ? lP.filter((x) => x && x.los) : [];
  const [wahl, setWahl] = useState(losId || (lose[0] && lose[0].los.id) || "");
  const [eingaben, setEingaben] = useState({});
  const [nrKunde, setNrKunde] = useState("");
  const [crid, setCrid] = useState(() => "ntantrag-" + uid());          // un geste = un Nachtrag (double clic, file)
  const [gespeichertId, setGespeichertId] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const losWechseln = (id) => { setWahl(id); setEingaben({}); setGespeichertId(null); setCrid("ntantrag-" + uid()); /* M10-B3 : un Los = un geste — avant, le Los B reprenait l'identifiant du Los A (« Schon im Register », rien écrit) */ if (typeof onLos === "function") onLos(id); };   // D4 : changer de Los vide la saisie

  const eintrag = lose.find((x) => x.los.id === wahl) || lose[0] || null;
  const los = (eintrag && eintrag.los) || {};
  const gespeichert = (Array.isArray(nachtraege) ? nachtraege : []).find((n) => n && n.id === gespeichertId) || null;
  const heute = heuteIso();
  const eingang = eintrag ? ntAntragEingang(eintrag.los, eintrag.losT, param || {}) : { stand: {}, tracker: {} };
  const nachtragNr = (nrVorschau && nrVorschau(los.id, gespeichert)) || "";   // M10-C5 D4 : le PDF porte le n° de l'écran (NT-<Los>-NNN sous le modèle)
  const a = ntAntrag({ projekt, los, ...eingang, eingaben, nachtrag: gespeichert, nrKunde, heute, nachtragNr });
  const melde = (t, art) => { if (toast) toast(t, art); };

  const uebernehmen = async () => {
    if (!a.fertig || laeuft) return;
    setLaeuft(true);
    try {
      const n = onUebernehmen ? await onUebernehmen({ antrag: a, los, nrKunde, crid }) : await projekteRepository.nachtragErfassen({ projektId: projekt.id, ref: `lv:${los.id}`, typ: "budget",
        betreff: `${tt("Nachtrags-Antrag")} ${a.kopf.los}`, betrag: a.summen.netto, menge: 0, einheit: "",
        positionen: ntAntragPositionen(a), begruendung: a.hinweis, nrKunde, clientRequestId: crid }, akteur);
      setGespeichertId(n.id);
      melde(tt(n.schonVorhanden ? "Schon im Register." : onUebernehmen ? "Nachtrag beantragt — er steht im Register (Nachträge)." : "Nachtrag erfasst — er steht unten in der Liste zur Prüfung."));
      if (onGeaendert) onGeaendert(n);
    } catch (e) { melde(String((e && e.message) || e), "err"); }
    setLaeuft(false);
  };
  const pdf = async () => {
    if (laeuft) return;
    setLaeuft(true);
    try {
      const { ntAntragPdf } = await import("../export.js");
      const { erzeugePremiumPdf } = await import("../../../lib/export/pdf.js");
      await erzeugePremiumPdf(await ntAntragPdf({ projekt, los, ...eingang, eingaben, nachtrag: gespeichert, nrKunde, heute, nachtragNr }, { akteur }));
      if (gespeichert && !gespeichert.antragDatum && onGeaendert) onGeaendert(gespeichert);   // la date vient d'être figée (E11)
    } catch (e) { melde(String((e && e.message) || e), "err"); }
    setLaeuft(false);
  };

  return (
    <section className="sec" data-testid="nt-antrag">
      <div className="sec-h"><span className="sec-t">{tt("Nachtrags-Antrag")}</span>
        {onSchliessen && <button type="button" className="btn-ghost sm no-print" style={{ minHeight: 44, minWidth: 44 }} data-testid="nt-antrag-zu" aria-label={tt("Schließen")} onClick={onSchliessen}>✕</button>}
      </div>
      <div className="sec-b">
        {!eintrag && <div className="hint">{tt("Noch kein LV. Mengenermittlung (xlsx) importieren: ein Blatt je Los.")}</div>}
        {eintrag && <>
          <div className="fgrid no-print">
            <label className="f2"><span className="lbl">{tt("Los")}</span>
              <JosanWahl className="inp" value={wahl} onChange={(e) => losWechseln(e.target.value)} data-testid="nt-antrag-los">
                {lose.map((x) => <option key={x.los.id} value={x.los.id}>{[x.los.projektNr, x.los.titel].filter(Boolean).join(" · ") || x.los.id}</option>)}
              </JosanWahl></label>
            <label className="f2"><span className="lbl">{tt("Nr. beim Auftraggeber")}</span>
              <input className="inp" value={nrKunde} data-testid="nt-antrag-nrkunde" onChange={(e) => setNrKunde(e.target.value)} /></label>
          </div>
          <div className="fns" data-testid="nt-antrag-kopf">
            {tt("Nachtrag-Nr.")} {(nrVorschau && nrVorschau(los.id, gespeichert)) || a.kopf.nachtragNr || "—"} · {tt("Datum")} {a.kopf.datum.split("-").reverse().join(".")}{a.kopf.datumVorlaeufig ? ` (${tt("Entwurf")})` : ""}
            {" · "}{tt("Budget bisher netto")} {euro(a.budget.bisher)} · {tt("Rest")} {euro(a.budget.rest)} ({pct(a.budget.restAnteil)}) · {tt("Budget neu (mit NT) netto")} {euro(a.budget.neu)}
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="tbl" data-testid="nt-antrag-tabelle">
              <thead><tr>
                <th>{tt("Position")}</th><th>{tt("Kurztext")}</th><th>{tt("Rest")}</th><th>{tt("% Rest")}</th><th>{tt("Status")}</th>
                <th>{tt("Vorschlag")}</th><th>{tt("Menge NT")}</th><th>{tt("Betrag NT netto")}</th>
              </tr></thead>
              <tbody>
                {a.zeilen.map((z) => (
                  <tr key={z.nr} data-testid="nt-antrag-zeile" data-nr={z.nr} data-beantragt={z.beantragt ? "1" : "0"}>
                    <td>{z.beantragt ? "▶ " : ""}{z.nr}</td><td>{z.kurztext}</td><td>{menge(z.rest)} {z.einheit}</td><td>{pct(z.restAnteil)}</td><td>{z.status || "–"}</td>
                    <td>{menge(z.vorschlag)}</td>
                    <td><input className="inp" inputMode="decimal" style={{ minHeight: 44, width: "7em" }} placeholder={menge(z.vorschlag)}
                      aria-label={`${tt("Menge NT")} ${z.nr}`} data-testid="nt-antrag-eingabe" value={eingaben[z.nr] ?? ""}
                      onChange={(e) => setEingaben((x) => ({ ...x, [z.nr]: e.target.value }))} />
                      {z.refus && <div className="fns" data-testid="nt-antrag-refus">{tt(z.refus)}</div>}
                      {z.fehler && <div className="fns err">{tt(z.fehler)}</div>}</td>
                    <td>{euro(z.betrag)}</td>
                  </tr>))}
              </tbody>
            </table>
          </div>
          <div className="fns" data-testid="nt-antrag-summen">
            {tt("NACHTRAG NETTO")} {euro(a.summen.netto)} · {tt("MwSt")} {pct(a.summen.mwstSatz)} {euro(a.summen.mwst)} · {tt("NACHTRAG BRUTTO")} {euro(a.summen.brutto)}
          </div>
          <div className="hint">{tt(a.hinweis)}</div>
          <div className="fakt no-print">
            <button type="button" className="btn-ghost sm" style={{ minHeight: 44 }} data-testid="nt-antrag-pdf" disabled={laeuft} onClick={pdf}>{tt("PDF")}</button>
            {darf && <button type="button" className="btn-prim" style={{ minHeight: 44 }} data-testid="nt-antrag-register" disabled={!a.fertig || laeuft || !!gespeichertId}
              title={gespeichertId ? tt("Bereits ins Register übernommen.") : !a.fertig ? tt("Mindestens eine Menge NT eintragen und alle Fehler in den Zeilen beheben.") : ""}
              onClick={uebernehmen}>{tt("Ins Register übernehmen")}</button>}
          </div>
        </>}
      </div>
    </section>
  );
}
