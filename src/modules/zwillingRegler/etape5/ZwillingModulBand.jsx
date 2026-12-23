// ============================================================
//  Z1 · ÉTAPE 5 (13.12.2026) — LA BANDE ZWILLING EN TÊTE DE CHAQUE ÉCRAN (clé zwilling:modul_band_1213 ; AUS : rien).
//
//  Une bande compacte sous la bande du Ressort, sur chaque écran de module (modulKarte.js) :
//   · l'état de ce qu'on regarde : combien de faits attendent ici, le pire, les heures en jeu QUAND elles sont connues ;
//   · la meilleure action (le premier fait par effet), un clic ouvre son ancre sur l'écran ;
//   · « Was hier ansteht » : les faits de l'écran triés par effet, chacun avec « Warum? » (la chaîne des causes) et,
//     pour une Schicht ou une Baustelle, son fil (« Verbunden », le volet existant) ;
//   · « Was wäre wenn? » : le simulateur existant du module (Planungsassistent, Netz), si le profil l'atteint.
//  Rien n'est écrit, rien n'est calculé de neuf : la file de décisions (mêmes droits que le Kompass). Écran de paie :
//  l'avancement seul. Styles propres (préfixe zmb-, jetons de l'app), clair et sombre, 390 px à 1440 px.
//  fix 5 (13.12.2026, Audit A point 7) : la phrase du chapitre 6 porte « geplant » tant que son comportement n'est pas
//  codé et allumé (../verhalten/register.js) — la bande ne présente plus une promesse comme un fait.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { bandStand, warumKette, fadenObjekt } from "./gesten.js"; import { fadenPremiumAn } from "../conceptReste/FadenPremium.jsx";
import { modulBandAn, wasWaereUeberallAn } from "./schalter.js"; import { simAbsichtSetzen } from "../q6/simAbsicht.js"; import { ablaufSimSetzen } from "../ablaeufeNeu/schalter.js";   // Z1 · Q6 l.87 (13.12) : sans renvoi commun, sans effet
import WasWaerePanel from "./WasWaerePanel.jsx"; import { wasWaereFuer } from "./wasWaereJeAnsicht.js"; import { grenzenL7An } from "../grenzenL7/schalter.js"; import { ohneStundenwert } from "../grenzenL7/ohneStundenwert.js";   // Z1 Zeile 201 (13.12) : zwilling:was_waere_ueberall_1213 — « Was wäre wenn? » inline ; AUS : rien
import { zwillingMelden } from "./zwillingStand.js"; import { lohnFall, useLohnStand } from "../../zwillingZustand/lohnStand1223.js"; import { zwillingNeuAn } from "../../zwillingNeu/kern/schalter.js";
import { raccord7An } from "../raccord7/schalter.js";
import { premiumUeberallAn } from "../premium/schalter.js"; import EntlastenFalte from "../../../components/EntlastenFalte.jsx"; import { bandKurz, entlastenAn } from "../../../lib/hotfixEntlasten1215.js"; import BandPremium from "../premium/BandPremium.jsx"; import { bandPremiumResteAn } from "../premium/bandPremiumReste.jsx";   // Z1 D1 (13.12)
import { useBandHandeln } from "../verhalten/useBandHandeln.js";   // Z1 Fähigkeit 9 (13.12) : zwilling:band_handeln_1213 — src/modules/zwillingRegler/verhalten/bandHandeln.js ; AUS : rien
import { useBandPrognose } from "../q2/bandPrognose.js"; import AbwesenheitErsatz from "../q2/AbwesenheitErsatz.jsx"; /* Z1 Q2 ligne 83 (AUS : null) */ import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx"; import BandReste from "../conceptReste/BandReste.jsx"; import { useBandReste } from "../conceptReste/bandReste.js";   // Z1 C16 (13.12) : zwilling:concept_reste_1213 — AUS : rien

