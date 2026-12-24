// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — « MEIN REGELKREIS » COMPLET (clé zwilling:leitstand_voll_1213 ; concept
//  ch. 11 et 15). À la place de « Mein Regelkreis » d'hier (etape4/ProfilRegelkreis.jsx, intact) quand la clé est allumée :
//   · chaque objectif avec son SEUIL (du concept ou réglé par la Leitung) : les cas « im Takt » ne sont pas un écart ;
//   · un objectif sans source dit pourquoi ; une règle que le catalogue ne donne plus se dit « nicht gemessen » ;
//   · le POIDS du profil dans la boucle générale ; les heures depuis le plan (sinon « geschätzt ») ;
//   · trois actions au plus, triées par heures ; les leviers du ch. 11 avec leur ligne du catalogue.
//  « Alles erledigt » seulement si chaque objectif est mesuré et atteint.
// ============================================================
import { useProfilSoll, profilzielWirktAn } from "../eineSeite/sollZiele.js";
import { einFenster, startZeitraum } from "../../../lib/einFenster1222.js";   // PLAN 1222 (fix:ein_fenster_1222)
import { useMemo } from "react";
import { werEntscheidet } from "../../../lib/nurSehen.js"; import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { gliedText } from "../etape4/profilRegelkreis.js";
import { REGEL_ANKER } from "../anker.js"; import { lesbarAn } from "../../../lib/hotfixLesbar1215.js"; import { lageSichtErlaubt } from "../../smart/lageTuer.js";   // C2-ROLLEN16 (23.12) : ouvrir seulement un écran du menu
import { verteilungStand, katalogProfileFuerRegel, katalogGibt } from "../stand.js";
import { profilZieleVoll } from "./ziele.js"; import { ohneZahlWort } from "../messung/ziele.js";
import { ketteVoll, sollJeGliederVoll, anteileAusHistorie, profilSollAusGesamt } from "./kette.js"; import { ordnungGrund } from "./ordnungRegel1220.js";   // ordnungGrund : lot 9 n°105 (concept:v2_ordnung_regel_1220, AUS : jamais appelé)
import { schalterAn as schalterAnOrdnung } from "../../../lib/schalterKarte.js";
const rotDatumOrdnung = () => { try { return schalterAnOrdnung("fix:v2_rot_datum_1220") === true; } catch { return false; } };   // lot 9 : le rouge seulement avec une date (concept 6.5)
import { bedingungenMessen } from "../stundenKette.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { montagVon } from "./ausnahmen.js";
import { leitstandPorten, useLeitstandDaten } from "./laden.js";
import { leitstandAn } from "./schalter.js";
import { messungAn } from "../messung/schalter.js"; import MessungGesten from "../messung/MessungGesten.jsx"; import { ruheText } from "../messung/ziele.js";   // MESURE (13.12) : clé zwilling:messung_alles_1213
import { premiumUeberallAn } from "../premium/schalter.js"; import ProfilZieleVollPremium from "../premium/ProfilZieleVollPremium.jsx"; import { std } from "../premium/zahlen.js";   // Z1 D1 (13.12)

const STAND = Object.freeze({
  erreicht: { text: "erreicht", ton: "ok" }, abweichung: { text: "Abweichung", ton: "gefahr" },
  nicht_gemessen: { text: "nicht gemessen", ton: "warn" }, nicht_messbar: { text: "noch nicht messbar", ton: "neutral" },
});
import { q1KonzeptAn, engpassNachSoll } from "../q1Konzept/q1Konzept.js";
import { q1SollOptionen, organisationBedingung } from "../q1Konzept/rechnen.js";   // Q1 batch ① (zwilling:q1_konzept_1213) ; AUS : rien
const h = (x) => std(x);   // PORTE-3 13.12 : durées en « Std. »
const EINHEIT = { werktage: "Werktage", tage: "Tage", stunden: "Std." };
const EINHEIT_1 = { werktage: "Werktag", tage: "Tag", stunden: "Std." };
const einh = (s) => tt((Number(s.wert) === 1 ? EINHEIT_1 : EINHEIT)[s.einheit] || s.einheit);
const schwelleText = (s) => {
  if (!s) return null;
  if (s.art === "vor_woche") return `${s.wert} ${einh(s)} ${tt("vor Wochenbeginn")}`;
  if (s.art === "wochenende") return tt("bis Wochenende");
  if (s.art === "nach_woche") return `${s.wert} ${einh(s)} ${tt("nach der Woche")}`;
  return `${tt("nach")} ${s.wert} ${Number(s.wert) !== 1 && s.einheit !== "stunden" ? tt(s.einheit === "tage" ? "Tagen" : s.einheit === "werktage" ? "Werktagen" : s.einheit) : einh(s)}`;
};

