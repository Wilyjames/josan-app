// MA-TELEFON · 25.12.2026 (ordre du Chef : les écrans cachés reviennent) — « Meine Angaben » dans « Meine Daten » du profil.
// Les lignes du 02.11. (App.jsx, MaProfil) : son nom, ce qui manque, ses absences validées, ses jours déclarés. Le calcul est
// celui d'avant (`meineAngaben`) ; ni note ni rang. Ses titres et ses heures ont leur place : « Meine Nachweise » et « Stunden ».
import { Fragment } from "react";
import { tt } from "../../i18n.js";
import { anzeigeTag } from "../../lib/dates.js";
import { meineAngaben, planungsKontext } from "../einsatzsteuerung/logic.js";

export function angabenVon({ me, stammdaten, qualis, antraege, verf, heute = new Date() }) { // eslint-disable-line react-refresh/only-export-components
  try { return meineAngaben(planungsKontext({ stammdaten, qualis, antraege, verfuegbarkeit: verf }), me, { heute }); } catch { return null; }
}

export default function MeineAngaben({ me, stammdaten = null, qualis = null, antraege = null, verf = null }) {
  if (!me) return null;
  const a = angabenVon({ me, stammdaten, qualis, antraege, verf });
  const tage = (a && a.verfuegbarTage) || [];
  const gern = tage.filter((v) => v.wunsch).length, nicht = tage.length - gern;
  const zeilen = !a ? [] : [
    ...(a.luecken || []).map((l) => [l.text, l.fix]),
    ...(a.abwesenheiten || []).map((ab) => [ab.art, `${anzeigeTag(ab.von)}${ab.bis && ab.bis !== ab.von ? ` – ${anzeigeTag(ab.bis)}` : ""}`]),
    ...(gern ? [["Tage möchte arbeiten", String(gern)]] : []),
    ...(nicht ? [["Tage nicht verfügbar", String(nicht)]] : []),
  ];
  return (
    <div className="mx-kv" data-anker="ma-profil-angaben">
      <span>{tt("Name")}</span><b>{me.name}</b>
      {zeilen.map(([wort, wert], i) => <Fragment key={i}><span>{tt(wort)}</span><b>{tt(wert)}</b></Fragment>)}
    </div>);
}
