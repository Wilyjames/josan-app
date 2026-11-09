// ============================================================
//  06.11.2026 · DISPO-TEAM — LA BULLE D'UNE SPRACHNACHRICHT.
//  Lecture/pause, forme d'onde cliquable (et flèches du clavier) pour se
//  déplacer, position / durée, vitesse 1× → 1,5× → 2×. Une seule lecture à
//  la fois dans le fil (wiedergabe.js). Le binaire se lit par `getFile`,
//  exactement comme ChatAnhang (mêmes droits de fichier, rien de neuf).
//  « lädt » et « nicht verfügbar » (fichier absent, illisible, pas un
//  data:audio/, ou forme d'onde invalide) ne plantent pas.
//  09.11.2026 · KOMM-12 — « nicht verfügbar » EN PROD, PAS EN LOCAL : le CSP
//  (public/_headers) dit `media-src 'self' blob:` — une <audio src="data:…">
//  y est REFUSÉE (événement error → « fehlt »). Même remède que DateiVorschau
//  (lib/data-url.js) : les octets sont décodés sur place et joués par une
//  URL blob:, que le CSP permet. Aucune permission ouverte.
// ============================================================
import { useEffect, useState } from "react";
import { getFile } from "../../../lib/files.js";
import { abspielUrl, urlFreigeben } from "./abspielQuelle.js";
import AudioIcon from "./AudioIcon.jsx";
import { audioAriaText, dateiSpielbar, dauerText, wellenformGueltig } from "./vertrag.js";
import { umschalten, springen, naechsteGeschwindigkeit, geschwindigkeitText, geschwindigkeitSetzen, blaseVerbinden } from "./wiedergabe.js";
import { audioStilEinhaengen } from "./audioStil.js";

const id = (s) => s;
const LEER = Array.from({ length: 32 }, () => 0.3);


export function BlaseAnsicht({ zustand = "bereit", spielt = false, positionMs = 0, dauerMs = 0, wellenform, tempo = 1, tt = id,
  onUmschalten, onSpringen, onTempo }) {
  const w = Array.isArray(wellenform) && wellenform.length && wellenformGueltig(wellenform) ? wellenform : LEER;
  const anteil = dauerMs > 0 ? Math.min(1, positionMs / dauerMs) : 0;
  const bereit = zustand === "bereit";
  const klick = (e) => {
    if (!bereit || !onSpringen) return;
    const r = e.currentTarget.getBoundingClientRect();
    onSpringen(r.width > 0 ? (e.clientX - r.left) / r.width : 0);
  };
  const taste = (e) => {
    if (!bereit || !onSpringen || dauerMs <= 0) return;
    const schritt = 5000 / dauerMs;
    if (e.key === "ArrowRight") { e.preventDefault(); onSpringen(anteil + schritt); }
    if (e.key === "ArrowLeft") { e.preventDefault(); onSpringen(anteil - schritt); }
  };
  return (
    <div className="dta-blase" data-zustand={zustand} role="group" aria-label={tt(audioAriaText(dauerMs))}>
      <button type="button" className="dta-knopf dta-haupt" disabled={!bereit} onClick={onUmschalten} aria-pressed={bereit ? spielt : undefined}
        aria-label={!bereit ? tt(zustand === "laedt" ? "Sprachnachricht lädt" : "Sprachnachricht nicht verfügbar") : tt(spielt ? "Pause" : "Abspielen")}>
        <AudioIcon name={zustand === "fehlt" ? "warn" : spielt ? "pause" : "play"} />
      </button>
      <div className="dta-welle" role="slider" tabIndex={bereit ? 0 : -1} aria-label={tt("Position")}
        aria-valuemin={0} aria-valuemax={Math.round(dauerMs / 1000)} aria-valuenow={Math.round(positionMs / 1000)}
        aria-valuetext={dauerText(positionMs) + " / " + dauerText(dauerMs)} aria-disabled={!bereit}
        onClick={klick} onKeyDown={taste}>
        {w.map((v, i) => <i key={i} className={(i + 0.5) / w.length <= anteil ? "dta-gespielt" : undefined} style={{ height: Math.round(3 + v * 25) + "px" }} />)}
      </div>
      <div className="dta-meta">
        {zustand === "fehlt"
          ? <span className="dta-dauer">{tt("nicht verfügbar")}</span>
          : zustand === "laedt"
            ? <span className="dta-dauer">{tt("lädt …")}</span>
            : <span className="dta-dauer">{spielt || positionMs > 0 ? dauerText(positionMs) + " / " : ""}{dauerText(dauerMs)}</span>}
        <button type="button" className="dta-tempo" disabled={!bereit} onClick={onTempo} aria-label={tt("Geschwindigkeit") + " " + geschwindigkeitText(tempo)}>{geschwindigkeitText(tempo)}</button>
      </div>
    </div>
  );
}

export default function AudioBlase({ audio, tt = id, ladeDatei = getFile }) {
  const dateiId = audio && audio.dateiId;
  const welleOk = !audio || audio.wellenform == null || wellenformGueltig(audio.wellenform);
  // Le fichier lu, rangé sous SA dateiId : l'état « lädt » se déduit (aucun setState synchrone dans un effet).
  const [geladen, setGeladen] = useState({ key: null, datei: undefined });
  const [spielt, setSpielt] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [tempo, setTempo] = useState(1);
  const [el, setEl] = useState(null);   // ref par état : l'effet suit le changement d'élément
  const dauerMs = Number(audio && audio.dauerMs) || 0;
  const datei = !dateiId || !welleOk ? null : geladen.key === dateiId ? geladen.datei : undefined;

  useEffect(() => { audioStilEinhaengen(); }, []);
  useEffect(() => { let aktiv = true, url = "";
    if (!dateiId || !welleOk) return undefined;
    Promise.resolve().then(() => ladeDatei(dateiId)).then((f) => {
      if (!aktiv) return;
      url = dateiSpielbar(f) ? abspielUrl(f.data) : "";
      setGeladen({ key: dateiId, datei: url ? { ...f, url } : null });
    }).catch(() => { if (aktiv) setGeladen({ key: dateiId, datei: null }); });
    return () => { aktiv = false; urlFreigeben(url); };
  }, [dateiId, welleOk, ladeDatei]);
  useEffect(() => blaseVerbinden(el, { onSpielt: setSpielt, onPosition: setPositionMs, onFehler: () => setGeladen({ key: dateiId, datei: null }) }), [el, dateiId]);
  useEffect(() => { geschwindigkeitSetzen(el, tempo); }, [tempo, el]);

  const zustand = datei === undefined ? "laedt" : datei === null ? "fehlt" : "bereit";
  return (
    <>
      <BlaseAnsicht zustand={zustand} spielt={spielt} positionMs={positionMs} dauerMs={dauerMs} wellenform={audio && audio.wellenform}
        tempo={tempo} tt={tt}
        onUmschalten={() => el && umschalten(el)}
        onSpringen={(a) => { if (el) setPositionMs(Math.round(springen(el, a, dauerMs) * 1000)); }}
        onTempo={() => setTempo(naechsteGeschwindigkeit(tempo))} />
      {datei && datei.url ? <audio ref={setEl} src={datei.url} preload="metadata" hidden /> : null}
    </>
  );
}
