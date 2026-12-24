// S5-LAGE · 24.12.2026 — la bande du haut garde SA hauteur pendant qu'elle se charge, et son fichier part avec celui de l'app.
// Mesuré au téléphone (360, processeur ralenti) : le gabarit d'attente d'un écran entier, posé au-dessus de la Lage, poussait la Lage déjà prête hors de la vue pendant 0,6 à 1,2 s.
// Un échec de chargement : même filet que partout (faul : la Grenze, le rechargement du fichier).
import { useEffect, useState } from "react";
import { faul } from "../../components/FaulerBildschirm.jsx";

const Band = faul(() => import("./ZentraleBand.jsx"), { still: true });
let da = false;
const los = () => Band.vorladen().then(() => { da = true; }, () => { /* montée, elle redemande et la Grenze parle */ });
const unterwegs = typeof document === "undefined" ? null : los();
export default function ZentraleBandTor(p) {
  const [platz, setPlatz] = useState(!da);
  useEffect(() => { let lebt = true; if (platz && unterwegs) unterwegs.then(() => { if (lebt) setPlatz(false); }); return () => { lebt = false; }; }, [platz]);
  return platz ? <div className="no-print" data-platz="" style={{ minHeight: "3.75rem" }}><Band {...p} /></div> : <Band {...p} />;
}
