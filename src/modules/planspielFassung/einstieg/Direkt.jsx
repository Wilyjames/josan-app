// ============================================================
//  PLANSPIEL-FASSUNG · UNE SEULE ENTRÉE (ordre COORD2, 23.12.2026) — clé planspiel:fassung_1223, Leitung, et le cadre de
//  l'hôte présent : l'onglet « Planspiel » ouvre directement la nouvelle version en plein cadre ; la ville d'hier reste
//  derrière le petit bouton « Bisherige Ansicht ». PlanspielTor.jsx n'est pas touché : le clic sur son onglet est pris au
//  passage (écouteur sur la porte, avant que la page ne le reçoive). Fermer rend « Mein Zwilling », où l'on était.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { useTelefon, MARKE } from "./telefon.js";
import { stadtZielDa } from "../../planspiel1215/host/plan1222/profile/planZiel.js";
import { imLeerlauf } from "../../../lib/imLeerlauf.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { zwillingModulAn, STADT, UEBERBLICK, teilHoeren, teilLesen, teilSetzen } from "../../../lib/zwillingModul1224.js";

export const REITER = '[data-geste="planspiel-reiter-planspiel"]';

/** Prend le clic sur l'onglet « Planspiel » de la porte `tor` ; `frei.current` vrai : le clic passe (l'ancienne ville). */
export function reiterNehmen(tor, frei, oeffnen) {
  const klick = (e) => {
    if (!e.target.closest || !e.target.closest(REITER) || frei.current) return;
    e.preventDefault(); e.stopPropagation(); oeffnen();
  };
  tor.addEventListener("click", klick, true);
  return () => tor.removeEventListener("click", klick, true);
}

function Offen({ Host, profil, onZu }) {
  const schliessen = useTelefon(onZu);
  // « Mein Überblick » sur la ligne du Ressort : la ville se ferme par le même chemin que son bouton de retour (l'entrée d'historique part avec elle)
  useEffect(() => teilHoeren(() => { if (teilLesen() === UEBERBLICK) schliessen(); }), [schliessen]);
  return <Host profil={profil} onZu={schliessen} />;
}

async function vorab(profil, Host, lebt) {
  const wer = window.storage.kontoId() || null; if (!wer) return;
  const lesen = schalterAn("planspiel:vorlesen_1223") ? import("../host/vorlesen.js") : null;   // K7 25.12 : zugleich mit dem Rest geholt, nicht erst nach der Antwort
  if (lesen) lesen.catch(() => {});
  const [{ vorabHolen, vorabGelesen }, { supabase }, { sitzungDa }] = await Promise.all([import("../host/vorab.js"), import("../../../supabase.js"), import("../host/buehne.js"), Host && Host.vorladen ? Host.vorladen() : null]);
  const da = sitzungDa(wer); if (!da) vorabHolen({ sb: supabase, wer, profil });   // cette session a déjà sa ville en mémoire : rien à demander
  if (da || !lesen) return;
  const gelesen = await vorabGelesen(); if (!lebt()) return;
  const { vorlesen } = await lesen; if (!lebt()) return; await vorlesen({ profil, gelesen });   // la lecture gardée a plus de cinq minutes : le moteur lit déjà
  if (lebt()) await (await import("../vorbereiten/stadtDateien.js")).dateienVorDemTippen(profil);   // K7 25.12 : les fichiers de la ville ensuite, jamais devant ses lectures
}
const REIHE = { marginBottom: "1rem" };
export default function Direkt({ profil, Host }) {
  const ref = useRef(null), frei = useRef(false);
  // « Frage an Josan » quitte l'écran ; au Retour, l'entrée d'historique du cadre (telefon.js) est là : la ville se rouvre
  const [offen, setOffen] = useState(() => { if (stadtZielDa() || (zwillingModulAn() && teilLesen() === STADT)) return true; try { return !!window.history.state[MARKE]; } catch { return false; } });   // stadtZielDa : « Im Leitwerk zeigen » d'un écran (host/zielMerken.js)
  // nav:zwilling_modul_1224 : la ligne du Ressort ouvre et ferme la ville ; ouverte autrement (retour, « Im Digitalen Zwilling zeigen »), elle le dit à la ligne
  useEffect(() => { if (zwillingModulAn()) teilSetzen(offen || frei.current ? STADT : UEBERBLICK); }, [offen]);
  useEffect(() => (zwillingModulAn() ? teilHoeren(() => { if (teilLesen() === UEBERBLICK) frei.current = false; else if (!frei.current) setOffen(true); }) : undefined), []);
  useEffect(() => {
    const tor = ref.current && ref.current.closest(".ps1215-tor");
    return tor ? reiterNehmen(tor, frei, () => setOffen(true)) : undefined;
  }, []);
  // l'app est au repos : la dernière lecture de ce compte et le cadre arrivent avant le clic (host/vorab.js) ; un échec ne coûte rien, l'ouverture les redemande
  useEffect(() => { let lebt = true; imLeerlauf(() => { if (lebt) vorab(profil, Host, () => lebt).catch(() => {}); }); return () => { lebt = false; }; }, [profil, Host]);
  const bisher = () => {
    const tor = ref.current.closest(".ps1215-tor"), reiter = tor && tor.querySelector(REITER);
    if (!reiter) return;
    frei.current = true;
    reiter.click();
  };
  return (
    <div ref={ref} style={REIHE} data-anker="planspiel-1215.fassung">
      <button type="button" className="btn-ghost" data-geste="planspiel-fassung-bisher" onClick={bisher}>{tt("Bisherige Ansicht")}</button>
      {offen ? <Offen Host={Host} profil={profil} onZu={() => setOffen(false)} /> : null}
    </div>
  );
}
