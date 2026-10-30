// ============================================================
//  30.10.2026 · K3-REPARATUR (Audit 09-K5) — RÉPONDRE À UNE DEMANDE PEUT
//  DONNER LA VOITURE. Mesuré : « Beantworten » fermait la demande par un texte
//  seul ; la voiture s'attribuait ensuite dans un second menu (Zuordnung).
//  Ici, sur la carte de la demande : un véhicule au choix (celui que la
//  demande nomme, présélectionné), puis LA MÊME porte `zuordnen` que la
//  Zuordnung — permis, TÜV, seconde voiture et droit y sont jugés — et la
//  réponse au Mitarbeiter nomme la voiture. « Beantworten » seul reste là.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

export function anfrageZuordnenAntwort(fahrzeug) {
  const kz = fahrzeug ? `${fahrzeug.kennzeichen}${fahrzeug.name ? " · " + fahrzeug.name : ""}` : "";
  return `Dir wurde das Fahrzeug ${kz} zugeordnet.`;
}

/** Zuordnen, dann die Anfrage schließen. Scheitert das Zuordnen, bleibt die Anfrage offen. */
export async function anfrageZuordnen({ fp, anfrage, fahrzeug, akteur }) {
  await fp.zuordnen({ fahrzeugId: fahrzeug.id, mitarbeiterId: anfrage.maId, mitarbeiterName: anfrage.maName,
    akteur, erwartetMaId: fahrzeug.mitarbeiterId || null });
  await fp.fahrzeugAnfrageErledigen({ id: anfrage.id, antwort: anfrageZuordnenAntwort(fahrzeug) });
}

export function AnfrageZuordnen({ fp, anfrage, akteur, toast }) {
  const fahrzeuge = (fp.fahrzeuge || []).filter((f) => f.status !== "stillgelegt");
  const [fzId, setFzId] = useState(anfrage.fahrzeugId || "");
  if (!anfrage.maId || !fahrzeuge.length) return null;
  const los = async () => {
    const fz = fahrzeuge.find((f) => f.id === fzId);
    if (!fz) { toast && toast(tt("Fahrzeug wählen"), "err"); return; }
    try { await anfrageZuordnen({ fp, anfrage, fahrzeug: fz, akteur });
      toast && toast("✓ " + tt("Fahrzeug zugeordnet — der Mitarbeiter wurde benachrichtigt")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return (<span className="kf-lt-akt no-print" data-anker="fuhrpark-anfrage-zuordnen" data-id={anfrage.id}>
    <JosanWahl className="inp" aria-label={tt("Fahrzeug")} value={fzId} onChange={(e) => setFzId(e.target.value)}>
      <option value="">{tt("Fahrzeug wählen")}</option>
      {fahrzeuge.map((f) => <option key={f.id} value={f.id}>{f.kennzeichen}{f.name ? " · " + f.name : ""}</option>)}
    </JosanWahl>
    <button className="btn-ghost sm" disabled={!fzId} onClick={los}>🚗 {tt("Zuordnen & beantworten")}</button>
  </span>);
}
