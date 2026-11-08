// 03.11.2026 · Dispo-Team — der Avatar : Initialen, der Ton aus der E-Mail
// (fünf Jetons-Familien), der grüne Punkt, solange der Kollege da ist ;
// 06.11 : der graue (`grau`), wenn er nicht da ist (Gruppe « Team ») ;
// Teil 4.2 : der orange (`zustand` « abwesend »), wenn er da, aber nicht aktiv ist.
import { initialen } from "../logic.js";

const TOENE = 5;
function ton(email) {
  let h = 0;
  for (const c of String(email || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % TOENE;
}

export default function TeamAvatar({ email, name, online = false, grau = false, groesse = "m", titel, zustand = "aktiv" }) {
  return (
    <span className={"dt-av dt-av-" + groesse + (online ? " dt-av-an" : "")} data-ton={ton(email)} title={titel} aria-hidden={titel ? undefined : "true"}>
      <span className="dt-av-i">{initialen(name, email)}</span>
      {online ? <span className={"dt-punkt" + (zustand === "abwesend" ? " dt-punkt-weg" : "")} /> : grau && <span className="dt-punkt dt-punkt-grau" />}
    </span>
  );
}
