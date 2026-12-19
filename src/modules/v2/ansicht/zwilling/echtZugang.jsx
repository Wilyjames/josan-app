// ============================================================
//  V2 · C2-ZWILLING-ECHT-ZUGANG (I167b, compte 2, 19.12.2026) — fix:v2_zwilling_echt_zugang_1219 (AUS par défaut).
//  Constat I167b (banc allumage-21 ④) : BueroEcht et StrategieEcht (concept:v2_zwilling_echt_1218) ne sont rendus que par
//  `Antwort`, dans SzenarienInhalt, derrière kopieGesperrt() (= echte_daten AN) : avec les vraies données, ils sont
//  INATTEIGNABLES. Ce relais leur donne un accès réel à la place du seul « Szenarien · nicht gelesen ».
//  `echtZugangDazu(el, { Strategie })` :
//   · clé AUS, ou concept:v2_zwilling_echt_1218 AUS, ou echte_daten AUS, ou compte hors bureau (Mitarbeiter, profil absent) :
//     rend `el` LUI-MÊME (même objet : l'app est identique à l'octet) ;
//   · sinon : `el` (« Szenarien · nicht gelesen ») PUIS deux questions réelles — « Wer fehlt im Büro? » (BueroEcht, lecture
//     serveur zwilling_buero_offen_lesen, garde bureau) et « Einstellen oder schulen? » (StrategieEcht, sur appStand :
//     « nicht gelesen » si rien n'est lu). Jamais la Kopie : la partie Übung de Szenarien reste fermée.
//  `Strategie` est passé par l'hôte (V2Zwilling.jsx) : aucun import circulaire. Aucun CSS ajouté (classes existantes).
// ============================================================
import { useState } from "react";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { tt } from "../../../../i18n.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { v2ZwillingEchtAn } from "./schalter.js";
import { bueroKonto } from "./bueroTor.js";
import { BueroEcht } from "./BueroEcht.jsx";

export const V2_ZWILLING_ECHT_ZUGANG = "fix:v2_zwilling_echt_zugang_1219";
export const echtZugangAn = () => { try { return schalterAn(V2_ZWILLING_ECHT_ZUGANG) === true; } catch { return false; } };

/** Vrai si l'accès réel est ouvert : les trois clés ET un compte du bureau. */
export function echtZugangOffen() {
  try { return echtZugangAn() && v2ZwillingEchtAn() && v2EchteDatenAn() && bueroKonto(); } catch { return false; }
}

const FRAGEN = Object.freeze([
  Object.freeze({ id: "buero", frage: "Wer fehlt im Büro?" }),
  Object.freeze({ id: "strategie", frage: "Einstellen oder schulen: was bringt es?" }),
]);

/** `anfang` : la question ouverte au départ (bancs ; l'app part de null). */
export function EchtZugang({ Strategie, anfang = null }) {
  const [wahl, setWahl] = useState(anfang);
  return (
    <div className="v2e-karte" data-anker="v2.szenarien.echt" data-v2-echt-zugang="">
      <p className="v2e-ueber">{tt("Szenarien · echte Daten")}</p>
      <p className="v2e-leise">{tt("Auf dem echten Plan, wie er in dieser Sitzung geladen ist · nur lesen, nichts wird geändert")}</p>
      <div className="v2z-fragen" role="group" aria-label={tt("Fragen")}>
        {FRAGEN.map((x) => <button key={x.id} type="button" aria-pressed={wahl === x.id} data-frage={x.id} onClick={() => setWahl(wahl === x.id ? null : x.id)}>{tt(x.frage)}</button>)}
      </div>
      {wahl === "buero" ? <BueroEcht /> : null}
      {wahl === "strategie" && typeof Strategie === "function" ? <Strategie /> : null}
    </div>
  );
}

/** Le relais de l'hôte Szenarien (branche kopieGesperrt). Fermé → `el` lui-même. */
export function echtZugangDazu(el, { Strategie = null } = {}) {
  if (!echtZugangOffen()) return el;
  return <>{el}<section className="v2e" aria-label={tt("Szenarien · echte Daten")}><EchtZugang Strategie={Strategie} /></section></>;
}
