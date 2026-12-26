// ============================================================
//  Z1 · ÉTAPE 6 (13.12.2026) — « VORAUSBLICK » dans la Lage (clé zwilling:ablauf_kontrolle_1213 ; AUS : rien rendu).
//  Prévoir avec les briques qui existent : la couverture des 4 prochaines KW (bedarfsprognose) et les pièces qui expirent
//  AVANT une Schicht déjà planifiée (ablaufVorschau). L'hôte (App.jsx, Dispo) donne `quellen()` : les données qu'il a
//  déjà (semaines, Stammdaten, Verfügbarkeit, Anträge, titres, Verwaltung) — aucune lecture neuve. Le calcul se fait APRÈS
//  le premier dessin (la Lage reste rapide). Une source non lue est dite « nicht gemessen », jamais lue comme zéro.
// ============================================================
import { leerSatz } from "../../../../lib/planUngelesen.js"; import { useEffect, useRef, useState } from "react"; import { ladenNachDerLage } from "../../../../lib/nachDerLage.js";
import { tt } from "../../../../i18n.js";
import { kontrolleAn } from "../kontrolle.js"; import { medizinVorab } from "../../../verwaltung/medizinUrteil.js"; import FragWerEsWeiss from "../../../planenSmart/gemeinsam/FragWerEsWeiss.jsx"; import { nichtLesbar, gross } from "../../../../lib/nichtLesbar1223.js"; import { quellenEhrlich, lvEhrlich } from "../quellenEhrlich1223.js"; import { usePlanUngelesen } from "../../../../lib/planUngelesenHook.js"; import { dossierGelesen } from "../../../verwaltung/dossierGelesen.js"; import { vorausblickSicht } from "../../../../lib/fixProfileSicht1216.js";   // FIX-PROFILS 16.12 G2 (fix:profile_sicht_1216 ; AUS : le même objet)
import { premiumUeberallAn } from "../../premium/schalter.js"; import VorausblickPremium from "../../premium/VorausblickPremium.jsx";   // Z1 D1 (13.12)
import { abdeckung4Wochen, ablaufGegenPlan, NICHT_GEMESSEN, ZU_WENIG_VERLAUF, lvBisEnde, lvMitSchaetzung, ungewoehnlich, planReihe } from "../vorausblick.js";
import { schalterAn } from "../../../../data/backendFlag.js";
import { prognoseIstAn } from "../../q2rest/prognoseIst.js"; import PrognoseIstKarte from "../../q2rest/PrognoseIstKarte.jsx"; import { prognoseBasenAn } from "../../q2rest/prognoseBasen.js"; import PrognoseBasenKarte from "../../q2rest/PrognoseBasen.jsx"; import { datiertAn } from "../../q2rest/prognoseDatiert.js"; import PrognoseDatiertKarte from "../../q2rest/PrognoseDatiertKarte.jsx";   // V2 (20.12) : concept:v2_prognose_ist_1220 (AUS : jamais monté)   // Z1 · N3 point 4 (13.12) : Prognose gegen Ist, clé n3:q2_reste_1213 (AUS : rien lu, rien écrit, rien rendu de plus)
import { q2An } from "../../q2/schalter.js"; import { vorausblickMelden } from "../../q2/bandPrognose.js"; import { dossierDa, nochOffen } from "../../q2/vorausNachholen1223.js"; /* Q2 ligne 83 : le résultat déposé pour la bande Zwilling (AUS : rien) */ import { abwesenheitPrognose, abwesenheitKacheln, ABW_HINWEIS } from "../../q2/abwesenheitPrognose.js"; import { q3An } from "../../q3/schalter.js"; import { mitO2 } from "../../q3/vorausO2Laden.js"; import { kommendeWochen, machbarkeitJeKw, kraftstoffJeKw } from "../../q3/vorausO2.js"; import VorausO2 from "../../q3/VorausO2.jsx";   // Z1 · Q2 (13.12) : prévision des absences, clé zwilling:q2_konzept_1213 (AUS : rien de plus)

/** Z1 fix 4 : l'enveloppe LV et l'inhabituel (clé zwilling:alle_sinne_1213 ; AUS : ni lecture ni rendu de plus). */
export const SINNE_SCHALTER = "zwilling:alle_sinne_1213";
export function vbSinneAn() { try { return schalterAn(SINNE_SCHALTER) === true; } catch { return false; } }

