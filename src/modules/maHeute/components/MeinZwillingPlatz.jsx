// ============================================================
//  05.12.2026 · K2 — « MEIN DIGITALER ZWILLING » DANS L'APP MITARBEITER (option A de M3, 14:35Z et 16:50Z).
//  Clé CLIENT neuve `zwilling:mein_zwilling_ma_1205`, livrée AUS ; effective seulement avec `tagesbericht:modul` et
//  `zwilling:mein_zwilling_1205` (le lot de R17, en prod depuis le train24).
//
//  POURQUOI UNE CARTE SANS LECTURE : aujourd'hui un Mitarbeiter n'a jamais de fonction — la Zuordnung est réservée aux
//  comptes Büro (tagesbericht_stamm_schreiben : « Zuordnung: nur ein Büro-Konto ») et toute RPC tagesbericht_* le refuse
//  par 42501 (tagesbericht_konto, Audit H ; tagesbericht_mein_zwilling_lesen comprise). La carte dit donc la vérité,
//  SANS appeler la RPC, sans geste, sans aucun droit neuf. Le texte est celui que M3 a validé (14:35Z).
//
//  Place : Heute (palette mx-, ma-design/MaHeute.jsx, l'écran que la prod rend aux MA par MaHeuteTor), après « Zur
//  Unterschrift », aux deux mises en page ; et au repli « ma.heute=alt » (LageMitarbeiter), après « Für dich ».
//   · AUS (clé absente / ≠ "an", ou l'une des deux clés du module éteinte, carte pas lue) : null, aucune feuille de
//     style posée — Heute d'hier, au caractère près ;
//   · vue empruntée (nurLesen = viewAs d'un Dispo) : null, comme les autres cartes personnelles de Heute.
//  Repeinte quand la carte des clés arrive : le même abonnement que useTagesberichtSchalter.
//  Fiche : docs/schalter/zwilling-mein-zwilling-ma-1205.md.
// ============================================================
import { useEffect, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { meinZwillingAn, tagesberichtKartenAnkunft } from "../../tagesbericht/schalter.js";
import { IC } from "../../ma-design/icons.jsx";
import { premiumUeberallAn } from "../../zwillingRegler/premium/schalter.js"; import MeinZwillingMaPremium from "../../zwillingRegler/premium/MeinZwillingMaPremium.jsx";   // Z1 D1 (13.12)
import { maEinfachAn } from "./DeinStand.jsx";

export const MEIN_ZWILLING_MA_SCHALTER = "zwilling:mein_zwilling_ma_1205";
export const MZMA_TITEL = "Mein digitaler Zwilling";   // le nom voulu par la propriétaire (M10 09:38Z), comme l'entrée Büro de R17
export const MZMA_MARKE = "keine Funktion";
export const MZMA_SATZ = "Funktionen, Abläufe und Vertretungen werden im Büro geführt.";
export const MZMA_UNTER = "Dir ist keine Funktion zugeordnet.";

/** La carte est-elle allumée ? (module, lot de R17 ET clé propre ; sans carte des clés : éteinte) */
export function meinZwillingMaAn() {
  try { return meinZwillingAn() === true && schalterAn(MEIN_ZWILLING_MA_SCHALTER) === true; } catch { return false; }
}
const stand = () => (meinZwillingMaAn() ? 1 : 0);

// La feuille PROPRE de la carte : posée seulement quand elle est montée (AN), jamais sous AUS. Jetons seulement.
export const MZMA_CSS = `
.maapp .mzma .mzma-zeile{cursor:default}
.maapp .mzma .mzma-zeile:hover{background:none}
.maapp .mzma .mzma-zeile .mx-tx b{font-weight:inherit;color:var(--tinte)}
.maapp .mzma .mzma-zeile .mx-tx small{-webkit-line-clamp:unset;line-clamp:unset;display:block}
.maapp .mzma{padding-bottom:6px}
`;
export function mzmaStilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById("ma-mein-zwilling-stil")) return false;
  const st = doc.createElement("style");
  st.id = "ma-mein-zwilling-stil";
  st.textContent = MZMA_CSS;
  doc.head.appendChild(st);
  return true;
}

const BLAU = { "--c": "var(--st-info)", "--c-s": "var(--mx-info-fl)" };   // la tuile « blue » de la palette (MaHeute.jsx, COL)

export function MeinZwillingMaKarte() {
  useEffect(() => { mzmaStilEinsetzen(); }, []);
  return (
    <section className="mx-card mzma" data-anker="mein-zwilling-ma" data-leer="ja">
      <div className="mx-sec-h"><h3>{tt(MZMA_TITEL)}</h3><small>{tt(MZMA_MARKE)}</small></div>
      <div className="mx-task mzma-zeile" data-anker="mein-zwilling-ma.leer">
        <span className="mx-tic" style={BLAU}><svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: IC.info || "" }} /></span>
        <span className="mx-tx"><b>{tt(MZMA_SATZ)}</b><small>{tt(MZMA_UNTER)}</small></span>
      </div>
    </section>
  );
}

/** @param {{ nurLesen?: boolean }} props */
export default function MeinZwillingPlatz({ nurLesen = false }) {
  const an = useSyncExternalStore(tagesberichtKartenAnkunft, stand, stand) === 1;
  if (!an || nurLesen) return null;
  if (maEinfachAn()) return null;   // HOTFIX 5 (13.12, ma:zwilling_einfach_1213) : pas de « Funktion / Abläufe / Vertretungen » chez le Mitarbeiter
  return premiumUeberallAn() ? <MeinZwillingMaPremium titel={MZMA_TITEL} satz={MZMA_SATZ} unter={MZMA_UNTER} /> : <MeinZwillingMaKarte />;   // Z1 D1 (13.12) : zwilling:premium_ueberall_1213 — AUS : la carte d'hier
}
