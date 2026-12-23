// ============================================================
//  V2 · ÉCRANS · V2LageKopf.jsx — le haut de la Lage (concept 10.2 ; maquette #lage ; décision 1 de la coordination :
//  AU-DESSUS de l'ouverture actuelle, les deux visibles). Clé concept:v2_ecran_lage_1217 (AUS : rien, aucun calcul).
//   ① une phrase, une valeur, une action : « 69 Std. noch zu klären » · « 211,5 von 280,5 Std. bestätigt » · 75,4 %
//      · [Schichten prüfen] (ouvre « Unbestätigt », le module du maillon 3) — chiffres de la Lage elle-même ;
//   ② dessous, replié : les verdicts de la première tranche (17.2), sur COPIE, mêmes ids que Wochenplan et Dossier,
//      et « Dossier öffnen » (clé concept:v2_ecran_dossier_1217).
//  Rien n'est écrit ni envoyé. Monté par leitstand/Leitstand.jsx (ligne existante complétée).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
/* T4 (QUELLEN, COORD 19.12) : plus d'import de leitstandPremium/modell.js (chaîne → paie) ; le RÉSULTAT de la semaine arrive par la prop `lage` (hôte Leitstand.jsx, leitstandPremium/lageErgebnis.js) */
import { v2SichtbarFuerIch, V2_ECRAN_LAGE, V2_ECRAN_DOSSIER } from "./schalter.js"; import { stammDazu } from "./stammqualitaet/stammHost.jsx";   /* C2-MONTAGES-C2 (F33) : porte par profil (concept:v2_pilot_profil_1219 AUS = schalterAn) ; « Vom Büro zu erfassen » (concept:v2_stammqualitaet_1219 AUS : l'élément tel quel) */   import { ohneUngeleseneBestaetigung, kopfOhneUngeleseneBestaetigung } from "./quote/quoteEcht.js";   /* C2 I161b (besoin C1) : fix:v2_bestaetigt_ungelesen_1219 AUS → r et k inchangés (même objet) */
import { lageKopf } from "./lageKopf.js";
import { referenzVerdikte, verdikteZaehlen } from "./tranche172.js";
import { V2Stil, NeuMarke, KopieBand, VerdiktBlock } from "./Teile.jsx"; import { FallHinweis } from "./warum/Warum.jsx"; import { fallStart } from "./warum/adresse.js"; import { wiederDa } from "./warum/ruecksprung.js";   /* V2-MZ Lot C2 : lien ?v2fall= (concept:v2_warum_1218 ; AUS : rien) */ import { ArbeitsstandMarke } from "./ArbeitsstandMarke.jsx";   /* C2-AUDIT-04-05 : concept 5.5 (concept:v2_audit_04_05_1219 ; AUS : rien) */
import { nachZahlenDazu } from "../../../components/nachZahlenDazu.js"; import { V2Dossier } from "./V2Dossier.jsx"; import { v2TerrainLeitungDazu } from "./terrain/V2TerrainLeitung.jsx"; import { lageVollAn } from "./lage/schalter.js"; import { V2LageVoll } from "./lage/V2LageVoll.jsx";   /* V2-TERRAIN LOT 3 : concept:v2_ecran_lage_voll_1218 (AUS : le haut de Lage, tel quel) */ import { useV2Verdikte } from "../anschluss/EchtAnsicht.jsx"; import { v2EchteDatenAn } from "../anschluss/schalter.js";   /* V2-RACCORD LOT 4 : concept:v2_echte_daten_1217 (AUS : la copie, à l'octet) */ import { tafelDazu } from "./tafel/tafelHost.jsx";   /* C2-ECRAN-TAFEL : concept:v2_ecran_tafel_1219 + concept:v2_chiffres_1219 AN → le tableau 6.4/6.2 sous la Lage ; AUS : l'élément tel quel, rien chargé */

