// Z1-HF4 (13.12.2026) : R2 « Störung melden », déplacé de ReglerReste.jsx À L'IDENTIQUE (même rendu) pour que BandReste.jsx ne tire plus
// ReglerReste.jsx (et, par lui, reglerPremium/index.jsx) : le cycle d'import qui cassait le paquet d'un seul tenant est rompu.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { STOERUNGEN, stoerungMelden } from "./reglerReste.js";
import { ZRR_CSS as CSS } from "./reglerResteStil.js";
import { autopilotVerwAn } from "../../verwaltung/autopilot/schalter.js";   // Z1 AUTO-VERW (14.12) : Sicherheitsrisiko → GF, AUS : rien

/** R2 : signaler une perturbation sur l'objet d'un fait (Schicht → Sperrpause ; véhicule → Panne). Deux temps. */
export function StoerungMelden({ e, schutz = null, melden = stoerungMelden }) {
  const [art, setArt] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [antwort, setAntwort] = useState(null);
  if (!e || schutz === "lohn") return null;
  const ziele = [e.sid ? ["sperrpause", e.sid] : null, e.fahrzeug ? ["panne", e.fahrzeug] : null,
    e.sid && autopilotVerwAn() ? ["sicherheitsrisiko", e.sid] : null].filter(Boolean);
  if (!ziele.length) return null;
  const ref = art ? ziele.find((z) => z[0] === art)[1] : null;
  const los = async () => {
    setLaeuft(true);
    try {
      const r = await melden(art, ref);
      setAntwort(r && !r.fehler ? { ok: true, text: tt("Gemeldet — die zuständigen Profile sehen es jetzt in ihrer Liste.") }
        : { ok: false, text: tt(r && r.code === "55000" ? "Melden ist gerade ausgeschaltet." : r && r.code === "42501" ? "Dafür fehlt das Recht." : "Nicht gemeldet — bitte erneut versuchen.") });
      if (r && !r.fehler) setArt(null);
    } finally { setLaeuft(false); }
  };
  return (
    <div className="zrr-st" data-geste="stoerung">
      <style>{CSS}</style>
      {ziele.map(([a]) => (
        <button key={a} type="button" className="zrr-k" aria-pressed={art === a} data-stoerung={a} onClick={() => { setArt(art === a ? null : a); setAntwort(null); }}>
          {tt("Störung")}: {tt(STOERUNGEN[a].titel)}
        </button>
      ))}
      {art ? (
        <div className="zrr-frage" role="group" aria-label={tt("Störung melden")}>
          <span>{tt(STOERUNGEN[art].titel)} — {tt("jetzt melden?")}</span>
          <button type="button" className="zrr-k" data-haupt="" disabled={laeuft} onClick={los}>{tt("Ja, melden")}</button>
          <button type="button" className="zrr-k" disabled={laeuft} onClick={() => setArt(null)}>{tt("Abbrechen")}</button>
          <small>{tt(STOERUNGEN[art].hinweis)}</small>
        </div>
      ) : null}
      {antwort ? <p className="zrr-antwort" data-ton={antwort.ok ? "ok" : "fehler"} role={antwort.ok ? "status" : "alert"}>{antwort.text}</p> : null}
    </div>
  );
}
