// ============================================================
//  09.11.2026 · KOMM-12 — « Anfragen » DANS Team, au dessin de Team (Proprietaire : « ça n'a vraiment pas de sens, ça doit être
//  une partie intégrante de Team … dans Team tout l'ancien système doit disparaître ; même si le vrai traitement reste dans
//  d'autres modules, tout ce qui est communication ne doit plus utiliser l'ancien système »).
//  La file est la même (useAnfragen → warteschlange.js : mêmes sources, mêmes droits). Les gestes :
//   · une Nachricht à une Abteilung → « Antworten » ouvre SON fil dans Team (Postfach) ; « Archivieren » comme avant ;
//   · des Mitteilungen non lues → « Lesen » ouvre le fil du Mitarbeiter dans Team ;
//   · un Antrag / une Abwesenheit → la rubrique Anträge de Team ;
//   · le reste (Kraftstoff, Material, LN, Unterkunft, Stellungnahme) → l'écran qui le traite (go, avec SA porte) ;
//   · toujours : « Nachricht an <Mitarbeiter> » ouvre son fil dans Team.
// ============================================================
import { Fragment, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { Ic } from "./kommTeile.jsx";
import { avatarFarbe } from "./kommAnsicht.js";
import { useAnfragen } from "../../mitteilungen/useAnfragen.js";
import { ART_FARBE, hauptGeste } from "./anfragenTeam.js";
import { ARTEN, filtereWarteschlange, gruppiereWarteschlange, initialen, warteKurz, wartetSeitText, datumDe } from "../../mitteilungen/warteschlange.js";

const QUELLE_NAME = { sonstige: "Anträge", kraftstoff: "Kraftstoff", material: "Material", ln: "Leistungsnachweise", stellungnahmen: "Stellungnahmen", posteingang: "Postfach", unterkunft: "Unterkunft" };   /* 11.11 (rev H1) : die Quellen von useAnfragen (fehler) */ export function AnfragenListe({ q, wahl = null, onWahl, suche, setSuche, art, setArt, weeks = null }) {
  const zahlen = q.zahlen || { gesamt: 0, jeArt: {} };
  const artGueltig = art === "alle" || (q.arten || []).includes(art) ? art : "alle";
  const sichtbar = useMemo(() => filtereWarteschlange(q.zeilen || [], { art: artGueltig, suche }), [q.zeilen, artGueltig, suche]);
  const baender = useMemo(() => dispoBaender(gruppiereWarteschlange(sichtbar), weeks), [sichtbar, weeks]);
  const chips = [["alle", "Alle", zahlen.gesamt], ...(q.arten || []).map((a) => [a, ARTEN[a].label, zahlen.jeArt[a] || 0])].filter(([k, , n]) => k === "alle" || n > 0 || k === artGueltig);
  return <>
    <div className="lh"><h1>{tt("Anfragen")}</h1>{zahlen.dringend > 0 && <span className="km-anf-dringend" data-anker="team.anfragen.dringend">{zahlen.dringend} {tt("dringend")}</span>}</div>
    <label className="search"><Ic n="search" /><input placeholder={tt("Mitarbeiter oder Baustelle")} aria-label={tt("Anfragen durchsuchen")} value={suche} onChange={(e) => setSuche(e.target.value)} data-anker="team.anfragen.suche" /></label>
    <div className="chips km-anf-chips">{chips.map(([k, l, n]) => <button key={k} type="button" className="chip" aria-pressed={artGueltig === k} style={{ "--kc": k === "alle" ? "var(--akzent)" : ART_FARBE[k] }} onClick={() => setArt(k)} data-anker={"team.anfragen.art." + k}>{tt(l)}{n ? " · " + n : ""}</button>)}</div>
    <div className="list km-rubrik km-anf-liste" data-anker="team.anfragen.liste">
      {(q.fehler || []).length > 0 ? <div className="empty-l" role="alert" data-anker="team.anfragen.fehler">{tt("Nicht gelesen")}: {q.fehler.map((f) => tt(QUELLE_NAME[f] || f)).join(", ")} — {q.auffrischen ? <button type="button" className="chip" onClick={() => q.auffrischen()} data-anker="team.anfragen.erneut">{tt("Erneut versuchen")}</button> : tt("Bitte später erneut öffnen.")}</div> : q.laedt && <div className="empty-l" aria-busy="true">{tt("Wird geladen …")}</div>}{/* 11.11 (rev, H1 mitteilungen) : eine Quelle in der Panne ist kein « Wird geladen » ohne Ende — Team sagt sie */}
      {!q.laedt && !sichtbar.length && <div className="empty-l">{tt(suche ? "Nichts gefunden" : "Alles beantwortet — niemand wartet.")}</div>}
      {baender.map((g) => <Fragment key={g.id}>
        <div className={"km-anf-band " + g.id} data-anker={"team.anfragen.band." + g.id}><b>{tt(g.titel)}</b><small>{g.zeilen.length}</small><span>{tt(g.unter)}{dispoBandText(g)}</span></div>
        {g.zeilen.map((z) => (
          <button key={z.id} type="button" className={"row km-anf-row" + (z.ungelesen ? " unread" : "")} aria-current={wahl === z.id ? "true" : "false"} style={{ "--c": ART_FARBE[z.art] }}
            onClick={() => onWahl(z)} data-anker={"team.anfragen." + z.id} data-prio={z.prioritaet}>
            <span className="av" style={{ "--ab": avatarFarbe(z.maName || z.id) }}>{initialen(z.maName)}</span>
            <span className="body">
              <span className="l"><span className="nm">{z.maName || tt("Unbekannt")}</span><span className="tm">{warteKurz(z.seit)}</span></span>
              <span className="l"><span className="pv"><i className="km-anf-art">{tt(ARTEN[z.art].einzeln)}</i><span className="km-anf-txt">{tt(z.titel)}{z.detail ? " · " + datumDe(z.detail) : ""}{dispoStundenText(z)}</span></span>{z.ungelesen > 0 && <span className="c">{z.ungelesen}</span>}</span>
            </span>
          </button>))}
      </Fragment>)}
    </div>
  </>;
}

export function AnfrageDetail({ z, onGeste, onSchreiben, onArchivieren, onZurueck, busy = false, nurLesen = false }) {
  if (!z) return <div className="welcome"><Ic n="inbox" /><b>{tt("Anfragen")}</b><span>{tt("Wähle eine Anfrage aus.")}</span></div>;
  const g = hauptGeste(z);
  const archiv = (z.aktionen || []).some((a) => a.id === "archivieren") && z.faden;
  return (
    <section className="km-postfach-voll km-anf-detail" data-anker="team.anfragen.detail" aria-label={tt("Anfrage")} style={{ "--c": ART_FARBE[z.art] }}>
      <header className="chead">
        <button className="ib back" type="button" aria-label={tt("Zurück")} onClick={onZurueck}><Ic n="back" /></button>
        <span className="who"><span className="av sm" style={{ "--ab": avatarFarbe(z.maName || z.id) }}>{initialen(z.maName)}</span>
          <span className="km-min0"><b>{z.maName || tt("Unbekannt")}</b><small>{tt(ARTEN[z.art].einzeln)}{z.baustelle ? " · " + z.baustelle : ""}</small></span></span>
      </header>
      <div className="km-anf-karte">
        <span className="km-anf-art gross">{tt(ARTEN[z.art].einzeln)}</span>
        <h2>{tt(z.titel)}</h2>
        {z.detail && <p>{datumDe(z.detail)}</p>}
        <dl>
          {z.seit && <><dt>{tt("Wartet")}</dt><dd>{wartetSeitText(z.seit)}</dd></>}
          {z.kw && <><dt>{tt("Woche")}</dt><dd>{z.kw}</dd></>}
          {z.baustelle && <><dt>{tt("Baustelle")}</dt><dd>{z.baustelle}</dd></>}
        </dl>
        <div className="km-anf-acts">
          {g.art !== "keins" && <button type="button" className="km-anf-btn pri" disabled={busy} onClick={() => onGeste(z, g)} data-anker="team.anfragen.geste">{tt(g.label)}</button>}
          {archiv && !nurLesen && <button type="button" className="km-anf-btn" disabled={busy} title={busy ? tt("Wird gespeichert …") : ""} onClick={() => onArchivieren(z)} data-anker="team.anfragen.archivieren">{tt("Archivieren")}</button>}
          {z.maId && onSchreiben && g.art !== "ma" && <button type="button" className="km-anf-btn" onClick={() => onSchreiben(z.maId)} data-anker="team.anfragen.schreiben"><Ic n="chats" />{tt("Nachricht an")} {z.maName}</button>}
        </div>
        {g.art === "go" && <p className="km-anf-hinweis">{tt("Bearbeitet wird im zuständigen Modul — Team bringt dich hin.")}</p>}
      </div>
    </section>
  );
}

/** La rubrique de gauche : elle lit la file (seulement quand elle est montée) et rend la ligne choisie à KommTeam. */
export default function AnfragenRubrik({ quelle, wahl = null, onWahl }) {
  const q = useAnfragen(quelle);
  const [suche, setSuche] = useState("");
  const [art, setArt] = useState("alle");
  return <AnfragenListe q={q} wahl={wahl} onWahl={onWahl} suche={suche} setSuche={setSuche} art={art} setArt={setArt} weeks={(quelle && quelle.data && quelle.data.weeks) || null} />;
} import { dispoBaender, dispoStundenText, dispoBandText } from "../../zwillingRegler/verhalten/dispoNachStunden.js";