const CSS = `
.zpv.tb-modul[data-design]{max-width:none;margin:0 0 var(--tbd-s5);padding:0;width:auto;display:block}
.zpv *{box-sizing:border-box}
.zpv-karte{display:flex;flex-direction:column;gap:var(--tbd-s4);padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);box-shadow:var(--tbd-schatten);min-width:0;container-type:inline-size;container-name:zpv}
.zpv-kopf{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:var(--tbd-s3) var(--tbd-s5);min-width:0}
.zpv-kopf>div{min-width:0;flex:1 1 16rem}
.zpv-ueber{margin:0;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-gold-tief)}
.zpv h2{margin:2px 0 0;font-size:var(--tbd-t-xl);font-weight:700;letter-spacing:-.01em;color:var(--tbd-ink);overflow-wrap:anywhere}
.zpv-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:var(--tbd-s2)}
.zpv-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:3px 10px;border-radius:999px;background:var(--tbd-gold-blass);color:var(--tbd-gold-tief);font-size:var(--tbd-t-xs);font-weight:650;overflow-wrap:anywhere}
.zpv-chip[data-ton=info]{background:var(--tbd-info-fl);color:var(--tbd-info)}
.zpv-last{display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:0}
.zpv-last strong{font-size:var(--tbd-t-xxl);font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--tbd-ink)}
.zpv-last strong[data-ton=gefahr]{color:var(--tbd-gefahr)}
.zpv-last span{font-size:var(--tbd-t-xs);color:var(--tbd-muted);text-align:right}
@container zpv (max-width:520px){.zpv-last{align-items:flex-start}.zpv-last span{text-align:left}}
.zpv-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s4);min-width:0}
@container zpv (min-width:860px){.zpv-raster{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)}}
.zpv-block{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0}
.zpv-block>h3{margin:0;font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-body)}
.zpv-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg);min-width:0}
.zpv-liste>li{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px var(--tbd-s3);padding:var(--tbd-s3) var(--tbd-s4);border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);color:var(--tbd-ink);min-width:0}
.zpv-liste>li:first-child{border-top:0}
.zpv-liste>li>span:first-child{overflow-wrap:anywhere;line-height:1.4}
.zpv-liste small{grid-column:1/-1;font-size:var(--fs-xs);line-height:1.35;color:var(--tbd-muted);overflow-wrap:anywhere}
.zpv-stand{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;padding:2px 9px;border-radius:999px;font-size:var(--tbd-t-xs);font-weight:650;border:1px solid transparent}
.zpv-stand::before{content:"";width:7px;height:7px;border-radius:999px;background:currentColor}
.zpv-stand[data-ton=ok]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}.zpv-stand[data-ton=gefahr]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zpv-stand[data-ton=warn]{background:var(--tbd-warn-fl);color:var(--tbd-warn)}.zpv-stand[data-ton=neutral]{border-color:var(--tbd-line);color:var(--tbd-muted)}
.zpv-aktion{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s3);width:100%;min-height:52px;padding:var(--tbd-s3) var(--tbd-s4);border:0;background:transparent;color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);text-align:left;cursor:pointer;border-radius:var(--tbd-r-l)}
.zpv-aktion:hover:not(:disabled){background:color-mix(in oklab,var(--tbd-gold) 8%,transparent)}
.zpv-aktion:focus-visible{outline:2px solid var(--tbd-ring,var(--tbd-gold));outline-offset:-2px}
.zpv-aktion:disabled{cursor:default}
.zpv-liste>li.zpv-ak{display:block;padding:0}
.zpv-nr{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:999px;background:var(--tbd-ink);color:var(--tbd-card);font-size:var(--tbd-t-xs);font-weight:700}
.zpv-aktion b{font-weight:650;overflow-wrap:anywhere;line-height:1.4}
.zpv-frei{white-space:nowrap;font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-ok);font-variant-numeric:tabular-nums}.zpv-frei[data-art=faelle]{color:var(--tbd-muted)}
.zpv-ruhe{display:flex;align-items:center;gap:var(--tbd-s3);padding:var(--tbd-s4);border-radius:var(--tbd-r-l);background:var(--tbd-ok-fl);color:var(--tbd-ok);font-size:var(--tbd-t-sm);font-weight:600}
.zpv-hinweis{margin:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zpv-hebel{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.zpv-hebel li{display:inline-flex;align-items:center;gap:6px;max-width:100%;min-height:30px;padding:4px 12px;border:1px solid var(--tbd-line-weich);border-radius:999px;background:var(--tbd-bg);font-size:var(--tbd-t-sm);color:var(--tbd-body);overflow-wrap:anywhere}
.zpv-hebel li[data-ohne]{border-style:dashed;color:var(--tbd-muted)}
@media(max-width:640px){.zpv-karte{padding:var(--tbd-s4)}.zpv-last strong{font-size:var(--tbd-t-xl)}}
@media(pointer:coarse){.zpv-aktion{min-height:var(--tap,48px)}}
`;

