// ============================================================
//  V2 · DIGITALER ZWILLING · « Bestätigte Stunden » (JUMEAU-3, 25.12.2026 ; concept 2.2 : deux relevés, une explication par Schicht).
//  « 205 Std. bestätigt, jetzt 211,5 » : und niemand sah, welche Schichten den Unterschied machen. Der Vergleich stand schon in zeit/ablesung1219/ablesungDiff.js (clé concept:v2_ablesung_diff_1219).
//  Der erste Stand bleibt stehen, bis die Person sagt « Ab jetzt neu vergleichen » ; « Rückgängig » holt ihn zurück. Nur dieses Gerät, je Profil und Woche. Keine Namen, kein Geld.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { readFromKarte } from "../../../../lib/schalterKarte.js";
import { arbzgArbeitsMinuten } from "../../../../lib/pauseRegel.js";
import { ABL_TEXT, ablesungVergleich, std, zeitDe } from "../../zeit/ablesung1219/ablesungDiff.js";
import { berlinTeile } from "../../kern/index.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => String(x ?? "").trim(), FACH = "v2:zwilling_stunden_1225", ZEILEN = 5;
/** Der Stand der Woche : je Schicht geplante und zugesagte Stunden (Personen mal Arbeitszeit ohne Pause). Nicht gelesene Zusagen bleiben null, nie 0. */
export function ablesungVon(l, am) {
  if (!l || !l.gelesen || !l.a || !Number.isInteger(am)) return null; const ja = l.a.bestaetigt || null;
  return { am, von: txt(l.von), planVersion: txt(((l.a.basis || {}).versionen || {}).weeks || ((l.a.basis || {}).versionen || {}).Wochenplan), schichten: L(l.a.eingabe.bedarfe).filter((b) => b.segment && (!l.woche || l.woche.has(b.engagementId))).map((b) => {
    const z = ja && ja[b.engagementId], leute = z ? z.soll : L(l.a.eingabe.zuteilungen).filter((x) => x.engagementId === b.engagementId && !x.zweitfunktion).length, h = arbzgArbeitsMinuten(b.segment.bis - b.segment.von) / 60, r = (n) => Math.round(n * h * 10) / 10;
    return { id: b.engagementId, baustelle: txt(b.baustelle), tag: berlinTeile(b.segment.von).tag, zeit: `${berlinTeile(b.segment.von).uhr}–${berlinTeile(b.segment.bis).uhr} Uhr`, geplant: r(leute), bestaetigt: z ? r(z.ja) : ja ? 0 : null };
  }) };
}
const lesen = (k) => { try { const x = JSON.parse(window.localStorage.getItem(k) || "null"); return x && Array.isArray(x.schichten) ? x : null; } catch { return null; } };
const legen = (k, x) => { try { window.localStorage.setItem(k, JSON.stringify(x)); return true; } catch { return false; } };

export function StundenSeit({ lauf, jetzt, profil = "", karte = null }) {
  const neu = useMemo(() => ablesungVon(lauf, jetzt), [lauf, jetzt]), k = `${FACH}:${profil || "ohne"}`;
  const [alt, setAlt] = useState(() => lesen(k)), [vorher, setVorher] = useState(null), [alle, setAlle] = useState(false);
  const gleich = !!(alt && neu && alt.von === neu.von);
  useEffect(() => { if (neu && !gleich && neu.schichten.some((s) => s.bestaetigt != null) && legen(k, neu)) { setAlt(neu); setVorher(null); } }, [neu, gleich, k]);
  const d = useMemo(() => (gleich ? ablesungVergleich(alt, neu, karte || readFromKarte()) : null), [alt, neu, gleich, karte]);
  if (!neu || !d || !d.gelesen) return null;
  const g = d.gesamt.bestaetigt, l = d.zeilen.filter((z) => z.art !== "gleich"), nichts = !l.length, sicht = alle ? l : l.slice(0, ZEILEN), setzen = (x, zurueck) => { if (!legen(k, x)) return; setAlt(x); setVorher(zurueck); setAlle(false); };
  return (
    <div className="v2e-karte" data-anker="v2.modi.stunden" data-stunden={nichts ? "gleich" : "anders"}>
      <h3>{tt("Bestätigte Stunden dieser Woche")}</h3>
      <p><b>{std(g.neu)}</b>{g.diff ? ` · ${std(g.diff, { vorzeichen: true })} ${tt("seit")} ${zeitDe(alt.am)}` : ""}</p>
      {nichts ? <p className="v2e-leise">{tt("Seit")} {zeitDe(alt.am)} {tt("hat sich nichts geändert.")}</p> : (
        <>
          {sicht.map((z, i) => <div key={i} className="v2z-zeile" data-art={z.art}><span><b>{z.ort}</b> · {z.tag}{z.zeit ? `, ${z.zeit}` : ""}<br /><span className="v2e-leise">{tt(ABL_TEXT.ART[z.art])}</span></span><span>{z.art === "nicht_gelesen" ? tt(ABL_TEXT.NICHT_GELESEN) : std(z.bestaetigt.diff, { vorzeichen: true })}</span></div>)}
          <div className="v2e-reihe">
            <button type="button" className="v2e-knopf" data-haupt="" data-geste="stunden-ab-jetzt" onClick={() => setzen(neu, alt)}>{tt("Ab jetzt neu vergleichen")}</button>
            {sicht.length < l.length ? <button type="button" className="v2e-knopf" data-geste="stunden-alle" onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({l.length})</button> : null}
          </div>
        </>
      )}
      {vorher ? <p className="v2e-leise" role="status" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px" }}><span>{tt("Verglichen wird jetzt mit dem Stand von eben.")}</span><button type="button" className="v2e-knopf" data-geste="stunden-zurueck" onClick={() => setzen(vorher, null)}>{tt("Rückgängig")}</button></p> : null}
    </div>
  );
}
