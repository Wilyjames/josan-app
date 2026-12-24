// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — ONGLET « GLIEDER » PREMIUM (clé zwilling:regler_premium_1213 ; AUS : GliederTab de fix2).
//   ① En tête : le maillon qui freine le plus (le plus grand écart au Soll parmi les maillons MESURÉS) et son écart.
//   ② La chaîne d'un coup d'œil (ZpKette du kit commun D1) : forme + couleur + mot, « nicht gemessen » en pointillés.
//   ③ Chaque maillon : Ist contre Soll sur une barre, tendance, et dépliée : Ist / Soll (sa source) / Erreichbar, puis les
//      Stellschrauben avec leur valeur en vigueur et les maillons qu'elles touchent — « Frist einstellen » ouvre l'onglet Fristen.
//  Mêmes données que GliederTab (useLeitstandDaten, anteileAusHistorie, sollJeGliederVoll) ; rien n'est écrit ici.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { berlinTag } from "../../../lib/dates.js"; import { nieErreichtText } from "../../../lib/hotfixChiffresC1217.js";   // C8 17.12 C9 : nieWochen n'existe que clé hotfix:chiffres_c_1217 AN
import { GLIEDER } from "../stundenKette.js";
import { fristGefunden } from "../leitstand/fristenWirken.js";
import { anteileAusHistorie, sollJeGliederVoll } from "../leitstand/kette.js";
import { useLeitstandDaten, leitstandPorten } from "../leitstand/laden.js";
import { GLIED_PARAMETER } from "../leitstand/ReglerVoll.jsx"; import WeitereStellschrauben from "../leitstand/WeitereStellschrauben.jsx"; import { fristenWirkenAn } from "../leitstand/schalter.js";   // HF1 ligne 12
import { Held, Teil, Balken, Marke, Trend, Leer, Skelett } from "../premium/leitstandBausteine.jsx";
import { ZpKette, ZpStatus, ZpErst, ZpAktion } from "../premium/Teile.jsx";
import { anteil, signiert, NF } from "../premium/zahlen.js";
import { ReglerHuelle } from "./ZielePremium.jsx";
import { gliederZiele, gliedTrend, querWirkung, gesamtZiel } from "./modellVoll.js";
import { q1SollOptionen } from "../q1Konzept/rechnen.js"; import { eineQuelleAn, letzteWocheAnteile } from "../quelle/zahlenQuelle1216.js"; import { nurAnsehen } from "../../../lib/planspielRecht1223.js";   // FIX-CHIFFRES 16.12 G7 · Q1 batch ① (zwilling:q1_konzept_1213) ; AUS : {}

// Q6 l.209 : la même mesure que dans chaque maillon (q6/wirkung.js), dite en une phrase
const wirktSatz = (w) => (wirkungDatumAn() ? wirkungSatzDatiert(w) : `${tt(w.gemessen ? "wirkt auf (gemessen)" : "wirkt auf (angenommen)")} ${w.wirkt.map((x) => tt(GLIEDER[x.nr - 1] ? GLIEDER[x.nr - 1].label : String(x.nr))).join(" → ")}`);
const QK = Object.freeze({ leitung: "von der Leitung", vertrag: "aus dem Vertrag", fristen: "aus Fristen", gesamt: "aus dem Gesamt-Soll", historie: "bester gehaltener Wert", start: "Startwert" });
const EINHEIT = Object.freeze({ werktage: ["Werktag", "Werktage"], tage: ["Tag", "Tage"], stunden: ["Stunde", "Stunden"] });
const wertText = (n, e) => `${NF.format(Number(n))} ${tt((EINHEIT[e] || [e, e])[Number(n) === 1 ? 0 : 1])}`;
const STAND_TEXT = Object.freeze({ ok: "im Soll", warn: "knapp unter Soll", gefahr: "unter Soll", ungemessen: "nicht gemessen" });

