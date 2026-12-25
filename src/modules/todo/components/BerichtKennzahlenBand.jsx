/* eslint-disable react-refresh/only-export-components -- GF-20 : le contexte et le texte pur vivent avec le band qu'ils servent ; exportés pour TodoEcke et pour le banc. */
// ============================================================
//  GF-20 · K23.13b (train 41, C1a, M2.a2-durch, 14.11.2026) — LES CHIFFRES DE LA TUILE, JOINTS
//  SANS SAISIE, dans le formulaire du Bericht. Monté seulement sous
//  read_from["koordination:bericht_kennzahlen"] = "an" et seulement avec le formulaire : il lit
//  Fuhrpark et Material en plus de ce que le coin todo lit déjà, rien ne part sinon.
//  Il n'écrit rien qu'il n'ait lu, et la personne voit ce qui part (lecture seule).
//  Source : feat/qcm-g1 @25a02790c4 (BerichtKennzahlenBand), réécrite sur le gel 39.
// ============================================================
import { createContext, useContext, useEffect, useMemo } from "react";
import { tt } from "../../../i18n.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
import { useVerwaltung } from "../../verwaltung/hooks.js";
import { useUnbestaetigt } from "../../bestaetigung/hooks.js";
import { useFuhrpark } from "../../fuhrpark/hooks.js";
import { useMaterial } from "../../material/hooks.js";
import { kennzahlWert } from "../../koordination/logic.js"; import { kennzahlWort } from "../../koordination/kennzahlWorte.js";
import { kachelKennzahlen, berichtKachelWelt } from "../../koordination/kachelKennzahlen.js"; import { useLnDokumente, liestLnDokumente } from "../../ln/useLnDokumente1225.js";

/** Ce que le coin todo sait de la semaine, passé au band sans changer la signature de BerichtBox
 *  ni son montage (bancs agenten-jede-abteilung-meldet). `null` hors du coin todo. */
export const BerichtKachelKontext = createContext(null);

/** Le texte du band, pur (le banc le lit sans monter les hooks). */
export function berichtKennzahlenText(kz, abteilung = "") {
  const paare = kz ? Object.keys(kz) : [];
  return paare.length
    ? `📊 ${tt("Kennzahlen der Abteilungs-Kachel — gehen automatisch mit")}. ${paare.map((k) => `${tt(kennzahlWort(k, abteilung))}: ${kennzahlWert(k, kz[k])}`).join(" · ")}`
    : `📊 ${tt("Keine Kennzahl dieser Abteilungs-Kachel ist auf diesem Schirm gemessen — es geht keine mit.")}`;
}

export default function BerichtKennzahlenBand({ drole, onGemessen }) {
  const { week = null, lnState = null, mitarbeiter = null, data = null } = useContext(BerichtKachelKontext) || {};
  const lt = useLeitstand({ enabled: true });
  const vw = useVerwaltung();
  const fp = useFuhrpark();
  const mat = useMaterial();
  const ub = useUnbestaetigt(week, {}), dokumente = useLnDokumente(liestLnDokumente(drole));
  const kz = useMemo(() => {
    const welt = berichtKachelWelt({ week, lnState, dokumente, mitarbeiter, data, lt, vw, fp, mat, ub });
    return kachelKennzahlen(drole, welt[drole] || {});
  }, [drole, week, lnState, dokumente, mitarbeiter, data, lt, vw, fp, mat, ub]);
  // La SIGNATURE des chiffres, pas l'objet : les hooks rendent des objets neufs, l'effet ne
  // repart que si un chiffre change.
  const sig = JSON.stringify(kz);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (onGemessen) onGemessen(kz); }, [sig, onGemessen]);
  return <div className="hint" data-anker="bericht-form-kennzahlen">{berichtKennzahlenText(kz, drole)}</div>;
}
