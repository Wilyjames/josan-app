// ============================================================
//  02.10.2026 — SIGNER SUR LE TEMPLATE, À L'ENDROIT INDIQUÉ.
//
//  le propriétaire : « le Mitarbeiter montre le Vorlage complet au Bauüberwacher et
//  le Bauüberwacher signe à l'endroit indiqué… sur le template », puis « il
//  doit y avoir un pad de signature aux endroits indiqués, un peu comme pour
//  le Übergabeprotokoll de Fahrzeug… de même pour les Checklisten et la
//  Baustellenkontrolle ».
//
//  CE QUE L'ÉCRAN MONTRE. La feuille du modèle, telle que le PDF l'imprime,
//  avec la case du signataire MISE EN ÉVIDENCE à sa place exacte. Sous la
//  feuille, le pad du Übergabeprotokoll (le même `SignaturPad`, le même
//  libellé « Unterschrift * »). Pendant que la personne signe, son trait
//  APPARAÎT DANS LA CASE de la feuille : elle voit sa signature se poser à
//  l'endroit indiqué, exactement là où le PDF la posera.
//
//  POURQUOI LE PAD N'EST PAS DESSINÉ DANS LA CASE ELLE-MÊME. La case du
//  Bauüberwacher fait 124 × 23 points sur InfraGO (environ 4 cm sur 8 mm), et
//  41 × 17 sur FWD. Personne ne signe au doigt dans 8 mm sur un téléphone.
//  Le trait se trace dans un pad à taille de main et se POSE dans la case :
//  c'est le seul geste praticable, et c'est celui du PDF.
//
//  LA PLACE DE LA CASE VIENT DE LA MÊME TABLE QUE LE PDF
//  (`original/lnw.js#UNTERSCHRIFT_FELDER`), en points PDF, origine en bas à
//  gauche. Elle est convertie en POURCENTAGES de la feuille, avec la taille
//  en points que `geraet.js` rend pour chaque page : le calque tombe au même
//  endroit quelle que soit la largeur affichée.
//
//  CE QU'IL NE FAIT PAS. Il ne signe rien et n'enregistre rien : il rend le
//  trait à son hôte par `onChange`, comme `SignaturPad`. La porte qui juge et
//  qui écrit reste celle de l'hôte. Sans feuille ou sans case connue, il rend
//  le pad seul, comme avant : aucun écran ne régresse.
// ============================================================
import { useState } from "react";
import { tt } from "../i18n.js";
import SignaturPad from "./SignaturPad.jsx";
// 07.10.2026 : la case vit dans son propre fichier — un fichier de composant
// qui exporte aussi une fonction perd le rechargement a chaud.
import { feldInProzent } from "./vorlageFeld.js";

export default function VorlageUnterschrift({
  seite = null, feld = null, label = "", bild = null, onChange, padHoehe = 180,
  // FEHLER 21 (Auflage K3-PRÜFER-D 6525085629 Befund 3, Entscheid Leitstand K4
  // nach R3) : AU TÉLÉPHONE, LA FEUILLE ET LE BOUTON NE TIENNENT PAS ENSEMBLE.
  // Mesuré dans l'application à 360 × 740 : la bande libre entre l'en-tête et
  // la barre d'onglets fait 614 px, le bloc « pad + actions » 709 px — donc
  // « Unterschrift speichern » tombe HORS de l'écran (737..782) et aucune
  // position de défilement ne montre les deux. La feuille est ce qui prend la
  // place. `blattFaltbar` la replie derrière UN bouton, et seulement là où le
  // demandeur le dit : par défaut (false) tout reste exactement comme avant,
  // dans le lecteur comme ailleurs. RIEN N'EST RETIRÉ — un tap la rouvre, et
  // le trait se repose alors dans la case comme aujourd'hui.
  blattFaltbar = false,
  // 07.10.2026 · clause 393 : le mode client passe SON traducteur (l'allemand
  // d'office) ; partout ailleurs, la langue de l'appareil.
  t = tt,
}) {
  const [blattOffen, setBlattOffen] = useState(!blattFaltbar);
  const p = feldInProzent(seite, feld);
  const boxStyle = p
    ? { left: p.left + "%", top: p.top + "%", width: p.width + "%", height: p.height + "%" }
    : null;
  return (
    <div className="vu" data-anker="vorlage-unterschrift">
      {/* Un vrai <button> : il prend le focus, répond à Entrée et à l'espace, et
          dit son état par aria-expanded — un <div> cliquable ne fait rien de ça. */}
      {seite && p && blattFaltbar &&
        <button type="button" className="btn-ghost sm" aria-expanded={blattOffen ? "true" : "false"}
          data-anker="vorlage-unterschrift-blatt-schalter"
          title={t("Das Blatt zeigt, wo die Unterschrift landet.")}
          onClick={() => setBlattOffen((o) => !o)}>
          {blattOffen ? t("Blatt ausblenden") : t("Blatt anzeigen")}</button>}
      {seite && p && blattOffen &&
        <figure className="vu-blatt" data-anker="vorlage-unterschrift-blatt">
          {/* 07.10.2026 — LA CASE SE MESURE SUR LA FEUILLE SEULE. Posée dans la
              figure, ses pourcentages se lisaient sur la figure ENTIÈRE,
              légende comprise : la case glissait sous la ligne
              « Unterschrift » (Checkliste : 88,3 % mesurés pour 86,1 %). La
              feuille et sa case ont donc leur cadre, de la taille de l'image. */}
          <div className="vu-flaeche" data-anker="vorlage-unterschrift-flaeche">
            <img src={seite.bild} alt={t("Formular im Original")} className="vu-seite" />
            <div className={"vu-feld" + (bild ? " vu-feld-voll" : "")} style={boxStyle}
              data-anker="vorlage-unterschrift-feld" aria-hidden="true">
              {/* Vide, la case se montre par son contour qui pulse : un texte
                  écrit dans 23 points serait illisible sur un téléphone. La
                  légende sous la feuille dit laquelle c'est. */}
              {bild ? <img src={bild} alt="" className="vu-strich" /> : null}
            </div>
          </div>
          {label ? <figcaption className="vu-legende">{"⬆ "}{t(label)}</figcaption> : null}
        </figure>}
      <div className="vu-pad">
        <span className="lbl" style={{ display: "block" }}>{t("Unterschrift")} *</span>
        <SignaturPad onChange={onChange} height={padHoehe} t={t} />
      </div>
    </div>
  );
}
