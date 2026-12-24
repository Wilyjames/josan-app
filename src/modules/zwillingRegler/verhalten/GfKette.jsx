// ============================================================
//  Z1 · HF3 annexe 5 (13.12.2026) — ZAHLEN-COCKPIT : « Die Kette der Stunde und ihre Ausnahmen » (clé
//  zwilling:modul_verhalten_1213, ET la clé du Leitstand zwilling:leitstand_voll_1213 ; l'une éteinte : rien, rien lu).
//  Le Leitstand (le même composant que la Lage : chaîne des 7 maillons, exceptions classées par heures, Soll) monté en tête
//  du Zahlen-Cockpit de la Geschäftsführung, avec les faits du Kompass de cet écran. Aucun calcul neuf, aucune écriture neuve.
// ============================================================
import { berlinTag } from "../../../lib/dates.js";
import Leitstand from "../leitstand/Leitstand.jsx";
import { leitstandAn } from "../leitstand/schalter.js";
import { modulVerhaltenAn } from "./schalter.js";

const LEITUNG = new Set(["chefin", "master"]);

export default function GfKette({ kompass = null, akteur = "chefin", oeffne = null, heute = null }) {
  if (!modulVerhaltenAn() || !leitstandAn() || !LEITUNG.has(akteur)) return null;
  return (
    // Ordre du Chef, 24.12. (« tu me les remets dans tous les modules ») : ouvert, à sa place, comme avant le 24.12. au matin.
    <div data-anker="zwilling.gfcockpit-kette">
      <Leitstand faelle={kompass && kompass.gelesen ? kompass.aufgaben || [] : []} heute={heute || berlinTag(new Date())} darf drole={akteur}
        onGehZu={oeffne ? (z) => oeffne(z && z.view, null, z && z.anker) : null} />
    </div>
  );
}
