// ============================================================
//  PLANSPIEL · LAGE IM PLANSPIEL (compte 3, 21.12.2026, ordre n°138, lot L1 P-V2-LAGE, clé planspiel:v2_lage_1221).
//  Sous la ville du Planspiel, une section « Lage » qui MONTE les écrans V2 de la Lage déjà en prod, sans les réécrire :
//   · « Lage »               → V2LageKopf (le même composant que Mein Zwilling › Leitstand), avec le même calcul de la
//                              semaine (useLeitstandDaten + lageErgebnis, comme Leitstand.jsx) ;
//   · « Mein Regelkreis »    → ProfilZieleVoll (le même composant que Mein Zwilling › Lage › Mein Regelkreis) ;
//   · « Abläufe je Dossier » → AblaeufeDossierKarte (la carte de « Entscheidungen & Abläufe »), si sa clé l'ouvre.
//  Rien n'est chargé ni lu avant « Lage öffnen ». Les droits : ceux de la Lage (Geschäftsführung, Administrator).
//  Ce que chaque écran montre dépend de SES clés (inchangées) ; une lecture absente se dit « nicht gelesen ».
//  Les Fälle du Kompass ne sont pas lus dans le Planspiel : `faelle` = null, comme le Leitstand avant leur lecture.
//  Aucun lien vers un module (onGehZu = null) : le Planspiel ne navigue pas. Rem seulement (1px pour les traits), aucun <select>.
// ============================================================
import { useState } from "react";
import { tt } from "../../../../i18n.js";
import { berlinTag } from "../../../../lib/dates.js";
import { V2LageKopf } from "../../../v2/ansicht/V2LageKopf.jsx";
import ProfilZieleVoll from "../../../zwillingRegler/leitstand/ProfilZieleVoll.jsx";
import { useLeitstandDaten } from "../../../zwillingRegler/leitstand/laden.js";
import { leitstandAn } from "../../../zwillingRegler/leitstand/schalter.js";
import { lageErgebnis } from "../../../zwillingRegler/leitstandPremium/lageErgebnis.js";
import { AblaeufeDossierKarte } from "../../../zwillingRegler/ablaeufeNeu/AblaeufeDossier.jsx";
import { ablaeufeDossierAn } from "../../../zwillingRegler/ablaeufeNeu/dossier.js";
import { LAGE_ORT_PROFILE } from "./schalter.js";
import { REITER, TEILE } from "./teile.js";

export const LAGE_ORT_CSS = `.ps-lage{margin-top:.75rem;background:var(--ps-nacht2,#0B1722);border:1px solid #16293A;border-radius:1rem;padding:1rem;color:var(--tinte,#F2F7FA)}
.ps-lage h3{margin:0;font-size:var(--fs-lg)}
.ps-lage .pl-unter{margin:.25rem 0 .75rem;color:var(--tx-body,#B9CEDC);font-size:var(--fs-sm)}
.ps-lage .pl-reiter{display:flex;flex-wrap:wrap;gap:.375rem;margin:0 0 .75rem}
.ps-lage .pl-reiter button,.ps-lage .pl-auf{border:1px solid #25435A;background:var(--ps-kn,#13283A);color:#E8F0F6;border-radius:.625rem;padding:.375rem .625rem;font:inherit;font-size:var(--fs-sm);cursor:pointer}
.ps-lage .pl-reiter button[aria-pressed="true"],.ps-lage .pl-auf[data-haupt]{background:var(--ps-hell,#E9FBFF);color:var(--ps-hell-tx,#06141D);border-color:var(--ps-hell,#E9FBFF)}
.ps-lage .pl-teile{margin:0 0 .75rem}
.ps-lage .pl-teile summary{cursor:pointer;font-size:var(--fs-sm);color:var(--tx-body,#B9CEDC)}
.ps-lage .pl-teile ul{list-style:none;margin:.5rem 0 0;padding:0;display:grid;gap:.375rem}
.ps-lage .pl-teile li{background:#101F2B;border:1px solid #1C3345;border-radius:.75rem;padding:.5rem .75rem;font-size:var(--fs-sm);overflow-wrap:anywhere}
.ps-lage .pl-teile li b{display:block;color:var(--tinte,#F2F7FA)}
.ps-lage .pl-teile li span{color:var(--tx-body,#B9CEDC)}
.ps-lage .pl-leer{margin:0;color:var(--tx-muted,#8FA6B8);font-size:var(--fs-sm)}
.ps-lage .pl-inhalt{min-width:0;background:var(--grund,#08121B);border-radius:.75rem}`;