export const VB_TITEL = "Vorausblick";
const ZEIGEN = 4;
export const NEU_MS = 5 * 60 * 1000;
const QUELLE_TEXT = Object.freeze({ weeks: "Wochenplan", maDokumente: "Dokumente", qualis: "Nachweise", antraege: "Anträge",
  schulungen: "Schulungen", verf: "Verfügbarkeit", stammdaten: "Stammdaten" });

const CSS = `
.z6v{display:flex;flex-direction:column;padding:0;overflow:hidden}
.z6v .z6v-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;padding:16px 20px;border-bottom:1px solid var(--linie-weich)}
.z6v .z6v-kopf h3{display:flex;align-items:center;gap:10px;margin:0;font-size:var(--fs-lg);font-weight:650;color:var(--tinte)}
.z6v .z6v-ikon{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;background:var(--akzent-weich);color:var(--akzent-tx)}
.z6v .z6v-meta{font-size:var(--fs-sm);color:var(--tx-muted)}
.z6v .z6v-teil{display:flex;flex-direction:column;gap:10px;padding:16px 20px;border-top:1px solid var(--linie-weich);min-width:0}
.z6v .z6v-teil:first-of-type{border-top:0}
.z6v .z6v-teil>h4{margin:0;font-size:var(--fs-md);font-weight:650;letter-spacing:.02em;color:var(--tx-body)}
.z6v .z6v-kw{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}
@media(min-width:720px){.z6v .z6v-kw{grid-template-columns:repeat(4,minmax(0,1fr))}}
.z6v .z6v-kachel{display:flex;flex-direction:column;gap:2px;min-width:0;padding:10px 12px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--flaeche)}
.z6v .z6v-kachel b{font-size:var(--fs-sm);font-weight:650;color:var(--tx-muted)}
.z6v .z6v-kachel strong{font-size:var(--fs-2xl);font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums;color:var(--tinte)}
.z6v .z6v-kachel span{font-size:var(--fs-sm);color:var(--tx-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.z6v .z6v-kachel[data-ton=gefahr]{border-color:color-mix(in oklab,var(--st-gefahr) 35%,var(--linie-weich));background:var(--st-gefahr-fl)}
.z6v .z6v-kachel[data-ton=gefahr] strong,.z6v .z6v-kachel[data-ton=gefahr] b{color:var(--st-gefahr)}
.z6v .z6v-kachel[data-ton=warn]{border-color:color-mix(in oklab,var(--st-warn) 35%,var(--linie-weich));background:var(--st-warn-fl)}
.z6v .z6v-kachel[data-ton=warn] strong,.z6v .z6v-kachel[data-ton=warn] b{color:var(--st-warn)}
.z6v .z6v-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}
.z6v .z6v-li{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 12px;padding:10px 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-lg);color:var(--tinte);min-width:0}
.z6v .z6v-li:first-child{border-top:0;padding-top:0}
.z6v .z6v-li>span:first-child{min-width:0;overflow-wrap:anywhere;font-weight:600}
.z6v .z6v-li>span:last-child{font-size:var(--fs-md);color:var(--tx-muted);font-variant-numeric:tabular-nums}
.z6v .z6v-hinweis{margin:0;font-size:var(--fs-md);line-height:1.45;color:var(--tx-body)}
.z6v .z6v-hinweis[data-ton=warn]{color:var(--st-warn)}
.z6v .z6v-ruhe{display:flex;align-items:center;gap:10px;margin:0;font-size:var(--fs-lg);color:var(--tx-body)}
.z6v .z6v-schaetz{display:inline-flex;align-items:center;margin-left:6px;padding:1px 7px;border-radius:999px;border:1px dashed var(--linie);font-size:var(--fs-xs);font-weight:600;color:var(--tx-muted);white-space:nowrap}
.z6v .z6v-ruhe i{flex:none;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:999px;background:var(--st-ok-fl);color:var(--st-ok);font-style:normal;font-size:var(--fs-md)}
@media(max-width:640px){.z6v .z6v-kopf,.z6v .z6v-teil{padding-inline:16px}}
`;

const kurzTag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };

