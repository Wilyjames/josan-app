// ============================================================
//  V2 · ÉCRANS · V2Selbst.jsx — Zwilling-Steuerung › Selbstständigkeit : « Losgeschickt, beantwortet, mit Nachweis
//  geschlossen » par domaine, et un Stopp par domaine (maquette #selbst ; concept 14.6–14.7). Clé
//  concept:v2_ecran_selbst_1217 (AUS : rien, aucune lecture). Monté sous les cinq choix d'aujourd'hui (onglet
//  « Selbstständigkeit » d'etape7/ReglerSeite.jsx, ligne existante complétée).
//  Lectures et geste : les portes EXISTANTES de la page (selbst/selbst.js `selbstPorten` : lesen, heute, setzen) ; aucun
//  geste nouveau. Stopp : Geschäftsführung seule (darf, vérifié aussi par le serveur). Données RÉELLES (pas une copie).
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { selbstPorten } from "../../zwillingRegler/selbst/selbst.js";
import { v2SelbstAn } from "./schalter.js";
import { selbstZeilen, stoppGeste } from "./selbst.js";
import { V2Stil, NeuMarke } from "./Teile.jsx"; import { nurAnsehen } from "../../../lib/planspielRecht1223.js";

const zahl = (n) => (n == null ? <span className="v2e-ng">{tt("nicht gemessen")}</span> : <b>{n}</b>);