export function GliedZeile({ g, offen, setOffen, fristen, zuFrist, still = false, quer = null, anteile = null }) {   // exportée pour le banc (Q6 l.209)
  const t = gliedTrend(g.verlauf);
  const hebel = GLIED_PARAMETER[g.nr] || [];
  const leer = g.stand === "ungemessen";
  return (
    <li className="zrv-glied" data-glied={g.key} data-stand={g.stand} {...(g.engpass ? { "data-engpass": "" } : {})}>
      <button type="button" className="zrv-kopf" aria-expanded={offen} onClick={() => setOffen(offen ? null : g.nr)}>
        <span className="zr-name"><span className="zr-nr" aria-hidden="true">{g.nr}</span>
          <span><b>{tt(g.label)}</b><small>{tt(DROLE_LABEL[g.profil] || g.profil)}<span className="zrv-modul"> · {tt(g.modul)}</span></small></span></span>
        <Balken basis={100} ist={leer ? 0 : g.ist * 100} soll={g.soll == null ? null : g.soll * 100} leer={leer}
          istTon={g.stand === "gefahr" ? "gefahr" : g.stand === "warn" ? "warn" : "gut"}
          label={leer ? tt("nicht gemessen") : `${tt("Ist")} ${anteil(g.ist)}, ${tt("Soll")} ${anteil(g.soll)}`} />
        <span className="zr-zahl"><b>{leer ? "—" : anteil(g.ist)}</b>
          <small {...(g.gapPkt != null && g.gapPkt < 0 ? { "data-ton": "gefahr" } : {})}>{leer ? "" : g.gapPkt == null ? `${tt("Soll")} —` : `${signiert(g.gapPkt, tt("Pkt."))} · ${tt("Soll")} ${anteil(g.soll)}`}</small></span>
        <span className="zrv-status">{still ? null : g.engpass ? <ZpStatus stand="gefahr">{tt("Engpass")}</ZpStatus> : <ZpStatus stand={g.stand}>{tt(STAND_TEXT[g.stand])}</ZpStatus>}
          {t ? <Trend werte={t.werte} delta={t.delta} /> : null}</span>
      </button>
      {offen ? (
        <div className="zrv-mehr">
          <ul className="zpl-zahlen zrv-drei">
            <li className="zpl-zahl"><span>{tt("Ist")}</span><b>{leer ? "—" : anteil(g.ist)}</b><small>{g.woche ? (leer ? `${tt("nicht gemessen")} · ${g.woche}` : `${g.woche} (${tt("letzte abgeschlossene Woche")}), ${tt("Anteil der beauftragten Stunden")}`) : tt(leer ? "keine Messung in den letzten Wochen" : "letzte Woche, Anteil der beauftragten Stunden")}</small></li>
            <li className="zpl-zahl"><span>{tt("Soll")}</span><b>{g.soll == null ? "—" : anteil(g.soll)}</b><small>{g.quelle ? tt(QK[g.quelle] || g.quelle) : tt("noch kein Soll")}</small></li>
            <li className="zpl-zahl"><span>{tt("Erreichbar")}</span><b>{g.erreichbar == null ? "—" : anteil(g.erreichbar)}</b><small>{tt(g.erreichbar == null ? "erst nach 2 Wochen Verlauf" : g.erreichbarAus < 4 ? `aus ${g.erreichbarAus} Wochen` : "Median der 4 besten Wochen")}</small></li>
          </ul>
          {g.nieErreicht || g.enger ? (
            <div className="zpl-reihe">{g.nieErreicht ? <Marke ton="warn">{tt(g.nieWochen ? nieErreichtText(g.nieWochen) : "Soll seit 8 Wochen nie erreicht")}</Marke> : null}
              {g.enger ? <Marke ton="ok">{tt("Enger möglich")}{g.vorschlag != null ? `: ${anteil(g.vorschlag)}` : ""}</Marke> : null}</div>
          ) : null}
          <div className="zrv-hebel-kopf"><b>{tt("Stellschrauben")}</b><small>{tt(wirkungDatumAn() ? QUER_WORTE.premiumKopf : "Was auf dieses Glied wirkt — und auf welche Glieder danach")}</small></div>
          {quer ? (
            <p className="zrv-quer" data-anker="zwilling.regler.glieder.quer">
              <b>{tt(wirkungDatumAn() ? QUER_WORTE.premiumTitel : "Effekt auf die Kette")}</b>
              <span>{wirkungDatumAn() ? querPktSatz(quer, signiert) : <>{tt("+1 Pkt. hier bringt")} {quer.map((q) => `${signiert(q.pkt, tt("Pkt."))} ${tt("auf")} „${tt(q.label)}“`).join(" · ")}</>}</span>
              <small>{tt(wirkungDatumAn() ? QUER_WORTE.premiumFuss : "gerechnet aus den letzten 4 gemessenen Wochen")}</small>
            </p>
          ) : null}
          {hebel.length ? (
            <ul className="zrv-hebel">
              {hebel.map((p) => {
                const f = fristGefunden(p.art, p.element, {}, fristen);
                return (
                  <li key={`${p.art}:${p.element}`} data-hebel={`${p.art}:${p.element}`}>
                    <span className="zrv-hebel-text"><b>{tt(p.text)}</b>
                      {q6An() && anteile ? <WirktAuf w={wirkungGemessen(anteile, g.nr, p)} />   /* Q6 l.209 : mesuré sur le Verlauf (AUS : la liste écrite) */
                        : <small>{tt("wirkt auf")} {p.wirkt.map((n) => tt(GLIEDER[n - 1].label)).join(" → ")}</small>}</span>
                    <span className="zrv-hebel-wert">{f ? <><b>{wertText(f.wert, f.einheit)}</b><small>{tt("eingestellt")}</small></> : <><b>{wertText(p.hier, p.einheit)}</b><small>{tt("Standard")}</small></>}</span>
                    <button type="button" className="zpl-knopf" data-geste="glied-frist" onClick={() => zuFrist({ art: p.art, element: p.element, einheit: p.einheit })}>{tt("Frist einstellen")}</button>
                    {q6An() ? <HebelRejeu p={p} /> : null}{/* Q6 15.11 : le rejeu serveur — AUS : rien */}
                  </li>
                );
              })}
            </ul>
          ) : <p className="zpl-leise">{tt("Für dieses Glied gibt es noch keine Stellschraube — es folgt den Gliedern davor.")}</p>}
        </div>
      ) : null}
    </li>
  );
}