/** La vue pure. `r` : profilZieleVoll(...). */
export function ProfilZieleVollAnsicht({ drole, r, onGehZu = null, porten = null, onMessungNeu = null }) {
  if (!r) return null;
  const P = porten || null;
  const offen = r.ziele.filter((x) => x.stand === "abweichung").length;
  const geh = (a, i) => (onGehZu && a.aktion && a.aktion.view && a.aktion.view !== "lage" && lageSichtErlaubt(drole, a.aktion.view) ? () => {
    const anker = REGEL_ANKER[a.regel];
    if (P && anker && a.id != null && i === 0 && !lesbarAn()) { try { P.autonomieMelden(anker.id, String(a.id), "ausgefuehrt"); } catch { /* la mesure n'empêche jamais le geste */ } }
    onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null, ...(a.fall ? { fall: a.fall } : {}) });
  } : undefined);
  const gesten = (x) => (x.gesten && x.gesten.length ? <MessungGesten gesten={x.gesten} onNeu={onMessungNeu} onGehZu={onGehZu} /> : null);   // MESURE : seulement sous la clé (x.gesten n'existe pas AUS)
  if (premiumUeberallAn()) return <ProfilZieleVollPremium drole={drole} r={r} geh={geh} gesten={gesten} meta={(x) => [x.schwelle ? `${tt("Frist")}: ${schwelleText(x.schwelle)}${x.schwelle.quelle === "leitung" ? ` (${tt("von der Leitung")})` : ""}` : "", x.imTakt ? `${x.imTakt} ${tt("im Takt")}` : "", x.unbekannt ? `${x.unbekannt} ${tt("ohne Datum")}` : "", x.grund ? tt(x.grund) : "", Array.isArray(x.hebel) ? (x.hebel.length ? `${tt("Hebel")}: ${x.hebel.slice(0, 2).map((t) => tt(t.text)).join(" · ")}` : tt("Dieses Ziel wird nur gemessen, hier gibt es keine Handlung dazu.")) : ""].filter(Boolean).join(" · ")} />;   // Z1 D1 : zwilling:premium_ueberall_1213 — AUS : la suite, d'hier
  return (
    <div className="tb-modul zpv" data-design="ja" data-anker="zwilling.regelkreis" data-voll="" data-profil={drole}>
      <style>{CSS}</style>
      <section className="zpv-karte" aria-labelledby="zpv-titel">
        <header className="zpv-kopf">
          <div>
            <p className="zpv-ueber">{tt("Mein Regelkreis")} · {tt(DROLE_LABEL[drole] || drole)}</p>
            <h2 id="zpv-titel">{tt(r.rolle)}</h2>
            <span className="zpv-chips">
              <span className="zpv-chip">{tt(gliedText(r))}</span>
              {r.gewicht && r.gewicht.gewicht > 0 ? <span className="zpv-chip" data-ton="info" data-anker="zwilling.regelkreis.gewicht">{tt("Gewicht im Gesamtziel")}: {eineQuelleAn() ? anteilQ(r.gewicht.gewicht) : `${Math.round(r.gewicht.gewicht * 100)} %`}{r.gewicht.geschaetzt ? ` (${tt("geschätzt")})` : ""}</span> : null}
              {r.gewicht && r.gewicht.soll_h > 0 ? <span className="zpv-chip" data-ton="info">{tt("Soll aus dem Gesamtziel")}: {h(r.gewicht.soll_h)}</span> : null}
              {r.gewicht && r.gewicht.budget_h != null ? <span className="zpv-chip" data-ton="info" data-anker="zwilling.regelkreis.budget">{tt("Erlaubter Verlust aus dem Gesamtziel")}: {h(r.gewicht.budget_h)}</span> : null}
            </span>
          </div>
          <div className="zpv-last" data-anker="zwilling.regelkreis.last">
            {!r.gelesen ? <><strong>—</strong><span>{tt("noch nicht gemessen")}</span></>
              : r.stunden == null && !offen ? (chiffres1216An() && ohneZahlWort(r.ziele) ? <><strong>—</strong><span>{tt(ohneZahlWort(r.ziele))}</span></> : <><strong>{h(0)}</strong><span>{tt("nichts überfällig")}</span></>)   /* FIX-CHIFFRES 16.12 G5 (hotfix:chiffres_1216) ; AUS : comme hier */
              : r.stunden != null ? <><strong data-ton={r.stunden > 0 ? "gefahr" : undefined}>{r.stundenArt === "geschaetzt" ? "≈ " : ""}{h(r.stunden)}</strong><span>{tt("überfällig an deinem Glied")}{r.stundenArt === "plan" ? ` · ${tt("aus dem Plan")}` : r.stundenArt === "geschaetzt" ? ` · ${tt("geschätzt")}` : ""}</span></>
                : <><strong>{offen}</strong><span>{tt(offen === 1 ? "Ziel mit Abweichung" : "Ziele mit Abweichung")}</span></>}
          </div>
        </header>
        <div className="zpv-raster">
          <section className="zpv-block" aria-label={tt("Meine Ziele")}>
            <h3>{tt("Meine Ziele")}{offen ? ` · ${offen} ${tt(offen === 1 ? "Abweichung" : "Abweichungen")}` : ""}</h3>
            <ul className="zpv-liste">
              {r.ziele.map((x) => (
                <li key={x.id} data-ziel={x.id} data-stand={x.stand}>
                  <span>{tt(x.text)}</span>
                  <span className="zpv-stand" data-ton={STAND[x.stand].ton}>
                    {x.stand === "abweichung" ? (x.stunden != null ? `${x.stundenArt === "geschaetzt" ? "≈ " : ""}${h(x.stunden)}` : `${x.spaet} ${tt(x.spaet === 1 ? "Fall" : "Fälle")}`) : tt(STAND[x.stand].text)}
                  </span>
                  {x.schwelle || x.imTakt || x.grund || x.unbekannt || (x.vorbehalt && x.stand !== "nicht_messbar") ? (
                    <small>
                      {x.schwelle ? `${tt("Frist")}: ${schwelleText(x.schwelle)}${x.schwelle.quelle === "leitung" ? ` (${tt("von der Leitung")})` : ""}` : ""}
                      {x.imTakt ? `${x.schwelle ? " · " : ""}${x.imTakt} ${tt("im Takt")}` : ""}
                      {x.unbekannt ? ` · ${x.unbekannt} ${tt("ohne Datum")}` : ""}
                      {x.grund ? `${x.schwelle || x.imTakt ? " · " : ""}${tt(x.grund)}` : ""}
                      {x.vorbehalt && x.stand !== "nicht_messbar" ? `${x.schwelle || x.imTakt || x.grund ? " · " : ""}${tt(x.vorbehalt)}` : ""}
                    </small>
                  ) : null}
                  {Array.isArray(x.hebel) ? <small data-hebel={x.hebel.length ? "" : "fehlt"}>{x.hebel.length ? `${tt("Hebel")}: ${x.hebel.slice(0, 2).map((t) => tt(t.text)).join(" · ")}` : tt("Dieses Ziel wird nur gemessen, hier gibt es keine Handlung dazu.")}</small> : null}{/* Q1 #22 : AUS → rien */}
                  {gesten(x)}
                </li>
              ))}
            </ul>
          </section>
          <section className="zpv-block" aria-label={tt("Jetzt zuerst")}>
            <h3>{tt("Jetzt zuerst")} · {tt(r.ordnungRegel && r.messung ? "nach Dringlichkeit, dann freigegebenen Stunden" : "nach freigegebenen Stunden")}</h3>
            {r.aktionen.length ? (
              <ol className="zpv-liste">
                {r.aktionen.map((a, i) => (
                  <li key={a.id} className="zpv-ak">
                    <button type="button" className="zpv-aktion" data-geste="regelkreis-aktion" data-regel={a.regel} onClick={geh(a, i)} disabled={!geh(a, i)} title={!geh(a, i) ? tt("Für diesen Schritt gibt es kein Ziel-Fenster in deinem Menü.") : undefined}>
                      <span className="zpv-nr">{i + 1}</span>
                      <b>{tt(a.text)}{a.anzahl > 1 ? ` (${a.anzahl})` : ""}</b>
                      {a.stunden != null ? <span className="zpv-frei">{a.stundenArt === "geschaetzt" ? "≈ " : ""}{h(a.stunden)} {tt("frei")}</span> : <span className="zpv-frei" data-art="faelle">{a.anzahl} {tt(a.anzahl === 1 ? "Fall" : "Fälle")}{werEntscheidet(a, tt) || null}</span>}
                    </button>
                    {a.ordnung ? (() => { const g = ordnungGrund(a.ordnung, { rotDatum: rotDatumOrdnung() }); return g ? <small className="zpv-hinweis" data-ordnung-grund={a.ordnung.art} data-ton={g.ton || undefined}>{tt(g.text)}</small> : null; })() : null}
                  </li>
                ))}
              </ol>
            ) : r.alleWahr ? (
              <p className="zpv-ruhe" data-anker="zwilling.regelkreis.ruhe" role="status">{tt("Alles erledigt — dein Glied hält.")}</p>
            ) : (
              <p className="zpv-hinweis" role="status">{r.messung && r.gelesen ? `${tt("Keine Aktion offen.")} ${tt(ruheText(r))}` : tt(r.gelesen ? "Keine Aktion offen. Einige Ziele sind noch nicht gemessen." : "Deine Liste wird gelesen …")}</p>
            )}
            {r.ordnungRegel ? <p className="zpv-hinweis" data-ordnung-regel="">{tt(r.ordnungRegel)}</p> : null}
            <h3>{tt("Deine Hebel")}</h3>
            <ul className="zpv-hebel" data-anker="zwilling.regelkreis.hebel">
              {r.hebel.map((x) => <li key={x.text} data-katalog={x.katalog || ""} {...(x.katalog ? {} : { "data-ohne": "" })} title={x.katalog ? `${tt("Katalog")} ${x.katalog}` : tt("Im Katalog ohne eigene Zeile")}>{tt(x.text)}</li>)}
            </ul>
          </section>
        </div>
        {r.stundenArt === "geschaetzt" ? <p className="zpv-hinweis">{tt("„geschätzt“: ein Fall ohne Schicht im Plan zählt als 8 Std.")}</p> : null}
      </section>
    </div>
  );
}

