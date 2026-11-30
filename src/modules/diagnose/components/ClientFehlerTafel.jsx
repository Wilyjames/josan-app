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
import { UEBERSICHT_TAGE, uebersichtLaden } from "../clientFehler.js";

function TafelInhalt() {
  const [zeilen, setZeilen] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState(null);
  const laden = async () => {
    setLaeuft(true); setFehler(null);
    try { setZeilen(await uebersichtLaden()); }
    catch (e) { setFehler(String((e && (e.code || e.message)) || e)); }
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
          <button type="button" className="btn klein" disabled={laeuft} onClick={laden}>{tt("Laden")}</button>
        </div>
        {fehler && <div className="hint" role="alert">⚠ <code>{fehler}</code></div>}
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
