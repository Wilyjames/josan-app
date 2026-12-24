// 24.12.2026 — das neue Passwort eines Mitarbeiters ohne Akte : EINE Regel für die Profilseite (ProfilOhneAkte) und den Schirm nach
// der Anmeldung (StartOhneAkte). Mindestens 10 Zeichen, zweimal gleich, ein Doppelklick ist EIN Aufruf ; bei einem Fehler bleibt die Eingabe.
import { useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { passwortFehlerText } from "../../ma/profilHilfen.js";

/** @param {{ aendern: (pw:string)=>Promise<{error:any}>, melden: (text:string, art?:string)=>void, gesperrt?: boolean }} o */
export function usePasswortNeu({ aendern, melden, gesperrt = false }) {
  const [p1, setP1] = useState(""); const [p2, setP2] = useState("");
  const [busy, setBusy] = useState(false); const [bad, setBad] = useState(""); const laeuft = useRef(false);
  const speichern = async () => {
    if (gesperrt || laeuft.current) return;
    if (p1.length < 10) { setBad("1"); melden(tt("Passwort: mindestens 10 Zeichen"), "warn"); return; }
    if (p1 !== p2) { setBad("2"); melden(tt("Passwörter stimmen nicht überein"), "warn"); return; }
    laeuft.current = true; setBusy(true);
    let error;
    try { ({ error } = await aendern(p1)); } catch (e) { error = e || {}; } finally { laeuft.current = false; setBusy(false); }
    if (error) { melden(tt(passwortFehlerText(error)), "warn"); return; }
    setP1(""); setP2(""); setBad(""); melden(tt("Passwort geändert"));
  };
  const feld = (nr) => ({ value: nr === "1" ? p1 : p2, "aria-invalid": bad === nr ? "true" : undefined,
    onChange: (e) => { (nr === "1" ? setP1 : setP2)(e.target.value); setBad(""); } });
  return { feld, busy, speichern };
}
