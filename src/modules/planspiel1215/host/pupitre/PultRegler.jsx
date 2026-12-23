// ============================================================
//  PUPITRE 1217 · P2 RÉGLER (clé planspiel:pupitre_regeln_1217) — la barre « Einstellen » du Steuerpult et les boutons de
//  Stufe de chaque Ablauf. Geschäftsführung seule (profil « chefin » ET darf du serveur). Un Grund pour tout ; « Alles auf
//  Maximum » demande un second « Ja » avec le compte exact ; arrêt au premier refus ; Rückgängig du dernier réglage.
//  Lohn : jamais réglé (« Lohn: manuell »). Portes : zwillingRegler/vernetzung/pultPorten.js (bancs : `porten`).
//  Styles : SA feuille (id ps-pult-regeln-stil), posée seulement clé AN ; rem seulement, aucune liste déroulante.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../../i18n.js";
import { STUFE_NAME } from "../../lesen/pupitre.js";
import { pultPorten } from "../../../zwillingRegler/vernetzung/pultPorten.js";
import { nurAnsehen } from "../../../../lib/planspielRechtPult1223.js"; import { pultFehler, BEREICH_VON, BEREICH_MAX, grundOk, darfRegeln, stufenWahl, einzelPlan, bereichPlan, maximumPlanFuer, PROJEKTE_DOMAENE, planGroesse, planAnwenden, rueckPlan, rueckGrund } from "./regeln.js"; import { probeAn, probeAblauf, probeBereich } from "./probe.js"; import { ProbeBlick } from "./Probe.jsx";   /* P-A : planspiel:pupitre_probe_1218 (AUS : à l'octet) */

export const REGELN_CSS = `.ps-pult .pp-regeln{margin:0 0 .875rem;background:var(--ps-kn,#13283A);border:1px solid #25435A;border-radius:.875rem;padding:.75rem}
.ps-pult .pp-regeln h4{margin:0 0 .25rem;font-size:var(--fs-md,1rem)}
.ps-pult .pp-regeln .pp-zeile2{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin-top:.5rem}
.ps-pult .pp-grund{flex:1 1 16rem;min-width:0;background:#0B1722;border:1px solid #2A4A61;border-radius:.625rem;color:var(--tinte,#F2F7FA);font:inherit;font-size:var(--fs-sm,.875rem);padding:.5rem .625rem}
.ps-pult .pp-grund:focus{outline:.125rem solid var(--ps-cyan,#9FEAFF);outline-offset:1px}
.ps-pult .pp-knopf{border:1px solid #2A4A61;background:#0F2231;color:#E8F0F6;border-radius:.625rem;padding:.4375rem .75rem;font:inherit;font-size:var(--fs-sm,.875rem);cursor:pointer}
.ps-pult .pp-knopf.haupt{background:var(--ps-gold,#FFD27A);border-color:var(--ps-gold,#FFD27A);color:#1A1405;font-weight:600}
.ps-pult .pp-knopf:disabled{opacity:.45;cursor:not-allowed}
.ps-pult .pp-stufen{display:inline-flex;flex-wrap:wrap;gap:.25rem;align-items:center;margin-top:.5rem;font-size:var(--fs-xs,.75rem);color:var(--tx-body,#B9CEDC)}
.ps-pult .pp-stufen button{min-width:2rem;min-height:2rem;border:1px solid #25435A;background:#0F2231;color:#E8F0F6;border-radius:.5rem;font:inherit;font-size:var(--fs-sm,.875rem);cursor:pointer}
.ps-pult .pp-stufen button[aria-pressed="true"]{background:var(--ps-cyan,#9FEAFF);border-color:var(--ps-cyan,#9FEAFF);color:var(--ps-hell-tx,#06141D)}
.ps-pult .pp-stufen button:disabled{opacity:.45;cursor:not-allowed}
.ps-pult .pp-meldung{margin:.5rem 0 0;font-size:var(--fs-sm,.875rem)}
.ps-pult .pp-meldung[data-ton="fehler"]{color:var(--st-gefahr,#FF6B5E)}
.ps-pult .pp-meldung[data-ton="ok"]{color:var(--st-ok,#3DDC97)}
.ps-pult .pp-vorschau{margin-top:.5rem;border:1px solid rgba(255,210,122,.45);background:rgba(255,210,122,.08);border-radius:.75rem;padding:.625rem .75rem;font-size:var(--fs-sm,.875rem)}
.ps-pult .pp-teil{margin:1rem 0 .375rem;padding-top:.75rem;border-top:1px solid #25435A}
.ps-pult .pp-zahl{flex:0 0 6rem}
.ps-pult .pp-regeln .pp-liste{margin-top:.5rem}
@media (max-width:30rem){.ps-pult .pp-regeln .pp-zeile2 .pp-knopf{flex:1 1 100%}}`;

