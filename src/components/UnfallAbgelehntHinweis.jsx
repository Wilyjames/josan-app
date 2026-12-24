// ============================================================
//  MA-TELEFON · 24.12.2026 — UNE UNFALLMELDUNG REFUSÉE APRÈS COUP SE DIT.
//  Écrite sans réseau, elle part seule au retour. Si le serveur la refuse alors, elle reste sur le téléphone avec sa raison,
//  mais seule la feuille « Unfall » la montrait : la personne croyait son accident déclaré. Ici : une ligne, sans aucun
//  détail de l'accident, tant qu'il en reste une. Rien ne se charge quand rien n'attend ; seul le compte connecté est lu.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { C } from "../styles.js";
import { UNFALL_LISTE_EREIGNIS, unfallLiegtHier } from "../modules/arbeitsunfall/warteschlange.js";

export const UNFALL_ABGELEHNT_TEXT = "Sie liegt nur auf diesem Telefon, im Büro weiß noch niemand davon. Öffne Team und dann Unfall: dort steht der Grund. Oder ruf die Einsatzleitung an.";
const laden = () => import("../modules/arbeitsunfall/repository.js").then((m) => m.arbeitsunfallRepository.wartende());

export default function UnfallAbgelehntHinweis({ lesen = laden }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let lebt = true;
    const pruefen = () => {
      if (!unfallLiegtHier()) return setN(0);
      return lesen().then((l) => { if (lebt) setN(l.filter((e) => e.fehler).length); }).catch(() => {});
    };
    pruefen(); window.addEventListener(UNFALL_LISTE_EREIGNIS, pruefen);
    return () => { lebt = false; window.removeEventListener(UNFALL_LISTE_EREIGNIS, pruefen); };
  }, [lesen]);
  if (!n) return null;
  return (
    <div className="off-leiste no-print" role="alert" data-testid="unfall-abgelehnt-hinweis" style={{ background: C.red, flexWrap: "wrap" }}>
      <span className="off-punkt" />
      <b>{tt("Unfallmeldung nicht angenommen")}</b>
      <span style={{ flex: "1 1 100%", whiteSpace: "normal" }}>{tt(UNFALL_ABGELEHNT_TEXT)}</span>
    </div>
  );
}
