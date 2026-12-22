// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM — sous « Was wäre, wenn? » : les questions du Chef qui ouvrent un moteur DÉJÀ là (audit §6). Aucun calcul ici.
//  Un moteur de plus = une ligne de FRAGEN ({ id, frage, kurz, Teil }) : aucune question sans moteur n'est montrée.
//  La question ouverte vit dans `merk` (l'hôte repeint le tiroir). Clé planspiel:plan_konzept_1222 (l'hôte ne monte ceci que clé AN).
// ============================================================
import { lazy, Suspense, useState } from "react";
const Zwilling = lazy(() => import("./Zwilling.jsx"));
const GanzeWoche = lazy(() => import("../simkern/GanzeWoche.jsx"));

const FRAGEN = [
  { id: "kombination", frage: "Beste Kombination", kurz: "Was rettet jetzt am meisten?", Teil: () => <Zwilling nur={["vorschlag"]} /> },
  { id: "ziel", frage: "Ziel rückwärts", kurz: "Was muss passieren, damit es hält?", Teil: ({ ziel }) => <Zwilling nur={["umkehren"]} ziel={ziel || "woche"} /> },
  { id: "alles", frage: "Reicht es für alles?", kurz: "Geht die ganze Woche auf?", Teil: () => <GanzeWoche /> },
  { id: "schwach", frage: "Wo sind wir verwundbar?", kurz: "Wer oder was darf nicht ausfallen?", Teil: () => <Zwilling nur={["schwach"]} /> },
];

export default function WennFragen({ merk = {}, ziel = null, fragen = FRAGEN }) {
  const [offen, setOffen0] = useState(merk.planFrage || null), setOffen = (id) => { merk.planFrage = id; setOffen0(id); };
  const F = fragen.find((f) => f.id === offen);
  return <div className="we-gruppe" data-wenn-fragen="">
    <h3>Frag den Plan</h3>
    <div className="we-fragen" role="group" aria-label="Frag den Plan">{fragen.map((f) => <button key={f.id} type="button" className="we-frage" data-plan-frage={f.id} aria-pressed={offen === f.id} onClick={() => setOffen(offen === f.id ? null : f.id)}><b>{f.frage}</b><span>{f.kurz}</span></button>)}</div>
    {F ? <Suspense fallback={<p role="status">Wird geladen …</p>}><F.Teil key={F.id} ziel={ziel} /></Suspense> : null}
  </div>;
}
