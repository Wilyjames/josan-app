// K7 · 26.12.2026 — « Was kommt » : Heute, Diese Woche, Dieser Monat (vorschau1226.js rechnet, hier wird nur gezeichnet).
//  Jede Zeile sagt, was, wo und bis wann, und öffnet etwas. Gleiches steht einmal und klappt auf. « Ohne Datum » und « Später » öffnen sich auch.
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { HORIZONT } from "../../../lib/smart/lage.js";
import { LUECKE_TEXT, zahlOderStrich } from "../../../lib/planUngelesen.js";
import { hin, ZnAbschnitt, ZnBlatt, ZnKnopf } from "../../zwillingNeu/kern/Karten.jsx";
import { tonVon } from "../../zwillingNeu/kern/ton.js";
import { berlinJetzt, deTag } from "../../zwillingNeu/kern/zeit.js";
import { fensterText, vorschauFaecher } from "../vorschau1226.js"; import { mitAllem, vorschauOeffnen } from "../useKommt1226.js"; import { sucheVon } from "../../zwillingNeu/kern/zeigen.js";

const REITER = [[HORIZONT.HEUTE, "Heute"], [HORIZONT.WOCHE, "Diese Woche"], [HORIZONT.MONAT, "Dieser Monat"]], NEBEN = [[HORIZONT.SPAETER, "Später"], [HORIZONT.OHNE, "Ohne Datum"]], REIHEN = 5;
const ueberfaellig = (e) => !!e.vorbei || (!!e.seit && (e.seit === e.tag || e.art === "meldung"));
/** « seit 21.12.2026 » allein sagt nicht, warum es nächste Woche zählt : der Tag der Schicht steht dabei. */
const wannVon = (e) => [e.bis ? `${tt(ueberfaellig(e) ? "seit" : e.kommt ? "am" : "bis")} ${tt(e.bis)}` : null, !e.bis || (ueberfaellig(e) && e.tag && !String(e.bis).startsWith(deTag(e.tag))) ? e.wann : null].filter(Boolean).join(" · ") || null;

function Zeile({ e, oeffnen, inGruppe = false }) {
  const unter = [inGruppe ? null : e.person && e.person !== e.wo ? e.person : null, inGruppe && e.person ? e.wo !== e.person ? e.wo : null : inGruppe ? null : e.wo, wannVon(e), tt(e.geste)].filter(Boolean).join(" · ");
  const [karte, setKarte] = useState(null), titel = inGruppe ? e.person || e.wo || tt(e.was) : tt(e.was);
  return (
    <li className={e.kommt ? undefined : "lgn-mitmehr"}><button type="button" className="lgn-reihe" data-ton={tonVon(e)} data-eintrag={e.id} data-faelle={e.kommt ? undefined : (e.ids || []).join(" ")} onClick={() => vorschauOeffnen(oeffnen, e)}>
      <span><b>{inGruppe ? e.person || e.wo || tt(e.was) : `${tt(e.was)}${!e.kommt && e.anzahl > 1 ? ` (${e.anzahl})` : ""}`}</b>{unter ? <small>{unter}</small> : null}</span><i aria-hidden="true">›</i>
    </button>{e.kommt ? null : <button type="button" className="zn-mehrdazu" aria-haspopup="dialog" aria-label={`${tt("Mehr dazu")}: ${titel}`} onClick={() => setKarte(mitAllem(e))}>{tt("Mehr dazu")}</button>}
      {karte ? <ZnBlatt eintrag={karte} tun={() => vorschauOeffnen(oeffnen, e)} tunTeil={(x) => (x.tun ? x.tun() : hin(oeffnen, x, sucheVon(x)))} onZu={() => setKarte(null)} /> : null}</li>
  );
}
function Gruppe({ e, oeffnen }) {
  const [offen, setOffen] = useState(false), tage = [...new Set(e.glieder.map((x) => x.bis).filter(Boolean))];
  return (<>
    <li><button type="button" className="lgn-reihe" data-ton={tonVon(e)} data-gruppe={e.glieder.length} aria-expanded={offen} onClick={() => setOffen((x) => !x)}>
      <span><b>{tt(e.was)}</b><small>{[`${e.glieder.length} ${tt("Fälle")}`, tage.length ? `${tt(ueberfaellig(e) ? "seit" : tage.length > 1 ? "zuerst bis" : "bis")} ${tt(e.glieder.find((x) => x.bis).bis)}` : null, tt(offen ? "Weniger zeigen" : "Alle zeigen")].filter(Boolean).join(" · ")}</small></span><i aria-hidden="true">{offen ? "⌃" : "⌄"}</i>
    </button></li>
    {offen ? e.glieder.map((x) => <Zeile key={x.id} e={x} oeffnen={oeffnen} inGruppe />) : null}
  </>);
}
function Zeilen({ zeilen, zahl, oeffnen }) {
  const [alle, setAlle] = useState(false), sicht = alle ? zeilen : zeilen.slice(0, REIHEN);
  return (<>
    <ul className="lgn-reihen">{sicht.map((e) => (e.glieder ? <Gruppe key={e.id} e={e} oeffnen={oeffnen} /> : <Zeile key={e.id} e={e} oeffnen={oeffnen} />))}</ul>
    {zeilen.length > sicht.length ? <ZnKnopf onClick={() => setAlle(true)}>{tt("Alle zeigen")}{zahl === zeilen.length ? ` (${zahl})` : ""}</ZnKnopf> : null}
  </>);
}

