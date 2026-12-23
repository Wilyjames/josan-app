// ============================================================
//  Z1 · ÉTAPE 4 (13.12.2026) — « MEIN REGELKREIS » en tête de l'accueil (Lage) de chaque profil
//  (clé zwilling:profil_regelkreis_1213 ; AUS : jamais rendu). Ce que le concept (ch. 15) veut voir : les objectifs du
//  profil et leur état, son maillon dans la chaîne de l'heure, ce qui y est bloqué (en heures, « geschätzt » quand c'est
//  estimé), et trois actions au plus, triées par heures débloquées. « Alles erledigt » seulement si c'est vrai.
//  Enveloppe tb-modul[data-design] : les jetons du design, clair et sombre.
// ============================================================
import { werEntscheidet } from "../../../lib/nurSehen.js"; import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js"; import { lageSichtErlaubt } from "../../smart/lageTuer.js";   // C2-ROLLEN16 (23.12)
import { premiumUeberallAn } from "../premium/schalter.js"; import RegelkreisPremium from "../premium/RegelkreisPremium.jsx";   // Z1 D1 (13.12)
import { profilRegelkreis, gliedText } from "./profilRegelkreis.js"; import RegelkreisFrische from "../conceptReste/RegelkreisFrische.jsx"; import { conceptResteAn } from "../conceptReste/schalter.js"; import { std } from "../premium/zahlen.js";   // Z1 C16 (13.12) : zwilling:concept_reste_1213 — AUS : rien

const STAND = Object.freeze({
  erreicht: { text: "erreicht", ton: "ok" }, abweichung: { text: "Abweichung", ton: "gefahr" },
  nicht_gemessen: { text: "nicht gemessen", ton: "warn" }, nicht_messbar: { text: "noch nicht messbar", ton: "neutral" },
});
const h = (x) => std(x);   // PORTE-3 13.12 : durées en « Std. »

