// ============================================================
//  30.11.2026 · CLIENT-FEHLER-ZÄHLER (M3) — la carte de lecture de la Diagnose.
//  Les agrégats anonymes de rpc client_fehler_uebersicht (20261130040000) :
//  jour de Berlin, cible (rpc:/tab:/kv:-préfixe, sonstige), SQLSTATE, nombre.
//  Rien n'est lu tant qu'on n'appuie pas sur « Laden » (aucune requête au
//  montage). Lecture seule ; la RPC refuse (42501) qui n'a pas config.write.
//  Aucun libellé allemand neuf : chacun existe déjà dans l'application.
//  Banc : src/__tests__/fehler-zaehler-1130/fehler-zaehler-tafel.test.jsx
// ============================================================
import { memo, useState } from "react";
import { tt } from "../../../i18n.js";
import { UEBERSICHT_TAGE, uebersichtLaden, UEBERSICHT_NICHT_ERLAUBT, uebersichtFehlerText } from "../clientFehler.js";   // AUDIT-FIX modB 08.12 (B05)

function TafelInhalt({ darf = true }) {   // AUDIT-FIX modB 08.12 (B05) : `darf` = miroir de config.write (DiagnoseView) ; sans lui, rien n'est offert
  const [zeilen, setZeilen] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState(null);
  const laden = async () => {
    setLaeuft(true); setFehler(null);
    try { setZeilen(await uebersichtLaden()); }
    catch (e) { setFehler(uebersichtFehlerText(e)); }   // B05 : une phrase, pas « 42501 »
    finally { setLaeuft(false); }
  };
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🧮</span>
        <span className="sec-t">{tt("Fehler")} · SQLSTATE</span>
      </div>
      <div className="sec-b">
        <div className="kf-item-z">
          <span>{UEBERSICHT_TAGE} × {tt("Tag")}</span>
          {darf ? <button type="button" className="btn klein" disabled={laeuft} onClick={laden}>{tt("Laden")}</button>
            : <span className="hint">{tt(UEBERSICHT_NICHT_ERLAUBT)}</span>}
        </div>
        {fehler && <div className="hint" role="alert">⚠ {tt(fehler)}</div>}
        {zeilen && zeilen.length === 0 && <div className="hint">{tt("Keine Einträge")}</div>}
        {zeilen && zeilen.length > 0 && (
          <table className="dg-log klein">
            <thead><tr><th>{tt("Tag")}</th><th>{tt("Ziel")}</th><th>SQLSTATE</th><th>{tt("Anzahl")}</th></tr></thead>
            <tbody>
              {zeilen.map((z) => (
                <tr key={`${z.tag}|${z.ziel}|${z.sqlstate}`}>
                  <td>{String(z.tag)}</td><td><code>{z.ziel}</code></td><td><code>{z.sqlstate}</code></td><td>{String(z.n)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

const TafelMemo = memo(TafelInhalt); export default function ClientFehlerTafel(p) { return <TafelMemo {...p} />; }   // train52 : un défaut-fonction (audit-schirm-rendu lit un composant, pas un objet memo)
