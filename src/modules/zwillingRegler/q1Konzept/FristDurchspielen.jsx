// ============================================================
//  Z1 · HF2 · Q1 CHANTIER ② (13.12.2026) — #68 « AVANT DE VALIDER, L'EFFET REJOUÉ », dans l'onglet Fristen du Regler
//  (vue d'hier et vue premium). Clé zwilling:q1_konzept_1213 ; AUS : rien n'est rendu, rien n'est lu.
//   · Schritt (« modell#nr ») : le rejeu du serveur sur les vrais Schritte des 4 dernières semaines (zwilling_szenario_vorschau,
//     sorte « frist ») — heute / mit diesem Wert, avant « Speichern ».
//   · Ziel « plan_bestaetigt » / « ln_3t » : le Soll du maillon qu'elles fixent (rang 3), aujourd'hui, avec la valeur actuelle
//     et avec la valeur proposée, sur les Schichten des semaines lues par le Leitstand.
//   · Autres sortes : la phrase dit qu'aucun rejeu n'existe encore pour elles (jamais un faux chiffre).
//  Textes allemands ; jetons du thème seulement ; ni liste déroulante native ni champ de date natif. La Frist se règle en nombre (jours, heures) : il n'y a aucune date à saisir.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { q1KonzeptAn } from "./q1Konzept.js";
import { fristWirkungKette, FRIST_GLIED } from "./rechnen.js";
import { useLeitstandDaten } from "../leitstand/laden.js";
import { rejeuText } from "../etape7/stand.js";
import { GLIEDER } from "../stundenKette.js"; import { q2An } from "../q2/schalter.js"; import { REJEU_FRISTEN } from "../q2/FristRejeu.jsx";   // Z1 Q2 ligne 68

export const DURCHSPIELEN_CSS = `
.zq1d{display:flex;flex-direction:column;gap:var(--tbd-s2,8px);margin:0;padding:var(--tbd-s3,12px);border:1px dashed var(--tbd-line,var(--linie));border-radius:var(--tbd-r-s,12px);background:var(--tbd-bg,var(--grund));min-width:0;container-type:inline-size;container-name:zq1d}
.zq1d-titel{margin:0;font-size:var(--tbd-t-sm,var(--fs-sm));font-weight:700;color:var(--tbd-ink,var(--tinte))}
.zq1d-text{margin:0;font-size:var(--tbd-t-sm,var(--fs-sm));line-height:1.45;color:var(--tbd-body,var(--tx-body));overflow-wrap:anywhere}
.zq1d-leise{margin:0;font-size:var(--tbd-t-xs,var(--fs-xs));color:var(--tbd-muted,var(--tx-muted))}
.zq1d-liste{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s1,4px);margin:0;padding:0;list-style:none}
.zq1d-liste li{display:flex;flex-direction:column;gap:2px;font-size:var(--tbd-t-sm,var(--fs-sm));color:var(--tbd-body,var(--tx-body));font-variant-numeric:tabular-nums;min-width:0}
@container zq1d (min-width:520px){.zq1d-liste li{flex-direction:row;justify-content:space-between;gap:var(--tbd-s2,8px)}}
.zq1d-liste li b{color:var(--tbd-ink,var(--tinte));font-weight:700}
.zq1d-liste li[data-ton="gut"] b{color:var(--tbd-ok,var(--st-ok))}
.zq1d-liste li[data-ton="schlecht"] b{color:var(--tbd-gefahr,var(--st-gefahr))}
.zq1d-knopf{align-self:flex-start;min-height:44px;padding:0 var(--tbd-s3,12px);border:1px solid var(--tbd-line,var(--linie));border-radius:var(--tbd-r-s,12px);background:var(--tbd-card,var(--flaeche));color:var(--tbd-ink,var(--tinte));font:inherit;font-size:var(--tbd-t-sm,var(--fs-sm));font-weight:600;cursor:pointer}
.zq1d-knopf:disabled{opacity:.55;cursor:default}
`;

const SCHRITT_RE = /^([a-z0-9_]{2,40})#([1-8])$/;
const pz = (x) => `${(Math.round(Number(x) * 1000) / 10).toLocaleString("de-DE")} %`;
const hz = (x) => `${Number(x).toLocaleString("de-DE", { maximumFractionDigits: 1 })} Std.`;
const gliedName = (nr) => (GLIEDER.find((g) => g.nr === nr) || {}).label || `Glied ${nr}`;
const heuteBerlin = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

/** L'entrée du rejeu serveur pour une Frist d'étape « modell#nr » (null : pas une étape, ou valeur hors 0–365). */
export function schrittRejeuEingabe(element, wert) {
  const m = SCHRITT_RE.exec(String(element || "").trim());
  const w = Number(wert);
  return m && Number.isFinite(w) && w > 0 && w <= 365 ? { fristen: [{ modell: m[1], nr: Number(m[2]), wert: w }] } : null;
}
/** La réponse du serveur (zwilling_szenario_vorschau « frist ») → { heute, simuliert } ou { fehler: true }. */
export function rejeuErgebnis(x) {
  const m = x && !x.fehler && Array.isArray(x.modelle) ? x.modelle[0] : null;
  return m && m.heute && m.simuliert ? { heute: m.heute, simuliert: m.simuliert } : { fehler: true };
}