const CSS = `
.zpr.tb-modul[data-design]{max-width:none;margin:0 0 var(--tbd-s5);padding:0;width:auto;display:block}
.zpr-karte{display:flex;flex-direction:column;gap:var(--tbd-s4);padding:var(--tbd-s5);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-xl);background:var(--tbd-card);box-shadow:var(--tbd-schatten);min-width:0;container-type:inline-size;container-name:zpr}
.zpr-kopf{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:var(--tbd-s3) var(--tbd-s5);min-width:0}
.zpr-kopf>div{min-width:0;flex:1 1 18rem}
.zpr-ueber{margin:0;font-size:var(--tbd-t-xs);font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--tbd-gold-tief)}
.zpr-kopf h2{margin:2px 0 0;font-size:var(--tbd-t-xl);font-weight:700;letter-spacing:-.01em;color:var(--tbd-ink)}
.zpr-kopf p{margin:4px 0 0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body)}
.zpr-glied{display:inline-flex;align-items:center;gap:6px;margin-top:var(--tbd-s2);padding:3px 10px;border-radius:999px;background:var(--tbd-gold-blass);color:var(--tbd-gold-tief);font-size:var(--tbd-t-xs);font-weight:650}
.zpr-last{display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:0}
.zpr-last strong{font-size:var(--tbd-t-xxl);font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;color:var(--tbd-ink)}
.zpr-last strong[data-ton=gefahr]{color:var(--tbd-gefahr)}
.zpr-last span{font-size:var(--tbd-t-xs);color:var(--tbd-muted);text-align:right}
@container zpr (max-width:520px){.zpr-last{align-items:flex-start}.zpr-last span{text-align:left}}
.zpr-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s4);min-width:0}
@container zpr (min-width:860px){.zpr-raster{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}}
.zpr-block{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0}
.zpr-block>h3{margin:0;font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-body)}
.zpr-ziele,.zpr-aktionen{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg);min-width:0}
.zpr-ziele>li{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s1) var(--tbd-s3);padding:var(--tbd-s3) var(--tbd-s4);border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);color:var(--tbd-ink);min-width:0}
.zpr-ziele>li:first-child,.zpr-aktionen>li:first-child{border-top:0}
.zpr-ziele>li>span:first-child{overflow-wrap:anywhere;line-height:1.4}
.zpr-stand{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;padding:2px 9px;border-radius:999px;font-size:var(--tbd-t-xs);font-weight:650;border:1px solid transparent}
.zpr-stand::before{content:"";width:7px;height:7px;border-radius:999px;background:currentColor}
.zpr-stand[data-ton=ok]{background:var(--tbd-ok-fl);color:var(--tbd-ok)}
.zpr-stand[data-ton=gefahr]{background:var(--tbd-gefahr-fl);color:var(--tbd-gefahr)}
.zpr-stand[data-ton=warn]{background:var(--tbd-warn-fl);color:var(--tbd-warn)}
.zpr-stand[data-ton=neutral]{border-color:var(--tbd-line);color:var(--tbd-muted)}
.zpr-aktionen>li{border-top:1px solid var(--tbd-line-weich)}
.zpr-aktion{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--tbd-s3);width:100%;min-height:52px;padding:var(--tbd-s3) var(--tbd-s4);box-sizing:border-box;border:0;background:transparent;color:var(--tbd-ink);font:inherit;font-size:var(--tbd-t-sm);text-align:left;cursor:pointer;border-radius:var(--tbd-r-l)}
.zpr-aktion:hover:not(:disabled){background:color-mix(in oklab,var(--tbd-gold) 8%,transparent)}
.zpr-aktion:focus-visible{outline:2px solid var(--tbd-ring,var(--tbd-gold));outline-offset:-2px}
.zpr-aktion:disabled{cursor:default}
.zpr-nr{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:999px;background:var(--tbd-ink);color:var(--tbd-card);font-size:var(--tbd-t-xs);font-weight:700}
.zpr-aktion b{font-weight:650;overflow-wrap:anywhere;line-height:1.4}
.zpr-frei{white-space:nowrap;font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-ok);font-variant-numeric:tabular-nums}
.zpr-frei[data-art=faelle]{color:var(--tbd-muted)}
.zpr-ruhe{display:flex;align-items:center;gap:var(--tbd-s3);padding:var(--tbd-s4);border-radius:var(--tbd-r-l);background:var(--tbd-ok-fl);color:var(--tbd-ok);font-size:var(--tbd-t-sm);font-weight:600}
.zpr-hinweis{margin:0;font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
.zpr-gesamt{display:block;margin-top:2px;font-size:var(--tbd-t-xs);color:var(--tbd-muted);line-height:1.4}
@media(max-width:640px){.zpr-karte{padding:var(--tbd-s4)}.zpr-kopf h2{font-size:var(--tbd-t-lg)}.zpr-last strong{font-size:var(--tbd-t-xl)}}
@media(pointer:coarse){.zpr-aktion{min-height:var(--tap,48px)}}
`;

