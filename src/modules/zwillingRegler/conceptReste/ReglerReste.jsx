// ============================================================
//  Z1 · C-reste (13.12.2026) — LES ÉCRANS DU RESTE DU CONCEPT (clé zwilling:concept_reste_1213 ; AUS : jamais montés).
//   · Titulare (R10) : dans la matrice du Regler, QUI tient le profil (au lieu du seul nombre de comptes), absent ou non ;
//   · Dossier (R6) : l'onglet « Verlauf » du Regler devient le Dossier — chaque décision du régulateur, Regler et Soll de la
//     chaîne dans une seule liste ; une lecture tombée garde la liste d'hier et le dit ;
//   · StoerungMelden (R2) : sous un fait de la bande qui porte une Schicht (ou un véhicule), « Störung melden » →
//     Sperrpause entfällt / Panne, en deux temps (choisir, confirmer), puis le serveur route l'événement à ses profils.
//  Jetons de la maison ; textes allemands ; ni <select> ni date native ; aucun message technique brut.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { useTitulare, dossierLesen, dossierAlsVerlauf } from "./reglerReste.js";
import { Wahl, VerlaufPremium } from "../reglerPremium/index.jsx";
import ReglerMatrixZiele from "./ReglerMatrixZiele.jsx";
import { farbeAn } from "../farbePremium.js";

