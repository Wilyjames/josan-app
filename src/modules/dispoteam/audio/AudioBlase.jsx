// ============================================================
//  06.11.2026 · DISPO-TEAM — LA BULLE D'UNE SPRACHNACHRICHT.
//  Lecture/pause, forme d'onde cliquable (et flèches du clavier) pour se
//  déplacer, position / durée, vitesse 1× → 1,5× → 2×. Une seule lecture à
//  la fois dans le fil (wiedergabe.js). Le binaire se lit par `getFile`,
//  exactement comme ChatAnhang (mêmes droits de fichier, rien de neuf).
//  « lädt » et « nicht verfügbar » (fichier absent ou illisible) ne
//  plantent pas.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { getFile } from "../../../lib/files.js";
import AudioIcon from "./AudioIcon.jsx";
import { audioAriaText, dauerText } from "./vertrag.js";
import { anmelden, umschalten, springen, naechsteGeschwindigkeit, geschwindigkeitText } from "./wiedergabe.js";
import { audioStilEinhaengen } from "./audioStil.js";

const id = (s) => s;
const LEER = Array.from({ length: 32 }, () => 0.3);

export function BlaseAnsicht({ zustand = "bereit", spielt = false, positionMs = 0, dauerMs = 0, wellenform, tempo = 1, tt = id,
  onUmschalten, onSpringen, onTempo }) {
  const w = Array.isArray(wellenform) && wellenform.length ? wellenform : LEER;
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
      <button type="button" className="dta-knopf dta-haupt" disabled={!bereit} onClick={onUmschalten}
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
  const [datei, setDatei] = useState(() => (dateiId ? undefined : null));
  const [spielt, setSpielt] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [tempo, setTempo] = useState(1);
  const el = useRef(null);
  const dauerMs = Number(audio && audio.dauerMs) || 0;

  useEffect(() => { audioStilEinhaengen(); }, []);
  useEffect(() => { let aktiv = true;
    if (!dateiId) { setDatei(null); return undefined; }
    setDatei(undefined);
    Promise.resolve().then(() => ladeDatei(dateiId)).then((f) => { if (aktiv) setDatei(f && f.data ? f : null); })
      .catch(() => { if (aktiv) setDatei(null); });
    return () => { aktiv = false; };
  }, [dateiId, ladeDatei]);
  useEffect(() => {
    const a = el.current; if (!a) return undefined;
    const ab = anmelden(a);
    const an = () => setSpielt(true), aus = () => setSpielt(false);
    const zeit = () => setPositionMs(Math.round(a.currentTime * 1000));
    const ende = () => { setSpielt(false); setPositionMs(0); };
    a.addEventListener("play", an); a.addEventListener("pause", aus); a.addEventListener("timeupdate", zeit);
    a.addEventListener("ended", ende); a.addEventListener("error", () => setDatei(null));
    return () => { ab(); try { a.pause(); } catch { /* rien */ } a.removeEventListener("play", an); a.removeEventListener("pause", aus); a.removeEventListener("timeupdate", zeit); a.removeEventListener("ended", ende); };
  }, [datei]);

  const zustand = datei === undefined ? "laedt" : datei === null ? "fehlt" : "bereit";
  return (
    <>
      <BlaseAnsicht zustand={zustand} spielt={spielt} positionMs={positionMs} dauerMs={dauerMs} wellenform={audio && audio.wellenform}
        tempo={tempo} tt={tt}
        onUmschalten={() => el.current && umschalten(el.current)}
        onSpringen={(a) => { if (el.current) setPositionMs(Math.round(springen(el.current, a, dauerMs) * 1000)); }}
        onTempo={() => { const v = naechsteGeschwindigkeit(tempo); setTempo(v); if (el.current) el.current.playbackRate = v; }} />
      {datei && datei.data ? <audio ref={el} src={datei.data} preload="metadata" hidden /> : null}
    </>
  );
}