/** Les styles de la carte du Cockpit (prop `S` d'AblaeufeDossierKarte), aux jetons de l'app. */
const COCKPIT_S = Object.freeze({
  karte: { display: "grid", gap: "var(--sp-3)", padding: "var(--sp-3)", border: "1px solid var(--linie)", borderRadius: ".75rem", minWidth: 0 },
  h: { margin: 0, fontSize: "var(--fs-lg)" },
  text: { margin: 0, fontSize: "var(--fs-sm)" },
});

/** « Lage » : le même calcul de la semaine que Leitstand.jsx (même hook, même résultat), puis le même composant. */
function LageReiter({ profil, heute, Lage, lesen }) {
  const { daten } = useLeitstandDaten(heute, { profil, ...(lesen ? { lesen } : {}) });
  return <Lage daten={daten} faelle={null} heute={heute} lage={lageErgebnis(daten, null, heute)} onGehZu={null} />;
}

/** La section entière. `Lage`, `Ziele`, `Dossier`, `lesen`, `leitstand`, `dossierAn`, `offenStart`, `reiterStart` : les portes des bancs. */
export default function LageOrt({ profil = "", heute = "", Lage = V2LageKopf, Ziele = ProfilZieleVoll, Dossier = AblaeufeDossierKarte, lesen = null,
  leitstand = leitstandAn, dossierAn = ablaeufeDossierAn, offenStart = false, reiterStart = "lage" }) {
  const [offen, setOffen] = useState(offenStart === true);
  const [reiter, setReiter] = useState(REITER.some((r) => r.key === reiterStart) ? reiterStart : "lage");
  if (!LAGE_ORT_PROFILE.includes(profil)) return null;
  const tag = heute || berlinTag(new Date());
  const lageDa = leitstand();
  const dossierDa = dossierAn();
  return (
    <section className="ps-lage" aria-label={tt("Lage im Planspiel")} data-anker="planspiel.lage-1221">
      <style>{LAGE_ORT_CSS}</style>
      <h3>{tt("Lage")}</h3>
      <p className="pl-unter">{tt("Die Lage aus „Mein Zwilling“, hier im Planspiel: dieselben Bildschirme, dieselben Daten, dieselben Rechte.")}</p>
      <details className="pl-teile" data-lage-teile="">
        <summary>{tt("Was finde ich hier?")} ({TEILE.length})</summary>
        <ul>{TEILE.map((t) => <li key={t.par} data-teil={t.par}><b>{tt(t.was)}</b><span>{tt(t.wo)}</span></li>)}</ul>
      </details>
      {!offen ? (
        <button type="button" className="pl-auf" data-haupt="" data-geste="planspiel-lage-oeffnen" onClick={() => setOffen(true)}>{tt("Lage öffnen")}</button>
      ) : (
        <>
          <div className="pl-reiter" role="group" aria-label={tt("Lage")}>
            {REITER.map((r) => <button key={r.key} type="button" aria-pressed={reiter === r.key} data-lage-reiter={r.key} data-geste="planspiel-lage-reiter" onClick={() => setReiter(r.key)}>{tt(r.text)}</button>)}
            <button type="button" data-geste="planspiel-lage-schliessen" onClick={() => setOffen(false)}>{tt("Schließen")}</button>
          </div>
          <div className="pl-inhalt" data-lage-inhalt={reiter}>
            {reiter === "lage" ? (lageDa ? <LageReiter profil={profil} heute={tag} Lage={Lage} lesen={lesen} /> : <p className="pl-leer">{tt("Die Lage ist nicht eingeschaltet.")}</p>) : null}
            {reiter === "regelkreis" ? (lageDa ? <Ziele drole={profil} kompass={null} onGehZu={null} heute={tag} {...(lesen ? { lesen } : {})} /> : <p className="pl-leer">{tt("Die Lage ist nicht eingeschaltet.")}</p>) : null}
            {reiter === "ablaeufe" ? (dossierDa ? <Dossier S={COCKPIT_S} /> : <p className="pl-leer">{tt("Abläufe je Dossier sind nicht eingeschaltet.")}</p>) : null}
          </div>
        </>
      )}
    </section>
  );
}