export function stilSetzen() {
  if (typeof document === "undefined" || document.getElementById("ps-pult-regeln-stil")) return;
  const s = document.createElement("style"); s.id = "ps-pult-regeln-stil"; s.textContent = REGELN_CSS; document.head.appendChild(s);
}

// les portes : dans le morceau du Steuerpult (lui-même chargé seulement clé planspiel:pupitre_1217 AN) ; créées au premier réglage
let PORTEN = null;
const portenLaden = async () => (PORTEN = PORTEN || pultPorten());

const anzahl = (n, eins, viele) => `${n} ${tt(n === 1 ? eins : viele)}`;
const planSatz = (p) => `${anzahl(p.ablaeufe.length, "Ablauf", "Abläufe")} · ${anzahl(p.bereiche.length, "Bereich", "Bereiche")}`;

/** L'état du réglage, partagé entre la barre et les lignes. `neuLesen` : relire le Steuerpult après un réglage. */
export function useRegler({ pult, profil, porten = null, neuLesen, aktiv = true, ohneProjekte = false, einzeln = false }) {
  const [grund, setGrund] = useState("");
  const [laeuft, setLaeuft] = useState(null);       // { n, total }
  const [meldung, setMeldung] = useState(null);     // { ton, text }
  const [letzte, setLetzte] = useState(null);       // { gemacht, grund }
  const [vorschau, setVorschau] = useState(null);   // { plan, titel }
  useEffect(() => { if (aktiv) stilSetzen(); }, [aktiv]);
  const darf = aktiv && darfRegeln(pult, profil);
  const ok = grundOk(grund);
  const ausfuehren = async (plan, g, { rueck = false } = {}) => {
    if (!plan || !planGroesse(plan)) return;
    setVorschau(null); setMeldung(null); setLaeuft({ n: 0, total: planGroesse(plan) });
    let P; try { P = porten || (await portenLaden()); } catch { setLaeuft(null); setMeldung({ ton: "fehler", text: tt("Nicht gespeichert — bitte erneut versuchen.") }); return; }
    const r = await planAnwenden(plan, g, P, (n, total) => setLaeuft({ n, total }));
    setLaeuft(null);
    if (r.gemacht.length && !rueck) setLetzte({ gemacht: r.gemacht, grund: String(g).trim() });
    if (rueck) setLetzte(r.fehler ? { gemacht: rueckPlanRest(letzte, r.gemacht), grund: letzte ? letzte.grund : "" } : null);
    if (r.fehler) setMeldung({ ton: "fehler", text: `${tt(pultFehler(r.fehler.code) || "Nicht gespeichert — bitte erneut versuchen.")}${r.gemacht.length ? ` (${r.gemacht.length} ${tt("von")} ${planGroesse(plan)} ${tt("vorher gespeichert")})` : ""}` });
    else setMeldung({ ton: "ok", text: rueck ? `${tt("Zurückgenommen")}: ${r.gemacht.length}` : `${tt("Eingestellt")}: ${r.gemacht.length}` });
    if (!rueck) setGrund("");
    if (r.gemacht.length) { if (P.fertig) await P.fertig(); await neuLesen(); }
  };
  return {
    darf, chefin: profil === "chefin", grund, setGrund, ok, laeuft, meldung, letzte, vorschau, setVorschau,
    ablauf: (a, stufe) => { const p = einzelPlan(a, stufe); if (p && ok) { if (probeAn()) setVorschau({ plan: p, titel: `${a.titel}: ${tt("Stufe")} ${stufe}`, probe: probeAblauf(pult, p) }); else ausfuehren(p, grund); } },
    bereich: (g, stufe) => { const p = bereichPlan(g, stufe); if (p && ok) { if (probeAn()) setVorschau({ plan: p, titel: `${tt(g.name)}: ${tt("Selbstständigkeit")} ${stufe}`, probe: probeBereich(pult, p) }); else ausfuehren(p, grund); } },
    ohneProjekte: ohneProjekte === true, lohnFrei: !!(pult && pult.lohn && Array.isArray(pult.lohn.ablaeufe) && pult.lohn.ablaeufe.some((a) => a && a.paie === false)),   // fix:autonomie_ohne_deckel_1221 AN : Abläufe de paie réglables un par un → plus de « Lohn bleibt manuell »
    einzeln: ohneProjekte === true && einzeln === true,   // fix:planspiel_ketten_einzeln_1220
    maximumZeigen: (domaene, titel) => setVorschau({ plan: ohneProjekte === true ? maximumPlanFuer(pult, domaene, true) : maximumPlanFuer(pult, domaene), titel }),
    maximumJa: () => { if (vorschau && ok) ausfuehren(vorschau.plan, grund); },
    rueckgaengig: () => { if (letzte) ausfuehren(rueckPlan(letzte.gemacht), rueckGrund(letzte.grund), { rueck: true }); },
  };
}

