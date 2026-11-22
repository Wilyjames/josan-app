// ============================================================
//  22.11.2026 · M3.w11d — lohn:gruppe_maid_1122 : le signal « Nicht zugeordnet » du Lohn-Monat.
//  Sous AN, liste ce que la clé ne range à aucune fiche (sans maId, nom partagé) : Anträge, retenues, Schichten ;
//  à part (w11d3), les retenues d'une fiche SANS ligne de paie ce mois (« Abzug ohne Lohnzeile im Monat »).
//  Rien de cela n'est payé ni retenu ; le signal le dit. AUS, ou rien d'ouvert : rien (aucun nœud).
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { isoDay } from "../../../lib/dates.js";
import { lohnUngeklaert } from "../lohnUngeklaert.js";

const tag = (d) => (d instanceof Date ? isoDay(d) : String(d || "").slice(0, 10));

export default function LohnUngeklaertSignal({ sd, monat, antraege, einsaetze, res, konfig, statusMap }) {
  const u = useMemo(() => lohnUngeklaert({ sd, monat, antraege, einsaetze, res, konfig, statusMap }),
    [sd, monat, antraege, einsaetze, res, konfig, statusMap]);
  if (!u) return null;
  const ohneId = u.antraege.length || u.abzuege.length || u.schichten.length, ohneZeile = u.abzuegeOhneZeile.length;
  if (!ohneId && !ohneZeile) return null;
  const betraege = (liste) => liste.map((x) => `${x.name} · ${x.bezeichnung ? tt(x.bezeichnung) + " " : ""}${euro(x.betrag)}`).join(" ; ");
  return (
    <div className="hint" data-testid="lohn-ungeklaert" data-anker="lohn.ungeklaert" role="status">
      {ohneId > 0 && <><b>⚠ {tt("Nicht zugeordnet — gleicher Name, ohne Mitarbeiter-ID")}</b>
      <div>{tt("Diese Einträge werden weder bezahlt noch abgezogen, bis die Mitarbeiter-ID gesetzt ist.")}</div></>}
      {u.antraege.length > 0 && <div data-testid="lohn-ungeklaert-antraege">{tt("Anträge")}: {u.antraege.map((a) => `${a.name} · ${tt(a.typ || "")} ${tag(a.von)}${a.bis && a.bis !== a.von ? "–" + tag(a.bis) : ""}`).join(" ; ")}</div>}
      {u.abzuege.length > 0 && <div data-testid="lohn-ungeklaert-abzuege">{tt("Abzüge")}: {betraege(u.abzuege)}</div>}
      {u.schichten.length > 0 && <div data-testid="lohn-ungeklaert-schichten">{tt("Schichten")}: {u.schichten.map((e) => `${e.name} · ${tag(e.date)}`).join(" ; ")}</div>}
      {ohneZeile > 0 && <div data-testid="lohn-ungeklaert-ohne-zeile"><b>⚠ {tt("Abzug ohne Lohnzeile im Monat")}</b>
        <div>{tt("Diese Abzüge werden weder bezahlt noch abgezogen, solange der Mitarbeiter in diesem Monat keine Lohnzeile hat.")}</div>
        <div>{tt("Abzüge")}: {betraege(u.abzuegeOhneZeile)}</div></div>}
    </div>
  );
}
