// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — « DAS NETZ ARBEITET SELBST » : la carte de l'autopilote en tête du Cockpit (Abläufe · Netz).
//  Montée seulement si cockpitSicht rend `autopilot` (le serveur ne le donne que sous zwilling:autopilot_1214) ; AUS : jamais montée.
//  Langage premium commun (Zp*, jetons de l'app, échelle --fs-*) ; textes allemands ; durées en « Std. ». Aucun nom, aucun id.
// ============================================================
import { tt } from "../../../i18n.js";
import { ZpStil, ZpKarte, ZpKopf, ZpZahlen, ZpZahl } from "../../zwillingRegler/premium/Teile.jsx";
import { AUTOPILOT_TEXT as A } from "../netzCockpit.js";

export default function AutopilotKarte({ autopilot }) {
  if (!autopilot) return null;
  const { automatisch = 0, warten = 0, einspruch = 0, stunden = null } = autopilot;
  return (
    <div className="zp" data-cockpit="autopilot">
      <ZpStil />
      <ZpKarte held ton="ok" label={tt(A.titel)}>
        <ZpKopf marke={tt(A.marke)} titel={tt(A.titel)} satz={tt(A.satz)} klein
          zahl={{ wert: automatisch, label: tt(A.erledigt), ton: "ok" }} />
        <ZpZahlen label={tt(A.titel)}>
          {/* « Heute automatisch erledigt » : le gros chiffre de ZpKopf seul, plus de tuile en double (DOK 14.12) */}
          <ZpZahl label={tt(A.warten)} wert={warten} ton={warten ? "warn" : "ok"} anker="autopilot-warten" />
          <ZpZahl label={tt(A.einspruch)} wert={einspruch} ton={einspruch ? "akzent" : undefined} fuss={tt(A.einspruchFuss(stunden))} anker="autopilot-einspruch" />
        </ZpZahlen>
      </ZpKarte>
    </div>
  );
}
