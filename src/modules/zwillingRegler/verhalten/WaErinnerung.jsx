// ============================================================
//  Z1 · F5b (13.12.2026) — ÉCRAN WHATSAPP (« wa ») : la relance au bon moment (clé zwilling:modul_verhalten_1213 ;
//  AUS : aucun nœud, aucune lecture — le composant intérieur, qui lit, n'est jamais monté).
//  La relance elle-même reste à son seul écran (« Wer hat nicht bestätigt », 07.10.2026) : l'action y mène.
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../../lib/storage.js";
import { useUnbestaetigt } from "../../bestaetigung/hooks.js";
import { modulVerhaltenAn } from "./schalter.js";
import { erinnerungBefund } from "./erinnerungZeitpunkt.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

const rechne = (d) => erinnerungBefund(d);

function Innen({ week, waState, go, conf2, jetzt }) {
  const ub = useUnbestaetigt(week, { waState });
  const q = useQuery({ queryKey: ["bestaetigung", "zwilling-verhalten", "conf2"], queryFn: () => sGet("state:conf2", {}), enabled: conf2 === undefined, staleTime: 60000 });
  const daten = conf2 !== undefined ? conf2 : q.data;
  return (
    <ZwillingBefund an rechne={rechne} bereit={daten !== undefined && !ub.laedt} anker="zwilling.wa-erinnerung" ueber="Zwilling · Erinnerung zum richtigen Zeitpunkt"
      daten={{ zeilen: ub.zeilen, conf2: daten || {}, monday: week && week.monday, jetzt: jetzt ? new Date(jetzt) : new Date(), waehlen: typeof go === "function" ? () => go("unbest") : null }} />
  );
}

/** `an`, `conf2`, `jetzt` : bancs et scènes. */
export default function WaErinnerung({ week, waState, go, an = undefined, conf2 = undefined, jetzt = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  if (!ein || !week) return null;
  return <Innen week={week} waState={waState} go={go} conf2={conf2} jetzt={jetzt} />;
}
