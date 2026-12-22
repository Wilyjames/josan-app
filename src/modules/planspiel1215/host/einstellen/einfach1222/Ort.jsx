// ============================================================
//  EINSTELLEN EINFACH 1222 — LE BLOC « SUR LE CHEMIN » : les réglages de CE lieu, au plus trois, le reste derrière « Mehr ».
//  Pour toutes les fenêtres (fiches, intérieurs, Abläufe, « Wenn? ») :  <OrtRegler lage={lage} ort="g3" />
//    ort : "g1".."g7" · "bed.<key>" · "prof.<key>" · "proj.<name>" · "abl.<modell>" · "kat.<id>"   (ids du socle)
//  Rien à régler ici : le bloc ne dessine rien (ou `leer`, si donné).
// ============================================================
import { useState } from "react";
import { Knopf } from "../../plan1222/design/Bauteile.jsx";
import { ReglerZeile, Leiste } from "./Regler.jsx";
import { useLage } from "./useLage.js";
import { fuerOrt } from "./auswahl.js";

export function OrtRegler({ lage, ort, titel = "Hier einstellen", leiste = true, leer = null }) {
  useLage(lage);
  const [offen, setOffen] = useState(false);
  const { zuerst, mehr } = fuerOrt(lage.katalog(), ort);
  if (!zuerst.length) return leer;
  return (
    <section className="e22 e22-ort" data-ort-regler={ort} aria-label={titel}>
      {titel ? <h3>{titel}</h3> : null}
      <ul className="e22-reglerliste">{(offen ? [...zuerst, ...mehr] : zuerst).map((r) => <ReglerZeile key={r.id} lage={lage} regler={r} />)}</ul>
      {mehr.length ? <Knopf art="still" aria-expanded={offen} onClick={() => setOffen(!offen)}>{offen ? "Weniger zeigen" : `Mehr (${mehr.length})`}</Knopf> : null}
      {leiste ? <Leiste lage={lage} /> : null}
    </section>
  );
}
