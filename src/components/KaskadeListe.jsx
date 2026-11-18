// ============================================================
//  17.11.2026 · R9 hf/1127 (M6.DIAG) — LA BANNIÈRE « Löschung unterbrochen – prüfen » AU TÉLÉPHONE.
//  Constat (staging, 390 px) : la barre est collée en haut (`.off-leiste`, position:sticky) ; avec 7 suppressions
//  interrompues, une puce Baustelle + un bouton « Prüfen » par ligne couvrent ~45 % de l'écran, et le travail
//  dessous ne se voit plus.
//  Sous `read_from["ui:kaskade_leiste_kompakt"] = "an"` (clé NEUVE, AUS) et à partir de DEUX entrées : les puces
//  passent dans un <details> (« 7 Baustellen »), FERMÉ au téléphone (≤ 640 px), ouvert au bureau ; ouvert, la
//  liste est bornée en hauteur au téléphone (25vh, défilement). Une seule entrée : comme avant.
//  Rien d'autre ne change : mêmes boutons, même porte (`kaskadePruefen` → aperçu → question → reprise), mêmes
//  désarmements (busy, vue empruntée, hors ligne). AUS : les puces telles qu'hier, octet pour octet.
//  Fiche : docs/schalter/ui-kaskade-leiste-kompakt.md.
//  18.11.2026 (R9 staging 1b38, 1280 FAIL) : un dialogue modal ouvert REPLIE la liste à toute largeur et met
//  la barre SOUS son voile — elle ne couvre plus jamais un dialogue (voir kaskadeLeiste.js). `dialog` (banc) force l'état.
// ============================================================
import { tt } from "../i18n.js";
import { useKaskadeDialogOffen } from "./kaskadeLeiste.js";
import "./kaskadeListe.css";

/** La liste des puces. `puce(k)` rend la puce d'hier (texte + bouton « Prüfen ») ; ce composant ne fait que l'emballer. */
export default function KaskadeListe({ kaskaden = [], kompakt = false, telefon = false, puce, dialog }) {
  const faltbar = kompakt && kaskaden.length >= 2;
  const beobachtet = useKaskadeDialogOffen(faltbar && dialog === undefined);
  const unterDialog = dialog === undefined ? beobachtet : dialog === true;
  const puces = kaskaden.map((k) => puce(k));
  if (!faltbar) return <>{puces}</>;
  return (
    <details className="off-kaskaden" open={!telefon && !unterDialog} data-testid="kaskade-kompakt" data-unter-dialog={unterDialog ? "" : undefined}>
      <summary className="off-btn">{`${kaskaden.length} ${tt("Baustellen")}`}</summary>
      <div className="off-kaskaden-liste">{puces}</div>
    </details>
  );
}
