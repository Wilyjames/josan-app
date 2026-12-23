// S5-LAGE · 23.12.2026 — « Dein Tag » du profil (S3) à sa place dans la Lage : sous la liste, sans redire ce que la liste dit.
import ProfilTag from "../profil/ProfilTag.jsx";
import { useRadarLage } from "../radarRepository.js";

export default function LageTag({ drole, lage, plan, jetzt, onGehZu }) {
  const radar = useRadarLage(drole);
  return lage && lage.profilWelt ? <ProfilTag unterListe drole={drole} lage={lage} plan={plan} radar={radar} jetzt={jetzt} onGehZu={onGehZu} /> : null;
}
