// 08.11.2026 · KOMM-DESIGN-9 — B5 : l'entrée « Markieren » / « Markierung entfernen » du menu d'un message (bulle du fil).
// Sous Nur-Ansicht (nurLesen, défaut) ou pour un message sans source connue (Termin, Umfrage) : rien.
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { Ic } from "./kommTeile.jsx";
import { markiertQuelle, markiertBekannt, markiertUmschalten } from "./markiert.js";

export default function MarkierenEintrag({ roh, nurLesen = true, onFertig = () => {}, toast = null }) {
  const quelle = nurLesen ? null : markiertQuelle(roh);
  const [an, setAn] = useState(null);
  useEffect(() => {
    if (!quelle) return undefined;
    let weg = false;
    markiertBekannt({ nurLesen }).then((s) => { if (!weg) setAn(s.has(quelle + ":" + roh.id)); });
    return () => { weg = true; };
  }, [quelle, roh, nurLesen]);
  if (!quelle || an === null) return null;
  const tun = async () => {
    onFertig();
    try { await markiertUmschalten(roh, !an, { nurLesen }); if (toast) toast(tt(an ? "Markierung entfernt" : "Markiert")); }
    catch (e) { if (toast) toast(tt((e && e.message) || "Nicht gespeichert"), "err"); }
  };
  return <button type="button" className="mi" onClick={tun} data-anker="team.markieren"><Ic n="star" />{tt(an ? "Markierung entfernen" : "Markieren")}</button>;
}
