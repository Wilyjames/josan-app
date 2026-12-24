// ============================================================
//  Z1 · F5b (13.12.2026) — KRAFTSTOFF à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien lu).
//  Le MONTANT proposé d'après le trajet planifié n'apparaît qu'à DEUX endroits (décision de Z1, 13.12) :
//   · KraftstoffZwillingPanel — le Leitstand, et SEULEMENT pour le profil principal « kraftstoff » ;
//   · KraftstoffPlanHinweis   — la Kraftstoff-Anfrage du Mitarbeiter, sur SA propre demande.
//  Aucune file, aucune cloche, aucun lien avec la paie : ces composants ne parlent qu'à leur écran.
// ============================================================
import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { useVerbrauchsWochen, VERBRAUCH_REGELN_QK } from "../../kraftstoff/hooks.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../kraftstoff/repository.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js";
import { useFehlendeWege } from "../../kraftstoff/wegeFehlen1224.js"; import { useMeineWoche } from "../../kraftstoff/components/VerbrauchMeineWoche.jsx";
import { modulVerhaltenAn } from "./schalter.js";
import { echterVerbrauch } from "../../kraftstoff/logic.js"; import { fehlendeBelege } from "../../kraftstoff/fehlendeBelege1223.js"; import { infoAn } from "./ressourcenInfo1223.js"; import { heuteIso } from "../../../lib/dates.js";
import { kraftstoffBefund, eigeneAnfrageHinweis, planFahrtVon } from "./kraftstoffZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx"; import { libellDazu } from "../../v2/ansicht/libellen/LibellZeile.jsx"; import { kraftstoffAusAnfragen } from "../../v2/ansicht/libellen/modell.js";

export const KRAFTSTOFF_PROFIL = "kraftstoff";

function LeitstandInnen({ anfragen, transaktionen, fahrzeuge, weeks, mitarbeiter, preisEurL, zuLexoffice, lexofficeZahl = null }) {
  const vw = useVerbrauchsWochen({ weeks: weeks || [], mitarbeiter: mitarbeiter || [], preisEurL, anfragen: anfragen || [], enabled: true }); const stand = useQueryClient().getQueryState(["kraftstoff", "leitstand"]), gelesen = !(stand && stand.data === undefined) && !(leseFehlerFuer(FUELREQ_KEY) && !(anfragen || []).length);   // A4 (23.12) : l'écran ouvre avec un repli vide — pas encore lu, ou lecture tombée : le panneau ne conclut rien
  useFehlendeWege({ anfragen, wochen: vw.wochen });
  const daten = useMemo(() => {
    if (!vw.wochen) return null;
    let fahrzeugVerbrauch;
    try { fahrzeugVerbrauch = echterVerbrauch({ anfragen: anfragen || [], transaktionen: transaktionen || [] }, { preisEurL, fahrzeuge: fahrzeuge || [] }); } catch { fahrzeugVerbrauch = []; }
    return { anfragen: anfragen || [], wochen: vw.wochen, schwelleProzent: vw.regeln && vw.regeln.schwelleProzent, zuLexoffice, fahrzeugVerbrauch, lexofficeZahl, ...(infoAn() ? { heute: heuteIso(), belegeFehlen: fehlendeBelege(anfragen) } : {}) };   // hotfix:chiffres_ressourcen_1215 R3 : le chiffre du Reiter Lexoffice (lu seulement sous la clé)
  }, [vw.wochen, vw.regeln, anfragen, transaktionen, fahrzeuge, preisEurL, zuLexoffice, lexofficeZahl]);
  return <ZwillingBefund an bereit={!!daten && !vw.fehler && gelesen} rechne={kraftstoffBefund} daten={daten} ueber="Zwilling · Kraftstoff" anker="zwilling.kraftstoff" />;
}

/** La porte : clé allumée ET profil principal « kraftstoff ». Aucun autre profil, jamais. */
// eslint-disable-next-line react-refresh/only-export-components -- la porte est lue par le banc (aucun état)
export function kraftstoffPanelSichtbar(drole, an = undefined) {
  return (an === undefined ? modulVerhaltenAn() : !!an) && drole === KRAFTSTOFF_PROFIL;
}

/** Le Leitstand Kraftstoff : profil principal « kraftstoff » seulement (`drole`). */
export default function KraftstoffZwillingPanel({ drole = "", anfragen, transaktionen = null, fahrzeuge = null, weeks, mitarbeiter, preisEurL = null, zuLexoffice = null, lexofficeZahl = null, an = undefined }) {
  const kl = Array.isArray(anfragen) && anfragen.length ? kraftstoffAusAnfragen(anfragen) : null; if (!kraftstoffPanelSichtbar(drole, an)) return libellDazu(null, kl, { ort: "kraftstoff" });   // V2-TERRAIN 3b-2 : concept:v2_libellen_1218 AN → la ligne Kraftstoff (R54) en tête du Leitstand ; AUS : null comme hier
  return libellDazu(<LeitstandInnen anfragen={anfragen} transaktionen={transaktionen} fahrzeuge={fahrzeuge} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL} zuLexoffice={zuLexoffice} lexofficeZahl={lexofficeZahl} />, kl, { ort: "kraftstoff" });
}

function HinweisInnen({ me, name, sd, schichtId, vorschlag }) {
  const mw = useMeineWoche({ me, name, sd });
  const rq = useQuery({ queryKey: VERBRAUCH_REGELN_QK, queryFn: () => kraftstoffRepository.verbrauchRegeln() });
  const h = useMemo(() => eigeneAnfrageHinweis({ plan: planFahrtVon(schichtId, (mw.z && mw.z.fahrten) || []), vorschlag, schwelleProzent: rq.data && rq.data.schwelleProzent }), [mw.z, schichtId, vorschlag, rq.data]);
  return <PlanHinweisZeile h={h} />;
}

/** La ligne elle-même (pure) : le montant du trajet planifié, et « begründen » seulement au-delà du seuil. */
export function PlanHinweisZeile({ h }) {
  if (!h) return null;
  return (
    <div className="kf-vh" data-anker="zwilling.kf-plan-vorschlag" data-begruenden={h.begruenden ? "ja" : "nein"}>
      {tt("Geplanter Weg")}: <b>{h.text}</b>
      {h.begruenden ? <> · <b>{tt(`weicht um mehr als ${h.schwelle}\u00a0% ab — bitte unter „Besonderheit“ kurz begründen.`)}</b></> : <> · {tt("passt, nichts zu begründen.")}</>}
    </div>
  );
}

/** La propre demande du Mitarbeiter : le montant de SON trajet planifié, l'écart à justifier seulement s'il existe. */
export function KraftstoffPlanHinweis({ me, name, sd, schichtId, vorschlag, an = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  if (!ein || !schichtId) return null;
  return <HinweisInnen me={me} name={name} sd={sd} schichtId={schichtId} vorschlag={vorschlag} />;
}