/** @param {{ drole: string, kompass: object, lesen?: object|null, onGehZu?: Function|null }} props */
export default function ProfilRegelkreis({ drole = "", kompass = null, lesen = null, onGehZu = null } = {}) {
  const r = profilRegelkreis(drole, kompass, lesen);
  if (!r) return null;
  const offen = r.ziele.filter((x) => x.stand === "abweichung").length;
  const geh = (a) => (onGehZu && a.aktion && a.aktion.view && a.aktion.view !== "lage" && lageSichtErlaubt(drole, a.aktion.view) ? () => onGehZu({ view: a.aktion.view, anker: a.aktion.anker || null }) : undefined);
  if (premiumUeberallAn()) return <RegelkreisPremium r={r} drole={drole} geh={geh} />;   // Z1 D1 : zwilling:premium_ueberall_1213 — AUS : la suite, d'hier
  return (
    <div className="tb-modul zpr" data-design="ja" data-anker="zwilling.regelkreis" data-profil={drole}>
      <style>{CSS}</style>
      <section className="zpr-karte" aria-labelledby="zpr-titel">
        <header className="zpr-kopf">
          <div>
            <p className="zpr-ueber">{tt("Mein Regelkreis")} · {tt(DROLE_LABEL[drole] || drole)}</p>
            <h2 id="zpr-titel">{tt(r.rolle)}</h2>
            <span className="zpr-glied" data-anker="zwilling.regelkreis.glied">{tt(gliedText(r))}</span>
          </div>
          <div className="zpr-last" data-anker="zwilling.regelkreis.last">
            {!r.gelesen ? <><strong>—</strong><span>{tt("noch nicht gemessen")}</span></>
              : r.faelle === 0 ? <><strong>{h(0)}</strong><span>{tt("nichts blockiert")}</span></>
              : r.stunden != null ? <><strong data-ton={r.stunden > 0 ? "gefahr" : undefined}>{r.geschaetzt ? "≈ " : ""}{h(r.stunden)}</strong><span>{tt("blockiert an deinem Glied")}{r.geschaetzt ? ` · ${tt("geschätzt")}` : ""}</span></>
                : <><strong>{r.faelle}</strong><span>{tt(r.faelle === 1 ? "offener Fall" : "offene Fälle")}</span></>}
          </div>
        </header>
        <div className="zpr-raster">
          <section className="zpr-block" aria-label={tt("Meine Ziele")}>
            <h3>{tt("Meine Ziele")}{offen ? ` · ${offen} ${tt(offen === 1 ? "Abweichung" : "Abweichungen")}` : ""}</h3>
            <ul className="zpr-ziele">
              {r.ziele.map((x) => (
                <li key={x.id} data-ziel={x.id} data-stand={x.stand} data-quelle={x.gesamt ? "gesamt" : undefined}>
                  <span>{tt(x.text)}{x.gesamt ? <small className="zpr-gesamt">{tt(x.stand === "nicht_gemessen" ? "Der Fall liegt bei einem anderen Profil – von hier aus nicht messbar." : "Gemessen auf der gesamten Liste – der Fall liegt bei einem anderen Profil.")}</small> : null}</span>
                  <span className="zpr-stand" data-ton={STAND[x.stand].ton}>
                    {x.stand === "abweichung" ? (x.stunden != null ? `${x.geschaetzt ? "≈ " : ""}${h(x.stunden)}` : `${x.faelle} ${tt(x.faelle === 1 ? "Fall" : "Fälle")}`) : tt(STAND[x.stand].text)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className="zpr-block" aria-label={tt("Jetzt zuerst")}>
            <h3>{tt("Jetzt zuerst")} · {tt("nach freigegebenen Stunden")}</h3>
            {r.aktionen.length ? (
              <ol className="zpr-aktionen">
                {r.aktionen.map((a, i) => (
                  <li key={a.id}>
                    <button type="button" className="zpr-aktion" data-geste="regelkreis-aktion" data-regel={a.regel} onClick={geh(a)} disabled={!geh(a)} title={!geh(a) ? tt("Für diesen Schritt gibt es kein Ziel-Fenster in deinem Menü.") : undefined}>
                      <span className="zpr-nr">{i + 1}</span>
                      <b>{tt(a.text)}{a.anzahl > 1 ? ` (${a.anzahl})` : ""}</b>
                      {a.stunden != null ? <span className="zpr-frei">{a.geschaetzt ? "≈ " : ""}{h(a.stunden)} {tt("frei")}</span> : <span className="zpr-frei" data-art="faelle">{a.anzahl} {tt(a.anzahl === 1 ? "Fall" : "Fälle")}{werEntscheidet(a, tt) || null}</span>}
                    </button>
                  </li>
                ))}
              </ol>
            ) : r.alleWahr ? (
              <p className="zpr-ruhe" data-anker="zwilling.regelkreis.ruhe" role="status">{tt("Alles erledigt — dein Glied hält.")}</p>
            ) : (
              <p className="zpr-hinweis" role="status">{tt(!r.gelesen ? "Deine Liste wird gelesen …" : offen ? "Keine Aktion in deiner Liste. Ein Ziel weicht ab – der Fall liegt bei einem anderen Profil." : "Keine Aktion offen. Einige Ziele sind noch nicht gemessen.")}</p>
            )}
          </section>
        </div>
        {conceptResteAn() ? <RegelkreisFrische drole={drole} kompass={kompass} /> : null}
        {r.geschaetzt ? <p className="zpr-hinweis">{tt("„geschätzt“: eine Schicht zählt als 8 Std., solange keine gemessenen Stunden vorliegen.")}</p> : null}
      </section>
    </div>
  );
}
