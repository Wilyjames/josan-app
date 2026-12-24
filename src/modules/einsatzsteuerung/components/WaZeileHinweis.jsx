// ============================================================
//  LAUF 4 · ma-erreichbarkeit · tour 7 — ce que la ligne d'une personne dit
//  sous son nom, dans la liste de l'écran WhatsApp :
//   · « Letzte Erinnerung gesendet am … » (lot D4, ErinnerungVermerk) ;
//   · « nicht zustellbar (ohne Akte) » (MJ1 : aucune cellule n'a de destinataire) ;
//   · « per In-App senden » (m1 : le wa.me ne peut pas solder une clé que la
//     personne partage avec un homonyme de fiche — limite déclarée,
//     planSenden.js#waSchluesselZuSchreiben).
// ============================================================
import { tt } from "../../../i18n.js"; import { namenUngelesen } from "../../verwaltung/nameUngelesen1223.js";
import { waSendeHinweis } from "../planSenden.js";
import { erinnerungFuer } from "../../bestaetigung/erinnerungenWoche.js";
import ErinnerungVermerk from "../../bestaetigung/components/ErinnerungVermerk.jsx";

export default function WaZeileHinweis({ week, eins, name, stammdaten = null, erinnerungen = null }) {
  const h = waSendeHinweis(week, eins, name, stammdaten);
  return (<>
    <ErinnerungVermerk eintrag={erinnerungFuer(erinnerungen, eins, name, stammdaten)}/>
    {h === "ohneAkte" && <span className="wax-hinweis fns" data-testid="wa-hinweis" data-hinweis="ohneAkte"
      style={{ display: "block", fontSize: "var(--fs-xs)" }}>📵 {namenUngelesen() ? tt("Name nicht gelesen") : tt("nicht zustellbar (ohne Akte)")}</span>}
    {h === "inApp" && <span className="wax-hinweis fns" data-testid="wa-hinweis" data-hinweis="inApp"
      title={tt("Ein anderer Mitarbeiter trägt denselben Namen in einer Zelle: WhatsApp kann diesen Teil nicht als gesendet markieren.")}
      style={{ display: "block", fontSize: "var(--fs-xs)" }}>ℹ {tt("Gleicher Name wie ein anderer Mitarbeiter — per In-App senden")}</span>}
  </>);
}
