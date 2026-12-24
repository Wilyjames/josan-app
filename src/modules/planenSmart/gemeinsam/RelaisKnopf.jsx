// S6-PLANEN — « Schick das an … » : la question part au profil responsable par le relais de la maison (staffelstab, porte `sende`), après lecture et un oui.
// Jamais un montant : seulement la cause, les noms et les jours.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { klartextBreit } from "../../../lib/klartextBreit.js";
import { relaisVorschlagen, relaisAlsAuftrag, profilWort } from "../../../lib/assistent/staffelstab.js";
import { auftragAusfuehren } from "../../../lib/assistent/auftragLauf.js";
import { relaisStellen } from "../../smart/relaisRepository.js";
import "./gemeinsam.css";

// les portes de la maison, chargées au clic : la cloche et le Verlauf (l'hôte de paie ne les connaît pas)
const TUEREN = { sende: async (n) => { const { notificationsRepository } = await import("../../notifications/repository.js"); return notificationsRepository.sende(n); }, logEreignis: async (e) => { const { logEreignis } = await import("../../../lib/verlauf.js"); return logEreignis(e); } };

export default function RelaisKnopf({ an, relais = null, frage, fakten = [], klasse = "pa2-btn", wort = "Schick das an" }) {
  const [offen, setOffen] = useState(false), [laeuft, setLaeuft] = useState(false), [stand, setStand] = useState(null);
  if (!relais || !relais.profil || !an || an === relais.profil) return null;
  const v = relaisVorschlagen(null, { profil: relais.profil, konto: relais.kontoId, refus: { code: "kein_recht" }, besitzer: an, frage, fakten });
  if (!v || !v.meldung) return null;
  const senden = async () => {
    if (laeuft) return; setLaeuft(true);
    try {
      const l = await auftragAusfuehren(relaisAlsAuftrag(v), { akteur: relais.akteur, tueren: relais.tueren || TUEREN, speicher: null, frage });
      if (l.ok) relaisStellen(v.meldung);
      const b = (l.bericht || []).find((x) => x.refus);
      setStand(l.ok ? { ok: true } : { text: klartextBreit(tt((l.refus && l.refus.text) || (b && b.refus && b.refus.text) || "Die Tür hat den Schritt abgelehnt.")) });
    } catch (e) { setStand({ text: klartextBreit(tt((e && e.message) || "Die Tür hat den Schritt abgelehnt.")) }); } finally { setLaeuft(false); setOffen(false); }
  };
  return (
    <div className="psg-bitte" data-anker={`josan.relais-${an}`}>
      {!offen && !(stand && stand.ok) ? <button type="button" className={klasse} onClick={() => { setStand(null); setOffen(true); }}>{tt(wort)} {tt(profilWort(an))}</button> : null}
      {offen ? (<>
        <p className="psg-satz">{frage}</p>{fakten.length ? <ul className="psg-liste">{fakten.map((f) => <li key={f}>{f}</li>)}</ul> : null}
        <div className="psg-akt"><button type="button" className="pa2-btn pa2-btn-stark" data-anker="josan.relais-senden" disabled={laeuft} onClick={senden}>{laeuft ? tt("Wird gesendet …") : tt("Senden")}</button><button type="button" className="pa2-btn" disabled={laeuft} onClick={() => setOffen(false)}>{tt("Abbrechen")}</button></div>
      </>) : null}
      {stand ? <p role="status" className={"psg-satz" + (stand.ok ? "" : " psg-offen")}>{stand.ok ? `${tt("Gesendet an")}: ${tt(profilWort(an))}` : tt(stand.text)}</p> : null}
    </div>
  );
}
