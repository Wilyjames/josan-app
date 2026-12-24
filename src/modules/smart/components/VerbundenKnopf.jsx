// ============================================================
//  PLAN SMART 12.11 · CH5 — LE BOUTON « VERBUNDEN » DES CINQ OBJETS NEUFS.
//
//  « Toute personne, Baustelle, Schicht […] ouvre un volet "Verbunden" qui
//  montre tout ce qui lui est relié » (V5 §2.4, §12 point 3). La personne, la
//  Schicht et la Baustelle l'ont ; le LN, le véhicule, le mois de paie, le
//  dossier et le document l'avaient CALCULÉ (`verbundenFuer`, lib/smart/
//  verbunden.js, Wortlaut 455 lot C) mais jamais MONTRÉ. Ce bouton les monte,
//  tous de la même façon : un bouton « 🔗 Verbunden », et sous lui le volet
//  commun (`VerbundenPanel`), qui ne lit rien lui-même.
//
//  RÈGLES :
//  ① AUS par défaut (`smart.verbunden_alle`, verbundenSchalter.js) : rien ne
//    s'affiche, l'écran est celui d'hier, octet pour octet.
//  ② Le calcul ne court qu'À L'OUVERTURE : un écran de cent lignes ne calcule
//    pas cent volets fermés.
//  ③ Le monde est celui que l'écran hôte a DÉJÀ lu. Une clé absente se dit
//    « nicht gelesen » dans le volet, jamais un vide.
//  ④ Aucun calcul neuf : `verbundenFuer` sert tel quel.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js"; import { gemI } from "../../gemeinsam/emojiGemeinsam.jsx";   // M12 lot 5 : ui:emoji_gemeinsam_1205 (AUS : « 🔗 Verbunden » d'hier)
import { verbundenFuer } from "../../../lib/smart/verbunden.js";
import VerbundenPanel from "./VerbundenPanel.jsx";
import { verbundenAlleAn } from "../verbundenSchalter.js";
import VerbundenEins from "./VerbundenEins.jsx"; import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";   // S4-VERBUNDEN 23.12 : josan:zwilling_eins_1223 (AUS : le volet d'hier)

/** 24.12. : ces objets n'existent que dans le volet neuf ; sans sa clé, l'écran est celui d'hier. */
const NUR_EINS = Object.freeze(["haus", "fahrt", "projekt", "artikel"]);

/** Le volet ouvert : calculé seulement quand il est monté (règle ②). */
function OffenerVolet({ objekt, welt, profil, onGehZu }) {
  // L'hôte passe souvent un objet écrit en ligne : on le compare par sa
  // signature, pour ne pas recalculer le volet à chaque rendu de l'écran.
  const sig = JSON.stringify(objekt);
  const ergebnis = useMemo(
    () => verbundenFuer(JSON.parse(sig), welt || null, { profil: profil || null }),
    [sig, welt, profil]);
  return <VerbundenPanel ergebnis={ergebnis} onGehZu={onGehZu} />;
}

/**
 *  @param objekt  l'objet tel que `verbundenFuer` le lit (`{ art, … }`).
 *  @param welt    le monde que l'écran hôte a lu (clés absentes = non lues) ; une fonction ne se calcule qu'à l'ouverture.
 *  @param profil  le profil du compte (droits de la file).
 *  @param an      l'interrupteur ; par défaut lu dans `read_from`.
 *  @param offenAnfang ouvert au premier rendu (bancs, liens directs).
 */
export default function VerbundenKnopf({
  objekt, welt: weltRoh = null, profil = "", onGehZu = null, an = undefined, offenAnfang = false,
}) {
  const [offen, setOffen] = useState(!!offenAnfang);
  const welt = useMemo(() => (typeof weltRoh === "function" ? (offen ? weltRoh() : null) : weltRoh), [weltRoh, offen]);
  const eingeschaltet = an === undefined ? verbundenAlleAn() : !!an;
  if (!eingeschaltet || !objekt || !objekt.art || (NUR_EINS.includes(objekt.art) && !zwillingEinsAn())) return null;
  return (
    <div className={offen && zwillingEinsAn() ? "vbe-leiste" : "vb-leiste"} data-anker="verbunden" data-objekt={objekt.art}>
      <button type="button" className="btn-ghost sm" data-anker="verbunden-oeffnen"
        aria-expanded={offen} title={tt("Was mit diesem Objekt verbunden ist")}
        onClick={() => setOffen((x) => !x)}>{gemI("🔗", { vor: true })}{tt("Verbunden")}</button>
      {offen && (zwillingEinsAn() ? <VerbundenEins objekt={objekt} welt={welt} profil={profil} /> : <OffenerVolet objekt={objekt} welt={welt} profil={profil} onGehZu={onGehZu} />)}
    </div>
  );
}
