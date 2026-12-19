// ============================================================
//  K-DOSSIER-WARUM (compte 3, 19.12 ; concept 10.1 et 14.1 ; Lot C) — dans le Wochenplan RÉEL :
//   · un Dossier par engagement (une Schicht) : Auftrag, Ausgangslage, Warum?, Varianten, Entscheidung, Ausführung,
//     Prüfung — ce que la V2 ne lit pas : « nicht gelesen » ;
//   · « Warum? » en clair : la règle appliquée, les sources avec leur date de lecture, le résultat — jamais un code ;
//   · lien planning ↔ dossier : la ligne ouvre son dossier (« Dossier öffnen »), le dossier ramène à sa ligne
//     (« Im Wochenplan zeigen ») ; l'adresse `?v2dossier=` ouvre le dossier directement ;
//   · retour au même contexte : même semaine, même filtre, même ligne, même position, focus sur le geste de départ ;
//     semaine ou filtre changés entre-temps : on le dit, on ne choisit rien à l'aveugle.
//  Clé concept:v2_dossier_warum_1219 : AUS → `useDossierWarum` rend null (aucune lecture d'adresse, rien retenu) et
//  l'hôte (anschluss/EchtAnsicht.jsx, lignes existantes complétées) rend le Wochenplan d'avant, à l'octet.
//  Lecture seule : rien n'est écrit ni envoyé ; « Link kopieren » : presse-papiers local. Paie : rien lu.
// ============================================================
import { useState } from "react";
import { tt } from "../../../../i18n.js";
import { dossierWarumAn } from "./schalter.js";
import { engagementDossier } from "./modell.js";
import { kontextMerken, kontextZurueck, kontextAnwenden, dossierAusAdresse, dossierUrl, dossierAdresseVergessen } from "./kontext.js";
import { appStandZeiten } from "../../anschluss/appStand.js";

export const DOSSIER_WARUM_CSS = `
.v2dw-teile{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:.5rem}
.v2dw-teil{display:flex;flex-direction:column;gap:.125rem;padding:.5rem .75rem;border:1px solid var(--linie-weich);border-radius:.75rem;background:var(--grund)}
.v2dw-teil ul{margin:0;padding-left:1.125rem;font-size:var(--fs-sm)}
.v2dw-bed{display:flex;flex-direction:column;gap:.125rem;padding:.375rem 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm)}
.v2dw-bed[data-zustand=offen] b{color:var(--st-gefahr)}
.v2dw-bed[data-zustand=unbekannt] b{color:var(--st-warn)}
.v2dw-bed[data-zustand=geprueft] b{color:var(--st-ok)}
.v2dw-hinweis{padding:.5rem .75rem;border:1px solid var(--st-warn);border-radius:.625rem;background:var(--st-warn-fl);font-size:var(--fs-sm)}
`;
const ZUSTAND = { geprueft: "geprüft", offen: "offen", unbekannt: "nicht geprüft" };

/** La vue du dossier. */
export function EngagementDossier({ zeile, von, bis, zeiten, ids = [], ankunft = false, zu, zumPlan }) {
  const [kopiert, setKopiert] = useState(false);
  const d = engagementDossier(zeile, { von, bis, zeiten, ids });
  if (!d) return null;
  const kopieren = async () => { try { await navigator.clipboard.writeText(dossierUrl(zeile.id)); setKopiert(true); } catch { setKopiert(false); } };
  const [auftrag, ausgang, ...rest] = d.teile;
  const Teil = ({ t }) => <li className="v2dw-teil" data-teil={t.key}><b>{tt(t.titel)}</b><ul>{t.zeilen.map((x) => <li key={x}>{tt(x)}</li>)}</ul></li>;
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

const rahmen = (f) => (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function" ? window.requestAnimationFrame(f) : f());

/**
 * Le relais de l'hôte (EchtWochenplan). Clé AUS → null (rien lu, rien retenu ; les hooks tournent à vide).
 * AN → { knopf(zeile), ansicht, hinweis } : le bouton de la ligne, la vue du dossier ouvert, l'avis de retour.
 */
export function useDossierWarum({ zeilen = [], auf = null, setAuf = () => {}, von = "", bis = "" } = {}) {
  const an = dossierWarumAn();
  const [start] = useState(() => (an ? dossierAusAdresse() : null));   // la ligne peut arriver après (relais du Wochenplan) : l'id est gardé
  const [offen, setOffen] = useState(start);
  const [ankunft, setAnkunft] = useState(!!start);
  const [hinweis, setHinweis] = useState(null);
  if (!an) return null;
  const zeile = offen ? zeilen.find((z) => z && z.id === offen) || null : null;
  const oeffnen = (z) => { kontextMerken({ woche: von, auswahl: auf, anker: `dossier:${z.id}` }); setHinweis(null); setOffen(z.id); };
  const zurueck = (zurZeile) => {
    const id = offen;
    const p = kontextZurueck({ woche: von }) || { gleicheWoche: true, gleicherFilter: true, ganz: false, auswahl: null, anker: "" };
    setOffen(null);
    if (ankunft) { dossierAdresseVergessen(); setAnkunft(false); }
    if (!p.gleicheWoche) { setHinweis("Inzwischen wird eine andere Woche gezeigt. Die frühere Auswahl wurde nicht übernommen."); return; }
    setHinweis(p.gleicherFilter ? null : "Der Filter hat sich inzwischen geändert. Die Position wurde nicht übernommen.");
    const ziel = zurZeile ? id : p.auswahl;
    setAuf(ziel && zeilen.some((z) => z && z.id === ziel) ? ziel : null);
    const anker = zurZeile || !p.anker ? `dossier:${id}` : p.anker;
    rahmen(() => kontextAnwenden({ ...p, anker, ganz: p.ganz && !zurZeile }));
  };
  const knopf = (z) => (z ? <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-dossier-oeffnen" data-dossier-start={`dossier:${z.id}`} aria-expanded={offen === z.id} onClick={() => (offen === z.id ? zurueck(false) : oeffnen(z))}>{tt(offen === z.id ? "Dossier schließen" : "Dossier öffnen")}</button> : null);
  const fremd = offen && !zeile && zeilen.length ? <div className="v2e-reihe" role="status" data-dossier-unsichtbar=""><span className="v2e-leise">{tt("Das verlinkte Dossier ist hier nicht sichtbar.")}</span><button type="button" className="v2e-knopf" data-klein="" data-geste="v2-dossier-zu" onClick={() => zurueck(false)}>{tt("Schließen")}</button></div> : null;   // aucun libellé du cas
  const ansicht = !zeile ? fremd : <EngagementDossier zeile={zeile} von={von} bis={bis} zeiten={appStandZeiten()} ids={zeilen.map((z) => z && z.id)} ankunft={ankunft} zu={() => zurueck(false)} zumPlan={() => zurueck(true)} />;
  const avis = hinweis ? <p className="v2dw-hinweis" role="status" data-dossier-hinweis=""><style>{DOSSIER_WARUM_CSS}</style>{tt(hinweis)}</p> : null;
  return { knopf, ansicht: <>{avis}{ansicht}</>, hinweis: avis };
}
