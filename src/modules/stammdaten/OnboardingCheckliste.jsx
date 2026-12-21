// ============================================================
//  30.11.2026 · VAGUE 3, LOT F4 ② (C50) — LA CHECKLIST D'ONBOARDING DANS LES
//  STAMMDATEN (vue `stamm`, celle de la Verwaltung). Lecture seule : six
//  étapes par nouvelle fiche (Eintritt sur 90 jours ou à venir), faite / à
//  faire / non lue, et l'endroit de la prochaine. Logique : onboardingCheckliste.js.
//  Sous read_from["verwaltung:onboarding_checkliste_1130"] = "an" ; AUS : rien
//  n'est rendu (le DOM d'hier).
// ============================================================
import { useMemo } from "react";
import { tt } from "../../i18n.js";
import { onboardingChecklisteAn, onboardingListe, ONBOARDING_FENSTER_TAGE } from "./onboardingCheckliste.js";

const ZEICHEN = { true: "✓", false: "✗", null: "?" };
const TITEL = { true: "erledigt", false: "offen", null: "nicht gelesen" };

export default function OnboardingCheckliste({ sd, maFunktionen = null, laedt = false, heute = "", kontoStand = null, maDokumente = null, qualis = null }) {   // G2 ⑤ : maDokumente (state:verwaltung, null = pas lu), qualis (state:qualis)
  const an = onboardingChecklisteAn();
  const liste = useMemo(() => (an ? onboardingListe(sd, { heute, kontoStand, maFunktionen, funktionenGelesen: !laedt, maDokumente, qualis }) : []),
    [an, sd, heute, kontoStand, maFunktionen, laedt, maDokumente, qualis]);
  if (!an || !liste.length) return null;
  return (
    <details className="hint onboarding-checkliste" data-anker="stammdaten.onboarding-checkliste" style={{ margin: "0 0 10px" }}>
      <summary>
        {tt("Onboarding")}: {liste.length} {tt("neue Mitarbeiter mit offenen Schritten")}
        <span className="muted"> ({tt("Eintritt in den letzten")} {ONBOARDING_FENSTER_TAGE} {tt("Tagen oder geplant")})</span>
      </summary>
      <div className="fns" style={{ margin: "6px 0" }}>
        {tt("Fiche → Konto → Profil → Rechte → Qualifikationen → Konditionen → Nachweise")}
      </div>
      <ul className="onboarding-liste" style={{ margin: 0, paddingLeft: 18 }}>
        {liste.map((e) => (
          <li key={e.id || e.name} data-ma-id={e.id}>
            <b>{e.name}</b>{" — "}
            {e.schritte.map((s, i) => (
              <span key={s.id} data-schritt={s.id} data-stand={String(s.erledigt)} title={tt(TITEL[String(s.erledigt)])}>
                {i ? " · " : ""}{ZEICHEN[String(s.erledigt)]} {tt(s.label)}
              </span>
            ))}
            {e.naechster ? <div className="muted" data-anker="stammdaten.onboarding-naechster">{tt("Als Nächstes")}: {tt(e.naechster.wo)}</div> : null}
          </li>
        ))}
      </ul>
    </details>
  );
}
