// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — la pastille « Lexoffice » d'un Tankbeleg geprüft (Leitstand · Belege).
//  Rendue seulement sous la clé client kraftstoff:lexoffice_status_1201 (le parent ne la monte pas sous AUS).
//  Lit le cache partagé (lexofficeStatus.js), le rafraîchit au montage ; rien pour un Beleg sans ligne de suivi.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { lexofficeAnzeige, lexofficeKarte, lexofficeZeilenLaden } from "../lexofficeStatus.js";

export default function LexofficeStatus({ belegId }) {
  const [karte, setKarte] = useState(() => lexofficeKarte());
  useEffect(() => {
    let lebt = true;
    lexofficeZeilenLaden().then((k) => { if (lebt) setKarte(k); }).catch(() => {});
    return () => { lebt = false; };
  }, []);
  const a = lexofficeAnzeige(karte && karte.get(belegId));
  if (!a) return null;
  return (<>
    {" "}<span className={"kf-chip " + a.farbe} data-anker="kraftstoff.lexoffice-status" data-wert={a.farbe}>{tt(a.text)}</span>
    {a.geaendert && <>{" "}<span className="kf-chip orange" data-anker="kraftstoff.lexoffice-betrag-geaendert">{tt(a.geaendert)}</span></>}
  </>);
}
