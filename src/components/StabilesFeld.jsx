// ============================================================
//  StabilesFeld — champ texte qui ne « saute » pas pendant la frappe.
//  Wortlaut 24.07 : « quand on ecrit le nom du baustelle ou son adresse
//  il ya des bug .. les ecriture beugent ».
//
//  CAUSE : les champs du Baustellenkasten sont contrôlés par `data.weeks`.
//  Chaque lettre déclenche une sauvegarde différée de `plan:week:<tag>` ; le
//  temps réel renvoie ENSUITE cette écriture, l'app relit la semaine depuis le
//  serveur et remplace l'objet — donc la valeur du champ — par une version
//  antérieure aux dernières lettres. Résultat : caractères qui disparaissent
//  ou reviennent en arrière.
//
//  CORRECTIF : la valeur affichée pendant la frappe est LOCALE. La valeur
//  venue d'ailleurs n'est adoptée que si (a) le champ n'a pas le focus ET
//  (b) elle diffère de ce que nous avons nous-mêmes émis en dernier — donc
//  ce n'est pas notre propre écho. Une modification faite par un COLLÈGUE
//  arrive toujours : elle ne correspond pas à notre dernière émission.
//
//  Aucun code de synchronisation n'est touché : le correctif vit entièrement
//  dans le champ. C'est la leçon du rollback a681253 — un garde-fou posé sur
//  le chemin de synchro avait coupé la propagation.
//
//  ------------------------------------------------------------
//  05.09.2026 · S01 « Der Kasten am Sonntagabend », mesuré À L'ÉCRAN —
//  LE CHAMP MONTRAIT UN HOMME QUE LE PLAN NE PORTAIT PAS.
//
//  MESURE : sur le Kasten `BS-KETTE-NORD` (KW37), le nom tapé dans la colonne
//  « GEMELDET ALS » restait affiché indéfiniment — plus de 7 s, après le Tab,
//  après avoir quitté le champ — puis disparaissait au rechargement. La
//  `Funktion` et la case `Auto` de la MÊME ligne, elles, persistaient. Le
//  Unbestätigt-Board lisait alors 0 ligne au lieu de 20.
//
//  CAUSE : le champ « garde le texte tapé » (n°423) — et il le gardait AUSSI
//  quand la porte du plan avait REFUSÉ ce texte (`setP` : verrou du mois clos,
//  refus de `darfEingeplantWerden`, préfixe d'un nom en cours de frappe). Le
//  seul chemin qui ramenait le champ à la vérité était l'effet, dont la
//  dépendance est `[extern]` : quand le magasin ne bouge PAS — précisément le
//  cas d'un refus — l'effet ne se rejoue jamais. Rien, jamais, ne rendait sa
//  valeur au champ. L'écran affirmait une affectation qui n'existait pas, et
//  les dix modules qui lisent le plan (Bestätigung, cloches, Unterkunft,
//  Fahrgemeinschaft, Material, Rentabilität) la contredisaient en silence.
//
//  CORRECTIF : QUAND LE FOCUS PART, LA VÉRITÉ EST CELLE DU MAGASIN. La règle
//  ne change pas — elle s'applique à un SECOND instant : `uebernehmen` est
//  appelée telle quelle au blur, `hatFokus: false`. Si le magasin a pris la
//  frappe (cas normal), `extern === letzteEmission` et RIEN ne bouge : pas un
//  pixel des 24.07 / n°423 ne change, et l'écho différé reste ignoré. S'il l'a
//  refusée, le champ revient à ce qui est réellement enregistré, au lieu de
//  mentir jusqu'au prochain F5.
//  ------------------------------------------------------------
// ============================================================
import { useEffect, useRef, useState } from "react";
import { uebernehmen } from "../lib/feldEcho.js";

export default function StabilesFeld({ value, onChange, onFocus, onBlur, mehrzeilig = false, ...rest }) {
  const extern = value == null ? "" : String(value);
  const [lokal, setLokal] = useState(extern);
  const hatFokus = useRef(false);
  const letzteEmission = useRef(extern);

  useEffect(() => {
    if (!uebernehmen({ extern, letzteEmission: letzteEmission.current, hatFokus: hatFokus.current })) return;
    setLokal(extern);
    letzteEmission.current = extern;
  }, [extern]);

  const handlers = {
    value: lokal,
    onFocus: (e) => { hatFokus.current = true; if (onFocus) onFocus(e); },
    onBlur: (e) => {
      hatFokus.current = false;
      if (onBlur) onBlur(e);
      // S01 (05.09.2026) : le focus parti, la vérité est celle du magasin.
      // MÊME règle, second instant — un refus ne reste pas à l'écran.
      if (!uebernehmen({ extern, letzteEmission: letzteEmission.current, hatFokus: false })) return;
      setLokal(extern);
      letzteEmission.current = extern;
    },
    onChange: (e) => {
      letzteEmission.current = e.target.value;
      setLokal(e.target.value);
      if (onChange) onChange(e);
    },
  };
  return mehrzeilig ? <textarea {...rest} {...handlers} /> : <input {...rest} {...handlers} />;
}
