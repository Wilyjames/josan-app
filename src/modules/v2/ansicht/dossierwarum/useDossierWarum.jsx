// ============================================================
//  K-DOSSIER-WARUM · dossierwarum/useDossierWarum.jsx — le relais de l'hôte (anschluss/EchtAnsicht.jsx, EchtWochenplan) :
//  le bouton de la ligne, la vue du dossier ouvert, l'avis de retour. Clé concept:v2_dossier_warum_1219 AUS → null
//  (aucune lecture d'adresse, rien retenu ; les hooks tournent à vide : le Wochenplan d'avant, à l'octet).
// ============================================================
import { useState } from "react";
import { tt } from "../../../../i18n.js";
import { dossierWarumAn } from "./schalter.js";
import { kontextMerken, kontextZurueck, kontextAnwenden, dossierAusAdresse, dossierAdresseVergessen } from "./kontext.js";
import { appStandZeiten } from "../../anschluss/appStand.js";
import { EngagementDossier } from "./DossierWarum.jsx";
import { DOSSIER_WARUM_CSS } from "./stil.js";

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
