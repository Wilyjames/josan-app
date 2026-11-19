// ============================================================
//  HOTFIX 19.11.2026 · PLANUNG NACH VERTRAG — la pastille du quota.
//  Posée à côté de la pastille « Σ h/W » (auslChip, App.jsx) seulement sous
//  read_from["planung:vertrag_kontingent_1119"] = "an" : AUS, l'appelant ne
//  la rend pas (le jugement vaut `null`) et l'écran reste celui d'hier.
//  `voll` : le message entier (la cellule) ; sinon la forme courte (la liste
//  des noms), le message entier restant dans le `title`.
//  R9 (19.11) : `.kontingent-marke` (styles.js) — la forme longue se replie dans
//  sa cellule au lieu d'écraser « Gemeldet als » ; le texte entier reste en
//  `title` et en `aria-label`.
// ============================================================
import { STUFE, kontingentText, stundenText, prozentText } from "../../../lib/planung/vertragsKontingent.js";

const KLASSE = { [STUFE.FREI]: "wchip", [STUFE.TOLERANZ]: "wchip amber", [STUFE.UEBER]: "wchip red", [STUFE.OHNE_VERTRAG]: "wchip amber" };

export default function KontingentMarke({ urteil, tt = (x) => x, voll = false }) {
  if (!urteil || !urteil.stufe) return null;
  const text = kontingentText(urteil, tt);
  const kurz = urteil.stufe === STUFE.OHNE_VERTRAG ? tt("Kein Vertrag hinterlegt")
    : `${stundenText(urteil.istMin)} / ${stundenText(urteil.sollMin)} h${urteil.stufe === STUFE.FREI ? "" : ` (+${prozentText(urteil.prozent)} %)`}`;
  const zeichen = urteil.stufe === STUFE.UEBER || urteil.stufe === STUFE.OHNE_VERTRAG ? "⚠ " : "";
  return (
    <span className={`${KLASSE[urteil.stufe] || "wchip"} kontingent-marke`} data-anker="plan.vertrag-kontingent" data-stufe={urteil.stufe} title={text} aria-label={text}
      style={urteil.stufe === STUFE.FREI ? { background: "var(--flaeche-tief)", color: "var(--st-ok)" } : undefined}>
      {zeichen}{voll ? text : kurz}
    </span>
  );
}