// un Rückgängig interrompu : ce qui n'a pas été remis reste à remettre
function rueckPlanRest(letzte, zurueck) {
  if (!letzte) return [];
  const weg = new Set(zurueck.map((x) => `${x.art}:${x.art === "bereich" ? x.domaene : x.id}`));
  return letzte.gemacht.filter((x) => !weg.has(`${x.art}:${x.art === "bereich" ? x.domaene : x.id}`));
}
/** La barre « Einstellen » au-dessus de la liste. `gruppe` : le Bereich ouvert (null pour Lohn). */
export function ReglerLeiste({ r, gruppe }) {
  if (!r.darf) return <p className="pp-hinweis">{tt(nurAnsehen(r.chefin ? "Einstellen gerade nicht möglich: der Server hat das Recht nicht bestätigt (Ketten-Regler aus oder nicht gelesen)." : "Einstellen: nur die Geschäftsführung."))}</p>;
  const busy = !!r.laeuft, lohnFrei = r.lohnFrei === true, allesTitel = r.ohneProjekte ? "Alles auf Maximum (außer Lohn und Projekte)" : "Alles auf Maximum (außer Lohn)";   // « … auf Maximum » ne parcourt que les 10 domaines : Lohn reste à part, même clé AN
  const bereichRegelbar = gruppe && BEREICH_VON[gruppe.id] && Number.isInteger(gruppe.autopilot);
  return (
    <div className="pp-regeln" data-anker="planspiel-pupitre.regeln" role="group" aria-label={tt("Einstellen")}>
      <h4>{tt("Einstellen")}</h4>
      <p className="pp-unter">{tt(lohnFrei ? "Jede Änderung braucht einen Grund und lässt sich rückgängig machen." : "Jede Änderung braucht einen Grund und lässt sich rückgängig machen. Lohn bleibt manuell.")}</p>
      <div className="pp-zeile2">
        <input className="pp-grund" type="text" value={r.grund} maxLength={300} onChange={(e) => r.setGrund(e.target.value)} placeholder={tt("Grund (Pflicht, 3 bis 300 Zeichen)")} aria-label={tt("Grund")} disabled={busy} />
      </div>
      <div className="pp-zeile2">
        <button type="button" className="pp-knopf haupt" data-geste="pupitre-alles-maximum" disabled={busy} onClick={() => r.maximumZeigen(null, tt(allesTitel))}>{tt(allesTitel)}</button>
        {gruppe && !(r.einzeln && gruppe.id === PROJEKTE_DOMAENE) ? <button type="button" className="pp-knopf" data-geste="pupitre-bereich-maximum" disabled={busy} onClick={() => r.maximumZeigen(gruppe.id, `${tt(gruppe.name)}: ${tt("auf Maximum")}`)}>{`${tt(gruppe.name)}: ${tt("auf Maximum")}`}</button> : null}
        {r.letzte ? <button type="button" className="pp-knopf" data-geste="pupitre-rueckgaengig" disabled={busy} onClick={r.rueckgaengig}>{`${tt("Rückgängig")} (${r.letzte.gemacht.length})`}</button> : null}
      </div>
      {gruppe && bereichRegelbar ? (
        <div className="pp-stufen" role="group" aria-label={tt("Selbstständigkeit des Bereichs")}>
          <span>{`${tt("Selbstständigkeit des Bereichs")}:`}</span>
          {Array.from({ length: BEREICH_MAX }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" aria-pressed={gruppe.autopilot === n} title={tt(STUFE_NAME[n])} disabled={busy || !r.ok || gruppe.autopilot === n} onClick={() => r.bereich(gruppe, n)}>{n}</button>
          ))}
        </div>
      ) : gruppe && gruppe.id === "geld" ? <p className="pp-hinweis">{tt("Geld: die Selbstständigkeit des Bereichs wird hier nicht eingestellt. Einzelne Abläufe ja.")}</p> : null}
      {r.vorschau ? (
        <div className="pp-vorschau" role="alertdialog" aria-label={r.vorschau.titel}>
          {planGroesse(r.vorschau.plan) ? (
            <>
              <b>{r.vorschau.titel}</b>
              {r.vorschau.probe ? <ProbeBlick probe={r.vorschau.probe} /> : <p className="pp-meldung">{`${tt("Wird angehoben")}: ${planSatz(r.vorschau.plan)}. ${tt(r.ohneProjekte ? "Jeder Schritt höchstens bis zu dem, was sein Code erlaubt. Lohn und Projekte bleiben manuell." : "Jeder Schritt höchstens bis zu dem, was sein Code erlaubt. Lohn bleibt manuell.")}`}</p>}
              <div className="pp-zeile2">
                <button type="button" className="pp-knopf haupt" data-geste="pupitre-maximum-ja" disabled={busy || !r.ok} title={busy || !r.ok ? tt(busy ? "Läuft gerade" : "Erst einen Grund angeben") : undefined} onClick={r.maximumJa}>{r.ok ? `${tt(r.vorschau.probe ? "Ja, übernehmen" : "Ja, anheben")} (${planGroesse(r.vorschau.plan)})` : tt("Erst einen Grund angeben")}</button>
                <button type="button" className="pp-knopf" onClick={() => r.setVorschau(null)}>{tt("Abbrechen")}</button>
              </div>
            </>
          ) : (
            <div className="pp-zeile2"><span>{tt("Hier steht schon alles am Maximum.")}</span><button type="button" className="pp-knopf" onClick={() => r.setVorschau(null)}>{tt("Schließen")}</button></div>
          )}
        </div>
      ) : null}
      {r.laeuft ? <p className="pp-meldung" role="status">{`${tt("Wird eingestellt …")} ${r.laeuft.n} ${tt("von")} ${r.laeuft.total}`}</p> : null}
      {r.meldung ? <p className="pp-meldung" data-ton={r.meldung.ton} role={r.meldung.ton === "fehler" ? "alert" : "status"}>{r.meldung.text}</p> : null}
    </div>
  );
}
/** Les boutons de Stufe d'un Ablauf (0 … plafond). Rien pour la paie ni sans droit. */
export function StufenKnoepfe({ r, a }) {
  const wahl = stufenWahl(a);
  if (!r.darf || !wahl.length) return null;
  const eigen = a.eigen && a.eigen.quelle === "eigen" ? a.eigen.stufe : null;
  return (
    <div className="pp-stufen" role="group" aria-label={`${tt("Stufe einstellen")}: ${a.titel}`}>
      <span>{`${tt("Stufe einstellen")}:`}</span>
      {wahl.map((n) => (
        <button key={n} type="button" aria-pressed={eigen === n} title={tt(STUFE_NAME[n])} disabled={!!r.laeuft || !r.ok || eigen === n} onClick={() => r.ablauf(a, n)}>{n}</button>
      ))}
      {!r.ok ? <span>{tt("(erst einen Grund angeben)")}</span> : null}
    </div>
  );
}
