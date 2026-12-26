// ============================================================
//  V2 · KRISE ECHT · KriseEcht1640.jsx (K-KRISE-ECHT, compte 3, 19.12.2026) — l'écran de 16:40 (concept §9.4-9.6) sur UN
//  dossier RÉEL stocké : « Schon erreicht » / « Offen » / « Rückzug jetzt », le double coût (« Preis nicht festgelegt » tant
//  que la décision prix n'est pas prise), la chronologie réelle, l'épreuve sur les hypothèses enregistrées.
//  Lecture seule : dossierLesen (R6), garde du bureau TOUJOURS passée (zwillingBuero : sans profil du bureau, aucun appel).
//  Rien n'est écrit, réservé, demandé ni envoyé. Monté par kriseEchtHost.jsx (clé concept:v2_krise_echt_1219 ; AUS : jamais chargé).
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../../lib/useTabellenRunde.js";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { V2K_CSS } from "../krise/stil.js";
import { appSupabase } from "../../kern/appTor.js";
import { dossierLesen } from "../../dossier/speicher.js";
import { zwillingBuero } from "../../../zwillingRegler/freigabe1216.js";
import { BUERO_PROFILE } from "../../../zwillingRegler/stand.js";
import { bild1640Echt, dossierTitel, leseSatz, NICHT_GELESEN } from "./kriseEcht1219.js";

