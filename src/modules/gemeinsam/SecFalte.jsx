// SecFalte (24.12.2026) : « une page ne fait pas plus de huit écrans au téléphone ».
//  Une section qui règle ou qui informe est fermée sur son titre et son nombre au téléphone ;
//  un toucher l'ouvre. Au bureau : la section de toujours. Rien n'est retiré.
//  `kopf`  : icône, titre, nombre.        `akt`  : le bouton de l'en-tête ; fermé, il attend dans le corps.
//  `offen` : ouverte d'elle-même (un état à voir tout de suite).
//  Le style : styles/listenBox1224.js (.sec-falte).
import React, { useState } from "react";

export const telefonBreit = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(max-width:620px)").matches;

export default function SecFalte({ falte = true, offen = false, kopf, akt = null, children, ...rest }) {
  const [tel] = useState(() => falte && telefonBreit());
  if (tel) return (
    <details className="sec sec-falte" open={offen || undefined} {...rest}>
      <summary className="sec-h">{kopf}</summary>
      {akt && <div className="sec-falte-akt">{akt}</div>}
      {children}
    </details>);
  return (
    <section className="sec" {...rest}>
      <div className="sec-h">{kopf}{akt && <><span className="grow" />{akt}</>}</div>
      {children}
    </section>);
}
