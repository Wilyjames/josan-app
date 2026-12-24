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
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js"; import { zeilenFaelle } from "../../../components/zeilenWorte.js";
import { JosanMarke } from "./JosanBand.jsx";
import { rolltWache } from "../../../lib/smart/rolltWache.js";
import { josanPlatzWache } from "../../../lib/smart/josanPlatz.js";

/**
 * @param {object}   p
 * @param {object}   p.zahl       ce que `josanZahl` a rendu : { gelesen, zahl, dringend }
 * @param {Function} p.onOeffnen  () => void — ouvre le tiroir de l'assistant
 * @param {string}   [p.beruf]    le poste de l'assistant pour ce profil (clé de traduction)
 * @param {boolean}  [p.rolltWeg] r363.8 : beim Scrollen zur Seite treten (nur MA-Ansicht ; Vorgabe aus)
 */
// r363.7.2 (R56 #43 6549778142, Auflage 3) : beim Scrollen tritt der Knopf
// zur Seite (Klasse jd-knopf-rollt ; das CSS blendet ihn nur in der MA-App am
// Telefon aus), damit er den rechten Rand der Kacheln nicht verdeckt ; ~0,9 s
// nach dem letzten Scrollen ist er wieder da. Nichts entfernt.
// r363.8 (R56 #43 6550056847, Auflage 2) : die Wache läuft nur mit `rolltWeg`
// (setzt nur die MA-Ansicht) ; ohne den Prop kein Listener, kein Re-Render —
// die Dispo-Schale bleibt wie vorher.
function useRollt(aktiv, ms = 900) {
  const [rollt, setRollt] = useState(false);
  useEffect(() => (aktiv && typeof window !== "undefined" ? rolltWache(window, setRollt, ms) : undefined), [aktiv, ms]);
  return aktiv && rollt;
}

export default function JosanKnopf({ zahl = null, onOeffnen = null, beruf = "", rolltWeg = false }) {
  const rollt = useRollt(!!rolltWeg);
  const [platz] = useState(josanPlatzWache);   // 23.12.2026 (ordre du Chef) : au bureau, il s'écarte dès qu'un bouton est sous lui
  if (typeof onOeffnen !== "function") return null;
  const z = zahl && typeof zahl === "object" ? zahl : { gelesen: false, zahl: null, dringend: null };
  // Wortlaut 455, lot C : la pastille compte CET écran ; ce qui attend
  // ailleurs se dit dans le titre, sans se mêler au compte d'ici.
  const anderswo = z.gelesen && Number.isFinite(+z.anderswo) && +z.anderswo > 0;
  const titel = z.gelesen
    ? (beruf ? tt(beruf) : tt("Josan öffnen")) + (z.zaehlt ? " · " + tt("Wird gezählt") : "") + (z.zeilen > 0 ? " · " + zeilenFaelle(z.zeilen, z.zahl) : "") + (anderswo ? " · " + tt("Auf anderen Schirmen wartet noch etwas") : "")
    : tt("Josan hat die Warteschlange noch nicht gelesen.");
  const dringend = z.gelesen && Number.isFinite(+z.dringend) && +z.dringend > 0;
  return (
    <button type="button" ref={rolltWeg ? undefined : platz}
      className={"jd-knopf no-print" + (z.gelesen ? "" : " jd-knopf-stumm") + (dringend ? " jd-knopf-rot" : "") + (rollt ? " jd-knopf-rollt" : "")}
      data-anker="josan-knopf" title={titel} aria-label={tt("Josan öffnen")}
      onClick={onOeffnen}>
      <JosanMarke gross />
      {z.gelesen && Number.isFinite(+z.zahl) && +z.zahl > 0
        ? <i className="jd-zahl" data-anker="josan-knopf-zahl">{z.zahl > 99 ? "99+" : z.zahl}</i>
        : z.zaehlt && z.zahl == null ? <i className="jd-zahl" data-anker="josan-knopf-zaehlt" aria-label={tt("Wird gezählt")}>…</i> : null}
    </button>
  );
}
