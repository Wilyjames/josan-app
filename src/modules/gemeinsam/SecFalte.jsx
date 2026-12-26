// SecFalte (24.12.2026) : « une page ne fait pas plus de huit écrans au téléphone ».
//  Une section qui règle ou qui informe se ferme d'un toucher sur son titre au téléphone ; elle est OUVERTE d'elle-même
//  (Chef, 24.12. : « tu me les remets » : aucun écran ne commence fermé). Au bureau : la section de toujours. Rien n'est retiré.
//  `kopf`  : icône, titre, nombre.        `akt`  : le bouton de l'en-tête ; fermé, il attend dans le corps.
//  `zahl`  : le nombre, quand le titre ne le porte pas ; dit seulement sur la section fermée.
//  `offen` : faux pour qu'elle commence fermée ; seulement sur demande du Chef.
//  Le style : styles/listenBox1224.js (.sec-falte).
import React, { useState } from "react"; import { ttSatz } from "../../i18n.js"; import { secIkone } from "./SecIkone.jsx"; import "../../lib/boxMehr.js";

export const telefonBreit = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(max-width:620px)").matches;

export default function SecFalte({ falte = true, offen = true, kopf, zahl = null, akt = null, children, ...rest }) {
  const [tel] = useState(() => falte && telefonBreit());
  if (tel) return (
    <details className="sec sec-falte" open={offen || undefined} {...rest}>
      <summary className="sec-h">{kopf}{zahl != null && <span className="sec-act"><span className="wchip slate">{zahl}</span></span>}</summary>
      {akt && <div className="sec-falte-akt">{akt}</div>}
      {children}
    </details>);
  return (
    <section className="sec" {...rest}>{/* le corps « sec-b » est posé par l'appelant */}
      <div className="sec-h">{kopf}{akt && <><span className="grow" />{akt}</>}</div>
      {children}
    </section>);
}

/** La `Sec` d'App.jsx (mêmes noms), avec `falte` : vrai, ou le nombre à dire sur la section fermée ; `ganz` : la liste est entière, elle ne défile pas dans sa carte. */
export function SecZu({ n, t, sub, actions = null, anker, falte = true, ganz = false, children }) {
  return (
    <SecFalte data-ganz={ganz ? "" : undefined} falte={!!falte} zahl={typeof falte === "string" ? falte : null} data-anker={anker || undefined}
      kopf={<><span className="sec-n">{secIkone(n)}</span><span className="sec-t">{ttSatz(t)}</span></>} akt={actions ? <span className="sec-act">{actions}</span> : null}>
      {sub && <div className="sec-sub">{ttSatz(sub)}</div>}<div className="sec-b">{children}</div>
    </SecFalte>);
}
