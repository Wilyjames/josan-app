// A6 · 23.12.2026 — INFO-STANDARD : Lage in einem Satz, höchstens fünf Fälle, jeder mit seinen sieben Antworten und seiner
// genauen Liste (../wirtschaftLage.js, ../zahlenLage.js). Nur Anzeige : Rentabilität, Monat, Eingang, Kosten-Zuordnung. Clé controlling:info_standard_1223, AUS par défaut.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import "./wirtschaftLageStil.js";

const ZUERST = 5;
const GRUPPE = { geld: "Das kostet Geld", unsicher: "Das macht die Zahlen unsicher", jetzt: "Heute noch zu machen", spaeter: "Zu wissen" };

const Zeile = ({ onClick, children }) => (onClick ? <button type="button" onClick={onClick}>{children}</button> : <div>{children}</div>);

/** Ohne Lesart keine Karte ; der Schirm zeigt dann seine bisherigen Kacheln. */
export default function InfoLage(p) { return p.lage ? <Lage {...p} /> : null; }

function Lage({ lage, drole, goto, oeffnen = null, titel = "WAS JETZT ZÄHLT", nackt = false, children = null }) {
  const [offen, setOffen] = useState(null), [alle, setAlle] = useState(false);
  const sicht = new Set(ansichtenVon(drole)), zeigen = alle ? lage.faelle : lage.faelle.slice(0, ZUERST), rest = lage.faelle.length - zeigen.length;
  const tun = (t) => (t.view ? goto(t.view, t.ziel) : oeffnen(t.baustelle));
  const darf = (t) => (t.view ? typeof goto === "function" && sicht.has(t.view) : !!t.baustelle && !!oeffnen);
  const inhalt = (<>
        <p className="wl-satz">{lage.satz}</p>
        {lage.stand && <p className="wl-stand">{lage.stand}</p>}
        {(lage.zahlen || []).length > 0 && <dl className="wl-zahlen">{lage.zahlen.map((z) => <div key={z.was}><dt>{tt(z.was)}</dt><dd>{z.wert}{z.von ? <small> {tt("von")} {z.von}</small> : null}</dd></div>)}</dl>}
        {lage.luecke && <p className="wl-stand" role="status">{lage.luecke}</p>}
        {!lage.faelle.length && lage.stand && !lage.luecke && <p className="wl-stand">{lage.ruhig || tt("Nichts zu tun: jede Baustelle hat Rechnung, Bestätigungen und Belege.")}</p>}
        {zeigen.map((f, i) => {
          const auf = offen === f.typ;
          return (
            <div key={f.typ}>
              {(i === 0 || zeigen[i - 1].gruppe !== f.gruppe) && <h3 className="wl-gruppe">{tt(GRUPPE[f.gruppe])}</h3>}
              <div className={"wl-fall" + (auf ? " wl-auf" : "")} data-typ={f.typ}>
                <button type="button" className="wl-kopf" aria-expanded={auf} onClick={() => setOffen(auf ? null : f.typ)}>
                  <b>{f.was}</b><span>{f.folge} · {f.seit}</span>
                </button>
                {darf(f.tun) ? <button type="button" className="btn wl-tun" onClick={() => tun(f.tun)}>{tt(f.tun.wort)}</button>
                  : <span className="wl-dran">{tt("dran")}: {tt(f.dran)}</span>}
                {auf && (
                  <div className="wl-mehr">
                    <dl>
                      <dt>{tt("Warum")}</dt><dd>{f.warum}</dd>
                      <dt>{tt("Wenn nichts passiert")}</dt><dd>{f.folge}</dd>
                      <dt>{tt("Wer")}</dt><dd>{tt(f.dran)}</dd>
                      <dt>{tt("Woher")}</dt><dd>{f.woher}</dd>
                    </dl>
                    {f.liste.length > 0 && (
                      <ul>
                        {f.liste.map((x, k) => (
                          <li key={k}><Zeile {...(oeffnen && x.baustelle ? { onClick: () => oeffnen(x.baustelle) } : {})}><b>{x.name || x.baustelle}</b><span>{x.text}</span>{x.wert ? <span className="wl-zahl">{x.wert}</span> : x.betrag != null && <span className="wl-zahl">{euro(x.betrag)}</span>}</Zeile></li>
                        ))}
                      </ul>)}
                  </div>)}
              </div>
            </div>);
        })}
        {(rest > 0 || alle) && lage.faelle.length > ZUERST && <button type="button" className="btn-ghost sm" onClick={() => setAlle(!alle)}>{alle ? tt("Nur die ersten fünf") : `${rest} ${tt(rest === 1 ? "weiterer Fall" : "weitere Fälle")}`}</button>}
        {children}
  </>);
  if (nackt) return <div className="wl" data-anker="statistik.wirtschaft-lage">{inhalt}</div>;   // liegt schon in einer Karte
  return (
    <section className="sec wl" data-anker="statistik.wirtschaft-lage">
      <div className="sec-h"><span className="sec-n">{secIkone("🚨")}</span><span className="sec-t">{tt(titel)}</span></div>
      <div className="sec-b">{inhalt}</div>
    </section>
  );
}
