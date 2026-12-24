// ============================================================
//  t7 · Q5 (13.12.2026) — lignes 332, 336, 337 : la carte « Monat · Soll-Kaskade · Monatsschleife » sous le Leitstand.
//  Clé zwilling:q5_t7_1213 (AUS : rien n'est rendu, l'écran d'hier au caractère près). Calculs : q5t7/tempo.js (pur).
//  Elle ne lit que ce que le Leitstand a déjà lu (useLeitstandDaten) : aucune lecture neuve, aucune saisie.
//  Le seul geste — reprendre la proposition comme Soll général — passe par zwilling_leitstand_soll_setzen (droit vérifié
//  côté serveur) et n'est offert qu'à qui peut régler (darf). Rien n'est appliqué seul.
// ============================================================
import { leerSatz, QUELLE as GELESEN } from "../../../lib/planUngelesen.js"; import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { schalterAn } from "../../../data/backendFlag.js"; import { planTagUngelesen } from "../../../lib/planUngelesen.js";
import { ketteVoll, wochenMessenVoll, anteileAusHistorie, sollJeGliederVoll } from "../leitstand/kette.js";
import { zeitraumFenster } from "../leitstand/ausnahmen.js";
import { istStandard } from "../eineSeite/sollZieleRein.js"; import { leitstandPorten, refusText } from "../leitstand/laden.js";
import { Q5_T7_SCHALTER, monatsTempo, sollKaskade, monatsLernen } from "./tempo.js"; import { eineQuelleAn, engpassEinheitlich, ENGPASS_REGEL } from "../quelle/zahlenQuelle1216.js"; import { chiffresC1217An } from "../../../lib/hotfixChiffresC1217.js"; import { nurAnsehen } from "../../../lib/planspielRecht1223.js";

export const q5t7An = () => { try { return schalterAn(Q5_T7_SCHALTER) === true; } catch { return false; } };

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const std = (h) => (h == null ? "—" : `${NF.format(h)} Std.`);
const pz = (a) => (a == null ? "—" : `${NF.format(Math.round(a * 1000) / 10)} %`);
const pkt = (p) => (p == null ? "—" : `${p > 0 ? "+" : p < 0 ? "−" : "±"}${NF.format(Math.abs(p))} Pkt.`);
const isoVonWoche = (w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m ? isoDay(m) : ""; };
const QUELLE = { leitung: "von der Leitung gesetzt", vertrag: "aus dem Vertrag", gesamt: "aus dem Gesamt-Soll", historie: "aus den besten Wochen", start: "Startwert", standard: "Standardwert" };
const ART = { erstes: "Erstes Gesamt-Soll", anziehen: "Soll anziehen", zuruecknehmen: "Soll zurücknehmen" };

const CSS = `
.zq7.tb-modul[data-design]{display:flex;flex-direction:column;gap:var(--tbd-s4);margin:var(--tbd-s4) 0 0;max-width:none;min-width:0;padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);box-shadow:var(--tbd-schatten);container-type:inline-size;container-name:zq7}
.zq7 *{box-sizing:border-box}
.zq7-ueber{margin:0;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-gold-tief)}
.zq7 h2{margin:2px 0 0;font-size:var(--tbd-t-xl);font-weight:700;letter-spacing:-.01em;color:var(--tbd-ink)}
.zq7 h3{margin:0;font-size:var(--tbd-t-sm);font-weight:700;color:var(--tbd-ink)}
.zq7 p{margin:4px 0 0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-body);overflow-wrap:anywhere}
.zq7-drei{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3)}
@container zq7 (min-width:900px){.zq7-drei{grid-template-columns:repeat(3,minmax(0,1fr))}}
.zq7-teil{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg)}
.zq7-liste{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none;min-width:0}
.zq7-liste li{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px var(--tbd-s3);min-width:0;padding:6px 0;border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zq7-liste li:first-child{border-top:0}
.zq7-liste li>span{min-width:0;overflow-wrap:anywhere}
.zq7-liste li>b{font-weight:700;font-variant-numeric:tabular-nums;color:var(--tbd-ink);white-space:nowrap}
.zq7-liste li small{display:block;width:100%;font-size:var(--fs-xs);color:var(--tbd-muted)}
.zq7-zahl{font-size:var(--tbd-t-xl);font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums;color:var(--tbd-ink)}
.zq7-zahl[data-ton=ok]{color:var(--tbd-ok)}.zq7-zahl[data-ton=warn]{color:var(--tbd-warn)}.zq7-zahl[data-ton=gefahr]{color:var(--tbd-gefahr)}
.zq7-klein{font-size:var(--fs-xs);line-height:1.35;color:var(--tbd-muted);overflow-wrap:anywhere}
.zq7-vorschlag{display:flex;flex-direction:column;gap:var(--tbd-s2);padding:var(--tbd-s3);border:1px solid color-mix(in oklab,var(--tbd-gold-tief) 40%,var(--tbd-line-weich));border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zq7-knopf{align-self:flex-start;min-height:40px;padding:0 var(--tbd-s4);border:0;border-radius:999px;background:var(--tbd-ink);color:var(--tbd-card);font:inherit;font-size:var(--tbd-t-sm);font-weight:650;cursor:pointer;max-width:100%;white-space:normal;text-align:left}
.zq7-knopf:disabled{opacity:.55;cursor:default}
.zq7-knopf:focus-visible{outline:2px solid var(--tbd-ring);outline-offset:2px}
.zq7-meldung[data-fehler=ja]{color:var(--tbd-gefahr)}
`;

