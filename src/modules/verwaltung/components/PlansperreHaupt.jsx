// ============================================================
//  23.12.2026 (ordre du Chef) — « Plansperre: aus / ein », en haut de l'écran
//  « PLANSPERRE — JE FUNKTION », et UNE phrase : ce qui est activé, combien de
//  personnes sont bloquées aujourd'hui, combien le seraient dans 30 jours.
//  Le bouton : pour qui règle déjà la Sperrregel (`darfDokumentRegel`) ; les autres lisent.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { darfDokumentRegel } from "../../../lib/roles.js";
import { medizinStand } from "../medizinUrteil.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { VERWALTUNG_KEY, PERSONALAKTE_KEY } from "../repository.js";
import { hauptSatz, personen, sperrendeTypen } from "../plansperreSatz1223.js";
import { plansperreHauptAn, PLANSPERRE_HAUPT_SCHALTER } from "../plansperreHaupt1223.js";
import { plansperreHauptSetzen, HAUPT_FEHLER } from "../plansperreHauptSetzen1223.js";
import { sperrVorschau } from "../plansperreLage.js";

const TAGE = 30;

export default function PlansperreHaupt({ typen = [], mitarbeiter = [], maDokumente = [], maFunktionen = null, einstellungen = null, rolle = "", toast, rpc = undefined }) {
  const [an, setAn] = useState(plansperreHauptAn);
  const [laeuft, setLaeuft] = useState(false);
  const sdWeg = useLeseFehler("app:stammdaten"), vwWeg = useLeseFehler([VERWALTUNG_KEY, PERSONALAKTE_KEY]), ungelesen = (!!sdWeg && !mitarbeiter.length) || (!!vwWeg && !maDokumente.length);   // C4 23.12 : « Heute gesperrt: 0 Personen », personne ne l'a compté ; l'interrupteur attend aussi
  const darf = darfDokumentRegel(rolle);
  const takt = medizinStand();   // la réponse du serveur médical refait le compte
  const { heute, spaeter, stufen } = useMemo(() => { void takt;
    const basis = { mitarbeiter, maDokumente, dokumentTypen: typen, maFunktionen, einstellungen };
    return { heute: sperrVorschau(basis), spaeter: sperrVorschau({ ...basis, inTagen: TAGE }), stufen: sperrendeTypen(typen, einstellungen) };
  }, [mitarbeiter, maDokumente, typen, maFunktionen, einstellungen, takt]);

  const umlegen = async () => {
    if (laeuft || !darf) return;
    const neu = !an;
    const ja = await frage(neu
      ? { titel: tt("Plansperre einschalten?"), text: `${tt("Heute werden gesperrt")}: ${personen(heute.gesperrt.length)}.`,
        details: heute.gesperrt.length ? `${heute.gesperrt.slice(0, 12).join(", ")}${heute.gesperrt.length > 12 ? " …" : ""}` : "", gefahr: true, okLabel: tt("Einschalten") }
      : { titel: tt("Plansperre ausschalten?"), text: tt("Danach sperrt kein Nachweis mehr jemanden: weder im Wochenplan noch beim Senden. Abgelaufene Nachweise bleiben als Erinnerung sichtbar."),
        gefahr: true, okLabel: tt("Ausschalten") });
    if (ja !== true) return;
    setLaeuft(true);
    const r = await plansperreHauptSetzen(neu, rpc ? { rpc } : undefined);
    if (r.ok) setAn(r.an);
    if (toast) { if (r.ok) toast("✓ " + tt(r.an ? "Plansperre ist ein" : "Plansperre ist aus")); else toast(tt(HAUPT_FEHLER[r.grund]), "err"); }
    setLaeuft(false);
  };

  return (
    <div data-testid="plansperre-haupt" data-anker="verwaltung.plansperre-haupt" data-schalter={PLANSPERRE_HAUPT_SCHALTER} style={{ marginBottom: "var(--sp-2)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)" }}>
        <b style={{ fontWeight: "var(--fw-text)" }}>{tt("Plansperre")}: {tt(an ? "ein" : "aus")}</b>
        {darf && <button type="button" className="btn-ghost sm" disabled={laeuft || ungelesen} title={ungelesen ? tt("Mitarbeiter oder Dokumente sind gerade nicht geladen.") : laeuft ? tt("Wird gerade umgestellt.") : ""} data-testid="plansperre-haupt-knopf" onClick={umlegen}>
          {tt(an ? "Ausschalten" : "Einschalten")}</button>}
      </div>
      <div className="hint" role="status" data-testid="plansperre-haupt-satz">{ungelesen ? tt("Mitarbeiter oder Dokumente sind gerade nicht geladen. Wie viele Personen gesperrt sind, steht hier danach.") : hauptSatz({ an, ...stufen, heute, spaeter })}</div>
    </div>
  );
}