const profilText = (p) => tt(DROLE_LABEL[p] || p || "");
const zeit = (iso) => { try { return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };
const zahl = (x) => String(Math.round(Number(x) * 10) / 10).replace(".", ",");

import { ZRR_CSS as CSS } from "./reglerResteStil.js";   // Z1-HF4 (13.12) : la feuille partagée avec StoerungMelden.jsx (cycle d'import rompu ; texte identique)

/** Le grand écran (bureau 2560×1080, 1920×1080) : la page du Regler prend la largeur, la matrice passe à 4 puis 5 colonnes. */
const BREIT = `
.zrg-m-karte dt{white-space:nowrap}.zrg-m-karte dd{min-width:0}
@media(min-width:1800px){.zrg-ueber.tb-modul[data-seite] .zrg-panel{max-width:1640px}.zrg-ueber[data-seite] .zrg-matrix{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:2300px){.zrg-ueber.tb-modul[data-seite] .zrg-panel{max-width:2040px}.zrg-ueber[data-seite] .zrg-matrix{grid-template-columns:repeat(5,minmax(0,1fr))}}
`;
export function ReglerBreit() { return <style>{BREIT}</style>; }

/** Le serveur écrit « Ohne Namen » pour un compte sans nom (migration 20261213170000) ; l'écran dit « Konto ohne Namen ». */
const ohneNamen = (n) => { const t = String(n == null ? "" : n).trim(); return !t || /^ohne namen?$/i.test(t); };
/** R10 : qui tient le profil. `liste` : bancs et scènes ; sinon la lecture commune. */
export function Titulare({ profil, konten = null, liste = undefined }) {
  const gelesen = useTitulare(liste === undefined);
  const t = liste !== undefined ? liste : gelesen;
  const z = Array.isArray(t) ? t.find((x) => x.profil === profil) : null;
  return (
    <span className="zrr-tit" data-anker="zwilling.regler.titulare" data-profil={profil}>
      <style>{CSS}</style>
      {z ? (z.titulare.length
        ? z.titulare.map((x, i) => { const ohne = farbeAn() && ohneNamen(x.name); const name = ohne ? tt("Konto ohne Namen") : x.name;   // Z1 FARBE-R : zwilling:farbe_premium_1213 — AUS : le nom tel que le serveur l'écrit
          return <span key={i} title={name} {...(x.abwesend ? { "data-abwesend": "" } : {})} {...(ohne ? { "data-zp-ohne-name": "" } : {})}>{name}{x.abwesend ? ` · ${tt("abwesend")}` : ""}</span>; })
        : <em>{tt("Niemand trägt dieses Profil")}</em>)
        : t && t.fehler ? <small>{konten != null ? `${konten} ${tt(konten === 1 ? "Konto" : "Konten")} · ` : ""}{tt("Namen nicht gelesen")}</small>
          : <small>{konten != null ? `${konten} ${tt(konten === 1 ? "Konto" : "Konten")}` : "–"}</small>}
    </span>
  );
}

const ART = Object.freeze({ frist: "Frist", soll: "Soll", autonomie: "Selbstständigkeit", szenario: "Szenario übernommen" });
const QUELLE = Object.freeze({ regler: "Regler", kette: "Kette der Stunde" });
const wert = (x, quelle) => {
  if (!x) return "–";
  if (x.geste === "zuruecksetzen" || (x.aktiv === false && x.wert == null)) return tt("abgeleiteter Wert");
  if (x.wert != null) {
    const anteil = x.einheit === "anteil" || (quelle === "kette" && x.einheit == null && Number(x.wert) <= 1);
    const e = x.einheit === "werktage" ? ` ${tt("Werktage")}` : x.einheit === "tage" ? ` ${tt("Tage")}` : x.einheit === "stunden" ? ` ${tt("Stunden")}` : " %";
    return `${zahl(anteil ? Number(x.wert) * 100 : x.wert)}${anteil ? " %" : e}`;
  }
  return x.stufe != null ? `${tt("Stufe")} ${x.stufe}` : x.titel || "–";
};
const zielText = (z) => { const m = /^glied:(\d)$/.exec(String(z || "")); return m ? `${tt("Glied")} ${m[1]}` : z === "gesamt" ? tt("Gesamt-Soll") : String(z || "").replace(/^bedingung:/, `${tt("Bedingung")} `); };

/** R6 : le Dossier — chaque décision du régulateur. `ersatz` : la liste d'hier (Regler seul), gardée si la lecture tombe. */
export function Dossier({ ersatz = [], start = undefined, lesen = dossierLesen }) {
  const [eigen, setD] = useState(null);
  const gegeben = start !== undefined;   // null : la lecture du parent est en cours
  useEffect(() => { if (gegeben) return undefined; let aus = false; lesen().then((x) => { if (!aus) setD(x); }); return () => { aus = true; }; }, [gegeben, lesen]);
  const d = gegeben ? start : eigen;
  const gefallen = d && d.fehler;
  const liste = d && !gefallen ? d.eintraege : (ersatz || []).map((h) => ({ ...h, quelle: "regler" }));
  return (
    <div className="zrr-huelle"><div className="zrr-dossier" data-anker="zwilling.regler.dossier">
      <style>{CSS}</style>
      <p className="zrr-hinweis">{tt("Das Dossier: jede Entscheidung des Reglers — Fristen, Soll, Selbstständigkeit, Szenarien und das Soll der Kette der Stunde. Wer, wann, vorher, nachher. Nichts wird gelöscht.")}</p>
      {gefallen ? <p className="zrr-warn" role="status">{tt("Das Soll der Kette konnte nicht gelesen werden — hier steht nur der Regler.")}</p> : null}
      {d == null ? <p className="zrr-leer" role="status">{tt("Dossier wird gelesen …")}</p>
        : liste.length ? (
          <ul className="zrr-liste" aria-label={tt("Dossier")}>
            {liste.map((h, i) => (
              <li key={`${h.am}:${i}`} data-quelle={h.quelle}>
                <span className="zrr-was">{tt(ART[h.art] || h.art)}{h.ziel && h.quelle === "kette" ? ` · ${zielText(h.ziel)}` : ""}</span>
                <span className="zrr-wert">{h.vorher ? <>{wert(h.vorher, h.quelle)}<i>→</i></> : null}{wert(h.nachher, h.quelle)}</span>
                <span className="zrr-wer"><b>{zeit(h.am)}</b>{profilText(h.von_profil)}{h.grund ? ` · ${h.grund}` : ""}</span>
                <span className="zrr-quelle" data-quelle={h.quelle}>{tt(QUELLE[h.quelle] || h.quelle)}</span>
              </li>
            ))}
          </ul>
        ) : <p className="zrr-leer">{tt("Noch keine Entscheidung. Jede Änderung erscheint hier — wer, wann, vorher, nachher.")}</p>}
    </div></div>
  );
}

/**
 * R6 avec le Regler premium (zwilling:regler_premium_1213) : la chronologie premium reçoit le Dossier entier (Regler + Soll
 * de la chaîne, mis dans sa forme) — ses jours, ses filtres, ses mots restent ; rien n'est montré deux fois.
 * Sans le premium : le Dossier de ce fichier. Lecture tombée : la liste d'hier du Regler.
 */
export function DossierWahl({ ersatz = [], ziele = [], heute = null, start = undefined, lesen = dossierLesen }) {
  const [d, setD] = useState(start === undefined ? null : start);
  useEffect(() => { if (start !== undefined) return undefined; let aus = false; lesen().then((x) => { if (!aus) setD(x); }); return () => { aus = true; }; }, [start, lesen]);
  const liste = d && !d.fehler ? dossierAlsVerlauf(d.eintraege) : ersatz;
  return <Wahl p={VerlaufPremium} a={Dossier} liste={liste} ziele={ziele} heute={heute} ersatz={ersatz} start={d} />;
}

/** Les objectifs de chaque profil (ch. 11) sous le tableau premium de la Übersicht — la matrice d'hier les avait par carte. */
export function ZieleJeProfil({ profile = [] }) {
  if (!profile.length) return null;
  return (
    <section className="zrr-ziele" aria-label={tt("Ziele je Profil")} data-anker="zwilling.regler.ziele-je-profil">
      <style>{CSS}</style>
      <h3>{tt("Ziele je Profil")}<small>{tt("Startwerte Kap. 11, solange nichts festgelegt ist")}</small></h3>
      <ul>
        {profile.map((p) => <li key={p}><b>{profilText(p)}</b><ReglerMatrixZiele profil={p} /></li>)}
      </ul>
    </section>
  );
}

export { StoerungMelden } from "./StoerungMelden.jsx";   // Z1-HF4 (13.12) : R2 déplacé (BandReste n'importe plus ReglerReste → plus de cycle via reglerPremium/index.jsx)
