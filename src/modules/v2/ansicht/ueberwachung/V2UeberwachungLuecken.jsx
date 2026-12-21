// ============================================================
//  V2 · ÜBERWACHUNG · V2UeberwachungLuecken.jsx (compte 3, K-R8, 19.12.2026) — la carte « Ohne Messung » : les périodes où AUCUN
//  navigateur n'a mesuré un groupe, calculées au serveur par le job pg_cron v2-ueberwachung-waechter (20261219691900), même quand
//  personne n'a l'app ouverte. LECTURE seule (zwilling_ueberwachung_luecken_lesen, Geschäftsführung) ; rien n'est écrit ni envoyé.
//  Montée par V2Ueberwachung.jsx SEULEMENT sous concept:v2_ueberwachung_server_ansicht_1219 AN (AUS : aucun rendu, aucune lecture).
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { lueckenBild, lueckenLesen } from "./server1219.js";

const online = () => (typeof navigator === "undefined" || navigator.onLine !== false);

export function LueckenAnsicht({ roh, laedt = false }) {
  const b = useMemo(() => lueckenBild(roh && !roh.fehler ? roh : null), [roh]);
  const fehler = roh && roh.fehler ? roh.text : null;
  return (
    <div className="v2e-karte" data-anker="v2.ueberwachung.luecken" data-gelesen={b.gelesen ? "ja" : "nein"}>
      <p className="v2e-ueber">{tt("Am Server geprüft, auch ohne offenen Browser")}</p>
      <h3>{tt("Ohne Messung")}</h3>
      <p className="v2e-kopie" role="note" data-v2u-luecken="">
        {laedt ? tt("Wird gelesen …") : fehler ? tt(fehler) : b.gelesen ? tt(b.text) : <span className="v2e-ng">{tt("nicht gelesen")}</span>}
      </p>
      {b.offen.length ? (
        <div className="v2e-stapel">
          {b.offen.map((x) => (
            <div key={x.quelle} className="v2e-ergebnis" data-ton="warn" data-luecke="offen"><p>{tt(x.text)}</p></div>
          ))}
        </div>
      ) : null}
      {b.vorbeiText ? <p className="v2e-leise" data-luecke="vorbei">{tt(b.vorbeiText)}</p> : null}
      {b.gelesen ? <p className="v2e-leise">{tt(b.unterschied)}</p> : null}
    </div>
  );
}

/** `rpc` : celui de l'écran parent (bancs : injecté). Hors ligne : rien n'est lu, la carte le dit. */
export function V2UeberwachungLuecken({ rpc }) {
  const [roh, setRoh] = useState(null);
  const [laedt, setLaedt] = useState(false);
  const lesen = useCallback(async () => {
    if (!online()) { setRoh({ fehler: true, code: "offline", text: "Offline: nicht gelesen." }); return; }
    setLaedt(true);
    setRoh(await lueckenLesen(rpc));
    setLaedt(false);
  }, [rpc]);
  useEffect(() => { lesen(); }, [lesen]);
  return <LueckenAnsicht roh={roh} laedt={laedt} />;
}
