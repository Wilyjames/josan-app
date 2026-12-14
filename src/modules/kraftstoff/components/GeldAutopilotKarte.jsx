// ============================================================
//  AUTO-GELD (Z1, 14.12.2026) — « Heute automatisch erledigt » / « Wartet auf dich » pour le domaine Geld,
//  et la liste « Läuft bald automatisch » : chaque Tankbeleg avec son heure de Freigabe et le bouton d'Einspruch.
//  20261214160200 (incident 14.12 21:49Z) : serveur « lexoffice_nie_automatisch » → « Bereit zum Senden — bitte prüfen »
//  et le bouton « Vor dem Senden prüfen » (la feuille de la ligne Lexoffice) ; plus d'heure automatique, plus d'Einspruch.
//  Monté seulement sous les deux clés (geldAutopilotAn) ; sinon rien. Feuille bornée sous [data-geld-auto="1214"].
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { anzeigeTag, berlinZeit } from "../../../lib/dates.js";
import { geldAutopilotAn, geldAutopilotLaden, geldLexofficeEinspruch } from "../geldAutopilot1214.js"; import { lexofficePruefenBitten } from "../lexofficeVorschau1214.js";
import "../geld-autopilot-1214.css";

export default function GeldAutopilotKarte({ laden = geldAutopilotLaden, einspruch = geldLexofficeEinspruch, an = geldAutopilotAn(), pruefen = lexofficePruefenBitten }) {
  const [k, setK] = useState(null);
  const [busy, setBusy] = useState("");
  const [fehler, setFehler] = useState(false);
  const neu = useCallback(() => laden().then((x) => setK(x)).catch(() => {}), [laden]);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    laden().then((x) => { if (lebt) setK(x); }).catch(() => {});
    return () => { lebt = false; };
  }, [an, laden]);
  if (!an || !k) return null;
  const umschalten = async (z) => {
    setBusy(z.belegId + ":" + (z.teilId || "")); setFehler(false);
    try { await einspruch({ belegId: z.belegId, teilId: z.teilId, aufheben: z.einspruch }); await neu(); }
    catch { setFehler(true); }
    setBusy("");
  };
  return <GeldAutopilotAnsicht k={k} busy={busy} fehler={fehler} onEinspruch={umschalten} onPruefen={(z) => pruefen({ belegId: z.belegId, teilId: z.teilId })} />;
}

/** La vue seule (données déjà prêtes, geldAutopilotKarte) — sans lecture. */
export function GeldAutopilotAnsicht({ k, busy = "", fehler = false, onEinspruch = null, onPruefen = null }) {
  if (!k) return null;
  const liste = k.liste || [];
  return (
    <section className="geld-auto" data-geld-auto="1214" data-anker="kraftstoff.geld-autopilot" aria-label={tt("Geld-Autopilot")}>
      <div className="geld-auto-zahlen">
        <div className="geld-auto-zahl" data-art="erledigt">
          <span className="geld-auto-wert">{k.erledigt}</span>
          <span className="geld-auto-label">{tt("Heute automatisch erledigt")}</span>
        </div>
        <div className="geld-auto-zahl" data-art="wartet" data-leer={k.wartet === 0 ? "ja" : undefined}>
          <span className="geld-auto-wert">{k.wartet}</span>
          <span className="geld-auto-label">{tt("Wartet auf dich")}</span>
        </div>
        <div className="geld-auto-zahl" data-art="demnaechst">
          <span className="geld-auto-wert">{k.demnaechst}</span>
          <span className="geld-auto-label">{tt(k.nieAutomatisch ? "Bereit zum Senden — bitte prüfen" : "Läuft bald automatisch")}</span>
        </div>
      </div>
      <p className="geld-auto-satz">{tt(k.satz)}</p>
      {liste.length > 0 && (
        <ul className="geld-auto-liste" aria-label={tt(k.nieAutomatisch ? "Bereit zum Senden — bitte prüfen" : "Läuft bald automatisch")}>
          {liste.map((z) => {
            const id = z.belegId + ":" + (z.teilId || "");
            return (
              <li key={id} className="geld-auto-zeile" data-einspruch={z.einspruch ? "ja" : undefined}>
                <span className="geld-auto-beleg">{z.nummer || tt("Tankbeleg")}{z.datum ? ` · ${anzeigeTag(z.datum)}` : ""}</span>
                <span className="geld-auto-wann">{k.nieAutomatisch ? tt("Bereit zum Senden — bitte prüfen") : !k.allein ? tt("Wartet auf deine Freigabe") : z.einspruch
                  ? tt("Einspruch erhoben — Freigabe von Hand")
                  : `${tt("Automatische Freigabe")}: ${z.freigabeUm ? berlinZeit(z.freigabeUm) : "—"}`}</span>
                {k.nieAutomatisch && onPruefen && (
                  <button type="button" className="geld-auto-knopf" data-anker="kraftstoff.geld-autopilot-pruefen" onClick={() => onPruefen(z)}>
                    {tt("Vor dem Senden prüfen")}
                  </button>
                )}
                {onEinspruch && k.allein && !k.nieAutomatisch && (
                  <button type="button" className="geld-auto-knopf" disabled={busy === id}
                    data-anker="kraftstoff.geld-autopilot-einspruch" onClick={() => onEinspruch(z)}>
                    {z.einspruch ? tt("Einspruch aufheben") : tt("Einspruch")}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {fehler && <p className="geld-auto-fehler" role="alert">{tt("Der Einspruch konnte nicht gespeichert werden. Bitte neu laden.")}</p>}
    </section>
  );
}
