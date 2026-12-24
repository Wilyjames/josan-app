// ============================================================
//  Z1 · ÉTAPE 5b (13.12.2026) — L'APERÇU D'IMPACT, POSÉ À CÔTÉ DU BOUTON QUI ENREGISTRE (clé zwilling:modul_band_1213 ;
//  AUS : rien rendu, rien lu — le formulaire est celui d'hier, à l'octet).
//
//  Un volet replié sous les boutons de décision : une ligne dit l'essentiel (Schichten, heures si le plan les porte,
//  profils touchés) ; ouvert, il montre les options rangées par leur effet (raccordement 3), ce qui s'ouvre et se ferme
//  dans la file, ce qui attend déjà sur ces Schichten, et la leçon d'Erfahrung qui vaut ici (raccordement 6).
//  Le monde vient du stand déposé par la bande (zwillingStand.js) : aucun prop de plus à travers la coque.
//  Rien n'est écrit : l'enregistrement reste le bouton du formulaire, avec sa question habituelle.
//  Styles propres (préfixe ziv-, jetons de l'app), clair et sombre, 390 px à 1440 px.
// ============================================================
import { useMemo } from "react"; import { faul } from "../../../components/FaulerBildschirm.jsx"; import { folgenVorGesteAn } from "../../zwillingFolgen/schalter.js"; import { GESTEN_NAMEN } from "../../zwillingFolgen/ereignis.js"; import { FolgenTauschTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { wochenplanImpakt1216An, fileGemerkt } from "../vorSpeichern/impaktSchnell1216.js";   // FIX-VITESSE 1216 (perf:wochenplan_impakt_1216 ; AUS : rien)
import { tt } from "../../../i18n.js";
import { modulBandAn } from "./schalter.js";
import { useZwillingStand } from "./zwillingStand.js";
import { freigabeImpakt, tauschImpakt, planSendenImpakt, bestaetigungImpakt } from "./impakt.js";
import { entscheidungenFuerOhneVeroeffentlichung } from "../../../lib/entscheidungen.js";
import { lektionKurz } from "../../../lib/smart/erfahrungSaetze.js";
import { useErfahrungLageQuellen } from "../../erfahrung/hooks.js";
import { raccord7An } from "../raccord7/schalter.js"; import { autopilotPlanungAn } from "../../autopilotPlanung/schalter.js";   // AUTO-PLAN (14.12) : aperçu avant chaque changement de cellule (concept §6)
import { R7_GESTEN, schichtBesetzungImpakt, urlaubImpakt, einsaetzeImZeitraum } from "../raccord7/stimme.js"; import { q2An } from "../q2/schalter.js"; import AbwesenheitErsatz from "../q2/AbwesenheitErsatz.jsx"; import { zellenImZeitraum } from "../q2/abwesenheitErsatz.js";   // Z1 Q2 ligne 93 (AUS : rien)
import { premiumUeberallAn } from "../premium/schalter.js"; import ImpaktPremium from "../premium/ImpaktPremium.jsx"; import { impaktMehr, impaktMehrAn, IMPAKT_MEHR_GESTEN } from "../impaktMehr/impaktMehr.js";   // Z1 D1 (13.12)   // Z1 raccordement 7 (13.12) : deux formulaires d'App.jsx, clé zwilling:raccord_7_1213 (AUS : rien)
import { q2ImpaktAn, folgenPruefen, folgenZeilen, FOLGE_ART, FOLGE_WORT, FOLGE_TITEL } from "../q2rest/impaktFolgen.js"; import { useImpaktFolgen } from "../q2rest/impaktFolgenLesen.js";   // N3 Q2 6.P1 (13.12) : lit, Einweisung, matériel — clé n3:q2_reste_1213 (AUS : rien lu, rien rendu)

const CSS = `
.ziv{grid-column:1/-1;margin:8px 0 0;border:1px solid var(--linie-weich);border-radius:12px;background:linear-gradient(120deg,color-mix(in oklab,var(--akzent) 5%,var(--flaeche)),var(--flaeche) 60%);color:var(--tinte);min-width:0;box-sizing:border-box}
.ziv>summary{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;min-height:40px;padding:6px 12px;cursor:pointer;list-style:none;border-radius:12px}
.ziv>summary::-webkit-details-marker{display:none}
.ziv>summary:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.ziv-marke{display:inline-flex;align-items:center;gap:5px;flex:none;padding:2px 9px 2px 5px;border-radius:999px;background:var(--akzent-weich);color:var(--akzent-tx);font-size:var(--fs-xs);font-weight:700;letter-spacing:.02em}
.ziv-satz{flex:1 1 14rem;min-width:0;font-size:var(--fs-md);font-weight:600;line-height:1.4;overflow-wrap:anywhere}
.ziv-auf{flex:none;font-size:var(--fs-sm);font-weight:600;color:var(--tx-muted)}
.ziv[open]>.ziv-sum .ziv-auf::after{content:" ▴"}
.ziv:not([open])>.ziv-sum .ziv-auf::after{content:" ▾"}
.ziv-k{display:flex;flex-direction:column;gap:12px;padding:4px 12px 12px;border-top:1px solid var(--linie-weich)}
.ziv-h{margin:8px 0 4px;font-size:var(--fs-xs);font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--tx-muted)}
.ziv-chips{display:flex;flex-wrap:wrap;gap:6px}
.ziv-chip{display:inline-flex;align-items:center;gap:4px;min-height:24px;padding:3px 10px;line-height:1.35;box-sizing:border-box;max-width:100%;border-radius:999px;border:1px solid var(--linie);background:var(--flaeche);font-size:var(--fs-sm);font-weight:600;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.ziv-opt{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));gap:8px;margin:0;padding:0;list-style:none}
.ziv-o{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border:1px solid var(--linie-weich);border-radius:10px;background:var(--flaeche);min-width:0}
.ziv-o b{font-size:var(--fs-md);line-height:1.35;overflow-wrap:anywhere}
.ziv-o ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px}
.ziv-p{display:flex;gap:6px;align-items:flex-start;font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
.ziv-p i{flex:none;width:8px;height:8px;margin-top:5px;border-radius:999px;background:var(--st-info)}
.ziv-p[data-art=rot] i{background:var(--st-gefahr)}
.ziv-p[data-art=ok] i{background:var(--st-ok)}
.ziv-rang{align-self:flex-start;min-height:20px;padding:0 8px;border-radius:999px;background:var(--grund);color:var(--tx-muted);font-size:var(--fs-xs);font-weight:700;display:inline-flex;align-items:center}
.ziv-l{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px}
.ziv-l li{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;font-size:var(--fs-sm);line-height:1.45;overflow-wrap:anywhere}
.ziv-pille{display:inline-flex;align-items:center;min-height:20px;padding:0 8px;border-radius:999px;font-size:var(--fs-xs);font-weight:700}
.ziv-pille[data-ton=rot]{background:var(--st-gefahr-fl);color:var(--st-gefahr)}
.ziv-pille[data-ton=orange]{background:var(--st-warn-fl);color:var(--st-warn)}
.ziv-pille[data-ton=ok]{background:var(--st-ok-fl);color:var(--st-ok)}
.ziv-pille[data-ton=info]{background:var(--st-info-fl);color:var(--st-info)}
.ziv-fuss{margin:0;font-size:var(--fs-xs);line-height:1.45;color:var(--tx-muted)}
.antrag-btns>.ziv,.k2-teamwrap>.ziv{flex:1 1 100%;width:100%}
@media(pointer:coarse){.ziv>summary{min-height:44px}}
`;

const Ikon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="8" cy="12" r="5" /><circle cx="16" cy="12" r="5" />
  </svg>
);
const TON = Object.freeze({ rot: "rot", orange: "orange", info: "info" }); const FolgenVorGeste = faul(() => import("../../zwillingFolgen/FolgenVorGeste.jsx"), { warte: (p) => p.mehr || null });   // T2 (24.12.2026), clé zwilling:folgen_vor_geste_1224 : chargé seulement quand la clé est allumée
const zahl = (n, eins, viele) => `${n} ${tt(n === 1 ? eins : viele)}`;

