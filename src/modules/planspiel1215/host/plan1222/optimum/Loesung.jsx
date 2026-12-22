// PLANSPIEL · PLAN 1222 · OPTIMUM — « Beste Kombination » dans la fiche d'une Schicht qui ne tient pas : `schichtId` = « weekTag|bloc|jour ».
// Un bouton ; le calcul ne part qu'au clic. Pour DINGE ou toute autre fiche : <Loesung schichtId={…} zurStadt={…} />.
import { lazy, Suspense, useState } from "react";
import { Knopf, Gesten } from "../design/Bauteile.jsx";
const Zwilling = lazy(() => import("./Zwilling.jsx"));
export default function Loesung({ schichtId, zurStadt = null }) {
  const [an, setAn] = useState(false);
  if (!/^[^|]+\|\d+\|\d+$/.test(String(schichtId || ""))) return null;
  return <div data-optimum-loesung="">{an ? <Suspense fallback={<p role="status">Wird geladen …</p>}><Zwilling key={schichtId} nur={["umkehren"]} ziel={`schicht:${schichtId}`} zurStadt={zurStadt} /></Suspense>
    : <Gesten><Knopf art="haupt" data-geste="optimum-loesung" onClick={() => setAn(true)}>Beste Kombination suchen</Knopf></Gesten>}</div>;
}
