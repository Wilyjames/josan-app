// ============================================================
//  Z1 · D1 (13.12.2026) — PLANUNGS-ASSISTENT · « WIRKUNG » (raccord 3) EN PREMIUM (clé zwilling:premium_ueberall_1213 ;
//  AUS : WirkungsRang d'hier). Même classement (wirkungsRangliste), même geste « Einplanen » (même règle de planification).
//  Hier : les axes qui valent pour TOUT le monde à ce lieu (Fahrgemeinschaft, Material, LV-Rahmen) étaient répétés sous
//  chaque candidat, en pastilles de 8 px. Ici : ils sont dits UNE fois en tête (« Für alle gleich an diesem Ort ») ; chaque
//  candidat ne montre que ce qui le distingue, statut par forme et couleur ; le premier porte l'action principale.
// ============================================================
import { tt } from "../../../i18n.js";
import { Zp, ZpListe, ZpZeile, ZpStatus, ZpAktion, ZpAbschnitt, ZpLeer, ZpFuss, ZpChips } from "./Teile.jsx";

const FORM = { plus: "ok", minus: "gefahr", neutral: "info", ungemessen: "ungemessen" };
const zeichen = (a) => <ZpStatus key={a.key} stand={FORM[a.stand] || "info"}>{tt(a.text)}</ZpStatus>;

export default function WirkungPremium({ liste, pruefe = null, onEinplanen = null, nurLesen = false, ungemessen = false }) {
  if (!liste.length) return <Zp anker="w4-wirkung"><ZpLeer neutral titel={tt("Niemand frei an diesem Tag.")} anker="w4-wirkung-leer" /></Zp>;
  const ort = new Map();
  for (const k of liste) for (const a of k.achsen) if (a.ort && !ort.has(a.key)) ort.set(a.key, a);
  return (
    <Zp anker="w4-wirkung">
      <ZpFuss>{tt("Nach Wirkung auf Unterkunft, Weg, Material und LV-Rahmen geordnet. Bei gleicher Wirkung bleibt der Rang des Assistenten.")}</ZpFuss>
      {ort.size ? (
        <ZpAbschnitt titel={tt("Für alle gleich an diesem Ort")} anker="w4-wirkung-ort">
          <ZpChips label={tt("Für alle gleich")}>{[...ort.values()].map((a) => <li key={a.key} style={{ display: "contents" }}>{zeichen(a)}</li>)}</ZpChips>
        </ZpAbschnitt>
      ) : null}
      <ZpListe als="ol" label={tt("Kandidaten nach Wirkung")}>
        {liste.map((k) => {
          const r = typeof pruefe === "function" ? pruefe(k.name) : null;
          const zu = nurLesen || typeof onEinplanen !== "function" || (r && r.erlaubt === false);
          const grund = nurLesen ? tt("Nur lesen") : typeof onEinplanen !== "function" ? tt("Einplanen ist hier nicht möglich")
            : r && r.erlaubt === false ? (r.grund || tt("Von der Planungs-Tür gesperrt")) : "";
          const eigen = k.achsen.filter((a) => !a.ort);
          return (
            <ZpZeile key={k.name} rang={k.rang} erst={k.rang === 1} titel={k.name} meta={tt(k.grund).replace(/ · Ort gilt für alle gleich$/, "")}
              data-anker="w4-wirkung-kandidat"
              rechts={<ZpAktion art={k.rang === 1 ? "prim" : "sek"} data-anker="w4-wirkung-einplanen" disabled={zu}
                title={zu ? grund : tt("Einplanen — durch dieselbe Planungsregel wie von Hand")} onClick={() => { if (!zu) onEinplanen(k.name); }}>{tt("Einplanen")}</ZpAktion>}
              mehr={eigen.length ? <div className="zp-chips">{eigen.map(zeichen)}</div> : null} />
          );
        })}
      </ZpListe>
      {ungemessen ? <ZpFuss>{tt("Startadressen oder Entfernungen fehlen: der Weg ist nicht gemessen, nichts wird angenommen.")}</ZpFuss> : null}
    </Zp>
  );
}
