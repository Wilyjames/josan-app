// ============================================================
//  Z1 · F5b (13.12.2026) — TABLEAU C, LIGNE 104 à l'écran : l'Aushang pas lu avant la Schicht, condition au bureau,
//  dans la Bestätigung (unbest), pour l'Einsatzleitung (profil principal Dispo, comme ErsatzZwilling).
//  Clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien lu. Règle : aushangVorSchicht.js.
//  Composant EXTERNE : clé + profil destinataire, sinon null ; INTERNE : les deux lectures du Brett (mêmes clés de
//  requête que useAnschlaege, donc l'invalidation existante les rafraîchit) ; Zeile : présentation pure.
//  Unterweisungen du Team-Chat (20261213730800) : lues sous la racine « team-gruppen-meine » (invalidée par le chemin de la
//  Lesebestätigung côté MA, et par le balayage) ; comptées comme l'Aushang, le genre nommé. Refus, panne ou démo (null) :
//  dites « nicht gemessen », jamais tues.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { isSakraFn } from "../../../lib/lohn.js";
import { anschlaegeRepository, ANSCHLAEGE_QK, LESUNGEN_QK } from "../../anschlaege/repository.js";
import { gruppenServer } from "../../chat/gruppen.js";
import { modulVerhaltenAn } from "./schalter.js";
import { aushangVorSchicht, aushangVorSchichtText, UNTERWEISUNG_NICHT_GEMESSEN, AUSHANG_EMPFAENGER } from "./aushangVorSchicht.js";


const CSS = `
.zvh-avs{display:flex;flex-direction:column;gap:2px;margin:0 0 12px;padding:8px 12px;border-radius:10px;border-left:4px solid var(--st-warn);background:var(--st-warn-fl);min-width:0;box-sizing:border-box}
.zvh-avs[data-ton=rot]{border-left-color:var(--st-gefahr);background:var(--st-gefahr-fl)}
.zvh-avs-ueber{font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--tx-muted)}
.zvh-avs small{font-size:var(--fs-sm);line-height:1.45;overflow-wrap:anywhere}
.zvh-avs small[data-ton=rot]{color:var(--st-gefahr);font-weight:650}
.zvh-avs small[data-ton=orange]{color:var(--st-warn);font-weight:650}
.zvh-avs small.zvh-avs-nicht{color:var(--tx-muted)}
`;

/** Présentation pure : rien quand la liste est vide ou non lue. `unterweisungGemessen` faux → la ligne « nicht gemessen ». */
export function AushangVorSchichtZeile({ liste, unterweisungGemessen = false }) {
  const satz = aushangVorSchichtText(liste);
  if (!satz) return null;
  const ton = liste.some((x) => x.rot) ? "rot" : "orange";
  return (
    <div className="zvh-avs no-print" data-anker="zwilling.aushang-vor-schicht" data-ton={ton} role="status">
      <style>{CSS}</style>
      <span className="zvh-avs-ueber">{tt("Zwilling · Aushang / Unterweisung ohne Lesebestätigung")}</span>
      <small data-anker="zwilling.aushang-vor-schicht.satz" data-ton={ton}>{satz}</small>
      {!unterweisungGemessen && <small className="zvh-avs-nicht" data-anker="zwilling.aushang-vor-schicht.unterweisung">{tt(UNTERWEISUNG_NICHT_GEMESSEN)}</small>}
    </div>
  );
}

const istSakra = (m) => isSakraFn(m && m.funktion);
function Innen({ data, mitarbeiter }) {
  const storeQ = useQuery({ queryKey: ANSCHLAEGE_QK, queryFn: () => anschlaegeRepository.list(), retry: false });
  const lesQ = useQuery({ queryKey: LESUNGEN_QK, queryFn: () => anschlaegeRepository.lesungen(), retry: false });
  const uwQ = useQuery({ queryKey: ["team-gruppen-meine", "unterweisung-offen-buero"], queryFn: () => gruppenServer.unterweisungOffenBuero(), retry: false });
  const unterweisungen = uwQ.isError ? null : uwQ.data;   // refus (42501) ou panne : non mesuré ; démo : null
  const liste = useMemo(() => aushangVorSchicht({ anschlaege: storeQ.data, lesungen: lesQ.data, mitarbeiter, data, istSakra, unterweisungen }), [storeQ.data, lesQ.data, mitarbeiter, data, unterweisungen]);
  return <AushangVorSchichtZeile liste={liste} unterweisungGemessen={Array.isArray(unterweisungen)} />;
}

export function AushangVorSchicht({ data = null, drole = "", an = undefined }) {
  if (!(an === undefined ? modulVerhaltenAn() : !!an) || !AUSHANG_EMPFAENGER.includes(String(drole || ""))) return null;
  if (!data || !Array.isArray(data.weeks)) return null;
  const mitarbeiter = (data.stammdaten && Array.isArray(data.stammdaten.mitarbeiter)) ? data.stammdaten.mitarbeiter : [];
  return <Innen data={data} mitarbeiter={mitarbeiter} />;
}
