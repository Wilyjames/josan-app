// ============================================================
//  25.12.2026 · EIN DOSSIER : was unter den Knöpfen steht (ZWILLING-SMART-2 ; Schalter zwilling:dossier_1225, ihn liest Loesungen.jsx). Rechnung : modules/zwillingFolgen/dossierRechnen.js.
//  Drei ruhige Zeilen, überall dieselben (Smart, Wily, « Entscheidungen ») : die Wirkung der besten Lösung, bis wann sie geht, und ob es geht (Bereit, Mit Bedingung, Gesperrt, Nicht geprüft).
//  Alles kommt nach den Knöpfen : sie warten auf nichts. Was hier nicht zu beurteilen ist (ein Beleg, eine Rechnung), bekommt keine Zeile.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { berlinZeit } from "../../lib/dates.js";
import { fristText, tagWort } from "../../lib/zwilling/dossierLoesungen1225.js";
import { dossierLaden } from "./dossierTor.js";

const FARBE = { bereit: "ok", bedingung: "warnung", gesperrt: "gefahr", ungeprueft: "ruhig" }, ZEILEN = 3;
const uhr = (iso) => { const t = berlinZeit(iso); return t.slice(t.lastIndexOf(" ") + 1); };
/** « Morgen, Musterstadt » ; bei einer einzigen Schicht reicht der Satz. */
const wo = (x, jetzt) => [x.iso ? (() => { const t = tagWort(x.iso, jetzt); return t.charAt(0).toUpperCase() + t.slice(1); })() : "", x.ort].filter(Boolean).join(", ");

/** @param knopf  die Lösung, die als voller Knopf dasteht : der Satz ist IHRE Wirkung, nie die eines Knopfs, der hier fehlt
 *  @param nach  zählt hoch, wenn die Lösung gerechnet ist ; 0 : noch nicht  @param neu () lässt auch die Knöpfe neu rechnen  @param laden nur für Bänke  @param ohneWirkung  die Wirkung steht schon über dem Knopf (der offene Fall in Wilys Fenster) */
export default function DossierStand({ ursache, dinge, wer, nach = 0, neu = null, knopf = "", wirkung = "", gewaehlt = false, sagt = (t) => t, ohneWirkung = false, laden = dossierLaden }) {
  const [s, setS] = useState(null), [liest, setLiest] = useState(false), [alle, setAlle] = useState(false);
  useEffect(() => {
    if (!nach) return undefined; let da = true;
    (async () => { const D = await laden(wer), d = D && D.dossierMitLoesungen({ art: ursache, dinge: dinge.map((x) => ({ ...x, gewaehlt: true })) }, { wer }); if (!d || !da) return; setS((x) => ({ m: x && x.m, d })); const m = await D.dossierMachbar(d); if (da) setS({ d, m }); })().catch((e) => { console.warn("[dossier]", e && e.message); }).finally(() => { if (da) setLiest(false); });
    return () => { da = false; };
  }, [nach]);   // eslint-disable-line react-hooks/exhaustive-deps -- die Dinge einer Stelle wechseln nie (Loesungen.jsx hängt sie neu ein)
  const d = s && s.d, m = s && s.m, jetzt = new Date(), beste = d && (knopf ? d.loesungen.find((x) => x.id === knopf) : d.loesungen[0]), frist = d ? fristText(d.frist, jetzt) : "", l = m ? Object.values(m.je) : [], zeigen = l.filter((x) => x.antwort !== "bereit").sort((a, b) => (a.antwort === "gesperrt" ? 0 : 1) - (b.antwort === "gesperrt" ? 0 : 1) || a.iso.localeCompare(b.iso)), sicht = alle ? zeigen : zeigen.slice(0, ZEILEN);
  const lesen = async () => { setLiest(true); try { await (await laden(wer)).dossierNeuLesen(); } catch (e) { console.warn("[dossier]", e && e.message); } if (neu) neu(); else setLiest(false); };
  return (
    <>
      {ohneWirkung ? null : <p className="loes-w">{(!gewaehlt && beste && sagt(beste.wirkung)) || wirkung}</p>}
      {frist ? <p className="loes-w loes-frist">{frist}</p> : null}
      {m ? (
        <div className="loes-stand" data-stand={m.antwort} data-farbe={FARBE[m.antwort]} role="status">
          <p><i aria-hidden="true" /><b>{l.length > 1 ? m.satz : tt(m.wort)}</b>{l.length === 1 ? <span>{l[0].satz}</span> : null}</p>
          {l.length > 1 && sicht.length ? <ul>{sicht.map((x) => <li key={`${x.ort}|${x.iso}|${x.uhrzeit}`}><b>{wo(x, jetzt)}</b>: {tt(x.wort)}. {x.satz}{x.hilfe ? ` ${x.hilfe.text}` : ""}</li>)}</ul> : null}
          {l.length === 1 && l[0].hilfe ? <p className="loes-hilfe">{l[0].hilfe.text}</p> : null}
          {sicht.length < zeigen.length && l.length > 1 ? <button type="button" className="loes-weg" onClick={() => setAlle(true)}>{`${zeigen.length - sicht.length} ${tt("weitere zeigen")}`}</button> : null}
          {m.neuLesen ? <button type="button" className="loes-weg" data-loesen="neu-lesen" disabled={liest} title={liest ? tt("Wird geladen …") : ""} aria-busy={liest || undefined} onClick={(e) => { e.stopPropagation(); lesen(); }}>{tt("Neu lesen")}</button> : null}
          {m.neuLesen && m.gelesenAm ? <small>{`Versucht um ${uhr(m.gelesenAm)}`}</small> : null}
        </div>
      ) : null}
    </>
  );
}