function Inhalt({ porten, nurLesen }) {
  const [P] = useState(() => porten || selbstPorten());
  const [d, setD] = useState(null);
  const [heute, setHeute] = useState(null);
  const [vorher, setVorher] = useState({});
  const [laeuft, setLaeuft] = useState(null);
  const [meldung, setMeldung] = useState(null); const runde = useTabellenRunde(/^(zwilling_(selbststaendigkeit|auftraege)$|netz_motor_|tagesbericht_netz_vorschlaege$)/);   // 26.12 (echtzeit:tabellen_1226)
  const lesen = async () => { try { setD(await P.lesen()); } catch { setD({ fehler: true }); } };
  useEffect(() => {
    let lebt = true;
    Promise.resolve(P.lesen()).then((r) => { if (lebt) setD(r); }, () => { if (lebt) setD({ fehler: true }); });
    if (typeof P.heute === "function") Promise.resolve(P.heute()).then((r) => { if (lebt) setHeute(r); }, () => {});
    return () => { lebt = false; };
  }, [P, runde]);
  const m0 = useMemo(() => selbstZeilen(d, heute), [d, heute]);
  const m = m0 && nurLesen ? { ...m0, darf: false } : m0;   // Übung : lecture seule, aucun geste
  if (!d) return null;
  if (!m) return <section className="v2e" data-anker="v2.selbst"><V2Stil /><div className="v2e-karte"><p className="v2e-leise">{tt("Selbstständigkeit: nicht gelesen. Bitte später erneut öffnen.")}</p></div></section>;
  const druecken = async (z) => {
    const g = stoppGeste(z, vorher[z.bereich]);
    setLaeuft(z.bereich); setMeldung(null);
    try {
      const r = await P.setzen({ stufe: g.stufe, bereich: g.bereich });
      if (r && r.fehler) setMeldung({ fehler: true, text: "Nicht gespeichert — bitte erneut versuchen." });
      else {
        setVorher((x) => { const y = { ...x }; if (!z.gestoppt) y[z.bereich] = g.vorher; else delete y[z.bereich]; return y; });
        setMeldung({ fehler: false, text: `${z.name}: ${z.gestoppt ? "wieder gestartet" : "gestoppt — keine neuen Starts, Gesendetes bleibt nachprüfbar"}.` });
        await lesen();
      }
    } finally { setLaeuft(null); }
  };
  return (
    <section className="v2e" aria-label={tt("Losgeschickt, beantwortet, mit Nachweis geschlossen")} data-anker="v2.selbst">
      <V2Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Heute · was wirklich passiert ist")}</p>
        <h2>{tt("Losgeschickt, beantwortet, mit Nachweis geschlossen")}</h2>
        <p className="v2e-leise">{tt("Gezählt werden Fälle, nicht Versuche. Ein Stopp hält neue Starts an; was schon gesendet ist, bleibt nachprüfbar.")}</p>
        {!m.darf ? <p className="v2e-leise" data-nur-gf="">{tt(nurAnsehen("Nur die Geschäftsführung kann einen Bereich stoppen."))}</p> : null}
        <div className="v2e-scroll"><table data-tabelle="selbst">
          <thead><tr><th scope="col">{tt("Bereich · Stufe")}</th><th scope="col">{tt("losgeschickt")}</th><th scope="col">{tt("beantwortet")}</th><th scope="col">{tt("mit Nachweis geschlossen")}</th><th scope="col"><span className="v2e-leise">{tt("Stopp")}</span></th></tr></thead>
          <tbody>
            {m.zeilen.map((z) => (
              <tr key={z.bereich} data-bereich={z.bereich} {...(z.gestoppt ? { "data-gestoppt": "" } : {})}>
                <th scope="row"><b>{tt(z.name)}</b><br /><small className="v2e-leise">{tt("Stufe")} {z.wirksam}{z.gestoppt ? ` · ${tt("gestoppt")}` : ""}</small></th>
                <td data-label="losgeschickt">{zahl(z.losgeschickt)}{z.losgeschickt != null ? <small className="v2e-leise"> {tt("heute")}</small> : null}</td>
                <td data-label="beantwortet">{zahl(z.beantwortet)}</td>
                <td data-label="geschlossen">{zahl(z.geschlossen)}</td>
                <td data-label="">{m.darf ? <button type="button" className="v2e-knopf" data-klein="" {...(z.gestoppt ? {} : { "data-stopp": "" })} aria-pressed={z.gestoppt} data-geste="v2-stopp" disabled={laeuft != null} title={laeuft != null ? tt("Läuft gerade") : undefined} onClick={() => druecken(z)}>{tt(z.gestoppt ? "Wieder starten" : "Stopp")}</button> : null}</td>
              </tr>
            ))}
            {m.ausgeschlossen.map((x) => (
              <tr key={x.key} data-bereich={x.key} data-ausgeschlossen="">
                <th scope="row"><b>{tt(x.name)}</b><br /><small className="v2e-leise">{tt(x.stufe)}</small></th>
                <td colSpan={3} data-label=""><span className="v2e-chip">{tt("ausgeschlossen")}</span> {tt(x.satz)}</td>
                <td data-label=""><small className="v2e-leise">{tt("kein Stopp nötig")}</small></td>
              </tr>
            ))}
          </tbody>
        </table></div>
        {meldung ? <p className="v2e-leise" role={meldung.fehler ? "alert" : "status"}>{tt(meldung.text)}</p> : null}
      </div>
    </section>
  );
}

/** `porten` : bancs (sinon les portes de la page). Clé AUS : null, aucune lecture. */
export function V2Selbst(p = {}) { return ueberwachungDazu(vergleichDazu(V2SelbstKern(p), p, echtesRpc)); }   /* V2-TERRAIN R8 : concept:v2_ueberwachung_1218 AN → la surveillance dessous ; AUS : l'élément d'hier, même objet */ function V2SelbstKern({ porten = null, nurLesen = false } = {}) {
  if (!v2SelbstAn()) return null; if (selbstFaelleAn()) return <SelbstFaelle porten={porten} nurLesen={nurLesen} />;   /* V2-SELBST (`concept:v2_selbst_faelle_1217` ; AUS : la suite telle quelle) */
  return <Inhalt porten={porten} nurLesen={nurLesen} />;
}
import { selbstFaelleAn } from "./selbst/schalter.js"; import { SelbstFaelle } from "./selbst/SelbstFaelle.jsx"; import { ueberwachungDazu } from "./ueberwachung/V2Ueberwachung.jsx"; import { vergleichDazu } from "./selbst/KatalogVergleich.jsx"; import { echtesRpc } from "./selbst/SelbstFaelle.jsx";   // V2-SELBST (fenêtre V2-SELBST, 18.12) — import en bas
