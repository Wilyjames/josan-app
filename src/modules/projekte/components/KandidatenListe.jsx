// ============================================================
//  P1-PROJEKTE (23.12.2026) — la liste des candidats Nachtrag, rangée (../kandidatenGruppen.js dit pourquoi), et la petite
//  liste « alle zeigen » (les propositions du plan s'arrêtaient à huit sans le dire).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { euro, stunden } from "../../../lib/format.js";
import { berlinDatum } from "../../../lib/dates.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { kandidatenGruppen, SEITE } from "../kandidatenGruppen.js";
import { zahlWort as zw } from "../feldWert.js";

function Gruppe({ g, karte, alsEinen }) {
  const [offen, setOffen] = useState(false); const [zeige, setZeige] = useState(SEITE); const [laeuft, setLaeuft] = useState(false);
  const zeit = g.von ? (g.von === g.bis ? berlinDatum(g.von) : `${berlinDatum(g.von)} – ${berlinDatum(g.bis)}`) : "";
  return (
    <div className="kf-item orange" data-testid="pj-kandidaten-gruppe" data-gruppe={g.schluessel}>
      <div className="kf-item-h">
        <span className="kf-chip orange">{tt(g.typLabel)}</span>
        <b className="kf-item-t">{g.baustelle}</b>
        <span className="pj-zahl tnum"><b>{g.betrag > 0 ? euro(g.betrag) : stunden(g.stunden)}</b>
          <span className="fns">{zw(g.anzahl, "Schicht", "Schichten")}{g.betrag > 0 ? ` · ${stunden(g.stunden)}` : ""}</span></span>
      </div>
      <div className="kf-item-z">
        {zeit && <span className="fns tnum">{zeit}</span>}
        <button type="button" className="btn-ghost sm no-print" aria-expanded={offen} onClick={() => setOffen((x) => !x)}>
          <span className="pj-rg-chev" aria-hidden="true" />{offen ? tt("Einzelne Schichten schließen") : tt("Einzelne Schichten zeigen")}</button>
        {alsEinen && <button type="button" className="btn-ghost sm no-print" data-anker="projekte.nachtrag-gruppe" disabled={laeuft}
          onClick={async () => { setLaeuft(true); try { await alsEinen(g); } finally { setLaeuft(false); } }}>
          <LinienIcon name="waage" size={16} />{`${g.anzahl} ${tt("Schichten als einen Nachtrag erfassen")}`}</button>}
      </div>
      {offen && <div className="kf-liste pj-abstand">{g.liste.slice(0, zeige).map(karte)}
        {g.liste.length > zeige && <button type="button" className="btn-ghost sm no-print" onClick={() => setZeige((n) => n + SEITE)}>
          <LinienIcon name="plus" size={16} />{`${Math.min(SEITE, g.liste.length - zeige)} ${tt("weitere zeigen")} (${zeige} ${tt("von")} ${g.liste.length})`}</button>}
      </div>}
    </div>
  );
}

/** `karte(k)` : la carte d'UN candidat, celle de l'écran, inchangée. `alsEinen(g)` (G 16, sous sa clé) : le groupe en un seul Nachtrag. */
export default function KandidatenListe({ kandidaten = [], karte, alsEinen = null }) {
  return <div className="kf-liste">{kandidatenGruppen(kandidaten).map((z) => (z.art === "gruppe" ? <Gruppe key={z.schluessel} g={z} karte={karte} alsEinen={alsEinen} /> : karte(z.k)))}</div>;
}

/** Les `erste` premiers, puis un bouton qui dit combien il en reste. */
export function AlleZeigen({ liste = [], erste = 8, children }) {
  const [alle, setAlle] = useState(false);
  return <>{(alle ? liste : liste.slice(0, erste)).map(children)}
    {liste.length > erste && <button type="button" className="btn-ghost sm" data-testid="pj-alle-zeigen" aria-expanded={alle} onClick={() => setAlle((x) => !x)}>
      {alle ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (${liste.length})`}</button>}</>;
}
