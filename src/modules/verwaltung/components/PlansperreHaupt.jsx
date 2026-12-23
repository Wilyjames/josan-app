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
import { medizinStand } from "../medizinUrteil.js";
import { hauptSatz, personen, sperrendeTypen } from "../plansperreSatz1223.js";
import { plansperreHauptAn, PLANSPERRE_HAUPT_SCHALTER } from "../plansperreHaupt1223.js";
import { plansperreHauptSetzen, HAUPT_FEHLER } from "../plansperreHauptSetzen1223.js";
import { sperrVorschau } from "../plansperreLage.js";
import { VERWALTUNG_KEY, PERSONALAKTE_KEY } from "../repository.js";
import { useLeseFehler } from "../../../lib/leseFehlerHook.js";
import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";

const QUELLEN = [VERWALTUNG_KEY, PERSONALAKTE_KEY, "app:stammdaten"];

const TAGE = 30;

export default function PlansperreHaupt({ typen = [], mitarbeiter = [], maDokumente = [], maFunktionen = null, einstellungen = null, rolle = "", toast, rpc = undefined }) {
  const [an, setAn] = useState(plansperreHauptAn);
  const [laeuft, setLaeuft] = useState(false);
  const gefallen = !!useLeseFehler(QUELLEN) && !(mitarbeiter.length && maDokumente.length);   // Typen, Nachweise oder Personen nicht gelesen : « gesperrt: 0 Personen » hätte niemand gezählt ; ein früherer Stand zählt weiter, sonst wartet der Schalter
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
      ? { titel: tt("Plansperre einschalten?"), text: gefallen ? tt("Wie viele Personen heute gesperrt werden, ist gerade nicht gelesen.") : `${tt("Heute werden gesperrt")}: ${personen(heute.gesperrt.length)}.`,
        details: !gefallen && heute.gesperrt.length ? `${heute.gesperrt.slice(0, 12).join(", ")}${heute.gesperrt.length > 12 ? " …" : ""}` : "", gefahr: true, okLabel: tt("Einschalten") }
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
        <b>{tt("Plansperre")}: {tt(an ? "ein" : "aus")}</b>
        {darf && <button type="button" className="btn-ghost sm" disabled={laeuft || gefallen} title={ungelesen ? tt("Mitarbeiter oder Dokumente sind gerade nicht geladen.") : laeuft ? tt("Wird gespeichert …") : ""} data-testid="plansperre-haupt-knopf" onClick={umlegen}>
          {tt(an ? "Ausschalten" : "Einschalten")}</button>}
      </div>
      {gefallen ? <LeseFehlerHinweis quelle={QUELLEN} className="hint" text={tt("Gerade nicht gelesen: wie viele Personen gesperrt sind, steht hier, sobald alles geladen ist.")} />
        : <div className="hint" role="status" data-testid="plansperre-haupt-satz">{hauptSatz({ an, ...stufen, heute, spaeter })}</div>}
    </div>
  );
}
