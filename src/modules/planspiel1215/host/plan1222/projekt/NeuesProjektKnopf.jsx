// ============================================================
//  PLANSPIEL · NeuesProjektKnopf.jsx (C2-KONZEPT-RECHTE P3, 22.12.2026) — « Als neues Projekt vorbereiten » sous une variante de
//  « Neuer Auftrag » (§16.7). Clé planspiel:wenn_neues_projekt_1222 AUS, ou aucune équipe choisie : rien.
// ============================================================
import { useState } from "react";
import { neuesProjektAn, neuesProjektOeffnen, probeAusModell } from "./neuesProjekt1222.js";

const datum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

export default function NeuesProjektKnopf({ modell, name = "", an = neuesProjektAn, oeffnen = neuesProjektOeffnen }) {
  const [grund, setGrund] = useState(null);
  const probe = an() ? probeAusModell(modell) : null;
  if (!probe) return null;
  return (
    <div data-neues-projekt="">
      <div className="pkk-knoepfe"><button type="button" data-geste="neues-projekt" aria-label={name ? `Variante ${name} als neues Projekt vorbereiten` : undefined}
        onClick={() => setGrund(oeffnen(probe).grund)}>Als neues Projekt vorbereiten</button></div>
      <p>{`Öffnet das Formular „Neues Projekt“, ${probe.von ? `Beginn ${datum(probe.von)}` : "der Termin bleibt offen"}. Angelegt wird erst mit „Anlegen“. Das gewählte Team wird nicht übernommen.`}</p>
      {grund ? <p role="alert">{grund}</p> : null}
    </div>
  );
}
