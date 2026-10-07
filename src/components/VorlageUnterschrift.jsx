// ============================================================
//  02.10.2026 — SIGNER SUR LE TEMPLATE, À L'ENDROIT INDIQUÉ.
//
//  Wilfrid : « le Mitarbeiter montre le Vorlage complet au Bauüberwacher et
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
import { tt } from "../i18n.js";
import SignaturPad from "./SignaturPad.jsx";

/** La case d'une feuille, en pourcentages de cette feuille, ou `null`. Pure :
 *  un banc la mesure sans navigateur. */
export function feldInProzent(seite, feld) {
  if (!seite || !feld) return null;
  const B = Number(seite.pdfBreite), H = Number(seite.pdfHoehe);
  if (!(B > 0) || !(H > 0)) return null;
  const { x, y, w, h } = feld;
  if (![x, y, w, h].every((v) => Number.isFinite(Number(v)))) return null;
  return {
    left: (x / B) * 100,
    top: ((H - y - h) / H) * 100,
    width: (w / B) * 100,
    height: (h / H) * 100,
  };
}

export default function VorlageUnterschrift({
  seite = null, feld = null, label = "", bild = null, onChange, padHoehe = 180,
  // 07.10.2026 · clause 393 : le mode client passe SON traducteur (l'allemand
  // d'office) ; partout ailleurs, la langue de l'appareil.
  t = tt,
}) {
  const p = feldInProzent(seite, feld);
  const boxStyle = p
    ? { left: p.left + "%", top: p.top + "%", width: p.width + "%", height: p.height + "%" }
    : null;
  return (
    <div className="vu" data-anker="vorlage-unterschrift">
      {seite && p &&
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
