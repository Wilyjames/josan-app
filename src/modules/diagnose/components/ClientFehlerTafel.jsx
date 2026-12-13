// ============================================================
//  30.11.2026 · CLIENT-FEHLER-ZÄHLER (M3) — la carte de lecture de la Diagnose.
//  Les agrégats anonymes de rpc client_fehler_uebersicht (20261130040000) :
//  jour de Berlin, cible (rpc:/tab:/kv:-préfixe, sonstige), SQLSTATE, nombre.
//  Rien n'est lu tant qu'on n'appuie pas sur « Laden » (aucune requête au
//  montage). Lecture seule ; la RPC refuse (42501) qui n'a pas config.write.
//  Aucun libellé allemand neuf : chacun existe déjà dans l'application.
//  Banc : src/__tests__/fehler-zaehler-1130/fehler-zaehler-tafel.test.jsx
// ============================================================
import { Fragment, memo, useState } from "react";
import { tt } from "../../../i18n.js";
import { UEBERSICHT_TAGE, uebersichtLaden, UEBERSICHT_NICHT_ERLAUBT, uebersichtFehlerText, meldungenLaden, mitMeldung } from "../clientFehler.js";   // AUDIT-FIX modB 08.12 (B05)

function TafelInhalt({ darf = true, client = null }) {   // N1 (13.12) : `client` = un client injecté (page de banc des captures) ; absent : le vrai   // AUDIT-FIX modB 08.12 (B05) : `darf` = miroir de config.write (DiagnoseView) ; sans lui, rien n'est offert
  const [zeilen, setZeilen] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState(null);
  const laden = async () => {
    setLaeuft(true); setFehler(null);
    try { const z = await uebersichtLaden(client); setZeilen(mitMeldung(z, z.length ? await meldungenLaden(client) : [])); }   // N1 (13.12) : le message de chaque refus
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
                <Fragment key={`${z.tag}|${z.ziel}|${z.sqlstate}`}>
                  <tr>
                    <td>{String(z.tag)}</td><td><code>{z.ziel}</code></td><td><code>{z.sqlstate}</code></td><td>{String(z.n)}</td>
                  </tr>
                  {z.meldung && <tr data-anker="cf-meldung"><td colSpan={4} style={{ fontSize: "var(--fs-sm)", opacity: 0.8, overflowWrap: "anywhere", paddingTop: 0 }}>↳ {tt("Meldung")}: {z.meldung}</td></tr>}
                </Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

const TafelMemo = memo(TafelInhalt); export default function ClientFehlerTafel(p) { return <TafelMemo {...p} />; }   // train52 : un défaut-fonction (audit-schirm-rendu lit un composant, pas un objet memo)
