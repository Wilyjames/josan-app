// ============================================================
//  JUMEAU-3 (24.12.2026) · zwilling:buero_frage_1224 — « Wer fehlt im Büro? » ÉTAIT INATTEIGNABLE EN PRODUCTION.
//  Constat au banc (clés de production) : depuis que l'onglet « Szenarien » montre la semaine réelle (SzenarienEcht,
//  concept:v2_szenarien_echt_1219), V2Szenarien rend la main avant le relais du 19.12 (echtZugang.jsx) : l'écran Büro
//  (BueroEcht, lecture zwilling_buero_offen_lesen, concept 11.2) n'avait plus aucune porte. Ce relais la lui rend, sous
//  les quatre questions de la semaine réelle : une carte « Büro », une question, l'écran existant dessous.
//  La Strategie n'est PAS reprise ici : elle a son écran sous « Vergleich » (doublon relevé le 19.12).
//  `bueroFrageDazu(el, Buero)` : clé éteinte, concept:v2_zwilling_echt_1218 ou echte_daten éteints, ou compte hors bureau
//  → `el` LUI-MÊME (l'app d'hier, à l'octet). `Buero` est passé par l'hôte : aucun import de BueroEcht.jsx ici
//  (sa chaîne supabase reste hors du relais, comme echtZugang.jsx). La feuille existante du Zwilling
//  (stil.js, V2Z_CSS) est posée avec la carte, et la présentation relue par CSS-BUERO et MA-TELEFON (bueroAnsicht1224.jsx) — sans elle, les quatre listes de l'écran Büro sortaient sans mise en forme.
// ============================================================
import { useState } from "react";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { tt } from "../../../../i18n.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { v2ZwillingEchtAn } from "./schalter.js";
import { bueroKonto } from "./bueroTor.js";
import { V2Z_CSS } from "./stil.js";
import { BueroAnsicht1224, BUERO_CSS } from "./bueroAnsicht1224.jsx"; import { BUERO_JA_CSS, bueroJaAn } from "./bueroVorschlag1224.jsx"; import { BUERO_GEBEN_CSS } from "./bueroGeben1224.jsx";

export const BUERO_FRAGE_SCHALTER = "zwilling:buero_frage_1224";
export const bueroFrageAn = (an = schalterAn) => { try { return an(BUERO_FRAGE_SCHALTER) === true; } catch { return false; } };
export function bueroFrageOffen() {
  try { return bueroFrageAn() && v2ZwillingEchtAn() && v2EchteDatenAn() && bueroKonto(); } catch { return false; }
}

/** `anfang` : ouverte au départ (bancs ; l'app part fermée). */
export function BueroFrage({ Buero = null, anfang = false }) {
  const [auf, setAuf] = useState(anfang);
  return (
    <div className="v2e-karte" data-anker="v2.szenarien.buero-frage" data-buero-frage="">
      <p className="v2e-ueber">{tt("Büro")}</p>
      <p className="v2e-leise">{tt(bueroJaAn() ? "Was bleibt liegen, wenn im Büro jemand fehlt? Auf den echten offenen Punkten · geändert wird nur mit deinem Ja" : "Was bleibt liegen, wenn im Büro jemand fehlt? Auf den echten offenen Punkten · nur lesen, nichts wird geändert")}</p>
      <div className="v2z-fragen" role="group" aria-label={tt("Fragen")}>
        <button type="button" aria-pressed={auf} data-frage="buero" onClick={() => setAuf(!auf)}>{tt("Wer fehlt im Büro?")}</button>
      </div>
      {auf && typeof Buero === "function" ? <Buero Ansicht={BueroAnsicht1224} /> : null}
    </div>
  );
}

/** Le relais de l'hôte Szenarien (branche « semaine réelle »). Fermé → `el` lui-même. */
export function bueroFrageDazu(el, Buero = null) {
  if (!bueroFrageOffen()) return el;
  return <>{el}<section className="v2e" aria-label={tt("Büro")}><style>{V2Z_CSS + BUERO_CSS + (bueroJaAn() ? BUERO_JA_CSS + BUERO_GEBEN_CSS : "")}</style><BueroFrage Buero={Buero} /></section></>;
}