/** Le calcul pur (bancs) : `q` = ce que l'hôte donne ; les deux fabriques sont celles de l'app (injectables). */
export function vorausblickRechnen(q, f) {   // Q3 · O2 : `f` gardé entier (f.o2)
  const { prognose, vorschau, jetzt = new Date(), lvTracker = null, lvDaten = null, zaehlen = null } = f;
  const vw = (q && q.vw) || {};
  let bedarf = null, abl = null;
  try {
    bedarf = prognose({ weeks: q && Array.isArray(q.weeks) ? q.weeks : null, sd: (q && q.sd) || null, verf: (q && q.verf) || null,
      antraege: q && Array.isArray(q.antraege) ? q.antraege : null, schulungen: Array.isArray(vw.schulungen) ? vw.schulungen : null,
      maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, maFunktionen: vw.maFunktionen || null, qualis: q && Array.isArray(q.qualis) ? q.qualis : null, projekte: null, jetzt });   // R24 : les fonctions du personnel, comme la carte du Wochenplan
  } catch { bedarf = null; }
  try {
    abl = q && q.vw && !dossierGelesen(vw) ? null : vorschau({ weeks: q && Array.isArray(q.weeks) ? q.weeks : null, sd: (q && q.sd) || null, maDokumente: vw.maDokumente,
      dokumentTypen: vw.dokumentTypen, maFunktionen: vw.maFunktionen, qualis: q && Array.isArray(q.qualis) ? q.qualis : null, jetzt });
  } catch { abl = null; }
  const raus = { abdeckung: vw.laedt === true ? { stand: NICHT_GEMESSEN, grund: "laedt", wochen: [] } : abdeckung4Wochen(bedarf), ablauf: ablaufGegenPlan(abl) }; const { grund } = raus.abdeckung;   // R8 (23.12.2026) : la Machbarkeit juge les mêmes Nachweise — sans eux, elle se tait aussi
  // Z1 fix 4 : seulement quand la fabrique les donne (clé AN) — AUS, le résultat d'hier, à la clé près.
  if (typeof lvTracker === "function") {
    let tr = null;
    try { tr = lvDaten && Array.isArray(lvDaten.projekte) ? lvTracker(lvDaten.projekte, { reg: lvDaten.reg, zuordnung: lvDaten.zuordnung, nachtraege: lvDaten.nachtraege, heute: heute(jetzt) }) : null; } catch { tr = null; }
    raus.lv = lvMitSchaetzung(lvBisEnde(tr));
  }
  if (q2An()) raus.abwesenheit = abwesenheitPrognose({ antraege: q && Array.isArray(q.antraege) ? q.antraege : null, weeks: q && Array.isArray(q.weeks) ? q.weeks : null, heute: heute(jetzt) });   // Q2 : AUS, aucune clé de plus
  if (q3An() && f.o2) { const wochen = kommendeWochen(q && Array.isArray(q.weeks) ? q.weeks : null, heute(jetzt)); raus.o2 = { machbarkeit: grund ? { stand: NICHT_GEMESSEN, grund, wochen: [] } : machbarkeitJeKw({ wochen, q: q || {}, pruefen: f.o2.pruefen, jetzt: jetzt.toISOString() }), kraftstoff: kraftstoffJeKw({ wochen, sd: (q && q.sd) || null, basis: f.o2.basis, prognose: f.o2.prognose }) }; }   // Q3 · O2 (AUS : rien)
  if (typeof zaehlen === "function") raus.ungewoehnlich = ungewoehnlich(planReihe(q && Array.isArray(q.weeks) ? q.weeks : null, heute(jetzt), zaehlen));
  return raus;
}
const heute = (jetzt) => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(jetzt); } catch { return ""; } };

async function echteFabriken() {
  const [{ bedarfsprognose }, { ablaufVorschau }] = await Promise.all([import("../../../../lib/bedarfsprognose.js"), import("../../../../lib/vorschauAblauf.js")]);
  if (!vbSinneAn()) return { prognose: bedarfsprognose, vorschau: ablaufVorschau };
  // Z1 fix 4 (clé AN) : la même lecture que la file C2 (lvCockpitLesen) et le même juge (tracker ou lvAlarme) ; le plan compté par weekEinsaetze.
  const [{ lvCockpitLesen }, { lvAlarmeTracker }, { lvAlarme }, { trackerAn }, { weekEinsaetzeGemerkt }] = await Promise.all([
    import("../../../projekte/lvCockpit.js"), import("../../../projekte/alarmZentrale.js"), import("../../../projekte/lvLose.js"),
    import("../../../projekte/trackerEinstellungen.js"), import("../../../../lib/weekEinsaetzeCache.js")]);
  let lvDaten = null;
  try { lvDaten = lvEhrlich(await lvCockpitLesen()); } catch { lvDaten = null; }
  let tracker = false;
  try { tracker = trackerAn() === true; } catch { tracker = false; }
  return { prognose: bedarfsprognose, vorschau: ablaufVorschau, lvDaten, lvTracker: tracker ? lvAlarmeTracker : lvAlarme, zaehlen: (w) => weekEinsaetzeGemerkt(w).length };
}

