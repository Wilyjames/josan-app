// ============================================================
//  PUPITRE 1217 · LOT 4 STOPP JE BEREICH (clé planspiel:pupitre_stopp_1217) — « Stopp je Bereich » dans le Steuerpult.
//  Geschäftsführung seule (profil « chefin » ET darf du serveur). Un bouton par Bereich : « Stopp » puis « Ja, stoppen (n) » ;
//  « Wieder starten » (exact dans la session, sinon au maximum, dit dans l'aperçu). Le Grund est facultatif ici (un arrêt ne
//  doit pas attendre) : le serveur reçoit « Stopp <Bereich>: … ». Lohn : « kein Stopp nötig ». Portes : pultPorten.js.
//  Styles : la feuille de P2 (mêmes classes) + quelques règles, posées seulement clé AN ; rem seulement, aucune liste déroulante.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../../i18n.js";
import { pultPorten } from "../../../zwillingRegler/vernetzung/pultPorten.js";
import { stilSetzen } from "./PultRegler.jsx";
import { PULT_FEHLER, darfRegeln, planGroesse, planAnwenden } from "./regeln.js";
import { STOPP_BEREICH_STUFE, stoppZustand, stoppPlan, startPlan, stoppGrund } from "./stopp.js";

export const STOPP_CSS = `.ps-pult .pp-stopp-raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));gap:.5rem;margin-top:.5rem}
.ps-pult .pp-stopp{display:flex;align-items:center;justify-content:space-between;gap:.5rem;background:#101F2B;border:1px solid #1C3345;border-radius:.75rem;padding:.5rem .625rem}
.ps-pult .pp-stopp[data-zustand="gestoppt"]{border-color:rgba(255,107,94,.55);background:rgba(255,107,94,.08)}
.ps-pult .pp-stopp[data-zustand="teilweise"]{border-color:rgba(255,181,71,.5)}
.ps-pult .pp-stopp>div{min-width:0}
.ps-pult .pp-stopp b{display:block;overflow-wrap:anywhere;hyphens:auto}
.ps-pult .pp-stopp>button{flex:0 0 auto}
.ps-pult .pp-stopp small{display:block;color:var(--tx-body,#B9CEDC);font-size:var(--fs-xs,.75rem)}
.ps-pult .pp-knopf.stopp{border-color:rgba(255,107,94,.6);color:#FFB3AB}
.ps-pult .pp-knopf.stopp.haupt{background:var(--st-gefahr,#FF6B5E);border-color:var(--st-gefahr,#FF6B5E);color:#1A0603}`;
function stoppStil() {
  stilSetzen();
  if (typeof document === "undefined" || document.getElementById("ps-pult-stopp-stil")) return;
  const s = document.createElement("style"); s.id = "ps-pult-stopp-stil"; s.textContent = STOPP_CSS; document.head.appendChild(s);
}

const ZUSTAND = { laeuft: "läuft", gestoppt: "gestoppt", teilweise: "teilweise gestoppt", leer: "kein Ablauf zum Einstellen" };
const anzahl = (n, eins, viele) => `${n} ${tt(n === 1 ? eins : viele)}`;

