// 06.11.2026 · Banc NAVIGATEUR des Sprachnachrichten (lancé par ../audio-browser-bank.mjs).
// Monte les VRAIS composants (effets React compris) : AudioBlase doit s'inscrire à la lecture
// unique (M3c), le lecteur de réécoute d'AudioAufnahme aussi (M3d). Données fictives.
import { createRoot } from "react-dom/client";
import AudioBlase from "../../AudioBlase.jsx";
import AudioAufnahme from "../../AudioAufnahme.jsx";

function stilleWav(sek = 2, rate = 8000) {
  const n = sek * rate, b = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  s(0, "RIFF"); b.setUint32(4, 36 + n * 2, true); s(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, rate, true); b.setUint32(28, rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, "data"); b.setUint32(40, n * 2, true);
  return new Uint8Array(b.buffer);
}
const WAV = stilleWav();
const WAV_URL = "data:audio/wav;base64," + btoa(String.fromCharCode(...WAV));
const ladeDatei = async () => ({ name: "x.wav", type: "audio/wav", data: WAV_URL });
const A = { dateiId: "sn-bank", mime: "audio/webm", dauerMs: 2000, wellenform: [0.2, 0.8, 0.5] };

class FakeMR {
  static isTypeSupported() { return true; }
  constructor() { this.state = "inactive"; }
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; this.ondataavailable({ data: new Blob([WAV], { type: "audio/wav" }) }); this.onstop(); }
}
// Arrêt ASYNCHRONE comme un vrai navigateur (onstop 400 ms plus tard) : pour les chemins Senden.
class LangsamMR extends FakeMR { stop() { this.state = "inactive"; setTimeout(() => { this.ondataavailable({ data: new Blob([WAV], { type: "audio/wav" }) }); this.onstop(); }, 400); } }
const spur = { stop() {} };
window.__envois = [];
// un envoi LENT (dépôt + réseau) : un second clic pendant l'envoi ne doit rien envoyer de plus
const langsamSenden = async (e) => { window.__envois.push(e.dauerMs); await new Promise((r) => setTimeout(r, 800)); };
const umgebung = { navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [spur] }) } }, MediaRecorder: FakeMR, AudioContext: null, document: null };

const umgebung2 = { ...umgebung, MediaRecorder: LangsamMR };

createRoot(document.getElementById("root")).render(
  <div>
    <div id="b1"><AudioBlase audio={A} ladeDatei={ladeDatei} /></div>
    <div id="b2"><AudioBlase audio={A} ladeDatei={ladeDatei} /></div>
    <div id="auf"><AudioAufnahme umgebung={umgebung} onAufnahme={async () => {}} /></div>
    <div id="auf2"><AudioAufnahme umgebung={umgebung2} onAufnahme={langsamSenden} /></div>
  </div>
);
window.__bankBereit = true;