function Inhalt({ lage, onGehZu }) {
  const [dossier, setDossier] = useState(false);
  const r = useMemo(() => { if (lage == null) return null; try { return ohneUngeleseneBestaetigung(lage); } catch { return null; } }, [lage]);   // T4 : le résultat déposé par l'hôte (même calcul) ; R2 I161b : sans confirmation non lue (AUS : même objet) ; sans hôte : rien de mesuré
  const k = useMemo(() => kopfOhneUngeleseneBestaetigung(lageKopf(r ? r.kette : null), r ? r.kette : null), [r]);
  const roh = useV2Verdikte(referenzVerdikte); const verdikte = roh || [];   // HOTFIX7 : clé AN non lue → null (jamais la copie) → « nicht gelesen »
  const dossierAn = v2SichtbarFuerIch(V2_ECRAN_DOSSIER);
  return (
    <section className="v2e" aria-label={tt("Lage · noch zu klären")} data-anker="v2.lage.kopf">
      <V2Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <div className="v2e-top">
          <div className="v2e-stapel">
            <p className="v2e-ueber">{tt("Lage · diese Woche")}</p>
            <p className="v2e-satz" data-v2-satz="" {...(k.gemessen ? {} : { "data-ton": "ungemessen" })}>{tt(k.satz)}</p>
            <p className="v2e-leise"><span className="v2e-zahl">{tt(k.zahl)}</span> · {k.quote === "nicht gemessen" ? tt("nicht gemessen") : k.quote} · {tt(k.folge)}</p>
          </div>
          <div className="v2e-reihe">
            <button type="button" className="v2e-knopf" data-haupt="" data-geste="v2-schichten-pruefen" disabled={!onGehZu} title={onGehZu ? undefined : tt("Von hier aus lässt sich kein Bildschirm öffnen.")}
              onClick={() => onGehZu && onGehZu({ view: "unbest", anker: null })}>{tt("Schichten prüfen")}</button>
          </div>
        </div>
        <details data-v2-verdikte="" {...(fallStart(verdikte.map((x) => [x.id, x.id])) || wiederDa(verdikte.map((x) => x.id)) ? { open: true } : {})}>
          <summary>{tt(v2EchteDatenAn() ? "Einsätze dieser Woche" : "Einsätze auf der Kopie")}: {tt(roh ? verdikteZaehlen(verdikte) : "nicht gelesen")}</summary>
          <div className="v2e-stapel">
            <KopieBand /><ArbeitsstandMarke stand="auto" /><FallHinweis verdikte={verdikte} />
            {verdikte.map((v) => <VerdiktBlock key={v.id} v={v} titel={`${tt("Baustelle")} ${v.baustelle} · ${v.tag} · ${tt(v.team)}`} />)}
            {dossierAn ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" aria-expanded={dossier} data-geste="v2-dossier" onClick={() => setDossier(!dossier)}>{tt(dossier ? "Dossier schließen" : "Dossier öffnen: Zwei Baustellen, ein Mitarbeiter")}</button></div> : null}
          </div>
        </details>
      </div>
      {dossier && dossierAn ? <V2Dossier zu={() => setDossier(false)} /> : null}
    </section>
  );
}

/** Monté au-dessus de la Lage. Clé AUS : null, rien n'est calculé. */
export function V2LageKopf(p) {
  if (!v2SichtbarFuerIch(V2_ECRAN_LAGE)) return null;
  return nachZahlenDazu(stammDazu(tafelDazu(v2TerrainLeitungDazu(lageVollAn() ? <V2LageVoll {...p} /> : <Inhalt {...p} />, { onGehZu: p.onGehZu || null, ort: "lage" })), { onGehZu: p.onGehZu || null }));   /* perf:app_tempo_1223 : après les chiffres ·  V2-TERRAIN (18.12) : concept:v2_ecran_terrain_1217 AN → les verdicts du jour en cartes, au téléphone ; AUS : l'élément tel quel */
}