import { planLinkAn } from "../../planspiel1215/host/plan1222/profile/planZiel.js"; import PlanLink from "../../planspiel1215/host/plan1222/profile/PlanLink.jsx"; import { MODUL_KARTE } from "./modulKarte.js"; import { qmInfoAn } from "../../audit/qmInfo.js";   // PLAN 22.12 (planspiel:plan_konzept_1222 ; AUS : la bande seule)
const MAX = 4; const BandPremiumModul = BandPremium; const BandPremiumGefaltet = (p) => <EntlastenFalte id={`band.${p.view}`} titel={tt("Digitaler Zwilling")} kurz={bandKurz(p.s)}><BandPremium {...p} /></EntlastenFalte>;   /* hotfix:entlasten_1215 : la bande premium repliée sur sa ligne (AUS : BandPremium tel quel, l.139) */
/** « 2026-12-15 » → « Di 15.12. » (jour de Berlin) ; autre chose : tel quel. */
export function tagKurz(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return String(iso || "");
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
  const wt = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][d.getUTCDay()];
  return `${wt} ${m[3]}.${m[2]}.`;
}
const SCHWERE_TEXT = Object.freeze({ rot: "dringend", orange: "wichtig", info: "Hinweis" });
/** fix 5 (Audit A, point 7) : une phrase du chapitre 6 dont le comportement n'est pas codé n'est pas un fait. */
const GEPLANT_TITEL = "Geplant: der Zwilling tut das auf diesem Schirm noch nicht.";