/** Le rejeu du serveur pour une Frist d'étape. */
function SchrittRejeu({ eingabe, P }) {
  const [laeuft, setLaeuft] = useState(false);
  const [r, setR] = useState(null);
  const spielen = async () => {
    setLaeuft(true);
    try {
      setR(rejeuErgebnis(P && typeof P.vorschau === "function" ? await P.vorschau("frist", eingabe) : null));
    } catch { setR({ fehler: true }); } finally { setLaeuft(false); }
  };
  const ton = r && !r.fehler && r.heute && r.simuliert ? (Number(r.simuliert.spaet) < Number(r.heute.spaet) ? "gut" : Number(r.simuliert.spaet) > Number(r.heute.spaet) ? "schlecht" : "") : "";
  return (
    <>
      <p className="zq1d-text">{tt("Der Wert wird auf den echten Schritten der letzten vier Wochen nachgespielt, bevor er gilt.")}</p>
      {r && r.fehler ? <p className="zq1d-leise" role="status">{tt("Nachspielen gerade nicht möglich — Speichern geht trotzdem.")}</p> : null}
      {r && !r.fehler ? (
        <ul className="zq1d-liste" data-anker="zwilling.regler.frist.rejeu">
          <li><span>{tt("Heute")}</span><b>{tt(rejeuText(r.heute))}</b></li>
          <li data-ton={ton}><span>{tt("Mit diesem Wert")}</span><b>{tt(rejeuText(r.simuliert))}</b></li>
        </ul>
      ) : null}
      <button type="button" className="zq1d-knopf" data-geste="frist-durchspielen" disabled={laeuft} onClick={spielen}>{tt(laeuft ? "Wird nachgespielt …" : "Durchspielen")}</button>
    </>
  );
}

/** L'effet d'une Frist « objektiv » sur le Soll de la chaîne (lit les semaines du Leitstand : monté seulement clé AN). */
function KetteWirkung({ element, wert, lesen }) {
  const heute = heuteBerlin();
  const { daten } = useLeitstandDaten(heute, { lesen, profil: "regler" });
  if (!daten) return <p className="zq1d-leise" role="status">{tt("Die Wirkung auf die Kette wird gelesen …")}</p>;
  const w = fristWirkungKette(element, wert, daten, heute);
  if (!w) return <p className="zq1d-leise">{tt("Keine geplante Schicht in den gelesenen Wochen — keine Wirkung zu zeigen.")}</p>;
  return (
    <>
      <p className="zq1d-text">{tt("Soll des Glieds")} {tt(gliedName(w.glied))} {tt("heute, auf den Schichten von Vorwoche bis nächster Woche")} ({hz(w.geplant_h)}).</p>
      <ul className="zq1d-liste" data-anker="zwilling.regler.frist.kette">
        <li><span>{tt("Mit der geltenden Frist")}</span><b>{pz(w.alt.wert)} · {hz(w.alt.faellig_h)} {tt("fällig")}</b></li>
        <li><span>{tt("Mit diesem Wert")}</span><b>{pz(w.neu.wert)} · {hz(w.neu.faellig_h)} {tt("fällig")}</b></li>
      </ul>
    </>
  );
}

/**
 * @param art, element, wert (nombre valide ou null), P (porten du Regler, `vorschau`), lesen (banc : lecteur du Leitstand)
 */
export default function FristDurchspielen({ art, element = "", wert = null, P = null, lesen = null }) {
  if (!q1KonzeptAn()) return null; if (q2An() && REJEU_FRISTEN[`${art}:${String(element || "").trim()}`]) return null;   // Z1 Q2 ligne 68 : ces Fristen ont leur rejeu (q2/FristRejeu.jsx, 20261213731200)
  const el = String(element || "").trim();
  const ok = wert != null && Number.isFinite(Number(wert)) && Number(wert) > 0;
  if (!el || !ok) return null;
  const schritt = art === "schritt" ? schrittRejeuEingabe(el, wert) : null;
  const kette = art === "objektiv" && FRIST_GLIED[el];
  return (
    <section className="zq1d" aria-label={tt("Vor dem Speichern durchspielen")} data-anker="zwilling.regler.frist.durchspielen">
      <style>{DURCHSPIELEN_CSS}</style>
      <h4 className="zq1d-titel">{tt("Vor dem Speichern: die Wirkung")}</h4>
      {schritt ? <SchrittRejeu key={`${el}:${wert}`} eingabe={schritt} P={P} />
        : kette ? <KetteWirkung element={el} wert={Number(wert)} lesen={lesen} />
        : <p className="zq1d-leise">{tt("Für diese Frist gibt es noch kein Nachspielen auf vergangenen Wochen — sie wirkt ab dem Speichern und steht im Verlauf.")}</p>}
    </section>
  );
}