// Alle Fächer stehen da, eines ist zu sehen : ein neues Element kostet auf der Lage 220 bis 550 ms (390, Prozessor ÷4 : Stil der ganzen Seite), `hidden` ebenso (die :has-Regeln der App hören darauf), `data-zeigt` 6 bis 30.
/** Ohne Liste oder ohne Zeit gibt es nichts zu ordnen : nichts gezeichnet, kein Absturz. */
export default function Vorschau(p) { return p.liste && p.jetzt ? <Faecher {...p} /> : null; }
function Faecher({ liste, kommt, jetzt, oeffnen }) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tag = berlinJetzt(+jetzt).tag, F = useMemo(() => vorschauFaecher(liste, kommt, jetzt), [liste, kommt, tag]), [an, setAn] = useState(HORIZONT.HEUTE), laedt = liste.laedt || [], fehlt = [...new Set([...(liste.nichtGelesen || []), ...((kommt && kommt.nichtGelesen) || [])])].filter((x) => !laedt.includes(x));
  const knopf = ([id, wort]) => <button key={id} type="button" role="tab" aria-selected={an === id} data-horizont={id} onClick={() => setAn(id)}>{tt(wort)}<b>{liste.gelesen ? zahlOderStrich(F[id].anzahl) : "–"}</b></button>;
  return (
    <ZnAbschnitt titel={tt("Was kommt")} data-anker="lage.horizonte">
      <div className="lgn-reiter" role="tablist">{REITER.map(knopf)}</div>
      {[...REITER, ...NEBEN].map(([id]) => { const l = F[id].zeilen, fenster = fensterText(id, jetzt); return (
        <div key={id} className="lgn-fach" role="tabpanel" data-fach={id} data-zeigt={an === id ? "" : undefined}>
          {fenster ? <p className="zn-satz" data-anker="lage.horizonte.fenster">{fenster}</p> : null}
          {liste.gelesen && F[id].mehrfach ? <p className="zn-satz" data-anker="lage.horizonte.mehrfach">{tt("Eine Sache mit Fällen an mehreren Tagen zählt in jedem Zeitraum mit.")}</p> : null}
          {!liste.gelesen ? <p className="zn-satz">{tt("nicht gelesen")}</p> : l.length ? <Zeilen zeilen={l} zahl={F[id].anzahl} oeffnen={oeffnen} /> : <p className="zn-satz">{tt(fehlt.length || laedt.length ? LUECKE_TEXT : "Dafür ist nichts offen.")}</p>}
        </div>); })}
      {liste.gelesen && fehlt.length ? <p className="zn-satz" data-anker="lage.horizonte.fehlt">{tt("Nicht gelesen")}: {fehlt.map((x) => tt(x)).join(", ")}</p> : null}
      {liste.gelesen && laedt.length ? <p className="zn-satz" role="status" data-anker="lage.horizonte.laedt">{tt("Wird geladen …")} {laedt.map((x) => tt(x)).join(", ")}</p> : null}
      {NEBEN.some(([id]) => F[id].anzahl) ? <div className="lgn-reiter lgn-reiter-neben">{NEBEN.filter(([id]) => F[id].anzahl).map(knopf)}</div> : null}
    </ZnAbschnitt>
  );
}
