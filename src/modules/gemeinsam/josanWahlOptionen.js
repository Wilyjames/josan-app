// ============================================================
//  CLAUSE 459 — LIRE DES `<option>` COMME UN `<select>` LES LIT.
//
//  Cette fonction vit à part de `JosanWahl.jsx` pour une raison de la maison :
//  un fichier de composant n'exporte que des composants, sinon le
//  rafraîchissement à chaud perd le fil. Elle porte pourtant la promesse
//  entière du remplacement des 294 listes natives, et c'est elle que le banc
//  juge.
// ============================================================
import React from "react";

/** Les `<option>` passés en enfants, lus comme des données. Exportée pour
 *  que le banc juge la lecture elle-même : c'est elle qui porte la promesse
 *  « exactement ce que prend un select ». */
export function optionenVon(children) {
  const aus = [];
  React.Children.forEach(children, (k) => {
    if (!k || typeof k !== "object" || k.type !== "option") return;
    const p = k.props;   // un élément React porte toujours ses props
    const text = typeof p.children === "string" ? p.children
      : Array.isArray(p.children) ? p.children.filter((x) => typeof x === "string" || typeof x === "number").join("")
        : p.children == null ? "" : String(p.children);
    aus.push({
      wert: p.value !== undefined ? String(p.value) : text,
      text: String(text),
      gesperrt: !!p.disabled,
    });
  });
  return aus;
}