/** `pult` : le Steuerpult lu ; `porten` : les bancs ; `neuLesen` : relire après un Stopp ou un départ. */
export default function StoppLeiste({ pult, profil, porten = null, neuLesen }) {
  const [grund, setGrund] = useState("");
  const [frage, setFrage] = useState(null);      // { art: "stopp" | "start", gruppe, plan, genau }
  const [laeuft, setLaeuft] = useState(null);
  const [meldung, setMeldung] = useState(null);
  const [gemacht, setGemacht] = useState({});    // domaine → ce que le Stopp de cette session a fait
  useEffect(() => { stoppStil(); }, []);
  if (!pult || !Array.isArray(pult.domaenen)) return null;
  const darf = darfRegeln(pult, profil);
  const busy = !!laeuft;
  const fragen = (art, g) => {
    setMeldung(null);
    if (art === "stopp") setFrage({ art, gruppe: g, plan: stoppPlan(g), genau: true });
    else { const s = startPlan(g, gemacht[g.id]); setFrage({ art, gruppe: g, plan: s.plan, genau: s.genau }); }
  };
  const ja = async () => {
    if (!frage) return;
    const { art, gruppe: g, plan } = frage;
    setFrage(null); setLaeuft({ n: 0, total: planGroesse(plan) });
    const P = porten || pultPorten();
    const r = await planAnwenden(plan, stoppGrund(art, tt(g.name), grund), P, (n, total) => setLaeuft({ n, total }));
    setLaeuft(null);
    if (art === "stopp" && r.gemacht.length) setGemacht((m) => ({ ...m, [g.id]: [...(m[g.id] || []), ...r.gemacht] }));
    if (art === "start" && !r.fehler) setGemacht((m) => { const n = { ...m }; delete n[g.id]; return n; });
    setMeldung(r.fehler
      ? { ton: "fehler", text: `${tt(g.name)}: ${tt(PULT_FEHLER[r.fehler.code] || "Nicht gespeichert — bitte erneut versuchen.")}${r.gemacht.length ? ` (${r.gemacht.length} ${tt("von")} ${planGroesse(plan)} ${tt("schon umgestellt")})` : ""}` }
      : { ton: "ok", text: `${tt(g.name)}: ${tt(art === "stopp" ? "gestoppt" : "wieder gestartet")} (${r.gemacht.length})` });
    setGrund("");
    if (r.gemacht.length) { if (P.fertig) await P.fertig(); await neuLesen(); }
  };
  return (
    <section className="pp-regeln" data-anker="planspiel-pupitre.stopp" aria-label={tt("Stopp je Bereich")}>
      <h4>{tt("Stopp je Bereich")}</h4>
      <p className="pp-unter">{tt("Ein Stopp hält neue Starts an; was schon gesendet ist, bleibt nachprüfbar. Lohn bleibt immer beim Menschen.")}</p>
      {!darf ? <p className="pp-hinweis">{tt(profil === "chefin" ? "Stoppen gerade nicht möglich: der Server hat das Recht nicht bestätigt (Ketten-Regler aus oder nicht gelesen)." : "Stoppen: nur die Geschäftsführung.")}</p> : (
        <div className="pp-zeile2">
          <input className="pp-grund" type="text" value={grund} maxLength={280} onChange={(e) => setGrund(e.target.value)} placeholder={tt("Grund (freiwillig)")} aria-label={tt("Grund")} disabled={busy} />
        </div>
      )}
      <div className="pp-stopp-raster">
        {pult.domaenen.map((g) => {
          const z = stoppZustand(g);
          return (
            <div key={g.id} className="pp-stopp" data-bereich={g.id} data-zustand={z.zustand}>
              <div><b>{tt(g.name)}</b><small>{`${tt(ZUSTAND[z.zustand])}${z.zustand === "teilweise" ? ` (${z.aus} ${tt("von")} ${z.gesamt})` : ""}`}</small></div>
              {darf && z.zustand !== "leer" ? (z.zustand === "gestoppt"
                ? <button type="button" className="pp-knopf" data-geste="pupitre-start" disabled={busy} onClick={() => fragen("start", g)}>{tt("Wieder starten")}</button>
                : <button type="button" className="pp-knopf stopp" data-geste="pupitre-stopp" disabled={busy} onClick={() => fragen("stopp", g)}>{tt("Stopp")}</button>) : null}
            </div>
          );
        })}
        <div className="pp-stopp" data-bereich="lohn" data-zustand="leer"><div><b>{tt("Lohn")}</b><small>{tt("Lohn: manuell")}</small></div><small>{tt("kein Stopp nötig")}</small></div>
      </div>
      {frage ? (
        <div className="pp-vorschau" role="alertdialog" aria-label={tt(frage.art === "stopp" ? "Bereich stoppen" : "Bereich wieder starten")}>
          <b>{`${tt(frage.gruppe.name)}: ${tt(frage.art === "stopp" ? "stoppen?" : "wieder starten?")}`}</b>
          <p className="pp-meldung">{frage.art === "stopp"
            ? `${anzahl(frage.plan.ablaeufe.length, "Ablauf", "Abläufe")} ${tt("auf Stufe 0 (Aus)")}${frage.plan.bereiche.length ? ` · ${tt("Selbstständigkeit des Bereichs auf")} ${STOPP_BEREICH_STUFE}` : ""}. ${tt("Neue Starts halten an; was schon gesendet ist, bleibt nachprüfbar.")}`
            : `${anzahl(frage.plan.ablaeufe.length, "Ablauf", "Abläufe")}${frage.plan.bereiche.length ? ` · ${tt("Selbstständigkeit des Bereichs")}` : ""}: ${tt(frage.genau ? "zurück auf die Stufen von vor dem Stopp." : "die Stufen von vor dem Stopp sind nicht mehr bekannt (Seite neu geladen): jeder Ablauf geht auf sein Maximum, der Bereich auf 4.")}`}</p>
          <div className="pp-zeile2">
            {planGroesse(frage.plan) ? <button type="button" className={`pp-knopf haupt${frage.art === "stopp" ? " stopp" : ""}`} data-geste={frage.art === "stopp" ? "pupitre-stopp-ja" : "pupitre-start-ja"} disabled={busy} onClick={ja}>{`${tt(frage.art === "stopp" ? "Ja, stoppen" : "Ja, wieder starten")} (${planGroesse(frage.plan)})`}</button> : <span>{tt("Nichts zu tun.")}</span>}
            <button type="button" className="pp-knopf" onClick={() => setFrage(null)}>{tt("Abbrechen")}</button>
          </div>
        </div>
      ) : null}
      {laeuft ? <p className="pp-meldung" role="status">{`${tt("Wird umgestellt …")} ${laeuft.n} ${tt("von")} ${laeuft.total}`}</p> : null}
      {meldung ? <p className="pp-meldung" data-ton={meldung.ton} role={meldung.ton === "fehler" ? "alert" : "status"}>{meldung.text}</p> : null}
    </section>
  );
}
