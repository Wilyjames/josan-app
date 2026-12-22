// EINSTELLEN EINFACH 1222 — le contenu de <Hier/> (chargé par import(), clé AN) : le premier lieu qui a quelque chose à régler.
import { useEffect } from "react";
import { lageVon } from "./montage.js";
import { useLage } from "./useLage.js";
import { ortWahl } from "./auswahl.js";
import { OrtRegler } from "./Ort.jsx";

function Da({ lage, orte, alle, titel, leer }) {
  useLage(lage);
  useEffect(() => { lage.porten.oeffnen?.(); }, [lage]);
  const da = orte.filter((o) => ortWahl(lage.porten, o).zuerst.length), zeigen = alle ? da : da.slice(0, 1);
  if (!zeigen.length) return leer;
  return zeigen.map((o, i) => <OrtRegler key={o} lage={lage} ort={o} titel={i ? "" : titel} leiste={i === zeigen.length - 1} />);
}
export default function OrtHier({ orte, alle = false, titel = "Hier einstellen", leer = null }) {
  const app = typeof window !== "undefined" ? window.PL_APP : null, lage = app && !(app.zeit && app.zeit.jetzt === false) ? lageVon(app) : null;   // hors « Jetzt » : lecture seule
  return lage && orte.length ? <Da lage={lage} orte={orte} alle={alle} titel={titel} leer={leer} /> : leer;
}
