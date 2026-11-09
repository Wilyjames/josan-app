// ============================================================
//  09.11.2026 · APRÈS-A (repris de KOMM-11, BLOQUANT) — SPRACHNACHRICHT DANS KOMM TEAM : LE CHEMIN DE L'ANCIEN ÉCRAN.
//  Ancien : DispoTeamPanel.jsx:414 (fil 1:1) et DispoGruppe.jsx:79 (Ganzes Team) :
//    audioSpeichern(blob) → Storage (prepFile/saveFile) → audioNachricht(meta) → le MÊME dépôt de messages
//    (dispoNachrichtenRepository.senden / dispoGruppeRepository.senden) avec art « audio » et le texte de repli.
//  KommTeam n'avait que le micro désactivé (#go disabled sans texte). Ici le même chemin, sans rien de neuf côté serveur.
//  « Alle Mitarbeiter » et les groupes Team (gruppenServer) n'avaient pas de Sprachnachricht : pas de micro là (null).
//  Pur : les dépôts et le stockage sont injectés (banc : komm-audio-anhang.test.jsx).
// ============================================================
import { audioSpeichern } from "../audio/audioSpeichern.js";
import { audioNachricht } from "../audio/vertrag.js";

/** → async (aufnahme) => …, ou null quand le fil n'accepte pas de Sprachnachricht. Une erreur remonte : AudioAufnahme l'affiche. */
export function kommAudioSender({ ziel, ich, kollege = null, meinIch = null, neueId, repo, speichern = audioSpeichern, nach = async () => {} }) {
  if (ziel !== "team" && ziel !== "dm") return null;
  if (ziel === "dm" && !(kollege && kollege.email)) return null;
  return async (aufnahme) => {
    const meta = await speichern(aufnahme.blob, aufnahme);
    const a = audioNachricht(meta);
    if (ziel === "team") {
      await repo.gruppe.senden(meinIch, neueId(), { text: a.text, art: a.art, audio: a.audio, zitat: null });
      await nach(null);
      return;
    }
    const r = await repo.dm.senden({
      id: neueId(), von: { email: ich.email, kontoId: ich.kontoId }, vonName: ich.name,
      an: [{ email: kollege.email, id: kollege.id }], text: a.text, art: a.art, audio: a.audio, dringend: false, zitat: null,
    });
    await nach(r);
  };
}
