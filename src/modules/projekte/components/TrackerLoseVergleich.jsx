// ============================================================
//  T51 · F6 (audit de ba-13, 12.11.2026, M1.ba-14) — les blocs du Cockpit qui manquaient (SPEC §1.4 l.91–95, §9.9) :
//    1) « Lose im Vergleich » (AD26:AU36) : Budget / Bezahlt / Rest / % Rest / Alarme par Los, plus la ligne Gesamt ;
//    2) un bloc par Los (lignes 39–55, +19 par Los) : titre, 6 KPI (B43…AO44), le graphique budget mensuel
//       (graphiques 2–5 : « Bezahlt im Monat » en barres, Rest, Alarmgrenze) et le Handlungsbedarf (top 3 + 1re RE offen).
//  PILOTÉ PAR LES PROPS SEULES, rien n'est recalculé ici :
//    stand   = trackerDaten.trackerStand(…)  → { param, lose[], cockpit, monate[] } (tracker.js) ;
//    bloecke = alarmZentrale.alarmZentrale(…) → un bloc par Los ; le Handlungsbedarf = alarmZentrale.handlungsbedarf(bloc), pur.
//  Lecture seule : aucun geste, aucune écriture. Monté par ba-04 dans TrackerCockpit, sous read_from["projekte:nachtrag_tracker"] = "an".
//  Couleurs (SPEC §7) : % Rest ≤ Alarm en rouge ; Alarme > 0 rouge, = 0 vert ; badges NT beantragen / nachfassen rouge plein,
//  NT einplanen ocre, Zahlung prüfen bleu clair, OK vert. Le mot du badge est toujours écrit : la couleur n'est jamais seule.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { euro, clean } from "../../../lib/format.js";
import { losFarbe } from "../trackerEinstellungen.js";
import { pct1 } from "../trackerDaten.js";
import { fixedDe } from "../tracker.js";
import { handlungsbedarf, firmaMit } from "../alarmZentrale.js";
import "./trackerStil.js";   // tracker.css + trackerLoseVergleich.css, posées dans <head> (MAX_ASSETS, train 37)

const zahl = (x) => (Number.isFinite(+x) ? +x : 0);
const monatKurz = (iso) => { const [y, m] = String(iso).split("-"); return `${m}.${String(y).slice(2)}`; };
/** X44 / X22 : les mots du statut d'un % Rest (le Cockpit répète la règle §4.1 : ≤ 0, ≤ Alarm, ≤ Warn). */
const statusWort = (anteil, param) => (anteil <= 0 ? "Erschöpft" : anteil <= zahl(param && param.alarm) + 1e-12 ? "Alarm" : anteil <= zahl(param && param.warn) + 1e-12 ? "Achtung" : "OK");
/** §7 l.628 : la teinte d'un badge du Handlungsbedarf. */
const badgeKlasse = (b) => (/beantragen|nachfassen/i.test(b) ? "alarm" : /einplanen|nicht im LV|RE fehlt/i.test(b) ? "achtung" : /zahlung|noch keine/i.test(b) ? "info" : "ok");

function Kpi({ label, wert, unter, testid }) {
  return (
    <div className="trk-kachel" data-testid={testid}>
      <div className="trk-k-label">{tt(label)}</div>
      <div className="trk-k-wert">{wert}</div>
      {unter ? <div className="trk-k-unter">{unter}</div> : null}
    </div>
  );
}