const CSS = `
.zmb{--zmb-r:14px;display:flex;flex-direction:column;gap:10px;margin:0 0 16px;padding:12px 16px;border:1px solid var(--linie-weich);border-radius:var(--zmb-r);background:linear-gradient(120deg,color-mix(in oklab,var(--akzent) 6%,var(--flaeche)),var(--flaeche) 55%);box-shadow:0 1px 2px color-mix(in srgb,var(--tinte) 5%,transparent),0 4px 16px color-mix(in srgb,var(--tinte) 4%,transparent);color:var(--tinte);min-width:0;box-sizing:border-box}
.zmb-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;min-width:0}
.zmb-marke{display:inline-flex;align-items:center;gap:6px;flex:none;padding:3px 10px 3px 6px;border-radius:999px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-sm);font-weight:700;letter-spacing:.02em}
.zmb-marke svg{flex:none}
.zmb-stand{flex:1 1 16rem;min-width:0;display:flex;flex-direction:column;gap:2px}
.zmb-stand b{font-size:var(--fs-md);font-weight:650;line-height:1.35}
.zmb-stand span{font-size:var(--fs-sm);line-height:1.45;color:var(--tx-muted)}
.zmb-gesten{display:flex;flex-wrap:wrap;align-items:center;gap:6px;flex:none}
.zmb-k{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;padding:0 12px;box-sizing:border-box;border:1px solid var(--linie);border-radius:999px;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-md);font-weight:600;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s}
.zmb-k:hover{border-color:var(--akzent);background:var(--akzent-weich)}
.zmb-k[data-haupt]{border-color:transparent;background:var(--tinte);color:var(--flaeche)}
.zmb-k[data-haupt]:hover{background:color-mix(in oklab,var(--tinte) 86%,var(--akzent));color:var(--flaeche)}
.zmb-k:focus-visible,.zmb-warum>summary:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zmb-pille{display:inline-flex;align-items:center;min-height:20px;padding:0 8px;border-radius:999px;font-size:var(--fs-xs);font-weight:700;font-variant-numeric:tabular-nums}
.zmb-pille[data-ton=rot]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.zmb-pille[data-ton=orange]{background:var(--st-warn-fl);color:var(--st-warn)}
.zmb-pille[data-ton=ok]{background:var(--st-ok-fl);color:var(--st-ok)}
.zmb-pille[data-ton=info]{background:var(--st-info-fl);color:var(--st-info)}
.zmb-pille[data-ton=geplant]{min-height:22px;padding:0 9px;border:1px dashed var(--linie);background:transparent;color:var(--tx-body);font-size:var(--fs-sm);font-weight:650;white-space:nowrap}
.zmb-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;border-top:1px solid var(--linie-weich)}
.zmb-fall{display:flex;flex-direction:column;gap:6px;padding:10px 0;border-bottom:1px solid var(--linie-weich);min-width:0}
.zmb-fall:last-child{border-bottom:0;padding-bottom:2px}
.zmb-fall-z{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;min-width:0}
.zmb-fall-t{flex:1 1 14rem;min-width:0;font-size:var(--fs-md);font-weight:600;line-height:1.4;overflow-wrap:anywhere}
.zmb-fall-m{font-size:var(--fs-sm);color:var(--tx-muted);overflow-wrap:anywhere}
.zmb-warum{min-width:0}
.zmb-warum>summary{display:inline-flex;align-items:center;gap:4px;min-height:28px;padding:0 10px;border-radius:999px;border:1px dashed var(--linie);color:var(--tx-body);font-size:var(--fs-sm);font-weight:600;cursor:pointer;list-style:none}
.zmb-warum>summary::-webkit-details-marker{display:none}
.zmb-warum[open]>summary{border-style:solid;background:var(--grund)}
.zmb-kette{position:relative;margin:8px 0 0;padding:0 0 0 18px;list-style:none;display:flex;flex-direction:column;gap:6px}
.zmb-kette::before{content:"";position:absolute;left:5px;top:6px;bottom:6px;width:2px;border-radius:2px;background:var(--linie)}
.zmb-kette li{position:relative;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.zmb-kette li::before{content:"";position:absolute;left:-17px;top:5px;width:8px;height:8px;border-radius:999px;background:var(--flaeche);border:2px solid var(--akzent)}
.zmb-kette li[data-art=fakt]{color:var(--tinte);font-weight:600}
.zmb-kette small{display:block;font-size:var(--fs-xs);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--tx-muted)}
.zmb-mehr{margin:0;font-size:var(--fs-sm);color:var(--tx-muted)}
.zmb .vb-leiste{margin:0;display:flex;flex-direction:column;gap:8px;min-width:0}
.zmb .vb-leiste>button{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;min-height:28px;padding:0 10px;border:1px solid var(--linie);border-radius:999px;background:transparent;color:var(--tx-body);font:inherit;font-size:var(--fs-sm);font-weight:600;line-height:1;cursor:pointer}
.zmb .vb-leiste>button:hover{border-color:var(--akzent);background:var(--akzent-weich)}
@media(pointer:coarse){.zmb .vb-leiste>button{min-height:38px}}
@media(max-width:640px){.zmb{padding:12px;margin-bottom:12px}.zmb-gesten{width:100%}.zmb-gesten>.zmb-k{flex:1 1 auto}}
@media(pointer:coarse){.zmb-k{min-height:42px}.zmb-warum>summary{min-height:38px}}
`;

const Ikon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="8" cy="12" r="5" /><circle cx="16" cy="12" r="5" />
  </svg>
);

const KETTE_WORT = Object.freeze({ fakt: "Festgestellt", ursache: "Ursache", ungemessen: "Nicht gemessen", ausloeser: "Auslöser", katalog: "Im Katalog", erstes: "Erstes Ereignis" }); const GEHANDELT_STIL = { flexWrap: "wrap", gap: "4px 8px", padding: "6px 6px 6px 12px", borderRadius: 14, lineHeight: 1.35 }; const GRENZE_STIL = { flexBasis: "100%", paddingRight: 6, fontWeight: 500, color: "var(--tx-body)" };

function Warum({ e, schutz }) {
  const k = warumKette(e, { schutz });
  return (
    <details className="zmb-warum" data-geste="warum">
      <summary>{tt("Warum?")}</summary>
      <ol className="zmb-kette" aria-label={tt("Ursachenkette")}>
        {k.map((x, i) => (
          <li key={i} data-art={x.art}><small>{tt(KETTE_WORT[x.art])}{x.eig ? ` · ${tt("von der Geschäftsführung gewählt")}` : ""}</small>{tt(x.text)}</li>
        ))}
      </ol>
    </details>
  );
}