const ZIV_TON = Object.freeze({ gefahr: "rot", warn: "orange", ok: "ok", info: "info", ungemessen: "info" });
/** N3 Q2 6.P1 (clé n3:q2_reste_1213) : lit, Einweisung, matériel dans l'habit ziv- d'hier. AUS : `i.folgen` n'existe pas. */
function ZivFolgen({ f }) {
  const zeilen = folgenZeilen(f);
  if (!zeilen.length) return null;
  return (
    <div data-anker="zwilling.impakt.folgen">
      <p className="ziv-h">{tt(FOLGE_TITEL[f.modus] || FOLGE_TITEL.tausch)}</p>
      <ul className="ziv-l">
        {zeilen.map((z, k) => <li key={k} data-art={z.art || "stand"} data-ton={z.ton}><span className="ziv-pille" data-ton={ZIV_TON[z.ton] || "info"}>{tt(z.art ? FOLGE_ART[z.art] : FOLGE_WORT[z.ton] || "Hinweis")}</span>{tt(z.text)}</li>)}
      </ul>
    </div>
  );
}

/** La ligne repliée : l'essentiel, sans ouvrir. */
export function impaktSatz(i) {
  if (!i) return "";
  const teile = [];
  if (i.schichten) teile.push(zahl(i.schichten, "Schicht", "Schichten"));
  if (i.stunden != null) teile.push(`${String(i.stunden).replace(".", ",")} ${tt("Std. laut Plan mit Pause")}`);
  else if (i.schichten) teile.push(tt("Stunden nicht im Plan"));
  const profile = new Set(i.optionen.flatMap((o) => o.betroffen.map((b) => b.profil)));
  if (profile.size) teile.push(zahl(profile.size, "Profil betroffen", "Profile betroffen"));
  if (i.oeffnet.length) teile.push(zahl(i.oeffnet.length, "Punkt öffnet sich", "Punkte öffnen sich"));
  if (i.schliesst.length) teile.push(zahl(i.schliesst.length, "Punkt schließt sich", "Punkte schließen sich"));
  if (i.rot) teile.push(zahl(i.rot, "Punkt wird rot", "Punkte werden rot"));
  return teile.join(" · ") || tt("Keine Wirkung auf den Plan");
}