/** @param {{ quellen?: Function|null, start?: object|null, fabriken?: Function, prognoseIstPorte?: object|null }} props */
const fabrikenStandard = mitO2(echteFabriken);   // Q3 · O2 : AUS, echteFabriken telle quelle
export default function Vorausblick({ quellen = null, start = null, fabriken = fabrikenStandard, prognoseIstPorte = null } = {}) {
  const an = kontrolleAn();
  const [dRoh, setD] = useState(start); const d = vorausblickSicht(dRoh);   // FIX-PROFILS G2 : à l'écran (AUS : le même objet)
  const piAn = prognoseIstAn();   // N3 point 4 : AUS → false, rien de ce qui suit ne s'exécute
  const [vg, setVg] = useState(undefined);
  // l'hôte passe une flèche neuve à chaque rendu (la Lage se repeint chaque minute) : la dernière est gardée, le calcul
  // ne suit PAS ses changements — une fois après le premier dessin, puis toutes les 5 minutes.
  const quelleRef = useRef(quellen);
  quelleRef.current = quellen;
  const hatQuelle = !!quellen, gelesen = usePlanUngelesen();
  useEffect(() => {
    if (!an || !hatQuelle || start) return undefined;
    let lebt = true, spaeter = 0; const nochmal = (ms) => { clearTimeout(spaeter); if (lebt) spaeter = setTimeout(() => (dossierDa(((quelleRef.current && quelleRef.current()) || {}).vw) ? rechne() : nochmal(1500)), ms); };   // 23.12 : le dossier pas encore lu → on refait dès qu'il est là, sans attendre 5 minutes
    const rechne = async () => {
      try {
        const f = await fabriken(); const q0 = quelleRef.current; if (!q0) return; let qv = null; const q = () => (qv = quellenEhrlich(q0()));   // Z1 fusion : `qv` garde la lecture pour N3
        const r = await medizinVorab(() => vorausblickRechnen(q(), f)); { if (lebt) setD(r); if (q2An()) vorausblickMelden(r); if (nochOffen(r)) nochmal(dossierDa((qv || {}).vw) ? 30000 : 1500); }   // Q2 ligne 83 (t2) : le résultat déposé pour la bande
        if (piAn) {   // N3 point 4 : la photographie du jour (au mieux) puis la comparaison — un échec ne touche jamais le Vorausblick
          try { const { prognoseIstNachziehen } = await ladenNachDerLage(() => import("../../q2rest/prognoseIstLaden.js")); const v = await prognoseIstNachziehen({ q: qv, f, d: r, ...(prognoseIstPorte || {}) }); if (lebt) setVg(v || { fehler: true }); }
          catch { if (lebt) setVg({ fehler: true }); }
        }
      }
      catch { if (lebt) setD({ fehler: true }); }
    };
    const t = setTimeout(rechne, 0);
    const iv = setInterval(rechne, NEU_MS);
    return () => { lebt = false; clearTimeout(t); clearTimeout(spaeter); clearInterval(iv); };
  }, [an, hatQuelle, start, fabriken, piAn, prognoseIstPorte, gelesen]);
  if (!an || (!quellen && !start)) return null;
  const mitIst = (karte) => (piAn ? <>{karte}<PrognoseIstKarte v={vg} />{prognoseBasenAn() ? <PrognoseBasenKarte v={vg} /> : null}</> : karte);   // N3 point 4 : AUS → la carte d'hier, seule
  const mitVergleich = (karte) => (datiertAn() ? <>{mitIst(karte)}<PrognoseDatiertKarte /></> : mitIst(karte));   // C4 23.12 : planspiel:prognose_datiert_1223 — AUS : la ligne d'au-dessus, seule
  if (premiumUeberallAn()) return mitVergleich(<><VorausblickPremium d={d} />{d && d.o2 ? <VorausO2 o2={d.o2} /> : null}</>);   // Z1 D1 : zwilling:premium_ueberall_1213 — AUS : la suite, d'hier   // Q3 · O2

  const ab = d && d.abdeckung;
  const ap = d && d.ablauf;
  const fehlend = ab && Array.isArray(ab.fehlend) ? ab.fehlend : [];
  const defizitKw = ab && Array.isArray(ab.wochen) ? ab.wochen.filter((w) => w.defizit > 0).length : 0;
  return mitVergleich(<>
    <section className="sx-karte z6v" data-anker="zwilling.vorausblick" aria-labelledby="z6v-t">
      <style>{CSS}</style>
      <div className="z6v-kopf">
        <h3 id="z6v-t"><span className="z6v-ikon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
        </span>{tt(VB_TITEL)}</h3>
        <span className="z6v-meta">{tt("Die nächsten 4 Wochen")}</span>
      </div>
      {!d ? <div className="z6v-teil"><p className="z6v-hinweis" role="status">{tt("Wird berechnet …")}</p></div> : null}
      {d && d.fehler ? <div className="z6v-teil"><p className="z6v-hinweis" role="alert">{tt("Der Vorausblick konnte nicht berechnet werden.")}</p></div> : null}
      {d && !d.fehler ? (
        <>
          <div className="z6v-teil" data-teil="abdeckung">
            <h4>{tt("Abdeckung je KW")}</h4>
            {ab.stand === NICHT_GEMESSEN ? <><p className="z6v-hinweis">{nichtLesbar(ab) ? `${tt(gross(nichtLesbar(ab).kurz))} — ${tt(nichtLesbar(ab).satz)}` : tt("Nicht gemessen — der Wochenplan ist nicht geladen.")}</p><FragWerEsWeiss grund={ab.grund} /></> : (
              <>
                <ul className="z6v-kw">
                  {ab.wochen.map((w) => (
                    <li key={`${w.isoJahr}-${w.kw}`} className="z6v-kachel" {...(w.ton !== "ok" ? { "data-ton": w.ton } : {})} data-kw={w.kw}>
                      <b>{tt("KW")} {w.kw}</b>
                      <strong>{w.defizit > 0 ? `−${w.defizit}` : w.kapazitaet}</strong>
                      <span>{w.defizit > 0 ? `${tt("fehlen")} · ${w.funktionen.slice(0, 2).map((f) => f.funktion).join(", ")}` : `${tt("verfügbar")} · ${tt("Bedarf")} ${w.bedarf}`}</span>
                    </li>
                  ))}
                </ul>
                {!ab.wochen.length ? <p className="z6v-hinweis">{tt(leerSatz("Kein Bedarf in den nächsten 4 Wochen geplant."))}</p> : null}
                {fehlend.length ? <p className="z6v-hinweis" data-ton="warn">{tt("Teilweise gemessen — nicht gelesen:")} {fehlend.map((f) => tt(QUELLE_TEXT[f] || f)).join(", ")}</p> : null}
                {!fehlend.length && ab.wochen.length && !defizitKw ? <p className="z6v-ruhe"><i aria-hidden="true">✓</i>{tt("Alle Wochen sind gedeckt.")}</p> : null}
              </>
            )}
          </div>
          <div className="z6v-teil" data-teil="ablauf">
            <h4>{tt("Nachweise, die vor einem Einsatz ablaufen")}</h4>
            {ap.stand === NICHT_GEMESSEN ? <p className="z6v-hinweis">{tt("Nicht gemessen — Dokumente oder Plan nicht geladen.")}</p>
              : !ap.treffer.length ? <p className="z6v-ruhe"><i aria-hidden="true">✓</i>{tt(leerSatz("Kein Nachweis läuft vor einem geplanten Einsatz ab."))}</p> : (
                <ul className="z6v-liste">
                  {ap.treffer.slice(0, ZEIGEN).map((x) => (
                    <li key={x.id} className="z6v-li" data-ablauf={x.id}>
                      <span>{x.stueck || tt("Nachweis")}{x.gueltigBis ? ` · ${tt("gültig bis")} ${kurzTag(x.gueltigBis)}` : ""}</span>
                      <span>{x.schichten} {tt(x.schichten === 1 ? "Schicht" : "Schichten")}{x.ersteTag ? ` · ${tt("ab")} ${kurzTag(x.ersteTag)}` : ""}</span>
                    </li>
                  ))}
                  {ap.treffer.length > ZEIGEN ? <li className="z6v-li"><span>{tt("und")} {ap.treffer.length - ZEIGEN} {tt("weitere")}</span><span /></li> : null}
                </ul>
              )}
          </div>
          {d.abwesenheit ? (
            <div className="z6v-teil" data-teil="abwesenheit">
              <style>{".z6v [data-teil=abwesenheit] .z6v-kachel span{white-space:normal;overflow:visible;line-height:1.35}"}</style>
              <h4>{tt("Abwesenheiten je KW")}</h4>
              {d.abwesenheit.stand !== "gemessen" ? <p className="z6v-hinweis">{tt("Nicht gemessen — die Anträge sind nicht geladen.")}</p> : (
                <>
                  <ul className="z6v-kw">
                    {abwesenheitKacheln(d.abwesenheit).map((k) => (
                      <li key={k.montag} className="z6v-kachel" {...(k.ton && k.ton !== "ok" ? { "data-ton": k.ton } : {})} data-kw={k.kw}>
                        <b>{tt("KW")} {k.kw}</b><strong>{k.wert}</strong><span title={tt(k.fuss)}>{tt(k.fuss)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="z6v-hinweis">{tt(ABW_HINWEIS)}{d.abwesenheit.planGelesen ? "" : ` ${tt("Betroffene Schichten nicht gemessen — der Wochenplan ist nicht geladen.")}`}</p>
                </>
              )}
            </div>
          ) : null}
          {d.lv ? (
            <div className="z6v-teil" data-teil="lv">
              <h4>{tt("LV-Budget bis Projektende")}</h4>
              {d.lv.stand === NICHT_GEMESSEN ? <p className="z6v-hinweis">{tt("Nicht gemessen — die Projekte sind nicht geladen.")}</p>
                : !d.lv.alarme.length ? <p className="z6v-ruhe"><i aria-hidden="true">✓</i>{tt("Kein LV-Budget läuft vor Projektende aus.")}</p> : (
                  <ul className="z6v-liste">
                    {d.lv.alarme.slice(0, ZEIGEN).map((x) => (
                      <li key={x.id} className="z6v-li" data-lv={x.id}>
                        <span>{x.titel}{x.geschaetzt ? <span className="z6v-schaetz" title={tt("Hochrechnung bis Projektende, noch nicht gemessen")}>{tt("geschätzt")}</span> : null}</span>
                        <span>{tt(x.prioritaet === "kritisch" ? "erschöpft" : x.geschaetzt ? "Prognose" : "Alarm")}</span>
                      </li>
                    ))}
                    {d.lv.alarme.length > ZEIGEN ? <li className="z6v-li"><span>{tt("und")} {d.lv.alarme.length - ZEIGEN} {tt("weitere")}</span><span /></li> : null}
                  </ul>
                )}
            </div>
          ) : null}
          {d.ungewoehnlich ? (
            <div className="z6v-teil" data-teil="ungewoehnlich">
              <h4>{tt("Ungewöhnlich im Wochenplan")}</h4>
              {d.ungewoehnlich.stand === NICHT_GEMESSEN ? <p className="z6v-hinweis">{tt("Nicht gemessen — der Wochenplan ist nicht geladen.")}</p>
                : d.ungewoehnlich.stand === ZU_WENIG_VERLAUF ? <p className="z6v-hinweis">{tt("Zu wenig Verlauf für einen Vergleich")} ({d.ungewoehnlich.punkte} {tt("von")} {d.ungewoehnlich.mindestens} {tt("Wochen")}).</p>
                : !d.ungewoehnlich.ausreisser.length ? <p className="z6v-ruhe"><i aria-hidden="true">✓</i>{tt("Die geplanten Schichten liegen im üblichen Rahmen.")}</p> : (
                  <ul className="z6v-liste">
                    {d.ungewoehnlich.ausreisser.slice(0, ZEIGEN).map((x) => (
                      <li key={x.titel} className="z6v-li" data-ausreisser={x.titel}>
                        <span>{x.titel} · {x.wert} {tt(x.wert === 1 ? "Schicht" : "Schichten")}</span>
                        <span>{tt(x.richtung === "hoch" ? "deutlich mehr als üblich" : "deutlich weniger als üblich")}{d.ungewoehnlich.roh && Number.isFinite(d.ungewoehnlich.roh.median) ? ` · ${tt("üblich")} ${Number(d.ungewoehnlich.roh.median).toLocaleString("de-DE", { maximumFractionDigits: 1 })}` : ""}</span>
                      </li>
                    ))}
                  </ul>
                )}
            </div>
          ) : null}
        </>
      ) : null}
    </section>
    {d && d.o2 ? <VorausO2 o2={d.o2} /> : null}{/* Q3 · O2 : AUS, d.o2 absent */}
  </>);
}
