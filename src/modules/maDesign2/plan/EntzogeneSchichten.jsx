// ============================================================
//  HF 19.11 · planung:bestaetigte_schicht_schutz_1119 (AUS) — LA SCHICHT CONFIRMÉE QUI N'EST
//  PLUS À LUI NE DISPARAÎT PAS EN SILENCE. Sous AN, au Plan du Mitarbeiter (semaine en cours
//  et suivante), une ligne grise par Schicht qu'il avait confirmée (conf2, son `snap`) et que
//  le plan ne lui donne plus. AUS : rien n'est rendu, rien n'est calculé.
//  Logique pure : lib/planung/bestaetigteSchichtSchutz.js.
// ============================================================
import { tt } from "../../../i18n.js";
import { schichtSchutzAn, entzogeneSchichten, entzugZeile } from "../../../lib/planung/bestaetigteSchichtSchutz.js";

export function EntzogeneSchichten({ week, conf2, name, maId = null }) {
  if (!schichtSchutzAn()) return null;
  const liste = entzogeneSchichten({ week, conf2, name, maId });
  if (!liste.length) return null;
  return (
    <div data-anker="ma-plan.entzogen" role="status">
      {liste.map((x) => (
        <div key={x.key} className="mx-q-ws-leer">
          {entzugZeile(x, tt)}
          {(x.uhrzeit || x.baustelle) ? <small>{" · "}{[x.uhrzeit, x.baustelle].filter(Boolean).join(" · ")}</small> : null}
        </div>
      ))}
    </div>
  );
}
