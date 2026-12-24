// S5-LAGE · 24.12.2026 — pendant « wird geladen », au bureau : les premières choses de « Bei dir », dès que le serveur les a dites. Clé josan:zwilling_eins_1223 (LAGE_ERSTE la juge ; éteinte : rien).
// Mesuré au téléphone (360, processeur ralenti) : la liste est lue à 1,4-1,7 s, la Lage ne se dessine qu'à 3 s. AUCUNE lecture de plus : la première lecture de la Lage (lageErste.js), celle que l'écran prend aussi.
// Jamais un nombre : il n'est sûr qu'une fois le plan lu (kern/bestand.js). Seulement si l'ouverture mène à la Lage, et dans le vrai monde. Rien à montrer, ou pas lu : l'écran d'hier.
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { START_BUERO } from "../../lib/startAnzeige1224.js";
import { startZeilen } from "./startZeilen1224.js";

/** Sans hauteur dans la colonne : le logo ne bouge pas quand les lignes arrivent. */
const RAHMEN = { position: "relative", width: 0, height: 0, marginTop: "-1.125rem" };
const BLOCK = { position: "absolute", top: "1.75rem", left: 0, transform: "translateX(-50%)", width: "min(24rem, calc(100vw - 2.5rem))", letterSpacing: "normal", textTransform: "none", lineHeight: 1.35, color: "var(--nacht-creme)" };
const ZEILE = { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" };
export default function StartLage({ drole }) {
  const [z, setZ] = useState([]);
  useEffect(() => { let lebt = true; startZeilen(drole).then((x) => { if (lebt && x.length) setZ(x); }); return () => { lebt = false; }; }, [drole]);
  if (!z.length) return null;
  return (
    <div style={RAHMEN}><div className="boot-sub" data-anker="start.lage" role="status" style={BLOCK}>
      <b>{tt("Zuerst bei dir")}</b>
      {z.map((e) => <div key={e.id} style={{ marginTop: ".625rem" }}><div style={ZEILE}>{tt(e.was)}</div>{e.dazu ? <div style={{ ...ZEILE, opacity: 0.72 }}>{tt(e.dazu)}</div> : null}</div>)}
    </div></div>
  );
}
START_BUERO.Zeigen = StartLage;
