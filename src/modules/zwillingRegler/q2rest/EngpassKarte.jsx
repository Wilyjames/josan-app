// ============================================================
//  Z1 · N3 « reste Q2 », contre-audit 6.A1 (13.12.2026) — LA CARTE « ENGPASS JE TRÄGER » (clé n3:q2_reste_1213 ; la clé se
//  lit chez l'appelant — AblaufKontrolle.jsx ; AUS : jamais montée). Visible de la Leitung seule (Geschäftsführung,
//  Administrator : ceux qui voient le Leitstand), jugée sur le profil PRINCIPAL ; un autre profil : rien n'est rendu ni lu.
//  Les titulaires qui tiennent le plus d'étapes ouvertes : combien, combien en retard, la plus ancienne, ce qui attend
//  derrière (Abläufe, Folgeschritte, heures d'attente), absent ou non. « Vertretung vorschlagen » = un lien vers la page des
//  Vertretungen et une phrase d'indice — aucune réattribution automatique.
//  Pièces premium du Zwilling (jetons de la maison, clair et sombre), de 390 à 2560 px ; aucun <select>, aucun champ date.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { tt } from "../../../i18n.js"; import { zahlOderStrich } from "../../../lib/planUngelesen.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { zuSchirm } from "../../suche/ziel.js";
import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpListe, ZpZeile, ZpStatus, ZpAktion, ZpLeer, ZpFehler, ZpFuss } from "../premium/Teile.jsx";
import { engpassLesen, engpassDarf, traegerName, traegerUnter, wartenText, aeltesterText, blockiertText, vertretungText, traegerTon, engpassSatz } from "./engpassTraeger.js";

const ZEIGEN = 5;
const CSS = `
.n3ep-rang{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:999px;font-size:var(--fs-sm);font-weight:750;font-variant-numeric:tabular-nums;background:var(--st-warn-fl);color:var(--st-warn)}
.n3ep-rang[data-ton=gefahr]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.n3ep-werte{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0;padding:0;list-style:none;font-size:var(--fs-sm);color:var(--tx-body)}
.n3ep-werte li{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:0 5px;max-width:100%;min-width:0;overflow-wrap:break-word}
.n3ep-werte b{font-size:var(--fs-md);font-weight:750;font-variant-numeric:tabular-nums;color:var(--tinte)}
.n3ep-werte b[data-ton=gefahr]{color:var(--st-gefahr)}
.n3ep-alt{margin:6px 0 0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted);overflow-wrap:anywhere}
.n3ep-alt strong{color:var(--tx-body);font-weight:650}
.n3ep-vertr{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;margin-top:10px;padding:10px 12px;border:1px dashed var(--linie);border-radius:12px;background:var(--grund);min-width:0}
.n3ep-vertr p{margin:0;flex:1 1 16rem;min-width:0;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.n3ep-rechts{display:flex;flex-direction:column;align-items:flex-end;gap:4px}
@container zp (max-width:640px){.n3ep-rechts{align-items:flex-start}.n3ep-vertr{padding:10px}}
`;

function Traeger({ t, rang }) {
  const ton = traegerTon(t);
  const hinweis = vertretungText(t);
  const zuVertretungen = () => { try { zuSchirm("tagesberichte_team", "vertretung"); } catch { /* hors coque : rien */ } };
  return (
    <ZpZeile erst={rang === 1} vorne={<span className="n3ep-rang" data-ton={ton} aria-hidden="true">{rang}</span>}
      titel={tt(traegerName(t))} meta={tt(traegerUnter(t))} data-traeger={t.schluessel} data-art={t.art}
      rechts={(
        <div className="n3ep-rechts">
          {Number(t.verspaetet) > 0 ? <ZpStatus stand="gefahr">{`${t.verspaetet} ${tt("über der Frist")}`}</ZpStatus> : <ZpStatus stand="warn">{tt("in Frist")}</ZpStatus>}
          {t.abwesend ? <ZpStatus stand="gefahr">{tt("heute abwesend")}</ZpStatus> : null}{t.engpass ? <ZpStatus stand="warn">{tt("Engpass zuerst")}</ZpStatus> : null}
        </div>
      )}
      mehr={(
        <>
          <ul className="n3ep-werte" aria-label={tt("Kennzahlen")}>
            <li><b>{zahlOderStrich(t.offen)}</b>{tt(Number(t.offen) === 1 ? "offener Schritt" : "offene Schritte")}</li>
            <li><b data-ton={Number(t.max_tage) > 0 ? "gefahr" : undefined}>{zahlOderStrich(t.max_tage)}</b>{tt(Number(t.max_tage) === 1 ? "Tag größter Verzug" : "Tage größter Verzug")}</li>
            <li>{tt("Dahinter")}: <b>{tt(blockiertText(t))}</b></li>
            <li>{tt("Wartezeit")}: <b>{tt(wartenText(t.wartestunden))}</b></li>
          </ul>
          {t.aeltester ? <p className="n3ep-alt"><strong>{tt("Ältester Schritt")}:</strong> {t.aeltester.titel || tt("Ohne Titel")} — {tt(aeltesterText(t.aeltester))}</p> : null}
          <div className="n3ep-vertr" data-anker="zwilling.engpass.vertretung">
            <p>{hinweis ? tt(hinweis) : tt("Keine anwesende Vertretung eingetragen — eine Vertretung kann auf der Seite „Vertretung“ eingetragen werden.")}</p>
            <ZpAktion art="sek" data-geste="vertretung-vorschlagen" onClick={zuVertretungen}>{tt("Vertretung vorschlagen")}</ZpAktion>
          </div>
        </>
      )} />
  );
}

