// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — « DAS NETZ ARBEITET SELBST » : la carte de l'autopilote en tête du Cockpit (Abläufe · Netz).
//  Montée seulement si cockpitSicht rend `autopilot` (le serveur ne le donne que sous zwilling:autopilot_1214) ; AUS : jamais montée.
//  Langage premium commun (Zp*, jetons de l'app, échelle --fs-*) ; textes allemands ; durées en « Std. ». Aucun nom, aucun id.
// ============================================================
import { tt } from "../../../i18n.js";
import { ZpStil, ZpKarte, ZpKopf, ZpZahlen, ZpZahl } from "../../zwillingRegler/premium/Teile.jsx";
import { AUTOPILOT_TEXT as A } from "../netzCockpit.js"; import { lesbarAn } from "../../../lib/hotfixLesbar1215.js"; import { AUTOPILOT_LESBAR } from "../lesbarHf1215.js"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { cockpitZiel } from "../../zwillingRegler/premium/kachelKnopf1214.jsx"; import { restAn } from "../../../lib/hotfixRest1215.js"; import AutopilotTeile from "./AutopilotTeile1215.jsx"; import { chiffresReglerAn, autopilotKacheln } from "../../../lib/hotfixChiffresRegler1215.js";   /* hotfix:chiffres_regler_1215 : AUS, rien ; REPRISE 15.12 hotfix:rest_1215 (R56) : AUS, rien */

export default function AutopilotKarte({ autopilot }) {
  if (!autopilot) return null;
  const { automatisch = 0, warten = 0, einspruch = 0, stunden = null } = autopilot; const K = chiffresReglerAn() ? autopilotKacheln(autopilot) : null;   // hotfix:chiffres_regler_1215 : null AUS (les tuiles d'aujourd'hui)
  return (
    <div className="zp" data-cockpit="autopilot">
      <ZpStil />
      <ZpKarte held ton="ok" label={tt(A.titel)}>
        <ZpKopf marke={tt(A.marke)} titel={tt(A.titel)} satz={tt(lesbarAn() ? AUTOPILOT_LESBAR.satz : hfTexteAn() ? "Alles läuft von allein – nur deine eigenen Entscheidungen, neue noch nicht geprüfte Abläufe und laufende Einsprüche warten auf dich." : A.satz)} klein
          zahl={{ wert: automatisch, label: tt(lesbarAn() ? AUTOPILOT_LESBAR.erledigt : A.erledigt), ton: "ok" }} />
        <ZpZahlen label={tt(A.titel)}>
          {/* « Heute automatisch erledigt » : le gros chiffre de ZpKopf seul, plus de tuile en double (DOK 14.12) */}
          <ZpZahl label={tt(A.warten)} wert={warten} ton={warten ? "warn" : "ok"} anker="autopilot-warten" ziel={hfTexteAn() ? cockpitZiel("warten", warten) : undefined} {...(K && K.warten.fuss ? { fuss: tt(K.warten.fuss) } : {})} />
          <ZpZahl label={tt(A.einspruch)} wert={K ? K.einspruch.wert : einspruch} ton={(K ? K.einspruch.wert : einspruch) ? "akzent" : undefined} fuss={tt(K ? K.einspruch.fuss : hfTexteAn() ? (stunden ? `Ohne Nein macht das Netz es nach ${stunden} Stunden selbst.` : A.einspruchFuss(stunden)) : A.einspruchFuss(stunden))} anker="autopilot-einspruch" ziel={K ? (K.einspruch.liste ? cockpitZiel("einspruch", K.einspruch.liste) : { titel: K.einspruch.wert ? "Nichts zu öffnen — die Schritte des Netzes stehen nicht in der Liste" : "Nichts zu öffnen — kein Einspruch läuft", onClick: null }) : hfTexteAn() ? cockpitZiel("einspruch", einspruch) : undefined} />{restAn() && Number(automatisch) > 0 ? <AutopilotTeile /> : null}{/* R56 : Erinnerungen, Vorgänge, abgeschlossen — laut Protokoll (AUS : rien) */}
        </ZpZahlen>
      </ZpKarte>
    </div>
  );
}
