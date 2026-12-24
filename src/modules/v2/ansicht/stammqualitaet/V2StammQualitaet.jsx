// ============================================================
//  V2 · ÉCRANS · V2StammQualitaet.jsx (lot F14) — « Vom Büro zu erfassen » : les fiches incomplètes vues par la V2.
//  Clé concept:v2_stammqualitaet_1219 (AUS : null, aucun calcul, aucun abonnement → l'hôte est identique à l'octet).
//  Lit l'état DÉJÀ chargé par l'app (anschluss/appStand.js, lecture seule) ; `stand` injectable (bancs, hôte qui l'a).
//  Chaque famille : combien de fiches sont à compléter, lesquelles (noms seulement si `buero`), et un bouton vers la vue
//  EXISTANTE où l'on complète (`onGehZu({ view, anker })` de l'hôte ; sans hôte capable d'ouvrir : désactivé, dit).
//  Rien n'est écrit, rien n'est envoyé. Composant livré NON MONTÉ (montage : BESOIN COMPTE 1 du PRÊT F14).
// ============================================================
import { useMemo, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { heuteIso } from "../../../../lib/dates.js";
import { appStand, appStandVersion } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { stammQualitaet, kopfSatz } from "../../stammqualitaet/stammQualitaet.js";
import { stammQualitaetAn } from "../../stammqualitaet/schalter.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";

function Familie({ f, onGehZu }) {
  const gelesen = f.quelle === "gelesen";
  return (
    <details className="v2e-karte" data-v2-stamm-familie={f.art} data-quelle={gelesen ? "gelesen" : "nicht-gelesen"}>
      <summary>
        {tt(f.titel)}: {gelesen ? `${f.offen} / ${f.gesamt} ${tt("zu erfassen")}` : tt("nicht gelesen")}
      </summary>
      <p className="v2e-leise">{tt("Wo")}: {tt(f.wo)}</p>
      {gelesen && f.eintraege.length ? (
        <ul>{f.eintraege.map((e) => <li key={e.id} data-v2-stamm-eintrag={e.id}>{e.name ? <b>{e.name}</b> : tt("Mitarbeiter")} — {tt(e.fehlt)}</li>)}</ul>
      ) : null}
      <div className="v2e-reihe">
        <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-stamm-zur-fiche" data-view={f.ziel.view}
          disabled={!onGehZu} title={onGehZu ? undefined : tt("Von hier aus lässt sich kein Bildschirm öffnen.")}
          onClick={() => onGehZu && onGehZu({ view: f.ziel.view, anker: f.ziel.anker })}>{tt("Zur Fiche")}</button>
      </div>
    </details>
  );
}

function Inhalt({ stand, buero, onGehZu, heute }) {
  const version = useSyncExternalStore(appStandLesend, appStandVersion, appStandVersion);
  const s = stand !== undefined ? stand : appStand();
  const tag = heute || heuteIso();
  const r = useMemo(() => stammQualitaet({ sd: s && s.sd, qualis: s && s.qualis, fuhrpark: s && s.fuhrpark, material: s && s.material, heute: tag, namenSichtbar: buero === true }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s, tag, buero, version]);
  return (
    <section className="v2e" aria-label={tt("Vom Büro zu erfassen")} data-anker="v2.stammqualitaet">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Stammdaten · vom Büro zu erfassen")}</p>
        <p className="v2e-satz" data-v2-satz="" {...(r.vollstaendigGelesen ? {} : { "data-ton": "ungemessen" })}>{tt(kopfSatz(r))}</p>
        <p className="v2e-leise">{tt("Nur Lesen · nichts wird geändert · nichts wird geschätzt")}</p>
        <div className="v2e-stapel">{r.familien.map((f) => <Familie key={f.art} f={f} onGehZu={onGehZu} />)}</div>
      </div>
    </section>
  );
}

/** Clé AUS : null, avant tout calcul. `buero` : profil du bureau (noms visibles) ; sinon seulement des nombres. */
export function V2StammQualitaet(p) {
  if (!stammQualitaetAn()) return null;
  return <Inhalt stand={p.stand} buero={p.buero === true} onGehZu={p.onGehZu || null} heute={p.heute || ""} />;
}