function GesamtKarte({ z, darf, porten, neu }) {
  const [entwurf, setEntwurf] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const n = Number(String(entwurf).replace(",", "."));
  const gueltig = entwurf !== "" && Number.isFinite(n) && n > 0 && n <= 100;
  const setzen = async () => {
    setLaeuft(true); setMeldung(null);
    try {
      const r = await (porten || leitstandPorten()).sollSetzen({ ziel: "gesamt", geste: "ersetzen", wert: n / 100, einheit: "anteil", abgeleitet: z.soll == null ? null : { wert: z.soll, quelle: z.quelle } });
      if (r && r.fehler) setMeldung({ fehler: true, text: tt("Das Gesamt-Soll wurde nicht gespeichert.") });
      else { setMeldung({ fehler: false, text: tt("Gesamt-Soll gespeichert — die Glieder ab „Nachgewiesen“ leiten sich davon ab.") }); setEntwurf(""); neu(); }
    } catch { setMeldung({ fehler: true, text: tt("Das Gesamt-Soll wurde nicht gespeichert.") }); } finally { setLaeuft(false); }
  };
  return (
    <section className="zpl-karte zrv-gesamt" aria-label={tt("Gesamtziel")} data-anker="zwilling.regler.glieder.gesamt">
      <Teil auge="Gesamtziel" titel={<>{tt("Bis")} „{tt(z.bisLabel)}“ {tt("ohne Verlust")}</>}
        rechts={z.gapPkt == null ? <Marke>{tt("noch kein Gesamt-Soll")}</Marke> : <ZpStatus stand={z.gapPkt >= 0 ? "ok" : z.gapPkt > -5 ? "warn" : "gefahr"}>{signiert(z.gapPkt, tt("Pkt."))}</ZpStatus>} />
      <ul className="zpl-zahlen zrv-drei">
        <li className="zpl-zahl"><span>{tt("Ist")}</span><b>{anteil(z.ist)}</b><small>{tt("letzte Woche")}</small></li>
        <li className="zpl-zahl"><span>{tt("Soll")}</span><b>{z.soll == null ? "—" : anteil(z.soll)}</b><small>{tt(z.soll == null ? "nicht gesetzt" : "von der Leitung")}</small></li>
        <li className="zpl-zahl"><span>{tt("Erreichbar")}</span><b>{z.erreichbar == null ? "—" : anteil(z.erreichbar)}</b><small>{tt(z.erreichbar == null ? "erst nach 2 Wochen" : z.erreichbarAus < 4 ? `aus ${z.erreichbarAus} Wochen` : "Median der 4 besten Wochen")}</small></li>
      </ul>
      {darf ? (
        <div className="zrv-wert">
          <input className="zrv-feld" type="text" inputMode="decimal" value={entwurf} onChange={(e) => setEntwurf(e.target.value.replace(/[^0-9.,]/g, ""))} placeholder={z.erreichbar != null ? NF.format(Math.round(z.erreichbar * 1000) / 10) : tt("Wert")} aria-label={tt("Neues Gesamt-Soll in Prozent")} />
          <span className="zpl-leise">%</span>
          <button type="button" className="zpl-knopf" data-haupt="" data-geste="gesamt-soll" disabled={laeuft || !gueltig} title={laeuft ? tt("Wird gespeichert …") : !gueltig ? tt("Bitte einen Wert zwischen 1 und 100 eingeben.") : ""} onClick={setzen}>{tt("Gesamt-Soll setzen")}</button>
        </div>
      ) : <p className="zpl-leise">{tt(nurAnsehen("Nur die Leitung setzt das Gesamt-Soll."))}</p>}
      {meldung ? <p className="zpl-leise" role={meldung.fehler ? "alert" : "status"} {...(meldung.fehler ? { "data-ton": "fehler" } : {})}>{meldung.text}</p> : null}
    </section>
  );
}

