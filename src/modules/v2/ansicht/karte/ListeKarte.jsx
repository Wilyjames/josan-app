// ============================================================
//  C2-LISTE-KARTE · ListeKarte.jsx (compte 2, lot F32 ; concept 10.2 « Liste oder Karte », maquette #lage) — la bascule
//  Liste ↔ Karte des Einsätze de la Lage V2 complète. Clé concept:v2_liste_karte_1219 (AUS : `useListeKarte` rend
//  { karte:false, knopf:null } → V2LageVoll.jsx identique à l'octet ; hôte : lignes existantes complétées, 0 ligne ajoutée).
//  AN : deux boutons aria-pressed « Liste | Karte » (clavier : Tab + Entrée/Espace) ; « Karte » = plan schématique, une
//  tuile par Baustelle (site seulement, aucune coordonnée lue, aucune ville ni adresse, aucun nom de Mitarbeiter), le
//  même choix d'Einsatz que la liste (le volet « Ausgewählte Entscheidung » suit). Rien n'est lu en plus, rien n'est écrit.
// ============================================================
import { useState } from "react";
import { tt } from "../../../../i18n.js";
import { VerdiktChip } from "../Teile.jsx";
import { listeKarteAn } from "./schalter.js";
import { ortKarte, ortZeile, KARTE_HINWEIS, DARSTELLUNGEN } from "./modell.js";
import { ortStattKennung } from "../ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { V2K_CSS } from "./stil.js";

const KARTE_IKON = <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5l4.5-1.5 5 1.5L17 3.5v11.5l-4.5 1.5-5-1.5L3 16.5z M7.5 3.5v11.5 M12.5 5v11.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>;

/** Les boutons de la bascule (purs). */
export function Umschalter({ wert, setze }) {
  return (
    <div className="v2l-seg" role="group" aria-label={tt("Darstellung")} data-v2k-umschalter="">
      {DARSTELLUNGEN.map((d) => <button key={d.key} type="button" aria-pressed={wert === d.key} data-geste="v2k-darstellung" data-darstellung={d.key} onClick={() => setze(d.key)}>{tt(d.text)}</button>)}
    </div>
  );
}

/** La carte schématique (pure). `liste` = einsatzListe de la Lage ; `gewaehlt` = l'Einsatz du volet ; `waehle(id)`. */
export function OrtKarte({ liste, gewaehlt = null, waehle = () => {} }) {
  const tuile = ortKarte(liste);
  return (
    <div className="v2e-stapel" data-v2k-karte="">
      <style>{V2K_CSS}</style>
      <p className="v2e-leise" role="note">{tt(KARTE_HINWEIS)}</p>
      {tuile.length ? <ul className="v2k-plan" aria-label={tt("Karte")}>{tuile.map((t) => (
        <li key={t.ort} className="v2k-ort" data-v2k-ort={t.ort} data-stufe={t.stufe}>
          <h4>{KARTE_IKON}{tt("Baustelle")} {t.ort}</h4>
          <p data-v2k-zeile="">{t.gesamt} {tt(t.gesamt === 1 ? "Einsatz" : "Einsätze")} · {tt(ortZeile(t))}</p>
          {t.eintraege.map((v) => (
            <button key={v.id} type="button" className="v2l-zeile" aria-pressed={!!gewaehlt && gewaehlt.id === v.id} data-geste="v2k-einsatz" data-verdikt={v.id} onClick={() => waehle(v.id)}>
              <VerdiktChip v={v} />
              <span><b>{ortStattKennung(v, v.kurz || v.id)}</b><small>{[v.tag, v.team && tt(v.team)].filter(Boolean).join(" · ")}</small></span>
            </button>
          ))}
        </li>))}</ul> : null}
    </div>
  );
}

const AUS = Object.freeze({ an: false, karte: false, knopf: null, ansicht: () => null });

/** Le crochet monté dans V2LageVoll.jsx (ligne existante complétée). AUS : un objet neutre, rien n'est rendu. */
export function useListeKarte() {
  const [wert, setWert] = useState("liste");
  if (!listeKarteAn()) return AUS;
  return {
    an: true,
    karte: wert === "karte",
    knopf: <Umschalter wert={wert} setze={setWert} />,
    ansicht: (liste, { gewaehlt = null, waehle = () => {} } = {}) => <OrtKarte liste={liste} gewaehlt={gewaehlt} waehle={waehle} />,
  };
}
