// ============================================================
//  Z1 · HF3 annexe 5 (13.12.2026) — ZAHLEN-COCKPIT : « Die Kette der Stunde und ihre Ausnahmen » (clé
//  zwilling:modul_verhalten_1213, ET la clé du Leitstand zwilling:leitstand_voll_1213 ; l'une éteinte : rien, rien lu).
//  Le Leitstand (le même composant que la Lage : chaîne des 7 maillons, exceptions classées par heures, Soll) monté en tête
//  du Zahlen-Cockpit de la Geschäftsführung, avec les faits du Kompass de cet écran. Aucun calcul neuf, aucune écriture neuve.
// ============================================================
import { berlinTag } from "../../../lib/dates.js"; import GanzUnten from "../../gemeinsam/GanzUnten.jsx";
import Leitstand from "../leitstand/Leitstand.jsx";
import { leitstandAn } from "../leitstand/schalter.js";
import { modulVerhaltenAn } from "./schalter.js";

const LEITUNG = new Set(["chefin", "master"]);

export default function GfKette({ kompass = null, akteur = "chefin", oeffne = null, heute = null }) {
  if (!modulVerhaltenAn() || !leitstandAn() || !LEITUNG.has(akteur)) return null;
  return (
    // 24.12. (Chef : « ça m'encombre la page ») : à sa place, fermé sur une ligne ; un toucher ouvre tout, rien n'est retiré. Ouvert, il fait 13 000 px au téléphone.
    <div data-anker="zwilling.gfcockpit-kette"><GanzUnten hier anker="gfcockpit.kette-zeile" titel="Die Kette der Stunde und ihre Ausnahmen">
      <Leitstand faelle={kompass && kompass.gelesen ? kompass.aufgaben || [] : []} heute={heute || berlinTag(new Date())} darf drole={akteur}
        onGehZu={oeffne ? (z) => oeffne(z && z.view, null, z && z.anker) : null} />
    </GanzUnten></div>
  );
}
