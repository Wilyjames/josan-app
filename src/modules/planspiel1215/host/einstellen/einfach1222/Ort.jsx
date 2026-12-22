// ============================================================
//  EINSTELLEN EINFACH 1222 — LE BLOC « SUR LE CHEMIN » : les réglages de CE lieu, au plus trois, le reste derrière « Mehr ».
//  Pour toutes les fenêtres (fiches, intérieurs, Abläufe, « Wenn? ») :  <OrtRegler lage={lage} ort="g3" />
//    ort : "g1".."g7" · "bed.<key>" · "prof.<key>" · "proj.<name>" · "abl.<modell>" · "kat.<id>"   (ids du socle)
//  Rien à régler ici : le bloc ne dessine rien (ou `leer`, si donné).
// ============================================================
import { useEffect, useState } from "react";
import { Knopf } from "../../plan1222/design/Bauteile.jsx";
import { ReglerZeile, Leiste } from "./Regler.jsx";
import { useLage } from "./useLage.js";
import { ortWahl } from "./auswahl.js";

export function OrtRegler({ lage, ort, titel = "Hier einstellen", leiste = true, erst = null, leer = null }) {
  useLage(lage);
  const [offen, setOffen] = useState(false);
  useEffect(() => { lage.porten.oeffnen?.(); }, [lage]);
  // `erst` : ce réglage reste en tête, même une fois enregistré (la ligne qu'on vient de toucher ne saute pas)
  const wahl = ortWahl(lage.porten, ort, 999).zuerst, alle = erst ? [...wahl.filter((r) => r.id === erst), ...wahl.filter((r) => r.id !== erst)] : wahl, zuerst = alle.slice(0, 3), mehr = alle.slice(3);
  if (!zuerst.length) return leer;
  return (
    <section className="e22 e22-ort" data-e22-ort-regler={ort} aria-label={titel}>
      {titel ? <h3>{titel}</h3> : null}
      <ul className="e22-reglerliste">{(offen ? [...zuerst, ...mehr] : zuerst).map((r) => <ReglerZeile key={r.id} lage={lage} regler={r} />)}</ul>
      {mehr.length ? <Knopf art="still" aria-expanded={offen} onClick={() => setOffen(!offen)}>{offen ? "Weniger zeigen" : `Mehr (${mehr.length})`}</Knopf> : null}
      {leiste ? <Leiste lage={lage} /> : null}
    </section>
  );
}
