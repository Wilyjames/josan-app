// 09.11.2026 · APRÈS-A — le micro du composer KOMM (enregistrer) et le lecteur d'une bulle (écouter).
// Mêmes composants que l'ancien Dispo-Team (audio/AudioAufnahme, audio/AudioBlase : prise, réécoute, envoi, lecture
// depuis le Storage par getFile). Pendant la prise, la barre couvre la ligne de saisie (kommAudio.css), comme l'ancien
// panneau cachait la saisie (nimmtAuf).
import { createContext, useContext, useEffect, useState } from "react";
import AudioAufnahme from "../audio/AudioAufnahme.jsx";
import { BlaseAnsicht } from "../audio/AudioBlase.jsx";
import { dateiFuerAnsicht } from "../../../lib/dateiGemerkt.js";   // 18.11 lenteur : pièce AFFICHÉE au montage (perf:datei_ansicht_merken, AUS = getFile tel quel)
import { dateiSpielbar, wellenformGueltig } from "../audio/vertrag.js";
import { umschalten, springen, naechsteGeschwindigkeit, geschwindigkeitSetzen, blaseVerbinden } from "../audio/wiedergabe.js";
import { audioStilEinhaengen } from "../audio/audioStil.js";
import { abspielUrl, urlFreigeben } from "./abspielQuelle.js";
import { tt } from "../../../i18n.js";
import { dataUrlZuBlob } from "../../../lib/data-url.js"; import { alsTextAn } from "../../chat/sprache/alsText1226.js"; import SpracheText from "../../maTeamB1/SpracheText.jsx"; import { chatFensterDa } from "../../wilyChat1225/post.js";
import "./kommAudio.css";

/** 26.12 (ZWILLING-SMART-4, chat:sprache_als_text_1226, AUS) : was mit dem mitgeschriebenen Text einer empfangenen Nachricht geschehen kann (« Wily damit beauftragen ») ; null : nur lesen. */
export const TonZuWily = createContext(null);

export function KommAudioAufnahme({ onAufnahme }) {
  const [phase, setPhase] = useState("bereit");
  return (
    <span data-kaudio={phase} data-anker="team.audio">
      <AudioAufnahme tt={tt} onAufnahme={onAufnahme} onPhase={setPhase} />
    </span>
  );
}

// 09.11.2026 · KOMM-12 — « nicht verfügbar » EN PROD (train 2, téléphone), lisible en local. CAUSE : le CSP de
// production (public/_headers) dit `media-src 'self' blob:` ; audio/AudioBlase pose <audio src="data:audio/…"> → refusée
// → error → « fehlt ». Vite n'envoie aucun CSP. Remède, ICI (dispoteam/audio reste intact, garde ma-chat-sprache-ui ⑥) :
// la même bulle (BlaseAnsicht, wiedergabe.js), mais les octets sont décodés sur place et joués par une URL blob:
// (abspielQuelle.js, comme DateiVorschau). Le CSP n'est pas élargi. Banc : komm-12-audio-csp.
export function KommAudioBlase({ audio, ladeDatei = dateiFuerAnsicht }) {
  const dateiId = audio && audio.dateiId;
  const welleOk = !audio || audio.wellenform == null || wellenformGueltig(audio.wellenform);
  const [geladen, setGeladen] = useState({ key: null, datei: undefined });
  const [spielt, setSpielt] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [tempo, setTempo] = useState(1);
  const [el, setEl] = useState(null), zuWily = useContext(TonZuWily);
  const dauerMs = Number(audio && audio.dauerMs) || 0;
  const datei = !dateiId || !welleOk ? null : geladen.key === dateiId ? geladen.datei : undefined;

  useEffect(() => { audioStilEinhaengen(); }, []);
  useEffect(() => { let aktiv = true, url = "";
    if (!dateiId || !welleOk) return undefined;
    Promise.resolve().then(() => ladeDatei(dateiId)).then((f) => {
      if (!aktiv) return;
      url = dateiSpielbar(f) ? abspielUrl(f.data) : "";
      setGeladen({ key: dateiId, datei: url ? { url } : null });
    }).catch(() => { if (aktiv) setGeladen({ key: dateiId, datei: null }); });
    return () => { aktiv = false; urlFreigeben(url); };
  }, [dateiId, welleOk, ladeDatei]);
  useEffect(() => blaseVerbinden(el, { onSpielt: setSpielt, onPosition: setPositionMs, onFehler: () => setGeladen({ key: dateiId, datei: null }) }), [el, dateiId]);
  useEffect(() => { geschwindigkeitSetzen(el, tempo); }, [tempo, el]);

  const zustand = datei === undefined ? "laedt" : datei === null ? "fehlt" : "bereit";
  return (
    <div data-kaudio-blase="" data-anker="team.audio.blase">
      <BlaseAnsicht zustand={zustand} spielt={spielt} positionMs={positionMs} dauerMs={dauerMs} wellenform={audio && audio.wellenform}
        tempo={tempo} tt={tt}
        onUmschalten={() => el && umschalten(el)}
        onSpringen={(a) => { if (el) setPositionMs(Math.round(springen(el, a, dauerMs) * 1000)); }}
        onTempo={() => setTempo(naechsteGeschwindigkeit(tempo))} />
      {datei && datei.url ? <audio ref={setEl} src={datei.url} preload="metadata" hidden /> : null}
      {zustand === "bereit" && alsTextAn() ? <SpracheText id={dateiId} tt={tt} repo={{ ton: async (id) => { const b = dataUrlZuBlob((await ladeDatei(id)).data); if (!b) throw new Error("Ton nicht lesbar"); return b; } }} onWily={zuWily && chatFensterDa() ? zuWily : null} buero /> : null}
    </div>
  );
}