function Karte({ i, lektionen }) {
  if (premiumUeberallAn()) return <ImpaktPremium i={i} lektionen={lektionen} />;   // Z1 D1 : AUS → la suite, d'hier   // N3 Q2 6.P1 : `i.folgen` (clé n3:q2_reste_1213) rendu par ImpaktPremium aussi
  const lehren = (Array.isArray(lektionen) ? lektionen : []).slice(0, 2);
  // Un rang ne se montre que si les options diffèrent vraiment par leur effet : deux options égales ne se classent pas.
  const gestuft = new Set(i.optionen.map((o) => `${o.offeneStunden ?? "?"}|${o.rot || 0}`)).size > 1;
  return (
    <details className="ziv no-print" data-anker="zwilling.impakt" data-geste={i.geste}>
      {wochenplanImpakt1216An() ? <style href="fix1216-ziv" precedence="fix1216">{CSS}</style> : <style>{CSS}</style>}{/* FIX-VITESSE 1216 : AN, un seul <style> pour toutes les cases */}
      <summary className="ziv-sum">
        <span className="ziv-marke"><Ikon />{tt("Vorschau")}</span>
        <span className="ziv-satz">{impaktSatz(i)}{i.folgen && folgenPruefen(i.folgen) ? <> · {zahl(folgenPruefen(i.folgen), "Folge prüfen", "Folgen prüfen")}</> : null}</span>
        <span className="ziv-auf">{tt("Wirkung ansehen")}</span>
      </summary>
      <div className="ziv-k">
        <div>
          <p className="ziv-h">{tt(i.titel)}{gestuft ? <> · {tt("nach Wirkung geordnet")}</> : null}</p>
          <ul className="ziv-opt">
            {i.optionen.map((o) => (
              <li key={o.key} className="ziv-o" data-option={o.key}>
                {gestuft ? <span className="ziv-rang">{o.rang}.</span> : null}
                <b>{tt(o.label)}</b>
                <ul>
                  {o.punkte.map((p, k) => <li key={k} className="ziv-p" data-art={p.art}><i aria-hidden="true" />{p.zahl != null ? `${p.zahl} ` : ""}{tt(p.text)}</li>)}
                  {o.offeneStunden ? <li className="ziv-p" data-art="rot"><i aria-hidden="true" />{String(o.offeneStunden).replace(".", ",")} {tt("Std. ohne Besetzung")}</li> : null}
                </ul>
                {o.betroffen.length ? (
                  <div className="ziv-chips" aria-label={tt("Betroffene Profile")}>
                    {o.betroffen.map((b) => <span key={b.profil} className="ziv-chip" title={tt(b.was)}>{tt(b.label)} · {tt(b.was)}</span>)}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
        {i.schliesst.length || i.oeffnet.length ? (
          <div>
            <p className="ziv-h">{tt("In der Liste der offenen Punkte")}</p>
            <ul className="ziv-l">
              {i.schliesst.map((e) => <li key={"z" + e.id}><span className="ziv-pille" data-ton="ok">{tt("schließt sich")}</span>{tt(e.text)}</li>)}
              {i.oeffnet.map((e) => <li key={"o" + e.id}><span className="ziv-pille" data-ton={TON[e.schwere] || "info"}>{tt("öffnet sich")}</span>{tt(e.text)}{e.stunden != null ? ` · ${e.stunden} ${tt("Std.")}` : ""}</li>)}
            </ul>
          </div>
        ) : null}
        {i.beruehrt.length ? (
          <div>
            <p className="ziv-h">{tt("Schon offen auf diesen Schichten")}</p>
            <ul className="ziv-l">
              {i.beruehrt.map((e) => <li key={"b" + e.id}><span className="ziv-pille" data-ton={TON[e.schwere] || "info"}>{tt(e.schwere === "rot" ? "dringend" : e.schwere === "orange" ? "wichtig" : "Hinweis")}</span>{tt(e.text)}</li>)}
            </ul>
          </div>
        ) : null}
        {i.folgen ? <ZivFolgen f={i.folgen} /> : null}{/* N3 Q2 6.P1 : clé n3:q2_reste_1213 — AUS : jamais posé */}
        {lehren.length ? (
          <div>
            <p className="ziv-h">{tt("Aus der Erfahrung")}</p>
            <ul className="ziv-l">
              {lehren.map((l) => <li key={"l" + l.id}><span className="ziv-pille" data-ton={l.stand === "treffen" ? "info" : "orange"}>{tt(l.stand === "treffen" ? "Lektion gilt hier" : "Lektion vielleicht einschlägig")}</span>{[l.baustelle, lektionKurz(l.text, 90)].filter(Boolean).join(" · ")}</li>)}
            </ul>
          </div>
        ) : null}
        <p className="ziv-fuss">{tt("Nur eine Vorschau — gespeichert wird erst mit dem Knopf oben. Stunden laut Plan, Pause mitgezählt.")}</p>
      </div>
    </details>
  );
}

function MitErfahrung({ i }) {
  const { lektionen } = useErfahrungLageQuellen({ baustellen: i.baustellen });
  return <Karte i={i} lektionen={lektionen} />;
}

/**
 * @param {{ geste?: "freigabe"|"tausch"|"plan_senden"|"bestaetigung"|"schicht_besetzung"|"urlaub", f?: object, antrag?: object, lage?: object, einsaetze?: Array, schicht?: object, weeks?: Array,
 *           an?: boolean, welt?: object, profil?: string, lektionen?: Array }} p
 * `an`, `welt`, `profil`, `lektionen` : bancs et scènes ; sinon la clé, le stand déposé par la bande et l'Erfahrung.
 */
export default function ImpaktVorschau({ geste = "", f = null, antrag = null, lage = null, einsaetze = null, an = undefined, welt = undefined, profil = undefined, lektionen = undefined, schicht = null, weeks = null, daten = null, q2an = undefined, folgenDaten = undefined } = {}) {   // N3 Q2 6.P1 : `q2an`, `folgenDaten` — bancs et scènes ; J2 : `daten`
  const ein = an === undefined ? (IMPAKT_MEHR_GESTEN.includes(geste) ? impaktMehrAn() : R7_GESTEN.includes(geste) ? raccord7An() || (geste === "schicht_besetzung" && autopilotPlanungAn()) : modulBandAn()) : !!an;   // AUTO-PLAN (14.12) : la Vorschau de la cellule du Wochenplan aussi sous autopilot:plan_1214 + zwilling:autopilot_1214 (AUS : la clé R7 seule, d'hier)   // J2 (tableau C l. 201) : trois formulaires de plus, clé zwilling:impakt_mehr_1213   // R7 : « schicht_besetzung » et « urlaub » suivent leur propre clé
  const stand = useZwillingStand();
  const schnell = wochenplanImpakt1216An(); const w = welt !== undefined ? welt : (stand && stand.welt) || null;   // FIX-VITESSE 1216 (perf:wochenplan_impakt_1216) : AN, la file une fois par monde (fileGemerkt)
  const p = profil !== undefined ? profil : (stand && stand.profil) || "";
  // L'empreinte de ce qui compte : un tableau recréé à chaque rendu par l'hôte ne relance pas le calcul.
  const sig = JSON.stringify([geste, f, antrag, lage && lage.zuSenden, lage && Array.isArray(lage.einsaetze) ? lage.einsaetze.length : null,
    Array.isArray(einsaetze) ? einsaetze.map((e) => e && [e.id, e.sid, e.von, e.bis, e.uhrzeit, e.baustelle, e.status]) : null, schicht, daten]);
  const i = useMemo(() => {
    if (!ein) return null;
    let faelle = [];
    try { faelle = w && p ? (schnell ? fileGemerkt(w, p, () => entscheidungenFuerOhneVeroeffentlichung(p, w)) : entscheidungenFuerOhneVeroeffentlichung(p, w)) : []; } catch { faelle = []; }   // FIX-VITESSE 1216 : AN, une fois par (monde, profil) pour toutes les cases
    if (IMPAKT_MEHR_GESTEN.includes(geste)) return impaktMehr(geste, daten || {}, faelle); if (geste === "freigabe") return freigabeImpakt({ f, faelle });
    if (geste === "tausch") return tauschImpakt({ antrag, welt: w, faelle });
    if (geste === "plan_senden") return planSendenImpakt({ lage, welt: w, faelle });
    if (geste === "bestaetigung") return bestaetigungImpakt({ einsaetze, welt: w, faelle });
    if (geste === "schicht_besetzung") return schichtBesetzungImpakt({ schicht, faelle });
    if (geste === "urlaub") return urlaubImpakt({ antrag, faelle, einsaetze: Array.isArray(einsaetze) ? einsaetze
      : einsaetzeImZeitraum(weeks, { name: antrag && antrag.name, maId: antrag && antrag.maId, von: antrag && antrag.von, bis: antrag && (antrag.bis || antrag.von) }) });
    return null;
  }, [ein, sig, w, p, weeks, schnell]);   // eslint-disable-line react-hooks/exhaustive-deps
  const q2 = !!i && (q2an === undefined ? q2ImpaktAn() : !!q2an);   // N3 Q2 6.P1 : AUS → aucune lecture, `i` d'hier
  const folgen = useImpaktFolgen({ geste, antrag, lage, einsaetze }, q2, folgenDaten);
  const iq = folgen ? { ...i, folgen } : i;
  const t2 = folgenVorGesteAn() && GESTEN_NAMEN.includes(geste), t2Tausch = folgenVorGesteAn() && geste === "tausch" && !!(antrag && antrag.zielMitarbeiterId && antrag.schichtRef && antrag.schichtRef.weekTag && antrag.schichtRef.block != null && antrag.schichtRef.tag != null); if (!iq && !t2 && !t2Tausch) return null;   // T2 (24.12.2026) : la ligne du Zwilling d'abord, l'aperçu d'hier dessous ou sous « Ansehen » ; clé éteinte : la suite, d'hier
  const alt = !iq ? null : <>{lektionen !== undefined ? <Karte i={iq} lektionen={lektionen} /> : <MitErfahrung i={iq} />}{geste === "urlaub" && iq.schichten > 0 && q2An() ? <AbwesenheitErsatz zellen={zellenImZeitraum(weeks, { name: antrag && antrag.name, von: antrag && antrag.von, bis: antrag && (antrag.bis || antrag.von) })} /> : null}</>; return t2Tausch ? <FolgenTauschTor antrag={antrag} mehr={alt} /> : t2 ? <FolgenVorGeste kette geste={geste} daten={{ antrag, einsaetze }} mehr={alt} /> : alt;   // Z1 Q2 ligne 93 : la couverture (AUS : la carte d'hier seule)
}
