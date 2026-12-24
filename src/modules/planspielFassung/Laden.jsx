// ============================================================
//  23.12.2026 · PLANSPIEL-FASSUNG — l'écran de passage « /planspiel-fassung-laden » (route de src/router.jsx).
//  Il ne reste à l'écran que le temps d'une lecture : la décision vit dans ./laden.js, ce fichier ne fait que l'exécuter
//  (retour à « / » sans session, remise du paquet à la page statique, ou un mot clair quand rien n'est lisible).
//  La coque Dispo n'est pas montée ici : styles en ligne, jetons de la maison, aucune dépendance nouvelle.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { supabase } from "../../supabase.js";
import { C } from "../../styles/tokens.js";
import { codeAus, fassungLesen, fassungAusfuehren } from "./laden.js";

const FLAECHE = { minHeight: "100vh", display: "grid", placeItems: "center", background: C.paper, color: C.ink, padding: "1.5rem", boxSizing: "border-box" };
const KARTE = { maxWidth: "30rem", background: C.card, border: `1px solid ${C.line}`, borderRadius: "1rem", padding: "1.5rem", textAlign: "center" };
const SATZ = { margin: 0, fontSize: "var(--fs-xl,1.125rem)", lineHeight: 1.45 };
const REIHE = { display: "flex", flexWrap: "wrap", gap: ".75rem", justifyContent: "center", marginTop: "1.25rem" };
const KNOPF = { minHeight: "2.75rem", padding: "0 1.125rem", borderRadius: ".75rem", border: `1px solid ${C.line}`, background: C.card, color: C.ink, font: "inherit", fontWeight: 600, cursor: "pointer" };
const KNOPF_HAUPT = { ...KNOPF, background: C.shell, borderColor: C.shell, color: C.card };

/** Ce que l'écran dit, état par état (pur : le banc le rend sans navigateur). */
export function FassungMeldung({ stand, zurueck, nochmal }) {
  return (
    <main style={FLAECHE} data-anker="planspiel-fassung.laden" data-stand={stand}>
      <div style={KARTE} role="status" aria-live="polite">
        {stand === "laedt" ? <p style={SATZ}>{tt("Der Digitale Zwilling wird geladen …")}</p> : null}
        {stand === "leer" ? <p style={SATZ}>{tt("Für dein Profil ist diese Ansicht nicht freigegeben, oder die Daten dieser Fassung sind noch nicht hinterlegt.")}</p> : null}
        {stand === "fehler" ? <p style={SATZ}>{tt("Die Daten des Digitalen Zwillings konnten gerade nicht gelesen werden. Prüfe die Verbindung und versuche es noch einmal.")}</p> : null}
        {stand === "voll" ? <p style={SATZ}>{tt("Der Browser lässt die Daten dieser Ansicht nicht ablegen: Sein Speicher für diesen Reiter ist voll oder gesperrt.")}</p> : null}
        {stand === "laedt" ? null : (
          <div style={REIHE}>
            {stand === "fehler" ? <button type="button" style={KNOPF_HAUPT} data-geste="planspiel-fassung-nochmal" onClick={nochmal}>{tt("Noch einmal versuchen")}</button> : null}
            <button type="button" style={stand === "fehler" ? KNOPF : KNOPF_HAUPT} data-geste="planspiel-fassung-zurueck" onClick={zurueck}>{tt("Zurück zur App")}</button>
          </div>
        )}
      </div>
    </main>
  );
}

export default function PlanspielFassungLaden({ client = supabase, fenster = typeof window !== "undefined" ? window : null }) {
  const [stand, setStand] = useState("laedt");
  useEffect(() => {
    if (!fenster) return undefined;
    let lebt = true;
    fassungLesen({ code: codeAus(fenster.location.search), supabase: client }).then((r) => {
      if (!lebt) return;
      const zeigen = fassungAusfuehren(r, { speicher: fenster.sessionStorage, ort: fenster.location });
      if (zeigen) setStand(zeigen);
    }, () => { if (lebt) setStand("fehler"); });
    return () => { lebt = false; };
  }, [client, fenster]);
  const zurueck = () => { if (fenster) fenster.location.assign("/"); };
  const nochmal = () => { if (fenster) fenster.location.reload(); };
  return <FassungMeldung stand={stand} zurueck={zurueck} nochmal={nochmal} />;
}
