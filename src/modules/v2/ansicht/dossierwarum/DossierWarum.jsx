// ============================================================
//  K-DOSSIER-WARUM (compte 3, 19.12 ; concept 10.1 et 14.1 ; Lot C) — dans le Wochenplan RÉEL :
//   · un Dossier par engagement (une Schicht) : Auftrag, Ausgangslage, Warum?, Varianten, Entscheidung, Ausführung,
//     Prüfung — ce que la V2 ne lit pas : « nicht gelesen » ;
//   · « Warum? » en clair : la règle appliquée, les sources avec leur date de lecture, le résultat — jamais un code ;
//   · lien planning ↔ dossier : la ligne ouvre son dossier (« Dossier öffnen »), le dossier ramène à sa ligne
//     (« Im Wochenplan zeigen ») ; l'adresse `?v2dossier=` ouvre le dossier directement ;
//   · retour au même contexte : même semaine, même filtre, même ligne, même position, focus sur le geste de départ ;
//     semaine ou filtre changés entre-temps : on le dit, on ne choisit rien à l'aveugle.
//  Clé concept:v2_dossier_warum_1219 : AUS → `useDossierWarum` (useDossierWarum.jsx) rend null (aucune lecture d'adresse, rien retenu) et
//  l'hôte (anschluss/EchtAnsicht.jsx, lignes existantes complétées) rend le Wochenplan d'avant, à l'octet.
//  Lecture seule : rien n'est écrit ni envoyé ; « Link kopieren » : presse-papiers local. Paie : rien lu.
// ============================================================
import { useState } from "react";
import { tt } from "../../../../i18n.js";
import { engagementDossier } from "./modell.js";
import { dossierUrl } from "./kontext.js";
import { DOSSIER_WARUM_CSS } from "./stil.js";

const ZUSTAND = { geprueft: "geprüft", offen: "offen", unbekannt: "nicht geprüft" };

const Teil = ({ t }) => <li className="v2dw-teil" data-teil={t.key}><b>{tt(t.titel)}</b><ul>{t.zeilen.map((x) => <li key={x}>{tt(x)}</li>)}</ul></li>;

/** La vue du dossier. */
export function EngagementDossier({ zeile, von, bis, zeiten, ids = [], ankunft = false, zu, zumPlan }) {
  const [kopiert, setKopiert] = useState(false);
  const d = engagementDossier(zeile, { von, bis, zeiten, ids });
  if (!d) return null;
  const kopieren = async () => { try { await navigator.clipboard.writeText(dossierUrl(zeile.id)); setKopiert(true); } catch { setKopiert(false); } };
  const [auftrag, ausgang, ...rest] = d.teile;
  return (
    <section className="v2e-karte" aria-label={tt("Dossier")} data-anker="v2.dossier.engagement" data-dossier={zeile.id}>
      <style>{DOSSIER_WARUM_CSS}</style>
      <div className="v2e-stapel" style={{ gap: ".25rem" }}>
        <p className="v2e-ueber">{tt("Dossier · echte Woche")}</p>
        <h3>{d.titel}</h3>
        {ankunft ? <p className="v2e-leise" role="status" data-dossier-ankunft="">{tt("Über einen Link geöffnet.")}</p> : null}
      </div>
      <ol className="v2dw-teile">
        <Teil t={auftrag} /><Teil t={ausgang} />
        <li className="v2dw-teil" data-teil="warum">
          <b>{tt("Warum?")}</b>
          {d.warum ? (
            <>
              <p data-warum-gesamt="">{tt("Verdikt")}: <b>{tt(d.warum.gesamt.wort)}</b> · {tt(d.warum.gesamt.zusammen)}</p>
              <p className="v2e-leise">{tt("Regel")}: {tt(d.warum.gesamt.regel)}</p>
              {d.warum.bedingungen.map((b) => (
                <div key={b.key} className="v2dw-bed" data-bedingung={b.key} data-zustand={b.zustand}>
                  <span><b>{tt(b.titel)}</b> · {tt(ZUSTAND[b.zustand] || b.zustand)}</span>
                  <span>{tt("Regel")}: {tt(b.regel)}{b.angewendet ? "" : ` ${tt("Nicht angewendet, weil eine Quelle nicht gelesen ist.")}`}</span>
                  <span>{tt("Quellen")}: {b.quellen.map((q) => tt(q.text)).join(" · ")}</span>
                  <span>{tt("Ergebnis")}: {tt(b.ergebnis)}</span>
                  {b.gruende.length ? <ul>{b.gruende.map((g) => <li key={g}>{tt(g)}</li>)}</ul> : null}
                </div>
              ))}
            </>
          ) : <p className="v2e-leise">{tt("Verdikt: nicht gelesen")}</p>}
        </li>
        {rest.map((t) => <Teil key={t.key} t={t} />)}
      </ol>
      <div className="v2e-reihe">
        <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-dossier-zum-plan" onClick={zumPlan}>{tt("Im Wochenplan zeigen")}</button>
        <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-dossier-link" onClick={kopieren}>{tt(kopiert ? "Link kopiert" : "Link kopieren")}</button>
        <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-dossier-zu" onClick={zu}>{tt("Dossier schließen")}</button>
      </div>
    </section>
  );
}
