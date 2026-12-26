// K7 · 26.12.2026 — « Was kommt » : Heute, Diese Woche, Dieser Monat (vorschau1226.js rechnet, hier wird nur gezeichnet).
//  Jede Zeile sagt, was, wo und bis wann, und öffnet etwas. Gleiches steht einmal und klappt auf. « Ohne Datum » und « Später » öffnen sich auch.
import { useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { HORIZONT } from "../../../lib/smart/lage.js";
import { LUECKE_TEXT, zahlOderStrich } from "../../../lib/planUngelesen.js";
import { hin, ZnAbschnitt, ZnBlatt, ZnKnopf } from "../../zwillingNeu/kern/Karten.jsx";
import { tonVon } from "../../zwillingNeu/kern/ton.js";
import { berlinJetzt, deTag } from "../../zwillingNeu/kern/zeit.js";
import { fensterText, vorschauFaecher } from "../vorschau1226.js"; import { mitAllem, vorschauOeffnen } from "../useKommt1226.js"; import { sucheVon } from "../../zwillingNeu/kern/zeigen.js"; import { faelleIn, orteText } from "../lageListe.js"; import { sammelKurz, wasMitZahl } from "../sammelTitel1226.js";

const REITER = [[HORIZONT.HEUTE, "Heute"], [HORIZONT.WOCHE, "Diese Woche"], [HORIZONT.MONAT, "Dieser Monat"]], NEBEN = [[HORIZONT.SPAETER, "Später"], [HORIZONT.OHNE, "Ohne Datum"]], REIHEN = 5;
const ueberfaellig = (e) => !!e.vorbei || (!!e.seit && (e.seit === e.tag || e.art === "meldung"));
/** « seit 21.12.2026 » allein sagt nicht, warum es nächste Woche zählt : der Tag der Schicht steht dabei. */
const wannVon = (e) => [e.bis ? `${tt(ueberfaellig(e) ? "seit" : e.kommt ? "am" : "bis")} ${tt(e.bis)}` : null, !e.bis || (ueberfaellig(e) && e.tag && !String(e.bis).startsWith(deTag(e.tag))) ? e.wann : null].filter(Boolean).join(" · ") || null;

const orte = (l) => orteText(l) || null, frueh = (l) => [...l].sort((a, b) => String(a.tag || "9").localeCompare(String(b.tag || "9")))[0];
/** Ein Fall : die Zeile öffnet ihn ; « Mehr dazu » trägt den Rest, auch seinen Knopf. Höchstens drei Zeilen am Telefon (CSS-BUERO). */
function Zeile({ e, oeffnen, inGruppe = false, gemischt = false }) {
  const kopf = inGruppe ? e.person || e.wo || tt(e.was) : wasMitZahl(e), unter = [inGruppe && gemischt && kopf !== tt(e.was) ? tt(e.was) : null, e.person && e.person !== e.wo && e.person !== kopf ? e.person : null, e.wo !== kopf ? e.wo : null, wannVon(e)].filter(Boolean).join(" · ");
  const [karte, setKarte] = useState(null);
  return (
    <li className={e.kommt ? undefined : "lgn-mitmehr"}><button type="button" className="lgn-reihe" data-ton={tonVon(e)} data-eintrag={e.id} data-faelle={e.kommt ? undefined : (e.ids || []).join(" ")} onClick={() => vorschauOeffnen(oeffnen, e)}>
      <span><b>{kopf}</b>{unter ? <small>{unter}</small> : null}</span>{e.kommt ? <i aria-hidden="true">›</i> : null}
    </button>{e.kommt ? null : <button type="button" className="zn-mehrdazu" aria-haspopup="dialog" aria-label={`${tt("Mehr dazu")}: ${kopf}`} onClick={() => setKarte(mitAllem(e))}>{tt("Mehr dazu")}</button>}
      {karte ? <ZnBlatt eintrag={karte} tun={() => vorschauOeffnen(oeffnen, e)} tunTeil={(x) => (x.tun ? x.tun() : hin(oeffnen, x, sucheVon(x)))} onZu={() => setKarte(null)} /> : null}</li>
  );
}
/** Eine Sache mit mehreren Fällen : was, wie viele, wo, ab wann ; ein Druck zeigt jeden Fall. */
function Gruppe({ x, liste, oeffnen }) {
  const [offen, setOffen] = useState(false), [alle, setAlle] = useState(false), id = useId(), l = x.eintraege, erst = frueh(l), tage = new Set(l.map((e) => e.bis).filter(Boolean)).size, gemischt = l.some((e) => e.was !== l[0].was), sicht = alle ? l : l.slice(0, REIHEN);
  const unter = [orte(l), erst.bis ? `${tt(ueberfaellig(erst) ? "seit" : tage > 1 ? "zuerst bis" : "bis")} ${tt(erst.bis)}` : null].filter(Boolean).join(" · ");
  return (
    <li><button type="button" className="lgn-reihe" data-ton={l.map(tonVon).sort((a, b) => (b === "rot") - (a === "rot"))[0]} data-gruppe={l.length} aria-expanded={offen} aria-controls={offen ? id : undefined} onClick={() => setOffen((y) => !y)}>
      <span><b>{sammelKurz(x, liste)}</b>{unter ? <small>{unter}</small> : null}</span><i className="lgn-pfeil" aria-hidden="true" />
    </button>
      {offen ? <div className="lgn-unter" id={id}><ul className="lgn-reihen">{sicht.map((e) => <Zeile key={e.id} e={e} oeffnen={oeffnen} inGruppe gemischt={gemischt} />)}</ul>
        {l.length > sicht.length ? <ZnKnopf onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({l.length})</ZnKnopf> : null}</div> : null}
    </li>
  );
}
function Zeilen({ zeilen, zahl, liste, oeffnen }) {
  const [alle, setAlle] = useState(false), sicht = alle ? zeilen : zeilen.slice(0, REIHEN);
  return (<>
    <ul className="lgn-reihen">{sicht.map((x) => (x.eintraege.length > 1 ? <Gruppe key={x.id} x={x} liste={liste} oeffnen={oeffnen} /> : <Zeile key={x.id} e={x.eintraege[0]} oeffnen={oeffnen} />))}</ul>
    {zeilen.length > sicht.length ? <ZnKnopf onClick={() => setAlle(true)}>{tt("Alle zeigen")}{zahl === zeilen.length ? ` (${zahl})` : ""}</ZnKnopf> : null}
  </>);
}
/** « 5 · 83 Fälle » wie über den anderen Listen der Lage. */
const Zahl = ({ f }) => { const n = faelleIn(f.zeilen); return <>{zahlOderStrich(f.anzahl)}{n > f.anzahl ? <small data-zweite=""> · {n} {tt("Fälle")}</small> : null}</>; };

// Alle Fächer stehen da, eines ist zu sehen : ein neues Element kostet auf der Lage 220 bis 550 ms (390, Prozessor ÷4 : Stil der ganzen Seite), `hidden` ebenso (die :has-Regeln der App hören darauf), `data-zeigt` 6 bis 30.
/** Ohne Liste oder ohne Zeit gibt es nichts zu ordnen : nichts gezeichnet, kein Absturz. */
export default function Vorschau(p) { return p.liste && p.jetzt ? <Faecher {...p} /> : null; }
function Faecher({ liste, kommt, jetzt, oeffnen }) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tag = berlinJetzt(+jetzt).tag, F = useMemo(() => vorschauFaecher(liste, kommt, jetzt), [liste, kommt, tag]), [an, setAn] = useState(HORIZONT.HEUTE), laedt = liste.laedt || [], fehlt = [...new Set([...(liste.nichtGelesen || []), ...((kommt && kommt.nichtGelesen) || [])])].filter((x) => !laedt.includes(x));
  const knopf = ([id, wort]) => <button key={id} type="button" role="tab" aria-selected={an === id} data-horizont={id} onClick={() => setAn(id)}>{tt(wort)}<b>{liste.gelesen ? <Zahl f={F[id]} /> : "–"}</b></button>;
  return (
    <ZnAbschnitt titel={tt("Was kommt")} data-anker="lage.horizonte">
      <div className="lgn-reiter" role="tablist">{REITER.map(knopf)}</div>
      {REITER.map(([id]) => { const l = F[id].zeilen, fenster = fensterText(id, jetzt); return (
        <div key={id} className="lgn-fach" role="tabpanel" data-fach={id} data-zeigt={an === id ? "" : undefined}>
          {fenster ? <p className="zn-satz" data-anker="lage.horizonte.fenster">{fenster}</p> : null}
          {liste.gelesen && F[id].mehrfach ? <p className="zn-satz" data-anker="lage.horizonte.mehrfach">{tt("Eine Sache mit Fällen an mehreren Tagen zählt in jedem Zeitraum mit.")}</p> : null}
          {!liste.gelesen ? <p className="zn-satz">{tt("nicht gelesen")}</p> : l.length ? <Zeilen zeilen={l} zahl={F[id].anzahl} liste={liste} oeffnen={oeffnen} /> : <p className="zn-satz">{tt(fehlt.length || laedt.length ? LUECKE_TEXT : "Dafür ist nichts offen.")}</p>}
        </div>); })}
      {liste.gelesen && fehlt.length ? <p className="zn-satz" data-anker="lage.horizonte.fehlt">{tt("Nicht gelesen")}: {fehlt.map((x) => tt(x)).join(", ")}</p> : null}
      {liste.gelesen && laedt.length ? <p className="zn-satz" role="status" data-anker="lage.horizonte.laedt">{tt("Wird geladen …")} {laedt.map((x) => tt(x)).join(", ")}</p> : null}
      {liste.gelesen ? NEBEN.filter(([id]) => F[id].anzahl).map(([id, wort]) => <details key={id} className="lgn-ohne" data-horizont={id}><summary><b>{tt(wort)}</b><span><Zahl f={F[id]} /></span></summary><Zeilen zeilen={F[id].zeilen} zahl={F[id].anzahl} liste={liste} oeffnen={oeffnen} /></details>) : null}
    </ZnAbschnitt>
  );
}
