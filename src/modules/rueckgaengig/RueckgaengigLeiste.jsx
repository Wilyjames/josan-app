// ============================================================
//  T29 · 12.11.2026 — LE BANDEAU QUI PORTE « RÜCKGÄNGIG ».
//
//  Pourquoi un bandeau et pas la pile `toasts` d'App.jsx : cette pile vit
//  2,6 s / 7 s / 9 s (TOAST_MS, App.jsx:3709) et ne connaît que du texte ; il
//  n'y a PAS de 8 s et pas de place pour un bouton. Le précédent de la maison
//  est le bandeau de la duplication (App.jsx:12011-12013, classe
//  `.wm-dup-zurueck`, styles.js:14912) : même classe, même `role="status"`,
//  même bouton `.btn-ghost`. Aucune règle CSS neuve, aucun fichier unique
//  touché (PROTOCOLE §5, par analogie avec `wm-dup-zurueck`).
//
//  Il ne se monte QUE derrière `read_from["ui:toast_rueckgaengig"]` : sans
//  offre (`angebot` nul), il ne rend rien — l'app d'aujourd'hui à l'identique.
// ============================================================
import { useState, useEffect, useCallback } from "react";
import { tt } from "../../i18n.js";
import { RUECKGAENGIG_LABEL, angebotAnnehmen } from "./angebot.js";

/** Porte l'offre courante et la retire d'elle-même à l'échéance (8 s).
 *  Une offre neuve remplace l'ancienne : jamais deux « Rückgängig » à l'écran. */
// eslint-disable-next-line react-refresh/only-export-components
export function useRueckgaengig() {
  const [angebot, setAngebot] = useState(null);
  useEffect(() => {
    if (!angebot) return undefined;
    const t = setTimeout(() => setAngebot((a) => (a && a.id === angebot.id ? null : a)), Math.max(0, angebot.bis - Date.now()));
    return () => clearTimeout(t);
  }, [angebot]);
  const anbieten = useCallback((a) => { if (a) setAngebot(a); }, []);
  /** Le clic : on relit l'état, on compare, on défait par la même porte, on le dit. */
  const annehmen = useCallback(async ({ standJetzt, sagen } = {}) => {
    const a = angebot;
    setAngebot(null);
    const r = await angebotAnnehmen({ angebot: a, standJetzt });
    if (sagen && r.status === "zurueck") sagen(tt("Zurückgenommen ✓"), "ok");
    else if (sagen && r.text) sagen(tt(r.text), "warn");
    return r;
  }, [angebot]);
  return { angebot, anbieten, annehmen };
}

export default function RueckgaengigLeiste({ angebot = null, onZurueck = null, anker = "rueckgaengig" }) {
  if (!angebot || typeof onZurueck !== "function") return null;
  return (
    <div className="wm-dup-zurueck no-print" role="status" data-anker={anker} data-testid="rueckgaengig">
      <span>{angebot.text}</span>
      <button type="button" className="btn-ghost" data-anker={anker + ".knopf"} onClick={onZurueck}>{tt(RUECKGAENGIG_LABEL)}</button>
    </div>
  );
}
