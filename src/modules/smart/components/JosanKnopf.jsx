// ============================================================
//  SMART v2 · LOT A · 07.10.2026 — LE BOUTON JOSAN, FIXE SUR CHAQUE ÉCRAN.
//  (Concept version 2, §2.1 ; clauses 381, 385.)
//
//  « Un bouton fixe, l'emblème de Josan, en bas à droite au bureau et dans la
//  Mobbar au téléphone. Il porte une pastille : le nombre de choses que Josan
//  a à dire … On ne va plus chercher l'assistant en fin de menu : il est là
//  où l'on travaille. »
//
//  IL NE CALCULE RIEN : la pastille lui est donnée (`josanZahl`). `null`
//  n'est pas zéro : sans lecture, pas de pastille, et le motif est dans le
//  `title`. Sans `onOeffnen`, il n'est pas rendu (un bouton qui ne mène
//  nulle part est pire qu'un manque).
// ============================================================
import { tt } from "../../../i18n.js";
import { JosanMarke } from "./JosanBand.jsx";

/**
 * @param {object}   p
 * @param {object}   p.zahl       ce que `josanZahl` a rendu : { gelesen, zahl, dringend }
 * @param {Function} p.onOeffnen  () => void — ouvre le tiroir de l'assistant
 * @param {string}   [p.beruf]    le poste de l'assistant pour ce profil (clé de traduction)
 */
export default function JosanKnopf({ zahl = null, onOeffnen = null, beruf = "" }) {
  if (typeof onOeffnen !== "function") return null;
  const z = zahl && typeof zahl === "object" ? zahl : { gelesen: false, zahl: null, dringend: null };
  // Wortlaut 455, lot C : la pastille compte CET écran ; ce qui attend
  // ailleurs se dit dans le titre, sans se mêler au compte d'ici.
  const anderswo = z.gelesen && Number.isFinite(+z.anderswo) && +z.anderswo > 0;
  const titel = z.gelesen
    ? (beruf ? tt(beruf) : tt("Josan öffnen")) + (anderswo ? " · " + tt("Auf anderen Schirmen wartet noch etwas") : "")
    : tt("Josan hat die Warteschlange noch nicht gelesen.");
  const dringend = z.gelesen && Number.isFinite(+z.dringend) && +z.dringend > 0;
  return (
    <button type="button"
      className={"jd-knopf no-print" + (z.gelesen ? "" : " jd-knopf-stumm") + (dringend ? " jd-knopf-rot" : "")}
      data-anker="josan-knopf" title={titel} aria-label={tt("Josan öffnen")}
      onClick={onOeffnen}>
      <JosanMarke gross />
      {z.gelesen && Number.isFinite(+z.zahl) && +z.zahl > 0
        ? <i className="jd-zahl" data-anker="josan-knopf-zahl">{z.zahl > 99 ? "99+" : z.zahl}</i>
        : null}
    </button>
  );
}
