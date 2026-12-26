// ============================================================
//  V2-SELBST · FaelleListe1220.jsx — LOT 7 (concept:v2_selbst_faelle_liste_1220, §14.7) : sous « Fälle je Bereich », la liste
//  des cas par domaine (identifiant, état, tentatives, erreurs, reprises, corrections humaines, dernière exécution, délai).
//  Monté par SelbstFaelle.jsx SEULEMENT quand la clé est « an » (AUS : rien n'est monté, rien n'est lu, l'écran à l'octet).
//  Lecture : UNE fois au montage (et au changement de période), par la porte `porten.dossiers` (bancs) ou dossierLesen
//  (zwilling_entscheidungen_lesen, la lecture de l'écran d'exécution), client serveur injecté (`rpc`). Rien au démarrage.
//  Aucune classe nouvelle (v2e- et data-), aucun px hors 1px, aucun select ; dates TT.MM.JJJJ HH:MM (Berlin), « Std. ».
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { useTabellenRunde } from "../../../../lib/useTabellenRunde.js";
import { tt } from "../../../../i18n.js";
import { dossierLesen, dossierGardeAn } from "../ausfuehrung/phasen1220.js";
import { zwillingBuero } from "../../../zwillingRegler/freigabe1216.js";
import { BUERO_PROFILE } from "../../../zwillingRegler/stand.js";
import { faelleListe, zeitraum, zaehlerText, nichtGelesenText } from "./faelleListe1220.js";

/** La vue pure (rendu serveur possible) : `modell` = faelleListe(…). */
export function FaelleListeAnsicht({ modell }) {
  if (!modell) return null;
  if (!modell.gelesen) return <p className="v2e-leise" data-v2s-fallliste="" data-nicht-gelesen="">{tt(nichtGelesenText(modell.grund))}</p>;
  return (
    <div data-v2s-fallliste="" aria-label={tt("Fälle mit Kennung je Bereich")}>
      <p className="v2e-ueber">{tt("Fälle mit Kennung je Bereich · aus den Entscheidungsdossiers")}</p>
      {!modell.bereiche.length ? <p className="v2e-leise">{tt("Keine Entscheidung mit Auftrag in diesem Zeitraum.")}</p> : null}
      {modell.bereiche.map((b) => (
        <details key={b.bereich} data-bereich={b.bereich}>
          <summary><b>{tt(b.name)}</b> <span className="v2e-leise">{tt(zaehlerText(b.zaehler))}</span></summary>
          <p className="v2e-leise" data-v2s-dauer="">{tt(b.dauer ? `Dauer bis zur Ausführung (Median): ${b.dauer}` : "Dauer bis zur Ausführung: nicht gemessen")}</p>
          <ul data-v2s-faelle="">
            {b.faelle.map((f) => (
              <li key={f.kennung} data-kennung={f.kennung}>
                <b>{f.kennung}</b> · <span>{tt(f.stand)}</span>
                {f.versuche > 1 ? <span className="v2e-leise">{` · ${f.versuche} ${tt("Versuche")}`}</span> : null}
                {f.fehler ? <span className="v2e-chip">{`${f.fehler} ${tt("Fehler")}`}</span> : null}
                {f.wiederaufnahme ? <span className="v2e-chip">{tt("wieder aufgenommen")}</span> : null}
                {f.korrekturen ? <span className="v2e-chip">{`${f.korrekturen} ${tt(f.korrekturen === 1 ? "Korrektur von Hand" : "Korrekturen von Hand")}`}</span> : null}
                {f.zuletzt ? <small className="v2e-leise">{` · ${tt("zuletzt")} ${f.zuletzt}`}</small> : null}
              </li>
            ))}
          </ul>
          {b.mehr ? <small className="v2e-leise">{`+ ${b.mehr} ${tt("weitere")}`}</small> : null}
        </details>
      ))}
      <small className="v2e-leise">{tt("Ein Fall = ein Objekt; jede weitere Entscheidung zum selben Objekt ist ein Versuch, kein neuer Fall.")}</small>
    </div>
  );
}

/** Le chargeur : `porten.dossiers()` (bancs) sinon dossierLesen par `rpc` ; `fenster` = { von, bis, tage }. */
export function FaelleListe1220({ porten = null, rpc = null, fenster = {} }) {
  const [roh, setRoh] = useState(null), runde = useTabellenRunde(/^zwilling_entscheidung/);   // 26.12 (echtzeit:tabellen_1226)
  useEffect(() => {
    let lebt = true;
    const lesen = porten && typeof porten.dossiers === "function" ? porten.dossiers
      : () => dossierLesen(null, { rpc, buero: dossierGardeAn() ? zwillingBuero : undefined, bueroProfile: BUERO_PROFILE });
    Promise.resolve().then(lesen).then((r) => { if (lebt) setRoh(r || { lief: false }); }, () => { if (lebt) setRoh({ lief: false, grund: "server" }); });
    return () => { lebt = false; };
  }, [porten, rpc, runde]);
  const { von = null, bis = null, tage = 1 } = fenster || {};
  const modell = useMemo(() => (roh ? faelleListe(roh, zeitraum({ von, bis, tage })) : null), [roh, von, bis, tage]);
  return <FaelleListeAnsicht modell={modell} />;
}
export default FaelleListe1220;
