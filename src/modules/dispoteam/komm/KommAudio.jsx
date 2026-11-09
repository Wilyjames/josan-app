// 09.11.2026 · APRÈS-A — le micro du composer KOMM (enregistrer) et le lecteur d'une bulle (écouter).
// Mêmes composants que l'ancien Dispo-Team (audio/AudioAufnahme, audio/AudioBlase : prise, réécoute, envoi, lecture
// depuis le Storage par getFile). Pendant la prise, la barre couvre la ligne de saisie (kommAudio.css), comme l'ancien
// panneau cachait la saisie (nimmtAuf).
import { useState } from "react";
import AudioAufnahme from "../audio/AudioAufnahme.jsx";
import AudioBlase from "../audio/AudioBlase.jsx";
import { tt } from "../../../i18n.js";
import "./kommAudio.css";

export function KommAudioAufnahme({ onAufnahme }) {
  const [phase, setPhase] = useState("bereit");
  return (
    <span data-km-audio={phase} data-anker="team.audio">
      <AudioAufnahme tt={tt} onAufnahme={onAufnahme} onPhase={setPhase} />
    </span>
  );
}

export function KommAudioBlase({ audio }) {
  return <div data-km-audio-blase="" data-anker="team.audio.blase"><AudioBlase audio={audio} tt={tt} /></div>;
}