/** @param {{ lesen?: Function, start?: object, drole?: string }} props — `lesen`/`start`/`drole` : bancs et scène */
export default function EngpassKarte({ lesen = engpassLesen, start = null, drole = null, glied = null }) {   // glied : N3 ligne 24
  const rolle = drole != null ? drole : (() => { try { const a = verlaufAkteur(); return (a && a.drole) || ""; } catch { return ""; } })();
  const darf = engpassDarf(rolle);
  const [d, setD] = useState(start);
  const [alle, setAlle] = useState(false);
  const laden = useCallback(async () => { setD(await lesen({ drole: rolle })); }, [lesen, rolle]);
  useEffect(() => {
    if (!darf || start) return undefined;
    let lebt = true;
    Promise.resolve().then(() => lesen({ drole: rolle })).then((r) => { if (lebt) setD(r); });
    return () => { lebt = false; };
  }, [darf, lesen, start, rolle]);
  if (!darf) return null;
  const liste = traegerNachEngpass(d && !d.fehler && Array.isArray(d.traeger) ? d.traeger : [], glied);   // N3 ligne 24 : le profil du goulot d'abord
  const sicht = alle ? liste : liste.slice(0, ZEIGEN);
  const spaet = liste.reduce((s, t) => s + (Number(t.verspaetet) || 0), 0);
  const weg = liste.filter((t) => t.abwesend).length;
  return (
    <Zp anker="zwilling.engpass_traeger">
      <style>{CSS}</style>
      <ZpKarte labelledby="n3ep-t" ton={spaet ? "gefahr" : undefined}>
        <ZpKopf marke={tt("Zwilling · Abläufe")} titel={tt("Engpass je Träger")} id="n3ep-t"
          satz={d && !d.fehler ? tt(engpassSatz(d)) : tt("Wer hält die meisten offenen Ablauf-Schritte — und was wartet dahinter.")}
          zahl={d && !d.fehler ? { wert: String(d.schritte || 0), label: tt(Number(d.schritte) === 1 ? "offener Schritt" : "offene Schritte"), ton: spaet ? "gefahr" : "ok" } : null} />
        {!d ? <ZpLeer neutral titel={tt("Engpässe werden ermittelt …")} /> : null}
        {d && d.fehler ? <ZpFehler titel="Die Engpässe konnten nicht ermittelt werden." text={tt("Die Ablauf-Kontrolle oben bleibt davon unberührt.")} onErneut={laden} /> : null}
        {d && !d.fehler && !liste.length ? <ZpLeer titel={tt("Kein Engpass.")} text={tt("Kein offener Ablauf-Schritt wartet auf jemanden.")} anker="zwilling.engpass.ruhe" /> : null}
        {liste.length ? (
          <>
            <ZpZahlen label={tt("Überblick")}>
              <ZpZahl label={tt("Träger mit offenen Schritten")} wert={liste.length} />
              <ZpZahl label={tt("Schritte über der Frist")} wert={spaet} ton={spaet ? "gefahr" : "ok"} />
              <ZpZahl label={tt("Träger heute abwesend")} wert={weg} ton={weg ? "gefahr" : "ok"} />
            </ZpZahlen>
            <ZpListe label={tt("Engpass je Träger")}>{sicht.map((t, i) => <Traeger key={t.schluessel || i} t={t} rang={i + 1} />)}</ZpListe>
            {liste.length > ZEIGEN ? <ZpAktion art="sek" breit data-geste="alle-traeger" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : `Alle ${liste.length} zeigen`)}</ZpAktion> : null}
          </>
        ) : null}
        {d && !d.fehler ? <ZpFuss>{tt("Träger = die Person der Aufgabe, sonst die Hauptperson der Funktion des Schritts, sonst das Profil. „Vertretung vorschlagen“ öffnet nur die Seite der Vertretungen — es wird nichts umverteilt.")}</ZpFuss> : null}
      </ZpKarte>
    </Zp>
  );
}
import { traegerNachEngpass } from "./engpassFuehrt.js";   // Z1 N3 (13.12) ligne 24
