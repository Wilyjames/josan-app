// ============================================================
//  AUTO-GELD (Z1, 14.12.2026) — « Heute automatisch erledigt » / « Wartet auf dich » pour le domaine Geld,
//  et la liste « Läuft bald automatisch » : chaque Tankbeleg avec son heure de Freigabe et le bouton d'Einspruch.
//  20261214160200 (incident 14.12 21:49Z) : serveur « lexoffice_nie_automatisch » → UNE ligne discrète (icône info + la règle),
//  au style des en-têtes de groupe de l'onglet ; ni compteurs, ni seconde liste (la liste « Bereit zum Senden » de l'onglet suffit).
//  Monté seulement sous les deux clés (geldAutopilotAn) ; sinon rien. Feuille bornée sous [data-geld-auto="1214"].
// ============================================================
import { useCallback, useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { anzeigeTag, berlinZeit } from "../../../lib/dates.js";
import { geldAutopilotAn, geldAutopilotLaden, geldLexofficeEinspruch } from "../geldAutopilot1214.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import "../geld-autopilot-1214.css";

export default function GeldAutopilotKarte({ laden = geldAutopilotLaden, einspruch = geldLexofficeEinspruch, an = geldAutopilotAn() }) {
  const [k, setK] = useState(null);
  const [busy, setBusy] = useState("");
  const [fehler, setFehler] = useState(false);
  const neu = useCallback(() => laden().then((x) => setK(x)).catch(() => {}), [laden]);
  const tabRunde = useTabellenRunde(/^geld_|^kraftstoff_lexoffice_belege$/); useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    laden().then((x) => { if (lebt) setK(x); }).catch(() => {});
    return () => { lebt = false; };
  }, [an, laden, tabRunde]);
  if (!an || !k) return null;
  const umschalten = async (z) => {
    setBusy(z.belegId + ":" + (z.teilId || "")); setFehler(false);
    try { await einspruch({ belegId: z.belegId, teilId: z.teilId, aufheben: z.einspruch }); await neu(); }
    catch { setFehler(true); }
    setBusy("");
  };
  return <GeldAutopilotAnsicht k={k} busy={busy} fehler={fehler} onEinspruch={umschalten} />;
}

/** La vue seule (données déjà prêtes, geldAutopilotKarte) — sans lecture. */
export function GeldAutopilotAnsicht({ k, busy = "", fehler = false, onEinspruch = null }) {
  if (!k) return null;
  if (k.nieAutomatisch) return (
    <p className="geld-auto geld-auto-regel" data-geld-auto="1214" data-anker="kraftstoff.geld-autopilot" role="note">
      <LinienIcon name="info" size={15} /><span>{tt(k.satz)}</span>
    </p>
  );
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
          <span className="geld-auto-label">{tt("Läuft bald automatisch")}</span>
        </div>
      </div>
      <p className="geld-auto-satz">{tt(k.satz)}</p>
      {liste.length > 0 && (
        <ul className="geld-auto-liste" aria-label={tt("Läuft bald automatisch")}>
          {liste.map((z) => {
            const id = z.belegId + ":" + (z.teilId || "");
            return (
              <li key={id} className="geld-auto-zeile" data-einspruch={z.einspruch ? "ja" : undefined}>
                <span className="geld-auto-beleg">{z.nummer || tt("Tankbeleg")}{z.datum ? ` · ${anzeigeTag(z.datum)}` : ""}</span>
                <span className="geld-auto-wann">{!k.allein ? tt("Wartet auf deine Freigabe") : z.einspruch
                  ? tt("Einspruch erhoben — Freigabe von Hand")
                  : `${tt("Automatische Freigabe")}: ${z.freigabeUm ? berlinZeit(z.freigabeUm) : "—"}`}</span>
                {onEinspruch && k.allein && (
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
