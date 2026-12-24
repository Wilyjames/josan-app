// ============================================================
//  PUPITRE 1217 · STOPP JE BEREICH (clé planspiel:pupitre_stopp_1217) — « Stopp je Bereich » dans le Steuerpult.
//  LOT 5 : Stopp DUR côté serveur (zwilling_bereich_stopp_setzen / _aufheben / _lesen, 20261218450000) : tant qu'un Bereich
//  est stoppé, vernetzung_stufe rend 0 pour tout ce Bereich ; aucune ligne de réglage n'est touchée, « Wieder starten » rend
//  exactement l'état d'avant. Geschäftsführung seule (profil « chefin » ET darf du serveur). Lohn : « kein Stopp nötig ».
//  Le Grund est facultatif (un arrêt ne doit pas attendre). Portes : zwillingRegler/vernetzung/pultPorten.js (bancs : `porten`).
//  Styles : la feuille de P2 (mêmes classes) + STOPP_CSS, posées seulement clé AN ; rem seulement, aucune liste déroulante.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../../i18n.js";
import { pultPorten } from "../../../zwillingRegler/vernetzung/pultPorten.js";
import { stilSetzen } from "./PultRegler.jsx";
import { PULT_FEHLER } from "./regeln.js"; import { nurAnsehen, planspielRechteAn, tiefDarf } from "../../../../lib/planspielRechtPult1223.js";
import { STOPP_BEREICHE, stoppAus, stoppGrund, seitText, stoppWas, NETZ_MOTOR_SCHALTER, AUFTRAEGE_HALTEN } from "./stopp.js"; import { schalterAn } from "../../../../lib/schalterKarte.js"; import { zwillingNeuAn } from "../../../zwillingNeu/kern/schalter.js";   /* Z2 (23.12) : zwilling:nach_planspiel_1223 AN → les phrases du Stopp disent ce qui continue (AUS : à l'octet) */ import { probeAn, probeStopp, PROBE_TEXT } from "./probe.js"; import { ProbeBlick } from "./Probe.jsx";   /* P-A : planspiel:pupitre_probe_1218 (AUS : à l'octet) */