/** Graphiques 2–5 (§9.9 AY/BC/BG) : barres « Bezahlt im Monat », ligne Rest fin de mois, ligne Alarmgrenze. En €. */
// 04.12 (M11, M3 a) : l axe dit « 138 T€ », pas « 138.000,00 € » — la valeur exacte reste dans la Tabelle
const euroAchse = (v) => (Math.abs(v) >= 1000 ? `${Math.round(v / 1000).toLocaleString("de-DE")} T€` : `${Math.round(v).toLocaleString("de-DE")} €`);
const B0 = 640, H = 200, L = 64, R = 12, O = 10, U = 26;
// 04.12.2026 · M11 PROJEKT-FORMAT-1204 : la largeur du dessin suit son cadre (mesurée) — texte à sa taille, traits fins ;
// premier rendu (et rendu serveur) à 640, comme avant. Mise en forme seule.
function useBreite() {
  const [B, setB] = useState(B0);
  const rahmen = useRef(null);
  useEffect(() => {
    const el = rahmen.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (w > 0) setB(Math.max(300, w)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [B, rahmen];
}
function LosGrafik({ monate, i, farbe, testid }) {
  const [B, rahmen] = useBreite();
  const reihe = monate.map((m) => m.lose[i]).filter(Boolean);
  if (!reihe.length) return <div className="hint" data-testid={`${testid}-leer`}>{tt("Kein Projektbeginn — keine Monatsübersicht.")}</div>;
  const hi = Math.max(1, ...reihe.map((j) => Math.max(zahl(j.restEnde), zahl(j.bezahltNetto), zahl(j.alarmGrenze))));
  const lo = Math.min(0, ...reihe.map((j) => zahl(j.restEnde)));
  const n = reihe.length, breit = (B - L - R) / n;
  const x = (k) => L + breit * (k + 0.5);
  const y = (v) => O + ((hi - v) * (H - O - U)) / (hi - lo || 1);
  const rest = reihe.map((j, k) => `${k ? "L" : "M"}${x(k).toFixed(1)},${y(zahl(j.restEnde)).toFixed(1)}`).join(" ");
  const grenze = zahl(reihe[0].alarmGrenze);
  // au plus une étiquette de mois par ~48 px (7 au plus, comme avant à 640) ; la dernière seulement si elle a sa place
  const schritt = Math.max(1, Math.ceil(n / Math.max(2, Math.min(7, Math.floor((B - L - R) / 48)))));
  const proMonat = (B - L - R) / Math.max(1, n - 1);
  const letzteDa = ((n - 1) % schritt === 0) || (((n - 1) % schritt) * proMonat >= 40);
  return (
    <div className="trk-kurve" data-testid={testid} ref={rahmen}>
      <div className="trk-legende" aria-hidden="true">
        <span><svg width="14" height="10"><rect width="14" height="10" fill={farbe} opacity="0.55" /></svg>{tt("Bezahlt im Monat")}</span>
        <span><svg width="22" height="8"><line x1="0" y1="4" x2="22" y2="4" stroke={farbe} strokeWidth="2.5" /></svg>{tt("Rest")}</span>
        <span><svg width="22" height="8"><line x1="0" y1="4" x2="22" y2="4" className="trk-alarm" /></svg>{tt("Alarmgrenze")}</span>
      </div>
      <svg viewBox={`0 0 ${B} ${H}`} role="img" aria-label={tt("Budget je Monat: bezahlt im Monat, Rest und Alarmgrenze, in Euro netto")}>
        {[0, 0.5, 1].map((t) => { const v = lo + (hi - lo) * t; return <g key={t}><line className="trk-gitter" x1={L} x2={B - R} y1={y(v)} y2={y(v)} /><text x={L - 6} y={y(v) + 4} textAnchor="end">{euroAchse(v)}</text></g>; })}
        <line className="trk-achse" x1={L} x2={B - R} y1={y(0)} y2={y(0)} />
        {reihe.map((j, k) => { const v = zahl(j.bezahltNetto); return v > 0 ? <rect key={k} x={x(k) - breit * 0.3} width={breit * 0.6} y={y(v)} height={Math.max(0, y(0) - y(v))} fill={farbe} opacity="0.55" /> : null; })}
        <line className="trk-alarm" x1={L} x2={B - R} y1={y(grenze)} y2={y(grenze)} />
        <path d={rest} fill="none" stroke={farbe} strokeWidth="2.5" strokeLinejoin="round" />
        {monate.map((m, k) => (k % schritt === 0 || (k === n - 1 && letzteDa)) && <text key={m.monat} x={x(k)} y={H - 8} textAnchor="middle">{monatKurz(m.monat)}</text>)}
      </svg>
      <details data-testid={`${testid}-tabelle`}>
        <summary className="trk-tabelle-k">{tt("Tabelle")}</summary>
        <div className="table-scroll">
          <table className="tbl trk-tbl">
            <thead><tr><th>{tt("Monat")}</th><th className="r">{tt("Bezahlt im Monat")}</th><th className="r">{tt("Rest")}</th><th className="r">{tt("Alarmgrenze")}</th></tr></thead>
            <tbody>
              {reihe.map((j, k) => (
                <tr key={monate[k].monat}><td>{monatKurz(monate[k].monat)}</td><td className="r tnum">{euro(j.bezahltNetto)}</td><td className="r tnum">{euro(j.restEnde)} ({pct1(j.restAnteil)})</td><td className="r tnum">{euro(j.alarmGrenze)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

function HbZeile({ z, testid, onErfassen = null }) {
  const k = badgeKlasse(z.badge);
  return (
    <li className={`trk-hb trk-hb-${k}`} data-testid={testid}>
      <div className="trk-hb-kopf"><span className="trk-hb-text">{z.zeile1}</span> <span className={`trk-st trk-st-${k}`} data-testid={`${testid}-badge`}>{tt(z.badge)}</span></div>
      <div className="trk-k-unter">{z.zeile2}</div>
      {onErfassen && z.erfassen && <button type="button" className="btn-ghost sm" style={{ minHeight: 44, marginTop: 6 }} data-testid={`${testid}-erfassen`} onClick={() => onErfassen(z.erfassen)}>{tt("Leistungsnachweis erfassen")}</button>}
    </li>
  );
}

export default function TrackerLoseVergleich({ projekt = {}, stand, bloecke = [], onErfassen = null }) {
  const [losAuf, setLosAuf] = useState(() => new Set());   // 04.12 (M11, accord M3) : au téléphone chaque Los est replié · P1 23.12 : avant le retour vide, sinon l'écran casse quand le premier LV arrive
  if (!stand || !Array.isArray(stand.lose) || !stand.lose.length) {
    return <div className="hint" data-testid="trk-vergleich-leer">{tt("Noch keine Tracker-Daten (kein LV importiert).")}</div>;
  }
  const P = stand.param || {};
  const lose = (projekt && projekt.lose) || [];
  const monate = stand.monate || [];
  const c = stand.cockpit || {};
  const firma = (bloecke[0] && bloecke[0].parameter && bloecke[0].parameter.firma) || clean(projekt.vertrag && projekt.vertrag.auftraggeber) || tt("Auftraggeber");
  const rot = (anteil, budget) => budget > 0 && anteil <= zahl(P.alarm) + 1e-12;
  const name = (t, i) => { const l = lose.find((x) => x && x.id === t.losId) || {}; return { l, kurz: clean(l.kurz) || (clean(l.projektNr) ? `Los ${clean(l.projektNr)}` : `Los ${i + 1}`), farbe: losFarbe(l, i) }; };
  const alarme = stand.lose.reduce((s, t) => s + zahl(t.kpi.posAlarm), 0);
  return (
    <div data-testid="trk-vergleich">
      <h3 className="trk-titel">{tt("Lose im Vergleich")}</h3>
      <div className="table-scroll tbl-karten">   {/* M11 04.12 PROJEKT-FORMAT-1204 : cartes étiquetées sous 620 px (data-lbl) */}
        <table className="tbl trk-tbl tbl-karten" data-testid="trk-vergleich-tabelle">
          <thead><tr><th>{tt("Los")}</th><th className="r">{tt("Budget")}</th><th className="r">{tt("Bezahlt")}</th><th className="r">{tt("Rest")}</th><th className="r">{tt("% Rest")}</th><th className="r">{tt("Alarme")}</th></tr></thead>
          <tbody>
            {stand.lose.map((t, i) => {
              const { kurz, farbe } = name(t, i); const k = t.kpi;
              return (
                <tr key={t.losId} data-testid={`trk-vergleich-${t.losId}`}>
                  <td data-lbl={tt("Los")}><span className="trk-punkt" style={{ background: farbe }} aria-hidden="true" />{kurz}</td>
                  <td data-lbl={tt("Budget")} className="r tnum">{euro(k.budget)}</td>
                  <td data-lbl={tt("Bezahlt")} className="r tnum">{euro(k.bezahltNetto)}</td>
                  <td data-lbl={tt("Rest")} className="r tnum">{euro(k.restNetto)}</td>
                  <td data-lbl={tt("% Rest")} className={`r tnum${rot(k.restAnteil, k.budget) ? " trk-rot" : ""}`} data-testid="trk-vergleich-anteil">{pct1(k.restAnteil)}</td>
                  <td data-lbl={tt("Alarme")} className={`r tnum ${k.posAlarm > 0 ? "trk-rot" : "trk-gruen"}`} data-testid="trk-vergleich-alarme">{k.posAlarm}</td>
                </tr>
              );
            })}
            <tr className="trk-summe" data-testid="trk-vergleich-gesamt">
              <td data-lbl={tt("Los")}>{tt("Gesamt")}</td>
              <td data-lbl={tt("Budget")} className="r tnum">{euro(c.budget)}</td>
              <td data-lbl={tt("Bezahlt")} className="r tnum">{euro(c.bezahltNetto)}</td>
              <td data-lbl={tt("Rest")} className="r tnum">{euro(c.restNetto)}</td>
              <td data-lbl={tt("% Rest")} className={`r tnum${rot(zahl(c.restAnteil), zahl(c.budget)) ? " trk-rot" : ""}`} data-testid="trk-vergleich-anteil">{pct1(c.restAnteil)}</td>
              <td data-lbl={tt("Alarme")} className={`r tnum ${alarme > 0 ? "trk-rot" : "trk-gruen"}`} data-testid="trk-vergleich-alarme">{alarme}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {stand.lose.map((t, i) => {
        const { l, kurz, farbe } = name(t, i); const k = t.kpi;
        const bloc = bloecke.find((b) => b && b.id === t.losId);
        const hb = bloc ? handlungsbedarf(bloc) : null;
        const id = `trk-losblock-${t.losId}`;
        return (
          <section key={t.losId} className={"trk-losblock" + (losAuf.has(t.losId) ? " auf" : "")} style={{ borderLeftColor: farbe }} data-testid={id}>
            <h3 className="trk-titel trk-los-titel"><span className="trk-punkt" style={{ background: farbe }} aria-hidden="true" />{`${kurz} · ${clean(t.titel) || clean(l.titel)}`}</h3>{/* 04.12 (M11, M3 a) : plus de « ■ » ni de MAJUSCULES — le point de couleur du Los */}
            <button type="button" className="btn-ghost sm trk-los-zeigen no-print" aria-expanded={losAuf.has(t.losId)} onClick={() => setLosAuf((o) => { const n = new Set(o); if (n.has(t.losId)) n.delete(t.losId); else n.add(t.losId); return n; })}>{tt(losAuf.has(t.losId) ? "Los einklappen" : "Los anzeigen")} · {pct1(k.restAnteil)} {tt("Rest")} · {k.posAlarm} {tt(k.posAlarm === 1 ? "Alarm" : "Alarme")}</button>
            <div className="trk-k-unter">{clean(l.projektNr) ? `${tt("Projekt")} ${clean(l.projektNr)} · ` : ""}{tt("nur")} {firmaMit("vom", firma)} {tt("bezahlte Rechnungen werden abgezogen")}</div>
            <div className="trk-kacheln">
              <Kpi testid={`${id}-budget`} label="Budget netto" wert={euro(k.budget)} />
              <Kpi testid={`${id}-bezahlt`} label={(firma === "Auftraggeber" ? tt("Bezahlt vom Auftraggeber") : `${tt("Bezahlt von")} ${firma}`)} wert={euro(k.bezahltNetto)} unter={`${fixedDe(k.lnBezahlt)} ${tt(k.lnBezahlt === 1 ? "bezahlter LN" : "bezahlte LN")}`} />
              <Kpi testid={`${id}-rest`} label="Rest-Budget" wert={euro(k.restNetto)} />
              <Kpi testid={`${id}-anteil`} label="% Rest-Budget" wert={pct1(k.restAnteil)} unter={`${tt("Status")}: ${tt(statusWort(k.restAnteil, P))}`} />
              <Kpi testid={`${id}-re-offen`} label="Rechnungen offen" wert={euro(k.reOffenNetto)} />
              <Kpi testid={`${id}-alarm`} label="Positionen im Alarm" wert={String(k.posAlarm)} unter={`${tt("NT-Vorschlag netto")} ${euro(k.ntVorschlagEur)}`} />
            </div>
            <div className="trk-losblock-unten">
              <LosGrafik monate={monate} i={i} farbe={farbe} testid={`${id}-grafik`} />
              <div data-testid={`${id}-hb`}>
                <h4 className="trk-k-label">{tt("Handlungsbedarf")}</h4>
                {hb ? (
                  <ul className="trk-hb-liste">
                    {hb.positionen.map((z, n) => <HbZeile key={n} z={z} testid={`${id}-hb-${n + 1}`} />)}
                    <HbZeile z={hb.rechnung} testid={`${id}-hb-rechnung`} onErfassen={onErfassen && ((x) => onErfassen(t.losId, x))} />
                  </ul>
                ) : <div className="hint" data-testid={`${id}-hb-leer`}>{tt("Keine Alarm-Zentrale für dieses Los.")}</div>}
              </div>
            </div>
          </section>
        );
      })}
      <div className="hint trk-fuss" data-testid="trk-vergleich-fuss">{tt("Statusfarben: Rot = Alarm · Ocker = Achtung · Grün = OK · alle Beträge netto")}</div>
    </div>
  );
}
