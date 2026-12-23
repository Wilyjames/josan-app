// ZWILLING-LOHN 1223 (Z4) — le mois de paie dans « Abläufe » : une ligne dans la liste, et sa feuille à dix étapes (état, qui, ce qui manque, ce qui bloque, geste).
//  Rien ne s'écrit ici : le bouton ouvre l'endroit de l'écran Lohn où la personne décide. Montants : seulement pour qui les lit déjà (lesen.js).
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { euro } from "../../../lib/format.js";
import { ZnKnopf, ZnStand } from "../kern/Karten.jsx";
import { zeigen } from "../kern/zeigen.js";
import { lohnSegmentMerken } from "../../lohn/lohnSegmentMerken.js";
import "./lohnMonat.css";

const TON = { fertig: "gut", laeuft: "gut", offen: "gelb", haengt: "rot", wartet: "ruhig", nicht_gelesen: "gelb" };
const wer = (p) => tt(DROLE_LABEL[p] || p);
const uhr = (ms) => new Date(ms).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const kopfVon = (k) => (k.aktuell ? `${tt(k.aktuell.name)}: ${k.aktuell.grund.map((g) => tt(g)).join(", ")}` : k.fertig ? tt("alles erledigt") : k.nichtGelesen.length ? `${tt("nicht gelesen")}: ${k.nichtGelesen.map((n) => tt(n)).join(", ")}` : k.laeuft ? tt("bisher in Ordnung") : tt("wartet"));

/** La ligne de la liste. Pas encore lu : elle le dit ; lecture tombée : elle le dit et propose de recommencer. */
export function LohnZeile({ z, onOeffnen }) {
  const k = z.kette;
  if (!k) return z.laedt ? <li className="abn-zeile" data-ton="ruhig" data-karte="lohn"><span className="abn-satz" role="status">{tt("Lohn-Monat")}: {tt("wird geladen …")}</span></li>
    : z.fehler ? <li className="abn-zeile" data-ton="gelb" data-karte="lohn"><span className="abn-satz" role="alert">{tt("Lohn-Monat")}: {tt("nicht gelesen")}</span><ZnKnopf onClick={z.neu}>{tt("Erneut laden")}</ZnKnopf></li> : null;
  const ton = k.aktuell ? TON[k.aktuell.stand] : k.nichtGelesen.length ? "gelb" : "gut";
  return <li className="abn-zeile" data-ton={ton} data-karte="lohn"><button type="button" className="abn-auf" data-ablauf="lohn" onClick={onOeffnen}><span>{k.name} · {kopfVon(k)}</span></button><span className="abn-pfeil" aria-hidden="true" /></li>;
}

function Personen({ s }) {
  const [auf, setAuf] = useState(false), [alle, setAlle] = useState(false), l = alle ? s.personen : s.personen.slice(0, 10);
  if (!s.personen.length) return null;
  return <div>
    <button type="button" className="abn-link" aria-expanded={auf} data-geste="lohn-personen" onClick={() => setAuf(!auf)}>{tt(auf ? "Personen ausblenden" : "Wen es betrifft")} ({s.personen.length})</button>
    {auf ? <><ul className="abn-lohn-wer">{l.map((p, i) => <li key={`${p.maId || p.name}:${i}`}><span>{p.name}<small>{tt(p.text)}</small></span>{p.betrag != null ? <b>{euro(p.betrag)}</b> : null}</li>)}</ul>
      {s.personen.length > l.length ? <ZnKnopf data-art="text" onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({s.personen.length})</ZnKnopf> : null}</> : null}
  </div>;
}

/** @param oeffneSchirm(vue) la porte de navigation de l'app ; `darfSehen(vue)` : l'écran est-il dans le menu de cette personne ? */
export function LohnDetail({ z, zurueck, onZurueck, oeffneSchirm, darfSehen }) {
  const k = z.kette;
  if (!k) return null;
  const hin = (g) => { if (g.lohnSeg) lohnSegmentMerken(g.lohnSeg); oeffneSchirm(g.view); if (g.anker) zeigen([], { stelle: g.anker }); };
  const erster = k.aktuell && k.aktuell.id;
  return <>
    <ZnKnopf data-art="text" data-geste="abn-zurueck" onClick={onZurueck}>‹ {tt(zurueck)}</ZnKnopf>
    <div><h2>{k.name}</h2><p className="abn-klein">{k.geschlossen ? tt("Der Monat ist abgeschlossen") : `${tt("Gehalt am")} ${k.bis.split("-").reverse().join(".")}`} · {tt("Stand von")} {uhr(z.am)} {tt("Uhr")}{z.laedt ? `, ${tt("wird aktualisiert …")}` : z.fehler ? `, ${tt("nicht aktualisiert")}` : ""}</p></div>
    <span className="abn-weg" role="img" aria-label={`${k.schritte.filter((s) => s.stand === "fertig").length} ${tt("von")} ${k.schritte.length} ${tt("Schritten fertig")}`}>{k.schritte.map((s) => <i key={s.id} data-s={s.stand === "fertig" ? "fertig" : s.stand === "offen" || s.stand === "haengt" ? "jetzt" : "offen"} />)}</span>
    <ol className="abn-schritte abn-kasten" data-anker="abn.lohn">
      {k.schritte.map((s, i) => <li key={s.id} className="abn-schritt" data-schritt={s.id} data-s={s.stand === "fertig" ? "fertig" : s.id === erster ? "jetzt" : "offen"}>
        <span className="abn-nr" aria-hidden="true">{s.stand === "fertig" ? "✓" : i + 1}</span>
        <div className="abn-lohn-schritt">
          <div className="abn-oben"><b>{tt(s.name)}</b><ZnStand ton={TON[s.stand]}>{tt(s.wort)}</ZnStand></div>
          {s.grund.map((g) => <p key={g} className="abn-satz">{tt(g)}</p>)}
          {s.blockiert.length ? <p className="abn-satz">{k.laeuft ? tt(s.blockiert[0]) : <><b>{tt("Wartet auf")}:</b> {s.blockiert.map((b) => tt(b)).join(", ")}</>}</p> : null}
          {s.stand === "offen" || s.stand === "haengt" ? <p className="abn-klein">{tt("Dran")}: {s.beiMir ? tt("du") : wer(s.dran)}</p> : null}
          <Personen s={s} />
          {s.geste && darfSehen(s.geste.view) ? <ZnKnopf haupt={s.id === erster} data-geste={`lohn-${s.id}`} data-schirm={s.geste.view} onClick={() => hin(s.geste)}>{tt(s.geste.text)}</ZnKnopf> : null}
        </div>
      </li>)}
    </ol>
  </>;
}