/** Z1 Fähigkeit 9 : ce que le Zwilling a fait seul sur cet écran (une fois), avec « Rückgängig » tant que pas repris. */
function BandGehandelt({ h }) {   // Z1 F5b (13.12) : styles en ligne — rendus seulement quand une action est partie (AUS : la bande d'hier à l'octet)
  const [zurueck, setZurueck] = useState(null);
  return (
    <span className="zmb-pille" data-ton="ok" data-geste="gehandelt" role="status" style={GEHANDELT_STIL}>
      {tt("Vom Zwilling erledigt")}: {tt(h.text)}{" "}
      {zurueck ? <b>· {tt(zurueck.zurueck ? "Zurückgenommen" : "Rückgängig nicht möglich")}</b>
        : <button type="button" className="zmb-k" data-geste="rueckgaengig" onClick={async () => setZurueck(await h.rueckgaengig())}>{tt("Rückgängig")}</button>}{h.grenze ? <span className="zmb-fall-m" data-geste="rueckgaengig-grenze" style={GRENZE_STIL}>{" "}{tt(h.grenze)}</span> : null}
    </span>
  );
}

/**
 * @param {{ view: string, drole: string, welt: object, ansichten: string[], go: Function, an?: boolean, faelle?: Array, jetzt?: string }} p
 * `an` et `faelle` : bancs et scènes ; sinon la clé et la file réelles.
 */