/** La carte, PURE (captures, bancs) : `daten` = ce que le Leitstand a lu ; `heute` AAAA-MM-JJ. */
export function TempoKarteAnsicht({ daten, heute, darf = false, porten = null, neu = () => {} }) {
  const P = useMemo(() => porten || leitstandPorten(), [porten]);
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const x = useMemo(() => {
    if (!daten) return null;
    const zeilen = daten.historie ? daten.historie.zeilen : [];
    const tempo = monatsTempo(zeilen, { heute });
    const serverSoll = daten.soll ? daten.soll.soll : [];
    const g = (serverSoll || []).find((s) => s && s.ziel === "gesamt" && s.einheit === "anteil");
    const gesamt = g ? { wert: Number(g.wert), quelle: istStandard(g) ? "standard" : "leitung" } : null;
    let einsaetze = [], gemessen = null, kette = null, tagGanz = null;   // tagGanz (A1, 24.12) : TOUTES les Schichten d'aujourd'hui, aussi celles qui tournent encore ; avant : « Heute ist keine Schicht geplant » jusqu'à la fin de la première
    if (Array.isArray(daten.weeks)) {
      const f = zeitraumFenster("woche", heute);
      const woche = daten.weeks.filter((w) => isoVonWoche(w) === f.montag); tagGanz = wochenMessenVoll(woche, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: heute, stand: daten.stand, ganzeWoche: true }).einsaetze;
      const v = ketteVoll(woche, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: f.bis, stand: daten.stand, vorschau: false, ...(eineQuelleAn() ? { wahr: daten.wahr || null, historie: daten.historie } : {}) });   /* FIX-CHIFFRES 16.12 (audit 4, 1.2) : la même mesure que le Leitstand ; AUS : comme hier */
      einsaetze = v.einsaetze || []; gemessen = v.gemessen || null; kette = v.kette || null;
    }
    const soll = sollJeGliederVoll(serverSoll, anteileAusHistorie(zeilen), { gemessen });
    const jetzt = tempo.find((m) => !m.abgeschlossen) || null;
    const eU = chiffresC1217An() ? engpassEinheitlich(kette, soll) : undefined;   // C8 17.12 (hotfix:chiffres_c_1217) : LE goulot du Leitstand (lot 10) ; AUS : absent, la ligne d'hier
    return { tempo, kaskade: sollKaskade({ gesamt, monat: jetzt, soll, einsaetze, tagGanz, heute }), lernen: monatsLernen(zeilen, { gesamt, heute }), ...(eU !== undefined ? { engpassU: eU } : {}) };
  }, [daten, heute]);
  if (!x) return null;
  const { tempo, kaskade: k, lernen: l, engpassU: eU } = x;
  const monate = tempo.slice(-3);

  const uebernehmen = async () => {
    if (!l || !l.vorschlag) return;
    setLaeuft(true); setMeldung(null);
    try {
      const r = await P.sollSetzen({ ziel: "gesamt", geste: "ersetzen", wert: l.vorschlag.wert, einheit: "anteil", abgeleitet: l.schwelle == null ? null : { wert: l.schwelle, quelle: "historie" } });
      if (r && r.fehler) setMeldung({ fehler: true, text: tt(refusText(r)) });
      else { setMeldung({ fehler: false, text: tt("Gesamt-Soll gespeichert.") }); neu(); }
    } catch { setMeldung({ fehler: true, text: tt("Das Soll wurde nicht gespeichert. Bitte später erneut versuchen.") }); }
    finally { setLaeuft(false); }
  };

  return (
    <section className="tb-modul zq7" data-design="ja" data-anker="zwilling.leitstand.monat" aria-label={tt("Monat, Soll-Kaskade und Monatsschleife")}>
      <style>{CSS}</style>
      <header>
        <p className="zq7-ueber">{tt("Die langsamen Takte")}</p>
        <h2>{tt("Monat · Soll-Kaskade · Monatsschleife")}</h2>
        <p>{tt("Wie viel der beauftragten Stunden im Monat ankommt, wie das Gesamt-Soll bis zur Schicht heruntergeht, und was der Monat gelehrt hat.")}</p>
      </header>
      <div className="zq7-drei">
        <div className="zq7-teil" data-teil="monat">
          <h3>{tt("Tempo des Unternehmens")}</h3>
          {monate.length ? (
            <ul className="zq7-liste">
              {monate.map((m) => (
                <li key={m.monat} data-monat={m.monat} data-abgeschlossen={m.abgeschlossen ? "ja" : "nein"}>
                  <span>{tt(m.name)}{m.abgeschlossen ? "" : ` · ${tt("läuft")}`}</span>
                  <b>{pz(m.anteil)}</b>
                  <small>{`${std(m.erreicht_h)} ${tt("von")} ${std(m.beauftragt_h)} ${tt("bis")} „${tt(m.bisLabel || "—")}“ · ${m.wochen} ${tt(m.wochen === 1 ? "Woche" : "Wochen")}`}</small>
                </li>
              ))}
            </ul>
          ) : <p>{tt(daten.historie ? "Noch keine abgeschlossene Woche gespeichert — keine Zahl wird geschätzt." : "Die gespeicherten Wochen sind nicht gelesen — keine Zahl wird geschätzt.")}</p>}
          {monate.length && !monate[monate.length - 1].bilanzGemessen
            ? <p className="zq7-klein" data-ehrlich="bilanz">{tt("Die Bilanz zählt hier nicht mit: Das Tempo reicht bis zum letzten Schritt mit Stunden.")}</p> : null}
        </div>

        <div className="zq7-teil" data-teil="kaskade">
          <h3>{tt("Das Soll geht herunter")}</h3>
          {k ? (
            <ul className="zq7-liste">
              <li data-stufe="gesamt"><span>{tt("Gesamt-Soll")}</span><b>{pz(k.gesamt.wert)}</b><small>{tt(QUELLE[k.gesamt.quelle] || "Startwert")}{k.unternehmen.bisLabel ? ` · ${tt("bis")} „${tt(k.unternehmen.bisLabel)}“` : ""}</small></li>
              <li data-stufe="monat"><span>{tt("Monat")}{k.unternehmen.monatName ? ` · ${tt(k.unternehmen.monatName)}` : ""}</span><b>{std(k.unternehmen.soll_h)}</b><small>{k.unternehmen.beauftragt_h == null ? tt("Für diesen Monat ist noch keine fertige Woche gespeichert.") : `${tt("Ist bisher")} ${std(k.unternehmen.ist_h)} ${tt("von")} ${std(k.unternehmen.beauftragt_h)}`}</small></li>
              {k.projekte.slice(0, 4).map((p) => (
                <li key={p.baustelle} data-stufe="projekt"><span>{tt("Ganze Woche")} · {p.baustelle}</span><b>{std(p.soll_h)}</b><small>{`${tt("von")} ${std(p.beauftragt_h)} ${tt("im Wochenplan")}`}</small></li>
              ))}
              {k.tag.basis_h > 0 && k.tag.profile.length ? k.tag.profile.map((p) => (
                <li key={p.nr} data-stufe="tag" data-glied={p.nr}><span>{tt("Ziel heute")} · {tt(p.label)}</span><b>{std(p.soll_h)}</b><small>{`${tt(DROLE_LABEL[p.profil] || p.profil)} · ${pz(p.anteil)} ${tt("von")} ${std(k.tag.basis_h)}`}</small></li>
              )) : <li data-stufe="tag"><span>{tt("Heute")}</span><b>—</b><small>{tt(planTagUngelesen([]) ? "Der Plan von heute ist nicht gelesen." : leerSatz("Heute ist keine Schicht geplant.", GELESEN.plan))}</small></li>}
              <li data-stufe="schicht"><span>{tt("Schichten bestätigen")}</span><b>{k.schicht.mussBestaetigt == null || !k.schicht.schichten ? "—" : `${k.schicht.bestaetigt} / ${k.schicht.mussBestaetigt}`}</b>
                <small>{!k.schicht.schichten ? tt(planTagUngelesen([]) ? "Der Plan von heute ist nicht gelesen." : leerSatz("Heute ist keine Schicht geplant.", GELESEN.plan)) : k.schicht.fehlen ? `${tt("Es fehlen")} ${k.schicht.fehlen} ${tt(k.schicht.fehlen === 1 ? "Bestätigung" : "Bestätigungen")} ${tt("für heute")}` : tt("Für heute erreicht")}</small></li>
            </ul>
          ) : <p>{tt("Noch kein Soll — weder gesetzt noch ableitbar.")}</p>}
        </div>

        <div className="zq7-teil" data-teil="lernen">
          <h3>{tt("Was der Monat gelehrt hat")}</h3>
          {l ? (
            <>
              <ul className="zq7-liste">
                {l.monate.slice(-2).map((m) => (
                  <li key={m.monat} data-monat={m.monat}><span>{tt(m.name)}</span><b>{pz(m.ist)}</b>
                    <small>{m.prognose == null ? tt("Keine Prognose: weniger als zwei Wochen davor.") : `${tt("Prognose")} ${pz(m.prognose)} · ${pkt(m.abweichung_pkt)} · ${tt(m.getroffen ? "getroffen" : "verfehlt")}`}</small></li>
                ))}
                <li data-stufe="schwelle"><span>{tt("Erreichbar heute")}</span><b>{pz(l.schwelle)}</b><small>{tt(l.schwelleAus >= 2 && l.schwelleAus < 4 ? `aus ${l.schwelleAus} Wochen` : "Mitte der vier besten der letzten zwölf Wochen")}</small></li>
              </ul>
              {eU !== undefined ? (eU ? <p className="zq7-klein" data-engpass={eU.nr} data-regel={eU.regel}>{`${tt("Engpass")}: „${tt(eU.label)}“ ${tt(ENGPASS_REGEL[eU.regel])} · ${std(eU.stunden)} · ${tt(DROLE_LABEL[eU.profil] || eU.profil)}`}</p> : null) : l.engpass ? <p className="zq7-klein" data-engpass={l.engpass.nr}>{`${tt("Am meisten verliert")} „${tt(l.engpass.label)}“ (${std(l.engpass.verlust_h)}) · ${tt(DROLE_LABEL[l.engpass.profil] || l.engpass.profil)}`}</p> : null}
              {l.vorschlag ? (
                <div className="zq7-vorschlag" data-vorschlag={l.vorschlag.art}>
                  <span className="zq7-klein">{tt(ART[l.vorschlag.art])}</span>
                  <span className="zq7-zahl" data-ton={l.vorschlag.art === "zuruecknehmen" ? "warn" : "ok"}>{pz(l.vorschlag.wert)}</span>
                  <p>{tt(l.vorschlag.grund)}</p>
                  {darf
                    ? <button type="button" className="zq7-knopf" data-geste="monat-soll-uebernehmen" disabled={laeuft} onClick={uebernehmen}>{tt(laeuft ? "Wird gespeichert …" : "Als Gesamt-Soll übernehmen")}</button>
                    : <p className="zq7-klein">{tt(nurAnsehen("Nur die Leitung setzt das Gesamt-Soll."))}</p>}
                  {meldung ? <p className="zq7-meldung" role={meldung.fehler ? "alert" : "status"} data-fehler={meldung.fehler ? "ja" : "nein"}>{meldung.text}</p> : null}
                </div>
              ) : <p className="zq7-klein">{tt("Kein Vorschlag: das Gesamt-Soll passt zum Erreichbaren.")}</p>}
            </>
          ) : <p>{tt(daten.historie ? leerSatz("Noch kein abgeschlossener Monat gemessen — die Monatsschleife wartet.") : "Die gespeicherten Wochen sind nicht gelesen — die Monatsschleife wartet.")}</p>}
        </div>
      </div>
    </section>
  );
}

/** Montée sous le Leitstand (export par défaut) : AUS → rien. */
export default function TempoKarte(props) {
  if (!q5t7An()) return null;
  return <TempoKarteAnsicht {...props} />;
}