export const STOPP_CSS = `.ps-pult .pp-stopp-raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));gap:.5rem;margin-top:.5rem}
.ps-pult .pp-stopp{display:flex;align-items:center;justify-content:space-between;gap:.5rem;background:#101F2B;border:1px solid #1C3345;border-radius:.75rem;padding:.5rem .625rem}
.ps-pult .pp-stopp[data-zustand="gestoppt"]{border-color:rgba(255,107,94,.55);background:rgba(255,107,94,.08)}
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

const probeWahr = (p) => (p && zwillingNeuAn() && !AUFTRAEGE_HALTEN ? { ...p, grenzen: (p.grenzen || []).filter((x) => x !== PROBE_TEXT.stopp_offen) } : p); /* clé AN : la Probe ne dit plus que les ordres en attente restent, tant que c'est faux */ const STOPP_FEHLER = { ...PULT_FEHLER, "55000": "Stopp je Bereich ist am Server aus.", "42501": "Nur die Geschäftsführung stoppt einen Bereich." };

/** `pult` : le Steuerpult lu (les noms des Bereiche) ; `profil` ; `porten` : les bancs ; `neuLesen` : relire le Steuerpult. */
export default function StoppLeiste({ pult, profil, porten = null, neuLesen, start = null }) {
  const [stand, setStand] = useState(() => (start ? stoppAus(start) : null));
  const [grund, setGrund] = useState("");
  const [frage, setFrage] = useState(null);      // { art: "stopp" | "start", id, name }
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const [P] = useState(() => porten || pultPorten());
  useEffect(() => { stoppStil(); }, []);
  const lesen = async () => { let r; try { r = await P.stoppLesen(); } catch { r = null; } setStand(stoppAus(r)); };
  useEffect(() => { if (!start) lesen(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const namen = Object.fromEntries(((pult && pult.domaenen) || []).map((d) => [d.id, d.name]));
  const rechte = planspielRechteAn(), darf = !!stand && stand.gelesen && stand.darf && (rechte || profil === "chefin"), startDarf = tiefDarf(darf);   // RECHTE-1223 : arrêter = Geschäftsführung et Administrator ; relancer = Administrator
  const ja = async () => {
    if (!frage) return;
    const { art, id, name } = frage;
    setFrage(null); setLaeuft(true); setMeldung(null);
    let r; try { r = await (art === "stopp" ? P.stoppSetzen : P.stoppAufheben)({ bereich: id, grund: stoppGrund(art, tt(name), grund) }); } catch { r = { fehler: true, code: "" }; }
    setLaeuft(false);
    if (!r || r.fehler) { setMeldung({ ton: "fehler", text: `${tt(name)}: ${tt((r && r.code === "42501" ? nurAnsehen(STOPP_FEHLER["42501"]) : STOPP_FEHLER[r && r.code]) || "Nicht gespeichert — bitte erneut versuchen.")}` }); return; }
    setMeldung({ ton: "ok", text: `${tt(name)}: ${tt(art === "stopp" ? "gestoppt" : "wieder gestartet, genau wie vorher")}` });
    setGrund("");
    await lesen();
    if (neuLesen) await neuLesen();
  };
  return (
    <section className="pp-regeln" data-anker="planspiel-pupitre.stopp" aria-label={tt("Stopp je Bereich")}>
      <h4>{tt("Stopp je Bereich")}</h4>
      <p className="pp-unter">{tt(zwillingNeuAn() ? `Der Zwilling beginnt im gestoppten Bereich nichts Neues. Vor dem Ja steht, was trotzdem weiterläuft. Die Einstellungen bleiben gespeichert; „Wieder starten“ gibt genau den Stand von vorher zurück.` : "Ein Stopp hält alles im Bereich an: der Zwilling startet und erledigt dort nichts mehr. Was schon gesendet ist, bleibt nachprüfbar. Die Einstellungen bleiben gespeichert; „Wieder starten“ gibt genau den Stand von vorher zurück.")}</p>
      {!stand ? <p className="pp-hinweis" role="status">{tt("Wird geladen …")}</p>
        : !stand.gelesen ? <p className="pp-hinweis">{`${tt("Stopp je Bereich")}: ${tt("nicht gemessen")}`}</p>
          : !darf ? <p className="pp-hinweis">{tt(nurAnsehen(profil === "chefin" ? "Stoppen gerade nicht möglich: der Server hat das Recht nicht bestätigt." : "Stoppen: nur die Geschäftsführung."))}</p> : (
            <div className="pp-zeile2">
              <input className="pp-grund" type="text" value={grund} maxLength={280} onChange={(e) => setGrund(e.target.value)} placeholder={tt("Grund (freiwillig)")} aria-label={tt("Grund")} disabled={laeuft} />
            </div>
          )}
      {stand && stand.gelesen ? (
        <div className="pp-stopp-raster">
          {STOPP_BEREICHE.map((id) => {
            const aus = stand.gestoppt.has(id);
            const name = namen[id] || id;
            return (
              <div key={id} className="pp-stopp" data-bereich={id} data-zustand={aus ? "gestoppt" : "laeuft"}>
                <div><b>{tt(name)}</b><small>{aus ? `${tt("gestoppt")}${seitText(stand.seit[id]) ? ` · ${tt(seitText(stand.seit[id]))}` : ""}` : tt("läuft")}</small></div>
                {darf ? (aus
                  ? !startDarf ? <small>{tt("Wieder starten kann der Administrator.")}</small> : <button type="button" className="pp-knopf" data-geste="pupitre-start" disabled={laeuft} onClick={() => { setMeldung(null); setFrage({ art: "start", id, name }); }}>{tt("Wieder starten")}</button>
                  : <button type="button" className="pp-knopf stopp" data-geste="pupitre-stopp" disabled={laeuft} onClick={() => { setMeldung(null); setFrage({ art: "stopp", id, name }); }}>{tt("Stopp")}</button>) : null}
              </div>
            );
          })}
          <div className="pp-stopp" data-bereich="lohn" data-zustand="leer"><div><b>{tt("Lohn")}</b><small>{tt("Lohn: manuell")}</small></div><small>{tt("kein Stopp nötig")}</small></div>
        </div>
      ) : null}
      {frage ? (
        <div className="pp-vorschau" role="alertdialog" aria-label={tt(frage.art === "stopp" ? "Bereich stoppen" : "Bereich wieder starten")}>
          <b>{`${tt(frage.name)}: ${tt(frage.art === "stopp" ? "stoppen?" : "wieder starten?")}`}</b>
          <p className="pp-meldung">{tt(frage.art === "stopp"
            ? zwillingNeuAn() ? stoppWas({ bereich: frage.id, motor: schalterAn(NETZ_MOTOR_SCHALTER), netzHaelt: true }) : "Alles in diesem Bereich steht sofort auf Stufe 0: keine neuen Starts, keine Schritte des Zwillings. Die Einstellungen bleiben gespeichert."
            : "Der Bereich läuft wieder genau so, wie er vor dem Stopp eingestellt war.")}</p>{probeAn() ? <ProbeBlick probe={probeWahr(probeStopp(pult, frage.id, frage.art))} /> : null}
          <div className="pp-zeile2">
            <button type="button" className={`pp-knopf haupt${frage.art === "stopp" ? " stopp" : ""}`} data-geste={frage.art === "stopp" ? "pupitre-stopp-ja" : "pupitre-start-ja"} disabled={laeuft} onClick={ja}>{tt(frage.art === "stopp" ? "Ja, stoppen" : "Ja, wieder starten")}</button>
            <button type="button" className="pp-knopf" onClick={() => setFrage(null)}>{tt("Abbrechen")}</button>
          </div>
        </div>
      ) : null}
      {laeuft ? <p className="pp-meldung" role="status">{tt("Wird umgestellt …")}</p> : null}
      {meldung ? <p className="pp-meldung" data-ton={meldung.ton} role={meldung.ton === "fehler" ? "alert" : "status"}>{meldung.text}</p> : null}
    </section>
  );
}