export default function GliederPremium({ daten, lesen = null, zuFrist = () => {}, porten = null }) {
  const heute = berlinTag(new Date());
  const { daten: ls, neu } = useLeitstandDaten(heute, { lesen, profil: "regler" });
  const fristen = daten && Array.isArray(daten.fristen) ? daten.fristen : [];
  const anteile = useMemo(() => anteileAusHistorie(ls && ls.historie ? ls.historie.zeilen : []), [ls]);
  const soll = useMemo(() => sollJeGliederVoll(ls && ls.soll ? ls.soll.soll : [], anteile, q1SollOptionen(ls, heute)), [ls, anteile, heute]);   // Q1 #55/195 : rangs 2 et 3 (clé AUS : {})
  const m = useMemo(() => gliederZiele(anteile, soll, eineQuelleAn() ? letzteWocheAnteile(ls && ls.historie ? ls.historie.zeilen : []) : null), [anteile, soll, ls]);   /* FIX-CHIFFRES 16.12 G7 (hotfix:eine_quelle_1216) ; AUS : comme hier */
  const gz = useMemo(() => gesamtZiel(anteile, ls && ls.soll ? ls.soll.soll : []), [anteile, ls]);
  const [offen, setOffen] = useState(undefined);
  if (!ls) return <ReglerHuelle anker="zwilling.regler.premium.glieder"><Skelett zeilen={5} /></ReglerHuelle>;
  const auf = offen === undefined ? m.engpass : offen;
  const eng = m.engpass ? m.glieder.find((g) => g.nr === m.engpass) : null;
  return (
    <ReglerHuelle anker="zwilling.regler.premium.glieder">
      {m.gemessen ? (
        <Held auge="Glieder der Kette" anker="zwilling.regler.glieder.held"
          satz={eng ? <>„{tt(eng.label)}“ {tt("bremst die Kette am stärksten.")}</> : tt("Alle gemessenen Glieder halten ihr Soll.")}
          text={<>{m.gemessen} {tt("von")} {m.glieder.length} {tt("Gliedern gemessen")}{m.unter ? <>, <b>{m.unter} {tt("unter Soll")}</b></> : null}.
            {m.ungemessen.length ? <> {m.ungemessen.map((g) => `„${tt(g.label)}“`).join(", ")} {tt(m.ungemessen.length === 1 ? "hat noch keine Messung — das zählt weder als Verlust noch als Erfolg." : "haben noch keine Messung — das zählt weder als Verlust noch als Erfolg.")}</> : null}</>}
          zahl={eng ? signiert(eng.gapPkt, tt("Pkt.")) : `${m.gemessen - m.unter}/${m.gemessen}`}
          zahlText={eng ? tt("Abstand zum Soll") : tt("Glieder im Soll")}
          zahlFuss={eng ? `${tt("Ist")} ${anteil(eng.ist)} · ${tt("Soll")} ${anteil(eng.soll)}` : null} fussTon={eng ? "gefahr" : null} />
      ) : (
        <Leer ikon="ziel" titel={tt("Noch kein Glied gemessen")} text={tt("Sobald eine Woche abgeschlossen ist, steht hier jedes Glied mit Ist, Soll und seinen Stellschrauben.")} />
      )}
      {eng && (GLIED_PARAMETER[eng.nr] || []).length ? (() => {
        const p = GLIED_PARAMETER[eng.nr][0];
        const f = fristGefunden(p.art, p.element, {}, fristen);
        return (
          <section className="zpl-karte zrv-erst" aria-label={tt("Jetzt zuerst")} data-anker="zwilling.regler.glieder.erst">
            <ZpErst titel={tt(p.text)}
              grund={`${tt("Stärkster Hebel auf")} „${tt(eng.label)}“ · ${tt("gilt")} ${wertText(f ? f.wert : p.hier, f ? f.einheit : p.einheit)}${f ? "" : ` (${tt("Standard")})`} · ${q6An() ? wirktSatz(wirkungGemessen(anteile, eng.nr, p)) : `${tt("wirkt auf")} ${p.wirkt.map((n) => tt(GLIEDER[n - 1].label)).join(" → ")}`}`}
              knopf={<ZpAktion data-geste="glied-erst" onClick={() => zuFrist({ art: p.art, element: p.element, einheit: p.einheit })}>{tt("Frist einstellen")}</ZpAktion>} />
          </section>
        );
      })() : null}
      {m.gemessen ? <section className="zpl-karte zrv-ueberblick" aria-label={tt("Kette auf einen Blick")}>
        <Teil auge="Kette der Stunde" titel={tt("Auf einen Blick")} />
        <ZpKette label={tt("Kette der Stunde")} legende={eng ? `${tt("Engpass")}: ${tt(eng.label)} · ${anteil(eng.ist)}` : ""}
          glieder={m.glieder.map((g) => ({ id: g.key, nr: g.nr, name: tt(g.label), wert: g.ist == null ? tt("nicht gemessen") : anteil(g.ist), stand: g.engpass ? "gefahr" : g.stand, ich: g.nr === auf }))} />
      </section> : null}
      {gz ? <GesamtKarte z={gz} darf={!!(ls.soll && ls.soll.darf_regeln === true)} porten={porten} neu={neu} /> : null}
      <section className="zpl-karte zrv-liste" aria-label={tt("Glieder")} data-anker="zwilling.regler.glieder">
        {q6An() ? <style>{EINSTELLEN_CSS}</style> : null}
        <Teil auge="Glieder" titel={tt("Jedes Glied mit seinen Stellschrauben")}
          rechts={<p className="zpl-legende" aria-hidden="true"><span><i className="zpl-b-ist" />{tt("Ist")}</span><span><i className="zpl-l-soll" />{tt("Soll")}</span></p>} />
        <ul className="zrv-glieder">
          {m.glieder.map((g) => <GliedZeile key={g.nr} g={g} offen={auf === g.nr} setOffen={setOffen} fristen={fristen} zuFrist={zuFrist} still={!m.gemessen} quer={querWirkung(anteile, g.nr)} anteile={anteile} />)}
        </ul>
        <p className="zpl-leise">{tt("Ist und Soll als Anteil der beauftragten Stunden. Ein Glied antippen: Herkunft des Solls und jede Stellschraube.")}</p>
      </section>
      <LnRuecklaufKarte />{fristenWirkenAn() ? <section className="zpl-karte"><WeitereStellschrauben fristen={fristen} zuFrist={zuFrist} /></section> : null}{/* HF1 ligne 12 (zwilling:fristen_wirken_1213 ; AUS : rien) */}
    </ReglerHuelle>
  );
}
import LnRuecklaufKarte from "../lnRuecklauf1224/LnRuecklaufKarte.jsx"; /* JUMEAU-3 24.12 : zwilling:ln_ruecklauf_karte_1224 */ import { q6An } from "../q6/schalter.js"; import { wirkungGemessen } from "../q6/wirkung.js"; import { WirktAuf } from "../q6/WirktAuf.jsx"; import { wirkungDatumAn } from "../q6/wirkungDatum.js"; import { wirkungSatzDatiert, QUER_WORTE, querPktSatz } from "../q6/WirktAufDatiert.jsx"; import { HebelRejeu } from "../q6/HebelRejeu.jsx"; import { EINSTELLEN_CSS } from "../q6/stil.js";   // Z1 · Q6 15.11 (13.12) : durchspielen par le serveur