function Band({ view = "", drole = "", welt = null, ansichten = [], go = null, an = undefined, faelle = undefined, jetzt = undefined, listeOffen = false, wasWaereOffen = false, wasWaereQuellen = null, handelnSzene = null } = {}) {
  const ein = an === undefined ? modulBandAn() : !!an;
  const [alle, setAlle] = useState(false);
  const [liste, setListe] = useState(!!listeOffen);
  const [ww, setWw] = useState(!!wasWaereOffen); const lohnS = useLohnStand(), lohnF = useMemo(() => (zwillingNeuAn() ? lohnFall(view, ansichten, lohnS) : null), [view, ansichten, lohnS]);   // Z1 Zeile 201 ; Lohn : ce que le Prüfassistent a trouvé (clé zwilling:nach_planspiel_1223 ; AUS : null)
  const s0 = useMemo(() => (ein ? bandStand({ profil: drole, view, welt, ansichten, jetzt, faelle, lohn: lohnF }) : null), [ein, drole, view, welt, ansichten, jetzt, faelle, lohnF]); const { s, reste } = useBandReste(ein, s0);; const prognose = useBandPrognose(ein, view, { schutz: s0 && s0.schutz, ansichten });   // Z1 C16 · Z1 Q2 ligne 83 (prévision du Vorausblick, AUS : null) : AUS → s = s0
  // Z1 · 5b : le stand de cet écran, déposé pour l'aperçu d'impact et pour la voix (Josan-Knopf) — AUS : rien déposé.
  const melden = ein || raccord7An();   // Z1 raccordement 7 (13.12) : sous zwilling:raccord_7_1213, le monde est déposé même bande éteinte (band: null)
  useEffect(() => {
    if (!melden) return undefined;
    zwillingMelden({ profil: drole, view, welt, ansichten, band: s });
    return () => zwillingMelden(null);
  }, [melden, drole, view, welt, ansichten, s]);
  const handeln0 = useBandHandeln({ bandAn: ein && (!premiumUeberallAn() || bandPremiumResteAn()), view, schutz: s ? s.schutz : null, fakt: s ? s.beste : null, profil: drole }); const handeln = handelnSzene || handeln0;   /* scènes de capture seulement (handelnSzene) */   // Z1 Fähigkeit 9 : AUS → null ; bande premium : rien ne part (elle ne montrerait pas « Rückgängig »)
  if (!s) return null;
  const wwAn = ein && wasWaereUeberallAn() && ((wasWaereFuer(view, { grenzen: grenzenL7An() }) || {}).arten || []).length > 0;   // Z1 Zeile 201 : AUS → false, la bande d'hier
  const wwKnopf = wwAn ? <button type="button" className="zmb-k" aria-expanded={ww} data-geste="was-waere-inline" onClick={() => setWw(!ww)}>{tt("Was wäre wenn?")}</button> : null;
  const wwPanel = wwAn && ww ? <WasWaerePanel view={view} drole={drole} s={s} go={go} jetzt={jetzt} quellen={wasWaereQuellen} /> : null; const BandPremium = entlastenAn() ? BandPremiumGefaltet : BandPremiumModul;   // hotfix:entlasten_1215
  if (premiumUeberallAn()) return <BandPremium s={s} view={view} drole={drole} welt={welt} go={go} listeOffen={listeOffen} {...(prognose ? { prognose } : {})} {...(wwAn ? { wasWaere: { offen: ww, umschalten: () => setWw(!ww), panel: wwPanel } } : {})} {...(bandPremiumResteAn() ? { handeln, reste: { ...reste, jetzt } } : {})} {...(fadenPremiumAn() ? { faden: reste } : {})} />;   // Z1 D1 : AUS → la suite, d'hier
  const lohn = s.schutz === "lohn";
  const gehe = (e) => { if (typeof go === "function") go((e && e.sicht) || view, e && e.anker ? { anker: e.anker } : undefined); };
  const satz = s.anzahl
    ? `${s.anzahl} ${tt(s.anzahl === 1 ? "Punkt wartet hier" : "Punkte warten hier")}${s.stunden != null ? ` · ${s.stunden} ${tt("Std. im Spiel")}` : ""}${s.ungemessen ? ` · ${s.ungemessen} ${tt("nicht gemessen")}` : ""}`
    : tt(s.ungemessen ? "Noch nicht alles gemessen" : "Hier ist alles im grünen Bereich");
  const sicht = alle ? s.faelle : s.faelle.slice(0, MAX);
  return (
    <section className="zmb no-print" data-anker="zwilling.modul-band" data-view={view} aria-label={tt("Digitaler Zwilling")}>
      <style>{CSS}</style>
      <div className="zmb-kopf">
        <span className="zmb-marke"><Ikon />{tt("Zwilling")}</span>
        <div className="zmb-stand">
          <b>{satz}{s.schwere && s.schwere !== "info" ? <> <span className="zmb-pille" data-ton={s.schwere}>{tt(SCHWERE_TEXT[s.schwere])}</span></> : null}
            {!s.anzahl && !s.ungemessen ? <> <span className="zmb-pille" data-ton="ok">{tt("ruhig")}</span></> : null}</b>
          <span>{tt(s.modul)} · {tt(s.satz)}{s.geplant ? <> <span className="zmb-pille zmb-geplant" data-ton="geplant" data-satz="geplant" title={tt(GEPLANT_TITEL)}>{tt("geplant")}</span></> : null}</span>{prognose ? <span className="zmb-prognose" data-prognose={prognose.art} data-ton={prognose.ton} style={{ color: prognose.ton === "gefahr" ? "var(--st-gefahr)" : prognose.ton === "warn" ? "var(--st-warn)" : "var(--tx-body)", fontWeight: prognose.ton === "offen" ? 400 : 600 }}>{tt(prognose.text)}</span> : null}
        </div>
        <div className="zmb-gesten">
          {s.beste ? <button type="button" className="zmb-k" data-haupt="" data-geste="beste-aktion" onClick={() => gehe(s.beste)}>{tt("Zuerst")}: {tt(s.beste.text)}</button> : null}
          {handeln ? <BandGehandelt h={handeln} /> : null}
          {s.faelle.length ? <button type="button" className="zmb-k" aria-expanded={liste} data-geste="liste" onClick={() => setListe(!liste)}>{tt(liste ? "Weniger" : "Was hier ansteht")} {liste ? "" : <span className="zmb-pille" data-ton="info">{s.faelle.length}</span>}</button> : null}
          {wwAn ? wwKnopf : s.simulator ? <button type="button" className="zmb-k" data-geste="was-waere-wenn" onClick={() => { simAbsichtSetzen(s.simulator); ablaufSimSetzen(s.simulator); if (typeof go === "function") go(s.simulator.view); }}>{tt(s.simulator.text)}</button> : null}
        </div>
      </div>
      {wwPanel}
      {s.faelle.length && liste ? (
        <>
          <ul className="zmb-liste" aria-label={tt("Was hier ansteht · nach Wirkung")}>
            {sicht.map((e) => {
              const objekt = lohn ? null : fadenObjekt(e, s.faden);
              return (
                <li key={e.id} className="zmb-fall" data-regel={e.regel}>
                  <div className="zmb-fall-z">
                    <span className="zmb-pille" data-ton={e.nichtGemessen ? "info" : e.schwere}>{e.anzahl != null && !lohn ? e.anzahl : e.nichtGemessen ? "?" : "!"}</span>
                    <span className="zmb-fall-t">{tt(e.text)}</span>
                    {!lohn && (e.baustelle || e.tag) ? <span className="zmb-fall-m">{[e.baustelle, e.tag ? tagKurz(e.tag) : ""].filter(Boolean).join(" · ")}</span> : null}{e.imSpiel ? <span className="zmb-pille" data-ton="info" data-imspiel="">{String(e.imSpiel.h).replace(".", ",")} {tt("Std. im Spiel")}</span> : null}{ohneStundenwert(e, lohn) ? <span className="zmb-pille" data-ton="info" data-ohne-stundenwert="">{tt("ohne Stundenwert")}</span> : null}
                  </div>
                  <div className="zmb-fall-z">
                    {reste.an ? <BandReste e={e} schutz={s.schutz} plan={reste.plan} faelle={s.faelle} fakten={reste.fakten} go={go} jetzt={jetzt} /> : <Warum e={e} schutz={s.schutz} />}
                    {e.anker && typeof go === "function" ? <button type="button" className="zmb-k" data-geste="oeffnen" onClick={() => gehe(e)}>{tt("Öffnen")}</button> : null}
                    {objekt ? <VerbundenKnopf objekt={objekt} welt={welt} profil={drole} onGehZu={(a) => { if (typeof go === "function" && a && a.view) go(a.view, a.anker ? { anker: a.anker } : undefined); }} /> : null}
                  </div>{e.regel === "ausfall" && e.zwillingVia === "zustand" && !lohn ? <AbwesenheitErsatz faktId={e.id} /> : null}
                </li>
              );
            })}
          </ul>
          {s.faelle.length > MAX ? (
            <button type="button" className="zmb-k" data-geste="alle" onClick={() => setAlle(!alle)} style={{ alignSelf: "flex-start" }}>
              {tt(alle ? "Weniger zeigen" : "Alle zeigen")} {alle ? "" : `(${s.faelle.length})`}
            </button>
          ) : null}
        </>
      ) : null}
    </section>
  );
}

/** La bande, puis « Im Planspiel zeigen » (PLAN 22.12, T11) : chaque écran connaît son lieu dans la ville. Clé AUS : la bande d'hier. */
export default function ZwillingModulBand(p = {}) {
  const link = !!MODUL_KARTE[p.view] && p.view !== "mein_zwilling" && (p.an === undefined ? modulBandAn() : !!p.an) && planLinkAn(p.drole);
  const band = p.view === "qmcockpit" && qmInfoAn() ? null : <Band {...p} />;   // QM : l'écran répond lui-même (« Läuft alles so, wie es soll? ») ; pas de « ruhig » d'un autre calcul au-dessus
  return link ? <>{band}<PlanLink view={p.view} /></> : band;
}
