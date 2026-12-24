// 24.12.2026 — wer im Vorjahr zu viel Urlaub genommen hat : Name, Tage, « Von 2027 abziehen » und « Rückgängig ». Geschrieben wird durch die Tür des Formulars
//  (`urlaubSpeichern`), mit derselben Spur im Verlauf. Wer das Konto nicht ändern darf, liest nur.
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { luAn, LU_SCHALTER } from "../../abwesenheit/luSchalter.js";
import { urlaubOpJeton } from "../urlaubOp.js";
import { zahl } from "../urlaubVoraus1223.js";
import { kannAbziehen, zuVielGenommen, zuVielSatz } from "../urlaubZuViel1224.js";

export default function UrlaubZuViel({ vw = {}, mitarbeiter = [], now = new Date(), kontoOpts = () => ({}), faktenDa = false, wacheFehler = null, toast, akteur }) {
  const [laeuft, setLaeuft] = useState("");
  const liste = luAn(LU_SCHALTER.JAHRESWECHSEL) && faktenDa ? zuVielGenommen({ mitarbeiter, urlaubKonto: vw.urlaubKonto, now, kontoOpts }) : [];
  if (!liste.length) return null;
  const jahr = now.getFullYear(), darf = !wacheFehler && !!vw.urlaubSpeichern && kannAbziehen();
  const setze = async (z, uebertrag) => {
    if (laeuft) return; setLaeuft(z.ma.id); const k = vw.urlaubKonto[z.ma.id];
    try {
      const basis = { anspruch: k.anspruch ?? "", genommen: +k.genommen || 0, uebertrag: +k.uebertrag || 0, ...(luAn(LU_SCHALTER.OP_GEDAECHTNIS) ? { opsNr: +k.urlaubOpsNr || 0 } : {}) };
      const erg = await vw.urlaubSpeichern(z.ma.id, { anspruch: k.anspruch ?? "", genommen: basis.genommen, uebertrag, jahr, basis, ...(luAn(LU_SCHALTER.OP_ID_EINMAL) ? { opId: urlaubOpJeton() } : {}) }, (verlaufAkteur() && verlaufAkteur().name) || akteur || null);
      if (toast) toast(erg && +erg.uebertrag === uebertrag ? `✓ ${z.ma.name}: ${zahl(z.tage)} ${tt(z.tage === 1 ? "Tag" : "Tage")} ${tt(uebertrag < 0 ? "abgezogen" : "nicht mehr abgezogen")}` : tt("Das Konto hat sich inzwischen geändert. Bitte noch einmal ansehen."), erg && +erg.uebertrag === uebertrag ? undefined : "warn");
    } catch (e) { if (toast) toast(tt(e.message), "err"); } finally { setLaeuft(""); }
  };
  return (
    <div className="hint no-print" role="status" style={{ marginTop: 10 }} data-testid="urlaub-zu-viel" data-anker="urlaub.zu-viel">
      <b>{zuVielSatz(liste.length, jahr - 1, tt)}</b>
      <div>{tt("Diese Tage werden nicht von selbst abgezogen.")}{liste.some((z) => !z.gebucht) && <> {tt("Abziehen geht nach dem Jahreswechsel.")}</>}</div>
      {liste.map((z) => (
        <div key={z.ma.id} data-testid="urlaub-zu-viel-zeile" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 6 }}>
          <span style={{ flex: "1 1 180px" }}>{z.ma.name} · {zahl(z.tage)} {tt(z.tage === 1 ? "Tag" : "Tage")}{z.abgezogen && <> · {tt("abgezogen")}</>}</span>
          {darf && z.gebucht && <button type="button" className="btn-ghost sm" disabled={!!laeuft} title={laeuft ? tt("Wird gespeichert …") : ""} onClick={() => setze(z, z.abgezogen ? 0 : z.ziel)}>{z.abgezogen ? tt("Rückgängig") : `${tt("Von")} ${jahr} ${tt("abziehen")}`}</button>}
        </div>))}
    </div>);
}