/** Le client serveur de l'app, par la porte (comme V2Ausfuehrung.jsx). */
async function echtesRpc(name, args) {
  try {
    const s = appSupabase();
    const { data, error } = s ? await s.rpc(name, args) : { data: null, error: { code: "" } };
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}
/** Les services de l'écran ; les bancs passent les leurs (même forme). */
export const ECHTE_DIENSTE = Object.freeze({ rpc: echtesRpc, buero: zwillingBuero, jetzt: () => new Date().toISOString() });

const MAX_LISTE = 5;

/** Le compte est-il du bureau ? (garde injectée ; erreur ou absence → non). */
export const istBuero = (dienste) => { try { return typeof dienste.buero === "function" && dienste.buero() === true; } catch { return false; } };
/** La lecture dit « pas du bureau » (garde client ou serveur F50). */
const ohneBuero = (l) => !!l && (l.grund === "kein_recht" || l.grund === "nicht_buero");

/** La lecture des dossiers (lecture seule, garde du bureau toujours passée). → { lief, dossiers?, grund? } */
export async function kriseEchtLesen(dienste = ECHTE_DIENSTE) {
  try { return await dossierLesen(null, { rpc: dienste.rpc, buero: dienste.buero, bueroProfile: BUERO_PROFILE }); }
  catch { return { lief: false, grund: "server" }; }
}

/** La vue (sans lecture ni horloge) : `lesung` = le résultat de kriseEchtLesen ; null = lecture en cours. */
export function KriseEchtAnsicht({ lesung = null, wahl = null, jetzt = null, onWahl = () => {} }) {
  if (ohneBuero(lesung)) return null;   // relecture K-ROUGES-A : un profil non bureau ne voit RIEN (pas même la carte titrée)
  const satz = leseSatz(lesung);
  const liste = lesung && lesung.lief && Array.isArray(lesung.dossiers) ? lesung.dossiers.slice(0, MAX_LISTE) : [];
  const start = Math.max(0, liste.findIndex((d) => d && d.phase !== "verworfen"));
  const i = wahl == null ? start : Math.min(wahl, Math.max(0, liste.length - 1));
  const b = satz ? null : bild1640Echt(liste[i], { jetzt });
  return (
    <section className="v2e" data-anker="v2.krise.echt.1640" aria-label={tt("Krise auf einem echten Dossier")}>
      <V2Stil /><style>{V2K_CSS}</style>
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <h3>{tt("Krise · echtes Entscheidungsdossier")}</h3>
        <p className="v2e-leise">{tt("Nur lesen: nichts wird gebucht, angefragt oder gesendet.")}</p>
        {satz ? <p className="v2e-leise" data-v2-krise-echt="" data-gelesen={lesung && lesung.lief ? "ja" : "nein"}>{tt(satz)}</p> : null}
        {liste.length > 1 ? (
          <div className="v2e-wahl" role="group" aria-label={tt("Dossier wählen")}>
            {liste.map((d, k) => <button key={k} type="button" aria-pressed={k === i} data-geste="v2-krise-echt-dossier" onClick={() => onWahl(k)}>{tt(dossierTitel(d, k))}</button>)}
          </div>
        ) : null}
        {!satz && !b ? <p className="v2e-leise" data-v2-krise-echt="" data-gelesen="nein">{tt(`Dossier ${NICHT_GELESEN}`)}</p> : null}
      </div>
      {b ? (
        <>
          <div className="v2e-karte" data-v2-krise-echt="" data-gelesen="ja">
            <p><b>{tt(b.kopf)}</b></p>
            <p>{tt(b.unter)}</p>
            <p className="v2e-leise">{tt(b.datenstand)}</p>
          </div>
          <div className="v2k-drei">
            <div className="v2e-karte" data-spalte="erreicht"><h3>{tt("Schon erreicht")}</h3><ul>{b.erreicht.map((t, k) => <li key={k}>{tt(t)}</li>)}</ul></div>
            <div className="v2e-karte" data-spalte="offen"><h3>{tt("Offen")}</h3><ul>{b.offen.map((t, k) => <li key={k}>{tt(t)}</li>)}</ul></div>
            <div className="v2e-karte" data-spalte="rueckzug"><h3>{tt("Rückzug jetzt")}</h3><p>{tt(b.rueckzug)}</p></div>
          </div>
          <div className="v2e-karte" data-anker="v2.krise.echt.kosten">
            <h3>{tt("Was kostet es, was ist noch vermeidbar?")}</h3>
            <div className="v2e-vgl-zeile"><span>{tt("Seit der ersten Entscheidung")}</span><span className="v2e-ng">{tt(b.kosten.seitErster)}</span></div>
            <div className="v2e-vgl-zeile"><span>{tt("Jetzt noch vermeidbar")}</span><span className="v2e-ng">{tt(b.kosten.vermeidbar)}</span></div>
            <p className="v2e-leise">{tt(b.kosten.satz)}</p>
          </div>
          <div className="v2e-karte" data-anker="v2.krise.echt.chronik">
            <h3>{tt("Chronik dieser Entscheidung")}</h3>
            {b.chronik.length ? <ul>{b.chronik.map((e, k) => <li key={k} data-art={e.art}><b>{e.zeit}</b> · {tt(e.text)}</li>)}</ul> : <p className="v2e-leise">{tt(`Chronik ${NICHT_GELESEN}`)}</p>}
          </div>
          <div className="v2e-karte" data-anker="v2.krise.echt.belastung">
            <h3>{tt("Belastungsprobe: was passiert, wenn eine Annahme wegfällt?")}</h3>
            {b.belastung.text ? <p className="v2e-leise">{tt(b.belastung.text)}</p>
              : <ul>{b.belastung.zeilen.map((z, k) => <li key={k} data-gewaehlt={z.gewaehlt ? "ja" : "nein"}>{tt(z.wenn)} → {tt(z.folge)}</li>)}</ul>}
          </div>
        </>
      ) : null}
    </section>
  );
}

export function KriseEcht1640({ dienste = ECHTE_DIENSTE }) {
  const [lesung, setLesung] = useState(null); const tabRunde = useTabellenRunde(/^zwilling_entscheidung/);
  const [wahl, setWahl] = useState(null);   // null : le plus récent qui n'est pas verworfen
  const buero = istBuero(dienste);
  useEffect(() => {
    if (!buero) return undefined;   // non bureau : aucune lecture
    let aktiv = true;
    kriseEchtLesen(dienste).then((r) => { if (aktiv) setLesung(r); });
    return () => { aktiv = false; };
  }, [dienste, buero, tabRunde]);
  if (!buero) return null;   // relecture K-ROUGES-A : Mitarbeiter (nicht_buero) → rien, dès le premier rendu
  return <KriseEchtAnsicht lesung={lesung} wahl={wahl} jetzt={dienste.jetzt()} onWahl={setWahl} />;
}

export default KriseEcht1640;
