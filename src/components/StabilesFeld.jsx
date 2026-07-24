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
    onBlur: (e) => { hatFokus.current = false; if (onBlur) onBlur(e); },
    onChange: (e) => {
      letzteEmission.current = e.target.value;
      setLokal(e.target.value);
      if (onChange) onChange(e);
    },
  };
  return mehrzeilig ? <textarea {...rest} {...handlers} /> : <input {...rest} {...handlers} />;
}
