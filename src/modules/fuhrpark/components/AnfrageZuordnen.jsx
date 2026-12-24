// ============================================================
//  30.10.2026 · K3-REPARATUR (Audit 09-K5) — RÉPONDRE À UNE DEMANDE PEUT
//  DONNER LA VOITURE. Mesuré : « Beantworten » fermait la demande par un texte
//  seul ; la voiture s'attribuait ensuite dans un second menu (Zuordnung).
//  Ici, sur la carte de la demande : un véhicule au choix (celui que la
//  demande nomme, présélectionné), puis LA MÊME porte `zuordnen` que la
//  Zuordnung — permis, TÜV, seconde voiture et droit y sont jugés — et la
//  réponse au Mitarbeiter nomme la voiture. « Beantworten » seul reste là.
// ============================================================
import { useState } from "react"; import { fzStand } from "../fzStand.jsx"; import { fz4Toast, fzI } from "../fzIkon.jsx";   // M12 lot 3 · F4 (clé fuhrpark:glocke_lot3_1205 ; AUS : les emoji d'hier) ; lot 4 (clé fuhrpark:emoji_lot4_1205 ; AUS : hier)
import { tt } from "../../../i18n.js";   // B10 (15.11.2026) : un bouton qui refuse dit pourquoi — banc src/__tests__/audit-knopf-ohne-grund.test.js ; mots deja a l ecran de ce fichier (l.21 le toast, l.29 l option vide)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { anfrageZuordnen } from "../anfrageZuordnen.js"; import { fz02An } from "../fz02Schalter.js";   // FZ-02 : AUS = rien

export default function AnfrageZuordnen({ fp = {}, anfrage = null, akteur = "", toast }) {
  const fahrzeuge = (fp.fahrzeuge || []).filter((f) => f.status !== "stillgelegt");
  const [fzId, setFzId] = useState((anfrage && anfrage.fahrzeugId) || "");
  if (!fz02An() || !anfrage || !anfrage.maId || !fahrzeuge.length) return null;
  const los = async () => {
    const fz = fahrzeuge.find((f) => f.id === fzId);
    if (!fz) { toast && toast(tt("Fahrzeug wählen"), "err"); return; }
    try { await anfrageZuordnen({ fp, anfrage, fahrzeug: fz, akteur });
      toast && toast(...fzStand(fz4Toast("✓", tt("Fahrzeug zugeordnet — der Mitarbeiter wurde benachrichtigt")))); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return (<span className="kf-lt-akt no-print" data-testid="fuhrpark-anfrage-zuordnen" data-id={anfrage.id}>
    <JosanWahl className="inp" aria-label={tt("Fahrzeug")} value={fzId} onChange={(e) => setFzId(e.target.value)}>
      <option value="">{tt("Fahrzeug wählen")}</option>
      {fahrzeuge.map((f) => <option key={f.id} value={f.id}>{f.kennzeichen}{f.name ? " · " + f.name : ""}</option>)}
    </JosanWahl>
    <button className="btn-ghost sm" disabled={!fzId} title={!fzId ? tt("Fahrzeug wählen") : ""} onClick={los}>{fzI("🚗")}{tt("Zuordnen & beantworten")}</button>
  </span>);
}