/** L'écran monté. Clé éteinte : null (l'appelant garde « Mein Regelkreis » d'hier). */
export default function ProfilZieleVoll({ drole = "", kompass = null, onGehZu = null, heute = "", lesen = null, regelkreisLesen = null } = {}) {
  const an = leitstandAn();   kompass = useStabil(kompass); regelkreisLesen = useStabil(regelkreisLesen);   // fix:v2_lage_schnell2_1220 : AN = l'objet précédent à contenu égal (App.jsx reconstruit `lage` à chaque rendu) ; AUS : tels quels
  const { daten, neu } = useLeitstandDaten(heute, { lesen, profil: drole });
  const P = useMemo(() => leitstandPorten(), []); const profilSoll = useProfilSoll(an && profilzielWirktAn());   // fix:profilziel_wirkt_1223 : le Soll de la Leitung décide « erreicht » ; AUS : rien n'est lu
  const r = useMemo(() => {
    if (!an) return null;
    const weeks = daten && Array.isArray(daten.weeks) ? daten.weeks : [];
    const v = ketteVoll(weeks, { lnState: daten && daten.lnState, istState: daten && daten.istState, projekte: daten ? daten.projekte : [], stand: daten && daten.stand, vorschau: false, wahr: (daten && daten.wahr) || null });
    const ef = einFenster(heute), mo = ef ? ef.montag : heute ? montagVon(heute) : "";
    const diese = weeks.filter((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m && isoDay(m) === mo; });
    const kw = ketteVoll(diese, { lnState: daten && daten.lnState, istState: daten && daten.istState, projekte: daten ? daten.projekte : [], bis: ef ? ef.bis : heute || null, stand: daten && daten.stand, wahr: (daten && daten.wahr) || null, historie: daten && daten.historie });   // MESURE · ligne 53 : historie
    const soll = sollJeGliederVoll(daten && daten.soll ? daten.soll.soll : [], anteileAusHistorie(daten && daten.historie ? daten.historie.zeilen : []), { gemessen: kw.gemessen, ...q1SollOptionen(daten, heute, v.einsaetze) });   // Q1 #55/195 : rangs 2 et 3 (clé AUS : {})
    const eigene = [...profilBedingungen(kompass && kompass.gelesen ? kompass.aufgaben : [], daten, heute, kw.einsaetze), ...(q1KonzeptAn() ? [organisationBedingung(kompass && kompass.gelesen ? kompass.aufgaben : [], kw.einsaetze)] : [])].filter((b) => b.profil === drole);   // Q1 #5 : le Teamleiter
    const eq = eineQuelleAn() && daten ? wocheQuelle(daten, kompass && kompass.gelesen ? kompass.aufgaben : [], heute, startZeitraum(heute)) : null; const gewicht = daten ? (eq ? (eq.gewichte[drole] || null) : (profilSollAusGesamt(kw.kette, soll, eigene)[drole] || null)) : null;   /* FIX-CHIFFRES 16.12 G4 (hotfix:eine_quelle_1216) : le poids du Leitstand (même fenêtre, même Soll) ; AUS : le calcul d'hier */
    const stand = verteilungStand();
    const gibt = (regel) => !stand || katalogProfileFuerRegel(regel, stand) == null || katalogGibt(drole, regel, stand);
    return profilZieleVoll(drole, kompass, { profilSoll, heute, jetzt: new Date().toISOString(), fristen: daten ? daten.fristen : null, quellen: daten ? daten.quellen : {}, ...(messungAn() && daten && daten.messung ? { messung: daten.messung } : {}), einsaetze: v.einsaetze, katalogGibt: gibt, gewicht, gesamt: regelkreisLesen, engpass: eq ? (eq.engpass ? eq.engpass.nr : null) : q1KonzeptAn() ? engpassNachSoll(kw.kette, soll).engpass : (kw.kette && kw.kette.engpass ? kw.kette.engpass : null) });   // Q1 #47 : lu sous zwilling:q1_konzept_1213 seulement — le goulot du Soll (décision Z1)
  }, [an, daten, drole, kompass, heute, regelkreisLesen, profilSoll]);
  if (!an) return null;
  return <ProfilZieleVollAnsicht drole={drole} r={r} onGehZu={onGehZu} porten={P} onMessungNeu={neu} />;
}

// HF2 (Z1 16:22) — UNE CONDITION, UN CHIFFRE : sous fix:stundenkette_wahrheit_1213, les conditions du profil se mesurent sur la
// même source que le Leitstand (HF1 347e8eb0f3 : les Schichten À VENIR, bedingungsEinsaetze) ; clé éteinte : la semaine en
// cours (kw.einsaetze), d'hier à l'identique.
export function profilBedingungen(aufgaben, daten, heute, kwEinsaetze) {
  return bedingungenMessen(aufgaben, wahrheitAn()
    ? bedingungsEinsaetze(daten && Array.isArray(daten.weeks) ? daten.weeks : [], heute, { lnState: daten && daten.lnState, stand: (daten && daten.stand) || null })
    : kwEinsaetze);
}
import { bedingungsEinsaetze } from "../stundenKette.js";
import { wahrheitAn } from "../kettePremium/wahrheit.js"; import { chiffres1216An } from "../../../lib/hotfixChiffres1216.js"; import { eineQuelleAn, wocheQuelle } from "../quelle/zahlenQuelle1216.js"; import { anteil as anteilQ } from "../premium/zahlen.js";
import { useStabil } from "../../smart/lageStabil.js";   // fix:v2_lage_schnell2_1220
